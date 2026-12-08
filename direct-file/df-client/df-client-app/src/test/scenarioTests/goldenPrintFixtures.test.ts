import fs from 'fs';
import path from 'path';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { InterceptingFactGraph } from '../../factgraph/InterceptingFactGraph.js';
import { setupFactGraph } from '../setupFactGraph.js';
import { goldenProfiles } from './goldenProfiles.js';
import { decryptText, encryptText, MIN_PBKDF2_ITERATIONS } from '../../saveState/saveStateCrypto.js';
import { assertFactsMatchDictionary } from '../../saveState/saveStateFacts.js';
import { importSaveFile } from '../../saveState/saveStateFile.js';
import { createSaveState, migrateSaveState, parseJson, PersistedFacts } from '../../saveState/saveStateSchema.js';
import { PASSPHRASE } from '../../saveState/saveStateTestUtils.js';

/**
 * PA and FL goldens print from the facts that survive an encrypted save (#135).
 * The facts files are { facts: JSON.parse(factGraph.toJSON()) }.
 * UPDATE_GOLDEN_PRINT_FIXTURES=1 rewrites the generated files. That fails when CI is set.
 */

const RESOURCES = path.resolve(__dirname, `../../../../../backend/src/test/resources`);
const PRINT_DIR = path.join(RESOURCES, `golden-print`);
const FIXTURE_DIR = path.resolve(__dirname, `../../saveState/fixtures`);

/** Profiles that already have a submission-blocking export. Profile 5 is reused only when it still matches. */
const REUSED: Record<string, string> = {
  profile5AmtAnd8959: `submission-blocking/golden-profile5-complete.json`,
  profileGMfjTwoChildren: `submission-blocking/golden-profileG-complete.json`,
  profileHPaRentalDividends: `submission-blocking/golden-profileH-complete.json`,
  profileMPaScheduleC: `submission-blocking/golden-profileM-complete.json`,
  profileNPaSingleAmt8959: `submission-blocking/golden-profileN-complete.json`,
  profileQPaMfjTwoChildren: `submission-blocking/golden-profileQ-complete.json`,
  profileRFlHohItemizerAmt: `submission-blocking/golden-profileR-complete.json`,
  profileSFlMfjStandardAmt: `submission-blocking/golden-profileS-complete.json`,
  profileTFlMfjSpouseScheduleC: `submission-blocking/golden-profileT-complete.json`,
  profileUFlSingleAmtPartIii: `submission-blocking/golden-profileU-complete.json`,
  profileVPaToFlWages: `submission-blocking/golden-profileV-complete.json`,
  profileXPaMfj8959: `submission-blocking/golden-profileX-complete.json`,
  profileYFlMfsPabAmt: `submission-blocking/golden-profileY-complete.json`,
  profileZPaMfsAmtPhaseout: `submission-blocking/golden-profileZ-complete.json`,
  profileAAPaMfjAmtPhaseout: `submission-blocking/golden-profileAA-complete.json`,
  profileABPaHohAmtNiit: `submission-blocking/golden-profileAB-complete.json`,
  profileACPaMfjAmtPartIii: `submission-blocking/golden-profileAC-complete.json`,
  profileADFlSingleAmtNiit: `submission-blocking/golden-profileAD-complete.json`,
  profileAEFlSingleK1Amt: `submission-blocking/golden-profileAE-complete.json`,
  profileAFFlToPaWages: `submission-blocking/golden-profileAF-complete.json`,
  profileAGFlSingleItemizerAmt: `submission-blocking/golden-profileAG-complete.json`,
};

type Residence = `pa` | `paPartYear` | `fl`;

type ManifestRow = {
  profile: string;
  residence: Residence;
  facts: string;
  expect?: `refused`;
  knockout?: string;
};

/** Goldens the public print refuses. They stay in the manifest and are not field-compared. */
const REFUSED: Record<string, string> = {
  profileFPaAmtScheduleC: `/flowKnockoutPaScheduleC`,
  profileOFlQdcgK1: `/flowKnockoutScheduleEPartII`,
};

type Built = { json: PersistedFacts; residence: Residence | null };

const built = new Map<string, Built>();

function readJson(file: string): { facts?: PersistedFacts } {
  return JSON.parse(fs.readFileSync(file, `utf8`)) as { facts?: PersistedFacts };
}

function factsOfFile(file: string): PersistedFacts {
  const parsed = readJson(file);
  if (!parsed.facts || typeof parsed.facts !== `object`) {
    throw new Error(`${file} has no facts object`);
  }
  return parsed.facts;
}

function enumValue(result: { complete: boolean; get?: { getValue?: () => string } }): string {
  if (!result.complete || result.get == null) return ``;
  if (typeof result.get.getValue === `function`) return result.get.getValue();
  return String(result.get);
}

function residenceOf(graph: InterceptingFactGraph): Residence | null {
  const partYear = graph.get(`/stateReturnIsPaPartYear` as ConcretePath);
  if (partYear.complete && partYear.get === true) return `paPartYear`;
  const state = enumValue(graph.get(`/filerResidenceAndIncomeState` as ConcretePath));
  if (state === `pa` || state === `fl`) return state;
  return null;
}

function build(name: string): Built {
  const cached = built.get(name);
  if (cached) return cached;
  const facts = (goldenProfiles as Record<string, unknown>)[name];
  const graph = setupFactGraph(facts as never).factGraph;
  const value: Built = {
    json: JSON.parse(graph.toJSON()) as PersistedFacts,
    residence: residenceOf(graph),
  };
  built.set(name, value);
  return value;
}

function paFlProfiles(): string[] {
  return Object.keys(goldenProfiles)
    .filter((name) => build(name).residence != null)
    .sort();
}

function manifestPath(): string {
  return path.join(PRINT_DIR, `manifest.json`);
}

function loadManifest(): ManifestRow[] {
  const rows = JSON.parse(fs.readFileSync(manifestPath(), `utf8`)) as ManifestRow[];
  if (!Array.isArray(rows)) throw new Error(`golden-print/manifest.json is not a list`);
  return rows;
}

function resolveFacts(rel: string): string {
  return path.join(RESOURCES, rel);
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => canonical(item)).join(`,`)}]`;
  if (value && typeof value === `object`) {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(`,`)}}`;
  }
  return JSON.stringify(value) ?? `null`;
}

function writeFacts(rel: string, facts: PersistedFacts) {
  const file = resolveFacts(rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify({ facts }, null, 2)}\n`);
}

/**
 * Writes the 16 profiles that have no submission-blocking export, and profile 5 when that export
 * is not the current graph. Does not rewrite a reused export.
 */
function updateFixtures() {
  if (process.env.CI) {
    throw new Error(`UPDATE_GOLDEN_PRINT_FIXTURES must not be set when CI is set`);
  }
  fs.mkdirSync(PRINT_DIR, { recursive: true });
  const rows: ManifestRow[] = [];
  for (const profile of paFlProfiles()) {
    const { json, residence } = build(profile);
    if (residence == null) continue;
    let facts = REUSED[profile];
    if (profile === `profile5AmtAnd8959`) {
      const existing = resolveFacts(REUSED.profile5AmtAnd8959);
      const same = fs.existsSync(existing) && canonical(factsOfFile(existing)) === canonical(json);
      if (!same) facts = `golden-print/profile5AmtAnd8959.json`;
    }
    if (!facts) facts = `golden-print/${profile}.json`;
    if (facts.startsWith(`golden-print/`)) writeFacts(facts, json);
    const row: ManifestRow = { profile, residence, facts };
    if (REFUSED[profile]) {
      row.expect = `refused`;
      row.knockout = REFUSED[profile];
    }
    rows.push(row);
  }
  fs.writeFileSync(manifestPath(), `${JSON.stringify(rows, null, 2)}\n`);
  const keep = new Set(
    rows.filter((row) => row.facts.startsWith(`golden-print/`)).map((row) => path.basename(row.facts))
  );
  keep.add(`manifest.json`);
  for (const name of fs.readdirSync(PRINT_DIR)) {
    if (!keep.has(name)) fs.unlinkSync(path.join(PRINT_DIR, name));
  }
}

const calls: string[] = [];

function blockNetwork() {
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
}

describe(`PA and FL golden print fixtures`, () => {
  beforeAll(() => {
    if (process.env.UPDATE_GOLDEN_PRINT_FIXTURES === `1` && process.env.CI) {
      throw new Error(`UPDATE_GOLDEN_PRINT_FIXTURES must not be set when CI is set`);
    }
    if (process.env.UPDATE_GOLDEN_PRINT_FIXTURES === `1`) updateFixtures();
  });

  beforeEach(() => {
    blockNetwork();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it(`fails when the fixture writer is enabled in CI`, () => {
    const enabledInCi = process.env.UPDATE_GOLDEN_PRINT_FIXTURES === `1` && Boolean(process.env.CI);
    expect(enabledInCi).toBe(false);
  });

  it(`lists exactly the PA and FL goldens and no other golden-print file`, () => {
    const names = paFlProfiles();
    expect(names).toHaveLength(37);
    expect(names).not.toContain(`profilePAkSinglePfd`);
    expect(names).not.toContain(`profileWAzMfjW2`);
    const rows = loadManifest();
    expect(rows.map((row) => row.profile)).toEqual(names);
    for (const row of rows) {
      expect(row.residence, row.profile).toBe(build(row.profile).residence);
      expect([`pa`, `paPartYear`, `fl`]).toContain(row.residence);
      if (REFUSED[row.profile]) {
        expect(row.expect, row.profile).toBe(`refused`);
        expect(row.knockout, row.profile).toBe(REFUSED[row.profile]);
      } else {
        expect(row.expect, row.profile).toBeUndefined();
        expect(row.knockout, row.profile).toBeUndefined();
      }
    }
    const referenced = rows
      .map((row) => row.facts)
      .filter((rel) => rel.startsWith(`golden-print/`))
      .map((rel) => path.basename(rel));
    expect(fs.readdirSync(PRINT_DIR).sort()).toEqual([`manifest.json`, ...referenced].sort());
  });

  it(`stores each row as the fact graph JSON`, () => {
    for (const row of loadManifest()) {
      const fileFacts = factsOfFile(resolveFacts(row.facts));
      expect(fileFacts, row.profile).toEqual(build(row.profile).json);
    }
  });

  it(`round-trips every row through the encrypted save without a network call`, async () => {
    for (const row of loadManifest()) {
      const fileFacts = factsOfFile(resolveFacts(row.facts));
      const state = createSaveState(fileFacts);
      const envelope = await encryptText(JSON.stringify(state), PASSPHRASE, MIN_PBKDF2_ITERATIONS);
      const plaintext = await decryptText(envelope, PASSPHRASE);
      const migrated = migrateSaveState(parseJson(plaintext));
      assertFactsMatchDictionary(migrated.facts);
      const again = new InterceptingFactGraph(migrated.facts).toJSON();
      // Values, not key order. A reused submission-blocking export keeps the order it was written in.
      expect(JSON.parse(again), row.profile).toEqual(fileFacts);
      expect(calls, row.profile).toEqual([]);
    }
  }, 600_000);

  it(`matches the frozen Golden T and Golden X saves to the print facts`, async () => {
    const plain = await importSaveFile(fs.readFileSync(path.join(FIXTURE_DIR, `golden-t.json`), `utf8`));
    assertFactsMatchDictionary(plain.facts);
    expect(plain.facts).toEqual(factsOfFile(resolveFacts(`submission-blocking/golden-profileT-complete.json`)));

    const encrypted = await importSaveFile(
      fs.readFileSync(path.join(FIXTURE_DIR, `golden-x.encrypted.json`), `utf8`),
      PASSPHRASE
    );
    assertFactsMatchDictionary(encrypted.facts);
    expect(encrypted.facts).toEqual(factsOfFile(resolveFacts(`submission-blocking/golden-profileX-complete.json`)));
    expect(calls).toEqual([]);
  }, 120_000);
});
