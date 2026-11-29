import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { WritableDictionaryMaps, writableDictionaryMaps } from './saveStateFacts.js';
import { MIGRATED_ABSTRACT_PATHS, SAVE_STATE_VERSION } from './saveStateSchema.js';
import type { WritableContract } from './writableContract.js';

/**
 * A writable path that changes shape has to ship with a migration. New paths are not findings.
 * A path listed in `MIGRATED_ABSTRACT_PATHS` at a version >= the contract's is already migrated.
 */

const FIXTURE_DIR = path.resolve(__dirname, `fixtures`);
const PERSISTER = `gov.irs.factgraph.persisters.`;
const ENUM_TYPES = new Set([`${PERSISTER}EnumWrapper`, `${PERSISTER}MultEnumWrapper`]);

export type ContractFinding = {
  kind: `missing` | `retyped` | `options-path` | `enum-value`;
  path: string;
  value?: string;
};

function isMigrated(factPath: string, contractVersion: number, migrated: Record<number, readonly string[]>): boolean {
  return Object.entries(migrated).some(([version, paths]) => {
    const from = Number(version);
    return Number.isInteger(from) && from >= contractVersion && paths.includes(factPath);
  });
}

/**
 * Differences that would make a save from `contract` fail import, ignoring paths a later migration already rewrites.
 */
export function contractFindings(
  contract: WritableContract,
  current: WritableDictionaryMaps,
  migrated: Record<number, readonly string[]>
): ContractFinding[] {
  const findings: ContractFinding[] = [];
  const version = contract.saveStateVersion;

  for (const factPath of Object.keys(contract.facts).sort()) {
    if (isMigrated(factPath, version, migrated)) continue;
    const previous = contract.facts[factPath];
    const next = current.facts.get(factPath);
    if (next === undefined) findings.push({ kind: `missing`, path: factPath });
    else if (next !== previous) findings.push({ kind: `retyped`, path: factPath });
  }

  for (const factPath of Object.keys(contract.enumOptionsPathByFact).sort()) {
    if (isMigrated(factPath, version, migrated)) continue;
    if (!current.facts.has(factPath)) continue;
    const nextType = current.facts.get(factPath);
    if (!nextType || !ENUM_TYPES.has(nextType)) continue;
    if (current.enumOptionsPathByFact.get(factPath) !== contract.enumOptionsPathByFact[factPath]) {
      findings.push({ kind: `options-path`, path: factPath });
    }
  }

  for (const optionsPath of Object.keys(contract.enumValuesByOptionsPath).sort()) {
    if (isMigrated(optionsPath, version, migrated)) continue;
    const allowed = current.enumValuesByOptionsPath.get(optionsPath);
    for (const value of [...contract.enumValuesByOptionsPath[optionsPath]].sort()) {
      if (!allowed || !allowed.has(value)) findings.push({ kind: `enum-value`, path: optionsPath, value });
    }
  }

  return findings;
}

function loadContract(name: string): WritableContract {
  return JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, name), `utf8`)) as WritableContract;
}

function contractFiles(): string[] {
  return fs
    .readdirSync(FIXTURE_DIR)
    .filter((name) => /^writableContract\.v\d+\.json$/.test(name))
    .sort();
}

type MutableMaps = {
  facts: Map<string, string>;
  enumOptionsPathByFact: Map<string, string>;
  enumValuesByOptionsPath: Map<string, Set<string>>;
};

function cloneMaps(maps: WritableDictionaryMaps): MutableMaps {
  return {
    facts: new Map(maps.facts),
    enumOptionsPathByFact: new Map(maps.enumOptionsPathByFact),
    enumValuesByOptionsPath: new Map([...maps.enumValuesByOptionsPath].map(([key, values]) => [key, new Set(values)])),
  };
}

function booleanFact(contract: WritableContract): string {
  const found = Object.entries(contract.facts).find(([, type]) => type === `${PERSISTER}BooleanWrapper`)?.[0];
  if (!found) throw new Error(`no Boolean fact in the contract`);
  return found;
}

describe(`writable dictionary contracts`, () => {
  const current = writableDictionaryMaps();
  const files = contractFiles();
  const contracts = files.map((name) => ({ name, contract: loadContract(name) }));
  const v3 = contracts.find((entry) => entry.contract.saveStateVersion === SAVE_STATE_VERSION)?.contract;

  it(`ships a contract for v2 and for the current save version`, () => {
    expect(files).toEqual([`writableContract.v2.json`, `writableContract.v3.json`]);
    expect(contracts.map((entry) => entry.contract.saveStateVersion).sort()).toEqual([2, SAVE_STATE_VERSION]);
    expect(SAVE_STATE_VERSION).toBe(3);
  });

  it(`ties the highest committed contract to SAVE_STATE_VERSION`, () => {
    const highest = Math.max(...contracts.map((entry) => entry.contract.saveStateVersion));
    expect(highest).toBe(SAVE_STATE_VERSION);
    expect(SAVE_STATE_VERSION).toBe(3);
  });

  it.each(contracts)(`$name has no findings against the current dictionary`, ({ contract }) => {
    expect(contractFindings(contract, current, MIGRATED_ABSTRACT_PATHS)).toEqual([]);
  });

  it(`records the main SHAs the contracts were generated at`, () => {
    const v2 = contracts.find((entry) => entry.name === `writableContract.v2.json`)?.contract;
    if (!v2 || !v3) throw new Error(`v2 and v3 contracts were not loaded`);
    expect(v2.saveStateVersion).toBe(2);
    expect(v2.generatedAt.startsWith(`077152a1`)).toBe(true);
    expect(v3.saveStateVersion).toBe(3);
    expect(v3.generatedAt.startsWith(`3ff304f6`)).toBe(true);
    expect(v2.generatedAt).toMatch(/^[0-9a-f]{40}$/);
    expect(v3.generatedAt).toMatch(/^[0-9a-f]{40}$/);
  });

  it(`keeps facts, options paths, and enum values sorted, and keeps the meta fact`, () => {
    for (const { contract } of contracts) {
      expect(Object.keys(contract.facts)).toEqual([...Object.keys(contract.facts)].sort());
      expect(Object.keys(contract.enumOptionsPathByFact)).toEqual(
        [...Object.keys(contract.enumOptionsPathByFact)].sort()
      );
      expect(Object.keys(contract.enumValuesByOptionsPath)).toEqual(
        [...Object.keys(contract.enumValuesByOptionsPath)].sort()
      );
      for (const values of Object.values(contract.enumValuesByOptionsPath)) {
        expect(values).toEqual([...values].sort());
      }
      expect(contract.facts[`/meta/migrationsApplied`]).toBe(`${PERSISTER}IntWrapper`);
    }
  });

  describe(`negative cases on a clone of the current maps`, () => {
    function requireV3(): WritableContract {
      if (!v3) throw new Error(`v3 contract was not loaded`);
      return v3;
    }

    it(`reports one missing finding when a v3 path is removed`, () => {
      const contract = requireV3();
      const pathToRemove = booleanFact(contract);
      const clone = cloneMaps(current);
      clone.facts.delete(pathToRemove);
      expect(contractFindings(contract, clone, MIGRATED_ABSTRACT_PATHS)).toEqual([
        { kind: `missing`, path: pathToRemove },
      ]);
    });

    it(`reports one retyped finding when a Boolean becomes a Dollar`, () => {
      const contract = requireV3();
      const pathToRetype = booleanFact(contract);
      const clone = cloneMaps(current);
      clone.facts.set(pathToRetype, `${PERSISTER}DollarWrapper`);
      expect(contractFindings(contract, clone, MIGRATED_ABSTRACT_PATHS)).toEqual([
        { kind: `retyped`, path: pathToRetype },
      ]);
    });

    it(`reports one finding when an enum value is dropped`, () => {
      const contract = requireV3();
      const optionsPath = Object.keys(contract.enumValuesByOptionsPath).find(
        (key) => contract.enumValuesByOptionsPath[key].length > 0
      );
      if (!optionsPath) throw new Error(`no enum options path in the contract`);
      const dropped = contract.enumValuesByOptionsPath[optionsPath][0];
      const clone = cloneMaps(current);
      const values = clone.enumValuesByOptionsPath.get(optionsPath);
      if (!values) throw new Error(`options path ${optionsPath} is not in the current dictionary`);
      values.delete(dropped);
      expect(contractFindings(contract, clone, MIGRATED_ABSTRACT_PATHS)).toEqual([
        { kind: `enum-value`, path: optionsPath, value: dropped },
      ]);
    });

    it(`reports one finding when a fact's options path changes`, () => {
      const contract = requireV3();
      const factPath = Object.keys(contract.enumOptionsPathByFact)[0];
      if (!factPath) throw new Error(`no enum fact in the contract`);
      const clone = cloneMaps(current);
      clone.enumOptionsPathByFact.set(factPath, `${contract.enumOptionsPathByFact[factPath]}/other`);
      expect(contractFindings(contract, clone, MIGRATED_ABSTRACT_PATHS)).toEqual([
        { kind: `options-path`, path: factPath },
      ]);
    });

    it(`does not report a removed path listed at a version >= the contract`, () => {
      const contract = requireV3();
      const pathToRemove = booleanFact(contract);
      const clone = cloneMaps(current);
      clone.facts.delete(pathToRemove);
      expect(contractFindings(contract, clone, { 3: [pathToRemove] })).toEqual([]);
      expect(contractFindings(contract, clone, { 4: [pathToRemove] })).toEqual([]);
    });

    it(`still reports a removed path listed only at a lower version`, () => {
      const contract = requireV3();
      const pathToRemove = booleanFact(contract);
      const clone = cloneMaps(current);
      clone.facts.delete(pathToRemove);
      expect(contractFindings(contract, clone, { 2: [pathToRemove] })).toEqual([
        { kind: `missing`, path: pathToRemove },
      ]);
    });
  });

  describe(`migration list`, () => {
    it(`lists only paths that are absent from the current dictionary`, () => {
      const listed = Object.values(MIGRATED_ABSTRACT_PATHS).flat();
      expect(listed.length).toBeGreaterThan(0);
      for (const factPath of listed) expect(current.facts.has(factPath)).toBe(false);
    });

    it(`keeps column (b) as a writable Enum whose options include date`, () => {
      const factPath = `/form8949Transactions/*/dateAcquiredKind`;
      expect(current.facts.get(factPath)).toBe(`${PERSISTER}EnumWrapper`);
      const optionsPath = current.enumOptionsPathByFact.get(factPath);
      expect(optionsPath).toBe(`/form8949DateAcquiredKindOptions`);
      expect(optionsPath && current.enumValuesByOptionsPath.get(optionsPath)?.has(`date`)).toBe(true);
    });
  });
});
