/**
 * #186: knockouts and top-level submission-blocking facts are complete when they don't apply.
 *
 * fact-graph-scala `Any` is Complete(false) only when every operand is complete false, so one incomplete knockout leaves
 * /flowIsKnockedOut incomplete on a clean return. The server and client gates (FactGraphService.submissionBlockingFactPaths
 * and Condition.ts submissionBlockingFactPaths) accept a top-level blocking fact only on a complete false, so every
 * clean golden end-to-end scenario (synthetic data) and backend scenario must have each /flowIsKnockedOut operand
 * Complete(false) and each top-level blocking fact complete.
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import type { ConcretePath, FactGraph } from '@irs/js-factgraph-scala';
import { setupFactGraph } from '../setupFactGraph.js';
import { goldenProfiles } from '../scenarioTests/goldenProfiles.js';
import { submissionBlockingFactsRequiringValue } from '../../fact-dictionary/generated/submissionBlockingFacts.js';
import {
  createBooleanWrapper,
  createCollectionWrapper,
  createDollarWrapper,
  createEnumWrapper,
} from '../persistenceWrappers.js';
import {
  baseFilerData,
  basePrimaryFilerHSAFactsWithoutContributionAmounts,
  makeSimpleHsaDistributionDataWithoutCollection,
  mfsFilerData,
  primaryFilerId,
  singleFilerWithHsaDeductions,
  spouseId,
  mfjBothWithQualifiedHsaDeductions,
} from '../testData.js';

const FLOW_XML = `./src/fact-dictionary/generate-src/xml-src/flow.xml`;
const SCENARIOS = `./src/test/factDictionaryTests/backend-scenarios`;
const SUBMISSION_BLOCKING = path.join(`..`, `..`, `backend`, `src`, `test`, `resources`, `submission-blocking`);
const BACKEND_GOLDEN = path.join(SUBMISSION_BLOCKING, `golden-profile5-complete.json`);
const BACKEND_GOLDEN_H = path.join(SUBMISSION_BLOCKING, `golden-profileH-complete.json`);
const BACKEND_GOLDEN_G = path.join(SUBMISSION_BLOCKING, `golden-profileG-complete.json`);
const BACKEND_GOLDEN_M = path.join(SUBMISSION_BLOCKING, `golden-profileM-complete.json`);
const BACKEND_GOLDEN_Q = path.join(SUBMISSION_BLOCKING, `golden-profileQ-complete.json`);
const BACKEND_GOLDEN_R = path.join(SUBMISSION_BLOCKING, `golden-profileR-complete.json`);
const BACKEND_GOLDEN_S = path.join(SUBMISSION_BLOCKING, `golden-profileS-complete.json`);
const BACKEND_GOLDEN_T = path.join(SUBMISSION_BLOCKING, `golden-profileT-complete.json`);
const BACKEND_GOLDEN_U = path.join(SUBMISSION_BLOCKING, `golden-profileU-complete.json`);
const BACKEND_GOLDEN_V = path.join(SUBMISSION_BLOCKING, `golden-profileV-complete.json`);
const BACKEND_GOLDEN_W = path.join(SUBMISSION_BLOCKING, `golden-profileW-complete.json`);
const BACKEND_GOLDEN_X = path.join(SUBMISSION_BLOCKING, `golden-profileX-complete.json`);
const BACKEND_GOLDEN_Y = path.join(SUBMISSION_BLOCKING, `golden-profileY-complete.json`);
const BACKEND_GOLDEN_Z = path.join(SUBMISSION_BLOCKING, `golden-profileZ-complete.json`);
const BACKEND_GOLDEN_AA = path.join(SUBMISSION_BLOCKING, `golden-profileAA-complete.json`);
const BACKEND_GOLDEN_AB = path.join(SUBMISSION_BLOCKING, `golden-profileAB-complete.json`);
const BACKEND_GOLDEN_AC = path.join(SUBMISSION_BLOCKING, `golden-profileAC-complete.json`);
const BACKEND_GOLDEN_AD = path.join(SUBMISSION_BLOCKING, `golden-profileAD-complete.json`);
const BACKEND_GOLDEN_AE = path.join(SUBMISSION_BLOCKING, `golden-profileAE-complete.json`);
const BACKEND_GOLDEN_AF = path.join(SUBMISSION_BLOCKING, `golden-profileAF-complete.json`);
const BACKEND_GOLDEN_AG = path.join(SUBMISSION_BLOCKING, `golden-profileAG-complete.json`);

/** The operands of /flowIsKnockedOut's Any: [path, negated]. */
function knockoutOperands(): [string, boolean][] {
  const xml = fs.readFileSync(FLOW_XML, `utf-8`);
  const fact = xml.match(/<Fact path="\/flowIsKnockedOut">[\s\S]*?<\/Fact>/)![0];
  const body = fact.match(/<Derived>\s*<Any>([\s\S]*)<\/Any>\s*<\/Derived>/)![1];
  const out: [string, boolean][] = [];
  for (const m of body.matchAll(
    /<Not>\s*<Dependency[^>]*path="([^"]+)"[^>]*\/>\s*<\/Not>|<Dependency[^>]*path="([^"]+)"[^>]*\/>/g
  )) {
    out.push(m[1] ? [m[1], true] : [m[2], false]);
  }
  return out;
}

/** Persisted metadata such as /meta/migrationsApplied is not a fact. */
const withoutMeta = (facts: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(facts).filter(([k]) => !k.startsWith(`/meta/`)));

const returns: [string, Record<string, unknown>][] = [
  ...Object.entries(goldenProfiles).map(([k, v]) => [`golden profile ${k}`, v] as [string, Record<string, unknown>]),
  [`backend golden-profile5-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN, `utf-8`)).facts],
  [`backend golden-profileH-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_H, `utf-8`)).facts],
  [`backend golden-profileG-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_G, `utf-8`)).facts],
  [`backend golden-profileM-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_M, `utf-8`)).facts],
  [`backend golden-profileQ-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_Q, `utf-8`)).facts],
  [`backend golden-profileR-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_R, `utf-8`)).facts],
  [`backend golden-profileS-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_S, `utf-8`)).facts],
  [`backend golden-profileT-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_T, `utf-8`)).facts],
  [`backend golden-profileU-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_U, `utf-8`)).facts],
  [`backend golden-profileV-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_V, `utf-8`)).facts],
  [`backend golden-profileW-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_W, `utf-8`)).facts],
  [`backend golden-profileX-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_X, `utf-8`)).facts],
  [`backend golden-profileY-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_Y, `utf-8`)).facts],
  [`backend golden-profileZ-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_Z, `utf-8`)).facts],
  [`backend golden-profileAA-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AA, `utf-8`)).facts],
  [`backend golden-profileAB-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AB, `utf-8`)).facts],
  [`backend golden-profileAC-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AC, `utf-8`)).facts],
  [`backend golden-profileAD-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AD, `utf-8`)).facts],
  [`backend golden-profileAE-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AE, `utf-8`)).facts],
  [`backend golden-profileAF-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AF, `utf-8`)).facts],
  [`backend golden-profileAG-complete.json`, JSON.parse(fs.readFileSync(BACKEND_GOLDEN_AG, `utf-8`)).facts],
  ...fs
    .readdirSync(SCENARIOS)
    .filter((f) => f.endsWith(`.json`))
    .sort()
    .map(
      (f) => [f, JSON.parse(fs.readFileSync(`${SCENARIOS}/${f}`, `utf-8`)).facts] as [string, Record<string, unknown>]
    ),
];

const read = (factGraph: FactGraph, p: string) => {
  const r = factGraph.get(p as ConcretePath);
  return { complete: r.complete, value: r.hasValue ? r.get : undefined };
};

describe(`knockouts are complete false when they don't apply (#186)`, () => {
  const operands = knockoutOperands();

  it(`reads the /flowIsKnockedOut operands`, () => {
    expect(operands.length).toBeGreaterThan(100);
    expect(operands.filter(([, neg]) => neg).length).toBeGreaterThan(0);
  });

  it(`every operand is Complete(false) and every top-level blocking fact is complete on every clean return`, () => {
    const failures: string[] = [];
    let clean = 0;
    for (const [name, facts] of returns) {
      const { factGraph } = setupFactGraph(withoutMeta(facts));
      // A return is knocked out when any operand reads true (complete or placeholder); the rest are clean.
      const fired = operands.some(([p, neg]) => {
        const { value } = read(factGraph, p);
        return neg ? value === false : value === true;
      });
      if (fired) continue;
      clean++;
      for (const [p, neg] of operands) {
        const { complete, value } = read(factGraph, p);
        if (!complete || value !== neg)
          failures.push(`${name}: ${neg ? `Not ` : ``}${p} = ${complete ? `` : `incomplete `}${value}`);
      }
      const questions = read(factGraph, `/schedule3AQuestionsComplete`);
      for (const p of submissionBlockingFactsRequiringValue) {
        const { complete, value } = read(factGraph, p);
        // 2026 draft Form 1040 line 33 adds line 32c (line 32a minus line 32b). When Schedule 3-A is attached and
        // line 6 is more than zero, line 32b stays incomplete until line 7 is answered, and until line 8 is
        // answered when line 7 is yes (8 U.S.C. 1641(b)). /owesBalance is then incomplete, so
        // /achPaymentDateInThePast (the ACH debit date is in the past) is incomplete too. /flowIncomplete already
        // stops the return.
        if (!complete && p === `/achPaymentDateInThePast` && questions.complete && questions.value === false) {
          continue;
        }
        if (!complete) failures.push(`${name}: top-level blocking ${p} = incomplete ${value}`);
      }
      const ko = read(factGraph, `/flowIsKnockedOut`);
      if (!ko.complete || ko.value !== false) failures.push(`${name}: /flowIsKnockedOut = ${ko.complete} ${ko.value}`);
    }
    expect(failures).toEqual([]);
    // Most returns are clean. Schedule C still stops on Form 8995 (#87). Schedule 3-A prints (#239), so an EIC or
    // ACTC return is clean unless another knockout fires.
    expect(clean).toBeGreaterThan(90);
  }, 600000);
});

const t = createBooleanWrapper(true);
const distId = `186a0000-0000-4000-8000-000000000001`;
const hsaDistribution = (extra: Record<string, unknown>) => ({
  ...singleFilerWithHsaDeductions,
  '/hsaDistributions': createCollectionWrapper([distId]),
  ...makeSimpleHsaDistributionDataWithoutCollection(distId, 500),
  ...extra,
});

/** Each changed knockout still fires in its true case. */
const trueCases: [string, string, Record<string, unknown>][] = [
  [
    `HSA MFS line 6 "yes"`,
    `/flowKnockoutMFSLine6Check`,
    {
      ...baseFilerData,
      ...mfsFilerData,
      ...basePrimaryFilerHSAFactsWithoutContributionAmounts,
      [`/filers/#${primaryFilerId}/typeOfHdhp`]: createEnumWrapper(`family`, `/typeOfHdhpOptions`),
      [`/filers/#${primaryFilerId}/writableMfsLine6Check`]: t,
    },
  ],
  [
    `qualified HSA funding distribution, primary filer`,
    `/flowKnockoutMadeQualifiedHsaFundingDistribution`,
    { ...singleFilerWithHsaDeductions, [`/filers/#${primaryFilerId}/hasMadeQualifiedHsaFundingDistribution`]: t },
  ],
  [
    `qualified HSA funding distribution, spouse on a joint return`,
    `/flowKnockoutMadeQualifiedHsaFundingDistribution`,
    { ...mfjBothWithQualifiedHsaDeductions, [`/filers/#${spouseId}/hasMadeQualifiedHsaFundingDistribution`]: t },
  ],
  [
    `Archer MSA or Medicare Advantage MSA`,
    `/flowKnockoutHsaMedicalSavingsAccountType`,
    { ...singleFilerWithHsaDeductions, '/hasHsaMedicalSavingsAccountType': t },
  ],
  [
    `excess HSA contributions from a prior year`,
    `/flowKnockoutHsaExcessContributions`,
    { ...singleFilerWithHsaDeductions, '/writableHasHsaExcessContributionsPreviousYear': t },
  ],
  [
    `HSA distribution code other than normal`,
    `/flowKnockoutHsaDistributionCode`,
    hsaDistribution({
      [`/hsaDistributions/#${distId}/hsaDistributionCode`]: createEnumWrapper(
        `disability`,
        `/hsaDistributionCodeOptions`
      ),
    }),
  ],
  [
    `earnings on excess HSA contributions`,
    `/flowKnockoutEarningsOnExcessContributions`,
    hsaDistribution({
      [`/hsaDistributions/#${distId}/hasWithdrawnExcessContributions`]: t,
      [`/hsaDistributions/#${distId}/writableWithdrawnExcessContributionsAmount`]: createDollarWrapper(`100`),
      [`/hsaDistributions/#${distId}/writableEarningsOnExcessContributions`]: createDollarWrapper(`10`),
    }),
  ],
  [
    `HSA distribution not used for qualified medical expenses`,
    `/flowKnockoutHsaUnqualifiedDistributions`,
    hsaDistribution({ [`/hsaDistributions/#${distId}/writableQualifiedMedExpenses`]: createDollarWrapper(`100`) }),
  ],
  [
    `HSA distribution after death with a fair market value`,
    `/flowKnockoutHsaDistributionFMV`,
    hsaDistribution({
      [`/hsaDistributions/#${distId}/hsaDistributionCode`]: createEnumWrapper(
        `deathOtherThanCode6`,
        `/hsaDistributionCodeOptions`
      ),
      [`/hsaDistributions/#${distId}/writableFmvOnDateOfDeath`]: createDollarWrapper(`500`),
    }),
  ],
];

describe(`changed knockouts keep their true cases (#186)`, () => {
  for (const [desc, p, facts] of trueCases) {
    it(`${p}: ${desc}`, () => {
      const { factGraph } = setupFactGraph(facts);
      expect(read(factGraph, p).value).toBe(true);
    });
  }
});
