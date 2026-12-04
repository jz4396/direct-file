// #85: Form 1065 Schedule K-1 box 14 code A is earned income for the CDCC and the ACTC.
// 26 U.S.C. 32(c)(2)(A)(ii) (https://www.law.cornell.edu/uscode/text/26/32#c_2_A), used by 24(d) and 21(e)(1).
// 26 U.S.C. 21(d)(1)(B) (https://www.law.cornell.edu/uscode/text/26/21#d_1).
// 2026 draft Instructions for Form 2441 (https://www.irs.gov/pub/irs-dft/i2441--dft.pdf, SHA-256
// 7fdecfe193df435542bb452ba108bee011bef7032fda8abe972d6fbd5de233e7), PDF p. 5, lines 4 and 5, item 2:
// Schedule SE line 3 minus Schedule 1 line 15. The signed net is applied to wages, elected combat pay,
// and (on lines 4 and 5) taxable dependent care benefits before the $0 floor. Each filer's Schedule C
// net already subtracts that filer's Schedule SE line 13, and line 13 is the deductible half of
// self-employment tax on that filer's Schedule C and box 14 code A together, so the box 14 amount is
// added once. The EITC stays on /flowKnockoutScheduleEEitc and does not include the box 14 amount.
// Test SSNs are group 00.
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
  uuid,
} from '../testData.js';

const partnershipId = `b7e1c2a0-1111-4222-8333-444455556691`;
const businessId = `b7e1c2a0-1111-4222-8333-444455556692`;
const childId = `b7e1c2a0-1111-4222-8333-444455556693`;
const providerId = `b7e1c2a0-1111-4222-8333-444455556694`;
const interestId = `b7e1c2a0-1111-4222-8333-444455556695`;
const w2Id = `b7e1c2a0-1111-4222-8333-444455556696`;
const spouseW2Id = `b7e1c2a0-1111-4222-8333-444455556697`;

const seQuestions = [
  `/hadFarmSelfEmploymentIncome`,
  `/hadChurchEmployeeIncome`,
  `/hadSecondaryFilerChurchEmployeeIncome`,
  `/usesSeOptionalMethod`,
  `/hasMinisterOrSeExemption`,
  `/hasNotarySeExclusion`,
  `/hadForm8919Wages`,
] as const;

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
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `2016` }),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  '/hadSelfEmploymentIncome': createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...Object.fromEntries(seQuestions.map((path) => [path, createBooleanWrapper(false)])),
};

const hoh = {
  ...single,
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/scheduleAWantsToItemize': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
};

const childAge8 = {
  '/familyAndHousehold': createCollectionWrapper([childId]),
  ...makeChildData(childId, `2018-01-01`),
};

const jointReturn = {
  ...single,
  ...mfjFilerData,
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `2017` }),
  '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
  '/hasMfjSpouseEarnedIncome': createBooleanWrapper(true),
};

const interest40k = {
  '/interestReports': createCollectionWrapper([interestId]),
  [`/interestReports/#${interestId}/payer`]: createStringWrapper(`Example Savings Bank`),
  [`/interestReports/#${interestId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${interestId}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${interestId}/writable1099Amount`]: createDollarWrapper(`40000`),
  [`/interestReports/#${interestId}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${interestId}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
};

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

const partIII = {
  '/writableHasCdccForfeitedCredits': createBooleanWrapper(false),
  '/writableCdccTotalQualifiedDependentCareExpenses': createDollarWrapper(`4000`),
  '/writablePrimaryFilerDependentCarePlanMaximum': createDollarWrapper(`7500`),
};

const elect = (choice: string) => ({
  '/cdccCombatPayElection': createEnumWrapper(choice, `/combatPayOptions`),
  '/cdccCombatPayElectionForBenefits': createEnumWrapper(choice, `/combatPayOptions`),
});

const k1 = (box14: string, box1: string, owner?: `primary` | `secondary`) => ({
  [`/scheduleEK1s/#${partnershipId}/entityName`]: createStringWrapper(`Northwind Partners`),
  [`/scheduleEK1s/#${partnershipId}/entityType`]: createEnumWrapper(`P`, `/scheduleEK1EntityTypeOptions`),
  [`/scheduleEK1s/#${partnershipId}/isForeignPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/isPubliclyTradedPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/isTradingBusiness`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/box1`]: createDollarWrapper(box1),
  [`/scheduleEK1s/#${partnershipId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(box14),
  [`/scheduleEK1s/#${partnershipId}/box14CodeAWasReduced`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/box14CodeAIsFarm`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/box14CodeANotLimitedPartnerAmount`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1065Box4b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/hasQbiStatement`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/hasOtherK1Amount`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/basisComputationRequired`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/anyAmountNotAtRisk`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/form1065Box5`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1065Box6a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1065Box6b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1120sBox4`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1120sBox5a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1120sBox5b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/dividendIncludesPtep`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/box5IncludesCleanRenewableEnergyBondInterest`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${partnershipId}/form1065Box8`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1065Box9a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1120sBox7`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/form1120sBox8a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${partnershipId}/longTermCapitalGainIsForeignSource`]: createBooleanWrapper(false),
  ...(owner ? { [`/scheduleEK1s/#${partnershipId}/owner`]: createEnumWrapper(owner, `/scheduleEK1OwnerOptions`) } : {}),
});

const partII = (box14: string, box1: string, owner?: `primary` | `secondary`) => ({
  '/hadScheduleEIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1s': createCollectionWrapper([partnershipId]),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
  ...k1(box14, box1, owner),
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
  return { get, str: (p: string) => get(p).get.toString() };
};

describe(`Form 1065 box 14 code A earned income for the CDCC and the ACTC (#85)`, () => {
  it(`primary $10,000 is Schedule SE line 3 minus Schedule 1 line 15`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine3`,
      `/primaryFilerDeductibleSelfEmploymentTax`,
      `/schedule1Line15`,
      `/scheduleCPrimaryFilerNetProfitOrLossForEarnedIncome`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/earnedIncomeWithAllCombatPay`,
      `/pdf8812Line18a`,
      `/additionalCtc`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/flowKnockoutScheduleEEitc`,
      `/flowIsKnockedOut`,
    ];
    // Line 4a = round(10,000 × 0.9235) = 9,235.
    // Line 10 = round(9,235 × 0.124) = 1,145. Line 11 = round(9,235 × 0.029) = 268. Tax = 1,413.
    // Line 13 = round(1,413 × 0.5) = 707. Earned income = 10,000 − 707 = 9,293.
    // The signed Schedule C net is −707 because there is no Schedule C. Adding box 14 once is 9,293.
    // Subtracting line 13 again would be 8,586. The EITC base does not add the box 14 amount.
    const { get, str } = graph({
      ...hoh,
      ...childAge8,
      ...partII(`10000`, `10000`),
    });
    expect(str(`/primaryFilerSeLine3`)).toBe(`10000.00`);
    expect(str(`/primaryFilerSeNetEarnings`)).toBe(`9235.00`);
    expect(str(`/selfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`707.00`);
    expect(str(`/schedule1Line15`)).toBe(`707.00`);
    expect(str(`/scheduleEK1PrimaryFilerBox14CodeA`)).toBe(`10000.00`);
    expect(str(`/scheduleCPrimaryFilerNetProfitOrLossForEarnedIncome`)).toBe(`-707.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`9293.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`9293.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`9293.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`9293.00`);
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`-707.00`);
    expect(str(`/agi`)).toBe(`9293.00`);
    expect(str(`/taxableIncome`)).toBe(`0.00`);
    expect(str(`/pdf8812Line18a`)).toBe(`9293.00`);
    expect(str(`/earnedIncomeAboveActcRefundabilityThreshold`)).toBe(`6793.00`);
    expect(str(`/pdf8812Line20`)).toBe(`1019.00`);
    expect(str(`/additionalCtc`)).toBe(`1019.00`);
    expect(get(`/flowKnockoutScheduleEEitc`).complete).toBe(true);
    expect(get(`/flowKnockoutScheduleEEitc`).get).toBe(false);
    expect(get(`/flowKnockoutScheduleCQbiAndK1Box14CodeA`).get).toBe(false);
    expect(get(`/flowIsKnockedOut`).get).toBe(false);
  });

  it(`the spouse's $30,000 is Form 2441 line 5 and Schedule 8812 line 18a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomeLine5`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/schedule1Line15`,
      `/earnedIncomeWithAllCombatPay`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/flowKnockoutScheduleEEitc`,
    ];
    // Spouse line 3 is $30,000. Line 13 and Schedule 1 line 15 are $2,119. Line 5 is 30,000 − 2,119 = 27,881.
    // Primary wages of $40,000 stay on line 4. Joint line 18a is 40,000 + 27,881 = 67,881.
    const { get, str } = graph({
      ...jointReturn,
      ...makeW2Data(40000, w2Id, primaryFilerId),
      ...partII(`30000`, `30000`, `secondary`),
      ...childAge8,
      '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
      '/receivedImproperClaims': createBooleanWrapper(false),
    });
    expect(str(`/secondaryFilerSeReportedLine3`)).toBe(`30000.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`2119.00`);
    expect(str(`/schedule1Line15`)).toBe(`2119.00`);
    expect(str(`/scheduleCSecondaryFilerNetProfitOrLossForEarnedIncome`)).toBe(`-2119.00`);
    expect(str(`/scheduleEK1SecondaryFilerBox14CodeA`)).toBe(`30000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`40000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`27881.00`);
    expect(str(`/cdccEarnedIncomeSecondaryFilerPartIII`)).toBe(`27881.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`67881.00`);
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`37881.00`);
    expect(get(`/flowKnockoutScheduleEEitc`).get).toBe(false);
    expect(get(`/flowIsKnockedOut`).get).toBe(false);
  });

  it(`the primary filer's $10,000 on a joint return is line 4 and does not change line 5`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/schedule1Line15`,
      `/earnedIncomeWithAllCombatPay`,
    ];
    const { str } = graph({
      ...jointReturn,
      ...makeW2Data(25000, spouseW2Id, spouseId),
      ...partII(`10000`, `10000`, `primary`),
    });
    expect(str(`/schedule1Line15`)).toBe(`707.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`9293.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`25000.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`34293.00`);
    expect(str(`/scheduleEK1SecondaryFilerBox14CodeA`)).toBe(`0.00`);
  });

  it(`a box 14 loss offsets wages before the floor, including taxable dependent care benefits`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccTaxableBenefits`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/maybeEligibleForCdccBase`,
      `/cdccQualified`,
      `/flowKnockoutScheduleEPartIILoss`,
    ];
    // W-2 $1,000, box 14 −$4,000, box 10 $2,000. Line 13 is $0 on a loss.
    // Line 18 is max(0, 1,000 − 4,000) = $0, so none of the $2,000 is excluded.
    // Line 4 is max(0, 1,000 − 4,000 + 2,000) = $0. Adding the benefits after the floor would leave $2,000.
    const wiped = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`2000.00`),
      ...careFor(3000),
      ...partIII,
      '/writableCdccTotalQualifiedDependentCareExpenses': createDollarWrapper(`2000`),
      ...partII(`-4000`, `0`),
    });
    expect(wiped.str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`0.00`);
    expect(wiped.str(`/schedule1Line15`)).toBe(`0.00`);
    expect(wiped.str(`/cdccPrimaryEarnedIncomeBeforeFloorForCredits`)).toBe(`-3000.00`);
    expect(wiped.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(wiped.str(`/cdccTaxableBenefits`)).toBe(`2000.00`);
    expect(wiped.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(wiped.str(`/earnedIncomeWithAllCombatPay`)).toBe(`0.00`);
    expect(wiped.get(`/maybeEligibleForCdccBase`).get).toBe(false);
    expect(wiped.get(`/cdccQualified`).get).toBe(false);
    expect(wiped.get(`/flowKnockoutScheduleEPartIILoss`).get).toBe(false);
    expect(wiped.get(`/flowIsKnockedOut`).get).toBe(false);
  });

  it(`taxable benefits that exceed the loss qualify the filer and count before the line 4 floor`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/maybeEligibleForCdccBase`,
      `/cdccQualified`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccTaxableBenefits`,
      `/flowShowCdccQualifyingPersonsLoop`,
    ];
    // W-2 $1,000, box 14 −$2,000, box 10 $5,000. The floored wage base is $0. Line 18 is $0, so the
    // $5,000 is taxable. Line 4 is max(0, 1,000 − 2,000 + 5,000) = $4,000.
    const qualified = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`5000.00`),
      ...careFor(3000),
      ...partIII,
      ...partII(`-2000`, `0`),
    });
    expect(qualified.str(`/primaryFilerEarnedIncomeForCdccBase`)).toBe(`0.00`);
    expect(qualified.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(qualified.str(`/cdccTaxableBenefits`)).toBe(`5000.00`);
    expect(qualified.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`4000.00`);
    expect(qualified.get(`/maybeEligibleForCdccBase`).get).toBe(true);
    expect(qualified.get(`/flowShowCdccQualifyingPersonsLoop`).get).toBe(true);
    expect(qualified.get(`/cdccQualified`).get).toBe(true);
    expect(qualified.str(`/cdccTotalCredit`)).not.toBe(`0.00`);

    // 1,000 − 2,000 + 500 is still below $0. Combat pay that is not elected qualifies the question
    // and does not enter line 4. The persons loop stays closed.
    const stillShort = graph({
      ...single,
      ...interest40k,
      ...makeW2Data(1000, w2Id),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`3000.00`),
      [`/formW2s/#${w2Id}/writableDependentCareBenefits`]: createDollarWrapper(`500.00`),
      ...elect(`noCombatPay`),
      ...careFor(3000),
      ...partIII,
      ...partII(`-2000`, `0`),
    });
    expect(stillShort.get(`/maybeEligibleForCdccBase`).get).toBe(true);
    expect(stillShort.get(`/flowShowCdccQualifyingPersonsLoop`).get).toBe(false);
    expect(stillShort.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(stillShort.get(`/cdccQualified`).get).toBe(false);
  });

  it(`an MFJ split of taxable benefits uses the signed pre-floor amount`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccPrimaryEarnedIncomeBeforeFloorForCredits`,
      `/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoPrimaryEarnedIncome`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/flowKnockoutBenefitsDistribution`,
    ];
    // Primary signed income is 2,000 − 5,000 = −3,000, with $8,000 in box 10.
    // Spouse wages are $6,000 with $2,000 in box 10. Line 18 is $0, so none of the $10,000 is excluded.
    // Line 4 is max(0, −3,000 + 8,000) = $5,000 and line 5 is $8,000.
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
      ...partII(`-5000`, `0`, `primary`),
    });
    expect(str(`/cdccPrimaryEarnedIncomeBeforeFloorForCredits`)).toBe(`-3000.00`);
    expect(str(`/cdccSecondaryEarnedIncomeBeforeFloorForCredits`)).toBe(`6000.00`);
    expect(str(`/cdccTaxableBenefits`)).toBe(`10000.00`);
    expect(get(`/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoPrimaryEarnedIncome`).get).toBe(true);
    expect(get(`/cdccAllTaxableDependentCareBenefitsShouldBeAddedtoSecondaryEarnedIncome`).get).toBe(false);
    expect(str(`/cdccPrimaryFilerTaxableBenefits`)).toBe(`8000.00`);
    expect(str(`/cdccSecondaryFilerTaxableBenefits`)).toBe(`2000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`5000.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`8000.00`);
    expect(get(`/flowKnockoutBenefitsDistribution`).get).toBe(false);
    expect(get(`/cdccQualified`).get).toBe(true);
  });

  it(`elected combat pay is inside the floor, and declined combat pay is left out`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomePrimaryFilerLine18`,
      `/cdccEarnedIncomeLine5`,
    ];
    // W-2 $2,000, box 14 −$5,000, combat pay $6,000 elected for the credit.
    // Line 4 is max(0, 2,000 − 5,000 + 6,000) = $3,000. There are no dependent care benefits, so
    // line 18 is max(0, 2,000 − 5,000) = $0. Line 5 is the spouse's $50,000.
    const elected = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`6000.00`),
      ...elect(`usePrimaryCombatPay`),
      ...careFor(3000),
      ...partII(`-5000`, `0`, `primary`),
    });
    expect(elected.str(`/cdccPrimaryEarnedIncomeWithCombatPayForCredits`)).toBe(`3000.00`);
    expect(elected.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`3000.00`);
    expect(elected.str(`/cdccEarnedIncomePrimaryFilerLine18`)).toBe(`0.00`);
    expect(elected.str(`/cdccEarnedIncomeLine5`)).toBe(`50000.00`);

    const declined = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 50000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`6000.00`),
      ...elect(`noCombatPay`),
      ...careFor(3000),
      ...partII(`-5000`, `0`, `primary`),
    });
    expect(declined.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(declined.str(`/cdccEarnedIncomeLine5`)).toBe(`50000.00`);

    const floored = graph({
      ...jointReturn,
      ...makeMultipleW2s([
        { income: 2000, w2Id, filerId: primaryFilerId },
        { income: 40000, w2Id: spouseW2Id, filerId: spouseId },
      ]),
      [`/formW2s/#${w2Id}/writableCombatPay`]: createDollarWrapper(`2000.00`),
      ...elect(`usePrimaryCombatPay`),
      ...careFor(3000),
      ...partII(`-8000`, `0`, `primary`),
    });
    // max(0, 2,000 − 8,000 + 2,000) = $0. The spouse's line is unchanged.
    expect(floored.str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`0.00`);
    expect(floored.str(`/cdccEarnedIncomeLine5`)).toBe(`40000.00`);
  });

  it(`Schedule C and box 14 subtract Schedule 1 line 15 once`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeLine3`,
      `/primaryFilerDeductibleSelfEmploymentTax`,
      `/schedule1Line15`,
      `/scheduleCPrimaryFilerNetProfitOrLossForEarnedIncome`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/earnedIncomeWithAllCombatPay`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/flowKnockoutScheduleCQbiAndK1Box14CodeA`,
    ];
    // Schedule C $20,000 plus box 14 $10,000. Line 3 is $30,000, the same Schedule SE as $30,000 alone.
    // Line 13 is $2,119. The signed Schedule C net is 20,000 − 2,119 = 17,881. Adding box 14 once is
    // 27,881. Subtracting line 13 from both pieces would be 17,881 + (10,000 − 2,119) = 25,762.
    // The EITC base is only the signed Schedule C net. The QBI split stays a stop.
    const { get, str } = graph({
      ...single,
      ...scheduleC(20000, 0),
      ...partII(`10000`, `10000`),
    });
    expect(str(`/primaryFilerSeLine3`)).toBe(`30000.00`);
    expect(str(`/primaryFilerSeNetEarnings`)).toBe(`27705.00`);
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`2119.00`);
    expect(str(`/schedule1Line15`)).toBe(`2119.00`);
    expect(str(`/scheduleCPrimaryFilerNetProfitOrLossForEarnedIncome`)).toBe(`17881.00`);
    expect(str(`/scheduleEK1PrimaryFilerBox14CodeA`)).toBe(`10000.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`27881.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`27881.00`);
    expect(str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`17881.00`);
    expect(get(`/flowKnockoutScheduleCQbiAndK1Box14CodeA`).get).toBe(true);
    expect(get(`/flowKnockoutScheduleEEitc`).get).toBe(false);
  });

  it(`each filer's Schedule SE line 13 is subtracted only from that filer`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerDeductibleSelfEmploymentTax`,
      `/secondaryFilerDeductibleSelfEmploymentTax`,
      `/schedule1Line15`,
      `/cdccEarnedIncomePrimaryFilerLine4`,
      `/cdccEarnedIncomeLine5`,
      `/earnedIncomeWithAllCombatPay`,
    ];
    // Primary Schedule C $20,000: line 13 is $1,413, so line 4 is 18,587.
    // Spouse box 14 $30,000: line 13 is $2,119, so line 5 is 27,881.
    // Schedule 1 line 15 is 1,413 + 2,119 = 3,532. Joint earned income is 50,000 − 3,532 = 46,468.
    const { get, str } = graph({
      ...jointReturn,
      ...scheduleC(20000, 0, primaryFilerId),
      ...partII(`30000`, `30000`, `secondary`),
    });
    expect(str(`/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(str(`/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`2119.00`);
    expect(str(`/schedule1Line15`)).toBe(`3532.00`);
    expect(str(`/cdccEarnedIncomePrimaryFilerLine4`)).toBe(`18587.00`);
    expect(str(`/cdccEarnedIncomeLine5`)).toBe(`27881.00`);
    expect(str(`/earnedIncomeWithAllCombatPay`)).toBe(`46468.00`);
    expect(get(`/flowKnockoutScheduleCQbiAndK1Box14CodeA`).get).toBe(true);
  });

  it(`a rental profit with the EITC still knocks out, and box 14 alone does not`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEEitc`,
      `/flowIsKnockedOut`,
      `/eitcQualified`,
      `/eitcEarnedIncomeWithoutCombatPay`,
      `/earnedIncomeWithAllCombatPay`,
      `/scheduleENetIncome`,
    ];
    // Childless EITC, wages $12,000, rents $1,500, expenses $500. Box 14 $5,000 does not remove the
    // Part I stop. Line 4a = round(5,000 × 0.9235) = 4,618. Line 10 = round(4,618 × 0.124) = 573.
    // Line 11 = round(4,618 × 0.029) = 134. Tax = 707. Line 13 = round(707 × 0.5) = 354.
    // The EITC base is 12,000 − 354 = 11,646. Line 18a also adds the $5,000.
    const eitcBase = {
      ...single,
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1995-01-01`),
      ...makeW2Data(12000, uuid),
      [`/formW2s/#${uuid}/writableFederalWithholding`]: createDollarWrapper(`500`),
    };
    const rental = {
      '/hadScheduleEIncome': createBooleanWrapper(true),
      '/scheduleEProvidesSubstantialServices': createBooleanWrapper(false),
      '/scheduleEHasPersonalUse': createBooleanWrapper(false),
      '/scheduleEHasDepreciation': createBooleanWrapper(false),
      '/scheduleEAnyPropertyLoss': createBooleanWrapper(false),
      '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(false),
      '/scheduleEWritableRents': createDollarWrapper(`1500`),
      '/scheduleEWritableRoyalties': createDollarWrapper(`0`),
      '/scheduleEWritableExpenses': createDollarWrapper(`500`),
    };
    const withK1 = graph({ ...eitcBase, ...partII(`5000`, `0`), ...rental });
    expect(withK1.str(`/scheduleENetIncome`)).toBe(`1000.00`);
    expect(withK1.str(`/schedule1Line15`)).toBe(`354.00`);
    expect(withK1.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`11646.00`);
    expect(withK1.str(`/earnedIncomeWithAllCombatPay`)).toBe(`16646.00`);
    expect(withK1.get(`/eitcQualified`).get).toBe(true);
    expect(withK1.get(`/flowKnockoutScheduleEEitc`).get).toBe(true);
    expect(withK1.get(`/flowIsKnockedOut`).get).toBe(true);

    const k1Only = graph({
      ...single,
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1995-01-01`),
      ...partII(`10000`, `0`),
    });
    expect(k1Only.get(`/hasScheduleEIncome`).get).toBe(false);
    expect(k1Only.str(`/eitcEarnedIncomeWithoutCombatPay`)).toBe(`-707.00`);
    expect(k1Only.str(`/earnedIncomeWithAllCombatPay`)).toBe(`9293.00`);
    expect(k1Only.get(`/flowKnockoutScheduleEEitc`).complete).toBe(true);
    expect(k1Only.get(`/flowKnockoutScheduleEEitc`).get).toBe(false);
  });
});
