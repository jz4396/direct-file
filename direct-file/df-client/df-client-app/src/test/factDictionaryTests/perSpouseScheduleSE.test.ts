// #118: one Schedule SE per spouse with SE income on a joint return. Hand-computed figures cite:
// - 26 U.S.C. 1402(b)(1), https://www.law.cornell.edu/uscode/text/26/1402#b_1: the OASDI base is reduced by "the amount
//   of the wages paid to such individual", so each spouse's base is reduced only by their own wages
// - 26 U.S.C. 1401(a) 12.4% and (b)(1) 2.9%, https://www.law.cornell.edu/uscode/text/26/1401; 164(f) one-half
// - 2026 draft Schedule SE (https://www.irs.gov/pub/irs-dft/f1040sse--dft.pdf): line 4a "multiply line 3 by 92.35%
//   (0.9235)", line 7 "$184,500", line 10 "Multiply the smaller of line 6 or line 9 by 12.4% (0.124)", line 11
//   "Multiply line 6 by 2.9% (0.029)", line 13 "Multiply line 12 by 50% (0.50)"
// - 2026 draft Instructions for Schedule SE, PDF p. 3: "If both spouses have self-employment income, each must file a
//   separate Schedule SE. ... Enter the combined SE tax on Schedule 2 (Form 1040), line 4."
// - 2026 draft Instructions for Form 8959, PDF p. 5, Line 13: "Combine amounts from this line if you have multiple
//   Schedules SE."
// Each Schedule SE line is rounded to whole dollars, as the fact dictionary does throughout.
import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createStringWrapper,
  createTinWrapper,
} from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  mfjFilerData,
  primaryFilerId,
  spouseId,
} from '../testData.js';
import { profile5AmtAnd8959 } from '../scenarioTests/goldenProfiles.js';

const noW2 = Object.fromEntries(
  Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
);

const mfj = {
  ...noW2,
  ...baseFilerData,
  ...mfjFilerData,
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
  '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
  '/formW2s': createCollectionWrapper([]),
};

type Business = { id: string; owner: string; gross: number; expenses?: number };
const businesses = (...list: Business[]) => {
  let out: Record<string, unknown> = {
    '/hadSelfEmploymentIncome': createBooleanWrapper(true),
    '/wantsQbiDeduction': createBooleanWrapper(false),
    '/scheduleCBusinesses': createCollectionWrapper(list.map((b) => b.id)),
    '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  };
  for (const b of list) {
    const p = `/scheduleCBusinesses/#${b.id}`;
    out = {
      ...out,
      [`${p}/filer`]: createCollectionItemWrapper(b.owner),
      [`${p}/businessName`]: createStringWrapper(`Sample Services`),
      [`${p}/writableGrossReceipts`]: createDollarWrapper(`${b.gross}`),
      [`${p}/writableTotalExpenses`]: createDollarWrapper(`${b.expenses ?? 0}`),
    };
  }
  return out;
};

type W2 = { id: string; owner: string; wages: number; withholding?: number; oasdi?: number };
const w2s = (...list: W2[]) => {
  let out: Record<string, unknown> = { '/formW2s': createCollectionWrapper(list.map((w) => w.id)) };
  for (const w of list) {
    const p = `/formW2s/#${w.id}`;
    out = {
      ...out,
      [`${p}/filer`]: createCollectionItemWrapper(w.owner),
      [`${p}/writableWages`]: createDollarWrapper(`${w.wages}`),
      [`${p}/writableOasdiWages`]: createDollarWrapper(`${w.oasdi ?? w.wages}`),
      [`${p}/writableMedicareWages`]: createDollarWrapper(`${w.wages}`),
      [`${p}/writableFederalWithholding`]: createDollarWrapper(`${w.withholding ?? 0}`),
    };
  }
  return out;
};

/** Form 8995 and Schedule SE questions answered so the return can be computed. Group-00 test SSNs. */
const readyForReturn = (...businessIds: string[]) => {
  let out: Record<string, unknown> = {
    '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
    '/qbiIsCooperativePatron': createBooleanWrapper(false),
    '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadChurchEmployeeIncome': createBooleanWrapper(false),
    '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(false),
    '/usesSeOptionalMethod': createBooleanWrapper(false),
    '/hasMinisterOrSeExemption': createBooleanWrapper(false),
    '/hasNotarySeExclusion': createBooleanWrapper(false),
    '/hadForm8919Wages': createBooleanWrapper(false),
    '/scheduleCIsQualifiedJointVenture': createBooleanWrapper(false),
    '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
    [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `900`, group: `00`, serial: `0001` }),
    [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `900`, group: `00`, serial: `0002` }),
  };
  for (const id of businessIds) {
    out[`/scheduleCBusinesses/#${id}/materiallyParticipates`] = createBooleanWrapper(true);
  }
  return out;
};

const B1 = `e1180000-0000-4000-8000-000000000001`;
const B2 = `e1180000-0000-4000-8000-000000000002`;
const W1 = `e1180000-0000-4000-8000-000000000011`;

const graph = (data: Record<string, unknown>) => {
  const { factGraph } = setupFactGraph(data as Parameters<typeof setupFactGraph>[0]);
  const get = (p: string) => factGraph.get(p as ConcretePath);
  return { get, str: (p: string) => get(p).get.toString() };
};

describe(`Per-spouse Schedule SE (#118)`, () => {
  it(`ordinary return with no Schedule C: SE tax is a complete $0 and the spouse-business knockout is complete and false`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/flowKnockoutScheduleCSpouseBusiness`,
    ];
    const { get, str } = graph(profile5AmtAnd8959);
    expect(get(`/selfEmploymentTax`).complete).toBe(true);
    expect(str(`/selfEmploymentTax`)).toBe(`0.00`);
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`0.00`);
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).complete).toBe(true);
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
  });

  it(`primary W-2 $180,000, spouse Schedule C $40,000: the primary's wages leave the spouse's base untouched`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerSeNetEarnings`,
      `/secondaryFilerSeRemainingSocialSecurityWageBase`,
      `/secondaryFilerSelfEmploymentTax`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/selfEmploymentTax`,
    ];
    const { get, str } = graph({
      ...mfj,
      ...w2s({ id: W1, owner: primaryFilerId, wages: 180000 }),
      ...businesses({ id: B1, owner: spouseId, gross: 40000 }),
    });
    // Line 4a: 40,000 x 0.9235 = 36,940
    expect(str(`/secondaryFilerSeNetEarnings`)).toBe(`36940.00`);
    // Line 9: 184,500 - 0 (the spouse has no wages of their own)
    expect(str(`/secondaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`184500.00`);
    // Line 10: round(36,940 x 0.124) = round(4,580.56) = 4,581; line 11: round(36,940 x 0.029) = round(1,071.26) = 1,071.
    // Line 12 = 5,652 (36,940 x 15.3% = 5,651.82 before rounding each line).
    expect(str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`4581.00`);
    expect(str(`/secondaryFilerSeMedicareTax`)).toBe(`1071.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`5652.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`0.00`);
    expect(str(`/selfEmploymentTax`)).toBe(`5652.00`);
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`2826.00`);
    // One spouse-owned business on a joint return does not stop.
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
  });

  it(`primary-owned $40,000 business with the primary's own $180,000 wages: base remaining $4,500, SE tax $1,629`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/primaryFilerSeRemainingSocialSecurityWageBase`, `/primaryFilerSelfEmploymentTax`];
    const { get, str } = graph({
      ...mfj,
      ...w2s({ id: W1, owner: primaryFilerId, wages: 180000 }),
      ...businesses({ id: B1, owner: primaryFilerId, gross: 40000 }),
    });
    expect(str(`/primaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`4500.00`);
    // 4,500 x 12.4% = 558; round(36,940 x 2.9%) = 1,071 (1,071.26); total 1,629 (1,629.26 before rounding)
    expect(str(`/primaryFilerSeSocialSecurityTax`)).toBe(`558.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`1629.00`);
    expect(str(`/selfEmploymentTax`)).toBe(`1629.00`);
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
  });

  it(`the spouse's own $180,000 wages reduce only the spouse's base`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerOasdiWagesTotal`,
      `/secondaryFilerSeRemainingSocialSecurityWageBase`,
      `/secondaryFilerSelfEmploymentTax`,
    ];
    const { str } = graph({
      ...mfj,
      ...w2s({ id: W1, owner: spouseId, wages: 180000 }),
      ...businesses({ id: B1, owner: spouseId, gross: 40000 }),
    });
    expect(str(`/secondaryFilerOasdiWagesTotal`)).toBe(`180000.00`);
    expect(str(`/primaryFilerOasdiWagesTotal`)).toBe(`0.00`);
    expect(str(`/secondaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`4500.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`1629.00`);
  });

  it(`both spouses with a Schedule C: two Schedules SE, Schedule 2 line 4 is the sum, Schedule 1 line 15 the sum of halves`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/actcSelfEmploymentAndOtherTaxes`,
    ];
    const { str } = graph({
      ...mfj,
      ...businesses({ id: B1, owner: primaryFilerId, gross: 10000 }, { id: B2, owner: spouseId, gross: 20000 }),
    });
    // Primary: 10,000 x 0.9235 = 9,235; round(1,145.14) = 1,145; round(267.815) = 268; line 12 1,413; line 13
    // round(706.50) = 707
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`707.00`);
    // Spouse: 20,000 x 0.9235 = 18,470; round(2,290.28) = 2,290; round(535.63) = 536; line 12 2,826; line 13 1,413
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    // Schedule 2 line 4 = 1,413 + 2,826; Schedule 1 line 15 = 707 + 1,413
    expect(str(`/selfEmploymentTax`)).toBe(`4239.00`);
    expect(str(`/line21OfSchedule2`)).toBe(`4239.00`);
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`2120.00`);
    expect(str(`/schedule1Line15`)).toBe(`2120.00`);
    // Schedule 8812 line 22 includes Schedule 1 line 15 as a whole-return figure
    expect(str(`/actcSelfEmploymentAndOtherTaxes`)).toBe(`2120.00`);
    // Form 8959 line 13 combines both Schedules SE line 6: 9,235 + 18,470
    expect(str(`/form8959Line13`)).toBe(`27705.00`);
  });

  it(`a spouse's Schedule C loss doesn't reduce the other spouse's SE income`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleCSecondaryFilerNetProfitOrLoss`,
      `/scheduleCPrimaryFilerNetProfitOrLoss`,
      `/form8959Line13`,
    ];
    const { str } = graph({
      ...mfj,
      ...businesses(
        { id: B1, owner: primaryFilerId, gross: 10000 },
        { id: B2, owner: spouseId, gross: 0, expenses: 3000 }
      ),
    });
    expect(str(`/scheduleCNetProfitOrLoss`)).toBe(`7000.00`);
    expect(str(`/scheduleCPrimaryFilerNetProfitOrLoss`)).toBe(`10000.00`);
    expect(str(`/scheduleCSecondaryFilerNetProfitOrLoss`)).toBe(`-3000.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`0.00`);
    expect(str(`/selfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/form8959Line13`)).toBe(`9235.00`);
  });

  it(`the $400 test is per spouse: a spouse with $300 net profit owes no SE tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/secondaryFilerSeTaxApplies`, `/secondaryFilerSeIncome`];
    const { get, str } = graph({
      ...mfj,
      ...businesses({ id: B1, owner: primaryFilerId, gross: 10000 }, { id: B2, owner: spouseId, gross: 300 }),
    });
    // 300 x 0.9235 = 277 (277.05), under $400
    expect(get(`/secondaryFilerSeTaxApplies`).get).toBe(false);
    expect(str(`/secondaryFilerSeIncome`)).toBe(`0.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`0.00`);
    expect(get(`/seTaxApplies`).get).toBe(true);
    expect(str(`/selfEmploymentTax`)).toBe(`1413.00`);
  });

  it(`MFJ, primary W-2 $80,000, spouse Schedule C $20,000: owes $1,851`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerSeReportedLine4a`,
      `/secondaryFilerSelfEmploymentTax`,
      `/agi`,
      `/form8995Line2`,
      `/form8995Line11`,
      `/form8995Line14`,
      `/qualifiedBusinessIncomeDeduction`,
      `/taxableIncome`,
      `/taxOnTaxableIncomeRegularRates`,
      `/totalTax`,
      `/balanceDue`,
    ];
    const { get, str } = graph({
      ...mfj,
      ...w2s({ id: W1, owner: primaryFilerId, wages: 80000, withholding: 8000 }),
      ...businesses({ id: B1, owner: spouseId, gross: 20000 }),
      ...readyForReturn(B1),
    });
    // Spouse Schedule SE. 20,000 x 0.9235 = 18,470. 26 U.S.C. 1402(a)(12).
    // Line 10: round(18,470 x 0.124) = round(2,290.28) = 2,290. 26 U.S.C. 1401(a).
    // Line 11: round(18,470 x 0.029) = round(535.63) = 536. 26 U.S.C. 1401(b)(1).
    // Line 12 = 2,826. Line 13 = round(1,413) = 1,413. 26 U.S.C. 164(f).
    expect(str(`/secondaryFilerSeReportedLine4a`)).toBe(`18470.00`);
    expect(str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`2290.00`);
    expect(str(`/secondaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`0.00`);
    // Schedule 1 line 3 is the spouse's Schedule C. Lines 15 and Schedule 2 line 4 are that spouse's SE lines.
    expect(str(`/schedule1Line3`)).toBe(`20000.00`);
    expect(str(`/schedule1Line15`)).toBe(`1413.00`);
    expect(str(`/schedule2Line4`)).toBe(`2826.00`);
    // AGI = 80,000 + 20,000 - 1,413 = 98,587.
    expect(str(`/agi`)).toBe(`98587.00`);
    // Standard deduction $32,200. Rev. Proc. 2025-32 §4.14. 98,587 - 32,200 = 66,387 before the QBI deduction.
    expect(str(`/standardDeduction`)).toBe(`32200.00`);
    // QBI = 20,000 - 1,413 = 18,587. 18,587 x 20% = 3,717.40. 66,387 x 20% = 13,277.40.
    // The form rounds each line to whole dollars, so line 5 is $3,717 and line 14 is $13,277. The deduction is $3,717.
    expect(str(`/form8995Line1iQbi`)).toBe(`18587.00`);
    expect(str(`/form8995Line2`)).toBe(`18587.00`);
    expect((18587 * 20) / 100).toBe(3717.4);
    expect(str(`/form8995Line5`)).toBe(`3717.00`);
    expect(str(`/form8995Line11`)).toBe(`66387.00`);
    expect((66387 * 20) / 100).toBe(13277.4);
    expect(str(`/form8995Line14`)).toBe(`13277.00`);
    expect(str(`/form8995Line15`)).toBe(`3717.00`);
    expect(str(`/qualifiedBusinessIncomeDeduction`)).toBe(`3717.00`);
    // Taxable income = 66,387 - 3,717 = 62,670.
    expect(str(`/taxableIncome`)).toBe(`62670.00`);
    // Tax Table midpoint of the $62,650-$62,700 bracket is $62,675. Rev. Proc. 2025-32 §4.01:
    // 10% of $24,800 = $2,480, plus 12% of ($62,675 - $24,800) = $4,545. Total $7,025.
    expect(str(`/roundedTaxableIncome`)).toBe(`62675.00`);
    expect(str(`/taxOnTaxableIncomeRegularRates`)).toBe(`7025.00`);
    expect(str(`/tentativeTaxFromTaxableIncome`)).toBe(`7025.00`);
    // Total tax = 7,025 + 2,826 = 9,851. Withholding $8,000. Owes 9,851 - 8,000 = 1,851.
    expect(str(`/totalTax`)).toBe(`9851.00`);
    expect(str(`/totalWithholding`)).toBe(`8000.00`);
    expect(str(`/balanceDue`)).toBe(`1851.00`);
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
  });

  it(`the spouse's Schedule SE wage base is only the spouse's own $180,000, and Form 8959 is $256`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerScheduleSELine8a`,
      `/secondaryFilerSeRemainingSocialSecurityWageBase`,
      `/secondaryFilerSelfEmploymentTax`,
      `/form8959Line7`,
      `/form8959Line13`,
      `/form8959Line18`,
    ];
    const spouseW2 = `e1180000-0000-4000-8000-000000000012`;
    const { str } = graph({
      ...mfj,
      ...w2s(
        { id: W1, owner: primaryFilerId, wages: 80000 },
        { id: spouseW2, owner: spouseId, wages: 180000 }
      ),
      ...businesses({ id: B1, owner: spouseId, gross: 20000 }),
      ...readyForReturn(B1),
    });
    // Boxes 1, 3, and 5 are each the stated wages. Under the $184,500 base they match, and Form 8959 line 1
    // uses Medicare wages (box 5).
    // Line 8a is the spouse's own $180,000, not $80,000 and not the pooled $260,000. 26 U.S.C. 1402(b)(1).
    // Line 9 = 184,500 - 180,000 = 4,500. Line 10 = round(4,500 x 0.124) = 558.
    // Line 11 = round(18,470 x 0.029) = 536. Line 12 = 1,094.
    // Using the primary's $80,000 would leave a $104,500 base and line 12 of $2,826.
    // Pooling both W-2s ($260,000) would leave no Social Security base and line 12 of $536.
    expect(str(`/secondaryFilerScheduleSELine8a`)).toBe(`180000.00`);
    expect(str(`/scheduleSELine8a`)).toBe(`80000.00`);
    expect(str(`/secondaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`4500.00`);
    expect(str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`558.00`);
    expect(str(`/secondaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`1094.00`);
    // 2026 Form 8959: Part I line 7 is the wage Additional Medicare Tax. Medicare wages $260,000 minus the
    // $250,000 MFJ threshold is $10,000 x 0.9% = $90. Part IV line 13 is combined Schedule SE line 6 ($18,470).
    // The threshold is fully used by wages, so line 18 is round(18,470 x 0.9%) = round(166.23) = $166.
    // The spec's "line 13 $166" and "Part II" are the older form layout. Line 12 equals line 7. Total $256.
    expect(str(`/form8959Line7`)).toBe(`90.00`);
    expect(str(`/form8959Line12`)).toBe(`90.00`);
    expect(str(`/form8959Line13`)).toBe(`18470.00`);
    expect(str(`/form8959Line18`)).toBe(`166.00`);
    expect(Number(str(`/form8959Line12`)) + Number(str(`/form8959Line18`))).toBe(256);
  });

  it(`MFJ, primary W-2 $50,000, spouse Schedule C A $32,000 and B $8,000: one spouse Schedule SE and two Form 8995 rows`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleCSpouseBusiness`,
      `/secondaryFilerSeReportedLine3`,
      `/secondaryFilerSeReportedLine4a`,
      `/secondaryFilerSeSocialSecurityTax`,
      `/secondaryFilerSeMedicareTax`,
      `/secondaryFilerSelfEmploymentTax`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/form8995Line1iQbi`,
      `/form8995Line1iiQbi`,
      `/form8995Line2`,
      `/form8995Line5`,
      `/form8995Line11`,
      `/agi`,
    ];
    const { get, str } = graph({
      ...mfj,
      ...w2s({ id: W1, owner: primaryFilerId, wages: 50000 }),
      ...businesses({ id: B1, owner: spouseId, gross: 32000 }, { id: B2, owner: spouseId, gross: 8000 }),
      ...readyForReturn(B1, B2),
      [`/scheduleCBusinesses/#${B1}/businessName`]: createStringWrapper(`Business A`),
      [`/scheduleCBusinesses/#${B2}/businessName`]: createStringWrapper(`Business B`),
    });
    expect(get(`/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
    expect(get(`/flowKnockoutScheduleCQualifiedJointVenture`).get).toBe(false);
    expect(get(`/flowKnockoutScheduleCCommunityProperty`).get).toBe(false);
    expect(get(`/secondaryFilerSeTaxApplies`).get).toBe(true);
    expect(get(`/primaryFilerSeTaxApplies`).get).toBe(false);
    // 2026 draft Instructions for Schedule SE, PDF p. 3: combined net earnings from all of that spouse's
    // businesses, on one Schedule SE. Line 3 = 32,000 + 8,000 = 40,000.
    expect(str(`/scheduleCSecondaryFilerNetProfitOrLoss`)).toBe(`40000.00`);
    expect(str(`/secondaryFilerSeReportedNetProfit`)).toBe(`40000.00`);
    expect(str(`/secondaryFilerSeReportedLine3`)).toBe(`40000.00`);
    // Line 4a: 40,000 × 0.9235 = 36,940. 26 U.S.C. 1402(a)(12).
    expect(str(`/secondaryFilerSeReportedLine4a`)).toBe(`36940.00`);
    // Line 10: round(36,940 × 0.124) = round(4,580.56) = 4,581. 26 U.S.C. 1401(a).
    // Line 11: round(36,940 × 0.029) = round(1,071.26) = 1,071. 26 U.S.C. 1401(b)(1).
    // Line 12 = 5,652. Line 13 = round(5,652 × 50%) = 2,826. 26 U.S.C. 164(f).
    expect(str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`4581.00`);
    expect(str(`/secondaryFilerSeMedicareTax`)).toBe(`1071.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`5652.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/primaryFilerSelfEmploymentTax`)).toBe(`0.00`);
    // Treas. Reg. 1.199A-3(b)(1)(vi). The smaller row's share is round(2,826 × 8,000 / 40,000) =
    // round(565.20) = 565. Business A takes the remainder, 2,826 − 565 = 2,261.
    // Column (c): 32,000 − 2,261 = 29,739 and 8,000 − 565 = 7,435. Line 2 = 40,000 − 2,826 = 37,174.
    expect(str(`/form8995Line1iName`)).toBe(`Business A`);
    expect(str(`/form8995Line1iQbi`)).toBe(`29739.00`);
    expect(str(`/form8995Line1iiName`)).toBe(`Business B`);
    expect(str(`/form8995Line1iiQbi`)).toBe(`7435.00`);
    expect(str(`/form8995Line2`)).toBe(`37174.00`);
    // 37,174 × 20% = 7,434.80. Form 8995 line 5 keeps the existing half-up round, so the stored line is $7,435.
    expect((37174 * 20) / 100).toBe(7434.8);
    expect(str(`/form8995Line5`)).toBe(`7435.00`);
    // AGI = 50,000 + 40,000 − 2,826 = 87,174. Standard deduction $32,200 (Rev. Proc. 2025-32 §4.14).
    // Taxable income before the QBI deduction = 87,174 − 32,200 = 54,974.
    expect(str(`/agi`)).toBe(`87174.00`);
    expect(str(`/standardDeduction`)).toBe(`32200.00`);
    expect(str(`/form8995Line11`)).toBe(`54974.00`);
  });

  /**
   * Spouse Schedule C $300 and spouse church employee income. 2026 Schedule SE, PDF p. 1, lines 4c, 5a, 5b,
   * and 6, and line 7 $184,500. 26 U.S.C. 1402(a)(12), 1402(b)(2), 1402(j)(2)(B), and 3121(w)(1).
   * 2026 Instructions for Schedule SE, PDF p. 1 ($108.28) and PDF p. 3 (enter -0- on line 4c and go to line 5a).
   */
  it(`spouse church employee income is on the spouse's Schedule SE`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerSeReportedLine4a`,
      `/secondaryFilerSeReportedLine4c`,
      `/secondaryFilerSeLine5a`,
      `/secondaryFilerSeLine5b`,
      `/secondaryFilerSeIncome`,
      `/secondaryFilerScheduleSELine8a`,
      `/secondaryFilerSeRemainingSocialSecurityWageBase`,
      `/secondaryFilerSeSocialSecurityTax`,
      `/secondaryFilerSeMedicareTax`,
      `/secondaryFilerSelfEmploymentTax`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/secondaryFilerSeTaxApplies`,
      `/flowKnockoutScheduleSEOutOfScope`,
    ];
    const w2 = `e1180000-0000-4000-8000-000000000021`;
    const spouseSe = (church: string, oasdi: string) =>
      graph({
        ...mfj,
        ...w2s({ id: w2, owner: spouseId, wages: 20000 }),
        [`/formW2s/#${w2}/writableOasdiWages`]: createDollarWrapper(oasdi),
        ...businesses({ id: B1, owner: spouseId, gross: 300 }),
        ...readyForReturn(B1),
        '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(true),
        '/secondaryFilerChurchEmployeeIncome': createDollarWrapper(church),
      });

    // Line 4a = round(300 × 0.9235) = 277, under $400, so line 4c is 0. Line 5b = 20,000 × 0.9235 = 18,470.
    // Line 6 = 18,470. Line 9 = 184,500. Line 10 = round(18,470 × 0.124) = 2,290.
    // Line 11 = round(18,470 × 0.029) = 536. Line 12 = 2,826. Line 13 = 1,413.
    const base = spouseSe(`20000.00`, `0.00`);
    expect(base.str(`/secondaryFilerSeReportedLine4a`)).toBe(`277.00`);
    expect(base.str(`/secondaryFilerSeReportedLine4c`)).toBe(`0.00`);
    expect(base.str(`/secondaryFilerSeLine5a`)).toBe(`20000.00`);
    expect(base.str(`/secondaryFilerSeLine5b`)).toBe(`18470.00`);
    expect(base.str(`/secondaryFilerSeIncome`)).toBe(`18470.00`);
    expect(base.str(`/secondaryFilerScheduleSELine8a`)).toBe(`0.00`);
    expect(base.str(`/secondaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`184500.00`);
    expect(base.str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`2290.00`);
    expect(base.str(`/secondaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(base.str(`/secondaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(base.str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(base.get(`/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    expect(base.str(`/primaryFilerSeLine5a`)).toBe(`0.00`);

    // Box 3 $184,000 leaves $500 of the $184,500 wage base. Line 10 = round(500 × 0.124) = 62.
    // Line 12 = 62 + 536 = 598. Line 13 = round(598 × 50%) = 299.
    const capped = spouseSe(`20000.00`, `184000.00`);
    expect(capped.str(`/secondaryFilerScheduleSELine8a`)).toBe(`184000.00`);
    expect(capped.str(`/secondaryFilerSeRemainingSocialSecurityWageBase`)).toBe(`500.00`);
    expect(capped.str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`62.00`);
    expect(capped.str(`/secondaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(capped.str(`/secondaryFilerSelfEmploymentTax`)).toBe(`598.00`);
    expect(capped.str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`299.00`);

    // Round the product to cents before the $100 test. $108.28 × 0.9235 = $99.9966, which rounds to
    // $100.00, so line 5b prints $100. Line 10 = 12, line 11 = 3, line 12 = 15, line 13 = 8.
    const floor = spouseSe(`108.28`, `0.00`);
    expect(floor.str(`/secondaryFilerSeLine5b`)).toBe(`100.00`);
    expect(floor.str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`12.00`);
    expect(floor.str(`/secondaryFilerSeMedicareTax`)).toBe(`3.00`);
    expect(floor.str(`/secondaryFilerSelfEmploymentTax`)).toBe(`15.00`);
    expect(floor.str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`8.00`);
    expect(floor.get(`/secondaryFilerSeTaxApplies`).get).toBe(true);

    // $108.27 × 0.9235 = $99.987, which rounds to $99.99. That is under $100, so line 5b is 0.
    // Line 4c is under $400, so there is no spouse Schedule SE.
    const under = spouseSe(`108.27`, `0.00`);
    expect(under.str(`/secondaryFilerSeLine5b`)).toBe(`0.00`);
    expect(under.get(`/secondaryFilerSeTaxApplies`).get).toBe(false);
    expect(under.str(`/secondaryFilerSelfEmploymentTax`)).toBe(`0.00`);
  });

  it(`a spouse church W-2 with no other SE income uses the spouse's lines 5a and 5b`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/secondaryFilerChurchEmployeeQuestionsApply`,
      `/askSecondaryFilerChurchEmployeeIncome`,
      `/secondaryFilerSeLine5a`,
      `/secondaryFilerSeLine5b`,
      `/secondaryFilerSeSocialSecurityTax`,
      `/secondaryFilerSeMedicareTax`,
      `/secondaryFilerSelfEmploymentTax`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/primaryFilerSeLine5a`,
      `/selfEmploymentTax`,
      `/scheduleCSectionIsComplete`,
    ];
    // Same pins as a primary filer whose only SE income is a church W-2, on the spouse's Schedule SE.
    // 26 U.S.C. 3121(w)(1), 1402(j)(2)(B). No Schedule C.
    const w2 = `e1180000-0000-4000-8000-000000000022`;
    const { get, str } = graph({
      ...mfj,
      ...w2s({ id: w2, owner: spouseId, wages: 20000, oasdi: 0 }),
      '/hadSelfEmploymentIncome': createBooleanWrapper(false),
      '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(true),
      '/secondaryFilerChurchEmployeeIncome': createDollarWrapper(`20000.00`),
    });
    expect(get(`/scheduleSEOutOfScopeQuestionsApply`).get).toBe(false);
    expect(get(`/secondaryFilerChurchEmployeeQuestionsApply`).get).toBe(true);
    expect(get(`/askSecondaryFilerChurchEmployeeIncome`).get).toBe(true);
    expect(str(`/primaryFilerSeLine5a`)).toBe(`0.00`);
    expect(str(`/secondaryFilerSeLine5a`)).toBe(`20000.00`);
    expect(str(`/secondaryFilerSeLine5b`)).toBe(`18470.00`);
    expect(str(`/secondaryFilerSeReportedLine4c`)).toBe(`0.00`);
    expect(str(`/secondaryFilerSeIncome`)).toBe(`18470.00`);
    expect(str(`/secondaryFilerSeSocialSecurityTax`)).toBe(`2290.00`);
    expect(str(`/secondaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(str(`/secondaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/selfEmploymentTax`)).toBe(`2826.00`);
    expect(str(`/deductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(get(`/scheduleCSectionIsComplete`).get).toBe(true);
    expect(get(`/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
  });
});
