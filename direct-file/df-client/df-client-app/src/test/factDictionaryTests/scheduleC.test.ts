import { describe, it, expect } from 'vitest';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDollarWrapper,
  createEinWrapper,
  createEnumWrapper,
  createPersistenceWrapper,
  createStringWrapper,
  createTinWrapper,
  createDayWrapper,
} from '../persistenceWrappers.js';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { setupFactGraph } from '../setupFactGraph.js';
import { baseFilerData, filerWithW2NoDeductionsNoCreditsBaseData } from '../testData.js';

/**
 * Schedule C + SE vertical slice proof scenarios.
 * Cites: IRC § 1401, § 164(f); SSA CBB 2026 $184,500; Schedule SE 92.35%.
 * See docs/tax/IMPLEMENTATION-SCHEDULE-C.md
 */
export const primaryFilerId = `959c03d1-af4a-447f-96aa-d19397048a44`;
export const spouseId = `859c03d1-af4a-447f-96aa-d19397048a48`;
const businessId = `a59c03d1-af4a-447f-96aa-d19397048a01`;

/** Minimal complete-return base (no W-2s) so /totalIncome and /totalTax can complete. */
const completeBaseNoW2 = {
  ...Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s/`))
  ),
  '/formW2s': createCollectionWrapper([]),
};

const baseSingle = {
  [`/filers/#${primaryFilerId}/firstName`]: createStringWrapper(`Test`),
  '/filers': createCollectionWrapper([primaryFilerId, spouseId]),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1987-01-01`),
  [`/filers/#${primaryFilerId}/isBlind`]: createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/isPrimaryFiler`]: createBooleanWrapper(true),
  [`/filers/#${spouseId}/isPrimaryFiler`]: createBooleanWrapper(false),
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`),
  [`/filers/#${primaryFilerId}/isUsCitizenFullYear`]: createBooleanWrapper(true),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `555`, group: `55`, serial: `5555` }),
};

describe(`Schedule C + SE tax (TY2026 vertical slice)`, () => {
  it(`Scenario A: $8,000 net → SE tax $1,130 and §164(f) half $565`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleCNetProfitOrLoss`,
      `/seNetEarningsFromSelfEmployment`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
    ];
    const { factGraph } = setupFactGraph({
      ...baseSingle,
      '/hadSelfEmploymentIncome': createBooleanWrapper(true),
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
      '/qbiIsCooperativePatron': createBooleanWrapper(false),
      '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Gig Work`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`10000`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`2000`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    });

    expect(factGraph.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`8000.00`);
    // round(8000 * 0.9235) = 7388
    expect(factGraph.get(`/seNetEarningsFromSelfEmployment` as ConcretePath).get.toString()).toBe(`7388.00`);
    // SS round(7388*0.124)=916; Medicare round(7388*0.029)=214; total 1130
    expect(factGraph.get(`/selfEmploymentTax` as ConcretePath).get.toString()).toBe(`1130.00`);
    expect(factGraph.get(`/deductibleSelfEmploymentTax` as ConcretePath).get.toString()).toBe(`565.00`);
  });

  it(`Scenario B: net earnings under $400 → no SE tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/seTaxApplies`, `/selfEmploymentTax`, `/deductibleSelfEmploymentTax`];
    const { factGraph } = setupFactGraph({
      ...baseSingle,
      '/hadSelfEmploymentIncome': createBooleanWrapper(true),
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
      '/qbiIsCooperativePatron': createBooleanWrapper(false),
      '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Tiny Gig`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`500`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`200`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    });
    // net 300 → NESE round(277.05)=277 < 400
    expect(factGraph.get(`/seTaxApplies` as ConcretePath).get).toBe(false);
    expect(factGraph.get(`/selfEmploymentTax` as ConcretePath).get.toString()).toBe(`0.00`);
    expect(factGraph.get(`/deductibleSelfEmploymentTax` as ConcretePath).get.toString()).toBe(`0.00`);
  });

  it(`Scenario C: Schedule C loss flows; no SE tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleCNetProfitOrLoss`, `/selfEmploymentTax`];
    const { factGraph } = setupFactGraph({
      ...baseSingle,
      '/hadSelfEmploymentIncome': createBooleanWrapper(true),
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
      '/qbiIsCooperativePatron': createBooleanWrapper(false),
      '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Loss Biz`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`1000`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`1500`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    });
    expect(factGraph.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`-500.00`);
    expect(factGraph.get(`/selfEmploymentTax` as ConcretePath).get.toString()).toBe(`0.00`);
  });

  // #87: Form 8995 QBI deduction scenarios are in form8995.test.ts.

  it(`W-2-only: no Schedule C → zero SE tax`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleCNetProfitOrLoss`, `/selfEmploymentTax`, `/deductibleSelfEmploymentTax`];
    const { factGraph } = setupFactGraph({
      ...baseSingle,
      '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    });
    expect(factGraph.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`0.00`);
    expect(factGraph.get(`/selfEmploymentTax` as ConcretePath).get.toString()).toBe(`0.00`);
    expect(factGraph.get(`/deductibleSelfEmploymentTax` as ConcretePath).get.toString()).toBe(`0.00`);
  });
  it(`Wiring: $60,000 net → Sch 1 line 3, §164(f) adjustment, Sch 2 line 21, Form 1040 line 24`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/totalIncome`,
      `/adjustmentsToIncome`,
      `/agi`,
      `/line21OfSchedule2`,
      `/totalTax`,
      `/earnedIncomeWithAllCombatPay`,
      `/flowKnockoutScheduleCEarnedIncomeCredits`,
    ];
    const { factGraph } = setupFactGraph({
      ...completeBaseNoW2,
      '/hadSelfEmploymentIncome': createBooleanWrapper(true),
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
      '/qbiIsCooperativePatron': createBooleanWrapper(false),
      '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Consulting`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`70000`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`10000`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    });
    const get = (p: string) => factGraph.get(p as ConcretePath);
    // NESE round(60000 * 0.9235) = 55410; SS round(55410 * 0.124) = 6871; HI round(55410 * 0.029) = 1607
    expect(get(`/selfEmploymentTax`).get.toString()).toBe(`8478.00`);
    expect(get(`/deductibleSelfEmploymentTax`).get.toString()).toBe(`4239.00`);
    // Schedule 1 line 3 → Form 1040 line 8 → total income
    expect(get(`/totalIncome`).get.toString()).toBe(`60000.00`);
    expect(get(`/totalIncome`).complete).toBe(true);
    // Schedule 1 line 15 (§164(f)) → adjustments → AGI
    expect(get(`/adjustmentsToIncome`).get.toString()).toBe(`4239.00`);
    expect(get(`/agi`).get.toString()).toBe(`55761.00`);
    // Schedule 2 line 21 → Form 1040 line 23 → line 24
    expect(get(`/line21OfSchedule2`).get.toString()).toBe(`8478.00`);
    const incomeTaxAfterCredits = Number(get(`/taxLessNonRefundableCredits`).get.toString());
    expect(Number(get(`/totalTax`).get.toString())).toBe(incomeTaxAfterCredits + 8478);
    expect(get(`/totalTax`).complete).toBe(true);
    // ACTC earned income (Sch 8812 line 18a): net profit − deductible SE tax
    expect(get(`/earnedIncomeWithAllCombatPay`).get.toString()).toBe(`55761.00`);
    // Single, no children, AGI above EITC limit → no knockout
    expect(get(`/flowKnockoutScheduleCEarnedIncomeCredits`).get).toBe(false);
  });

  it(`EITC gig filer: $8,000 profit adds $7,435 earned income and no longer knocks out (#117)`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleCEarnedIncomeCredits`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/earnedIncomeCredit`,
    ];
    const { factGraph } = setupFactGraph({
      ...completeBaseNoW2,
      ...baseFilerData,
      '/formW2s': createCollectionWrapper([]),
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1995-01-01`),
      '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
      '/eitcQcOfAnother': createBooleanWrapper(false),
      '/eitcHadImproperClaims': createBooleanWrapper(false),
      '/hadSelfEmploymentIncome': createBooleanWrapper(true),
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
      '/qbiIsCooperativePatron': createBooleanWrapper(false),
      '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Gig Work`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`10000`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`2000`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
    });
    const eitcQualified = factGraph.get(`/eitcQualified` as ConcretePath);
    const knockout = factGraph.get(`/flowKnockoutScheduleCEarnedIncomeCredits` as ConcretePath);
    expect(eitcQualified.get).toBe(true);
    expect(knockout.complete).toBe(true);
    expect(knockout.get).toBe(false);
    // EIC Worksheet B line 1e (Form 1040 instructions (2025), PDF p. 47): 8,000 - 565 = 7,435
    expect(factGraph.get(`/eitcEarnedIncomeWithoutCombatPay` as ConcretePath).get.toString()).toBe(`7435.00`);
    // No qualifying child: EIC Table row $7,400-$7,450, 7.65% of the $7,425 midpoint = $568
    // (26 U.S.C. 32(b)(1); Rev. Proc. 2025-32 sec. 4.06, p. 15)
    expect(factGraph.get(`/earnedIncomeCredit` as ConcretePath).get.toString()).toBe(`568.00`);
  });

  it(`Unset collection: "no" → $0 complete; "yes" with no businesses → incomplete (no silent zero)`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleCNetProfitOrLoss`];
    const no = setupFactGraph({ ...baseSingle, '/hadSelfEmploymentIncome': createBooleanWrapper(false) }).factGraph;
    expect(no.get(`/scheduleCNetProfitOrLoss` as ConcretePath).complete).toBe(true);
    expect(no.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`0.00`);
    const yes = setupFactGraph({ ...baseSingle, '/hadSelfEmploymentIncome': createBooleanWrapper(true) }).factGraph;
    expect(yes.get(`/scheduleCNetProfitOrLoss` as ConcretePath).complete).toBe(false);
  });
  it(`More than one spouse-owned business on a joint return is allowed; a non-joint return, a QJV without one Schedule C each, or community property still stop`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleCSpouseBusiness`,
      `/flowKnockoutScheduleCQualifiedJointVenture`,
      `/flowKnockoutScheduleCCommunityProperty`,
    ];
    const second = `a59c03d1-af4a-447f-96aa-d19397048a02`;
    const mk = (owners: string[], extra: Record<string, unknown> = {}) =>
      setupFactGraph({
        ...baseSingle,
        '/filingStatus': createEnumWrapper(`marriedFilingJointly`, `/filingStatusOptions`),
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
        '/qbiIsCooperativePatron': createBooleanWrapper(false),
        '/scheduleCBusinesses': createCollectionWrapper(owners.map((_, i) => (i === 0 ? businessId : second))),
        ...Object.assign(
          {},
          ...owners.map((owner, i) => {
            const id = i === 0 ? businessId : second;
            return {
              [`/scheduleCBusinesses/#${id}/filer`]: createCollectionItemWrapper(owner),
              [`/scheduleCBusinesses/#${id}/businessName`]: createStringWrapper(`Biz`),
              [`/scheduleCBusinesses/#${id}/writableGrossReceipts`]: createDollarWrapper(`5000`),
              [`/scheduleCBusinesses/#${id}/writableTotalExpenses`]: createDollarWrapper(`0`),
              [`/scheduleCBusinesses/#${id}/materiallyParticipates`]: createBooleanWrapper(true),
            };
          })
        ),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
        ...extra,
      }).factGraph;
    const one = mk([spouseId]);
    expect(one.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(false);
    expect(one.get(`/flowKnockoutScheduleCQualifiedJointVenture` as ConcretePath).complete).toBe(true);
    expect(one.get(`/flowKnockoutScheduleCQualifiedJointVenture` as ConcretePath).get).toBe(false);
    expect(one.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).complete).toBe(true);
    expect(one.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).get).toBe(false);
    expect(mk([primaryFilerId]).get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(false);
    const two = mk([spouseId, spouseId]);
    expect(two.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(false);
    expect(two.get(`/flowKnockoutScheduleCQualifiedJointVenture` as ConcretePath).get).toBe(false);
    expect(two.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).get).toBe(false);
    const notJoint = mk([spouseId], {
      '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`),
    });
    expect(notJoint.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(true);
    const notJointTwo = mk([spouseId, spouseId], {
      '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`),
    });
    expect(notJointTwo.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(true);
    const qjv = mk([spouseId], { '/scheduleCIsQualifiedJointVenture': createBooleanWrapper(true) });
    expect(qjv.get(`/flowKnockoutScheduleCQualifiedJointVenture` as ConcretePath).get).toBe(true);
    expect(qjv.get(`/scheduleCQjvReasonNotOneEach` as ConcretePath).get).toBe(true);
    const qjvTwo = mk([spouseId, spouseId], { '/scheduleCIsQualifiedJointVenture': createBooleanWrapper(true) });
    expect(qjvTwo.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(false);
    expect(qjvTwo.get(`/scheduleCQjvReasonSecondBusiness` as ConcretePath).get).toBe(true);
    expect(qjvTwo.get(`/flowKnockoutScheduleCQualifiedJointVenture` as ConcretePath).get).toBe(true);
    const community = mk([spouseId], {
      '/filerResidenceAndIncomeState': createEnumWrapper(`ca`, `/scopedStateOptions`),
    });
    expect(community.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).get).toBe(true);
    const communityTwo = mk([spouseId, spouseId], {
      '/filerResidenceAndIncomeState': createEnumWrapper(`ca`, `/scopedStateOptions`),
    });
    expect(communityTwo.get(`/flowKnockoutScheduleCSpouseBusiness` as ConcretePath).get).toBe(false);
    expect(communityTwo.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).get).toBe(true);
    const communityPrimary = mk([primaryFilerId, primaryFilerId], {
      '/filerResidenceAndIncomeState': createEnumWrapper(`ca`, `/scopedStateOptions`),
    });
    expect(communityPrimary.get(`/flowKnockoutScheduleCCommunityProperty` as ConcretePath).get).toBe(false);
  });

  // Additional Medicare Tax on SE income; the threshold is reduced by Medicare wages.
  describe(`Form 8959 Part IV (#82, 2026 draft lines 13-18)`, () => {
    // 26 U.S.C. 1401(b)(2)(A): 0.9% on SE income above $200,000 (single) / $250,000 (MFJ) / $125,000 (MFS);
    // 1401(b)(2)(B): threshold reduced (not below zero) by FICA wages.
    // https://www.law.cornell.edu/uscode/text/26/1401#b_2
    const w2Id = `b59c03d1-af4a-447f-96aa-d19397048a02`;
    const mk = (filingStatus: string, medicareWages: string, grossReceipts: string) =>
      setupFactGraph({
        ...baseSingle,
        '/filingStatus': createEnumWrapper(filingStatus, `/filingStatusOptions`),
        '/formW2s': createCollectionWrapper([w2Id]),
        [`/formW2s/#${w2Id}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/formW2s/#${w2Id}/writableWages`]: createDollarWrapper(medicareWages),
        [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(medicareWages),
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
        '/qbiIsCooperativePatron': createBooleanWrapper(false),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`/scheduleCBusinesses/#${businessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Consulting`),
        [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(grossReceipts),
        [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;

    it(`single, $150,000 Medicare wages + $100,000 profit → $381 (0.9% of 92,350 − 50,000)`, ({ task }) => {
      task.meta.testedFactPaths = [`/form8959Line13`, `/form8959Line16`, `/form8959Line17`, `/form8959Line18`];
      const fg = mk(`single`, `150000`, `100000`);
      expect(fg.get(`/seNetEarningsFromSelfEmployment` as ConcretePath).get.toString()).toBe(`92350.00`);
      expect(fg.get(`/form8959Line13` as ConcretePath).get.toString()).toBe(`92350.00`);
      expect(fg.get(`/form8959Line16` as ConcretePath).get.toString()).toBe(`50000.00`);
      expect(fg.get(`/form8959Line17` as ConcretePath).get.toString()).toBe(`42350.00`);
      // 42,350 × 0.009 = 381.15 → 381
      expect(fg.get(`/form8959Line18` as ConcretePath).get.toString()).toBe(`381.00`);
      expect(fg.get(`/line11AdditionalMedicareTax` as ConcretePath).get.toString()).toBe(`381.00`);
      expect(fg.get(`/flowKnockoutForm8959Unsupported` as ConcretePath).get).toBe(false);
    });

    it(`single, $150,000 Medicare wages + $50,000 profit → $0 (150,000 + 46,175 < 200,000)`, ({ task }) => {
      task.meta.testedFactPaths = [`/form8959Line18`];
      const fg = mk(`single`, `150000`, `50000`);
      expect(fg.get(`/seNetEarningsFromSelfEmployment` as ConcretePath).get.toString()).toBe(`46175.00`);
      expect(fg.get(`/form8959Line18` as ConcretePath).get.toString()).toBe(`0.00`);
    });

    it(`MFJ uses the $250,000 threshold: $150,000 wages + $100,000 profit → $0; + $120,000 profit → $97`, ({
      task,
    }) => {
      task.meta.testedFactPaths = [`/form8959Line18`];
      const under = mk(`marriedFilingJointly`, `150000`, `100000`);
      expect(under.get(`/form8959Line18` as ConcretePath).get.toString()).toBe(`0.00`);
      // 150,000 + round(120,000 × 0.9235) = 150,000 + 110,820; line 12 = 110,820 − 100,000 = 10,820; × 0.009 = 97.38
      const over = mk(`marriedFilingJointly`, `150000`, `120000`);
      expect(over.get(`/form8959Line17` as ConcretePath).get.toString()).toBe(`10820.00`);
      expect(over.get(`/form8959Line18` as ConcretePath).get.toString()).toBe(`97.00`);
    });
  });

  describe(`Schedule SE line 8: W-2 box 7 tips reduce the remaining Social Security wage base (#24)`, () => {
    // 26 U.S.C. 1402(b)(1); Schedule SE line 8a = W-2 boxes 3 + 7; TY2026 base $184,500 (SSA CBB).
    const w2Id = `b59c03d1-af4a-447f-96aa-d19397048a03`;
    const mk = (oasdiWages: string, oasdiTips: string | null, grossReceipts: string) =>
      setupFactGraph({
        ...baseSingle,
        '/formW2s': createCollectionWrapper([w2Id]),
        [`/formW2s/#${w2Id}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/formW2s/#${w2Id}/writableWages`]: createDollarWrapper(oasdiWages),
        [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(oasdiWages),
        ...(oasdiTips === null ? {} : { [`/formW2s/#${w2Id}/writableOasdiTips`]: createDollarWrapper(oasdiTips) }),
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
        '/qbiIsCooperativePatron': createBooleanWrapper(false),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`/scheduleCBusinesses/#${businessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Consulting`),
        [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(grossReceipts),
        [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;

    it(`Review case: $150,000 box 3 + $20,000 box 7 + $40,000 profit → SS portion $1,798 (was $4,278)`, ({ task }) => {
      task.meta.testedFactPaths = [
        `/primaryFilerOasdiTipsTotal`,
        `/primaryFilerSeRemainingSocialSecurityWageBase`,
        `/primaryFilerSeSocialSecurityTaxableEarnings`,
        `/primaryFilerSeSocialSecurityTax`,
      ];
      const fg = mk(`150000`, `20000`, `40000`);
      expect(fg.get(`/seNetEarningsFromSelfEmployment` as ConcretePath).get.toString()).toBe(`36940.00`);
      expect(fg.get(`/primaryFilerOasdiTipsTotal` as ConcretePath).get.toString()).toBe(`20000.00`);
      // 184,500 − 150,000 − 20,000 = 14,500
      expect(fg.get(`/primaryFilerSeRemainingSocialSecurityWageBase` as ConcretePath).get.toString()).toBe(`14500.00`);
      expect(fg.get(`/primaryFilerSeSocialSecurityTaxableEarnings` as ConcretePath).get.toString()).toBe(`14500.00`);
      // 14,500 × 12.4% = 1,798
      expect(fg.get(`/primaryFilerSeSocialSecurityTax` as ConcretePath).get.toString()).toBe(`1798.00`);
    });

    it(`no tips: $150,000 box 3 + $40,000 profit → unchanged behavior, SS portion $4,278`, ({ task }) => {
      task.meta.testedFactPaths = [
        `/primaryFilerSeRemainingSocialSecurityWageBase`,
        `/primaryFilerSeSocialSecurityTax`,
      ];
      const fg = mk(`150000`, null, `40000`);
      expect(fg.get(`/primaryFilerSeRemainingSocialSecurityWageBase` as ConcretePath).get.toString()).toBe(`34500.00`);
      // min(36,940, 34,500) × 12.4% = 4,278
      expect(fg.get(`/primaryFilerSeSocialSecurityTax` as ConcretePath).get.toString()).toBe(`4278.00`);
    });

    it(`header lines A through F stay incomplete until answered, then print the answered values`, ({ task }) => {
      // 2026 draft Instructions for Schedule C, PDF p. 4 Lines A, B, and D, and PDF p. 5 Lines E and F.
      // 26 U.S.C. 446(c). PA-40 C (EX) 03-26 uses the same activity, code, EIN, and address.
      task.meta.testedFactPaths = [
        `/scheduleCBusinesses/*/lineAPrincipalBusiness`,
        `/scheduleCBusinesses/*/lineDEmployerIdNumber`,
        `/scheduleCBusinesses/*/lineEStreet`,
        `/scheduleCBusinesses/*/accountingMethodIsOther`,
        `/scheduleCBusinesses/*/headerIsComplete`,
        `/scheduleCHeaderBlocksSection`,
        `/flowKnockoutScheduleCOutOfScope`,
      ];
      const b = `/scheduleCBusinesses/#${businessId}`;
      const open = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
        '/qbiIsCooperativePatron': createBooleanWrapper(false),
        '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
        '/hadChurchEmployeeIncome': createBooleanWrapper(false),
        '/usesSeOptionalMethod': createBooleanWrapper(false),
        '/hasMinisterOrSeExemption': createBooleanWrapper(false),
        '/hasNotarySeExclusion': createBooleanWrapper(false),
        '/hadForm8919Wages': createBooleanWrapper(false),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`${b}/businessName`]: createStringWrapper(`Gig Work`),
        [`${b}/writableGrossReceipts`]: createDollarWrapper(`1000`),
        [`${b}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`${b}/materiallyParticipates`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;
      const read = (path: string) => open.get(path as ConcretePath);
      expect(read(`${b}/headerIsComplete`).get).toBe(false);
      expect(read(`${b}/lineAPrincipalBusiness`).complete).toBe(false);
      expect(read(`${b}/lineDEmployerIdNumber`).complete).toBe(false);
      expect(read(`${b}/accountingMethodIsCash`).get).toBe(false);
      expect(read(`/scheduleCHeaderBlocksSection`).get).toBe(true);
      expect(read(`/scheduleCSectionIsComplete`).get).toBe(false);

      const filled = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
        '/qbiIsCooperativePatron': createBooleanWrapper(false),
        '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
        '/hadChurchEmployeeIncome': createBooleanWrapper(false),
        '/usesSeOptionalMethod': createBooleanWrapper(false),
        '/hasMinisterOrSeExemption': createBooleanWrapper(false),
        '/hasNotarySeExclusion': createBooleanWrapper(false),
        '/hadForm8919Wages': createBooleanWrapper(false),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`${b}/businessName`]: createStringWrapper(`Gig Work`),
        [`${b}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
        [`${b}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
        [`${b}/principalBusinessCode`]: createStringWrapper(`541213`),
        [`${b}/hasEmployerIdNumber`]: createBooleanWrapper(true),
        [`${b}/employerIdNumber`]: createEinWrapper(`12`, `3456789`),
        [`${b}/businessConductedAtHome`]: createBooleanWrapper(false),
        [`${b}/businessAddress`]: createPersistenceWrapper(`gov.irs.factgraph.persisters.AddressWrapper`, {
          streetAddress: `200 Market`,
          streetAddressLine2: `Suite 4`,
          city: `Harrisburg`,
          postalCode: `17101`,
          stateOrProvence: `PA`,
          country: ``,
        }),
        [`${b}/accountingMethod`]: createEnumWrapper(`cash`, `/scheduleCAccountingMethodOptions`),
        [`${b}/startedOrAcquiredThisYear`]: createBooleanWrapper(false),
        [`${b}/madePaymentsRequiringForm1099`]: createBooleanWrapper(false),
        [`${b}/writableGrossReceipts`]: createDollarWrapper(`1000`),
        [`${b}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`${b}/materiallyParticipates`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;
      const got = (path: string) => filled.get(path as ConcretePath);
      expect(got(`${b}/lineAPrincipalBusiness`).get).toBe(`Consulting Tax preparation`);
      expect(got(`${b}/lineDEmployerIdNumber`).get).toBe(`12-3456789`);
      expect(got(`${b}/lineEStreet`).get).toBe(`200 Market`);
      expect(got(`${b}/lineEApt`).get).toBe(`Suite 4`);
      expect(got(`${b}/lineECity`).get).toBe(`Harrisburg`);
      expect(got(`${b}/lineEState`).get).toBe(`PA`);
      expect(got(`${b}/lineEZip`).get).toBe(`17101`);
      expect(got(`${b}/accountingMethodIsCash`).get).toBe(true);
      expect(got(`${b}/accountingMethodIsOther`).get).toBe(false);
      expect(got(`${b}/headerIsComplete`).get).toBe(true);
      expect(got(`/scheduleCHeaderBlocksSection`).get).toBe(false);
      expect(got(`/flowKnockoutScheduleCOutOfScope`).get).toBe(false);

      const atHome = setupFactGraph({
        ...baseSingle,
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`${b}/hasEmployerIdNumber`]: createBooleanWrapper(false),
        [`${b}/businessConductedAtHome`]: createBooleanWrapper(true),
        [`${b}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
        [`${b}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
        [`${b}/principalBusinessCode`]: createStringWrapper(`541213`),
        [`${b}/accountingMethod`]: createEnumWrapper(`accrual`, `/scheduleCAccountingMethodOptions`),
      }).factGraph;
      expect(atHome.get(`${b}/lineDEmployerIdNumber` as ConcretePath).get).toBe(``);
      expect(atHome.get(`${b}/lineEStreet` as ConcretePath).get).toBe(``);
      expect(atHome.get(`${b}/accountingMethodIsAccrual` as ConcretePath).get).toBe(true);
      expect(atHome.get(`${b}/accountingMethodIsOther` as ConcretePath).get).toBe(false);

      const offChart = setupFactGraph({
        ...baseSingle,
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
      }).factGraph;
      const codePath = `${b}/principalBusinessCode` as ConcretePath;
      offChart.set(codePath, `000000`);
      expect(offChart.save().limitViolations.filter((v) => v.factPath === codePath).length).toBe(1);
      expect(offChart.get(codePath).complete).toBe(false);
      offChart.set(codePath, `541213`);
      expect(offChart.save().limitViolations.filter((v) => v.factPath === codePath).length).toBe(0);
      expect(offChart.get(codePath).get).toBe(`541213`);

      const other = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        [`${b}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
        [`${b}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
        [`${b}/principalBusinessCode`]: createStringWrapper(`541213`),
        [`${b}/hasEmployerIdNumber`]: createBooleanWrapper(false),
        [`${b}/businessConductedAtHome`]: createBooleanWrapper(true),
        [`${b}/accountingMethod`]: createEnumWrapper(`other`, `/scheduleCAccountingMethodOptions`),
      }).factGraph;
      expect(other.get(`${b}/accountingMethodIsOther` as ConcretePath).get).toBe(true);
      expect(other.get(`${b}/scheduleCFormStop` as ConcretePath).get).toBe(true);
      expect(other.get(`/flowKnockoutScheduleCOutOfScope` as ConcretePath).get).toBe(true);
    });

    it(`header lines H, I, and J stay incomplete until answered and do not change net profit`, ({ task }) => {
      // 2026 draft Instructions for Schedule C, PDF p. 6, Line H: "If you started or acquired this business in
      // 2026, check the box on line H. Also, check the box if you are reopening or restarting this business after
      // temporarily closing it, and you didn’t file a 2025 Schedule C for this business."
      // PDF p. 6, Line I: "If you made any payment in 2026 that would require you to file any Forms 1099, check
      // the “Yes” box. Otherwise, check the “No” box." "For 2026, the information reporting threshold for certain
      // payments reported on Forms 1099 increased from $600 to $2,000." 26 U.S.C. 6041(a), as amended by P.L. 119-21.
      // 2026 Schedule C, PDF p. 1, line J: "If “Yes,” did you or will you file required Form(s) 1099?"
      task.meta.testedFactPaths = [
        `/scheduleCBusinesses/*/startedOrAcquiredThisYear`,
        `/scheduleCBusinesses/*/lineHChecked`,
        `/scheduleCBusinesses/*/madePaymentsRequiringForm1099`,
        `/scheduleCBusinesses/*/lineIYes`,
        `/scheduleCBusinesses/*/lineINo`,
        `/scheduleCBusinesses/*/willFileRequiredForms1099`,
        `/scheduleCBusinesses/*/lineJYes`,
        `/scheduleCBusinesses/*/lineJNo`,
        `/scheduleCBusinesses/*/headerIsComplete`,
        `/scheduleCNetProfitOrLoss`,
      ];
      const b = `/scheduleCBusinesses/#${businessId}`;
      const b2id = `a59c03d1-af4a-447f-96aa-d19397048a02`;
      const b2 = `/scheduleCBusinesses/#${b2id}`;
      const headerAF = {
        [`${b}/businessName`]: createStringWrapper(`Gig Work`),
        [`${b}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
        [`${b}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
        [`${b}/principalBusinessCode`]: createStringWrapper(`541213`),
        [`${b}/hasEmployerIdNumber`]: createBooleanWrapper(false),
        [`${b}/businessConductedAtHome`]: createBooleanWrapper(true),
        [`${b}/accountingMethod`]: createEnumWrapper(`cash`, `/scheduleCAccountingMethodOptions`),
        [`${b}/writableGrossReceipts`]: createDollarWrapper(`1000`),
        [`${b}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`${b}/materiallyParticipates`]: createBooleanWrapper(true),
      };
      const open = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        ...headerAF,
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;
      const read = (path: string) => open.get(path as ConcretePath);
      expect(read(`${b}/startedOrAcquiredThisYear`).complete).toBe(false);
      expect(read(`${b}/madePaymentsRequiringForm1099`).complete).toBe(false);
      expect(read(`${b}/willFileRequiredForms1099`).complete).toBe(false);
      expect(read(`${b}/lineHChecked`).complete).toBe(true);
      expect(read(`${b}/lineHChecked`).get).toBe(false);
      expect(read(`${b}/lineIYes`).get).toBe(false);
      expect(read(`${b}/lineINo`).get).toBe(false);
      expect(read(`${b}/lineJYes`).complete).toBe(true);
      expect(read(`${b}/lineJYes`).get).toBe(false);
      expect(read(`${b}/lineJNo`).get).toBe(false);
      expect(read(`${b}/headerIsComplete`).get).toBe(false);
      expect(read(`/scheduleCNetProfitOrLoss`).get.toString()).toBe(`1000.00`);

      const lineINo = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        ...headerAF,
        [`${b}/startedOrAcquiredThisYear`]: createBooleanWrapper(true),
        [`${b}/madePaymentsRequiringForm1099`]: createBooleanWrapper(false),
        [`${b}/willFileRequiredForms1099`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;
      const noJ = (path: string) => lineINo.get(path as ConcretePath);
      expect(noJ(`${b}/lineHChecked`).get).toBe(true);
      expect(noJ(`${b}/lineIYes`).get).toBe(false);
      expect(noJ(`${b}/lineINo`).get).toBe(true);
      expect(noJ(`${b}/willFileRequiredForms1099`).complete).toBe(true);
      expect(noJ(`${b}/lineJYes`).complete).toBe(true);
      expect(noJ(`${b}/lineJYes`).get).toBe(false);
      expect(noJ(`${b}/lineJNo`).complete).toBe(true);
      expect(noJ(`${b}/lineJNo`).get).toBe(false);
      expect(noJ(`${b}/headerIsComplete`).get).toBe(true);
      expect(noJ(`/scheduleCHeaderBlocksSection`).get).toBe(false);
      expect(noJ(`/scheduleCNetProfitOrLoss`).get.toString()).toBe(`1000.00`);
      expect(noJ(`/flowKnockoutScheduleCOutOfScope`).get).toBe(false);

      const lineJMissing = setupFactGraph({
        ...baseSingle,
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        ...headerAF,
        [`${b}/startedOrAcquiredThisYear`]: createBooleanWrapper(false),
        [`${b}/madePaymentsRequiringForm1099`]: createBooleanWrapper(true),
      }).factGraph;
      expect(lineJMissing.get(`${b}/headerIsComplete` as ConcretePath).get).toBe(false);
      expect(lineJMissing.get(`${b}/lineJYes` as ConcretePath).complete).toBe(true);
      expect(lineJMissing.get(`${b}/lineJYes` as ConcretePath).get).toBe(false);
      expect(lineJMissing.get(`${b}/lineJNo` as ConcretePath).get).toBe(false);
      expect(lineJMissing.get(`${b}/willFileRequiredForms1099` as ConcretePath).complete).toBe(false);

      const lineJNo = setupFactGraph({
        ...baseSingle,
        '/scheduleCBusinesses': createCollectionWrapper([businessId]),
        ...headerAF,
        [`${b}/startedOrAcquiredThisYear`]: createBooleanWrapper(false),
        [`${b}/madePaymentsRequiringForm1099`]: createBooleanWrapper(true),
        [`${b}/willFileRequiredForms1099`]: createBooleanWrapper(false),
      }).factGraph;
      expect(lineJNo.get(`${b}/lineHChecked` as ConcretePath).get).toBe(false);
      expect(lineJNo.get(`${b}/lineIYes` as ConcretePath).get).toBe(true);
      expect(lineJNo.get(`${b}/lineINo` as ConcretePath).get).toBe(false);
      expect(lineJNo.get(`${b}/lineJYes` as ConcretePath).get).toBe(false);
      expect(lineJNo.get(`${b}/lineJNo` as ConcretePath).get).toBe(true);
      expect(lineJNo.get(`${b}/headerIsComplete` as ConcretePath).get).toBe(true);
      expect(lineJNo.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`1000.00`);

      const header2 = (prefix: string) => ({
        [`${prefix}/businessName`]: createStringWrapper(prefix === b ? `Gig Work` : `Second Gig`),
        [`${prefix}/principalBusinessActivity`]: createStringWrapper(`Consulting`),
        [`${prefix}/principalProductOrService`]: createStringWrapper(`Tax preparation`),
        [`${prefix}/principalBusinessCode`]: createStringWrapper(`541213`),
        [`${prefix}/hasEmployerIdNumber`]: createBooleanWrapper(false),
        [`${prefix}/businessConductedAtHome`]: createBooleanWrapper(true),
        [`${prefix}/accountingMethod`]: createEnumWrapper(`cash`, `/scheduleCAccountingMethodOptions`),
        [`${prefix}/materiallyParticipates`]: createBooleanWrapper(true),
      });
      const two = setupFactGraph({
        ...baseSingle,
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/scheduleCBusinesses': createCollectionWrapper([businessId, b2id]),
        ...header2(b),
        [`${b}/writableGrossReceipts`]: createDollarWrapper(`1000`),
        [`${b}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`${b}/startedOrAcquiredThisYear`]: createBooleanWrapper(true),
        [`${b}/madePaymentsRequiringForm1099`]: createBooleanWrapper(true),
        [`${b}/willFileRequiredForms1099`]: createBooleanWrapper(true),
        ...header2(b2),
        [`${b2}/writableGrossReceipts`]: createDollarWrapper(`500`),
        [`${b2}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`${b2}/startedOrAcquiredThisYear`]: createBooleanWrapper(false),
        [`${b2}/madePaymentsRequiringForm1099`]: createBooleanWrapper(false),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      }).factGraph;
      expect(two.get(`${b}/lineHChecked` as ConcretePath).get).toBe(true);
      expect(two.get(`${b}/lineIYes` as ConcretePath).get).toBe(true);
      expect(two.get(`${b}/lineJYes` as ConcretePath).get).toBe(true);
      expect(two.get(`${b}/lineJNo` as ConcretePath).get).toBe(false);
      expect(two.get(`${b2}/lineHChecked` as ConcretePath).get).toBe(false);
      expect(two.get(`${b2}/lineINo` as ConcretePath).get).toBe(true);
      expect(two.get(`${b2}/lineJYes` as ConcretePath).complete).toBe(true);
      expect(two.get(`${b2}/lineJYes` as ConcretePath).get).toBe(false);
      expect(two.get(`${b2}/lineJNo` as ConcretePath).get).toBe(false);
      expect(two.get(`${b2}/willFileRequiredForms1099` as ConcretePath).complete).toBe(false);
      expect(two.get(`${b}/headerIsComplete` as ConcretePath).get).toBe(true);
      expect(two.get(`${b2}/headerIsComplete` as ConcretePath).get).toBe(true);
      expect(two.get(`/scheduleCHeaderBlocksSection` as ConcretePath).get).toBe(false);
      expect(two.get(`/scheduleCNetProfitOrLoss` as ConcretePath).get.toString()).toBe(`1500.00`);
      expect(two.get(`/flowKnockoutScheduleCOutOfScope` as ConcretePath).get).toBe(false);
    });

    it(`tips push wages past the base → remaining base floors at $0`, ({ task }) => {
      task.meta.testedFactPaths = [
        `/primaryFilerSeRemainingSocialSecurityWageBase`,
        `/primaryFilerSeSocialSecurityTax`,
      ];
      const fg = mk(`175000`, `20000`, `40000`);
      expect(fg.get(`/primaryFilerSeRemainingSocialSecurityWageBase` as ConcretePath).get.toString()).toBe(`0.00`);
      expect(fg.get(`/primaryFilerSeSocialSecurityTax` as ConcretePath).get.toString()).toBe(`0.00`);
    });
  });
});
