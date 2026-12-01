import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDollarWrapper,
  createEinWrapper,
  createEnumWrapper,
  createStringWrapper,
} from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  filerWithW2NoDeductionsNoCreditsBaseData,
  primaryFilerId,
  spouseId,
  mfjFilerData,
} from '../testData.js';

/**
 * Form 1065 box 20 code Z on Form 8995 line 1. #85.
 * 2026 draft Instructions for Form 8995 (https://www.irs.gov/pub/irs-dft/i8995--dft.pdf), PDF p. 4: QBI is reduced
 * by the deductible part of self-employment tax, and guaranteed payments are not QBI. PDF p. 5, Line 1: report the
 * EIN and the net QBI. Treas. Reg. 1.199A-3(b)(1)(vi). 26 U.S.C. 199A(c)(1), (c)(4)(B).
 * Partner's Instructions for Schedule K-1 (Form 1065) (2025), PDF p. 29, Box 20, Code Z, and PDF p. 22, Box 14,
 * Code A. 2026 draft Schedule SE, line 2 and line 13.
 * Amounts are the module's existing per-line rounding. The unrounded products are in the comments.
 */
const partnershipId = `b7e1c2a0-1111-4222-8333-444455556691`;
const sCorpId = `b7e1c2a0-1111-4222-8333-444455556692`;
const w2Id = `b7e1c2a0-1111-4222-8333-444455556693`;
const bizId = `b7e1c2a0-1111-4222-8333-444455556694`;

const noW2 = {
  ...Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s/`))
  ),
  '/formW2s': createCollectionWrapper([]),
};

const seQuestions = [
  `/hadFarmSelfEmploymentIncome`,
  `/hadChurchEmployeeIncome`,
  `/hadSecondaryFilerChurchEmployeeIncome`,
  `/usesSeOptionalMethod`,
  `/hasMinisterOrSeExemption`,
  `/hasNotarySeExclusion`,
  `/hadForm8919Wages`,
] as const;

const statement = (id: string, qbi: string) => ({
  [`/scheduleEK1s/#${id}/hasQbiStatement`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${id}/employerIdentificationNumber`]: createEinWrapper(`12`, `3456789`),
  [`/scheduleEK1s/#${id}/form1065Box20ZQbi`]: createDollarWrapper(qbi),
  [`/scheduleEK1s/#${id}/form1065Box20ZMoreThanOneTrade`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1065Box20ZAggregationElection`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1065Box20ZQualifiedReitDividends`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box20ZQualifiedPtpIncome`]: createDollarWrapper(`0`),
});

const codeV = (qbi: string) => ({
  [`/scheduleEK1s/#${sCorpId}/hasQbiStatement`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${sCorpId}/employerIdentificationNumber`]: createEinWrapper(`98`, `7654321`),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQbi`]: createDollarWrapper(qbi),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VMoreThanOneTrade`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VAggregationElection`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedReitDividends`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedPtpIncome`]: createDollarWrapper(`0`),
});

const k1 = (
  id: string,
  type: `P` | `S`,
  box1: string,
  extra: Record<string, unknown> = {},
  owner?: `primary` | `secondary`
) => ({
  [`/scheduleEK1s/#${id}/entityName`]: createStringWrapper(type === `P` ? `Northwind Partners` : `Northwind Inc`),
  [`/scheduleEK1s/#${id}/entityType`]: createEnumWrapper(type, `/scheduleEK1EntityTypeOptions`),
  [`/scheduleEK1s/#${id}/isForeignPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/isPubliclyTradedPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/isTradingBusiness`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/box1`]: createDollarWrapper(box1),
  [`/scheduleEK1s/#${id}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${id}/box14CodeA`]: createDollarWrapper(type === `P` ? box1 : `0`),
  [`/scheduleEK1s/#${id}/box14CodeAWasReduced`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/box14CodeAIsFarm`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/box14CodeANotLimitedPartnerAmount`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1065Box4a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box4b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box4c`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/hasQbiStatement`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/hasOtherK1Amount`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/basisComputationRequired`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/anyAmountNotAtRisk`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1065Box5`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box6a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box6b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120sBox4`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120sBox5a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120sBox5b`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/dividendIncludesPtep`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/box5IncludesCleanRenewableEnergyBondInterest`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1065Box8`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1065Box9a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120sBox7`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120sBox8a`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/longTermCapitalGainIsForeignSource`]: createBooleanWrapper(false),
  ...(owner ? { [`/scheduleEK1s/#${id}/owner`]: createEnumWrapper(owner, `/scheduleEK1OwnerOptions`) } : {}),
  ...extra,
});

const w2 = (wages: string, withheld: string, filer = primaryFilerId) => ({
  '/formW2s': createCollectionWrapper([w2Id]),
  [`/formW2s/#${w2Id}/filer`]: createCollectionItemWrapper(filer),
  [`/formW2s/#${w2Id}/writableWages`]: createDollarWrapper(wages),
  [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(wages),
  [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(wages),
  [`/formW2s/#${w2Id}/writableFederalWithholding`]: createDollarWrapper(withheld),
});

const base = (filing: Record<string, unknown>, ids: string[], extra: Record<string, unknown> = {}) => ({
  ...noW2,
  ...filing,
  '/hadSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadScheduleEIncome': createBooleanWrapper(false),
  ...Object.fromEntries(seQuestions.map((path) => [path, createBooleanWrapper(false)])),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1s': createCollectionWrapper(ids),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  ...extra,
});

const single = (extra: Record<string, unknown> = {}) =>
  base({ '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`) }, [partnershipId], {
    ...w2(`60000`, `12000`),
    ...k1(partnershipId, `P`, `40000`, statement(partnershipId, `40000`)),
    ...extra,
  });

const fg = (data: Record<string, unknown>) => setupFactGraph(data).factGraph;
const money = (g: ReturnType<typeof fg>, path: string) => {
  const r = g.get(path as ConcretePath);
  expect(r.complete, `${path} complete`).toBe(true);
  return r.get.toString();
};
const flag = (g: ReturnType<typeof fg>, path: string) => money(g, path) === `true`;

describe(`Form 1065 box 20 code Z on Form 8995`, () => {
  it(`single general partner: column (c) is QBI minus Schedule SE line 13`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box20ZSupported`,
      `/scheduleEK1s/*/box20ZQbiForForm8995`,
      `/form8995Line1iQbi`,
      `/form8995Line5`,
      `/form8995Line15`,
      `/taxableIncome`,
      `/totalTax`,
      `/balanceDue`,
    ];
    const g = fg(single());
    // 40,000 x 0.9235 = 36,940. SS round(36,940 x 0.124) = 4,581. Medicare round(36,940 x 0.029) = 1,071.
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`40000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`40000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`40000.00`);
    expect(money(g, `/primaryFilerSeReportedLine4a`)).toBe(`36940.00`);
    expect(money(g, `/primaryFilerSeSocialSecurityTax`)).toBe(`4581.00`);
    expect(money(g, `/primaryFilerSeMedicareTax`)).toBe(`1071.00`);
    expect(money(g, `/primaryFilerSelfEmploymentTax`)).toBe(`5652.00`);
    expect(money(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`2826.00`);
    expect(money(g, `/agi`)).toBe(`97174.00`);
    expect(money(g, `/form8995Line11`)).toBe(`81074.00`);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(true);
    expect(money(g, `/scheduleEK1s/#${partnershipId}/box20ZQbiForForm8995`)).toBe(`37174.00`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`37174.00`);
    expect(money(g, `/form8995Line2`)).toBe(`37174.00`);
    expect(money(g, `/form8995Line4`)).toBe(`37174.00`);
    expect(money(g, `/form8995Line5`)).toBe(`7435.00`);
    expect(money(g, `/form8995Line14`)).toBe(`16215.00`);
    expect(money(g, `/form8995Line15`)).toBe(`7435.00`);
    expect(money(g, `/qualifiedBusinessIncomeDeduction`)).toBe(`7435.00`);
    expect(money(g, `/taxableIncome`)).toBe(`73639.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`73625.00`);
    expect(money(g, `/taxOnTaxableIncomeRegularRates`)).toBe(`10910.00`);
    expect(money(g, `/totalTax`)).toBe(`16562.00`);
    expect(money(g, `/balanceDue`)).toBe(`4562.00`);
    expect(flag(g, `/flowKnockoutScheduleEPartIIQbiCode`)).toBe(false);
  });

  it(`MFJ uses the spouse's Schedule SE line 13, not the primary filer's`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/ownerDeductibleSelfEmploymentTax`,
      `/form8995Line1iQbi`,
      `/form8995Line5`,
      `/totalTax`,
    ];
    const g = fg(
      base(mfjFilerData, [partnershipId], {
        [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
        '/MFJRequiredToFile': createBooleanWrapper(true),
        '/MFJDependentsFilingForCredits': createBooleanWrapper(false),
        ...w2(`80000`, `0`),
        ...k1(partnershipId, `P`, `30000`, statement(partnershipId, `30000`), `secondary`),
      })
    );
    // 30,000 x 0.9235 = 27,705. SS round(27,705 x 0.124) = 3,435. Medicare round(27,705 x 0.029) = 803.
    expect(money(g, `/secondaryFilerSeReportedLine4a`)).toBe(`27705.00`);
    expect(money(g, `/secondaryFilerSelfEmploymentTax`)).toBe(`4238.00`);
    expect(money(g, `/secondaryFilerDeductibleSelfEmploymentTax`)).toBe(`2119.00`);
    expect(money(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`0.00`);
    expect(money(g, `/agi`)).toBe(`107881.00`);
    expect(money(g, `/form8995Line11`)).toBe(`75681.00`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`27881.00`);
    expect(money(g, `/form8995Line5`)).toBe(`5576.00`);
    expect(money(g, `/form8995Line14`)).toBe(`15136.00`);
    expect(money(g, `/form8995Line15`)).toBe(`5576.00`);
    expect(money(g, `/taxableIncome`)).toBe(`70105.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`70125.00`);
    expect(money(g, `/taxOnTaxableIncomeRegularRates`)).toBe(`7919.00`);
    expect(money(g, `/totalTax`)).toBe(`12157.00`);
  });

  it(`prints the S corporation row before the partnership row`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8995Line1iQbi`, `/form8995Line1iiQbi`, `/form8995Line2`, `/form8995Line5`];
    const g = fg(
      base({ '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`) }, [sCorpId, partnershipId], {
        ...w2(`50000`, `0`),
        ...k1(sCorpId, `S`, `20000`, codeV(`20000`)),
        ...k1(partnershipId, `P`, `14000`, statement(partnershipId, `14000`)),
      })
    );
    // 14,000 x 0.9235 = 12,929. SS round(12,929 x 0.124) = 1,603. Medicare round(12,929 x 0.029) = 375.
    expect(money(g, `/primaryFilerSeReportedLine4a`)).toBe(`12929.00`);
    expect(money(g, `/primaryFilerSelfEmploymentTax`)).toBe(`1978.00`);
    expect(money(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`989.00`);
    expect(money(g, `/agi`)).toBe(`83011.00`);
    expect(money(g, `/form8995Line11`)).toBe(`66911.00`);
    expect(money(g, `/form8995Line1iName`)).toBe(`Northwind Inc`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`20000.00`);
    expect(money(g, `/form8995Line1iiName`)).toBe(`Northwind Partners`);
    expect(money(g, `/form8995Line1iiQbi`)).toBe(`13011.00`);
    expect(money(g, `/form8995Line2`)).toBe(`33011.00`);
    expect(money(g, `/form8995Line5`)).toBe(`6602.00`);
    expect(money(g, `/form8995Line14`)).toBe(`13382.00`);
    expect(money(g, `/form8995Line15`)).toBe(`6602.00`);
    expect(money(g, `/taxableIncome`)).toBe(`60309.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`60325.00`);
    expect(money(g, `/taxOnTaxableIncomeRegularRates`)).toBe(`7984.00`);
  });

  it(`stops when box 4a is greater than zero`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/qbiStatementStops`];
    const g = fg(
      single({
        [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`5000`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`5000`),
      })
    );
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(false);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(true);
    expect(flag(g, `/flowKnockoutScheduleEPartIIQbiCode`)).toBe(true);
  });

  it(`stops when statement QBI does not equal box 1`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/form1065Box20ZSupported`];
    const g = fg(single(statement(partnershipId, `39000`)));
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(false);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(true);
  });

  it(`stops when box 14 code A is not the owner's whole Schedule SE line 2`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/form1065Box20ZSeTiesOut`];
    const g = fg(
      single({
        [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`38000`),
      })
    );
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSeTiesOut`)).toBe(false);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(true);
  });

  it(`stops when the same filer also has Schedule C profit`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/qbiStatementStops`, `/flowKnockoutScheduleCQbiAndK1Box14CodeA`];
    const g = fg(
      single({
        '/hadSelfEmploymentIncome': createBooleanWrapper(true),
        '/scheduleCBusinesses': createCollectionWrapper([bizId]),
        [`/scheduleCBusinesses/#${bizId}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/scheduleCBusinesses/#${bizId}/businessName`]: createStringWrapper(`Side work`),
        [`/scheduleCBusinesses/#${bizId}/writableGrossReceipts`]: createDollarWrapper(`1000`),
        [`/scheduleCBusinesses/#${bizId}/writableTotalExpenses`]: createDollarWrapper(`0`),
        [`/scheduleCBusinesses/#${bizId}/materiallyParticipates`]: createBooleanWrapper(true),
        '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      })
    );
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(true);
    expect(flag(g, `/flowKnockoutScheduleCQbiAndK1Box14CodeA`)).toBe(true);
  });

  it(`stays supported above the threshold and the existing threshold knockout fires`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutQbiAboveThreshold`, `/form8995Line11`];
    const g = fg(
      base({ '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`) }, [partnershipId], {
        ...w2(`190000`, `0`),
        ...k1(partnershipId, `P`, `44000`, statement(partnershipId, `44000`)),
      })
    );
    // Wage base is already filled by the W-2, so Social Security tax on Schedule SE is zero.
    // Medicare round(44,000 x 0.9235 x 0.029) = round(1,178.386) = 1,178. Line 13 is 589.
    expect(money(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`589.00`);
    expect(money(g, `/agi`)).toBe(`233411.00`);
    expect(money(g, `/form8995Line11`)).toBe(`217311.00`);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(true);
    expect(flag(g, `/flowKnockoutQbiAboveThreshold`)).toBe(true);
  });

  it(`supported code Z with statement REIT $1,000 is Form 8995 line 6 and leaves line 1 unchanged`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box20ZSupported`,
      `/scheduleEK1s/*/box20ZQualifiedReitForForm8995`,
      `/form8995Line1iQbi`,
      `/form8995Line6`,
    ];
    const g = fg(
      single({
        '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedReitDividends`]: createDollarWrapper(`1000`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedPtpIncome`]: createDollarWrapper(`0`),
      })
    );
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(true);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(false);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`37174.00`);
    expect(money(g, `/form8995Line6`)).toBe(`1000.00`);
  });

  it(`stops when code Z qualified PTP income is $1`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/form1065Box20ZSupported`, `/flowKnockoutScheduleEPartIIQbiCode`];
    const g = fg(
      single({
        '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedPtpIncome`]: createDollarWrapper(`1`),
      })
    );
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`)).toBe(false);
    expect(flag(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`)).toBe(true);
    expect(flag(g, `/flowKnockoutScheduleEPartIIQbiCode`)).toBe(true);
  });

  it(`stays incomplete while a code Z statement question is unanswered`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/qbiStatementStops`];
    const g = fg(
      base({ '/filingStatus': createEnumWrapper(`single`, `/filingStatusOptions`) }, [partnershipId], {
        ...w2(`60000`, `12000`),
        ...k1(partnershipId, `P`, `40000`, {
          [`/scheduleEK1s/#${partnershipId}/hasQbiStatement`]: createBooleanWrapper(true),
        }),
      })
    );
    expect(g.get(`/scheduleEK1s/#${partnershipId}/qbiStatementStops` as ConcretePath).complete).toBe(false);
    expect(g.get(`/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported` as ConcretePath).complete).toBe(false);
    expect(g.get(`/flowKnockoutScheduleEPartIIQbiCode` as ConcretePath).complete).toBe(false);
  });
});
