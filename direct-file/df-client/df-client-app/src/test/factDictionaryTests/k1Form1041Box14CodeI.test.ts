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
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeW2Data,
  mfjFilerData,
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

/**
 * Schedule K-1 (Form 1041) box 14 code I on Form 8995 line 1. #85.
 * 2026 draft Instructions for Schedule K-1 (Form 1041) for a Beneficiary, PDF p. 5, Box 14, Code I.
 * 2026 draft Instructions for Form 8995, PDF p. 5, Line 1, and PDF p. 6, Line 16.
 * Column (c) is the statement QBI. There is no self-employment reduction. 26 U.S.C. 1402(a); 26 U.S.C. 199A(c)(1).
 * A code I row is neither active nor non-active. 26 U.S.C. 199A(i)(2)(B). When a code I row exists and line 15 is
 * under $400, /flowKnockoutQbiEstateMinimumDeduction is true.
 */
const estateId = `c8f2d3b1-2222-4333-8444-555566667777`;
const estate2Id = `c8f2d3b1-2222-4333-8444-555566667778`;
const sCorpId = `b7e1c2a0-1111-4222-8333-444455556667`;
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;

const sCorpIds = [
  `b7e1c2a0-1111-4222-8333-4444555566a1`,
  `b7e1c2a0-1111-4222-8333-4444555566a2`,
  `b7e1c2a0-1111-4222-8333-4444555566a3`,
  `b7e1c2a0-1111-4222-8333-4444555566a4`,
];

const fg = (data: Record<string, unknown>) => setupFactGraph(data).factGraph;
const get = (g: ReturnType<typeof fg>, path: string) => g.get(path as ConcretePath);
const money = (g: ReturnType<typeof fg>, path: string) => {
  const r = get(g, path);
  expect(r.complete, `${path} complete`).toBe(true);
  return r.get.toString();
};
const flag = (g: ReturnType<typeof fg>, path: string) => {
  expect(get(g, path).complete, `${path} complete`).toBe(true);
  return get(g, path).get === true;
};

const statement = (id: string, qbi: string, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEEstates/#${id}/hasBox14CodeI`]: createBooleanWrapper(true),
  [`/scheduleEEstates/#${id}/employerIdentificationNumber`]: createEinWrapper(`12`, `3456789`),
  [`/scheduleEEstates/#${id}/form1041Box14IQbi`]: createDollarWrapper(qbi),
  [`/scheduleEEstates/#${id}/form1041Box14IMoreThanOneTrade`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/form1041Box14IAggregationElection`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/form1041Box14IQualifiedPtpIncome`]: createDollarWrapper(`0`),
  ...extra,
});

const estate = (id: string, box6: string, name = `Harbor Trust`, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEEstates/#${id}/entityName`]: createStringWrapper(name),
  [`/scheduleEEstates/#${id}/isForeignBeneficiary`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/isForeignTrust`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/inconsistentTreatment`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/box1`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box2a`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box2b`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box3`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box4a`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box5`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box6`]: createDollarWrapper(box6),
  [`/scheduleEEstates/#${id}/box7`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/box8`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEEstates/#${id}/box12CodeA`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${id}/hasBox12CodesBThroughI`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/hasBox12CodeJ`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/hasOtherK1Amount`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/hasBox14CodeI`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/basisLimitApplies`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/anyAmountNotAtRisk`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/passiveDeductionOrLoss`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${id}/hasPriorYearUnallowedPassiveLoss`]: createBooleanWrapper(false),
  ...extra,
});

const codeV = (id: string, qbi: string, ein: [string, string]) => ({
  [`/scheduleEK1s/#${id}/hasQbiStatement`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${id}/employerIdentificationNumber`]: createEinWrapper(ein[0], ein[1]),
  [`/scheduleEK1s/#${id}/form1120SBox17VQbi`]: createDollarWrapper(qbi),
  [`/scheduleEK1s/#${id}/form1120SBox17VMoreThanOneTrade`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1120SBox17VAggregationElection`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/form1120SBox17VQualifiedReitDividends`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${id}/form1120SBox17VQualifiedPtpIncome`]: createDollarWrapper(`0`),
});

const sCorp = (id: string, box1: string, name: string, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEK1s/#${id}/entityName`]: createStringWrapper(name),
  [`/scheduleEK1s/#${id}/entityType`]: createEnumWrapper(`S`, `/scheduleEK1EntityTypeOptions`),
  [`/scheduleEK1s/#${id}/isForeignPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/isPubliclyTradedPartnership`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/isTradingBusiness`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${id}/box1`]: createDollarWrapper(box1),
  [`/scheduleEK1s/#${id}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${id}/box14CodeA`]: createDollarWrapper(`0`),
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
  ...extra,
});

const scope = {
  '/hadSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/hadScheduleEIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
  '/scheduleEEstatesIsDone': createBooleanWrapper(true),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/flowHasSeenDeductions': createBooleanWrapper(true),
};

const wages = (amount: number, filer = primaryFilerId) => ({
  ...makeW2Data(amount, w2Id, filer),
  [`/formW2s/#${w2Id}/writableFederalWithholding`]: createDollarWrapper(`0`),
  [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(`${amount}`),
  [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(`${amount}`),
});

const minimal = () =>
  Object.fromEntries(Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`)));

const singleReturn = (box6: string, extra: Record<string, unknown> = {}, wage = 60000) => ({
  ...minimal(),
  ...baseFilerData,
  ...singleFilerData,
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  ...wages(wage),
  '/interestReports': createCollectionWrapper([]),
  ...scope,
  '/scheduleEK1s': createCollectionWrapper([]),
  '/scheduleEEstates': createCollectionWrapper([estateId]),
  ...estate(estateId, box6, `Harbor Trust`, statement(estateId, box6)),
  ...extra,
});

const mfjReturn = () => ({
  ...minimal(),
  ...baseFilerData,
  ...mfjFilerData,
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/MFJRequiredToFile': createBooleanWrapper(true),
  '/MFJDependentsFilingForCredits': createBooleanWrapper(false),
  ...wages(100000),
  '/interestReports': createCollectionWrapper([]),
  ...scope,
  '/scheduleEK1s': createCollectionWrapper([]),
  '/scheduleEEstates': createCollectionWrapper([estateId]),
  ...estate(estateId, `8000`, `Harbor Trust`, statement(estateId, `8000`)),
});

describe(`Schedule K-1 (Form 1041) box 14 code I on Form 8995`, () => {
  it(`single: code I equal to box 6 is Form 8995 line 1 with no SE reduction`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/form1041Box14ISupported`,
      `/scheduleEEstates/*/box14IQbiForForm8995`,
      `/scheduleEEstateBox14IQbiTotal`,
      `/scheduleEHasSupportedEstateQbiStatement`,
      `/form8995EstateCount`,
      `/form8995Line1iName`,
      `/form8995Line1iTin`,
      `/form8995Line1iQbi`,
      `/form8995Line2`,
      `/form8995Line5`,
      `/form8995Line11`,
      `/form8995Line14`,
      `/form8995Line15`,
      `/form8995Line16`,
      `/form8995Line17`,
      `/form8995ActiveQbi`,
      `/flowKnockoutQbiEstateMinimumDeduction`,
      `/taxableIncome`,
      `/totalTax`,
    ];
    const g = fg(singleReturn(`30000`));
    const plain = fg(singleReturn(`30000`, statement(estateId, `30000`, {
      [`/scheduleEEstates/#${estateId}/hasBox14CodeI`]: createBooleanWrapper(false),
    })));
    expect(money(g, `/scheduleEPartIIILine33AColumnF`)).toBe(`30000.00`);
    expect(money(g, `/scheduleEPartIIILine37`)).toBe(`30000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`30000.00`);
    expect(money(g, `/agi`)).toBe(`90000.00`);
    expect(money(g, `/standardDeduction`)).toBe(`16100.00`);
    expect(flag(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`)).toBe(true);
    expect(flag(g, `/scheduleEHasSupportedEstateQbiStatement`)).toBe(true);
    expect(money(g, `/form8995EstateCount`)).toBe(`1`);
    expect(get(g, `/form8995Line1iName`).get.toString()).toBe(`Harbor Trust`);
    expect(get(g, `/form8995Line1iTin`).get.toString()).toBe(`12-3456789`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`30000.00`);
    expect(get(g, `/form8995Line1iiName`).complete).toBe(false);
    expect(money(g, `/form8995Line2`)).toBe(`30000.00`);
    expect(money(g, `/form8995Line4`)).toBe(`30000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`6000.00`);
    expect(money(g, `/form8995Line11`)).toBe(`73900.00`);
    expect(money(g, `/form8995Line12`)).toBe(`0.00`);
    expect(money(g, `/form8995Line13`)).toBe(`73900.00`);
    expect(money(g, `/form8995Line14`)).toBe(`14780.00`);
    expect(money(g, `/form8995Line15`)).toBe(`6000.00`);
    expect(money(g, `/form8995ActiveQbi`)).toBe(`0.00`);
    expect(money(g, `/form8995Line16`)).toBe(`0.00`);
    expect(money(g, `/form8995Line17`)).toBe(`6000.00`);
    expect(money(g, `/taxableIncome`)).toBe(`67900.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`67925.00`);
    expect(money(g, `/totalTax`)).toBe(`9656.00`);
    expect(flag(g, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(false);
    expect(flag(g, `/flowKnockoutQbiMixedParticipation`)).toBe(false);
    expect(flag(g, `/flowKnockoutQbiAboveThreshold`)).toBe(false);
    expect(money(g, `/primaryFilerSeNetProfit`)).toBe(money(plain, `/primaryFilerSeNetProfit`));
    expect(money(g, `/form8960Line4a`)).toBe(money(plain, `/form8960Line4a`));
  });

  it(`MFJ: box 6 and code I $8,000, line 15 $1,600, tax $8,411`, ({ task }) => {
    task.meta.testedFactPaths = [`/form8995Line5`, `/form8995Line15`, `/form8995Line16`, `/taxableIncome`, `/totalTax`];
    const g = fg(mfjReturn());
    expect(money(g, `/agi`)).toBe(`108000.00`);
    expect(money(g, `/standardDeduction`)).toBe(`32200.00`);
    expect(money(g, `/form8995Line11`)).toBe(`75800.00`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`8000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`1600.00`);
    expect(money(g, `/form8995Line14`)).toBe(`15160.00`);
    expect(money(g, `/form8995Line15`)).toBe(`1600.00`);
    expect(money(g, `/form8995Line16`)).toBe(`0.00`);
    expect(money(g, `/form8995Line17`)).toBe(`1600.00`);
    expect(money(g, `/taxableIncome`)).toBe(`74200.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`74225.00`);
    expect(money(g, `/totalTax`)).toBe(`8411.00`);
    expect(flag(g, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(false);
  });

  it(`prints the code V row before the code I row and keeps line 16 on the active row`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8995Line1iQbi`,
      `/form8995Line1iiQbi`,
      `/form8995Line16`,
      `/form8995ActiveQbi`,
      `/flowKnockoutQbiMixedParticipation`,
      `/totalTax`,
    ];
    const g = fg({
      ...singleReturn(`5000`, {}, 50000),
      '/scheduleEK1s': createCollectionWrapper([sCorpId]),
      ...sCorp(sCorpId, `20000`, `Northwind Inc`, codeV(sCorpId, `20000`, [`98`, `7654321`])),
    });
    expect(get(g, `/form8995Line1iName`).get.toString()).toBe(`Northwind Inc`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`20000.00`);
    expect(get(g, `/form8995Line1iiName`).get.toString()).toBe(`Harbor Trust`);
    expect(money(g, `/form8995Line1iiQbi`)).toBe(`5000.00`);
    expect(money(g, `/form8995Line2`)).toBe(`25000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`5000.00`);
    expect(money(g, `/form8995Line11`)).toBe(`58900.00`);
    expect(money(g, `/form8995Line14`)).toBe(`11780.00`);
    expect(money(g, `/form8995Line15`)).toBe(`5000.00`);
    expect(money(g, `/form8995ActiveQbi`)).toBe(`20000.00`);
    expect(money(g, `/form8995Line16`)).toBe(`400.00`);
    expect(money(g, `/form8995Line17`)).toBe(`5000.00`);
    expect(money(g, `/taxableIncome`)).toBe(`53900.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`53925.00`);
    expect(money(g, `/totalTax`)).toBe(`6576.00`);
    expect(flag(g, `/flowKnockoutQbiMixedParticipation`)).toBe(false);
    expect(flag(g, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(false);
  });

  it(`stops when a code I row exists and line 15 is under $400, and not at $400`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutQbiEstateMinimumDeduction`, `/form8995Line15`, `/form8995Line16`];
    const under = fg(singleReturn(`1500`, {}, 40000));
    expect(money(under, `/form8995Line5`)).toBe(`300.00`);
    expect(money(under, `/form8995Line15`)).toBe(`300.00`);
    expect(flag(under, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(true);
    const at = fg(singleReturn(`2000`, {}, 40000));
    expect(money(at, `/form8995Line5`)).toBe(`400.00`);
    expect(money(at, `/form8995Line15`)).toBe(`400.00`);
    expect(money(at, `/form8995Line16`)).toBe(`0.00`);
    expect(money(at, `/form8995Line17`)).toBe(`400.00`);
    expect(money(at, `/taxableIncome`)).toBe(`25500.00`);
    expect(money(at, `/roundedTaxableIncome`)).toBe(`25525.00`);
    expect(money(at, `/totalTax`)).toBe(`2815.00`);
    expect(flag(at, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(false);
  });

  const stops = (label: string, extra: Record<string, unknown>, box6 = `30000`) => {
    it(`stops: ${label}`, () => {
      const g = fg(singleReturn(box6, extra));
      expect(flag(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`)).toBe(false);
      expect(flag(g, `/scheduleEEstates/#${estateId}/qbiStatementStops`)).toBe(true);
      expect(flag(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`)).toBe(true);
      expect(flag(g, `/scheduleEHasSupportedEstateQbiStatement`)).toBe(false);
    });
  };
  stops(`code I QBI does not equal box 6`, statement(estateId, `29000`));
  stops(`more than one trade`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IMoreThanOneTrade`]: createBooleanWrapper(true),
  }));
  it(`qualified REIT dividends of $100 stay on the supported path`, () => {
    const g = fg(
      singleReturn(
        `30000`,
        statement(estateId, `30000`, {
          [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`100`),
        })
      )
    );
    expect(flag(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`)).toBe(true);
    expect(flag(g, `/scheduleEEstates/#${estateId}/qbiStatementStops`)).toBe(false);
    expect(flag(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`)).toBe(false);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`30000.00`);
    expect(money(g, `/form8995Line6`)).toBe(`100.00`);
  });
  stops(`qualified PTP income`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedPtpIncome`]: createDollarWrapper(`50`),
  }));
  stops(`qualified PTP income of $1`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedPtpIncome`]: createDollarWrapper(`1`),
  }));
  stops(`qualified PTP income of $1 with REIT dividends`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedPtpIncome`]: createDollarWrapper(`1`),
  }));
  stops(`REIT dividends when QBI does not equal box 6`, statement(estateId, `29000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
  }));
  stops(
    `REIT dividends when box 6 is zero`,
    statement(estateId, `0`, {
      [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
    }),
    `0`
  );
  stops(`more than one trade with REIT dividends`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IMoreThanOneTrade`]: createBooleanWrapper(true),
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
  }));
  stops(`aggregation with REIT dividends`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IAggregationElection`]: createBooleanWrapper(true),
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
  }));
  stops(`aggregation`, statement(estateId, `30000`, {
    [`/scheduleEEstates/#${estateId}/form1041Box14IAggregationElection`]: createBooleanWrapper(true),
  }));
  stops(
    `box 6 is zero`,
    statement(estateId, `0`),
    `0`
  );
  stops(`another K-1 amount with code I`, {
    ...statement(estateId, `30000`),
    [`/scheduleEEstates/#${estateId}/hasOtherK1Amount`]: createBooleanWrapper(true),
  });

  it(`stops above the threshold`, () => {
    const g = fg(singleReturn(`20000`, {}, 200000));
    expect(money(g, `/form8995Line11`)).toBe(`203900.00`);
    expect(flag(g, `/flowKnockoutQbiAboveThreshold`)).toBe(true);
    expect(flag(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`)).toBe(true);
  });

  it(`four code V rows and two code I rows stop for more than five businesses`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutForm8995MoreThanFiveBusinesses`,
      `/form8995Line1iQbi`,
      `/form8995Line1vQbi`,
      `/form8995Line2`,
      `/form8995Line5`,
      `/form8995Line11`,
      `/form8995Line14`,
      `/form8995Line15`,
      `/form8995Line16`,
      `/form8995Line17`,
      `/taxableIncome`,
      `/totalTax`,
    ];
    // W-2 $60,000. Code V $1,000, $2,000, $3,000, $4,000. Code I $5,000 and $6,000.
    // Line 1 shows the four K-1 rows and the first estate. Line 2 includes the sixth row.
    const amounts = [`1000`, `2000`, `3000`, `4000`];
    const names = [`Alpha Inc`, `Bravo Inc`, `Charlie Inc`, `Delta Inc`];
    const eins: [string, string][] = [
      [`11`, `1111111`],
      [`22`, `2222222`],
      [`33`, `3333333`],
      [`44`, `4444444`],
    ];
    const k1s = Object.assign(
      {},
      ...sCorpIds.map((id, i) => sCorp(id, amounts[i], names[i], codeV(id, amounts[i], eins[i])))
    );
    const g = fg({
      ...singleReturn(`5000`),
      '/scheduleEK1s': createCollectionWrapper(sCorpIds),
      ...k1s,
      '/scheduleEEstates': createCollectionWrapper([estateId, estate2Id]),
      ...estate(estateId, `5000`, `Harbor Trust`, statement(estateId, `5000`)),
      ...estate(
        estate2Id,
        `6000`,
        `Inlet Trust`,
        statement(estate2Id, `6000`, {
          [`/scheduleEEstates/#${estate2Id}/employerIdentificationNumber`]: createEinWrapper(`98`, `7654321`),
        })
      ),
    });
    expect(money(g, `/form8995Line1iQbi`)).toBe(`1000.00`);
    expect(money(g, `/form8995Line1iiQbi`)).toBe(`2000.00`);
    expect(money(g, `/form8995Line1iiiQbi`)).toBe(`3000.00`);
    expect(money(g, `/form8995Line1ivQbi`)).toBe(`4000.00`);
    expect(money(g, `/form8995Line1vQbi`)).toBe(`5000.00`);
    expect(money(g, `/form8995Line2`)).toBe(`21000.00`);
    expect(money(g, `/form8995Line3`)).toBe(`0.00`);
    expect(money(g, `/form8995Line4`)).toBe(`21000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`4200.00`);
    expect(money(g, `/form8995Line6`)).toBe(`0.00`);
    expect(money(g, `/form8995Line7`)).toBe(`0.00`);
    expect(money(g, `/form8995Line8`)).toBe(`0.00`);
    expect(money(g, `/form8995Line9`)).toBe(`0.00`);
    expect(money(g, `/form8995Line10`)).toBe(`4200.00`);
    expect(money(g, `/agi`)).toBe(`81000.00`);
    expect(money(g, `/form8995Line11`)).toBe(`64900.00`);
    expect(money(g, `/form8995Line13`)).toBe(`64900.00`);
    expect(money(g, `/form8995Line14`)).toBe(`12980.00`);
    expect(money(g, `/form8995Line15`)).toBe(`4200.00`);
    expect(money(g, `/form8995ActiveQbi`)).toBe(`10000.00`);
    expect(money(g, `/form8995Line16`)).toBe(`400.00`);
    expect(money(g, `/form8995Line17`)).toBe(`4200.00`);
    expect(money(g, `/taxableIncome`)).toBe(`60700.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`60725.00`);
    expect(money(g, `/totalTax`)).toBe(`8072.00`);
    expect(flag(g, `/flowKnockoutForm8995MoreThanFiveBusinesses`)).toBe(true);
    expect(flag(g, `/flowKnockoutQbiAboveThreshold`)).toBe(false);
    expect(flag(g, `/flowKnockoutQbiMixedParticipation`)).toBe(false);
    expect(flag(g, `/flowKnockoutQbiEstateMinimumDeduction`)).toBe(false);
  });

  it(`an unanswered code I statement is incomplete, not false`, () => {
    const facts = singleReturn(`30000`);
    delete facts[`/scheduleEEstates/#${estateId}/form1041Box14IQbi`];
    const g = fg(facts);
    expect(get(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`).complete).toBe(false);
    expect(get(g, `/scheduleEEstates/#${estateId}/qbiStatementStops`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`).complete).toBe(false);
    expect(get(g, `/flowKnockoutQbiEstateMinimumDeduction`).complete).toBe(false);
  });

  it(`an unanswered REIT field on an otherwise-supported statement is incomplete, not false`, () => {
    const facts = singleReturn(`30000`);
    delete facts[`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`];
    const g = fg(facts);
    expect(get(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`).complete).toBe(false);
    expect(get(g, `/scheduleEEstates/#${estateId}/qbiStatementStops`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`).complete).toBe(false);
  });

  const reitOnStatement = {
    [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`2000`),
    [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`0`),
    [`/scheduleEEstates/#${estateId}/form1041Box14IQualifiedReitDividends`]: createDollarWrapper(`2000`),
  };

  it(`supported code I plus statement REIT $2,000 is Form 8995 line 6 once`, ({ task }) => {
    // Same #390 single fixture, plus box 2a $2,000 (box 2b $0) and statement REIT $2,000.
    // Rev. Proc. 2025-32 §4.01 Table 3: midpoint $69,525. 10% of $12,400 + 12% of $38,000 + 22% of $19,125
    // = $10,007.50, half-up to $10,008. The REIT amount is not a second Part III income item.
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/form1041Box14ISupported`,
      `/scheduleEEstates/*/box14IQualifiedReitForForm8995`,
      `/scheduleEEstateBox14IQualifiedReitTotal`,
      `/form8995Line1iQbi`,
      `/form8995Line5`,
      `/form8995Line6`,
      `/form8995Line8`,
      `/form8995Line9`,
      `/form8995Line10`,
      `/form8995Line11`,
      `/form8995Line15`,
      `/form8995Line17`,
      `/agi`,
      `/taxableIncome`,
      `/totalTax`,
      `/form8960Line4a`,
    ];
    const g = fg(singleReturn(`30000`, reitOnStatement));
    const plain = fg(
      singleReturn(`30000`, {
        [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`2000`),
        [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`0`),
        [`/scheduleEEstates/#${estateId}/hasBox14CodeI`]: createBooleanWrapper(false),
      })
    );
    expect(flag(g, `/scheduleEEstates/#${estateId}/form1041Box14ISupported`)).toBe(true);
    expect(flag(g, `/scheduleEEstates/#${estateId}/qbiStatementStops`)).toBe(false);
    expect(flag(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`)).toBe(false);
    expect(money(g, `/scheduleEPartIIILine33AColumnF`)).toBe(`30000.00`);
    expect(money(g, `/scheduleEPartIIILine37`)).toBe(`30000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`30000.00`);
    expect(money(g, `/selfEmploymentTax`)).toBe(`0.00`);
    expect(money(g, `/primaryFilerSeNetProfit`)).toBe(money(plain, `/primaryFilerSeNetProfit`));
    expect(money(g, `/form8960Line4a`)).toBe(money(plain, `/form8960Line4a`));
    expect(money(g, `/form8960Line4a`)).toBe(`0.00`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`30000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`6000.00`);
    expect(money(g, `/form8995Line6`)).toBe(`2000.00`);
    expect(money(g, `/form8995Line7`)).toBe(`0.00`);
    expect(money(g, `/form8995Line8`)).toBe(`2000.00`);
    expect(money(g, `/form8995Line9`)).toBe(`400.00`);
    expect(money(g, `/form8995Line10`)).toBe(`6400.00`);
    expect(money(g, `/agi`)).toBe(`92000.00`);
    expect(money(g, `/form8995Line11`)).toBe(`75900.00`);
    expect(money(g, `/form8995Line12`)).toBe(`0.00`);
    expect(money(g, `/form8995Line13`)).toBe(`75900.00`);
    expect(money(g, `/form8995Line14`)).toBe(`15180.00`);
    expect(money(g, `/form8995Line15`)).toBe(`6400.00`);
    expect(money(g, `/form8995Line16`)).toBe(`0.00`);
    expect(money(g, `/form8995Line17`)).toBe(`6400.00`);
    expect(money(g, `/taxableIncome`)).toBe(`69500.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`69525.00`);
    expect(money(g, `/totalTax`)).toBe(`10008.00`);
    // Form 8995 still has no MeF mapping, so this pre-existing knockout stays true. The income path does not stop.
    expect(flag(g, `/flowKnockoutForm8995WithoutTy2026Template`)).toBe(true);
    expect(flag(g, `/flowIsKnockedOut`)).toBe(true);
  });

  it(`line 6 adds 1099-DIV box 5 to the statement REIT dividends`, ({ task }) => {
    // Box 1b is $0, so this case does not pin the QDCG worksheet or the tax table.
    task.meta.testedFactPaths = [
      `/form8995Line6`,
      `/form8995Line9`,
      `/form8995Line10`,
      `/flowKnockoutSection199ADividendsHoldingPeriod`,
    ];
    const divId = `86a00000-0000-4000-8000-0000000000d5`;
    const g = fg(
      singleReturn(`30000`, {
        ...reitOnStatement,
        '/dividendReports': createCollectionWrapper([divId]),
        '/dividendReportsIsDone': createBooleanWrapper(true),
        [`/dividendReports/#${divId}/filer`]: createCollectionItemWrapper(primaryFilerId),
        [`/dividendReports/#${divId}/payer`]: createStringWrapper(`Index Fund Co`),
        [`/dividendReports/#${divId}/ordinaryDividends`]: createDollarWrapper(`1000`),
        [`/dividendReports/#${divId}/writableQualifiedDividends`]: createDollarWrapper(`0`),
        [`/dividendReports/#${divId}/writableSection199ADividends`]: createDollarWrapper(`1000`),
        [`/dividendReports/#${divId}/section199ADividendsHoldingPeriodMet`]: createBooleanWrapper(true),
        [`/dividendReports/#${divId}/hasUnsupportedBoxes`]: createBooleanWrapper(false),
        [`/dividendReports/#${divId}/receivedAsNominee`]: createBooleanWrapper(false),
        [`/dividendReports/#${divId}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
      })
    );
    expect(money(g, `/form8995Line6`)).toBe(`3000.00`);
    expect(money(g, `/form8995Line9`)).toBe(`600.00`);
    expect(money(g, `/form8995Line10`)).toBe(`6600.00`);
    expect(flag(g, `/flowKnockoutSection199ADividendsHoldingPeriod`)).toBe(false);
  });
});
