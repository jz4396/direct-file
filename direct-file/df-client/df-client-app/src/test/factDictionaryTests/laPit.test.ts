import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createMultEnumWrapper,
  createStringWrapper,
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
 * #93 slice 15. Full-year Louisiana resident, W-2 wages only, Form IT-540.
 * La. R.S. 47:32(A) flat 3 percent. La. R.S. 47:294 CPI-U indexing.
 * LDR Revenue Information Bulletin No. 26-019: $12,838 single, $25,676 joint.
 * La. R.S. 47:297.8: line 16 is 5 percent of the federal earned income credit.
 * Single, wages $60,000, withholding $1,500: line 10 $47,162, line 11 $1,415, line 27 $1,500, overpayment $85.
 */
type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
const w2Id2 = `5724bbc0-7e70-435f-8cb3-9de02ae56c21`;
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
  '/laResidencyStatus': createEnumWrapper(`fullYear`, `/laResidencyOptions`),
  '/laHasScheduleEExemption': createBooleanWrapper(false),
  '/laHasLines14Or15': createBooleanWrapper(false),
  '/laHasSchedulesCfji': createBooleanWrapper(false),
  '/laHasUseTax': createBooleanWrapper(false),
  '/laHasVehicleFee': createBooleanWrapper(false),
  '/laHasEstimatedOrExtension': createBooleanWrapper(false),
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
  ...(state
    ? { [`/formW2s/#${id}/writableState`]: createEnumWrapper(state, `/incomeFormStateOptions`) }
    : {}),
  [`/formW2s/#${id}/writableStateWages`]: createDollarWrapper(cents(wages)),
  [`/formW2s/#${id}/writableStateWithholding`]: createDollarWrapper(cents(withheld)),
});

const statusOf = (status: string) => ({
  ...singleFilerData,
  '/filingStatus': createEnumWrapper(status, `/filingStatusOptions`),
});

const build = (status: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
  const hasW2 = Object.keys(extra).some((k) => k.startsWith(`/formW2s`));
  return setupFactGraph({
    ...noW2,
    ...baseFilerData,
    ...status,
    ...screeners,
    '/filerResidenceAndIncomeState': createEnumWrapper(`la`, `/scopedStateOptions`),
    ...(hasW2 ? {} : w2(60000, 1500, `sameState`)),
    ...extra,
  }).factGraph;
};

const KOS = [
  `/flowKnockoutLaPartYearOrNonresident`,
  `/flowKnockoutLaMfs`,
  `/flowKnockoutLaItemizedDeductions`,
  `/flowKnockoutLaScheduleE`,
  `/flowKnockoutLaOtherFederalIncome`,
  `/flowKnockoutLaLines14And15`,
  `/flowKnockoutLaSchedulesCfji`,
  `/flowKnockoutLaUseTaxOrVehicleFee`,
  `/flowKnockoutLaEstimatedOrExtension`,
  `/flowKnockoutLaW2NotLouisiana`,
  `/flowKnockoutLaNotRequiredToFile`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

describe(`Form IT-540 full-year resident, W-2 wages only (#93 slice 15)`, () => {
  it(`pins the single $60,000 return: line 10 $47,162, line 11 $1,415, overpayment $85`, () => {
    const g = build(singleFilerData);
    expect(get(g, `/livedInLa`).get).toBe(true);
    expect(get(g, `/livesInCommunityPropertyState`).get).toBe(true);
    expect(get(g, `/stateReturnIsLa`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/laLine7`)).toBe(`60000.00`);
    expect(val(g, `/laLine8`)).toBe(`12838.00`);
    expect(val(g, `/laLine10`)).toBe(`47162.00`);
    expect(val(g, `/laLine11`)).toBe(`1415.00`);
    expect(val(g, `/laLine13`)).toBe(`1415.00`);
    expect(val(g, `/laLine16`)).toBe(`0.00`);
    expect(val(g, `/laLine19`)).toBe(`1415.00`);
    expect(val(g, `/laLine20`)).toBe(`0.00`);
    expect(val(g, `/laLine24`)).toBe(`1415.00`);
    expect(val(g, `/laLine27`)).toBe(`1500.00`);
    expect(val(g, `/laLine32`)).toBe(`85.00`);
    expect(val(g, `/laLine38`)).toBe(`85.00`);
    expect(val(g, `/laLine39`)).toBe(`0.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`1415.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`1500.00`);
    expect(val(g, `/stateRefund`)).toBe(`85.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`pins the joint return: wages $100,000 and $20,000, line 10 $94,324, line 11 $2,830`, () => {
    const primary = w2(100000, 0, `sameState`, w2Id, primaryFilerId);
    const spouse = w2(20000, 0, `sameState`, w2Id2, spouseId);
    const g = build(mfjFilerData, {
      ...primary,
      ...spouse,
      '/formW2s': createCollectionWrapper([w2Id, w2Id2]),
    });
    expect(val(g, `/laLine7`)).toBe(`120000.00`);
    expect(val(g, `/laLine8`)).toBe(`25676.00`);
    expect(val(g, `/laLine10`)).toBe(`94324.00`);
    expect(val(g, `/laLine11`)).toBe(`2830.00`);
    expect(val(g, `/laLine13`)).toBe(`2830.00`);
    clear(g);
  });

  it(`pins the single $9,000 return: line 10 is 0 and line 16 is 5 percent of the federal credit`, () => {
    const g = build(singleFilerData, w2(9000, 0, `sameState`));
    expect(val(g, `/earnedIncomeCredit`)).toBe(`664.00`);
    expect(val(g, `/laLine10`)).toBe(`0.00`);
    expect(val(g, `/laLine11`)).toBe(`0.00`);
    expect(val(g, `/laLine16`)).toBe(`33.00`);
    expect(val(g, `/laLine19`)).toBe(`0.00`);
    expect(val(g, `/laLine20`)).toBe(`33.00`);
    expect(val(g, `/laLine24`)).toBe(`0.00`);
    expect(val(g, `/laLine32`)).toBe(`33.00`);
    expect(val(g, `/stateRefund`)).toBe(`33.00`);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).get).toBe(true);
    KOS.filter((k) => k !== `/flowKnockoutLaNotRequiredToFile`).forEach((k) => {
      expect(get(g, k).complete, k).toBe(true);
      expect(get(g, k).get, k).toBe(false);
    });
  });

  it(`stops a single filer with $14,000 of W-2 wages who is not required to file federally`, () => {
    const g = build(singleFilerData, w2(14000, 0, `sameState`));
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).complete).toBe(true);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).get).toBe(true);
    expect(val(g, `/laLine10`)).toBe(`1162.00`);
    expect(val(g, `/laLine13`)).toBe(`35.00`);
  });

  /**
   * Below the federal filing threshold, with advance payments of the premium tax credit. A federal return is
   * required. Instructions for Form 1040 (draft), https://www.irs.gov/pub/irs-dft/i1040gi--dft.pdf, PDF p. 15,
   * Chart C, item 5. Treas. Reg. §1.6011-8(a). IRC §6011. Instructions for Form 8962 (draft),
   * https://www.irs.gov/pub/irs-dft/i8962--dft.pdf, PDF p. 4, Who Must File. 2025 Form IT-540, line 13, enters
   * zero only when a federal return is not required. The line 7 box stays unmarked and line 13 is the computed tax.
   * Single, W-2 $15,800. Form 1095-A premium $400, SLCSP $450, and advance PTC $440 every month.
   */
  it(`does not stop a below-threshold filer who received advance premium tax credit`, () => {
    const policy = `93c00000-0000-4000-8000-000000000015`;
    const p = `/1095As/#${policy}`;
    const months = [`jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec`];
    const g = build(singleFilerData, {
      ...w2(15800, 0, `sameState`),
      '/writableHasPtcQualifyingPlan': createBooleanWrapper(true),
      '/writableIsAdditionalPersonInEnrollmentFamily': createBooleanWrapper(false),
      '/writableIsEnrolledWithOtherFamily': createBooleanWrapper(false),
      '/writableHasEmployerSponsoredPlan': createBooleanWrapper(false),
      '/writableHasAdvancedPtc': createBooleanWrapper(true),
      '/writableSelfReportedHasMultiple1095As': createBooleanWrapper(false),
      '/writableHasImmigrationStatusNotEligibleForMarketplace': createBooleanWrapper(false),
      '/1095As': createCollectionWrapper([policy]),
      [`${p}/marketplaceState`]: createEnumWrapper(`la`, `/statesAndDistrictsOptions`),
      [`${p}/policyNumber`]: createStringWrapper(`54001`),
      [`${p}/writablePolicyStartDate`]: createDayWrapper(`2026-01-01`),
      [`${p}/writablePolicyEndDate`]: createDayWrapper(`2026-12-31`),
      [`${p}/hasCoverageMonths`]: createBooleanWrapper(true),
      [`${p}/coverageMonths`]: createMultEnumWrapper(months, `/1095As/*/monthOptions`),
      [`${p}/hasChangeInCircumstance`]: createBooleanWrapper(false),
      [`${p}/writablePremiumsOrSlcspChange`]: createBooleanWrapper(false),
      [`${p}/writablePtcAnnualPremium`]: createDollarWrapper(`4800.00`),
      [`${p}/writableSlcspAnnualPremium`]: createDollarWrapper(`5400.00`),
      [`${p}/writableAptcAnnualAmount`]: createDollarWrapper(`5280.00`),
      [`${p}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
      '/1095AsIsDone': createBooleanWrapper(true),
      '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(false),
    });
    expect(get(g, `/hasAdvancedPtc`).complete).toBe(true);
    expect(get(g, `/hasAdvancedPtc`).get).toBe(true);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).complete).toBe(true);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).get).toBe(false);
    expect(val(g, `/laLine8`)).toBe(`12838.00`);
    expect(val(g, `/laLine10`)).toBe(`2962.00`);
    expect(val(g, `/laLine11`)).toBe(`89.00`);
    expect(val(g, `/laLine13`)).toBe(`89.00`);
    expect(val(g, `/laLine16`)).toBe(`14.00`);
    expect(val(g, `/laLine19`)).toBe(`75.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`480.00`);
    for (const k of [
      `/flowKnockoutForm8962NeededOrUnresolved`,
      `/flowKnockoutPtcAllocationOfPolicyAmounts`,
      `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`,
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
      `/flowKnockoutPtcForm8814`,
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
    ]) {
      expect(get(g, k).complete, k).toBe(true);
      expect(get(g, k).get, k).toBe(false);
    }
    clear(g);
  });

  it(`still stops a below-threshold filer who did not receive advance premium tax credit`, () => {
    const g = build(singleFilerData, {
      ...w2(15800, 0, `sameState`),
      '/writableHasPtcQualifyingPlan': createBooleanWrapper(true),
      '/writableHasAdvancedPtc': createBooleanWrapper(false),
    });
    expect(get(g, `/hasAdvancedPtc`).complete).toBe(true);
    expect(get(g, `/hasAdvancedPtc`).get).toBe(false);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).complete).toBe(true);
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).get).toBe(true);
  });

  it(`computes a single return with $16,200 of W-2 wages, just above the federal filing threshold`, () => {
    const g = build(singleFilerData, w2(16200, 0, `sameState`));
    expect(get(g, `/flowKnockoutLaNotRequiredToFile`).get).toBe(false);
    clear(g);
    expect(val(g, `/laLine13`)).toBe(`101.00`);
    expect(val(g, `/earnedIncomeCredit`)).toBe(`254.00`);
    expect(val(g, `/laLine16`)).toBe(`13.00`);
  });

  it(`uses the joint deduction for head of household and qualified surviving spouse`, () => {
    const hoh = build(statusOf(`headOfHousehold`), w2(60000, 0, `sameState`));
    expect(val(hoh, `/laLine8`)).toBe(`25676.00`);
    expect(val(hoh, `/laLine10`)).toBe(`34324.00`);
    expect(val(hoh, `/laLine11`)).toBe(`1030.00`);
    clear(hoh);
    const qss = build(statusOf(`qualifiedSurvivingSpouse`), w2(60000, 0, `sameState`));
    expect(val(qss, `/laLine8`)).toBe(`25676.00`);
    expect(val(qss, `/laLine11`)).toBe(`1030.00`);
    clear(qss);
  });

  it(`stops married filing separately, itemizers, part-year residents, and a W-2 that is not Louisiana`, () => {
    const separate = build(mfsFilerData);
    expect(get(separate, `/flowKnockoutLaMfs`).get).toBe(true);
    expect(val(separate, `/laLine8`)).toBe(`12838.00`);

    const itemized = build(singleFilerData, {
      '/scheduleAWantsToItemize': createBooleanWrapper(true),
      '/scheduleAWritableElectsToItemize': createBooleanWrapper(true),
    });
    expect(get(itemized, `/flowKnockoutLaItemizedDeductions`).get).toBe(true);

    const partYear = build(singleFilerData, {
      '/laResidencyStatus': createEnumWrapper(`partYear`, `/laResidencyOptions`),
    });
    expect(get(partYear, `/flowKnockoutLaPartYearOrNonresident`).get).toBe(true);
    const nonresident = build(singleFilerData, {
      '/laResidencyStatus': createEnumWrapper(`nonresident`, `/laResidencyOptions`),
    });
    expect(get(nonresident, `/flowKnockoutLaPartYearOrNonresident`).get).toBe(true);

    const otherState = build(singleFilerData, w2(60000, 1500, `differentState`));
    expect(get(otherState, `/flowKnockoutLaW2NotLouisiana`).get).toBe(true);
    const blankState = build(singleFilerData, w2(60000, 1500));
    expect(get(blankState, `/flowKnockoutLaW2NotLouisiana`).get).toBe(true);
  });

  it(`stops Schedule E, lines 14 and 15, Schedules C F J and I, use tax, the vehicle fee, and payments`, () => {
    const scheduleE = build(singleFilerData, { '/laHasScheduleEExemption': createBooleanWrapper(true) });
    expect(get(scheduleE, `/flowKnockoutLaScheduleE`).get).toBe(true);
    const lines = build(singleFilerData, { '/laHasLines14Or15': createBooleanWrapper(true) });
    expect(get(lines, `/flowKnockoutLaLines14And15`).get).toBe(true);
    const credits = build(singleFilerData, { '/laHasSchedulesCfji': createBooleanWrapper(true) });
    expect(get(credits, `/flowKnockoutLaSchedulesCfji`).get).toBe(true);
    const useTax = build(singleFilerData, { '/laHasUseTax': createBooleanWrapper(true) });
    expect(get(useTax, `/flowKnockoutLaUseTaxOrVehicleFee`).get).toBe(true);
    const fee = build(singleFilerData, { '/laHasVehicleFee': createBooleanWrapper(true) });
    expect(get(fee, `/flowKnockoutLaUseTaxOrVehicleFee`).get).toBe(true);
    const paid = build(singleFilerData, { '/laHasEstimatedOrExtension': createBooleanWrapper(true) });
    expect(get(paid, `/flowKnockoutLaEstimatedOrExtension`).get).toBe(true);
  });

  it(`stops income other than W-2 wages`, () => {
    const sale = build(singleFilerData, { '/soldCapitalAssets': createBooleanWrapper(true) });
    expect(get(sale, `/flowKnockoutLaOtherFederalIncome`).get).toBe(true);
  });

  it(`is complete false for a state that is not Louisiana, even when the Louisiana questions are unanswered`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
      ...w2(60000, 1500, `sameState`),
    }).factGraph;
    expect(get(g, `/livedInLa`).get).toBe(false);
    expect(get(g, `/stateReturnIsLa`).get).toBe(false);
    expect(get(g, `/livesInCommunityPropertyState`).get).toBe(false);
    KOS.forEach((k) => {
      expect(get(g, k).complete, k).toBe(true);
      expect(get(g, k).get, k).toBe(false);
    });
  });
});
