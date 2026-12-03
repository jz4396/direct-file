// #117: Schedule C net earnings in EITC and CDCC earned income. Hand-computed figures cite:
// - 26 U.S.C. 32(c)(2)(A)(ii), https://www.law.cornell.edu/uscode/text/26/32#c_2_A
// - Instructions for Form 1040 (2025), PDF p. 47, EIC Worksheet B, Part 1 lines 1a-1e and Part 4 line 4b
// - 2026 draft Instructions for Form 2441, PDF p. 5, lines 4 and 5, item 2 ("Schedule SE (Form 1040), line 3, minus any
//   deduction you claim on Schedule 1 (Form 1040), line 15")
// - Rev. Proc. 2025-32 sec. 4.06, p. 15: 2026 earned income amount $13,020 for one qualifying child, credit
//   percentage 34% (maximum credit 0.34 x 13,020 = 4,426.80, rounded $4,427)
// - Schedule SE: 92.35% of net profit, 12.4% and 2.9%, half deductible under 26 U.S.C. 164(f)
// #84: a Schedule C loss reduces childless EITC earned income and Schedule 8812 line 18a, and no longer stops
// either return. Rev. Proc. 2025-32: CTC $2,200, ACTC $1,700, refundability threshold $2,500, 15%. No qualifying
// child: earned income amount $8,680, 7.65%, maximum $664; phaseout starts at $10,860 single / $18,140 MFJ and is
// complete at $19,540 / $26,820. Worksheet B line 4b uses the $50-row midpoint. 2026 draft Instructions for
// Schedule 8812, PDF p. 9: if the Earned Income Worksheet line 3 is zero or less, line 18a is -0-. A loss on
// either filer's own Schedule C reduces that filer's Form 2441 line 4 or line 5. The floor is on the filer's
// total, so wages and that filer's signed Schedule C net (minus that filer's Schedule SE line 13) are added
// and then floored at $0. Elected nontaxable combat pay is inside that floor, in Part II and in Part III.
// Part II also includes that filer's taxable dependent care benefits before the floor. Part III lines 18 and
// 19 do not include Form 2441 line 12 benefits. A loss on one filer does not reduce the other filer's line.
// The return still stops when that loss comes with a Form 2441 line 13 prior-year dependent care benefits
// carryover. W-2 box 10 benefits and elected combat pay do not stop. A joint return with a profit on each
// filer's Schedule C does not stop. Form 2441 line 10 is
// the Credit Limit Worksheet amount, Form 1040 line 18, which is the tax on line 15 after the Form 8995
// qualified business income deduction. A Schedule C loss makes Form 8995 line 2 negative, so the deduction is
// $0. Test SSNs are group 00.
import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createStringWrapper,
  createTinWrapper,
} from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeCareProviderData,
  makeChildData,
  makeMultipleW2s,
  makeW2Data,
  mfjFilerData,
  primaryFilerId,
  spouseId,
} from '../testData.js';
import { profile5AmtAnd8959 } from '../scenarioTests/goldenProfiles.js';

const KO = `/flowKnockoutScheduleCEarnedIncomeCredits`;
const businessId = `e1170000-0000-4000-8000-000000000001`;
const business2Id = `e1170000-0000-4000-8000-000000000006`;
const childId = `e1170000-0000-4000-8000-000000000002`;
const child2Id = `e1170000-0000-4000-8000-000000000007`;
const providerId = `e1170000-0000-4000-8000-000000000003`;
const interestId = `e1170000-0000-4000-8000-000000000004`;

/** $40,000 of 1099-INT interest: unearned income, so the return has income tax for the CDCC to offset. */
const interest40k = {
  '/interestReports': createCollectionWrapper([interestId]),
  [`/interestReports/#${interestId}/payer`]: createStringWrapper(`Example Savings Bank`),
  [`/interestReports/#${interestId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${interestId}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${interestId}/writable1099Amount`]: createDollarWrapper(`40000`),
  [`/interestReports/#${interestId}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${interestId}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
};

const noW2 = {
  ...Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s/`))
  ),
  '/formW2s': createCollectionWrapper([]),
};

const single = {
  ...noW2,
  ...baseFilerData,
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1990-01-01`),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
};

const withChild = {
  '/familyAndHousehold': createCollectionWrapper([childId]),
  ...makeChildData(childId, `2016-01-01`),
};

/** Born 2018-01-01: age 8 on December 31, 2026, under 17, so a CTC qualifying child. */
const childAge8 = {
  '/familyAndHousehold': createCollectionWrapper([childId]),
  ...makeChildData(childId, `2018-01-01`),
};

const hoh = {
  ...single,
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/scheduleAWantsToItemize': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
};

const interest = (amount: number) => ({
  '/interestReports': createCollectionWrapper([interestId]),
  [`/interestReports/#${interestId}/payer`]: createStringWrapper(`Example Savings Bank`),
  [`/interestReports/#${interestId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${interestId}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${interestId}/writable1099Amount`]: createDollarWrapper(`${amount}`),
  [`/interestReports/#${interestId}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${interestId}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
});

const careFor = (amount: number) => ({
  '/familyAndHousehold': createCollectionWrapper([childId]),
  ...makeChildData(childId, `2018-01-01`),
  [`/familyAndHousehold/#${childId}/ownSupport`]: createBooleanWrapper(false),
  '/flowKnockoutHouseholdEmployee': createBooleanWrapper(false),
  '/hasCdccCarryoverAmountFromPriorTaxYear': createBooleanWrapper(false),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/cdccHasDependentCareExpenses`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/cdccHadExpensesPaidToQualifyingProvider`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/writableCdccQualifyingExpenseAmount`]: createDollarWrapper(`${amount}`),
  '/writableHasCdccForfeitedCredits': createBooleanWrapper(false),
  '/cdccHasCreditForPriorYearExpenses': createBooleanWrapper(false),
  ...makeCareProviderData(providerId),
  [`/cdccCareProviders/#${providerId}/writableAmountPaidForCare`]: createDollarWrapper(`${amount}`),
  '/cdccCareProviders': createCollectionWrapper([providerId]),
  '/cdccCareProvidersIsDone': createBooleanWrapper(true),
});

/** Two qualifying children, ages 8 and 10, with care expenses that add up to the amount paid. */
const careForTwo = (first: number, second: number) => ({
  '/familyAndHousehold': createCollectionWrapper([childId, child2Id]),
  ...makeChildData(childId, `2018-01-01`),
  ...makeChildData(child2Id, `2016-01-01`),
  [`/familyAndHousehold/#${child2Id}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `4445` }),
  [`/familyAndHousehold/#${child2Id}/firstName`]: createStringWrapper(`Second`),
  '/flowKnockoutHouseholdEmployee': createBooleanWrapper(false),
  '/hasCdccCarryoverAmountFromPriorTaxYear': createBooleanWrapper(false),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/cdccHasDependentCareExpenses`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/cdccHadExpensesPaidToQualifyingProvider`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${childId}/writableCdccQualifyingExpenseAmount`]: createDollarWrapper(`${first}`),
  [`/familyAndHousehold/#${child2Id}/cdccHasDependentCareExpenses`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${child2Id}/cdccHadExpensesPaidToQualifyingProvider`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${child2Id}/writableCdccQualifyingExpenseAmount`]: createDollarWrapper(`${second}`),
  '/writableHasCdccForfeitedCredits': createBooleanWrapper(false),
  '/cdccHasCreditForPriorYearExpenses': createBooleanWrapper(false),
  ...makeCareProviderData(providerId),
  [`/cdccCareProviders/#${providerId}/writableAmountPaidForCare`]: createDollarWrapper(`${first + second}`),
  '/cdccCareProviders': createCollectionWrapper([providerId]),
  '/cdccCareProvidersIsDone': createBooleanWrapper(true),
});

const jointReturn = {
  ...single,
  ...mfjFilerData,
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
  '/hasMfjSpouseEarnedIncome': createBooleanWrapper(true),
};

const scheduleCOwned = (id: string, gross: number, expenses: number, owner: string) => ({
  [`/scheduleCBusinesses/#${id}/filer`]: createCollectionItemWrapper(owner),
  [`/scheduleCBusinesses/#${id}/businessName`]: createStringWrapper(`Sample Services`),
  [`/scheduleCBusinesses/#${id}/writableGrossReceipts`]: createDollarWrapper(`${gross}`),
  [`/scheduleCBusinesses/#${id}/writableTotalExpenses`]: createDollarWrapper(`${expenses}`),
  [`/scheduleCBusinesses/#${id}/materiallyParticipates`]: createBooleanWrapper(true),
});

/** One primary-owned business and one spouse-owned business. */
const twoScheduleC = (primaryGross: number, primaryExpenses: number, spouseGross: number, spouseExpenses: number) => ({
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([businessId, business2Id]),
  ...scheduleCOwned(businessId, primaryGross, primaryExpenses, primaryFilerId),
  ...scheduleCOwned(business2Id, spouseGross, spouseExpenses, spouseId),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
});

const w2Id = `e1170000-0000-4000-8000-000000000011`;
const spouseW2Id = `e1170000-0000-4000-8000-000000000012`;

/** Born 1996-01-01: age 30 on December 31, 2026. SSN group 00. */
const age30 = (serial: string) => ({
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1996-01-01`),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial }),
});

const scheduleC = (gross: number, expenses: number, owner = primaryFilerId) => ({
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([businessId]),
  [`/scheduleCBusinesses/#${businessId}/filer`]: createCollectionItemWrapper(owner),
  [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Sample Services`),
  [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`${gross}`),
  [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`${expenses}`),
  [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
});

const graph = (data: Record<string, unknown>) => {
  const { factGraph } = setupFactGraph(data as Parameters<typeof setupFactGraph>[0]);
  const get = (p: string) => factGraph.get(p as ConcretePath);
  return { factGraph, get, str: (p: string) => get(p).get.toString() };
};

describe(`Schedule C earned income for the EITC and CDCC (#117)`, () => {
  it(`ordinary return with no Schedule C: the knockout is complete and false`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    const { get } = graph(profile5AmtAnd8959);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`"No" to self-employment income: the knockout is complete and false`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    const { get } = graph({ ...single, ...withChild, '/hadSelfEmploymentIncome': createBooleanWrapper(false) });
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`single, one child, $15,000 Schedule C profit: earned income $13,940 and the maximum $4,427 EITC`, ({ task }) => {
    task.meta.testedFactPaths = [`/eitcEarnedIncomeWithoutCombatPay`, `/earnedIncomeCredit`, KO];
    const { get, str } = graph({ ...single, ...withChild, ...scheduleC(15000, 0) });
    // Schedule SE: round(15,000 x 0.9235) = 13,853; round(13,853 x 0.124) = 1,718; round(13,853 x 0.029) = 402
    expect(str(`/selfEmploymentTax`)).toBe(`2120.00`);
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`1060.00`);
    // Worksheet B line 1e: 15,000 - 1,060 = 13,940
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`13940.00`);
    expect(get(`/eitcQualified`).get).toBe(true);
    // 13,940 is over the $13,020 earned income amount and AGI 13,940 is under the $23,890 phaseout threshold
    expect(str(`/earnedIncomeCredit`)).toBe(`4427.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`$20,000 Schedule C profit with $3,000 notary: earned income is $15,799 and the EITC uses it`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleCNetProfitForEarnedIncome`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/earnedIncomeCredit`,
      `/earnedIncomeWithAllCombatPay`,
      `/primaryFilerEarnedIncomeForCdccBase`,
    ];
    // Line 31 stays $20,000. Notary net profit of $3,000 is subtracted on Schedule SE line 3, so line 3 is
    // $17,000. 26 U.S.C. 1402(c)(1); 2026 draft Instructions for Schedule SE, PDF p. 5, Line 2 item 2.
    // round(17,000 × 0.9235) = 15,700. round(15,700 × 0.124) = 1,947. round(15,700 × 0.029) = 455.
    // Self-employment tax is 2,402. Line 13 is round(2,402 × 0.50) = 1,201.
    // EIC Worksheet B (2025 Form 1040 instructions, PDF p. 47) Part 1 line 1a is Schedule SE line 3 and line
    // 1e is line 3 minus line 13: 17,000 − 1,201 = 15,799. 26 U.S.C. 32(c)(2)(A)(ii) uses net earnings under
    // 1402(a), which excludes notary fees, including Worksheet B Part 2 line 2 when net earnings are under $400.
    // Each filer's amount is floored at $0 and the two are added. The secondary filer has none.
    const notary = graph({
      ...single,
      ...withChild,
      ...scheduleC(20000, 0),
      [`/scheduleCBusinesses/#${businessId}/notaryNetProfit`]: createDollarWrapper(`3000.00`),
    });
    expect(notary.str(`/scheduleCNetProfitOrLoss`)).toBe(`20000.00`);
    expect(notary.str(`/primaryFilerSeLine3`)).toBe(`17000.00`);
    expect(notary.str(`/deductibleSelfEmploymentTax`)).toBe(`1201.00`);
    expect(notary.str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`15799.00`);
    expect(notary.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`15799.00`);
    expect(notary.str(`/earnedIncomeWithAllCombatPay`)).toBe(`15799.00`);
    expect(notary.str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`15799.00`);
    // $15,799 is above the $13,020 earned-income amount for one child, and AGI $18,799 (20,000 − 1,201) is
    // under the $23,890 phaseout start, so the credit on that earned income is the maximum. Rev. Proc.
    // 2025-32 §4.06: 34% of $13,020 is $4,427.
    expect(notary.str(`/agi`)).toBe(`18799.00`);
    expect(notary.str(`/earnedIncomeCredit`)).toBe(`4427.00`);
    expect(notary.get(KO).get).toBe(false);

    // No notary: line 3 stays $20,000. round(20,000 × 0.9235) = 18,470. round(18,470 × 0.124) = 2,290.
    // round(18,470 × 0.029) = 536. Self-employment tax is 2,826. Line 13 is 1,413. Earned income is
    // 20,000 − 1,413 = 18,587. An explicit $0 matches leaving the amount unanswered.
    const unset = graph({ ...single, ...withChild, ...scheduleC(20000, 0) });
    const zero = graph({
      ...single,
      ...withChild,
      ...scheduleC(20000, 0),
      [`/scheduleCBusinesses/#${businessId}/notaryNetProfit`]: createDollarWrapper(`0.00`),
    });
    for (const g of [unset, zero]) {
      expect(g.str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`18587.00`);
      expect(g.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`18587.00`);
      expect(g.str(`/earnedIncomeCredit`)).toBe(`4427.00`);
    }
  });

  it(`net earnings under $400: no SE tax, so earned income is the $300 net profit`, ({ task }) => {
    task.meta.testedFactPaths = [`/eitcEarnedIncomeWithoutCombatPay`, KO];
    const { get, str } = graph({ ...single, ...withChild, ...scheduleC(500, 200) });
    expect(str(`/selfEmploymentTax`)).toBe(`0.00`);
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`300.00`);
    expect(get(KO).get).toBe(false);
  });

  it(`a Schedule C loss with a CTC qualifying child no longer stops`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/ctcQualified`];
    // Child born 2016-01-01 is under 17 at the end of 2026, so /ctcQualified applies. The loss no longer stops the
    // CTC/ACTC. Line 18a is -0- because wages are $0 and the signed Schedule C net is -$500.
    const { get, str } = graph({
      ...single,
      ...age30(`8405`),
      ...withChild,
      '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
      '/receivedImproperClaims': createBooleanWrapper(false),
      ...scheduleC(1000, 1500),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`-500.00`);
    expect(str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`0.00`);
    expect(str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-500.00`);
    expect(get(`/ctcQualified`).get).toBe(true);
    expect(str(`/pdf8812Line18a`)).toBe(`0.00`);
    expect(str(`/additionalCtc`)).toBe(`0.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`HOH, one child age 8, W-2 $12,000 and a $3,000 Schedule C loss: line 18a $9,000 and ACTC $975, no stop`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/pdf8812Line18a`,
      `/pdf8812Line20`,
      `/additionalCtc`,
      `/agi`,
      `/totalTentativeTax`,
      KO,
    ];
    // No SE tax on a loss. AGI is 12,000 − 3,000 = 9,000, under the $24,150 HOH standard deduction, so tax is $0.
    // Line 18a is the signed net: 12,000 − 3,000 = 9,000. Line 19 is 9,000 − 2,500 = 6,500. Line 20 is
    // 15% × 6,500 = 975. One child, tax $0, so the ACTC is that $975. Same as wages of $9,000 and no Schedule C.
    const loss = graph({
      ...hoh,
      ...childAge8,
      ...makeW2Data(12000, w2Id),
      ...scheduleC(1000, 4000),
    });
    const wagesOnly = graph({
      ...hoh,
      ...childAge8,
      ...makeW2Data(9000, w2Id),
      '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    });
    expect(loss.str(`/scheduleCNetProfitOrLoss`)).toBe(`-3000.00`);
    expect(loss.str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`0.00`);
    expect(loss.str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-3000.00`);
    expect(loss.str(`/selfEmploymentTax`)).toBe(`0.00`);
    expect(loss.str(`/agi`)).toBe(`9000.00`);
    expect(loss.str(`/taxableIncome`)).toBe(`0.00`);
    expect(loss.str(`/totalTentativeTax`)).toBe(`0.00`);
    expect(loss.str(`/pdf8812Line18a`)).toBe(`9000.00`);
    expect(loss.str(`/earnedIncomeAboveActcRefundabilityThreshold`)).toBe(`6500.00`);
    expect(loss.str(`/pdf8812Line20`)).toBe(`975.00`);
    expect(loss.str(`/additionalCtc`)).toBe(`975.00`);
    expect(loss.get(KO).complete).toBe(true);
    expect(loss.get(KO).get).toBe(false);
    expect(wagesOnly.str(`/agi`)).toBe(`9000.00`);
    expect(wagesOnly.str(`/pdf8812Line18a`)).toBe(`9000.00`);
    expect(wagesOnly.str(`/pdf8812Line20`)).toBe(`975.00`);
    expect(wagesOnly.str(`/additionalCtc`)).toBe(`975.00`);
    expect(loss.str(`/additionalCtc`)).toBe(wagesOnly.str(`/additionalCtc`));
  });

  it(`HOH, one child, W-2 $2,000 and a $3,000 Schedule C loss: line 18a $0 and ACTC $0, no stop`, ({ task }) => {
    task.meta.testedFactPaths = [`/pdf8812Line18a`, `/additionalCtc`, KO];
    // 2,000 − 3,000 = −1,000. Earned Income Worksheet line 3 is zero or less, so line 18a is -0- and the ACTC is $0.
    const { get, str } = graph({
      ...hoh,
      ...childAge8,
      ...makeW2Data(2000, w2Id),
      ...scheduleC(1000, 4000),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`-3000.00`);
    expect(str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-3000.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`0.00`);
    expect(str(`/pdf8812Line18a`)).toBe(`0.00`);
    expect(str(`/additionalCtc`)).toBe(`0.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`HOH, one child, not taking the EIC: W-2 $20,000, interest $13,000, Schedule C −$8,000 gives ACTC $1,425`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/pdf8812Line18a`,
      `/pdf8812Line20`,
      `/additionalCtc`,
      `/agi`,
      `/taxableIncome`,
      `/totalTentativeTax`,
      `/totalCtc`,
      `/belowEitcInvestmentIncomeLimit`,
      KO,
    ];
    // Investment income $13,000 is over /belowEitcInvestmentIncomeLimit ($12,200), so the EIC is not taken.
    // AGI is 20,000 + 13,000 − 8,000 = 25,000. HOH standard deduction $24,150, so taxable income is $850.
    // Line 18a is 20,000 − 8,000 = 12,000. Line 19 is 9,500. Line 20 is 15% × 9,500 = 1,425.
    const { get, str } = graph({
      ...hoh,
      ...childAge8,
      ...makeW2Data(20000, w2Id),
      ...interest(13000),
      ...scheduleC(1000, 9000),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`-8000.00`);
    expect(str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`0.00`);
    expect(str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-8000.00`);
    expect(get(`/belowEitcInvestmentIncomeLimit`).get).toBe(false);
    expect(get(`/eitcQualified`).get).toBe(false);
    expect(str(`/agi`)).toBe(`25000.00`);
    expect(str(`/taxableIncome`)).toBe(`850.00`);
    expect(str(`/totalTentativeTax`)).toBe(`86.00`);
    expect(str(`/totalCtc`)).toBe(`86.00`);
    expect(str(`/pdf8812Line18a`)).toBe(`12000.00`);
    expect(str(`/earnedIncomeAboveActcRefundabilityThreshold`)).toBe(`9500.00`);
    expect(str(`/pdf8812Line20`)).toBe(`1425.00`);
    expect(str(`/additionalCtc`)).toBe(`1425.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`single, age 30, W-2 $15,000 and a $2,000 Schedule C loss: childless EITC matches wages of $13,000`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/scheduleCNetProfitOrLossForEitc`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/agi`,
      `/earnedIncomeCredit`,
      KO,
    ];
    // No SE tax on a loss, so Worksheet B line 1e is the Schedule SE line 3 loss of -$2,000.
    // Earned income and AGI are 15,000 - 2,000 = 13,000. The $13,000 row midpoint is 13,025.
    // 13,025 - 10,860 = 2,165. 664 - 7.65% x 2,165 = 498.3775, which rounds to $498.
    const loss = graph({
      ...single,
      ...age30(`8401`),
      ...makeW2Data(15000, w2Id),
      ...scheduleC(1000, 3000),
    });
    const wagesOnly = graph({
      ...single,
      ...age30(`8401`),
      ...makeW2Data(13000, w2Id),
      '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    });
    expect(loss.str(`/scheduleCNetProfitOrLoss`)).toBe(`-2000.00`);
    expect(loss.str(`/selfEmploymentTax`)).toBe(`0.00`);
    expect(loss.str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-2000.00`);
    expect(loss.str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`0.00`);
    expect(loss.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`13000.00`);
    expect(loss.str(`/agi`)).toBe(`13000.00`);
    // Schedule 8812 line 18a uses the same signed net: 15,000 − 2,000 = 13,000. The floored Schedule C
    // amount stays $0. The CDCC no longer reads it.
    expect(loss.str(`/earnedIncomeWithAllCombatPay`)).toBe(`13000.00`);
    expect(loss.get(KO).complete).toBe(true);
    expect(loss.get(KO).get).toBe(false);
    expect(loss.get(`/eitcQualified`).get).toBe(true);
    expect(wagesOnly.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`13000.00`);
    expect(wagesOnly.str(`/earnedIncomeCredit`)).toBe(`498.00`);
    expect(loss.str(`/earnedIncomeCredit`)).toBe(wagesOnly.str(`/earnedIncomeCredit`));
    expect(loss.str(`/earnedIncomeCredit`)).toBe(`498.00`);
  });

  it(`single, W-2 $3,000 and a $3,500 Schedule C loss: earned income -$500 and EITC $0, no stop`, ({ task }) => {
    task.meta.testedFactPaths = [`/eitcEarnedIncomeWithoutCombatPay`, `/earnedIncomeCredit`, KO];
    const { get, str } = graph({
      ...single,
      ...age30(`8402`),
      ...makeW2Data(3000, w2Id),
      ...scheduleC(1000, 4500),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`-3500.00`);
    expect(str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-3500.00`);
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`-500.00`);
    expect(str(`/earnedIncomeCredit`)).toBe(`0.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ, primary W-2 $20,000 and a $4,000 spouse Schedule C loss: childless EITC matches wages of $16,000`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/eitcEarnedIncomeWithoutCombatPay`, `/earnedIncomeCredit`, `/agi`, KO];
    // $16,000 is below the $18,140 MFJ phaseout start, so the credit is the $664 maximum.
    const joint = {
      ...single,
      ...mfjFilerData,
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1996-01-01`),
      [`/filers/#${spouseId}/dateOfBirth`]: createDayWrapper(`1994-03-15`),
      [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `8403` }),
      [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `8404` }),
      [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
      [`/filers/#${spouseId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
    };
    const loss = graph({
      ...joint,
      ...makeW2Data(20000, w2Id),
      ...scheduleC(1000, 5000, spouseId),
    });
    const wagesOnly = graph({
      ...joint,
      ...makeW2Data(16000, w2Id),
      '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    });
    expect(loss.str(`/scheduleCNetProfitOrLoss`)).toBe(`-4000.00`);
    expect(loss.str(`/scheduleCSecondaryFilerNetProfitOrLoss`)).toBe(`-4000.00`);
    expect(loss.str(`/scheduleCNetProfitOrLossForEitc`)).toBe(`-4000.00`);
    expect(loss.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`16000.00`);
    expect(loss.str(`/agi`)).toBe(`16000.00`);
    expect(loss.get(KO).complete).toBe(true);
    expect(loss.get(KO).get).toBe(false);
    expect(wagesOnly.str(`/earnedIncomeCredit`)).toBe(`664.00`);
    expect(loss.str(`/earnedIncomeCredit`)).toBe(wagesOnly.str(`/earnedIncomeCredit`));
    expect(loss.str(`/earnedIncomeCredit`)).toBe(`664.00`);
  });

  it(`a Schedule C loss with Form 2441 CDCC expenses reduces line 4 and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerEarnedIncomeForCdccBase`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/agi`,
      `/cdccCareExpensesDecimalAmount`,
      `/cdccTentativeExpenseAmount`,
      `/taxableIncome`,
      `/totalTentativeTax`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // W-2 $4,000 plus Schedule C −$2,000. No SE tax on a loss, so line 4 is max(0, 4,000 − 2,000) = $2,000.
    // Line 6 is the smaller of the $3,000 expense cap and line 4. AGI is 40,000 + 4,000 − 2,000 = $42,000.
    // Line 8 is 0.36. Line 9a is 2,000 × 0.36 = $720. Taxable income is 42,000 − 16,100 = $25,900. The
    // $25,900 row midpoint is $25,925. Tax is 1,240 + 12% of 13,525 = $2,863. Line 11 is $720. The old
    // floored Schedule C term would leave line 4 at $4,000, line 6 at $3,000, and the credit at $1,080.
    const { get, str } = graph({
      ...single,
      ...age30(`8406`),
      ...interest40k,
      ...careFor(3000),
      ...makeW2Data(4000, w2Id),
      ...scheduleC(1000, 3000),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`-2000.00`);
    expect(str(`/scheduleCNetProfitForEarnedIncome`)).toBe(`0.00`);
    expect(str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`2000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`2000.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`2000.00`);
    expect(str(`/agi`)).toBe(`42000.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.36`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`720.00`);
    expect(str(`/qualifiedBusinessIncomeDeduction`)).toBe(`0.00`);
    expect(str(`/taxableIncome`)).toBe(`25900.00`);
    expect(str(`/totalTentativeTax`)).toBe(`2863.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`2863.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`720.00`);
    expect(get(`/cdccQualified`).get).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`a Schedule C loss with AGI above the EITC limit and no CDCC or CTC does not knock out`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    const { get } = graph({ ...profile5AmtAnd8959, ...scheduleC(1000, 1500) });
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`one spouse-owned Schedule C on a joint return does not stop on the spouse-business knockout`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleCSpouseBusiness`];
    const { get } = graph({ ...single, ...mfjFilerData, ...scheduleC(15000, 0, spouseId) });
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).complete).toBe(true);
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
  });

  it(`CDCC, single with $40,000 interest: $2,500 Schedule C profit limits $3,000 of care expenses to $2,323`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerEarnedIncomeForCdccBase`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      KO,
    ];
    const { get, str } = graph({ ...single, ...interest40k, ...careFor(3000), ...scheduleC(2500, 0) });
    // Schedule SE: round(2,500 x 0.9235) = 2,309; round(2,309 x 0.124) = 286; round(2,309 x 0.029) = 67; half of
    // 353 = 176.50, rounded 177. Form 2441 line 4 item 2: 2,500 - 177 = 2,323
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`177.00`);
    expect(str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`2323.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`2323.00`);
    // Line 6: smallest of line 3 ($3,000) and line 4 ($2,323)
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`2323.00`);
    expect(get(`/cdccQualified`).get).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ CDCC: primary Schedule C $20,000 and spouse W-2 $30,000, line 4 is the primary net`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeReportedLine4a`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccQualifyingExpenses`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/cdccCareExpensesDecimalAmount`,
      `/cdccTentativeExpenseAmount`,
      `/qualifiedBusinessIncomeDeduction`,
      `/taxableIncome`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // Primary Schedule SE. 20,000 x 0.9235 = 18,470. round(18,470 x 0.124) = 2,290.
    // round(18,470 x 0.029) = 536. Line 12 = 2,826. Line 13 = 1,413.
    // Line 4 = 20,000 - 1,413 = 18,587. Line 5 is the spouse's W-2, $30,000.
    // AGI = 30,000 + 20,000 + 40,000 - 1,413 = 88,587. Line 8 is 0.35. Line 9a = 1,050.
    // QBI = 20,000 - 1,413 = 18,587; 20% rounds to 3,717. Line 15 = 88,587 - 32,200 - 3,717 = 52,670.
    // Tax Table midpoint 52,675. 2,480 + 12% of 27,875 = 5,825. That is Form 1040 line 18 and Form 2441 line 10.
    // Line 11 is the smaller of 1,050 and 5,825.
    const { get, str } = graph({
      ...jointReturn,
      ...makeW2Data(30000, `e1170000-0000-4000-8000-000000000005`, spouseId),
      ...interest40k,
      ...careFor(3000),
      ...scheduleC(20000, 0),
    });
    expect(str(`/primaryFilerSeReportedLine4a`)).toBe(`18470.00`);
    expect(str(`/primaryFilerSeSocialSecurityTax`)).toBe(`2290.00`);
    expect(str(`/primaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`18587.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`30000.00`);
    expect(str(`/cdccQualifyingExpenses`)).toBe(`3000.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`3000.00`);
    expect(str(`/agi`)).toBe(`88587.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.35`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`1050.00`);
    expect(str(`/qualifiedBusinessIncomeDeduction`)).toBe(`3717.00`);
    expect(str(`/taxableIncome`)).toBe(`52670.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`5825.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`1050.00`);
    expect(get(`/cdccQualified`).get).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ CDCC: spouse Schedule C is the only spouse earned income, and line 5 limits the credit`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerSeReportedLine4a`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/maybeEligibleForCdccBase`,
      `/qualifiedBusinessIncomeDeduction`,
      `/taxableIncome`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // Spouse Schedule SE. round(2,500 x 0.9235) = 2,309. Line 12 = 353. Line 13 = round(176.50) = 177.
    // Line 4 stays the primary W-2, $40,000. Line 5 = 2,500 - 177 = 2,323. Line 6 is 2,323.
    // AGI = 40,000 + 2,500 - 177 = 42,323. Line 8 is 0.36. Line 9a = round(2,323 x 0.36) = 836.
    // QBI = 2,323 x 20% = 464.60, rounded 465. Line 15 = 42,323 - 32,200 - 465 = 9,658.
    // Midpoint 9,675. Tax is round(967.50) = 968. Line 11 stays 836.
    const { get, str } = graph({
      ...jointReturn,
      ...makeW2Data(40000, w2Id),
      ...careFor(5000),
      ...scheduleC(2500, 0, spouseId),
    });
    expect(str(`/secondaryFilerSeReportedLine4a`)).toBe(`2309.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`353.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`177.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`40000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`2323.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`2323.00`);
    expect(str(`/agi`)).toBe(`42323.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.36`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`836.00`);
    expect(str(`/qualifiedBusinessIncomeDeduction`)).toBe(`465.00`);
    expect(str(`/taxableIncome`)).toBe(`9658.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`968.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`836.00`);
    expect(get(`/maybeEligibleForCdccBase`).get).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ CDCC: primary Schedule C limits line 4, and the credit limit binds for two qualifying persons`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeReportedLine4a`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccQualifyingExpenses`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/cdccTentativeExpenseAmount`,
      `/qualifiedBusinessIncomeDeduction`,
      `/taxableIncome`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // Primary Schedule SE. round(5,200 x 0.9235) = 4,802. Line 10 = 595. Line 11 = 139. Line 12 = 734.
    // Line 13 = 367. Line 4 = 5,200 - 367 = 4,833. Line 5 is the spouse's W-2, $45,000.
    // Two qualifying persons, so line 3 is $6,000 and line 6 is 4,833.
    // AGI = 45,000 + 5,200 - 367 = 49,833. Line 8 is 0.35. Line 9a = round(4,833 x 0.35) = 1,692.
    // QBI = 4,833 x 20% = 966.60, rounded 967. Line 15 = 49,833 - 32,200 - 967 = 16,666.
    // Midpoint 16,675. Tax is round(1,667.50) = 1,668. Line 11 is that limit, not line 9a.
    const { get, str } = graph({
      ...jointReturn,
      ...makeW2Data(45000, w2Id, spouseId),
      ...careForTwo(4000, 4000),
      ...scheduleC(5200, 0),
    });
    expect(str(`/primaryFilerSeReportedLine4a`)).toBe(`4802.00`);
    expect(str(`/primaryFilerSeSocialSecurityTax`)).toBe(`595.00`);
    expect(str(`/primaryFilerSeMedicareTax`)).toBe(`139.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`734.00`);
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`367.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`4833.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`45000.00`);
    expect(str(`/cdccQualifyingExpenses`)).toBe(`6000.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`4833.00`);
    expect(str(`/agi`)).toBe(`49833.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.35`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`1692.00`);
    expect(str(`/qualifiedBusinessIncomeDeduction`)).toBe(`967.00`);
    expect(str(`/taxableIncome`)).toBe(`16666.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`1668.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`1668.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ, a primary Schedule C loss limits line 4 and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/agi`,
      `/cdccCareExpensesDecimalAmount`,
      `/cdccTentativeExpenseAmount`,
      `/taxableIncome`,
      `/totalTentativeTax`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // Primary W-2 $6,000 plus Schedule C −$4,000. Line 4 is max(0, 6,000 − 4,000) = $2,000.
    // Line 5 is the spouse's W-2, $50,000. Line 6 is $2,000. AGI is 6,000 + 50,000 − 4,000 = $52,000.
    // Line 8 floors at 0.35. Line 9a is 2,000 × 0.35 = $700. Taxable income is 52,000 − 32,200 = $19,800.
    // The midpoint is $19,825, still in the 10% bracket, so tax is round(1,982.50) = $1,983. Line 11 is $700.
    // The old floored Schedule C term would leave line 6 at $3,000 and the credit at $1,050.
    const { get, str } = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 6000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      ...careFor(3000),
      ...scheduleC(1000, 5000),
    });
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`2000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`50000.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`2000.00`);
    expect(str(`/agi`)).toBe(`52000.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.35`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`700.00`);
    expect(str(`/taxableIncome`)).toBe(`19800.00`);
    expect(str(`/totalTentativeTax`)).toBe(`1983.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`1983.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`700.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`MFJ, a spouse Schedule C loss limits line 5 for two qualifying persons and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccQualifyingExpenses`,
      `/cdccLowerOfEarnedIncomeAndExpenses`,
      `/agi`,
      `/cdccCareExpensesDecimalAmount`,
      `/cdccTentativeExpenseAmount`,
      `/taxableIncome`,
      `/totalTentativeTax`,
      `/cdccCreditLimit`,
      `/cdccTotalCredit`,
      KO,
    ];
    // Spouse W-2 $8,000 plus Schedule C −$2,500. Line 5 is max(0, 8,000 − 2,500) = $5,500.
    // Line 4 is the primary W-2, $60,000. Two qualifying persons, so line 3 is $6,000 and line 6 is $5,500.
    // AGI is 60,000 + 8,000 − 2,500 = $65,500. Line 8 floors at 0.35. Line 9a is 5,500 × 0.35 = $1,925.
    // Taxable income is 65,500 − 32,200 = $33,300. The midpoint is $33,325. Tax is 2,480 + 12% of 8,525 = $3,503.
    // Line 11 is $1,925. The old floored Schedule C term would leave line 6 at $6,000 and the credit at $2,100.
    const { get, str } = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 60000, w2Id, filerId: primaryFilerId },
        { income: 8000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      ...careForTwo(3000, 3000),
      ...scheduleC(500, 3000, spouseId),
    });
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`60000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`5500.00`);
    expect(str(`/cdccQualifyingExpenses`)).toBe(`6000.00`);
    expect(str(`/cdccLowerOfEarnedIncomeAndExpenses`)).toBe(`5500.00`);
    expect(str(`/agi`)).toBe(`65500.00`);
    expect(str(`/cdccCareExpensesDecimalAmount`)).toBe(`0.35`);
    expect(str(`/cdccTentativeExpenseAmount`)).toBe(`1925.00`);
    expect(str(`/taxableIncome`)).toBe(`33300.00`);
    expect(str(`/totalTentativeTax`)).toBe(`3503.00`);
    expect(str(`/cdccCreditLimit`)).toBe(`3503.00`);
    expect(str(`/cdccTotalCredit`)).toBe(`1925.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`a Schedule C loss that wipes out the filer's earned income leaves no credit and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerEarnedIncomeForCdccBase`,
      `/maybeEligibleForCdccBase`,
      `/cdccQualified`,
      KO,
    ];
    // W-2 $1,000 plus Schedule C −$3,000. The total is floored at $0, so there is no credit.
    const wiped = graph({
      ...single,
      ...interest40k,
      ...careFor(3000),
      ...makeW2Data(1000, w2Id),
      ...scheduleC(0, 3000),
    });
    expect(wiped.str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`0.00`);
    expect(wiped.get(`/maybeEligibleForCdccBase`).get).toBe(false);
    expect(wiped.get(`/cdccQualified`).get).toBe(false);
    expect(wiped.get(KO).complete).toBe(true);
    expect(wiped.get(KO).get).toBe(false);
  });

  it(`a loss that wipes out the spouse's earned income leaves line 5 at $0 and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/cdccQualified`, `/cdccEarnedIncomeLine5`];
    const spouseLoss = graph({
      ...jointReturn,
      ...makeW2Data(40000, w2Id),
      ...careFor(3000),
      ...scheduleC(0, 2000, spouseId),
    });
    // The spouse's only earned income is the loss, so line 5 is $0 and the credit is $0.
    expect(spouseLoss.str(`/scheduleCSecondaryFilerNetProfitOrLoss`)).toBe(`-2000.00`);
    expect(spouseLoss.str(`/cdccEarnedIncomeLine5`)).toBe(`0.00`);
    expect(spouseLoss.get(`/cdccQualified`).get).toBe(false);
    expect(spouseLoss.get(KO).complete).toBe(true);
    expect(spouseLoss.get(KO).get).toBe(false);

    const combinedProfit = graph({
      ...jointReturn,
      ...careFor(3000),
      ...twoScheduleC(10000, 0, 0, 2000),
    });
    expect(combinedProfit.str(`/scheduleCPrimaryFilerNetProfitOrLoss`)).toBe(`10000.00`);
    expect(combinedProfit.str(`/scheduleCSecondaryFilerNetProfitOrLoss`)).toBe(`-2000.00`);
    expect(combinedProfit.str(`/scheduleCNetProfitOrLoss`)).toBe(`8000.00`);
    expect(combinedProfit.str(`/cdccEarnedIncomeLine5`)).toBe(`0.00`);
    expect(combinedProfit.get(`/cdccQualified`).get).toBe(false);
    expect(combinedProfit.get(KO).complete).toBe(true);
    expect(combinedProfit.get(KO).get).toBe(false);
  });

  const elect = (choice: string) => ({
    '/cdccCombatPayElection': createEnumWrapper(choice, `/combatPayOptions`),
    '/cdccCombatPayElectionForBenefits': createEnumWrapper(choice, `/combatPayOptions`),
  });

  it(`a primary Schedule C loss with elected combat pay is applied before the $0 floor and does not stop`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      KO,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccPrimaryEarnedIncomeWithCombatPayForCredits`,
    ];
    // Primary W-2 $2,000, Schedule C −$5,000, combat pay $6,000 elected for the credit.
    // Line 4 is max(0, 2,000 − 5,000 + 6,000) = $3,000. Adding combat pay after the floor would leave $6,000.
    // There are no dependent care benefits, so the exclusion election does not apply and line 18 is
    // max(0, 2,000 − 5,000) = $0. Line 5 is the spouse's $50,000.
    const { get, str } = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`6000.00`),
      ...elect(`usePrimaryCombatPay`),
      ...careFor(3000),
      ...scheduleC(0, 5000),
    });
    expect(str(`/scheduleCPrimaryFilerNetProfitOrLossForEarnedIncome`)).toBe(`-5000.00`);
    expect(str(`/cdccPrimaryEarnedIncomeWithCombatPayForCredits`)).toBe(`3000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`3000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`50000.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`combat pay the filer does not elect is left out, and a loss past wages plus combat pay floors at $0`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      KO,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccEarnedIncomeSecondaryFilerPartIII`,
    ];
    const declined = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`6000.00`),
      ...elect(`noCombatPay`),
      ...careFor(3000),
      ...scheduleC(0, 5000),
    });
    // 2,000 − 5,000, with the $6,000 left out, floors at $0. The spouse's line is unchanged.
    expect(declined.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(declined.str(`/cdccEarnedIncomeLine5`)).toBe(`50000.00`);
    expect(declined.get(KO).complete).toBe(true);
    expect(declined.get(KO).get).toBe(false);

    const floored = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 40000, w2Id, filerId: primaryFilerId },
        { income: 1000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${spouseW2Id}/writableCombatPay`]: createDollarWrapper(`2000.00`),
      ...elect(`useSpouseCombatPay`),
      ...careFor(3000),
      ...scheduleC(0, 8000, spouseId),
    });
    // Spouse: max(0, 1,000 − 8,000 + 2,000) = $0. The primary loss is none, so line 4 stays $40,000.
    expect(floored.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`40000.00`);
    expect(floored.str(`/cdccEarnedIncomeLine5`)).toBe(`0.00`);
    expect(floored.str(`/cdccEarnedIncomeSecondaryFilerPartIII`)).toBe(`0.00`);
    expect(floored.get(KO).complete).toBe(true);
    expect(floored.get(KO).get).toBe(false);
  });

  const partIII = {
    '/writableHasCdccForfeitedCredits': createBooleanWrapper(false),
    '/writableCdccTotalQualifiedDependentCareExpenses': createDollarWrapper(`4000`),
    '/writablePrimaryFilerDependentCarePlanMaximum': createDollarWrapper(`7500`),
  };

  it(`a Schedule C loss with W-2 box 10 benefits fills Part III lines 18 and 19 and does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccEarnedIncomeLine19`,
      `/cdccExcludedBenefitsAmount`,
      `/cdccTaxableBenefits`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/form2441Line18Income`,
      `/form2441Line19Income`,
    ];
    // Single. W-2 $20,000, Schedule C −$5,000, box 10 $1,000, qualified expenses $4,000, plan max $7,500.
    // Line 18 = max(0, 20,000 − 5,000) = $15,000. Line 12 benefits are not in that line.
    // Line 20 is $1,000, so the $1,000 is excluded and line 26 is $0. Line 4 is $15,000.
    const { get, str } = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(20000, w2Id),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`1000.00`),
      ...careFor(3000),
      ...partIII,
      ...scheduleC(0, 5000),
    });
    expect(str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`15000.00`);
    expect(str(`/form2441Line18Income`)).toBe(`15000.00`);
    expect(str(`/form2441Line19Income`)).toBe(`15000.00`);
    expect(str(`/cdccExcludedBenefitsAmount`)).toBe(`1000.00`);
    expect(str(`/cdccTaxableBenefits`)).toBe(`0.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`15000.00`);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);

    // Same shape, with $6,000 of combat pay elected for the exclusion. Line 18 is
    // max(0, 2,000 − 5,000 + 6,000) = $3,000, not $0 and not the $6,000 from adding combat pay after the floor.
    // A loss past wages plus that combat pay floors line 18 at $0 rather than leaving the combat pay.
    const withCombat = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(2000, w2Id),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`6000.00`),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`1000.00`),
      ...elect(`usePrimaryCombatPay`),
      ...careFor(3000),
      ...partIII,
      ...scheduleC(0, 5000),
    });
    expect(withCombat.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`3000.00`);
    expect(withCombat.str(`/form2441Line18Income`)).toBe(`3000.00`);
    expect(withCombat.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`3000.00`);
    expect(withCombat.get(KO).complete).toBe(true);
    expect(withCombat.get(KO).get).toBe(false);

    const combatFloored = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`2000.00`),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`500.00`),
      ...elect(`usePrimaryCombatPay`),
      ...careFor(3000),
      ...partIII,
      ...scheduleC(0, 8000),
    });
    expect(combatFloored.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(combatFloored.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(combatFloored.get(KO).get).toBe(false);
  });

  it(`a loss that exceeds wages reduces taxable dependent care benefits before the line 4 floor`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccTaxableBenefits`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccPrimaryFilerTaxableBenefits`,
    ];
    // W-2 $1,000, Schedule C −$4,000, box 10 $2,000. Line 18 floors at $0, so none of the $2,000 is excluded.
    // Line 4 is max(0, 1,000 − 4,000 + 2,000) = $0, not the $2,000 that adding benefits after the floor would give.
    const wiped = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`2000.00`),
      ...careFor(3000),
      ...partIII,
      '/writableCdccTotalQualifiedDependentCareExpenses': createDollarWrapper(`2000`),
      ...scheduleC(0, 4000),
    });
    expect(wiped.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(wiped.str(`/cdccTaxableBenefits`)).toBe(`2000.00`);
    expect(wiped.str(`/cdccPrimaryFilerTaxableBenefits`)).toBe(`2000.00`);
    expect(wiped.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(wiped.get(`/maybeEligibleForCdccBase`).get).toBe(false);
    expect(wiped.get(KO).complete).toBe(true);
    expect(wiped.get(KO).get).toBe(false);
  });

  it(`taxable benefits that exceed a Schedule C loss qualify the filer and count before the line 4 floor`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/maybeEligibleForCdccBase`,
      `/cdccQualified`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccTaxableBenefits`,
      `/cdccTotalCredit`,
      `/flowShowCdccQualifyingPersonsLoop`,
    ];
    // W-2 $1,000, Schedule C −$2,000, box 10 $5,000. The floored base is $0, but line 18 is $0 so the
    // $5,000 is taxable. Line 4 is max(0, 1,000 − 2,000 + 5,000) = $4,000, so the credit is allowed.
    const qualified = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`5000.00`),
      ...careFor(3000),
      ...partIII,
      ...scheduleC(0, 2000),
    });
    expect(qualified.str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`0.00`);
    expect(qualified.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(qualified.str(`/cdccTaxableBenefits`)).toBe(`5000.00`);
    expect(qualified.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`4000.00`);
    expect(qualified.get(`/maybeEligibleForCdccBase`).get).toBe(true);
    expect(qualified.get(`/flowShowCdccQualifyingPersonsLoop`).get).toBe(true);
    expect(qualified.get(`/cdccQualified`).get).toBe(true);
    expect(qualified.str(`/cdccTotalCredit`)).not.toBe(`0.00`);
    expect(qualified.get(KO).get).toBe(false);

    // The same loss with only $500 of taxable benefits is still below $0 before the floor
    // (1,000 − 2,000 + 500). Adding the $500 after the floor would show the persons loop.
    const stillShort = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`3000.00`),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`500.00`),
      ...elect(`noCombatPay`),
      ...careFor(3000),
      ...partIII,
      ...scheduleC(0, 2000),
    });
    expect(stillShort.get(`/maybeEligibleForCdccBase`).get).toBe(true);
    expect(stillShort.get(`/flowShowCdccQualifyingPersonsLoop`).get).toBe(false);
    expect(stillShort.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(stillShort.get(`/cdccQualified`).get).toBe(false);
  });

  it(`an MFJ split of taxable benefits uses the signed pre-floor earned income`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccPrimaryEarnedIncomeBeforeFloorForCredits`,
      `/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoPrimaryEarnedIncome`,
      `/cdccPrimaryFilerTaxableBenefits`,
      `/cdccSecondaryFilerTaxableBenefits`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/flowKnockoutBenefitsDistribution`,
    ];
    // Primary signed income is 2,000 − 5,000 = −3,000, with $8,000 in box 10.
    // Spouse wages are $6,000 with $2,000 in box 10. Line 18 is $0, so none of the $10,000 is excluded.
    // Comparing the floored $0 would not give the primary the full $8,000 and would stop the split.
    // The signed gap does: line 4 is max(0, −3,000 + 8,000) = $5,000 and line 5 is $8,000.
    const { get, str } = graph({
      ...jointReturn,
      ...interest40k,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 6000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`8000.00`),
      [`/formW2s/#${spouseW2Id}/writableDependentCareBenefits`]: createDollarWrapper(`2000.00`),
      ...careFor(3000),
      ...partIII,
      '/writableSecondaryFilerDependentCarePlanMaximum': createDollarWrapper(`7500`),
      ...scheduleC(0, 5000),
    });
    expect(str(`/cdccPrimaryEarnedIncomeBeforeFloorForCredits`)).toBe(`-3000.00`);
    expect(str(`/cdccTaxableBenefits`)).toBe(`10000.00`);
    expect(get(`/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoPrimaryEarnedIncome`).get).toBe(true);
    expect(get(`/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoSecondaryEarnedIncome`).get).toBe(false);
    expect(str(`/cdccPrimaryFilerTaxableBenefits`)).toBe(`8000.00`);
    expect(str(`/cdccSecondaryFilerTaxableBenefits`)).toBe(`2000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`5000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`8000.00`);
    expect(get(`/flowKnockoutBenefitsDistribution`).get).toBe(false);
    expect(get(`/cdccQualified`).get).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`a spouse Schedule C loss with box 10 benefits on the other filer does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccEarnedIncomeSecondaryFilerPartIII`,
    ];
    // Spouse W-2 $8,000 plus Schedule C −$2,500. Primary W-2 $60,000 with $1,000 in box 10.
    // Line 5 and line 19 are max(0, 8,000 − 2,500) = $5,500. The primary line is not reduced by that loss.
    const { get, str } = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 60000, w2Id, filerId: primaryFilerId },
        { income: 8000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`1000.00`),
      ...careForTwo(3000, 3000),
      ...partIII,
      ...scheduleC(500, 3000, spouseId),
    });
    expect(str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`60000.00`);
    expect(str(`/cdccEarnedIncomeSecondaryFilerPartIII`)).toBe(`5500.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`5500.00`);
    expect(get(`/cdccTaxableBenefits`).complete).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(false);
  });

  it(`a Schedule C loss with a Form 2441 line 13 carryover still stops`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/hasReportedCarryOverAmountFromPriorTaxYear`];
    const { get } = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 6000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      ...careFor(3000),
      '/hasCdccCarryoverAmountFromPriorTaxYear': createBooleanWrapper(true),
      '/writableCdccCarryoverAmountFromPriorTaxYear': createDollarWrapper(`500.00`),
      ...scheduleC(1000, 5000),
    });
    expect(get(`/hasReportedCarryOverAmountFromPriorTaxYear`).get).toBe(true);
    expect(get(KO).complete).toBe(true);
    expect(get(KO).get).toBe(true);

    const noLoss = graph({
      ...jointReturn,
      ...makeW2Data(40000, w2Id),
      ...careFor(3000),
      '/hasCdccCarryoverAmountFromPriorTaxYear': createBooleanWrapper(true),
      '/writableCdccCarryoverAmountFromPriorTaxYear': createDollarWrapper(`500.00`),
      ...scheduleC(5000, 0),
    });
    expect(noLoss.get(KO).complete).toBe(true);
    expect(noLoss.get(KO).get).toBe(false);
  });

  it(`an election of the nonfarm optional method that applies still stops the CDCC on a joint return`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleSENonfarmOptionalMethodCredits`,
      `/primaryFilerNonfarmOptionalMethodApplies`,
    ];
    // Gross $9,000 and expenses $3,500. Line 31 is $5,500, under $8,186 and under 72.189% of line 7.
    // Two-thirds of $9,000 is $6,000, which is line 4b. 2026 draft Schedule SE, lines 16, 17, and 4b.
    const { get } = graph({
      ...jointReturn,
      ...careFor(3000),
      ...scheduleC(9000, 3500),
      '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
      '/hadChurchEmployeeIncome': createBooleanWrapper(false),
      '/usesSeOptionalMethod': createBooleanWrapper(true),
      '/hasMinisterOrSeExemption': createBooleanWrapper(false),
      '/hasNotarySeExclusion': createBooleanWrapper(false),
      '/hadForm8919Wages': createBooleanWrapper(false),
      '/hadAtLeast400NetEarningsInTwoOfPriorThreeYears': createBooleanWrapper(true),
      '/nonfarmOptionalMethodUsedFewerThanFivePriorYears': createBooleanWrapper(true),
    });
    expect(get(`/primaryFilerNonfarmOptionalMethodApplies`).get).toBe(true);
    expect(get(`/flowKnockoutScheduleSENonfarmOptionalMethodCredits`).complete).toBe(true);
    expect(get(`/flowKnockoutScheduleSENonfarmOptionalMethodCredits`).get).toBe(true);
  });
});
