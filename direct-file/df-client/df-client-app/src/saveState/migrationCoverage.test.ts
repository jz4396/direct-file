import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { SaveStateError } from './saveStateErrors.js';
import { abstractPath, assertFactsMatchDictionary, writableDictionaryMaps } from './saveStateFacts.js';
import type { WritableDictionaryMaps } from './saveStateFacts.js';
import {
  DEFAULT_TAX_YEAR,
  MIGRATED_ABSTRACT_PATHS,
  migrateSaveState,
  SAVE_STATE_FORMAT,
  SAVE_STATE_VERSION,
} from './saveStateSchema.js';
import type { PersistedFacts } from './saveStateSchema.js';
import type { WritableContract } from './writableContract.js';

/**
 * A path listed in `MIGRATED_ABSTRACT_PATHS` has to be backed by a migration that still imports a vk save and a v1
 * save. Listing the path alone is not enough: the writable-contract guard treats that list as already migrated.
 */

const FIXTURE_DIR = path.resolve(__dirname, `fixtures`);
const PERSISTER = `gov.irs.factgraph.persisters.`;
const COLLECTION = `${PERSISTER}CollectionWrapper`;

/**
 * Item values tried for each persister type. A type that is not here fails closed (`no-sample`) until this table
 * grows in the same change as the migration.
 */
const SAMPLES_BY_TYPE: Record<string, readonly unknown[]> = {
  BooleanWrapper: [true, false],
};

export type MigrationCoverageFinding = {
  kind: `bad-version` | `no-contract` | `not-in-contract` | `no-sample` | `rejected` | `survived`;
  version: number;
  path: string;
  detail?: string;
};

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === `object` && v !== null && !Array.isArray(v);

/**
 * Stable lowercase UUID for one `*` segment of one sample. Sample 0, star 0 is
 * `b1111111-1111-4111-8111-111111111111`.
 */
function sampleUuid(sampleIndex: number, starIndex: number): string {
  const sample = sampleIndex + 1;
  const star = starIndex + 1;
  if (sample < 16 && star < 16) {
    const s = sample.toString(16);
    const t = star.toString(16);
    return `b${s.repeat(7)}-${s.repeat(4)}-4${t.repeat(3)}-8${t.repeat(3)}-${s.repeat(12)}`;
  }
  const hex = (n: number, width: number) => n.toString(16).padStart(width, `0`).slice(-width);
  return `${hex(sample, 8)}-${hex(star, 4)}-4${hex(star, 3)}-8${hex(sample, 3)}-${hex(sample, 12)}`;
}

function wrapperName(persisterType: string): string {
  return persisterType.startsWith(PERSISTER) ? persisterType.slice(PERSISTER.length) : persisterType;
}

/** Fact paths on a migrate result. An envelope's facts win; a bare v1 file is itself. */
function factRecord(result: unknown): Record<string, unknown> | undefined {
  if (!isPlainObject(result)) return undefined;
  if (`facts` in result) return isPlainObject(result.facts) ? result.facts : undefined;
  return result;
}

/**
 * One concrete save for `factPath`. Each `*` becomes a fixed UUID. A collection prefix that is a
 * `CollectionWrapper` in both vk and the current dictionary is stored with `{ items: [id] }`.
 */
function buildFacts(
  factPath: string,
  persisterType: string,
  sample: unknown,
  sampleIndex: number,
  contract: WritableContract,
  current: WritableDictionaryMaps
): PersistedFacts {
  const facts: PersistedFacts = {};
  const parts = factPath.split(`/`);
  let abstract = ``;
  let concrete = ``;
  let star = 0;
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part === `*`) {
      const id = sampleUuid(sampleIndex, star);
      star += 1;
      if (contract.facts[abstract] === COLLECTION && current.facts.get(abstract) === COLLECTION) {
        facts[concrete] = { $type: COLLECTION, item: { items: [id] } };
      }
      abstract += `/*`;
      concrete += `/#${id}`;
    } else {
      abstract += `/${part}`;
      concrete += `/${part}`;
    }
  }
  facts[concrete] = { $type: persisterType, item: sample };
  return facts;
}

function envelope(version: number, facts: PersistedFacts): Record<string, unknown> {
  return {
    format: SAVE_STATE_FORMAT,
    version,
    taxYear: DEFAULT_TAX_YEAR,
    savedAt: `2026-11-30T00:00:00.000Z`,
    facts,
  };
}

/**
 * Findings are deduplicated per `(kind, version, path)`.
 * Checks run in this order: `bad-version`, `no-contract`, `not-in-contract`, `no-sample`, then `migrate`.
 */
export function migrationCoverageFindings(
  migrated: Record<number, readonly string[]>,
  contracts: ReadonlyMap<number, WritableContract>,
  migrate: (raw: unknown) => unknown = migrateSaveState,
  currentVersion: number = SAVE_STATE_VERSION
): MigrationCoverageFinding[] {
  const findings: MigrationCoverageFinding[] = [];
  const seen = new Set<string>();
  const add = (finding: MigrationCoverageFinding) => {
    const key = `${finding.kind}\0${finding.version}\0${finding.path}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push(finding);
  };

  let current: WritableDictionaryMaps | undefined;

  for (const [key, paths] of Object.entries(migrated)) {
    const version = Number(key);
    for (const factPath of paths) {
      if (!Number.isInteger(version) || version < 2 || version >= currentVersion) {
        add({ kind: `bad-version`, version, path: factPath });
        continue;
      }
      const contract = contracts.get(version);
      if (!contract) {
        add({ kind: `no-contract`, version, path: factPath });
        continue;
      }
      const persisterType = contract.facts[factPath];
      if (persisterType === undefined) {
        add({ kind: `not-in-contract`, version, path: factPath });
        continue;
      }
      const samples = SAMPLES_BY_TYPE[wrapperName(persisterType)];
      if (!samples) {
        add({ kind: `no-sample`, version, path: factPath });
        continue;
      }
      const dictionary = (current ??= writableDictionaryMaps());
      samples.forEach((sample, sampleIndex) => {
        const facts = buildFacts(factPath, persisterType, sample, sampleIndex, contract, dictionary);
        const saves = [envelope(version, facts), facts];
        for (const save of saves) {
          try {
            const result = migrate(structuredClone(save));
            const migratedFacts = factRecord(result);
            if (migratedFacts && Object.keys(migratedFacts).some((concrete) => abstractPath(concrete) === factPath)) {
              add({ kind: `survived`, version, path: factPath });
            }
          } catch (error) {
            const finding: MigrationCoverageFinding = { kind: `rejected`, version, path: factPath };
            if (error instanceof SaveStateError) finding.detail = error.code;
            add(finding);
          }
        }
      });
    }
  }

  return findings;
}

function loadContracts(): Map<number, WritableContract> {
  const contracts = new Map<number, WritableContract>();
  for (const name of fs.readdirSync(FIXTURE_DIR).sort()) {
    if (!/^writableContract\.v\d+\.json$/.test(name)) continue;
    const contract = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, name), `utf8`)) as WritableContract;
    contracts.set(contract.saveStateVersion, contract);
  }
  return contracts;
}

const FORM_8949_PATH = `/form8949Transactions/*/dateAcquiredIsVariousOrInherited`;

describe(`migration coverage`, () => {
  const contracts = loadContracts();

  it(`has no findings for the shipped migration list`, () => {
    expect(migrationCoverageFindings(MIGRATED_ABSTRACT_PATHS, contracts, migrateSaveState)).toEqual([]);
  });

  it(`rewrites Form 8949 column (b) on a synthetic v2 envelope and a v1 file`, () => {
    const id = `b1111111-1111-4111-8111-111111111111`;
    const old = `/form8949Transactions/#${id}/dateAcquiredIsVariousOrInherited`;
    const kind = `/form8949Transactions/#${id}/dateAcquiredKind`;
    const factsFor = (item: boolean): PersistedFacts => ({
      '/form8949Transactions': { $type: COLLECTION, item: { items: [id] } },
      [old]: { $type: `${PERSISTER}BooleanWrapper`, item },
    });
    const v2 = (item: boolean) => ({
      format: SAVE_STATE_FORMAT,
      version: 2 as const,
      taxYear: DEFAULT_TAX_YEAR,
      savedAt: `2026-11-30T00:00:00.000Z`,
      facts: factsFor(item),
    });
    const dated = {
      $type: `${PERSISTER}EnumWrapper`,
      item: { value: [`date`], enumOptionsPath: `/form8949DateAcquiredKindOptions` },
    };

    for (const raw of [v2(false), factsFor(false)]) {
      const state = migrateSaveState(raw);
      expect(state.version).toBe(3);
      expect(state.facts[old]).toBeUndefined();
      expect(state.facts[kind]).toEqual(dated);
    }
    for (const raw of [v2(true), factsFor(true)]) {
      const state = migrateSaveState(raw);
      expect(state.version).toBe(3);
      expect(state.facts[old]).toBeUndefined();
      expect(state.facts[kind]).toBeUndefined();
    }
  });

  describe(`negative cases`, () => {
    it(`rejects a listing at the current version`, () => {
      expect(migrationCoverageFindings({ 3: [FORM_8949_PATH] }, contracts, migrateSaveState, 3)).toEqual([
        { kind: `bad-version`, version: 3, path: FORM_8949_PATH },
      ]);
    });

    it(`rejects a listing below version 2`, () => {
      expect(migrationCoverageFindings({ 0: [FORM_8949_PATH] }, contracts)).toEqual([
        { kind: `bad-version`, version: 0, path: FORM_8949_PATH },
      ]);
    });

    it(`rejects a path the version's contract never wrote`, () => {
      expect(migrationCoverageFindings({ 2: [`/notAFact`] }, contracts)).toEqual([
        { kind: `not-in-contract`, version: 2, path: `/notAFact` },
      ]);
    });

    it(`rejects a version that has no committed contract`, () => {
      const v2 = contracts.get(2);
      if (!v2) throw new Error(`v2 contract was not loaded`);
      const onlyV2 = new Map([[2, v2]]);
      expect(migrationCoverageFindings({ 3: [FORM_8949_PATH] }, onlyV2, migrateSaveState, 4)).toEqual([
        { kind: `no-contract`, version: 3, path: FORM_8949_PATH },
      ]);
    });

    it(`rejects a persister type with no samples before migrate runs`, () => {
      const v2 = contracts.get(2);
      if (!v2) throw new Error(`v2 contract was not loaded`);
      const clone = structuredClone(v2);
      clone.facts[`/fakeMigratedDollar`] = `${PERSISTER}DollarWrapper`;
      let calls = 0;
      const migrate = () => {
        calls += 1;
        return {};
      };
      expect(migrationCoverageFindings({ 2: [`/fakeMigratedDollar`] }, new Map([[2, clone]]), migrate)).toEqual([
        { kind: `no-sample`, version: 2, path: `/fakeMigratedDollar` },
      ]);
      expect(calls).toBe(0);
    });

    it(`reports one invalid-facts rejection when migrate does not rewrite the path`, () => {
      let calls = 0;
      const migrate = (raw: unknown) => {
        calls += 1;
        const isV1 = isPlainObject(raw) && !(`format` in raw) && !(`version` in raw);
        assertFactsMatchDictionary((isV1 ? raw : (raw as { facts: PersistedFacts }).facts) as PersistedFacts);
        return raw;
      };
      expect(migrationCoverageFindings(MIGRATED_ABSTRACT_PATHS, contracts, migrate)).toEqual([
        { kind: `rejected`, version: 2, path: FORM_8949_PATH, detail: `invalid-facts` },
      ]);
      expect(calls).toBe(4);
    });

    it(`reports a path that is still present after the version bump`, () => {
      let calls = 0;
      const migrate = (raw: unknown) => {
        calls += 1;
        const isV1 = isPlainObject(raw) && !(`format` in raw) && !(`version` in raw);
        if (isV1) {
          return {
            format: SAVE_STATE_FORMAT,
            version: SAVE_STATE_VERSION,
            taxYear: DEFAULT_TAX_YEAR,
            savedAt: `2026-11-30T00:00:00.000Z`,
            facts: raw,
          };
        }
        return { ...(raw as Record<string, unknown>), version: SAVE_STATE_VERSION };
      };
      expect(migrationCoverageFindings(MIGRATED_ABSTRACT_PATHS, contracts, migrate)).toEqual([
        { kind: `survived`, version: 2, path: FORM_8949_PATH },
      ]);
      expect(calls).toBe(4);
    });
  });
});
