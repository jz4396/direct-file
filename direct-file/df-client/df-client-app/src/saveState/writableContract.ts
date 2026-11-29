import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writableDictionaryMaps } from './saveStateFacts.js';
import { SAVE_STATE_VERSION } from './saveStateSchema.js';

/**
 * Sorted snapshot of the writable dictionary one save-state version accepted.
 *
 * `facts` is an abstract path to the persister `$type` `assertFactsMatchDictionary` expects, including
 * `/meta/migrationsApplied`. `enumValuesByOptionsPath` values are sorted. Object keys are sorted.
 * Built from `writableDictionaryMaps()`, the same maps import validation uses.
 */
export interface WritableContract {
  saveStateVersion: number;
  /** Full SHA of the main commit this file was generated from. */
  generatedAt: string;
  facts: Record<string, string>;
  enumOptionsPathByFact: Record<string, string>;
  enumValuesByOptionsPath: Record<string, string[]>;
}

function sortedRecord(map: ReadonlyMap<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of [...map.keys()].sort()) {
    const value = map.get(key);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

function sortedValueLists(map: ReadonlyMap<string, ReadonlySet<string>>): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const key of [...map.keys()].sort()) out[key] = [...(map.get(key) ?? [])].sort();
  return out;
}

/** Contract for this build's dictionary. `generatedAt` is recorded as given (the CLI passes the main SHA). */
export function buildWritableContract(generatedAt: string): WritableContract {
  const maps = writableDictionaryMaps();
  return {
    saveStateVersion: SAVE_STATE_VERSION,
    generatedAt,
    facts: sortedRecord(maps.facts),
    enumOptionsPathByFact: sortedRecord(maps.enumOptionsPathByFact),
    enumValuesByOptionsPath: sortedValueLists(maps.enumValuesByOptionsPath),
  };
}

function gitHead(): string {
  return execFileSync(`git`, [`rev-parse`, `HEAD`], { encoding: `utf8` }).trim();
}

function isDirectRun(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  let self = ``;
  try {
    self = fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
  if (path.resolve(entry) === path.resolve(self)) return true;
  // vite-node removes the script path from argv and leaves its own binary in argv[1].
  return path.basename(entry) === `vite-node` && path.basename(self) === `writableContract.ts`;
}

if (isDirectRun()) {
  const flag = process.argv.indexOf(`--write`);
  const file = flag >= 0 ? process.argv[flag + 1] : undefined;
  if (!file || file.startsWith(`-`)) {
    process.stderr.write(`usage: npx vite-node src/saveState/writableContract.ts --write <file>\n`);
    process.exit(1);
  }
  const contract = buildWritableContract(gitHead());
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(contract, null, 2)}\n`);
  process.stdout.write(
    `wrote ${file} version ${contract.saveStateVersion} paths ${Object.keys(contract.facts).length}\n`
  );
}
