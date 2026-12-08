import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { Path } from '../../flow/Path.js';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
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
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeChildData,
  makeW2Data,
  mfjFilerData,
  primaryFilerId,
  spouseId,
} from '../testData.js';

/**
 * #88 Form 8962 (2026) premium tax credit. Golden end-to-end scenarios (synthetic data): Single, tax family of 1, 48
 * contiguous states (poverty line $15,650, 90 FR 5917 p. 5917), one full-year Form 1095-A, annual SLCSP $6,000.
 * Rev. Proc. 2025-25 sec. 3.01 (https://www.irs.gov/pub/irs-drop/rp-25-25.pdf), PDF p. 3: 2026 Applicable Percentage
 * Table. 26 U.S.C. 36B(c)(1)(A) (https://www.law.cornell.edu/uscode/text/26/36B): "does not exceed 400 percent".
 * Rev. Proc. 2025-32 sec. 2.04 (https://www.irs.gov/pub/irs-drop/rp-25-32.pdf), PDF p. 5: 36B(f)(2)(B) repayment
 * limitation removed for taxable years beginning after December 31, 2025. Form 8962 (2026) draft
 * (https://www.irs.gov/pub/irs-dft/f8962--dft.pdf), PDF p. 1: line 27 goes "on Schedule 2 (Form 1040), line 1a";
 * lines 28-29 "Reserved for future use".
 */
const policy = `88a00000-0000-4000-8000-000000000001`;
const p = `/1095As/#${policy}`;
const ptcReturn = (
  income: number,
  premium: number,
  slcsp: number,
  aptc: number,
  extra: Record<string, unknown> = {}
) => ({
  ...Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
  ),
  ...makeW2Data(income),
  '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`al`, `/scopedStateOptions`),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  '/writableHasPtcQualifyingPlan': createBooleanWrapper(true),
  '/writableIsAdditionalPersonInEnrollmentFamily': createBooleanWrapper(false),
  '/writableIsEnrolledWithOtherFamily': createBooleanWrapper(false),
  '/writableHasEmployerSponsoredPlan': createBooleanWrapper(false),
  '/writableHasAdvancedPtc': createBooleanWrapper(aptc > 0),
  '/writableSelfReportedHasMultiple1095As': createBooleanWrapper(false),
  '/writableHasImmigrationStatusNotEligibleForMarketplace': createBooleanWrapper(false),
  '/1095As': createCollectionWrapper([policy]),
  [`${p}/marketplaceState`]: createEnumWrapper(`va`, `/statesAndDistrictsOptions`),
  [`${p}/policyNumber`]: createStringWrapper(`88001`),
  [`${p}/writablePolicyStartDate`]: createDayWrapper(`2026-01-01`),
  [`${p}/writablePolicyEndDate`]: createDayWrapper(`2026-12-31`),
  [`${p}/hasCoverageMonths`]: createBooleanWrapper(true),
  [`${p}/coverageMonths`]: createMultEnumWrapper(
    [`jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec`],
    `/1095As/*/monthOptions`
  ),
  [`${p}/hasChangeInCircumstance`]: createBooleanWrapper(false),
  [`${p}/writablePremiumsOrSlcspChange`]: createBooleanWrapper(false),
  [`${p}/writablePtcAnnualPremium`]: createDollarWrapper(`${premium}`),
  [`${p}/writableSlcspAnnualPremium`]: createDollarWrapper(`${slcsp}`),
  [`${p}/writableAptcAnnualAmount`]: createDollarWrapper(`${aptc}`),
  [`${p}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  '/1095AsIsDone': createBooleanWrapper(true),
  '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(false),
  ...extra,
});
const fg = (data: Record<string, unknown>) => setupFactGraph(data).factGraph;
const raw = (g: ReturnType<typeof fg>, path: string) => g.get(Path.concretePath(path as never, null) as ConcretePath);
const val = (g: ReturnType<typeof fg>, path: string) => {
  const r = raw(g, path);
  expect(r.complete, `${path} complete`).toBe(true);
  return r.get.toString();
};
const knockouts = [
  `/flowKnockoutForm8962NeededOrUnresolved`,
  `/flowKnockoutPtcAllocationOfPolicyAmounts`,
  `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`,
  `/flowKnockoutPtcSelfEmployedHealthInsurance`,
  `/flowKnockoutPtcForm8814`,
  `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
  `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
  `/flowKnockoutPtcMultiple1095AsUnsupported`,
];
const expectNoPtcKnockout = (g: ReturnType<typeof fg>) => {
  for (const k of knockouts) expect(val(g, k), k).toBe(`false`);
};
/** True only when /flowIsKnockedOut is complete and true. An incomplete result is not a stop. */
const knockedOut = (g: ReturnType<typeof fg>) => {
  const r = raw(g, `/flowIsKnockedOut`);
  return r.complete && r.get.toString() === `true`;
};
const business = `88b00000-0000-4000-8000-000000000001`;

describe(`Form 8962 (2026) golden scenarios`, () => {
  it(`household income $31,300: line 5 200, line 7 0.0660, 8a 2,066, PTC 3,934, line 27 566 (Sch 2 line 1a)`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/householdIncomeAsPercent`,
      `/applicableFigure`,
      `/lesserOfNetPtcAmountAndRepaymentLimitation`,
    ];
    const g = fg(ptcReturn(31300, 5000, 6000, 4500));
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`15650.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`200`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0660`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`2066.00`); // round(31,300 x 0.0660 = 2,065.80)
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`172.00`); // round(2,066 / 12 = 172.17)
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`3934.00`); // line 11d: 6,000 - 2,066
    expect(val(g, `/annualPtcAllowed`)).toBe(`3934.00`); // line 11e: lesser of 11a and 11d
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`3934.00`); // line 24
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`); // line 25
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`566.00`); // line 27
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`566.00`); // Sch 2 line 1a
    expect(val(g, `/schedule2Line1z`)).toBe(`566.00`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
    expectNoPtcKnockout(g);
  });

  it(`household income $23,475: line 5 150, line 7 0.0419, 8a 984, PTC 5,016, line 27 984 (no repayment cap)`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/applicableFigure`, `/lesserOfNetPtcAmountAndRepaymentLimitation`];
    const g = fg(ptcReturn(23475, 6000, 6000, 6000));
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`150`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0419`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`984.00`); // round(23,475 x 0.0419 = 983.60)
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`5016.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`984.00`);
    // Under the pre-2026 cap (Single, under 200%) this would have been limited to $375.
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`984.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`984.00`);
    expectNoPtcKnockout(g);
  });

  it(`household income $62,800: line 5 401, no PTC, all $3,000 of APTC repaid on line 27`, ({ task }) => {
    task.meta.testedFactPaths = [`/isHouseholdIncome401PercentOfPovertyLine`, `/annualMaxPremiumAssitance`];
    const g = fg(ptcReturn(62800, 5000, 6000, 3000));
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`401`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`0.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`0.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`3000.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`3000.00`);
    expectNoPtcKnockout(g);
    // Exactly 400% is still an applicable taxpayer: 62,600 x 100 / 15,650 = 400.
    const at400 = fg(ptcReturn(62600, 9000, 9000, 0));
    expect(val(at400, `/householdIncomeAsPercent`)).toBe(`400`);
    expect(val(at400, `/formattedApplicableFigure`)).toBe(`0.0996`);
    expect(val(at400, `/ptcAnnualContributionAmount`)).toBe(`6235.00`); // round(62,600 x 0.0996 = 6,234.96)
    expect(val(at400, `/totalPtcAmountAllowed`)).toBe(`2765.00`); // 9,000 - 6,235
  });

  it(`positive net PTC (line 26) goes to Schedule 3 line 9`, ({ task }) => {
    task.meta.testedFactPaths = [`/netPtcAmountWhenZeroOrPositive`];
    const g = fg(ptcReturn(31300, 5000, 6000, 3000));
    expect(val(g, `/netPtcAmountWhenZeroOrPositive`)).toBe(`934.00`); // 3,934 - 3,000
    expect(raw(g, `/netPtcAmountWhenNegative`).complete).toBe(false);
    expect(val(g, `/schedule2Line1z`)).toBe(`0.00`);
  });

  // Household income is line 5 x $156.50, rounded up to a whole dollar where needed.
  it.each([
    [15650, 100, `0.0210`],
    [20502, 131, `0.0210`],
    [20815, 133, `0.0314`],
    [21910, 140, `0.0357`], // 3.14% + 7 x 1.05% / 17 = 3.5724%
    [23162, 148, `0.0407`], // 3.14% + 15 x 1.05% / 17 = 4.0665%
    [23475, 150, `0.0419`], // band edge: at least 150% starts at 4.19%
    [27388, 175, `0.0540`], // 4.19% + 25 x 2.41% / 50 = 5.395%, half up
    [30831, 197, `0.0646`], // 4.19% + 47 x 2.41% / 50 = 6.4554%, half up
    [39125, 250, `0.0844`],
    [43038, 275, `0.0920`], // 8.44% + 25 x 1.52% / 50 = 9.20%
    [46950, 300, `0.0996`],
    [54775, 350, `0.0996`],
  ])(`household income %d: line 5 %d, applicable figure %s`, (income, pct, figure) => {
    const g = fg(ptcReturn(income, 5000, 6000, 0));
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`${pct}`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(figure);
  });

  it(`Alaska family of 1: 2025 HHS poverty line $19,550, line 5 200, line 8a 2,581`, ({ task }) => {
    task.meta.testedFactPaths = [`/federalPovertyLevelThreshold`, `/ptcAnnualContributionAmount`];
    // 90 FR 5917 p. 5917: Alaska $19,550. 39,100 / 19,550 = 200%. Rev. Proc. 2025-25 sec. 3.01: 6.60%.
    // round(39,100 x 0.0660 = 2,580.60) = 2,581.
    const g = fg(
      ptcReturn(39100, 5000, 6000, 0, {
        '/filerResidenceAndIncomeState': createEnumWrapper(`ak`, `/scopedStateOptions`),
      })
    );
    expect(val(g, `/federalPovertyLineLocationIsAlaska`)).toBe(`true`);
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`19550.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`200`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0660`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`2581.00`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`true`);
    expectNoPtcKnockout(g);
  });
});

const MONTH = {
  jan: `Jan`,
  feb: `Feb`,
  mar: `Mar`,
  apr: `Apr`,
  may: `May`,
  jun: `Jun`,
  jul: `Jul`,
  aug: `Aug`,
  sep: `Sep`,
  oct: `Oct`,
  nov: `Nov`,
  dec: `Dec`,
} as const;
const monthlyDollars = (
  stem: `writablePtcMonthlyPremium` | `writablePtcMonthlySlcspPremium` | `writablePtcMonthlyAptcPremium`,
  amounts: Partial<Record<keyof typeof MONTH, number>>
) =>
  Object.fromEntries(
    (Object.entries(amounts) as [keyof typeof MONTH, number][]).map(([month, amount]) => [
      `${p}/${stem}${MONTH[month]}`,
      createDollarWrapper(`${amount}`),
    ])
  );
const halfYearMonths = [`jul`, `aug`, `sep`, `oct`, `nov`, `dec`] as const;
const halfYearAmount = (amount: number) =>
  Object.fromEntries(halfYearMonths.map((month) => [month, amount])) as Partial<Record<keyof typeof MONTH, number>>;

describe(`Form 8962 (2026) monthly and partial-year single policy`, () => {
  it(`July-December enrollment uses lines 12-23: line 24 1,968, line 25 2,400, line 27 432`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/ptcCanReportAnnualTotals`,
      `/needsToFileForm8962Monthly`,
      `/totalPtcAmountAllowed`,
      `/monthlyPtcAllowedForJul`,
    ];
    // Instructions for Form 8962 (2025), PDF p. 14, Line 10: fewer than 12 months uses lines 12 through 23.
    // Household income $31,300 is 200% of $15,650. Line 8b is round(2,066 / 12) = 172.
    // Each coverage month: lesser of $500 and ($500 - $172) = $328. Six months = $1,968.
    // APTC $400 x 6 = $2,400. Excess $432. The pre-2026 Single under-200% cap was $375.
    const g = fg(
      ptcReturn(31300, 6000, 6000, 4800, {
        [`${p}/writablePolicyStartDate`]: createDayWrapper(`2026-07-01`),
        [`${p}/writablePolicyEndDate`]: createDayWrapper(`2026-12-31`),
        [`${p}/coverageMonths`]: createMultEnumWrapper([...halfYearMonths], `/1095As/*/monthOptions`),
        ...monthlyDollars(`writablePtcMonthlyPremium`, halfYearAmount(500)),
        ...monthlyDollars(`writablePtcMonthlySlcspPremium`, halfYearAmount(500)),
        ...monthlyDollars(`writablePtcMonthlyAptcPremium`, halfYearAmount(400)),
      })
    );
    expect(val(g, `${p}/hasPolicyForAllMonths`)).toBe(`false`);
    expect(val(g, `${p}/hasAll12CoverageMonths`)).toBe(`false`);
    expect(val(g, `${p}/policyAndCoverageAreFullYear`)).toBe(`false`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`false`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`true`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`200`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0660`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`172.00`);
    expect(raw(g, `/monthlyPtcAllowedForJan`).complete).toBe(false);
    expect(val(g, `/monthlyPtcAllowedForJul`)).toBe(`328.00`);
    expect(val(g, `/monthlyPtcAllowedForDec`)).toBe(`328.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`1968.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`2400.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`432.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`432.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`432.00`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expectNoPtcKnockout(g);
  });

  it(`January-December dates with only six coverage months stay on lines 12-23`, ({ task }) => {
    task.meta.testedFactPaths = [`/1095As/*/policyAndCoverageAreFullYear`, `/totalPtcAmountAllowed`];
    // Policy dates span the year, premiums marked unchanged, and annual column A/B/C filled ($6,000 / $6,000 /
    // $4,800). Line 11 would be PTC $3,934 and excess $866. Coverage months are July-December only, so line 11
    // does not apply (Instructions for Form 8962 (2025), PDF p. 14, Line 10).
    // January-June: premium $100, SLCSP $0 (not a coverage month), allowed $0, APTC $50.
    // July-December: allowed $328, APTC $400. Line 24 = $1,968. Line 25 = $2,700. Line 27 = $732.
    const earlyPremium = { jan: 100, feb: 100, mar: 100, apr: 100, may: 100, jun: 100 };
    const earlyAptc = { jan: 50, feb: 50, mar: 50, apr: 50, may: 50, jun: 50 };
    const g = fg(
      ptcReturn(31300, 6000, 6000, 4800, {
        [`${p}/coverageMonths`]: createMultEnumWrapper([...halfYearMonths], `/1095As/*/monthOptions`),
        ...monthlyDollars(`writablePtcMonthlyPremium`, { ...earlyPremium, ...halfYearAmount(500) }),
        ...monthlyDollars(`writablePtcMonthlySlcspPremium`, halfYearAmount(500)),
        ...monthlyDollars(`writablePtcMonthlyAptcPremium`, { ...earlyAptc, ...halfYearAmount(400) }),
      })
    );
    expect(val(g, `${p}/hasPolicyForAllMonths`)).toBe(`true`);
    expect(val(g, `${p}/hasAll12CoverageMonths`)).toBe(`false`);
    expect(val(g, `${p}/policyAndCoverageAreFullYear`)).toBe(`false`);
    expect(val(g, `${p}/noChangesAnd12MonthPolicy`)).toBe(`false`);
    expect(raw(g, `${p}/ptcAnnualPremium`).complete).toBe(false);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`false`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`true`);
    expect(val(g, `/monthlyPtcAllowedForJan`)).toBe(`0.00`);
    expect(val(g, `/monthlyPtcSlcspPremiumForJan`)).toBe(`0.00`);
    expect(val(g, `/monthlyAptcPremiumForJan`)).toBe(`50.00`);
    expect(val(g, `/monthlyPtcAllowedForJul`)).toBe(`328.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`1968.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`2700.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`732.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`732.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`732.00`);
    expectNoPtcKnockout(g);
  });

  it(`zero coverage months with advance payments still repays the annual advance on line 27`, ({ task }) => {
    task.meta.testedFactPaths = [`/ptcCanReportAnnualTotals`, `/totalPtcAmountAllowed`];
    const g = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        [`${p}/hasCoverageMonths`]: createBooleanWrapper(false),
        [`${p}/coverageMonths`]: createMultEnumWrapper([], `/1095As/*/monthOptions`),
      })
    );
    expect(val(g, `${p}/hasZeroCoverageMonths`)).toBe(`true`);
    expect(val(g, `${p}/policyAndCoverageAreFullYear`)).toBe(`false`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`true`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`0.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`4500.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`4500.00`);
  });
});

/**
 * #88 slice M3. 26 U.S.C. 36B(c)(3)(A)(iii): a plan enrolled in during an income-based special enrollment period is
 * not a qualified health plan, so those months are not coverage months. Column (e) is $0. Column (f) is still
 * reconciled. Any excluded month uses lines 12-23. All 12 months are computed the same way: line 24 is $0 and lines
 * 25 and 27 are the column (f) total, with no repayment cap. An unanswered month list still stops.
 * Same synthetic return as the $31,300 golden: Single, family of 1, 48 states, premium $5,000, SLCSP $6,000,
 * APTC $4,500. Line 8a is $2,066 and line 8b is $172. A non-SEP month is the lesser of round($5,000 / 12) and
 * ($500 - $172) = $328. Each month of advance payment is $4,500 / 12 = $375.
 */
const ALL_MONTHS = [`jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec`] as const;
const sepMonths = (months: readonly string[]) => ({
  '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(true),
  '/writablePtcIncomeBasedSepMonths': createMultEnumWrapper([...months], `/monthOptions`),
});

describe(`Form 8962 (2026) income-based SEP months`, () => {
  it(`a full-year non-SEP return is unchanged and stays on line 11`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/ptcCanReportAnnualTotals`,
      `/annualPtcAllowed`,
      `/netPtcAmountWhenNegative`,
      `/isRepaymentLimitationIsActive`,
    ];
    const g = fg(ptcReturn(31300, 5000, 6000, 4500));
    expect(val(g, `/hasAnyIncomeBasedSepMonth`)).toBe(`false`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`true`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`false`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`200`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0660`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`2066.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`3934.00`);
    expect(val(g, `/annualPtcAllowed`)).toBe(`3934.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`3934.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`566.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`566.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`566.00`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(g, `/ptcIncomeBasedSepMonthsIsComplete`)).toBe(`true`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`three SEP months have column (e) $0, keep column (f), and use lines 12-23`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/monthlyPtcAllowedForOct`,
      `/monthlyAptcPremiumForOct`,
      `/ptcCanReportAnnualTotals`,
      `/needsToFileForm8962Monthly`,
      `/totalPtcAmountAllowed`,
      `/netPtcAmountWhenNegative`,
    ];
    // October, November, and December are excluded. Nine months x $328 = $2,952. Twelve months x $375 = $4,500.
    // Excess $1,548 goes to Schedule 2 line 1a with no repayment cap.
    const g = fg(ptcReturn(31300, 5000, 6000, 4500, sepMonths([`oct`, `nov`, `dec`])));
    expect(val(g, `/isIncomeBasedSepMonthJan`)).toBe(`false`);
    expect(val(g, `/isIncomeBasedSepMonthOct`)).toBe(`true`);
    expect(val(g, `/hasAnyIncomeBasedSepMonth`)).toBe(`true`);
    expect(val(g, `/incomeBasedSepMonthCount`)).toBe(`3`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`false`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`true`);
    expect(raw(g, `/annualPtcAllowed`).complete).toBe(false);
    expect(raw(g, `/totalPtcAnnualPremium`).complete).toBe(false);
    expect(val(g, `/monthlyPtcAllowedForJan`)).toBe(`328.00`);
    expect(val(g, `/monthlyPtcAllowedForSep`)).toBe(`328.00`);
    expect(val(g, `/monthlyAptcPremiumForJan`)).toBe(`375.00`);
    expect(val(g, `/monthlyPtcAllowedForOct`)).toBe(`0.00`);
    expect(val(g, `/monthlyPtcAllowedForNov`)).toBe(`0.00`);
    expect(val(g, `/monthlyPtcAllowedForDec`)).toBe(`0.00`);
    expect(val(g, `/monthlyAptcPremiumForOct`)).toBe(`375.00`);
    expect(val(g, `/monthlyAptcPremiumForNov`)).toBe(`375.00`);
    expect(val(g, `/monthlyAptcPremiumForDec`)).toBe(`375.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`2952.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`1548.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`1548.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`1548.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`all 12 SEP months are column (e) $0, line 24 $0, and lines 25 and 27 the column (f) total`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
      `/allTwelveMonthsAreIncomeBasedSep`,
      `/monthlyPtcAllowedForJan`,
      `/monthlyAptcPremiumForJan`,
      `/totalPtcAmountAllowed`,
      `/totalAptcAmountTaken`,
      `/lesserOfNetPtcAmountAndRepaymentLimitation`,
      `/schedule2Line1z`,
      `/isRepaymentLimitationIsActive`,
    ];
    // 2026 draft Instructions for Form 8962, PDF p. 2: no PTC for an income-based special enrollment period.
    // PDF p. 11: enter -0- on line 24 and the total of lines 12-23 column (f) on lines 25 and 27.
    // Twelve months x $375 = $4,500. No repayment cap (Rev. Proc. 2025-32 sec. 2.04).
    const g = fg(ptcReturn(31300, 5000, 6000, 4500, sepMonths(ALL_MONTHS)));
    expect(val(g, `/allTwelveMonthsAreIncomeBasedSep`)).toBe(`true`);
    expect(val(g, `/householdIncome`)).toBe(`31300.00`);
    expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`false`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`true`);
    for (const month of ALL_MONTHS) {
      const label = MONTH[month];
      expect(val(g, `/monthlyPtcAllowedFor${label}`), label).toBe(`0.00`);
      expect(val(g, `/monthlyAptcPremiumFor${label}`), label).toBe(`375.00`);
    }
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`0.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`4500.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`4500.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`4500.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
    expect(knockedOut(g)).toBe(false);
  });

  it(`all 12 SEP months with no advance payment are $0 on lines 24, 25, and 27`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/totalPtcAmountAllowed`,
      `/totalAptcAmountTaken`,
      `/lesserOfNetPtcAmountAndRepaymentLimitation`,
      `/schedule2Line1z`,
      `/isRepaymentLimitationIsActive`,
    ];
    const g = fg(ptcReturn(31300, 5000, 6000, 0, sepMonths(ALL_MONTHS)));
    expect(val(g, `/hasAdvancedPtc`)).toBe(`false`);
    expect(val(g, `/allTwelveMonthsAreIncomeBasedSep`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    for (const month of ALL_MONTHS) {
      const label = MONTH[month];
      expect(val(g, `/monthlyPtcAllowedFor${label}`), label).toBe(`0.00`);
      expect(val(g, `/monthlyAptcPremiumFor${label}`), label).toBe(`0.00`);
    }
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`0.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`0.00`);
    // Line 24 equals line 25, so line 26 is -0- and the repayment amount on line 27 is $0.
    expect(val(g, `/netPtcAmountWhenZeroOrPositive`)).toBe(`0.00`);
    expect(raw(g, `/netPtcAmountWhenNegative`).complete).toBe(false);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`0.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`0.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`an unanswered month list still knocks out`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
      `/ptcIncomeBasedSepMonthsIsComplete`,
      `/ptcSectionIsComplete`,
    ];
    const g = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(true),
      })
    );
    expect(val(g, `/ptcAsksIncomeBasedSepMonths`)).toBe(`true`);
    expect(val(g, `/ptcIncomeBasedSepMonthsIsComplete`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
    const section = raw(g, `/ptcSectionIsComplete`);
    expect(section.complete && section.get.toString() === `true`).toBe(false);
  });

  it(`the repayment limitation stays inactive, so SEP excess is uncapped on Schedule 2 line 1a`, ({ task }) => {
    task.meta.testedFactPaths = [`/isRepaymentLimitationIsActive`, `/lesserOfNetPtcAmountAndRepaymentLimitation`];
    // /isRepaymentLimitationIsActive is false for taxable years beginning after December 31, 2025
    // (Rev. Proc. 2025-32 sec. 2.04). The pre-2026 Single cap under 200% of the poverty line was $375.
    const g = fg(ptcReturn(31300, 5000, 6000, 4500, sepMonths([`oct`, `nov`, `dec`])));
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`1548.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`1548.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`1548.00`);
    const under200 = fg(ptcReturn(23475, 6000, 6000, 6000));
    expect(val(under200, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(under200, `/netPtcAmountWhenNegative`)).toBe(`984.00`);
    expect(val(under200, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`984.00`);
  });
});

describe(`Form 8962 (2026) knockouts`, () => {
  /**
   * Treas. Reg. 1.36B-2(b)(6): household income under 100% of the federal poverty line is still an applicable taxpayer
   * when advance payments were paid, the Marketplace estimated household income at least 100% but not more than 400%,
   * and the taxpayer did not give incorrect information with intentional or reckless disregard. Treas. Reg.
   * 1.36B-2(b)(7) uses the actual household income. Rev. Proc. 2025-25 sec. 3.01: less than 133% is 0.0210. 2026 draft
   * Instructions for Form 8962, PDF pp. 10-11: check "No" on line 6 and continue to line 7. 26 U.S.C. 36B(c)(1)(B) stays
   * repealed (Pub. L. 119-21 sec. 71302(a)). Marking all 12 months as an income-based special enrollment period
   * (sec. 71304(a)) is computed: column (e) is $0 and the advance payment is repaid. An unanswered month list still
   * stops.
   */
  const estimate = (yes: boolean) => ({
    '/writablePtcMarketplaceEstimatedIncomeAtLeast100PercentFpl': createBooleanWrapper(yes),
  });

  it(`household income under 100% with a Marketplace estimate of yes computes at applicable figure 0.0210`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/householdIncomeAsPercent`,
      `/applicableFigure`,
      `/ptcAnnualContributionAmount`,
      `/netPtcAmountWhenZeroOrPositive`,
    ];
    // $15,000 / $15,650 = 95.846...; line 5 drops the fraction (95). Less than 133% is 0.0210.
    // Line 8a: round(15,000 x 0.0210) = 315. Line 8b: round(315 / 12) = 26.
    // Line 11d: 6,000 - 315 = 5,685. Line 11e and line 24: lesser of 5,000 and 5,685 = 5,000.
    // Line 25: 4,500. Line 26: 500.
    const g = fg(ptcReturn(15000, 5000, 6000, 4500, estimate(true)));
    expect(val(g, `/ptcAsksMarketplaceEstimatedIncomeAtLeast100PercentFpl`)).toBe(`true`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`95`);
    expect(val(g, `/isBelow100PercentFederalPovertyLevel`)).toBe(`true`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0210`);
    expect(val(g, `/form8962Line6No`)).toBe(`true`);
    expect(val(g, `/isHouseholdIncome401PercentOfPovertyLine`)).toBe(`false`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`315.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`26.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`5685.00`);
    expect(val(g, `/annualPtcAllowed`)).toBe(`5000.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`5000.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenZeroOrPositive`)).toBe(`500.00`);
    expect(raw(g, `/netPtcAmountWhenNegative`).complete).toBe(false);
    expect(val(g, `/schedule2Line1z`)).toBe(`0.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
    expect(knockedOut(g)).toBe(false);
  });

  it(`a no on the Marketplace estimate stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`, `/flowIsKnockedOut`];
    const g = fg(ptcReturn(15000, 5000, 6000, 4500, estimate(false)));
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`95`);
    expect(val(g, `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`an unanswered Marketplace estimate fails closed`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/ptcMarketplaceEstimatedIncomeQuestionIsComplete`,
      `/ptcSectionIsComplete`,
    ];
    const g = fg(ptcReturn(15000, 5000, 6000, 4000));
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`95`);
    expect(val(g, `/ptcAsksMarketplaceEstimatedIncomeAtLeast100PercentFpl`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`)).toBe(`true`);
    expect(val(g, `/ptcMarketplaceEstimatedIncomeQuestionIsComplete`)).toBe(`false`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
    const section = raw(g, `/ptcSectionIsComplete`);
    expect(section.complete && section.get.toString() === `true`).toBe(false);
  });

  it(`no advance payments stops, including when the repealed lawfully-present answer is yes`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/ptcAsksMarketplaceEstimatedIncomeAtLeast100PercentFpl`,
    ];
    // 26 U.S.C. 36B(c)(1)(B) is repealed for taxable years beginning after 2025 (Pub. L. 119-21 sec. 71302(a)).
    // The old immigration answer does not open Form 8962, and neither does a yes on the estimate without advance payments.
    const noAptc = fg(
      ptcReturn(15000, 5000, 6000, 0, {
        ...estimate(true),
        '/writableBelow100ThresholdAndNotEligibleForMedicaidBecauseOfImmigrationStatus': createBooleanWrapper(true),
      })
    );
    expect(val(noAptc, `/hasAdvancedPtc`)).toBe(`false`);
    expect(val(noAptc, `/ptcAsksMarketplaceEstimatedIncomeAtLeast100PercentFpl`)).toBe(`false`);
    expect(val(noAptc, `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`)).toBe(`true`);
    expect(val(noAptc, `/flowIsKnockedOut`)).toBe(`true`);
    expect(val(noAptc, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
  });

  it(`all 12 SEP months are computed when the estimated-income exception applies`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/totalPtcAmountAllowed`,
      `/lesserOfNetPtcAmountAndRepaymentLimitation`,
    ];
    // 26 U.S.C. 36B(c)(3)(A)(iii), Pub. L. 119-21 sec. 71304(a). The below-100 exception does not restore a PTC for
    // an income-based special enrollment period month. Column (e) is $0 and the $4,500 of advance payment is repaid.
    const g = fg(
      ptcReturn(15000, 5000, 6000, 4500, {
        ...estimate(true),
        ...sepMonths([`jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec`]),
      })
    );
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0210`);
    expect(val(g, `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`)).toBe(`false`);
    expect(val(g, `/allTwelveMonthsAreIncomeBasedSep`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
    expect(val(g, `/monthlyPtcAllowedForJan`)).toBe(`0.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`0.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`4500.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`4500.00`);
    expect(knockedOut(g)).toBe(false);
  });

  it(`income-based special enrollment period: yes without months fails closed, unanswered yes/no fails closed, no prints`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
      `/enrolledDuringIncomeBasedSpecialEnrollmentPeriodIsComplete`,
    ];
    const yes = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(true),
      })
    );
    expect(val(yes, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`true`);
    expect(val(yes, `/flowIsKnockedOut`)).toBe(`true`);
    const answered = ptcReturn(31300, 5000, 6000, 4500) as Record<string, unknown>;
    const unanswered = Object.fromEntries(
      Object.entries(answered).filter(([k]) => k !== `/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod`)
    );
    const u = fg(unanswered);
    // 26 U.S.C. 36B(c)(3)(A)(iii): until the question is answered, the plan may not be a qualified health plan.
    expect(val(u, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`true`);
    expect(val(u, `/flowIsKnockedOut`)).toBe(`true`);
    expect(val(u, `/enrolledDuringIncomeBasedSpecialEnrollmentPeriodIsComplete`)).toBe(`false`);
    expect(raw(u, `/ptcSectionIsComplete`).get).toBe(false);
    const no = fg(answered);
    expect(val(no, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
  });

  it(`income-based special enrollment period knockout is complete false without Form 8962`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`];
    // No Marketplace plan and the question never asked: the knockout does not apply.
    const noPlan = Object.fromEntries(
      Object.entries(
        ptcReturn(31300, 5000, 6000, 0, { '/writableHasPtcQualifyingPlan': createBooleanWrapper(false) })
      ).filter(([k]) => !k.startsWith(`/1095As/`) && k !== `/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod`)
    );
    const g = fg({ ...noPlan, '/1095As': createCollectionWrapper([]) });
    expect(val(g, `/needsToFileForm8962`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`false`);
    // A W-2-only return never reaches the Form 8962 questions.
    expect(
      val(fg(filerWithW2NoDeductionsNoCreditsBaseData), `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)
    ).toBe(`false`);
  });

  it(`unresolved /needsToFileForm8962 refuses even when the other PTC answers are no`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8962NeededOrUnresolved`,
      `/flowKnockoutForm8962NeededOrUnresolved`,
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
    ];
    // $4,500 of advance payments: answered, Schedule 2 line 1a is the $566 excess (Form 8962 (2026) draft line 27).
    const answered = ptcReturn(31300, 5000, 6000, 4500) as Record<string, unknown>;
    expect(val(fg(answered), `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`566.00`);
    expect(val(fg(answered), `/flowKnockoutForm8962NeededOrUnresolved`)).toBe(`false`);
    const without = (key: string) => Object.fromEntries(Object.entries(answered).filter(([k]) => k !== key));
    for (const missing of [`/filers/#${primaryFilerId}/canBeClaimed`, `/writableHasPtcQualifyingPlan`]) {
      const g = fg(without(missing));
      expect(raw(g, `/needsToFileForm8962`).complete, missing).toBe(false);
      expect(val(g, `/form8962NeededOrUnresolved`), missing).toBe(`true`);
      // "No" on the special enrollment period question stays false. The unresolved Form 8962 stop still refuses,
      // so Schedule 2 line 1a is not printed blank.
      expect(val(g, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`), missing).toBe(`false`);
      expect(val(g, `/flowKnockoutForm8962NeededOrUnresolved`), missing).toBe(`true`);
      expect(val(g, `/flowIsKnockedOut`), missing).toBe(`true`);
      const sepOpen = fg(
        Object.fromEntries(
          Object.entries(without(missing)).filter(
            ([k]) => k !== `/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod`
          )
        )
      );
      expect(val(sepOpen, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`), missing).toBe(`true`);
      expect(val(sepOpen, `/flowKnockoutForm8962NeededOrUnresolved`), missing).toBe(`true`);
      expect(val(sepOpen, `/flowIsKnockedOut`), missing).toBe(`true`);
    }
  });

  it(`qualifying plan yes with an empty Form 1095-A list refuses the print`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8962NeededOrUnresolved`,
      `/needsToFileForm8962`,
      `/flowKnockoutForm8962NeededOrUnresolved`,
    ];
    // The only 1095-A deleted: /needsToFileForm8962 reads a definite no from the empty collection. Advance payments
    // still have to be reconciled (Form 8962 (2026) draft, PDF p. 1, line 27), so the return stops.
    for (const advance of [true, false]) {
      const emptied = Object.fromEntries(
        Object.entries(ptcReturn(31300, 5000, 6000, 4500)).filter(([k]) => !k.startsWith(`/1095As/`))
      );
      const g = fg({
        ...emptied,
        '/1095As': createCollectionWrapper([]),
        '/1095AsIsDone': createBooleanWrapper(true),
        '/writableHasAdvancedPtc': createBooleanWrapper(advance),
      });
      expect(val(g, `/writableHasPtcQualifyingPlan`)).toBe(`true`);
      expect(val(g, `/needsToFileForm8962`), `${advance}`).toBe(`false`);
      expect(val(g, `/form8962NeededOrUnresolved`), `${advance}`).toBe(`true`);
      expect(val(g, `/flowKnockoutForm8962NeededOrUnresolved`), `${advance}`).toBe(`true`);
      expect(val(g, `/flowIsKnockedOut`), `${advance}`).toBe(`true`);
    }
  });

  /**
   * Schedule C with Form 8962. One primary business. Farm, church, optional method, minister, notary, and Form 8919
   * are no. QBI carryforward and cooperative are no. materiallyParticipates is yes. `claiming` omitted leaves the
   * self-employed health insurance deduction question unanswered.
   */
  const scheduleC = (gross: number, expenses: number, claiming?: boolean) => ({
    '/hadSelfEmploymentIncome': createBooleanWrapper(true),
    '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
    '/qbiIsCooperativePatron': createBooleanWrapper(false),
    '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadChurchEmployeeIncome': createBooleanWrapper(false),
    '/usesSeOptionalMethod': createBooleanWrapper(false),
    '/hasMinisterOrSeExemption': createBooleanWrapper(false),
    '/hasNotarySeExclusion': createBooleanWrapper(false),
    '/hadForm8919Wages': createBooleanWrapper(false),
    '/scheduleCBusinesses': createCollectionWrapper([business]),
    [`/scheduleCBusinesses/#${business}/filer`]: createCollectionItemWrapper(primaryFilerId),
    [`/scheduleCBusinesses/#${business}/businessName`]: createStringWrapper(`Design studio`),
    [`/scheduleCBusinesses/#${business}/writableGrossReceipts`]: createDollarWrapper(`${gross}`),
    [`/scheduleCBusinesses/#${business}/writableTotalExpenses`]: createDollarWrapper(`${expenses}`),
    [`/scheduleCBusinesses/#${business}/materiallyParticipates`]: createBooleanWrapper(true),
    '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    ...(claiming === undefined
      ? {}
      : {
          '/writablePtcClaimingSelfEmployedHealthInsuranceDeduction': createBooleanWrapper(claiming),
        }),
  });

  it(`Schedule C net profit with Form 8962 computes when the self-employed health insurance deduction is not claimed`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeNetEarnings`,
      `/householdIncomeAsPercent`,
      `/applicableFigure`,
      `/netPtcAmountWhenNegative`,
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
    ];
    // W-2 $24,000. Schedule C gross $8,500, expenses $1,000, net $7,500. Deduction answer no.
    // Line 4a: round(7,500 × 0.9235) = 6,926. Line 10: round(6,926 × 0.124) = 859.
    // Line 11: round(6,926 × 0.029) = 201. Line 12: 1,060. Line 13: 530.
    // AGI = household income 24,000 + 7,500 − 530 = 30,970. Line 5 drops the fraction: 197.
    // Line 7: 4.19% + 47 × 2.41% / 50 = 6.4554%, half up to 0.0646.
    const g = fg(ptcReturn(24000, 5000, 6000, 4500, scheduleC(8500, 1000, false)));
    expect(val(g, `/scheduleCNetProfitOrLoss`)).toBe(`7500.00`);
    expect(val(g, `/primaryFilerSeNetEarnings`)).toBe(`6926.00`);
    expect(val(g, `/primaryFilerSeSocialSecurityTax`)).toBe(`859.00`);
    expect(val(g, `/primaryFilerSeMedicareTax`)).toBe(`201.00`);
    expect(val(g, `/primaryFilerSelfEmploymentTax`)).toBe(`1060.00`);
    expect(val(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`530.00`);
    expect(val(g, `/agi`)).toBe(`30970.00`);
    expect(val(g, `/householdIncome`)).toBe(`30970.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`197`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0646`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`2001.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`167.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`3999.00`);
    expect(val(g, `/annualPtcAllowed`)).toBe(`3999.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`3999.00`);
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`4500.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`501.00`);
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`501.00`); // Sch 2 line 1a
    expect(val(g, `/schedule2Line1z`)).toBe(`501.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`Schedule C net profit with a smaller W-2 has net PTC on line 26 when the deduction is not claimed`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/netPtcAmountWhenZeroOrPositive`, `/householdIncomeAsPercent`];
    // W-2 $14,000 + Schedule C $7,500 − line 13 $530 = AGI $20,970. Line 5 is 133. Line 7 is 0.0314.
    const g = fg(ptcReturn(14000, 5000, 6000, 4500, scheduleC(8500, 1000, false)));
    expect(val(g, `/agi`)).toBe(`20970.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`133`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0314`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`658.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`55.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`5342.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`5000.00`);
    expect(val(g, `/netPtcAmountWhenZeroOrPositive`)).toBe(`500.00`);
    expectNoPtcKnockout(g);
  });

  it(`claiming the self-employed health insurance deduction stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPtcSelfEmployedHealthInsurance`, `/flowIsKnockedOut`];
    const g = fg(ptcReturn(24000, 5000, 6000, 4500, scheduleC(8500, 1000, true)));
    expect(val(g, `/flowKnockoutPtcSelfEmployedHealthInsurance`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`an unanswered self-employed health insurance deduction question fails closed`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
      `/ptcSelfEmployedHealthInsuranceQuestionIsComplete`,
      `/ptcSectionIsComplete`,
    ];
    const g = fg(ptcReturn(24000, 5000, 6000, 4500, scheduleC(8500, 1000)));
    expect(val(g, `/flowKnockoutPtcSelfEmployedHealthInsurance`)).toBe(`true`);
    expect(val(g, `/ptcSelfEmployedHealthInsuranceQuestionIsComplete`)).toBe(`false`);
    const section = raw(g, `/ptcSectionIsComplete`);
    expect(section.complete && section.get.toString() === `true`).toBe(false);
  });

  it(`does not ask the deduction when Schedule C is a loss or Form 8962 is not filed`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/ptcAsksSelfEmployedHealthInsuranceDeduction`,
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
    ];
    // Existing loss case: gross $8,000 and expenses $9,000, net −$1,000.
    const loss = fg(ptcReturn(31300, 5000, 6000, 4500, scheduleC(8000, 9000, false)));
    expect(val(loss, `/scheduleCNetProfitOrLoss`)).toBe(`-1000.00`);
    expect(val(loss, `/ptcAsksSelfEmployedHealthInsuranceDeduction`)).toBe(`false`);
    expect(val(loss, `/flowKnockoutPtcSelfEmployedHealthInsurance`)).toBe(`false`);
    const noPlan = fg(
      ptcReturn(24000, 5000, 6000, 4500, {
        ...scheduleC(8500, 1000),
        '/writableHasPtcQualifyingPlan': createBooleanWrapper(false),
      })
    );
    expect(val(noPlan, `/flowKnockoutPtcSelfEmployedHealthInsurance`)).toBe(`false`);
  });

  it(`Part IV allocation (enrolled with another tax family) knocks out`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPtcAllocationOfPolicyAmounts`];
    const g = fg(
      ptcReturn(31300, 5000, 6000, 4500, { '/writableIsEnrolledWithOtherFamily': createBooleanWrapper(true) })
    );
    expect(val(g, `/needsAllocations`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcAllocationOfPolicyAmounts`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`a computed Form 8962 return is not stopped for lack of a template`, ({ task }) => {
    // Form 8962 (2026) draft, PDF p. 1: "Attach to Form 1040, 1040-SR, or 1040-NR." Lines 28-29 are "Reserved for
    // future use" (Rev. Proc. 2025-32 sec. 2.04, PDF p. 5). The 2026 draft is the template, so filing Form 8962 is
    // not itself a stop.
    task.meta.testedFactPaths = [`/needsToFileForm8962`, `/flowIsKnockedOut`, `/form8962Line6No`];
    const g = fg(ptcReturn(31300, 5000, 6000, 4500));
    expect(val(g, `/needsToFileForm8962`)).toBe(`true`);
    expect(val(g, `/isHouseholdIncome401PercentOfPovertyLine`)).toBe(`false`);
    expect(val(g, `/form8962Line6No`)).toBe(`true`);
    // This fixture leaves unrelated interview questions unanswered, so /flowIsKnockedOut stays incomplete.
    // Filing Form 8962 is not what makes it true.
    expect(knockedOut(g)).toBe(false);
    const over = fg(ptcReturn(62800, 5000, 6000, 3000));
    expect(val(over, `/isHouseholdIncome401PercentOfPovertyLine`)).toBe(`true`);
    expect(val(over, `/form8962Line6No`)).toBe(`false`);
    expectNoPtcKnockout(g);
  });

  it(`no Marketplace plan, and a W-2-only return: every PTC knockout is complete false`, ({ task }) => {
    task.meta.testedFactPaths = [...knockouts];
    const noPlan = Object.fromEntries(
      Object.entries(
        ptcReturn(31300, 5000, 6000, 0, { '/writableHasPtcQualifyingPlan': createBooleanWrapper(false) })
      ).filter(([k]) => !k.startsWith(`/1095As/`))
    );
    const g = fg({ ...noPlan, '/1095As': createCollectionWrapper([]) });
    expectNoPtcKnockout(g);
    expectNoPtcKnockout(fg(filerWithW2NoDeductionsNoCreditsBaseData));
  });

  it(`a dependent section 911 exclusion does not clear the other Form 8962 stops`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcAllocationOfPolicyAmounts`,
      `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`,
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
      `/flowKnockoutPtcForm8814`,
      `/form8962Line2b`,
    ];
    const withExclusion = dependentsMagi(8000, 1500, 900, true, true, false, 12000);
    const partIv = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        ...withExclusion,
        '/writableIsEnrolledWithOtherFamily': createBooleanWrapper(true),
      })
    );
    expect(val(partIv, `/form8962Line2b`)).toBe(`22400.00`);
    expect(val(partIv, `/flowKnockoutPtcAllocationOfPolicyAmounts`)).toBe(`true`);
    expect(val(partIv, `/flowIsKnockedOut`)).toBe(`true`);

    // Yes with the month list unanswered still fails closed.
    const sep = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        ...withExclusion,
        '/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod': createBooleanWrapper(true),
      })
    );
    expect(val(sep, `/form8962Line2b`)).toBe(`22400.00`);
    expect(val(sep, `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`)).toBe(`true`);
    expect(val(sep, `/flowIsKnockedOut`)).toBe(`true`);

    const deduction = fg(ptcReturn(31300, 5000, 6000, 4500, { ...withExclusion, ...scheduleC(8500, 1000, true) }));
    expect(val(deduction, `/form8962Line2b`)).toBe(`22400.00`);
    expect(val(deduction, `/flowKnockoutPtcSelfEmployedHealthInsurance`)).toBe(`true`);
    expect(val(deduction, `/flowIsKnockedOut`)).toBe(`true`);

    // Form 8814 still stops, including when a section 911 amount was entered. Line 2b is not computed without the
    // Form 8814 inclusion on worksheet line 1.
    const form8814 = fg(ptcReturn(31300, 5000, 6000, 4500, dependentsMagi(8000, 1500, 900, true, true, true, 12000)));
    expect(val(form8814, `/flowKnockoutPtcForm8814`)).toBe(`true`);
    expect(val(form8814, `/flowIsKnockedOut`)).toBe(`true`);
    expect(raw(form8814, `/form8962Line2b`).complete).toBe(false);

    // Part V: married filing jointly, advance payments, excess APTC, and the filer elects the alternative calculation.
    // The spouse is a full-year U.S. citizen so the joint return is eligible, and the advance ($20,000) exceeds the
    // credit once the spouse is in the tax family. Worksheet 1-2, line 3, is still on line 2b.
    const partV = fg(
      ptcReturn(31300, 5000, 6000, 20000, {
        ...withExclusion,
        ...mfjFilerData,
        [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
        '/writableWantsToUseAltCalculations': createBooleanWrapper(true),
      })
    );
    expect(val(partV, `/form8962Line2b`)).toBe(`22400.00`);
    expect(val(partV, `/wantsToUseAltCalculations`)).toBe(`true`);
    expect(val(partV, `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`)).toBe(`true`);
    expect(val(partV, `/flowIsKnockedOut`)).toBe(`true`);
  });

  /**
   * Two Forms 1095-A, same state, no shared month. 2026 draft Instructions for Form 8962, PDF p. 15, line 10: fewer
   * than 12 months uses lines 12 through 23. PDF p. 17: add column (a) and column (f); column (b) is one SLCSP, not
   * the sum. PDF p. 2: the full excess advance payment is repaid. Form 8962 (2026) draft, line 27, goes to Schedule 2
   * line 1a. Rev. Proc. 2025-25 sec. 3.01, PDF p. 3: 200% of the poverty line uses 6.60%. 90 FR 5917: $15,650.
   */
  it(`same-state mid-year switch: line 24 3,336, line 25 3,720, line 27 384, uncapped`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/monthlyPtcPremiumForJan`,
      `/monthlyPtcSlcspPremiumForJan`,
      `/monthlyPtcMaxPremiumAssitanceForJan`,
      `/monthlyPtcAllowedForJan`,
      `/monthlyAptcPremiumForJan`,
      `/totalPtcAmountAllowed`,
      `/totalAptcAmountTaken`,
      `/netPtcAmountWhenNegative`,
      `/schedule2Line1z`,
      `/flowKnockoutPtcMultiple1095AsUnsupported`,
    ];
    const g = fg(twoFormReturn());
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`15650.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`200`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0660`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`2066.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`172.00`);
    expect(val(g, `/selfReportedHasMultiple1095As`)).toBe(`true`);
    expect(val(g, `/ptcCanReportAnnualTotals`)).toBe(`false`);
    expect(val(g, `/needsToFileForm8962Monthly`)).toBe(`true`);
    expect(raw(g, `/annualPtcAllowed`).complete).toBe(false);
    for (const [, cap] of MONTHS) {
      const half = [`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`].includes(cap);
      expect(val(g, `/monthlyPtcPremiumFor${cap}`), `column a ${cap}`).toBe(half ? `500.00` : `520.00`);
      expect(val(g, `/monthlyPtcSlcspPremiumFor${cap}`), `column b ${cap}`).toBe(`450.00`);
      expect(val(g, `/monthlyPtcContributionAmountFor${cap}`), `column c ${cap}`).toBe(`172.00`);
      expect(val(g, `/monthlyPtcMaxPremiumAssitanceFor${cap}`), `column d ${cap}`).toBe(`278.00`);
      expect(val(g, `/monthlyPtcAllowedFor${cap}`), `column e ${cap}`).toBe(`278.00`);
      expect(val(g, `/monthlyAptcPremiumFor${cap}`), `column f ${cap}`).toBe(half ? `300.00` : `320.00`);
    }
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`3336.00`); // line 24: 12 x 278
    expect(val(g, `/totalAptcAmountTaken`)).toBe(`3720.00`); // line 25: 6 x 300 + 6 x 320
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`384.00`); // line 27: 3,720 - 3,336
    expect(val(g, `/lesserOfNetPtcAmountAndRepaymentLimitation`)).toBe(`384.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`384.00`);
    expect(val(g, `/isRepaymentLimitationIsActive`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`false`);
    expect(val(g, `/tpNeedsToDelete1095A`)).toBe(`false`);
    expectNoPtcKnockout(g);
    expect(knockedOut(g)).toBe(false);
  });

  it(`saying there is more than one Form 1095-A does not stop a return with one form`, ({ task }) => {
    task.meta.testedFactPaths = [`/selfReportedHasMultiple1095As`, `/flowKnockoutPtcMultiple1095AsUnsupported`];
    const g = fg(
      ptcReturn(31300, 5000, 6000, 4500, {
        '/writableSelfReportedHasMultiple1095As': createBooleanWrapper(true),
      })
    );
    expect(val(g, `/selfReportedHasMultiple1095As`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`false`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`3934.00`);
    expect(knockedOut(g)).toBe(false);
  });

  it(`two forms covering the same month stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/ptcMultiple1095AsShareAMonth`, `/flowKnockoutPtcMultiple1095AsUnsupported`];
    const g = fg(
      twoFormReturn({
        ...form1095(policyB, `va`, `2026-06-01`, `2026-12-31`, [`jun`, ...secondHalf], 520, 450, 320),
      })
    );
    expect(val(g, `/ptcMultiple1095AsShareAMonth`)).toBe(`true`);
    expect(val(g, `/ptcMultiple1095AsDifferentStates`)).toBe(`false`);
    expect(val(g, `/ptcMultiple1095AsDifferentColumnB`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`Forms 1095-A from different states stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/ptcMultiple1095AsDifferentStates`, `/flowKnockoutPtcMultiple1095AsUnsupported`];
    const g = fg(
      twoFormReturn({
        ...form1095(policyB, `md`, `2026-07-01`, `2026-12-31`, secondHalf, 520, 450, 320),
      })
    );
    expect(val(g, `/ptcMultiple1095AsShareAMonth`)).toBe(`false`);
    expect(val(g, `/ptcMultiple1095AsDifferentStates`)).toBe(`true`);
    expect(val(g, `/ptcMultiple1095AsDifferentColumnB`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`a different column (b) for the same month stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/ptcMultiple1095AsDifferentColumnB`, `/flowKnockoutPtcMultiple1095AsUnsupported`];
    const g = fg(
      twoFormReturn({
        ...form1095(policyB, `va`, `2026-06-01`, `2026-12-31`, [`jun`, ...secondHalf], 520, 500, 320),
      })
    );
    expect(val(g, `/ptcMultiple1095AsDifferentColumnB`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`allocation with two Forms 1095-A stops on the multiple-form stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcAllocationOfPolicyAmounts`,
      `/flowKnockoutPtcMultiple1095AsUnsupported`,
    ];
    const g = fg(
      twoFormReturn({
        '/writableIsEnrolledWithOtherFamily': createBooleanWrapper(true),
      })
    );
    expect(val(g, `/ptcMultiple1095AsShareAMonth`)).toBe(`false`);
    expect(val(g, `/needsAllocations`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcAllocationOfPolicyAmounts`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });

  it(`the year-of-marriage alternative calculation with two Forms 1095-A stops on the multiple-form stop`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`,
      `/flowKnockoutPtcMultiple1095AsUnsupported`,
    ];
    const g = fg(
      twoFormReturn(
        {
          ...mfjFilerData,
          [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
          '/writableWantsToUseAltCalculations': createBooleanWrapper(true),
        },
        { aptcA: 1000, aptcB: 1000 }
      )
    );
    expect(val(g, `/ptcMultiple1095AsShareAMonth`)).toBe(`false`);
    expect(val(g, `/wantsToUseAltCalculations`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`)).toBe(`true`);
    expect(val(g, `/flowKnockoutPtcMultiple1095AsUnsupported`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
  });
});

const MONTHS: [string, string][] = [
  [`jan`, `Jan`],
  [`feb`, `Feb`],
  [`mar`, `Mar`],
  [`apr`, `Apr`],
  [`may`, `May`],
  [`jun`, `Jun`],
  [`jul`, `Jul`],
  [`aug`, `Aug`],
  [`sep`, `Sep`],
  [`oct`, `Oct`],
  [`nov`, `Nov`],
  [`dec`, `Dec`],
];
const policyA = `88a00000-0000-4000-8000-0000000000a1`;
const policyB = `88a00000-0000-4000-8000-0000000000b2`;
const firstHalf = [`jan`, `feb`, `mar`, `apr`, `may`, `jun`];
const secondHalf = [`jul`, `aug`, `sep`, `oct`, `nov`, `dec`];

function form1095(
  id: string,
  state: string,
  start: string,
  end: string,
  coverage: string[],
  premium: number,
  slcsp: number,
  aptc: number
) {
  const item = `/1095As/#${id}`;
  const facts: Record<string, unknown> = {
    [`${item}/marketplaceState`]: createEnumWrapper(state, `/statesAndDistrictsOptions`),
    [`${item}/policyNumber`]: createStringWrapper(`POL${id.slice(-4)}`),
    [`${item}/writablePolicyStartDate`]: createDayWrapper(start),
    [`${item}/writablePolicyEndDate`]: createDayWrapper(end),
    [`${item}/hasCoverageMonths`]: createBooleanWrapper(true),
    [`${item}/coverageMonths`]: createMultEnumWrapper(coverage, `/1095As/*/monthOptions`),
    [`${item}/hasChangeInCircumstance`]: createBooleanWrapper(false),
    [`${item}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  };
  for (const [key, cap] of MONTHS) {
    if (!coverage.includes(key)) continue;
    facts[`${item}/writablePtcMonthlyPremium${cap}`] = createDollarWrapper(String(premium));
    facts[`${item}/writablePtcMonthlySlcspPremium${cap}`] = createDollarWrapper(String(slcsp));
    facts[`${item}/writablePtcMonthlyAptcPremium${cap}`] = createDollarWrapper(String(aptc));
  }
  return facts;
}

function twoFormReturn(
  extra: Record<string, unknown> = {},
  amounts: {
    premiumA?: number;
    slcspA?: number;
    aptcA?: number;
    premiumB?: number;
    slcspB?: number;
    aptcB?: number;
  } = {}
) {
  const base = ptcReturn(31300, 5000, 6000, 4500);
  const stripped = Object.fromEntries(Object.entries(base).filter(([k]) => !k.startsWith(`/1095As`)));
  return {
    ...stripped,
    '/writableSelfReportedHasMultiple1095As': createBooleanWrapper(true),
    '/writableHasAdvancedPtc': createBooleanWrapper(true),
    '/1095As': createCollectionWrapper([policyA, policyB]),
    '/1095AsIsDone': createBooleanWrapper(true),
    ...form1095(
      policyA,
      `va`,
      `2026-01-01`,
      `2026-06-30`,
      firstHalf,
      amounts.premiumA ?? 500,
      amounts.slcspA ?? 450,
      amounts.aptcA ?? 300
    ),
    ...form1095(
      policyB,
      `va`,
      `2026-07-01`,
      `2026-12-31`,
      secondHalf,
      amounts.premiumB ?? 520,
      amounts.slcspB ?? 450,
      amounts.aptcB ?? 320
    ),
    ...extra,
  };
}

/**
 * Form 8962 line 2b. 26 U.S.C. 36B(d)(2)(A)(ii) (https://www.law.cornell.edu/uscode/text/26/36B): household income
 * includes "the aggregate modified adjusted gross incomes of all other individuals who (I) were taken into account in
 * determining the taxpayer's family size under paragraph (1), and (II) were required to file a return of tax imposed
 * by section 1". 26 U.S.C. 36B(d)(2)(B)(i) increases that modified AGI by "any amount excluded from gross income under
 * section 911". 2026 draft Instructions for Form 8962 (https://www.irs.gov/pub/irs-dft/i8962--dft.pdf, SHA-256
 * 06eb732540186302b2146e0ac61d86e39e4c9d28dc8b05969043e940797459fe), PDF p. 9, Worksheet 1-2, line 3: "Enter any
 * amounts for your dependents from Form 2555, lines 45 and 50". Line 5: "Add lines 1 through 4. Enter here and on
 * Form 8962, line 2b". PDF p. 9, Line 3: "Add the amounts on lines 2a and 2b. Combine them even if one or both of
 * them are negative. If the total is less than zero, enter -0-". PDF p. 23: "Complete line 2b only if your
 * dependent(s) is required to file an income tax return."
 */
const dependentId = `88c00000-0000-4000-8000-000000000001`;
const dependentId2 = `88c00000-0000-4000-8000-000000000002`;
const dependentsMagi = (
  agi: number,
  taxExemptInterest: number,
  nontaxableSocialSecurity: number,
  requiredToFile = true,
  dependentHasForm2555 = false,
  filingForm8814 = false,
  form2555Exclusion?: number
) => ({
  '/familyAndHousehold': createCollectionWrapper([dependentId]),
  ...makeChildData(dependentId),
  '/writableDependentsRequiredToFile': createBooleanWrapper(requiredToFile),
  '/writablePtcDependentHasForm2555': createBooleanWrapper(dependentHasForm2555),
  '/writablePtcFilingForm8814': createBooleanWrapper(filingForm8814),
  '/writablePtcDependentsAgi': createDollarWrapper(`${agi}`),
  '/writablePtcDependentsTaxExemptInterest': createDollarWrapper(`${taxExemptInterest}`),
  '/writablePtcDependentsNontaxableSocialSecurity': createDollarWrapper(`${nontaxableSocialSecurity}`),
  ...(form2555Exclusion === undefined
    ? {}
    : { '/writablePtcDependentsForm2555Exclusion': createDollarWrapper(`${form2555Exclusion}`) }),
});

describe(`Form 8962 line 2b dependents' modified AGI`, () => {
  it(`a tax family of 1 leaves line 2b blank and line 3 equal to line 2a`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`, `/householdIncome`];
    const g = fg(ptcReturn(31300, 5000, 6000, 4500));
    expect(val(g, `/taxFamilySize`)).toBe(`1`);
    expect(val(g, `/dependentsRequiredToFile`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcForm8814`)).toBe(`false`);
    expect(raw(g, `/form8962Line2b`).complete).toBe(false);
    expect(val(g, `/ptcMagi`)).toBe(`31300.00`);
    expect(val(g, `/householdIncome`)).toBe(`31300.00`);
  });

  it(`Worksheet 1-2 lines 1 through 4 are line 2b and are added to line 3`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`, `/householdIncome`, `/householdIncomeAsPercent`];
    // Line 1 AGI 8,000 + line 2 tax-exempt interest 1,500 + line 3 section 911 exclusion 0 + line 4 nontaxable
    // social security 900 = 10,400. No dependent has Form 2555, lines 45 and 50, and Form 8814 is not filed.
    // Filer line 2a is 31,300. Line 3 is 41,700.
    // Tax family size 2. 2025 HHS poverty guideline, 90 FR 5917 p. 5917: 15,650 + 5,500 = 21,150.
    // 41,700 x 100 / 21,150 = 197.16, and line 5 drops the fraction (2026 draft i8962, PDF p. 10).
    const g = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(8000, 1500, 900)));
    expect(val(g, `/claimedDependentsCount`)).toBe(`1`);
    expect(val(g, `/taxFamilySize`)).toBe(`2`);
    expect(val(g, `/dependentsRequiredToFile`)).toBe(`true`);
    expect(val(g, `/ptcAsksDependentsForm2555Amount`)).toBe(`false`);
    expect(val(g, `/ptcDependentsForm2555Exclusion`)).toBe(`0.00`);
    expect(val(g, `/flowKnockoutPtcForm8814`)).toBe(`false`);
    expect(val(g, `/form8962Line2b`)).toBe(`10400.00`);
    expect(val(g, `/ptcMagi`)).toBe(`31300.00`);
    expect(val(g, `/householdIncome`)).toBe(`41700.00`);
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`21150.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`197`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`a dependent filing only for a refund is left off line 2b`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`, `/householdIncome`];
    // PDF p. 8, Line 2b: "Do not include the modified AGI of dependents who are filing a tax return only to claim a
    // refund of tax withheld or estimated tax." The person is still in tax family size. Stored worksheet amounts are
    // not line 2b. 31,300 x 100 / 21,150 = 147.99, and line 5 drops the fraction (i8962 (2025), PDF p. 9).
    const g = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(8000, 1500, 900, false)));
    expect(val(g, `/taxFamilySize`)).toBe(`2`);
    expect(val(g, `/dependentsRequiredToFile`)).toBe(`false`);
    expect(raw(g, `/form8962Line2b`).complete).toBe(false);
    expect(val(g, `/householdIncome`)).toBe(`31300.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`147`);
  });

  it(`negative dependent AGI is combined on line 3, and a negative total is -0-`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`, `/householdIncome`];
    const combined = fg(ptcReturn(20000, 5000, 6000, 0, dependentsMagi(-2500, 0, 0)));
    expect(val(combined, `/form8962Line2b`)).toBe(`-2500.00`);
    expect(val(combined, `/householdIncome`)).toBe(`17500.00`);
    expect(val(combined, `/householdIncomeAsPercent`)).toBe(`82`);
    // Advance payments keep Form 8962 needed, so line 5 of 0 is the below-100 knockout
    // (26 U.S.C. 36B(c)(1)(A)).
    const floored = fg(ptcReturn(1000, 5000, 6000, 400, dependentsMagi(-4000, 0, 0)));
    expect(val(floored, `/form8962Line2b`)).toBe(`-4000.00`);
    expect(val(floored, `/householdIncome`)).toBe(`0.00`);
    expect(val(floored, `/householdIncomeAsPercent`)).toBe(`0`);
    expect(val(floored, `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`)).toBe(`true`);
  });

  it(`line 2b rounds half up to a whole dollar`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`];
    // 2026 draft i8962, PDF p. 23: "enter dollars only on Form 8962." The worksheet lines are summed, then rounded once.
    const up = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(10.5, 0, 0)));
    expect(val(up, `/form8962Line2b`)).toBe(`11.00`);
    const down = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(10.49, 0, 0)));
    expect(val(down, `/form8962Line2b`)).toBe(`10.00`);
    // 10.25 of AGI + 0.26 of section 911 exclusion = 10.51, which rounds to 11. 10.24 + 0.25 = 10.49, which rounds to 10.
    const withExclusion = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(10.25, 0, 0, true, true, false, 0.26)));
    expect(val(withExclusion, `/ptcDependentsForm2555Exclusion`)).toBe(`0.26`);
    expect(val(withExclusion, `/form8962Line2b`)).toBe(`11.00`);
    const downExclusion = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(10.24, 0, 0, true, true, false, 0.25)));
    expect(val(downExclusion, `/form8962Line2b`)).toBe(`10.00`);
  });

  it(`line 3 is incomplete until Worksheet 1-2 is complete`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8962Line2b`, `/householdIncome`];
    const { '/writablePtcDependentsAgi': _agi, ...withoutAgi } = dependentsMagi(8000, 1500, 900);
    const g = fg(ptcReturn(31300, 5000, 6000, 0, withoutAgi));
    expect(val(g, `/dependentsRequiredToFile`)).toBe(`true`);
    expect(raw(g, `/form8962Line2b`).complete).toBe(false);
    expect(raw(g, `/householdIncome`).complete).toBe(false);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`false`);
  });

  it(`a dependent Form 2555 section 911 exclusion is added on line 2b and changes the credit`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/ptcDependentsForm2555Exclusion`,
      `/form8962Line2b`,
      `/householdIncome`,
      `/householdIncomeAsPercent`,
      `/applicableFigure`,
      `/netPtcAmountWhenNegative`,
    ];
    // PDF p. 9, Worksheet 1-2: line 1 AGI 8,000 + line 2 tax-exempt interest 1,500 + line 3 Form 2555 lines 45 and 50
    // of 12,000 + line 4 nontaxable social security 900 = 22,400. Filer line 2a is 31,300. Line 3 is 53,700.
    // Tax family size 2. Poverty line 15,650 + 5,500 = 21,150. 53,700 x 100 / 21,150 = 253.90, and line 5 drops the
    // fraction (PDF p. 10). Line 7: 8.44% + 3 x 1.52% / 50 = 8.5312%, half up to 0.0853.
    // 8a: round(53,700 x 0.0853 = 4,580.61) = 4,581. 8b: round(4,581 / 12 = 381.75) = 382.
    // 11d: 6,000 - 4,581 = 1,419. Line 24 is 1,419. APTC 4,500. Line 27 is 3,081.
    const g = fg(ptcReturn(31300, 5000, 6000, 4500, dependentsMagi(8000, 1500, 900, true, true, false, 12000)));
    expect(val(g, `/ptcAsksDependentsForm2555Amount`)).toBe(`true`);
    expect(val(g, `/ptcDependentsForm2555Exclusion`)).toBe(`12000.00`);
    expect(val(g, `/form8962Line2b`)).toBe(`22400.00`);
    expect(val(g, `/ptcMagi`)).toBe(`31300.00`);
    expect(val(g, `/householdIncome`)).toBe(`53700.00`);
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`21150.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`253`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0853`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`4581.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`382.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`1419.00`);
    expect(val(g, `/annualPtcAllowed`)).toBe(`1419.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`1419.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`3081.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`3081.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
    expect(knockedOut(g)).toBe(false);
    // The same worksheet with the exclusion left off is the zero-exclusion case: line 2b 10,400 and line 5 197.
    const none = fg(ptcReturn(31300, 5000, 6000, 4500, dependentsMagi(8000, 1500, 900)));
    expect(val(none, `/form8962Line2b`)).toBe(`10400.00`);
    expect(val(none, `/householdIncomeAsPercent`)).toBe(`197`);
    // A yes with a zero exclusion adds nothing. A stored amount is not used after the answer changes to no.
    const zero = fg(ptcReturn(31300, 5000, 6000, 4500, dependentsMagi(8000, 1500, 900, true, true, false, 0)));
    expect(val(zero, `/ptcDependentsForm2555Exclusion`)).toBe(`0.00`);
    expect(val(zero, `/form8962Line2b`)).toBe(`10400.00`);
    const ignored = fg(ptcReturn(31300, 5000, 6000, 4500, dependentsMagi(8000, 1500, 900, true, false, false, 12000)));
    expect(val(ignored, `/ptcDependentsForm2555Exclusion`)).toBe(`0.00`);
    expect(val(ignored, `/form8962Line2b`)).toBe(`10400.00`);
  });

  it(`line 2b stays incomplete until the Form 2555 amount is entered, and that is not a knockout`, ({ task }) => {
    task.meta.testedFactPaths = [`/ptcDependentsForm2555Exclusion`, `/form8962Line2b`, `/householdIncome`];
    const g = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(8000, 1500, 900, true, true, false)));
    expect(val(g, `/ptcAsksDependentsForm2555Amount`)).toBe(`true`);
    expect(raw(g, `/ptcDependentsForm2555Exclusion`).complete).toBe(false);
    expect(raw(g, `/form8962Line2b`).complete).toBe(false);
    expect(raw(g, `/householdIncome`).complete).toBe(false);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`false`);
    expect(knockedOut(g)).toBe(false);
  });

  it(`two dependents combine one Form 2555 exclusion with the other's interest and social security`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8962Line2b`,
      `/householdIncome`,
      `/householdIncomeAsPercent`,
      `/applicableFigure`,
      `/netPtcAmountWhenNegative`,
    ];
    // Two dependents in the tax family. One has Form 2555 lines 45 and 50 of 12,000 and no interest or social
    // security. The other has no Form 2555, tax-exempt interest of 400, and nontaxable social security of 600.
    // Combined worksheet: AGI 8,000 + interest 400 + line 3 12,000 + social security 600 = 21,000.
    // Filer line 2a is 20,000. Household income is 41,000. Tax family size 3. Poverty line 15,650 + 5,500 + 5,500
    // = 26,650. 41,000 x 100 / 26,650 = 153.84, and line 5 drops the fraction. Line 7: 4.19% + 3 x 2.41% / 50 =
    // 4.3346%, half up to 0.0433. 8a: round(41,000 x 0.0433 = 1,775.30) = 1,775. 8b: round(1,775 / 12) = 148.
    // 11d: 6,000 - 1,775 = 4,225. Line 24 is 4,225. APTC 4,500. Line 27 is 275.
    const two = {
      ...dependentsMagi(8000, 400, 600, true, true, false, 12000),
      '/familyAndHousehold': createCollectionWrapper([dependentId, dependentId2]),
      ...makeChildData(dependentId2),
      [`/familyAndHousehold/#${dependentId2}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `4445` }),
      [`/familyAndHousehold/#${dependentId2}/firstName`]: createStringWrapper(`Second`),
    };
    const g = fg(ptcReturn(20000, 5000, 6000, 4500, two));
    expect(val(g, `/claimedDependentsCount`)).toBe(`2`);
    expect(val(g, `/taxFamilySize`)).toBe(`3`);
    expect(val(g, `/ptcDependentsForm2555Exclusion`)).toBe(`12000.00`);
    expect(val(g, `/form8962Line2b`)).toBe(`21000.00`);
    expect(val(g, `/ptcMagi`)).toBe(`20000.00`);
    expect(val(g, `/householdIncome`)).toBe(`41000.00`);
    expect(val(g, `/federalPovertyLevelThreshold`)).toBe(`26650.00`);
    expect(val(g, `/householdIncomeAsPercent`)).toBe(`153`);
    expect(val(g, `/formattedApplicableFigure`)).toBe(`0.0433`);
    expect(val(g, `/ptcAnnualContributionAmount`)).toBe(`1775.00`);
    expect(val(g, `/ptcMontlyContributionAmount`)).toBe(`148.00`);
    expect(val(g, `/annualMaxPremiumAssitance`)).toBe(`4225.00`);
    expect(val(g, `/totalPtcAmountAllowed`)).toBe(`4225.00`);
    expect(val(g, `/netPtcAmountWhenNegative`)).toBe(`275.00`);
    expect(val(g, `/schedule2Line1z`)).toBe(`275.00`);
    expectNoPtcKnockout(g);
    expect(val(g, `/ptcSectionIsComplete`)).toBe(`true`);
  });

  it(`filing Form 8814 stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPtcForm8814`];
    // PDF p. 9, Line 2b, Form 8814: if line 4 is more than $1,350, Worksheet 1-2, line 1, includes Form 8814, line
    // 1b, the lesser of line 4 or line 5, and the child's nontaxable social security. Those amounts are not computed.
    // The child is not required to file. Line 3 is not line 2a while Form 8814 is filed.
    const g = fg(ptcReturn(31300, 5000, 6000, 0, dependentsMagi(0, 0, 0, false, false, true)));
    expect(val(g, `/dependentsRequiredToFile`)).toBe(`false`);
    expect(val(g, `/flowKnockoutPtcForm8814`)).toBe(`true`);
    expect(val(g, `/flowIsKnockedOut`)).toBe(`true`);
    expect(raw(g, `/form8962Line2b`).complete).toBe(false);
    expect(raw(g, `/householdIncome`).complete).toBe(false);
  });
});
