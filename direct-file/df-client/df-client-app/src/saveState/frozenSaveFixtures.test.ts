import fs from 'fs';
import path from 'path';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InterceptingFactGraph } from '../factgraph/InterceptingFactGraph.js';
import { decryptText, isEncryptedEnvelope, PBKDF2_ITERATIONS } from './saveStateCrypto.js';
import { SaveStateError } from './saveStateErrors.js';
import { assertFactsMatchDictionary } from './saveStateFacts.js';
import { importSaveFile } from './saveStateFile.js';
import { parseJson, PersistedFacts } from './saveStateSchema.js';
import { PASSPHRASE } from './saveStateTestUtils.js';

/**
 * Save files frozen at main 8b8084f9 (2026-11-26), built on the golden round trip (#366).
 * The rule for these files is in fixtures/README.md: a renamed or removed path fails this test,
 * and the fix is a reviewed migration. Do not edit the fixtures.
 *
 * Headline dollars are the figures goldenProfiles.test.ts asserts for these two profiles at that commit.
 * Golden T's outcome is amount owed. Golden X's outcome is a refund.
 */

const FIXTURE_DIR = path.resolve(__dirname, `fixtures`);
const GENERATED_AT = `2026-11-26T00:00:00.000Z`;

const FIXTURES: Record<string, { passphrase?: string; lines: Record<string, string> }> = {
  'golden-t.json': {
    lines: {
      '/agi': `166174.00`,
      '/totalTax': `22495.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `495.00`,
    },
  },
  'golden-x.encrypted.json': {
    passphrase: PASSPHRASE,
    lines: {
      '/agi': `300000.00`,
      '/totalTax': `49918.00`,
      '/overpayment': `82.00`,
      '/balanceDue': `0.00`,
    },
  },
};

function codeOf(err: unknown): string {
  if (err instanceof SaveStateError) return err.code;
  if (err instanceof Error) return err.message;
  return String(err);
}

function pick(facts: PersistedFacts, keys: string[]): PersistedFacts {
  const out: PersistedFacts = {};
  for (const key of keys) out[key] = facts[key];
  return out;
}

/** Which fact the dictionary validator rejects. Same split as the golden round trip. */
function failingPaths(facts: PersistedFacts): string[] {
  try {
    assertFactsMatchDictionary(facts);
    return [];
  } catch {
    const keys = Object.keys(facts);
    if (keys.length <= 1) return keys;
    const mid = Math.floor(keys.length / 2);
    const found = [...failingPaths(pick(facts, keys.slice(0, mid))), ...failingPaths(pick(facts, keys.slice(mid)))];
    return found.length > 0 ? found : keys;
  }
}

function factsOf(plaintext: string): PersistedFacts | undefined {
  const raw = parseJson(plaintext);
  if (!raw || typeof raw !== `object` || Array.isArray(raw)) return undefined;
  const facts = `facts` in raw ? (raw as { facts: unknown }).facts : raw;
  if (!facts || typeof facts !== `object` || Array.isArray(facts)) return undefined;
  return facts as PersistedFacts;
}

async function importFixture(name: string, text: string, passphrase?: string) {
  try {
    return await importSaveFile(text, passphrase);
  } catch (err) {
    let facts: PersistedFacts | undefined;
    try {
      const raw = parseJson(text);
      const plain = isEncryptedEnvelope(raw) ? await decryptText(raw, passphrase) : text;
      facts = factsOf(plain);
    } catch {
      facts = undefined;
    }
    const paths = facts ? failingPaths(facts) : [];
    const where = paths.length > 0 ? paths.join(`, `) : `(no fact path)`;
    throw new Error(`${name}: import failed at ${where}: ${codeOf(err)}`);
  }
}

function readDollar(g: InterceptingFactGraph, factPath: string): string {
  const result = g.get(factPath as ConcretePath);
  if (!result.complete || result.get == null || typeof result.get.toString !== `function`) {
    throw new Error(`${factPath} is incomplete`);
  }
  const text = result.get.toString();
  if (text === `[object Object]`) throw new Error(`${factPath} is not a dollar line`);
  return text;
}

/**
 * Dollar text of a headline line. The frozen Golden O export's total tax, refund, and amount owed
 * have the golden amounts while `complete` is false: that export leaves
 * `/scheduleEEstates/#13500000-0000-4000-8000-000000001803/hasPriorYearUnallowedPassiveLoss`
 * unanswered, so `/totalTax` stays incomplete. The live profile answers that fact. The import
 * validator still accepts the file. A missing dollar still fails. The #370 reader above is unchanged
 * and still requires complete.
 */
function readHeadlineDollar(g: InterceptingFactGraph, factPath: string): string {
  const result = g.get(factPath as ConcretePath);
  const value = result.get;
  if (value !== null && value !== undefined && typeof value.toString === `function`) {
    const text = value.toString();
    if (text !== `[object Object]`) return text;
  }
  throw new Error(`${factPath} is incomplete`);
}

const calls: string[] = [];

describe(`frozen save files from main 8b8084f9`, () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal(
      `fetch`,
      vi.fn((...args: unknown[]) => (calls.push(`fetch ${String(args[0])}`), Promise.reject(new Error(`blocked`))))
    );
    vi.spyOn(XMLHttpRequest.prototype, `open`).mockImplementation(() => void calls.push(`xhr.open`));
    vi.spyOn(XMLHttpRequest.prototype, `send`).mockImplementation(() => void calls.push(`xhr.send`));
    vi.stubGlobal(
      `WebSocket`,
      vi.fn(() => {
        calls.push(`websocket`);
        throw new Error(`blocked`);
      })
    );
    vi.stubGlobal(
      `EventSource`,
      vi.fn(() => {
        calls.push(`eventsource`);
        throw new Error(`blocked`);
      })
    );
    Object.defineProperty(globalThis.navigator, `sendBeacon`, {
      configurable: true,
      value: vi.fn(() => (calls.push(`beacon`), true)),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it(`holds the Golden T plaintext export and the Golden X encrypted export`, () => {
    const names = fs.readdirSync(FIXTURE_DIR).filter((name) => name.endsWith(`.json`));
    expect(names.sort()).toEqual([
      `form8962-below-100-fpl.json`,
      `golden-aa.json`,
      `golden-ab.json`,
      `golden-l.json`,
      `golden-o.encrypted.json`,
      `golden-t.json`,
      `golden-x.encrypted.json`,
      `me-1040me-full-year-w2.json`,
      `writableContract.v2.json`,
      `writableContract.v3.json`,
    ]);
  });

  it.each(Object.entries(FIXTURES))(
    `imports %s and keeps the golden headline lines`,
    async (file, spec) => {
      const text = fs.readFileSync(path.join(FIXTURE_DIR, file), `utf8`);
      expect(text).not.toContain(PASSPHRASE);
      if (spec.passphrase) {
        const envelope = JSON.parse(text) as { kdf?: { iterations?: number } };
        expect(envelope.kdf?.iterations).toBe(PBKDF2_ITERATIONS);
        expect(text).not.toContain(`"$type"`);
        await expect(importSaveFile(text)).rejects.toMatchObject({ code: `passphrase-required` });
      }

      const state = await importFixture(file, text, spec.passphrase);
      expect(state.savedAt).toBe(GENERATED_AT);
      const reloaded = new InterceptingFactGraph(state.facts);
      const lines: Record<string, string> = {};
      for (const factPath of Object.keys(spec.lines)) lines[factPath] = readDollar(reloaded, factPath);
      expect(lines).toEqual(spec.lines);
      expect(calls).toEqual([]);
    },
    60_000
  );
});

/**
 * Save files frozen at main 028b14c9 (2026-12-01), after Golden AA landed.
 * Golden O is encrypted with the test-only passphrase and production PBKDF2_ITERATIONS.
 * Golden L and Golden AA are plaintext. Headline dollars are the figures goldenProfiles.test.ts asserts.
 * Golden L and Golden AA are complete. The frozen Golden O export's AGI is complete. Its total tax,
 * refund, and amount owed keep those dollar amounts while complete is false, because that export leaves
 * the estate fact hasPriorYearUnallowedPassiveLoss unanswered. The live profile answers it.
 * The rule is the same as the #370 files: a renamed or removed path fails this test, and the fix is a reviewed
 * migration. Do not edit the fixtures.
 */

const GENERATED_AT_028b14c9 = `2026-12-01T00:00:00.000Z`;

const LATER_FIXTURES: Record<string, { passphrase?: string; lines: Record<string, string> }> = {
  'golden-o.encrypted.json': {
    passphrase: PASSPHRASE,
    lines: {
      '/agi': `166000.00`,
      '/totalTax': `27134.00`,
      '/overpayment': `866.00`,
      '/balanceDue': `0.00`,
    },
  },
  'golden-l.json': {
    lines: {
      '/agi': `177881.00`,
      '/totalTax': `36011.00`,
      '/overpayment': `989.00`,
      '/balanceDue': `0.00`,
    },
  },
  'golden-aa.json': {
    lines: {
      '/agi': `1150000.00`,
      '/totalTax': `251515.00`,
      '/overpayment': `935.00`,
      '/balanceDue': `0.00`,
    },
  },
};

describe(`frozen save files from main 028b14c9`, () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal(
      `fetch`,
      vi.fn((...args: unknown[]) => (calls.push(`fetch ${String(args[0])}`), Promise.reject(new Error(`blocked`))))
    );
    vi.spyOn(XMLHttpRequest.prototype, `open`).mockImplementation(() => void calls.push(`xhr.open`));
    vi.spyOn(XMLHttpRequest.prototype, `send`).mockImplementation(() => void calls.push(`xhr.send`));
    vi.stubGlobal(
      `WebSocket`,
      vi.fn(() => {
        calls.push(`websocket`);
        throw new Error(`blocked`);
      })
    );
    vi.stubGlobal(
      `EventSource`,
      vi.fn(() => {
        calls.push(`eventsource`);
        throw new Error(`blocked`);
      })
    );
    Object.defineProperty(globalThis.navigator, `sendBeacon`, {
      configurable: true,
      value: vi.fn(() => (calls.push(`beacon`), true)),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(Object.entries(LATER_FIXTURES))(
    `imports %s and keeps the golden headline lines`,
    async (file, spec) => {
      const text = fs.readFileSync(path.join(FIXTURE_DIR, file), `utf8`);
      expect(text).not.toContain(PASSPHRASE);
      if (spec.passphrase) {
        const envelope = JSON.parse(text) as { kdf?: { iterations?: number } };
        expect(envelope.kdf?.iterations).toBe(PBKDF2_ITERATIONS);
        expect(text).not.toContain(`"$type"`);
        await expect(importSaveFile(text)).rejects.toMatchObject({ code: `passphrase-required` });
      }

      const stored = spec.passphrase
        ? JSON.parse(await decryptText(JSON.parse(text), spec.passphrase))
        : JSON.parse(text);
      expect(stored.version).toBe(3);
      expect(stored.savedAt).toBe(GENERATED_AT_028b14c9);

      const state = await importFixture(file, text, spec.passphrase);
      expect(state.savedAt).toBe(GENERATED_AT_028b14c9);
      const reloaded = new InterceptingFactGraph(state.facts);
      const lines: Record<string, string> = {};
      for (const factPath of Object.keys(spec.lines)) lines[factPath] = readHeadlineDollar(reloaded, factPath);
      expect(lines).toEqual(spec.lines);
      for (const factPath of Object.keys(spec.lines)) {
        const result = reloaded.get(factPath as ConcretePath);
        // Golden O leaves hasPriorYearUnallowedPassiveLoss unanswered, so these three stay incomplete.
        const goldenODerived = file === `golden-o.encrypted.json` && factPath !== `/agi`;
        expect(result.complete, factPath).toBe(!goldenODerived);
      }
      expect(calls).toEqual([]);
    },
    60_000
  );
});

/**
 * Save files frozen at main bd081e8c (2026-12-03), after Golden AB, the Maine Form 1040ME W-2 slice,
 * and the Form 8962 below-100% poverty-line exception landed.
 * All three are plaintext version 3. Headline dollars are the figures those scenarios assert.
 * Golden AB and the Maine return are complete on every line below.
 * Form 8962's AGI and total tax are complete. Its refund and amount owed keep those dollar amounts
 * while complete is false, because /totalPayments stays incomplete.
 * The rule is the same as the earlier files: a renamed or removed path fails this test, and the fix is a
 * reviewed migration. Do not edit the fixtures.
 */

const GENERATED_AT_bd081e8c = `2026-12-03T00:00:00.000Z`;

const BD081E8C_FIXTURES: Record<string, { lines: Record<string, string>; incomplete?: string[] }> = {
  'golden-ab.json': {
    lines: {
      '/agi': `550000.00`,
      '/totalTax': `95374.00`,
      '/overpayment': `4626.00`,
      '/balanceDue': `0.00`,
      '/amt': `1083.00`,
      '/form6251Line31': `60000.00`,
      '/form8960Line17': `13300.00`,
      '/stateRefund': `115.00`,
      '/form6251UsesPartIII': `true`,
    },
  },
  'me-1040me-full-year-w2.json': {
    lines: {
      '/agi': `60000.00`,
      '/totalTax': `5023.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `5023.00`,
      '/meLine20': `2372.00`,
      '/meLine35': `372.00`,
      '/stateAmountOwed': `372.00`,
      '/stateRefund': `0.00`,
      '/flowKnockoutMePartYearOrNonresident': `false`,
      '/flowKnockoutMeW2NotMaine': `false`,
      '/flowKnockoutMePhaseout': `false`,
    },
  },
  'form8962-below-100-fpl.json': {
    incomplete: [`/overpayment`, `/balanceDue`],
    lines: {
      '/agi': `15000.00`,
      '/totalTax': `0.00`,
      '/overpayment': `500.00`,
      '/balanceDue': `0.00`,
      '/householdIncomeAsPercent': `95`,
      '/ptcAnnualContributionAmount': `315.00`,
      '/annualPtcAllowed': `5000.00`,
      '/netPtcAmountWhenZeroOrPositive': `500.00`,
      '/writablePtcMarketplaceEstimatedIncomeAtLeast100PercentFpl': `true`,
      '/isBelow100PercentFederalPovertyLevel': `true`,
      '/form8962Line6No': `true`,
      '/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl': `false`,
      '/needsToFileForm8962': `true`,
    },
  },
};

describe(`frozen save files from main bd081e8c`, () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubGlobal(
      `fetch`,
      vi.fn((...args: unknown[]) => (calls.push(`fetch ${String(args[0])}`), Promise.reject(new Error(`blocked`))))
    );
    vi.spyOn(XMLHttpRequest.prototype, `open`).mockImplementation(() => void calls.push(`xhr.open`));
    vi.spyOn(XMLHttpRequest.prototype, `send`).mockImplementation(() => void calls.push(`xhr.send`));
    vi.stubGlobal(
      `WebSocket`,
      vi.fn(() => {
        calls.push(`websocket`);
        throw new Error(`blocked`);
      })
    );
    vi.stubGlobal(
      `EventSource`,
      vi.fn(() => {
        calls.push(`eventsource`);
        throw new Error(`blocked`);
      })
    );
    Object.defineProperty(globalThis.navigator, `sendBeacon`, {
      configurable: true,
      value: vi.fn(() => (calls.push(`beacon`), true)),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(Object.entries(BD081E8C_FIXTURES))(
    `imports %s and keeps the frozen headline lines`,
    async (file, spec) => {
      const text = fs.readFileSync(path.join(FIXTURE_DIR, file), `utf8`);
      expect(text).not.toContain(PASSPHRASE);

      const stored = JSON.parse(text);
      expect(stored.version).toBe(3);
      expect(stored.savedAt).toBe(GENERATED_AT_bd081e8c);

      const state = await importFixture(file, text);
      expect(state.savedAt).toBe(GENERATED_AT_bd081e8c);
      const reloaded = new InterceptingFactGraph(state.facts);
      const lines: Record<string, string> = {};
      for (const factPath of Object.keys(spec.lines)) lines[factPath] = readHeadlineDollar(reloaded, factPath);
      expect(lines).toEqual(spec.lines);
      const incomplete = new Set(spec.incomplete ?? []);
      for (const factPath of Object.keys(spec.lines)) {
        const result = reloaded.get(factPath as ConcretePath);
        expect(result.complete, factPath).toBe(!incomplete.has(factPath));
      }
      expect(calls).toEqual([]);
    },
    60_000
  );
});
