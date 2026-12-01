# Frozen save files

Generated at main `8b8084f9b56352e1d7406d60ceb5422becc0b743` on 2026-11-26 from the synthetic golden profiles. Test-only. No real taxpayer data, no real identifiers, and no credentials.

| File                      | Export                              | Profile                                  |
| ------------------------- | ----------------------------------- | ---------------------------------------- |
| `golden-t.json`           | Plaintext `df-save-state`           | Golden T, `profileTFlMfjSpouseScheduleC` |
| `golden-x.encrypted.json` | Encrypted `df-save-state-encrypted` | Golden X, `profileXPaMfj8959`            |
| `golden-o.encrypted.json` | Encrypted `df-save-state-encrypted` | Golden O, `profileOFlQdcgK1`             |
| `golden-l.json`           | Plaintext `df-save-state`           | Golden L, `profileLFlSinglePabInterest`  |
| `golden-aa.json`          | Plaintext `df-save-state`           | Golden AA, `profileAAPaMfjAmtPhaseout`   |

`golden-t.json` and `golden-x.encrypted.json` are what `exportSaveFile` wrote at that commit, pretty-printed with two-space JSON. `savedAt` is `2026-11-26T00:00:00.000Z`, the generation date.

Golden X uses the fixed test passphrase `correct horse battery staple` (`PASSPHRASE` in `saveStateTestUtils.ts`). That passphrase is test-only. It is not a user passphrase, and it is not stored in the encrypted file. The KDF is the production `PBKDF2_ITERATIONS` (600000), which is what `exportSaveFile` writes. Salt and IV are the random values from this one generation.

`golden-o.encrypted.json`, `golden-l.json`, and `golden-aa.json` were generated at main `028b14c99106e13027757a4c429e926420e44181` on 2026-12-01, the same way. They are what `exportSaveFile` wrote at that commit, pretty-printed with two-space JSON. `savedAt` is `2026-12-01T00:00:00.000Z`, the generation date. That commit's save-state version is 3, so these three files are version 3. The Golden T and Golden X files above stay version 2.

These three files were not regenerated when main moved to `fde993fbc30f422b3d13508ec46a3be0e96f4d20`. That commit only bumps `cross-spawn` in `direct-file/df-client/package-lock.json` and does not change fact-graph export, so the bytes generated at `028b14c99106e13027757a4c429e926420e44181` stay the fixtures.

Golden O (`profileOFlQdcgK1`, Florida QDCG and Schedule E / K-1) is the encrypted export. It uses the same test-only passphrase and the production `PBKDF2_ITERATIONS` (600000). Salt and IV are the random values from this one generation. The passphrase is not stored in the file. Golden L (`profileLFlSinglePabInterest`, Florida single, 1099-INT boxes 8 and 9, Form 6251 line 2g) is plaintext. Golden AA (`profileAAPaMfjAmtPhaseout`, Pennsylvania married filing jointly, AMT exemption phaseout) is plaintext, not encrypted.

Golden L and Golden AA import with complete headline lines. Golden O's AGI is complete. Its total tax (`27134.00`), refund (`866.00`), and amount owed (`0.00`) are the golden amounts, and `complete` is false for those three: the profile leaves `/scheduleEEstates/*/hasPriorYearUnallowedPassiveLoss` unanswered, so `/totalTax` stays incomplete. The import validator accepts the file.

`frozenSaveFixtures.test.ts` imports each file with the current build and checks the headline lines the golden scenario checks: AGI (`/agi`), total tax (`/totalTax`), and refund (`/overpayment`) or amount owed (`/balanceDue`).

## Do not edit these files

`importSaveFile` rejects a fact path this build's dictionary does not have. If a later change renames or removes a path that is stored here, that test fails. The fix is a reviewed save-state migration. Do not edit a fixture to make the test pass. Editing the fixture would hide the break for someone who saved a return at this build.

The same rule covers the files generated at `028b14c99106e13027757a4c429e926420e44181`. Do not edit `golden-o.encrypted.json`, `golden-l.json`, or `golden-aa.json` to make the test pass. If a path those files store is renamed or removed, the fix is a reviewed save-state migration.

## Contracts

Writable-dictionary contracts. Test-only. Each file is the sorted JSON `npx vite-node src/saveState/writableContract.ts --write <file>` wrote at one main commit, after `npm run generate-fact-dictionary`. No taxpayer data: dictionary paths and enum option values only.

| File                       | Save version | Generated at                               | Paths |
| -------------------------- | ------------ | ------------------------------------------ | ----- |
| `writableContract.v3.json` | 3            | `3ff304f67f94cb6e1655f0d4b9d338b30b0475de` | 998   |
| `writableContract.v2.json` | 2            | `077152a1c71845e4c2603c3b491f8df6b5522286` | 993   |

`generatedAt` is the full main SHA (`git rev-parse HEAD`). The path count includes `/meta/migrationsApplied`. The rest are every writable fact that commit's dictionary loads: 997 at v3, 992 at v2. A regex over `<Writable>` tags can come out 2 lower (995 and 990). Every one of those facts has a persister mapping, so the builder did not drop any.

`writableContract.v2.json` was generated at `077152a1`, the last main before save-state v3, with this builder copied into a worktree after `npm run generate-fact-dictionary`.

### Do not edit these files

`writableContract.test.ts` compares each contract to this build's dictionary. A renamed path, a retyped path, or an enum option that disappeared fails that test unless a save-state migration lists the path. Do not edit a contract to make the test pass. Editing the contract would hide the break for someone who saved a return at that build.

A path goes into `MIGRATED_ABSTRACT_PATHS[k]` only with a migration in `upgrade()` from vk. `migrationCoverage.test.ts` imports a synthetic vk and v1 save holding every listed path. A new persister type needs its samples added there.
