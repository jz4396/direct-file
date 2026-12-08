import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createTinWrapper,
} from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeW2Data,
  mfjFilerData,
  mfsFilerData,
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

/**
 * #93 slice 16. Full-year California resident, W-2 wages only, Form 540.
 * 2026 standard deduction $5,900 single and $11,800 joint. Exemption credit $158 single and $316 joint.
 * Line 19 of $100,000 or less uses the tax table at the integer midpoint of the $100 band.
 * More than $100,000 uses the 2026 rate schedule: round the product half up to cents, add the published
 * base, then round half up to the dollar.
 * Required pin, single, W-2 $85,000: line 19 $79,100, line 31 $3,674, line 32 $158,
 * lines 33, 35, 48, and 64 $3,516.
 * Single taxable income $100,580 (wages $106,480) is the schedule case that the cent-then-dollar round
 * makes $5,672. A single half-up of the exact product is $5,671.
 * Joint wages $150,000: line 19 $138,200, line 31 $5,646, line 32 $316, line 64 $5,330.
 * The published 2026 Schedule Y example, taxable income $125,000, is $4,590.
 * CalEITC stops under federal AGI of $35,000. The 2025 FTB 3514 limit is less than $32,901.
 */
type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
const w2Id2 = `5724bbc0-7e70-435f-8cb3-9de02ae56c21`;
const depId = `6835ccd1-8f81-4460-9dc4-0ef13bf67d32`;
const noW2 = Object.fromEntries(
  Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
);

const cents = (amount: string | number) => {
  const text = String(amount);
  if (!text.includes(`.`)) return `${text}.00`;
  const [whole, frac] = text.split(`.`);
  return `${whole}.${frac.padEnd(2, `0`)}`;
};

const screeners = {
  '/caResidencyStatus': createEnumWrapper(`fullYear`, `/caResidencyOptions`),
  '/caHasScheduleCaAdjustments': createBooleanWrapper(false),
  '/caItemizes': createBooleanWrapper(false),
  '/caRentedPrincipalResidence': createBooleanWrapper(false),
  '/caFilingStatusDiffersFromFederal': createBooleanWrapper(false),
  '/caHasUseTax': createBooleanWrapper(false),
  '/caFullYearHealthCoverage': createBooleanWrapper(true),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  '/soldCapitalAssets': createBooleanWrapper(false),
  '/receivedDigitalAssets': createBooleanWrapper(false),
  '/disposedDigitalAssets': createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0001` }),
  [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0002` }),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
};

const w2 = (
  wages: string | number,
  withheld: string | number,
  state?: `sameState` | `differentState`,
  id = w2Id,
  filer = primaryFilerId
) => ({
  ...makeW2Data(Number(wages), id, filer),
  [`/formW2s/#${id}/writableWages`]: createDollarWrapper(cents(wages)),
  ...(state ? { [`/formW2s/#${id}/writableState`]: createEnumWrapper(state, `/incomeFormStateOptions`) } : {}),
  [`/formW2s/#${id}/writableStateWages`]: createDollarWrapper(cents(wages)),
  [`/formW2s/#${id}/writableStateWithholding`]: createDollarWrapper(cents(withheld)),
});

const build = (status: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
  const hasW2 = Object.keys(extra).some((k) => k.startsWith(`/formW2s`));
  return setupFactGraph({
    ...noW2,
    ...baseFilerData,
    ...status,
    ...screeners,
    '/filerResidenceAndIncomeState': createEnumWrapper(`ca`, `/scopedStateOptions`),
    ...(hasW2 ? {} : w2(85000, 4000, `sameState`)),
    ...extra,
  }).factGraph;
};

const KOS = [
  `/flowKnockoutCaPartYearOrNonresident`,
  `/flowKnockoutCaW2NotCalifornia`,
  `/flowKnockoutCaOtherFederalIncome`,
  `/flowKnockoutCaScheduleCaAdjustments`,
  `/flowKnockoutCaDependents`,
  `/flowKnockoutCaAgeOrBlind`,
  `/flowKnockoutCaClaimedAsDependent`,
  `/flowKnockoutCaFilingStatus`,
  `/flowKnockoutCaItemizedDeductions`,
  `/flowKnockoutCaExemptionCreditPhaseout`,
  `/flowKnockoutCaBehavioralHealthServicesTax`,
  `/flowKnockoutCaEarnedIncomeCredit`,
  `/flowKnockoutCaRentersCredit`,
  `/flowKnockoutCaUseTax`,
  `/flowKnockoutCaHealthCoverage`,
  `/flowKnockoutCaUnderpayment`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

const statusOf = (status: string) => ({
  ...singleFilerData,
  '/filingStatus': createEnumWrapper(status, `/filingStatusOptions`),
});

describe(`Form 540 full-year resident, W-2 wages only (#93 slice 16)`, () => {
  it(`pins the single $85,000 return: line 19 $79,100, line 31 $3,674, lines 33, 35, 48, and 64 $3,516`, () => {
    const g = build(singleFilerData);
    expect(get(g, `/livedInCa`).get).toBe(true);
    expect(get(g, `/livesInCommunityPropertyState`).get).toBe(true);
    expect(get(g, `/stateReturnIsCa`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/caLine12`)).toBe(`85000.00`);
    expect(val(g, `/caLine13`)).toBe(`85000.00`);
    expect(val(g, `/caLine14`)).toBe(`0.00`);
    expect(val(g, `/caLine16`)).toBe(`0.00`);
    expect(val(g, `/caLine17`)).toBe(`85000.00`);
    expect(val(g, `/caLine18`)).toBe(`5900.00`);
    expect(val(g, `/caLine19`)).toBe(`79100.00`);
    expect(val(g, `/caScheduleIncome`)).toBe(`79100.00`);
    expect(val(g, `/caLine31`)).toBe(`3674.00`);
    expect(val(g, `/caLine7Count`)).toBe(`1`);
    expect(val(g, `/caLine7`)).toBe(`158.00`);
    expect(val(g, `/caLine11`)).toBe(`158.00`);
    expect(val(g, `/caLine32`)).toBe(`158.00`);
    expect(val(g, `/caLine33`)).toBe(`3516.00`);
    expect(val(g, `/caLine35`)).toBe(`3516.00`);
    expect(val(g, `/caLine48`)).toBe(`3516.00`);
    expect(val(g, `/caLine64`)).toBe(`3516.00`);
    expect(val(g, `/caLine71`)).toBe(`4000.00`);
    expect(val(g, `/caLine91`)).toBe(`0.00`);
    expect(val(g, `/caLine92`)).toBe(`0.00`);
    expect(val(g, `/caLine100`)).toBe(`0.00`);
    expect(val(g, `/caLine111`)).toBe(`0.00`);
    expect(val(g, `/caLine115`)).toBe(`484.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`3516.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`4000.00`);
    expect(val(g, `/stateRefund`)).toBe(`484.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`rounds the single schedule case of taxable income $100,580 to $5,672`, () => {
    const g = build(singleFilerData, w2(106480, 6000, `sameState`));
    expect(val(g, `/caLine18`)).toBe(`5900.00`);
    expect(val(g, `/caLine19`)).toBe(`100580.00`);
    expect(val(g, `/caScheduleIncome`)).toBe(`100580.00`);
    expect(val(g, `/caLine31`)).toBe(`5672.00`);
    expect(val(g, `/caLine32`)).toBe(`158.00`);
    expect(val(g, `/caLine33`)).toBe(`5514.00`);
    expect(val(g, `/caLine35`)).toBe(`5514.00`);
    expect(val(g, `/caLine48`)).toBe(`5514.00`);
    expect(val(g, `/caLine64`)).toBe(`5514.00`);
    expect(val(g, `/caLine115`)).toBe(`486.00`);
    clear(g);
  });

  it(`pins the joint return: wages $150,000, line 19 $138,200, line 31 $5,646, line 64 $5,330`, () => {
    const g = build(mfjFilerData, w2(150000, 6000, `sameState`));
    expect(val(g, `/caLine18`)).toBe(`11800.00`);
    expect(val(g, `/caLine19`)).toBe(`138200.00`);
    expect(val(g, `/caLine31`)).toBe(`5646.00`);
    expect(val(g, `/caLine7Count`)).toBe(`2`);
    expect(val(g, `/caLine7`)).toBe(`316.00`);
    expect(val(g, `/caLine11`)).toBe(`316.00`);
    expect(val(g, `/caLine32`)).toBe(`316.00`);
    expect(val(g, `/caLine33`)).toBe(`5330.00`);
    expect(val(g, `/caLine64`)).toBe(`5330.00`);
    expect(val(g, `/caLine115`)).toBe(`670.00`);
    clear(g);
  });

  it(`matches the published 2026 joint example: taxable income $125,000 is tax of $4,590`, () => {
    const g = build(mfjFilerData, w2(136800, 5000, `sameState`));
    expect(val(g, `/caLine19`)).toBe(`125000.00`);
    expect(val(g, `/caLine31`)).toBe(`4590.00`);
    expect(val(g, `/caLine32`)).toBe(`316.00`);
    expect(val(g, `/caLine64`)).toBe(`4274.00`);
    clear(g);
  });

  it(`does not stop at the phaseout, CalEITC, or mental health thresholds, and stops just above them`, () => {
    const atPhaseout = build(singleFilerData, w2(252203, 20000, `sameState`));
    expect(get(atPhaseout, `/flowKnockoutCaExemptionCreditPhaseout`).get).toBe(false);
    const overPhaseout = build(singleFilerData, w2(252204, 20000, `sameState`));
    expect(get(overPhaseout, `/flowKnockoutCaExemptionCreditPhaseout`).get).toBe(true);

    const atEitc = build(singleFilerData, w2(35000, 0, `sameState`));
    expect(get(atEitc, `/flowKnockoutCaEarnedIncomeCredit`).get).toBe(false);
    const underEitc = build(singleFilerData, w2(34999, 0, `sameState`));
    expect(get(underEitc, `/flowKnockoutCaEarnedIncomeCredit`).get).toBe(true);

    const atBhst = build(singleFilerData, w2(1005900, 200000, `sameState`));
    expect(val(atBhst, `/caLine19`)).toBe(`1000000.00`);
    expect(get(atBhst, `/flowKnockoutCaBehavioralHealthServicesTax`).get).toBe(false);
    const overBhst = build(singleFilerData, w2(1005901, 200000, `sameState`));
    expect(get(overBhst, `/flowKnockoutCaBehavioralHealthServicesTax`).get).toBe(true);
  });

  it(`stops an underpayment when line 100 is at least $500 and not when the tax due is under $500`, () => {
    const owed = build(singleFilerData, w2(85000, 0, `sameState`));
    expect(val(owed, `/caLine100`)).toBe(`3516.00`);
    expect(get(owed, `/flowKnockoutCaUnderpayment`).get).toBe(true);
    const small = build(singleFilerData, w2(30000, 0, `sameState`));
    expect(val(small, `/caLine19`)).toBe(`24100.00`);
    expect(val(small, `/caLine31`)).toBe(`367.00`);
    expect(val(small, `/caLine100`)).toBe(`209.00`);
    expect(get(small, `/flowKnockoutCaUnderpayment`).get).toBe(false);
    expect(get(small, `/flowKnockoutCaEarnedIncomeCredit`).get).toBe(true);
  });

  it(`stops each out-of-scope answer`, () => {
    const partYear = build(singleFilerData, {
      '/caResidencyStatus': createEnumWrapper(`partYear`, `/caResidencyOptions`),
    });
    expect(get(partYear, `/flowKnockoutCaPartYearOrNonresident`).get).toBe(true);
    const nonresident = build(singleFilerData, {
      '/caResidencyStatus': createEnumWrapper(`nonresident`, `/caResidencyOptions`),
    });
    expect(get(nonresident, `/flowKnockoutCaPartYearOrNonresident`).get).toBe(true);

    const separate = build(mfsFilerData);
    expect(get(separate, `/flowKnockoutCaFilingStatus`).get).toBe(true);
    const household = build(statusOf(`headOfHousehold`));
    expect(get(household, `/flowKnockoutCaFilingStatus`).get).toBe(true);

    const otherState = build(singleFilerData, w2(85000, 4000, `differentState`));
    expect(get(otherState, `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);
    const blankBox = build(singleFilerData, w2(85000, 4000));
    expect(get(blankBox, `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);
    const blankWages = { ...w2(85000, 4000, `sameState`) };
    delete blankWages[`/formW2s/#${w2Id}/writableStateWages`];
    expect(get(build(singleFilerData, blankWages), `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);

    const sale = build(singleFilerData, { '/soldCapitalAssets': createBooleanWrapper(true) });
    expect(get(sale, `/flowKnockoutCaOtherFederalIncome`).get).toBe(true);
    const adjustment = build(singleFilerData, { '/caHasScheduleCaAdjustments': createBooleanWrapper(true) });
    expect(get(adjustment, `/flowKnockoutCaScheduleCaAdjustments`).get).toBe(true);
    const dependent = build(singleFilerData, { '/familyAndHousehold': createCollectionWrapper([depId]) });
    expect(get(dependent, `/flowKnockoutCaDependents`).get).toBe(true);
    const older = build(singleFilerData, {
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1950-01-01`),
    });
    expect(get(older, `/flowKnockoutCaAgeOrBlind`).get).toBe(true);
    const blind = build(singleFilerData, {
      [`/filers/#${primaryFilerId}/isBlind`]: createBooleanWrapper(true),
    });
    expect(get(blind, `/flowKnockoutCaAgeOrBlind`).get).toBe(true);
    const claimed = build(singleFilerData, {
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(true),
    });
    expect(get(claimed, `/flowKnockoutCaClaimedAsDependent`).get).toBe(true);
    const itemized = build(singleFilerData, {
      '/scheduleAWantsToItemize': createBooleanWrapper(true),
      '/scheduleAWritableElectsToItemize': createBooleanWrapper(true),
    });
    expect(get(itemized, `/flowKnockoutCaItemizedDeductions`).get).toBe(true);
    const caItemized = build(singleFilerData, { '/caItemizes': createBooleanWrapper(true) });
    expect(get(caItemized, `/flowKnockoutCaItemizedDeductions`).get).toBe(true);
    const renters = build(singleFilerData, {
      ...w2(55830, 0, `sameState`),
      '/caRentedPrincipalResidence': createBooleanWrapper(true),
    });
    expect(val(renters, `/caLine17`)).toBe(`55830.00`);
    expect(get(renters, `/flowKnockoutCaRentersCredit`).get).toBe(true);
    const differs = build(singleFilerData, { '/caFilingStatusDiffersFromFederal': createBooleanWrapper(true) });
    expect(get(differs, `/flowKnockoutCaFilingStatus`).get).toBe(true);
    const sameStatus = build(statusOf(`headOfHousehold`), { '/caFilingStatusDiffersFromFederal': createBooleanWrapper(false) });
    expect(get(sameStatus, `/flowKnockoutCaFilingStatus`).get).toBe(true);

    const useTax = build(singleFilerData, { '/caHasUseTax': createBooleanWrapper(true) });
    expect(get(useTax, `/flowKnockoutCaUseTax`).get).toBe(true);
    const health = build(singleFilerData, { '/caFullYearHealthCoverage': createBooleanWrapper(false) });
    expect(get(health, `/flowKnockoutCaHealthCoverage`).get).toBe(true);
  });

  it(`stops a W-2 with box 12 code W or California wages that differ from box 1`, () => {
    const hsa = build(singleFilerData, {
      ...w2(85000, 4000, `sameState`),
      [`/formW2s/#${w2Id}/employerHsaContributions`]: createDollarWrapper(`1.00`),
      '/caHasScheduleCaAdjustments': createBooleanWrapper(false),
    });
    expect(get(hsa, `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);
    expect(get(hsa, `/flowKnockoutCaScheduleCaAdjustments`).get).toBe(false);

    const spouseHsa = build(mfjFilerData, {
      ...w2(40000, 1000, `sameState`, w2Id, primaryFilerId),
      ...w2(45000, 1000, `sameState`, w2Id2, spouseId),
      '/formW2s': createCollectionWrapper([w2Id, w2Id2]),
      [`/formW2s/#${w2Id2}/employerHsaContributions`]: createDollarWrapper(`500.00`),
    });
    expect(get(spouseHsa, `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);

    const differ = { ...w2(85000, 4000, `sameState`) };
    differ[`/formW2s/#${w2Id}/writableStateWages`] = createDollarWrapper(`80000.00`);
    expect(get(build(singleFilerData, differ), `/flowKnockoutCaW2NotCalifornia`).get).toBe(true);
  });

  it(`stops a half-year renter at the AGI limit and not one dollar over`, () => {
    const over = build(singleFilerData, {
      ...w2(55831, 0, `sameState`),
      '/caRentedPrincipalResidence': createBooleanWrapper(true),
    });
    expect(val(over, `/caLine17`)).toBe(`55831.00`);
    expect(get(over, `/flowKnockoutCaRentersCredit`).get).toBe(false);

    const notRented = build(singleFilerData, {
      ...w2(20000, 0, `sameState`),
      '/caRentedPrincipalResidence': createBooleanWrapper(false),
    });
    expect(get(notRented, `/flowKnockoutCaRentersCredit`).get).toBe(false);

    const jointAt = build(mfjFilerData, {
      ...w2(111660, 0, `sameState`),
      '/caRentedPrincipalResidence': createBooleanWrapper(true),
    });
    expect(get(jointAt, `/flowKnockoutCaRentersCredit`).get).toBe(true);
    const jointOver = build(mfjFilerData, {
      ...w2(111661, 0, `sameState`),
      '/caRentedPrincipalResidence': createBooleanWrapper(true),
    });
    expect(get(jointOver, `/flowKnockoutCaRentersCredit`).get).toBe(false);
  });

  it(`leaves the California stops false for a filer who does not live in California`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      ...screeners,
      '/filerResidenceAndIncomeState': createEnumWrapper(`ct`, `/scopedStateOptions`),
      ...w2(85000, 4000, `sameState`),
    }).factGraph;
    expect(get(g, `/stateReturnIsCa`).get).toBe(false);
    clear(g);
  });
});
