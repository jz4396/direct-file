import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createStringWrapper,
} from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeCareProviderData,
  makeChildData,
  makeInterestReportData,
  primaryFilerId,
} from '../testData.js';

/**
 * Schedule SE lines this tool does not compute. 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(12),
 * 1402(a)(14), 1402(b)(2), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l), 3121(w), and 164(f)(1)
 * (https://www.law.cornell.edu/uscode/text/26/1402). Supported path: net profit floored at 0, times 92.35%,
 * OASDI 12.4% and Medicare 2.9%, half on Schedule 1 line 15. The primary filer's church employee income is
 * lines 5a and 5b. The spouse's church employee income is that spouse's own lines 5a and 5b.
 */
const KO = `/flowKnockoutScheduleSEOutOfScope`;
const NONFARM_KO = `/flowKnockoutScheduleSENonfarmOptionalMethod`;
const CREDIT_KO = `/flowKnockoutScheduleSENonfarmOptionalMethodCredits`;
const QUESTIONS = [
  `/hadFarmSelfEmploymentIncome`,
  `/hadChurchEmployeeIncome`,
  `/usesSeOptionalMethod`,
  `/hasMinisterOrSeExemption`,
  `/hasNotarySeExclusion`,
  `/hadForm8919Wages`,
] as const;

const biz = `5e000000-0000-4000-8000-000000000001`;
const noW2 = {
  ...Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s/`))
  ),
  '/formW2s': createCollectionWrapper([]),
  '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`),
};
const seNo = Object.fromEntries(QUESTIONS.map((path) => [path, createBooleanWrapper(false)]));
const scheduleC = (extra: Record<string, unknown> = {}) => ({
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  ...seNo,
  '/scheduleCBusinesses': createCollectionWrapper([biz]),
  [`/scheduleCBusinesses/#${biz}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/scheduleCBusinesses/#${biz}/businessName`]: createStringWrapper(`Gig Work`),
  [`/scheduleCBusinesses/#${biz}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
  [`/scheduleCBusinesses/#${biz}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
  [`/scheduleCBusinesses/#${biz}/principalBusinessCode`]: createStringWrapper(`541213`),
  [`/scheduleCBusinesses/#${biz}/hasEmployerIdNumber`]: createBooleanWrapper(false),
  [`/scheduleCBusinesses/#${biz}/businessConductedAtHome`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${biz}/accountingMethod`]: createEnumWrapper(`cash`, `/scheduleCAccountingMethodOptions`),
  // Explicit answers. Line H and line I stay incomplete until answered; there is no default of no.
  // 2026 draft Instructions for Schedule C, PDF p. 6. Line J is not asked when line I is no.
  [`/scheduleCBusinesses/#${biz}/startedOrAcquiredThisYear`]: createBooleanWrapper(false),
  [`/scheduleCBusinesses/#${biz}/madePaymentsRequiringForm1099`]: createBooleanWrapper(false),
  [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`10000`),
  [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`2000`),
  [`/scheduleCBusinesses/#${biz}/materiallyParticipates`]: createBooleanWrapper(true),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  ...extra,
});

const fg = (data: Record<string, unknown>) => setupFactGraph(data).factGraph;
const read = (g: ReturnType<typeof fg>, path: string) => g.get(path as ConcretePath);

describe(`Schedule SE out-of-scope lines`, () => {
  it(`self-employment income not asked, or answered no: the knockout is complete false`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    for (const data of [
      filerWithW2NoDeductionsNoCreditsBaseData,
      { ...filerWithW2NoDeductionsNoCreditsBaseData, '/hadSelfEmploymentIncome': createBooleanWrapper(false) },
    ]) {
      const knockout = read(fg(data), KO);
      expect(knockout.complete).toBe(true);
      expect(knockout.get).toBe(false);
    }
  });

  it(`scenario A, every answer no: SE tax $1,130 and the section 164(f) half $565; the knockout is false`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      KO,
      `/scheduleCNetProfitOrLoss`,
      `/seNetEarningsFromSelfEmployment`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/scheduleCSectionIsComplete`,
    ];
    const g = fg({ ...noW2, ...scheduleC() });
    expect(read(g, `/scheduleCNetProfitOrLoss`).get.toString()).toBe(`8000.00`);
    // round(8,000 × 0.9235) = 7,388. 26 U.S.C. 1402(a)(12).
    expect(read(g, `/seNetEarningsFromSelfEmployment`).get.toString()).toBe(`7388.00`);
    // round(7,388 × 0.124) = 916; round(7,388 × 0.029) = 214; total 1,130. 26 U.S.C. 1401(a), 1401(b)(1).
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1130.00`);
    // round(1,130 × 50%) = 565. 26 U.S.C. 164(f)(1).
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`565.00`);
    const knockout = read(g, KO);
    expect(knockout.complete).toBe(true);
    expect(knockout.get).toBe(false);
    const nonfarm = read(g, NONFARM_KO);
    expect(nonfarm.complete).toBe(true);
    expect(nonfarm.get).toBe(false);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`0.00`);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`any yes on a line this tool does not compute stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowIsKnockedOut`, `/scheduleCSectionIsComplete`];
    for (const path of QUESTIONS.filter((q) => q !== `/usesSeOptionalMethod` && q !== `/hadChurchEmployeeIncome`)) {
      const g = fg({ ...noW2, ...scheduleC({ [path]: createBooleanWrapper(true) }) });
      const knockout = read(g, KO);
      expect(knockout.complete, path).toBe(true);
      expect(knockout.get, path).toBe(true);
      expect(read(g, NONFARM_KO).get, path).toBe(false);
      expect(read(g, `/flowIsKnockedOut`).get, path).toBe(true);
      expect(read(g, `/scheduleCSectionIsComplete`).complete, path).toBe(true);
      expect(read(g, `/scheduleCSectionIsComplete`).get, path).toBe(false);
    }
  });

  it(`an ineligible nonfarm election stops without the prior-year questions`, ({ task }) => {
    task.meta.testedFactPaths = [
      NONFARM_KO,
      `/primaryFilerNonfarmOptionalMethodApplies`,
      `/primaryFilerSeNetEarnings`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
    ];
    // Profit $8,000 is under $8,186 but not under 72.189% of $10,000 ($7,218.90). 2026 draft Schedule SE,
    // PDF p. 3. The regular method is still 92.35% of $8,000. 26 U.S.C. 1402(a)(12), 1402(l).
    const g = fg({ ...noW2, ...scheduleC({ '/usesSeOptionalMethod': createBooleanWrapper(true) }) });
    expect(read(g, `/primaryFilerNonfarmOptionalMethodApplies`).get).toBe(false);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeNetEarnings`).get.toString()).toBe(`7388.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1130.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`565.00`);
    expect(read(g, KO).get).toBe(false);
    expect(read(g, NONFARM_KO).complete).toBe(true);
    expect(read(g, NONFARM_KO).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  const eligibleElection = {
    [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`9000`),
    [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`3500`),
    '/usesSeOptionalMethod': createBooleanWrapper(true),
    '/hadAtLeast400NetEarningsInTwoOfPriorThreeYears': createBooleanWrapper(true),
    '/nonfarmOptionalMethodUsedFewerThanFivePriorYears': createBooleanWrapper(true),
  };

  it(`gross $9,000 and expenses $3,500 elect line 17 and line 4b of $6,000`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerNonfarmOptionalMethodLine17`,
      `/primaryFilerSeLine4b`,
      `/primaryFilerSeLine4c`,
      `/primaryFilerSeLine16`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      NONFARM_KO,
      `/isReceivingEitc`,
    ];
    // Line 31 = $5,500, under $8,186 and under 72.189% of $9,000 ($6,497.01). Two-thirds of $9,000 is $6,000,
    // which is under line 16 ($7,560) and at least actual net earnings round($5,500 × 0.9235) = $5,079.
    // 2026 draft Schedule SE, PDF p. 3, lines 16, 17, and 4b. 26 U.S.C. 1402(a), 1402(l)(1).
    // No wages and a qualifying age, so the no-child earned income credit is claimed. Line 4b is not earned
    // income, and that credit stops the election. 26 U.S.C. 32(c)(2)(A).
    const g = fg({
      ...noW2,
      ...scheduleC(eligibleElection),
      '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
      '/eitcQcOfAnother': createBooleanWrapper(false),
      '/eitcHadImproperClaims': createBooleanWrapper(false),
      '/primaryFilerSsnEmploymentValidity': createEnumWrapper(`neither`, `/primaryFilerSsnEmploymentValidityOptions`),
      [`/filers/#${primaryFilerId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
    });
    expect(read(g, `/scheduleCNetProfitOrLoss`).get.toString()).toBe(`5500.00`);
    expect(read(g, `/primaryFilerSeNetEarnings`).get.toString()).toBe(`5079.00`);
    expect(read(g, `/primaryFilerNonfarmOptionalMethodLine17`).get.toString()).toBe(`6000.00`);
    expect(read(g, `/primaryFilerSeLine17`).get.toString()).toBe(`6000.00`);
    expect(read(g, `/primaryFilerSeLine16`).get.toString()).toBe(`7560.00`);
    expect(read(g, `/primaryFilerSeReportedNetProfit`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeReportedLine4a`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`6000.00`);
    expect(read(g, `/primaryFilerSeLine4c`).get.toString()).toBe(`6000.00`);
    // round(6,000 × 0.124) = 744; round(6,000 × 0.029) = 174; total 918. Half is 459. 26 U.S.C. 1401, 164(f)(1).
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`744.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`174.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`918.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`459.00`);
    expect(read(g, `/isReceivingEitc`).complete).toBe(true);
    expect(read(g, `/isReceivingEitc`).get).toBe(true);
    // EIC table row for $5,000–$5,049: midpoint $5,025 × 7.65% rounds to $384. 26 U.S.C. 32(b).
    expect(read(g, `/earnedIncomeCredit`).get.toString()).toBe(`384.00`);
    // The dollar tests pass, so the eligibility stop is false. The credit stop is separate and is not part of
    // section completeness. 26 U.S.C. 32(c)(2)(A).
    expect(read(g, NONFARM_KO).complete).toBe(true);
    expect(read(g, NONFARM_KO).get).toBe(false);
    expect(read(g, CREDIT_KO).complete).toBe(true);
    expect(read(g, CREDIT_KO).get).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).complete).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(read(g, KO).get).toBe(false);
  });

  it(`an elected return is not stopped by the optional method when no credit uses line 4b`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerNonfarmOptionalMethodApplies`,
      NONFARM_KO,
      CREDIT_KO,
      `/scheduleCSectionIsComplete`,
      `/flowKnockoutForm8995WithoutTy2026Template`,
      `/flowIsKnockedOut`,
    ];
    // Wages of $200,000 are above the earned income credit phaseout, there is no qualifying child, and there
    // are no dependent-care expenses. The method applies. Instructions for Form 1040 (2025) draft, PDF p. 35:
    // "Attach whichever form you use (Form 8995 or 8995-A) to your return." There is still no MeF mapping, so
    // /flowIsKnockedOut stays true for that reason only.
    const g = fg({
      ...filerWithW2NoDeductionsNoCreditsBaseData,
      [`/formW2s/#${primaryFilerId}/writableWages`]: createDollarWrapper(`200000`),
      [`/formW2s/#${primaryFilerId}/writableFederalWithholding`]: createDollarWrapper(`40000`),
      ...scheduleC(eligibleElection),
      '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
      '/eitcQcOfAnother': createBooleanWrapper(false),
      '/eitcHadImproperClaims': createBooleanWrapper(false),
      '/primaryFilerSsnEmploymentValidity': createEnumWrapper(`neither`, `/primaryFilerSsnEmploymentValidityOptions`),
      [`/filers/#${primaryFilerId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
    });
    expect(read(g, `/primaryFilerNonfarmOptionalMethodApplies`).get).toBe(true);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`6000.00`);
    expect(read(g, NONFARM_KO).complete).toBe(true);
    expect(read(g, NONFARM_KO).get).toBe(false);
    expect(read(g, CREDIT_KO).complete).toBe(true);
    expect(read(g, CREDIT_KO).get).toBe(false);
    expect(read(g, `/scheduleCSectionIsComplete`).complete).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
    expect(read(g, `/isReceivingEitc`).get).toBe(false);
    expect(read(g, `/isReceivingActc`).get).toBe(false);
    expect(read(g, `/cdccQualified`).get).toBe(false);
    expect(read(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`the child and dependent care credit stops an election that applies`, ({ task }) => {
    task.meta.testedFactPaths = [
      CREDIT_KO,
      `/cdccQualified`,
      `/scheduleCNetProfitForEarnedIncome`,
      `/primaryFilerEarnedIncomeForCdccBase`,
      `/scheduleCSectionIsComplete`,
    ];
    const childId = `85501abd-9f7c-4746-b4e9-f765565ca923`;
    const careProviderId = `4a939366-ee7c-4717-9794-5019a93b29dc`;
    const interestId = `693d539c-6679-4264-b6b5-d7411e318395`;
    // Gross $4,800 and expenses $1,500. Line 31 is $3,300. Two-thirds of $4,800 is $3,200, which is line 4b.
    // Half of the tax on $3,200 is $245. Schedule C line 31 minus that half is $3,055. 2026 draft Instructions
    // for Form 2441, PDF p. 5: lines 3 and 4b minus Schedule 1 line 15 are $2,955. This fact stays $3,055.
    // Form 2441 line 10 is Form 1040 line 18 (Credit Limit Worksheet). Line 18 is $0 on the self-employment
    // net alone: Rev. Proc. 2025-32 §4.14(1) sets the single standard deduction at $16,100. Taxable interest
    // of $30,000 (26 U.S.C. 61(a)(4)) is not earned income, so the care-credit earned-income amount stays
    // $3,055, and line 18 is high enough for /cdccQualified. Interest above $12,200 is over the earned income
    // credit investment-income limit (Rev. Proc. 2025-32 §4.06(2)).
    const g = fg({
      ...noW2,
      ...makeInterestReportData(30000, interestId, primaryFilerId),
      '/interestReportsIsDone': createBooleanWrapper(true),
      ...scheduleC({
        ...eligibleElection,
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`4800`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`1500`),
      }),
      ...makeChildData(childId, `2018-01-01`),
      '/familyAndHousehold': createCollectionWrapper([childId]),
      [`/familyAndHousehold/#${childId}/ownSupport`]: createBooleanWrapper(false),
      [`/familyAndHousehold/#${childId}/unableToCareForSelf`]: createBooleanWrapper(false),
      '/cdccHasCreditForPriorYearExpenses': createBooleanWrapper(false),
      '/writableCdccHasQualifyingExpenses': createBooleanWrapper(true),
      [`/familyAndHousehold/#${childId}/cdccHasDependentCareExpenses`]: createBooleanWrapper(true),
      [`/familyAndHousehold/#${childId}/cdccHadExpensesPaidToQualifyingProvider`]: createBooleanWrapper(true),
      [`/familyAndHousehold/#${childId}/writableCdccQualifyingExpenseAmount`]: createDollarWrapper(`1300`),
      ...makeCareProviderData(careProviderId),
      '/cdccCareProviders': createCollectionWrapper([careProviderId]),
      '/cdccCareProvidersIsDone': createBooleanWrapper(true),
      '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
      '/eitcQcOfAnother': createBooleanWrapper(false),
      '/eitcHadImproperClaims': createBooleanWrapper(false),
      '/primaryFilerSsnEmploymentValidity': createEnumWrapper(`neither`, `/primaryFilerSsnEmploymentValidityOptions`),
      [`/filers/#${primaryFilerId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
    });
    expect(read(g, `/scheduleCNetProfitOrLoss`).get.toString()).toBe(`3300.00`);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`3200.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`245.00`);
    expect(read(g, `/scheduleCNetProfitForEarnedIncome`).get.toString()).toBe(`3055.00`);
    expect(read(g, `/primaryFilerEarnedIncomeForCdccBase`).get.toString()).toBe(`3055.00`);
    expect(read(g, `/cdccQualified`).complete).toBe(true);
    expect(read(g, `/cdccQualified`).get).toBe(true);
    expect(read(g, `/primaryFilerNonfarmOptionalMethodApplies`).get).toBe(true);
    expect(read(g, NONFARM_KO).get).toBe(false);
    expect(read(g, CREDIT_KO).complete).toBe(true);
    expect(read(g, CREDIT_KO).get).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`a sixth use of the nonfarm optional method stops`, ({ task }) => {
    task.meta.testedFactPaths = [NONFARM_KO, `/primaryFilerNonfarmOptionalMethodApplies`, `/primaryFilerSeLine4b`];
    // Eligible dollar tests, but this year would be the sixth use. 2026 draft Schedule SE, PDF p. 3.
    const g = fg({
      ...noW2,
      ...scheduleC({
        ...eligibleElection,
        '/nonfarmOptionalMethodUsedFewerThanFivePriorYears': createBooleanWrapper(false),
      }),
    });
    expect(read(g, `/primaryFilerNonfarmOptionalMethodApplies`).get).toBe(false);
    expect(read(g, `/primaryFilerSeLine4b`).get.toString()).toBe(`0.00`);
    expect(read(g, NONFARM_KO).complete).toBe(true);
    expect(read(g, NONFARM_KO).get).toBe(true);
    expect(read(g, KO).get).toBe(false);
  });

  it(`an unanswered nonfarm election stays incomplete and keeps the regular tax`, ({ task }) => {
    task.meta.testedFactPaths = [NONFARM_KO, KO, `/selfEmploymentTax`];
    const { '/usesSeOptionalMethod': _election, ...rest } = scheduleC();
    const g = fg({ ...noW2, ...rest });
    expect(read(g, NONFARM_KO).complete).toBe(false);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1130.00`);
  });

  it(`an unanswered question while self-employment income is yes stays incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowKnockoutForm8995WithoutTy2026Template`, `/selfEmploymentTax`];
    const { '/hadFarmSelfEmploymentIncome': _farm, ...rest } = scheduleC();
    const g = fg({ ...noW2, ...rest });
    // The Schedule SE operand stays incomplete, so lines 1a, 4b, 5a, and 8c are not filed as zero.
    // 26 U.S.C. 1402(a). Schedule C still requires Form 8995, and that form has no TY2026 template, so
    // /flowIsKnockedOut is complete true while this question is unanswered.
    expect(read(g, KO).complete).toBe(false);
    expect(read(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).complete).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1130.00`);
  });

  it(`church employee income of $1,000 is line 5b $924 and is added on line 6`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine5a`,
      `/primaryFilerSeLine5b`,
      `/primaryFilerSeLine4c`,
      `/primaryFilerSeReportedLine4c`,
      `/primaryFilerSeIncome`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      KO,
    ];
    // Schedule C line 31 $8,000. Line 4a = round(8,000 × 0.9235) = 7,388. 26 U.S.C. 1402(a)(12).
    // Line 5a $1,000 × 0.9235 = 923.50, which is not under $100, so line 5b = 924. 26 U.S.C. 1402(j)(3).
    // Line 6 = 7,388 + 924 = 8,312. 2026 draft Schedule SE, PDF p. 2, line 6.
    // round(8,312 × 0.124) = 1,031; round(8,312 × 0.029) = 241; total 1,272. Half is 636.
    const g = fg({
      ...noW2,
      ...scheduleC({
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`1000.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`1000.00`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`924.00`);
    expect(read(g, `/primaryFilerSeLine4c`).get.toString()).toBe(`7388.00`);
    expect(read(g, `/primaryFilerSeReportedLine4c`).get.toString()).toBe(`7388.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`8312.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1272.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`636.00`);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`a line 5b result under $100 is zero and does not change other self-employment tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine5b`, `/primaryFilerSeIncome`, `/selfEmploymentTax`];
    // $100 × 0.9235 = $92.35, which is under $100, so line 5b is -0-. 26 U.S.C. 1402(j)(2)(B).
    // 2026 draft Schedule SE, PDF p. 2, line 5b. Line 4c stays $7,388 and the tax stays $1,130.
    const g = fg({
      ...noW2,
      ...scheduleC({
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`100.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`100.00`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`7388.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1130.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`565.00`);
  });

  it(`church employee income alone under $100 leaves self-employment tax at zero`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine5b`, `/primaryFilerSeTaxApplies`, `/selfEmploymentTax`];
    // Schedule C $400: line 4a = round(400 × 0.9235) = 369, under $400. 26 U.S.C. 1402(b)(2).
    // Church wages $108.27 × 0.9235 = $99.99, under $100, so line 5b is -0-. 26 U.S.C. 1402(j)(2).
    // Both floors fail, so self-employment tax is zero.
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`400.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`108.27`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine4c`).get.toString()).toBe(`369.00`);
    expect(read(g, `/primaryFilerSeReportedLine4c`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeTaxApplies`).get).toBe(false);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`0.00`);
  });

  it(`$108.28 of church employee income is line 5b $100 when other net earnings are under $400`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine5b`,
      `/primaryFilerSeIncome`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
    ];
    // 2026 draft Instructions for Schedule SE, PDF p. 2: church employee income of $108.28 or more.
    // $108.28 × 0.9235 = $99.99658, which rounds to $100.00 and is not under $100. Line 5b = $100.
    // Line 4c is under $400, so it is -0- on line 6. 2026 draft Schedule SE, PDF p. 2, line 4c exception.
    // round(100 × 0.124) = 12; round(100 × 0.029) = 3; total 15. Half is 8. 26 U.S.C. 1401, 164(f)(1).
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`0.00`),
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`108.28`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`108.28`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`100.00`);
    expect(read(g, `/primaryFilerSeReportedLine4c`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`100.00`);
    expect(read(g, `/primaryFilerSeTaxApplies`).get).toBe(true);
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`12.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`3.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`15.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`8.00`);
  });

  it(`church employee income of $10,000 with no other net earnings is taxed on line 5b only`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine5b`, `/primaryFilerSeIncome`, `/selfEmploymentTax`];
    // $10,000 × 0.9235 = $9,235. Line 6 = $9,235. 26 U.S.C. 1402(a)(12), 1402(j)(1)(B).
    // round(9,235 × 0.124) = 1,145; round(9,235 × 0.029) = 268; total 1,413. Half is 707.
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`0.00`),
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`10000.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`9235.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`9235.00`);
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`1145.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`268.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`1413.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`707.00`);
  });

  const churchW2 = `5e000000-0000-4000-8000-0000000000c1`;
  /**
   * Church W-2 only: no Schedule C and no K-1. Box 1 is the church wages and box 3 is $0.
   * 26 U.S.C. 3121(w), 1402(j)(2)(B). 2026 Instructions for Schedule SE, PDF p. 3.
   */
  const churchW2Only = (amount: string, extra: Record<string, unknown> = {}) => ({
    ...noW2,
    '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    '/formW2s': createCollectionWrapper([churchW2]),
    [`/formW2s/#${churchW2}/filer`]: createCollectionItemWrapper(primaryFilerId),
    [`/formW2s/#${churchW2}/writableWages`]: createDollarWrapper(amount),
    [`/formW2s/#${churchW2}/writableOasdiWages`]: createDollarWrapper(`0.00`),
    '/hadChurchEmployeeIncome': createBooleanWrapper(true),
    '/churchEmployeeIncome': createDollarWrapper(amount),
    ...extra,
  });

  it(`church W-2 of $20,000 with box 3 of $0 and no other SE income is Schedule SE`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerChurchEmployeeQuestionsApply`,
      `/primaryFilerSeLine5a`,
      `/primaryFilerSeLine5b`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/primaryFilerSelfEmploymentTax`,
      `/primaryFilerDeductibleSelfEmploymentTax`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/scheduleCSectionIsComplete`,
      KO,
    ];
    // Issue #429. Single, church W-2 $20,000, box 3 = 0. Line 5a $20,000. Line 5b = 20,000 × 0.9235 = 18,470.
    // Line 4c is -0-. Line 6 = 18,470. Line 10 = round(18,470 × 0.124) = 2,290. Line 11 = round(18,470 × 0.029) = 536.
    // Line 12 = 2,826. Line 13 = round(2,826 × 50%) = 1,413. 26 U.S.C. 1402(a)(12), 1402(j)(2)(B), 1401, 164(f)(1).
    const g = fg(churchW2Only(`20000.00`));
    expect(read(g, `/primaryFilerChurchEmployeeQuestionsApply`).get).toBe(true);
    expect(read(g, `/scheduleSEOutOfScopeQuestionsApply`).get).toBe(false);
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`20000.00`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`18470.00`);
    expect(read(g, `/primaryFilerSeReportedLine4c`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`18470.00`);
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`2290.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`536.00`);
    expect(read(g, `/primaryFilerSelfEmploymentTax`).get.toString()).toBe(`2826.00`);
    expect(read(g, `/primaryFilerDeductibleSelfEmploymentTax`).get.toString()).toBe(`1413.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`2826.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`1413.00`);
    expect(read(g, `/primaryFilerSeTaxApplies`).get).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
  });

  it(`$108.28 of church W-2 income with no other SE income is line 5b $100`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine5a`,
      `/primaryFilerSeLine5b`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
    ];
    // $108.28 × 0.9235 = $99.99658, which rounds to $100.00 before the under-$100 test, so line 5b is $100.
    // round(100 × 0.124) = 12; round(100 × 0.029) = 3; total 15. Half is 8. 26 U.S.C. 1402(j)(2)(B), 1401, 164(f)(1).
    const g = fg(churchW2Only(`108.28`));
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`108.28`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`100.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`100.00`);
    expect(read(g, `/primaryFilerSeTaxApplies`).get).toBe(true);
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`12.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`3.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`15.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`8.00`);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`$108.27 of church W-2 income with no other SE income is not self-employment tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine5b`, `/primaryFilerSeTaxApplies`, `/selfEmploymentTax`];
    // $108.27 × 0.9235 = $99.987345, which rounds to $99.99 before the under-$100 test, so line 5b is -0-.
    const g = fg(churchW2Only(`108.27`));
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`108.27`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeTaxApplies`).get).toBe(false);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`0.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`0.00`);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`an unanswered church question on a church W-2 leaves the section incomplete and the tax at zero`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerChurchEmployeeQuestionsApply`,
      `/churchEmployeeOnlyAnswersComplete`,
      `/scheduleCSectionIsComplete`,
      `/primaryFilerSeLine5a`,
    ];
    const { '/hadChurchEmployeeIncome': _yes, '/churchEmployeeIncome': _amount, ...unanswered } = churchW2Only(`20000.00`);
    const g = fg(unanswered);
    expect(read(g, `/primaryFilerChurchEmployeeQuestionsApply`).get).toBe(true);
    expect(read(g, `/churchEmployeeOnlyAnswersComplete`).get).toBe(false);
    expect(read(g, `/scheduleCSectionIsComplete`).complete).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(false);
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`0.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`0.00`);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
  });

  it(`a W-2 with social security wages does not ask the church question`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerChurchEmployeeQuestionsApply`, `/scheduleCSectionIsComplete`];
    const g = fg({
      ...churchW2Only(`20000.00`, {
        [`/formW2s/#${churchW2}/writableOasdiWages`]: createDollarWrapper(`20000.00`),
        '/hadChurchEmployeeIncome': createBooleanWrapper(false),
      }),
    });
    expect(read(g, `/primaryFilerHasWagesWithNoSocialSecurityWages`).get).toBe(false);
    expect(read(g, `/primaryFilerChurchEmployeeQuestionsApply`).get).toBe(false);
    expect(read(g, `/primaryFilerSeLine5a`).get.toString()).toBe(`0.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`0.00`);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`a blank box 3 is not treated as church employee wages`, ({ task }) => {
    task.meta.testedFactPaths = [`/formW2s/*/wagesWithNoSocialSecurityWages`, `/scheduleCSectionIsComplete`];
    const { [`/formW2s/#${churchW2}/writableOasdiWages`]: _box3, ...blankBox3 } = churchW2Only(`20000.00`, {
      '/hadChurchEmployeeIncome': createBooleanWrapper(false),
    });
    const g = fg(blankBox3);
    expect(read(g, `/formW2s/#${churchW2}/wagesWithNoSocialSecurityWages`).get).toBe(false);
    expect(read(g, `/primaryFilerChurchEmployeeQuestionsApply`).get).toBe(false);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(true);
  });

  it(`a yes without the line 5a amount stays incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine5a`, `/scheduleCSectionIsComplete`, KO];
    const g = fg({
      ...noW2,
      ...scheduleC({ '/hadChurchEmployeeIncome': createBooleanWrapper(true) }),
    });
    expect(read(g, `/primaryFilerSeLine5a`).complete).toBe(false);
    expect(read(g, `/primaryFilerSeLine5b`).complete).toBe(false);
    expect(read(g, `/selfEmploymentTax`).complete).toBe(false);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
    expect(read(g, `/scheduleCSectionIsComplete`).complete).toBe(true);
    expect(read(g, `/scheduleCSectionIsComplete`).get).toBe(false);
  });

  it(`a joint return puts the spouse's church employee income on the spouse's Schedule SE`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/askSecondaryFilerChurchEmployeeIncome`,
      `/hadSecondaryFilerChurchEmployeeIncome`,
      `/secondaryFilerChurchEmployeeIncome`,
      `/secondaryFilerSeLine5a`,
      `/secondaryFilerSeLine5b`,
      `/primaryFilerSeLine5a`,
      `/primaryFilerSeLine5b`,
      `/secondaryFilerSeIncome`,
    ];
    // 26 U.S.C. 3121(w)(1) and 1402(j)(2)(B). 2026 Instructions for Schedule SE, PDF p. 2: each spouse
    // files a separate Schedule SE. The spouse's wages are not /churchEmployeeIncome.
    const mfj = { '/filingStatus': createEnumWrapper(`marriedFilingJointly`, `/filingStatusOptions`) };
    const open = fg({ ...noW2, ...mfj, ...scheduleC() });
    expect(read(open, `/askSecondaryFilerChurchEmployeeIncome`).get).toBe(true);
    expect(read(open, KO).complete).toBe(false);

    const spouse = fg({
      ...noW2,
      ...mfj,
      ...scheduleC({ '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(true) }),
    });
    expect(read(spouse, `/primaryFilerSeLine5a`).get.toString()).toBe(`0.00`);
    expect(read(spouse, `/primaryFilerSeLine5b`).get.toString()).toBe(`0.00`);
    expect(read(spouse, `/secondaryFilerSeLine5a`).complete).toBe(false);
    expect(read(spouse, KO).complete).toBe(true);
    expect(read(spouse, KO).get).toBe(false);
    expect(read(spouse, `/scheduleCSectionIsComplete`).get).toBe(false);

    const both = fg({
      ...noW2,
      ...mfj,
      ...scheduleC({
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`1000.00`),
        '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(true),
        '/secondaryFilerChurchEmployeeIncome': createDollarWrapper(`2000.00`),
      }),
    });
    // Primary Schedule C is $8,000. Spouse has no Schedule C, so spouse line 4c is $0.
    // Spouse line 5b = round(2,000 × 0.9235) = 1,847. 26 U.S.C. 1402(a)(12), 1402(j)(3).
    expect(read(both, `/primaryFilerSeLine5a`).get.toString()).toBe(`1000.00`);
    expect(read(both, `/primaryFilerSeLine5b`).get.toString()).toBe(`924.00`);
    expect(read(both, `/secondaryFilerSeLine5a`).get.toString()).toBe(`2000.00`);
    expect(read(both, `/secondaryFilerSeLine5b`).get.toString()).toBe(`1847.00`);
    expect(read(both, `/secondaryFilerSeIncome`).get.toString()).toBe(`1847.00`);
    expect(read(both, KO).get).toBe(false);

    const primaryOnly = fg({
      ...noW2,
      ...mfj,
      ...scheduleC({
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`1000.00`),
        '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(false),
      }),
    });
    expect(read(primaryOnly, `/primaryFilerSeLine5a`).get.toString()).toBe(`1000.00`);
    expect(read(primaryOnly, `/primaryFilerSeLine4c`).get.toString()).toBe(`7388.00`);
    expect(read(primaryOnly, `/primaryFilerSeIncome`).get.toString()).toBe(`8312.00`);
    expect(read(primaryOnly, `/secondaryFilerSeLine5a`).get.toString()).toBe(`0.00`);
    expect(read(primaryOnly, KO).complete).toBe(true);
    expect(read(primaryOnly, KO).get).toBe(false);
  });

  it(`a return that is not a joint return does not ask the spouse church employee question`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/askSecondaryFilerChurchEmployeeIncome`, `/primaryFilerSeLine5a`];
    // 26 U.S.C. 3121(w) and 1402(b) are per person. The spouse question is asked only on a joint return.
    const g = fg({ ...noW2, ...scheduleC() });
    expect(read(g, `/askSecondaryFilerChurchEmployeeIncome`).get).toBe(false);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
    const stray = fg({
      ...noW2,
      ...scheduleC({ '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(true) }),
    });
    expect(read(stray, `/primaryFilerSeLine5a`).get.toString()).toBe(`0.00`);
    expect(read(stray, KO).get).toBe(false);
  });

  it(`notary profit with other self-employment income is subtracted on line 3`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine3`,
      `/primaryFilerSeNetEarnings`,
      `/primaryFilerSeReportedLine3`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      KO,
    ];
    // Schedule C line 31 $20,000, of which $3,000 is notary net profit. Line 2 stays $20,000. Line 3 is $17,000.
    // round(17,000 × 0.9235) = round(15,699.50) = 15,700. 26 U.S.C. 1402(a)(12), 1402(c)(1).
    // 2026 draft Instructions for Schedule SE, PDF p. 5, Line 2 item 2.
    // round(15,700 × 0.124) = round(1,946.80) = 1,947. round(15,700 × 0.029) = round(455.30) = 455.
    // Line 12 is 2,402. Half is 1,201. 26 U.S.C. 1401(a), 1401(b)(1), 164(f)(1).
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`3000.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeNetProfit`).get.toString()).toBe(`20000.00`);
    expect(read(g, `/primaryFilerSeLine3`).get.toString()).toBe(`17000.00`);
    expect(read(g, `/primaryFilerSeReportedLine3`).get.toString()).toBe(`17000.00`);
    expect(read(g, `/primaryFilerSeNetEarnings`).get.toString()).toBe(`15700.00`);
    expect(read(g, `/primaryFilerSeLine4c`).get.toString()).toBe(`15700.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`15700.00`);
    expect(read(g, `/primaryFilerSeSocialSecurityTax`).get.toString()).toBe(`1947.00`);
    expect(read(g, `/primaryFilerSeMedicareTax`).get.toString()).toBe(`455.00`);
    expect(read(g, `/selfEmploymentTax`).get.toString()).toBe(`2402.00`);
    expect(read(g, `/deductibleSelfEmploymentTax`).get.toString()).toBe(`1201.00`);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(false);
  });

  it(`an explicit notary amount of zero matches an unanswered amount`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeLine3`, `/primaryFilerSeNetEarnings`, `/selfEmploymentTax`];
    // $0 notary leaves line 3 equal to line 2. 26 U.S.C. 1402(c)(1).
    const unset = fg({ ...noW2, ...scheduleC() });
    const zero = fg({
      ...noW2,
      ...scheduleC({ [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`0.00`) }),
    });
    for (const path of [
      `/primaryFilerSeLine3`,
      `/primaryFilerSeNetEarnings`,
      `/selfEmploymentTax`,
      `/primaryFilerSeReportedLine3`,
    ]) {
      expect(read(zero, path).get.toString()).toBe(read(unset, path).get.toString());
    }
    expect(read(zero, `/primaryFilerSeLine3`).get.toString()).toBe(`8000.00`);
    expect(read(zero, KO).get).toBe(false);
  });

  it(`notary-only income stops because Schedule 2 checkbox 3 is not mapped`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowIsKnockedOut`, `/primaryFilerNotaryOnlyStop`];
    // The whole $20,000 is notary net profit. Other net earnings are under $400. 26 U.S.C. 1402(b)(2), 1402(c)(1).
    // 2026 draft Instructions for Schedule SE, PDF p. 5, Line 2 item 2: check Schedule 2 line 4 box 3 and enter "EN".
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`20000.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine3`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerNotaryOnlyStop`).get).toBe(true);
    expect(read(g, KO).complete).toBe(true);
    expect(read(g, KO).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`a notary amount on a Schedule C loss stops`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/scheduleCNotaryExceedsLine31`];
    // Line 31 is a $1,000 loss. A $500 notary amount is above that line. 26 U.S.C. 1402(c)(1).
    // 2026 draft Instructions for Schedule SE, PDF p. 5, Line 2 item 2.
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`1000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`2000.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`500.00`),
      }),
    });
    expect(read(g, `/scheduleCNetProfitOrLoss`).get.toString()).toBe(`-1000.00`);
    expect(read(g, `/scheduleCNotaryExceedsLine31`).get).toBe(true);
    expect(read(g, KO).get).toBe(true);
    expect(read(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`a notary amount above a profit on line 31 stops`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/scheduleCNotaryExceedsLine31`];
    // 26 U.S.C. 1402(c)(1). The subtracted amount is the notary net profit from Schedule C, so it cannot exceed line 31.
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`20001.00`),
      }),
    });
    expect(read(g, `/scheduleCNotaryExceedsLine31`).get).toBe(true);
    expect(read(g, KO).get).toBe(true);
  });

  it(`other net earnings under $400 after the notary subtraction stop, and $400 or more do not`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerNotaryOnlyStop`, `/primaryFilerSeNetEarnings`, KO];
    // $20,000 profit and $19,700 notary: line 3 is $300. round(300 × 0.9235) = 277, under $400. 26 U.S.C. 1402(b)(2).
    const under = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`19700.00`),
      }),
    });
    expect(read(under, `/primaryFilerSeLine3`).get.toString()).toBe(`300.00`);
    expect(read(under, `/primaryFilerSeNetEarnings`).get.toString()).toBe(`277.00`);
    expect(read(under, `/primaryFilerNotaryOnlyStop`).get).toBe(true);
    expect(read(under, KO).get).toBe(true);
    // $19,500 notary: line 3 is $500. round(500 × 0.9235) = 462, which is at least $400.
    const over = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`19500.00`),
      }),
    });
    expect(read(over, `/primaryFilerSeLine3`).get.toString()).toBe(`500.00`);
    expect(read(over, `/primaryFilerSeNetEarnings`).get.toString()).toBe(`462.00`);
    expect(read(over, `/primaryFilerNotaryOnlyStop`).get).toBe(false);
    expect(read(over, KO).get).toBe(false);
  });

  it(`church employee income keeps a notary-only Schedule C on Schedule SE`, ({ task }) => {
    task.meta.testedFactPaths = [`/primaryFilerNotaryOnlyStop`, `/primaryFilerSeLine5b`, `/primaryFilerSeIncome`, KO];
    // All $20,000 is notary, so line 3 is $0. Church wages $1,000 give line 5b $924, which is other income subject to
    // self-employment tax. 26 U.S.C. 1402(c)(1), 1402(j)(2)(B). Line 6 is line 5b.
    const g = fg({
      ...noW2,
      ...scheduleC({
        [`/scheduleCBusinesses/#${biz}/writableGrossReceipts`]: createDollarWrapper(`20000.00`),
        [`/scheduleCBusinesses/#${biz}/writableTotalExpenses`]: createDollarWrapper(`0.00`),
        [`/scheduleCBusinesses/#${biz}/notaryNetProfit`]: createDollarWrapper(`20000.00`),
        '/hadChurchEmployeeIncome': createBooleanWrapper(true),
        '/churchEmployeeIncome': createDollarWrapper(`1000.00`),
      }),
    });
    expect(read(g, `/primaryFilerSeLine3`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeLine5b`).get.toString()).toBe(`924.00`);
    expect(read(g, `/primaryFilerSeReportedLine4c`).get.toString()).toBe(`0.00`);
    expect(read(g, `/primaryFilerSeIncome`).get.toString()).toBe(`924.00`);
    expect(read(g, `/primaryFilerNotaryOnlyStop`).get).toBe(false);
    expect(read(g, KO).get).toBe(false);
  });
});
