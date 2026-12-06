import { describe, it, expect } from 'vitest';
import {
  createBooleanWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEinWrapper,
  createEnumWrapper,
  createStringWrapper,
  createTinWrapper,
} from '../persistenceWrappers.js';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { setupFactGraph } from '../setupFactGraph.js';
import {
  baseFilerData,
  filerWithRefundDueData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeW2Data,
  primaryFilerId,
  singleFilerData,
  uuid,
} from '../testData.js';

/**
 * Schedule E Part I MVP (#38). Cites live in backend/src/main/resources/tax/scheduleE.xml:
 * Schedule E (2026 draft) lines 3, 4, 20, 21, 26 -> Schedule 1 line 5; 26 U.S.C. 61(a)(5)-(6), 212;
 * knockouts: 469 / 465 / 461(l) (loss), Form 4562 (depreciation), 280A (personal use), 32(i)(2)(C).
 * Part II (#85): line 28 column (k) for domestic partnership or S corporation box 1 with material
 * participation, and column (h) for nonnegative box 1 without it. A passive loss still stops.
 * Part III (#85): line 33 column (f) for domestic estate or trust box 6 with material participation, plus
 * nonnegative box 5. Nonnegative box 7 is line 33 column (d) and Schedule 1 line 5. A loss and a prior-year
 * unallowed passive loss stop the return. Box 5 is net investment income on Form 8960. Material-participation
 * box 6 is not. Nonnegative box 8 is line 33 column (d) and Form 8960 line 4a. 2026 draft Schedule K-1
 * (Form 1041), page 2: "8. Other rental income" is reported on "Schedule E, line 33, column (d) or (f)".
 * 26 U.S.C. 469(c)(2) and 469(c)(4). A loss stops the return. Box 12 code A is Form 6251 line 2j. Codes B through I
 * stop the return.
 * Part IV is an explicit stop, including a Schedule Q holder who
 * has no Part II income. Line 39 stays incomplete when the answer is yes.
 */
const supported = {
  '/hadScheduleEIncome': createBooleanWrapper(true),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEProvidesSubstantialServices': createBooleanWrapper(false),
  '/scheduleEHasPersonalUse': createBooleanWrapper(false),
  '/scheduleEHasDepreciation': createBooleanWrapper(false),
  '/scheduleEAnyPropertyLoss': createBooleanWrapper(false),
  '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(false),
  '/scheduleEWritableRents': createDollarWrapper(`12000`),
  '/scheduleEWritableRoyalties': createDollarWrapper(`500`),
  '/scheduleEWritableExpenses': createDollarWrapper(`4000`),
};
const fg = (extra: Record<string, unknown> = {}) =>
  setupFactGraph({ ...filerWithRefundDueData, ...extra } as typeof filerWithRefundDueData).factGraph;
const get = (g: ReturnType<typeof fg>, p: string) => g.get(p as ConcretePath);

const partnershipId = `b7e1c2a0-1111-4222-8333-444455556666`;
const sCorpId = `b7e1c2a0-1111-4222-8333-444455556667`;
/** Supported Part II entity: domestic, box 1 only, material participation, every other box zero. */
const k1 = (id: string, box1: string, type: `P` | `S`, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEK1s/#${id}/entityName`]: createStringWrapper(type === `P` ? `Northwind Partners` : `Northwind Inc`),
  [`/scheduleEK1s/#${id}/entityType`]: createEnumWrapper(type, `/scheduleEK1EntityTypeOptions`),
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
const partIIGate = {
  '/hadScheduleEIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
};

describe(`Schedule E Part I MVP (#38)`, () => {
  it(`unanswered K-1 question is incomplete and answered no is not knocked out (#238)`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleENetIncome`,
      `/flowKnockoutScheduleEPartII`,
      `/scheduleESectionIsComplete`,
      `/flowIsKnockedOut`,
      `/totalIncome`,
    ];
    const withoutK1: Record<string, unknown> = { ...filerWithRefundDueData };
    delete withoutK1['/scheduleEHasPartIIIncome'];
    const base = setupFactGraph(withoutK1).factGraph;
    const noRental = setupFactGraph({
      ...withoutK1,
      '/hadScheduleEIncome': createBooleanWrapper(false),
    }).factGraph;
    const answeredNo = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
    });
    expect(get(base, `/scheduleENetIncome`).get.toString()).toBe(`0.00`);
    expect(get(noRental, `/totalIncome`).get.toString()).toBe(get(base, `/totalIncome`).get.toString());
    // Asked of every filer. While blank the knockout is incomplete, so /flowIsKnockedOut is incomplete and the
    // section is not done. An answered no is complete false.
    for (const g of [base, noRental]) {
      expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
      expect(get(g, `/flowIsKnockedOut`).complete).toBe(false);
      expect(get(g, `/scheduleESectionIsComplete`).get).toBe(false);
    }
    expect(get(answeredNo, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(answeredNo, `/flowKnockoutScheduleEPartII`).complete).toBe(true);
    expect(get(answeredNo, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`supported case: $12,000 rents + $500 royalties - $4,000 expenses = $8,500 to Schedule 1 line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleENetIncome`, `/totalIncome`, `/requiresSchedule1`, `/flowIsKnockedOut`];
    const base = fg();
    const g = fg(supported);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`8500.00`);
    expect(Number(get(g, `/totalIncome`).get.toString())).toBe(Number(get(base, `/totalIncome`).get.toString()) + 8500);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    // filerWithRefundDueData is not EITC-qualified, so the 32(i)(2)(C) knockout stays off.
    expect(get(g, `/flowKnockoutScheduleEEitc`).get).toBe(false);
    // #83: AGI here is $208,500 (single), over the $200,000 §1411(b)(3) threshold
    // (https://www.law.cornell.edu/uscode/text/26/1411). Form 8960 doesn't model Schedule E rents
    // (§1411(c)(1)(A)(i) trade-or-business and passive rules), so the NIIT knockout is the only stop.
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  const cases: [string, string, Record<string, unknown>][] = [
    [
      `net loss (469/465/461(l))`,
      `/flowKnockoutScheduleELoss`,
      { '/scheduleEWritableExpenses': createDollarWrapper(`20000`) },
    ],
    [`loss on one property`, `/flowKnockoutScheduleELoss`, { '/scheduleEAnyPropertyLoss': createBooleanWrapper(true) }],
    [
      `depreciation (Form 4562)`,
      `/flowKnockoutScheduleEDepreciation`,
      { '/scheduleEHasDepreciation': createBooleanWrapper(true) },
    ],
    [
      `personal use (280A)`,
      `/flowKnockoutScheduleEPersonalUse`,
      { '/scheduleEHasPersonalUse': createBooleanWrapper(true) },
    ],
    [
      `substantial services (Schedule C, SE tax)`,
      `/flowKnockoutScheduleESubstantialServices`,
      { '/scheduleEProvidesSubstantialServices': createBooleanWrapper(true) },
    ],
  ];
  for (const [label, ko, extra] of cases) {
    it(`knocks out ${label} on an otherwise clean return`, ({ task }) => {
      task.meta.testedFactPaths = [ko, `/flowIsKnockedOut`];
      const clean = fg({ ...supported, '/scheduleEWritableRoyalties': createDollarWrapper(`0`) });
      const g = fg({ ...supported, '/scheduleEWritableRoyalties': createDollarWrapper(`0`), ...extra });
      expect(get(clean, ko).get).toBe(false);
      expect(get(g, ko).get).toBe(true);
      expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    });
  }

  it(`#185: trade-or-business question is complete false without Part I income and required with it`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleETradeOrBusinessQbi`, `/scheduleESectionIsComplete`];
    const base = fg();
    const no = fg({ '/hadScheduleEIncome': createBooleanWrapper(false) });
    for (const g of [base, no]) {
      expect(get(g, `/flowKnockoutScheduleETradeOrBusinessQbi`).complete).toBe(true);
      expect(get(g, `/flowKnockoutScheduleETradeOrBusinessQbi`).get).toBe(false);
    }
    const { '/scheduleERentalIsTradeOrBusiness': _omit, ...unanswered } = supported;
    const g = fg(unanswered);
    // An unanswered question never passes: the knockout stays incomplete and the section can't complete.
    expect(get(g, `/flowKnockoutScheduleETradeOrBusinessQbi`).complete).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(false);
    const answeredNo = fg(supported);
    expect(get(answeredNo, `/flowKnockoutScheduleETradeOrBusinessQbi`).complete).toBe(true);
    expect(get(answeredNo, `/flowKnockoutScheduleETradeOrBusinessQbi`).get).toBe(false);
    // A yes with no finished property fails closed: the knockout stays incomplete.
    const yesOnly = fg({ ...supported, '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(true) });
    expect(get(yesOnly, `/flowKnockoutScheduleETradeOrBusinessQbi`).complete).toBe(false);
    expect(get(yesOnly, `/scheduleESectionIsComplete`).get).toBe(false);
  });

  const prop = `e1850000-0000-4000-8000-000000000001`;
  const section162 = (extra: Record<string, unknown> = {}) => ({
    ...supported,
    '/scheduleEWritableRoyalties': createDollarWrapper(`0`),
    '/scheduleEWritableExpenses': createDollarWrapper(`0`),
    '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(true),
    '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
    '/qbiIsCooperativePatron': createBooleanWrapper(false),
    '/scheduleEProperties': createCollectionWrapper([prop]),
    '/scheduleEPropertiesIsDone': createBooleanWrapper(true),
    [`/scheduleEProperties/#${prop}/propertyName`]: createStringWrapper(`Oak Street Rental`),
    [`/scheduleEProperties/#${prop}/writableRents`]: createDollarWrapper(`12000`),
    [`/scheduleEProperties/#${prop}/writableRoyalties`]: createDollarWrapper(`0`),
    [`/scheduleEProperties/#${prop}/writableExpenses`]: createDollarWrapper(`0`),
    [`/scheduleEProperties/#${prop}/materiallyParticipates`]: createBooleanWrapper(true),
    [`/scheduleEProperties/#${prop}/reliesOnRp201938SafeHarbor`]: createBooleanWrapper(false),
    [`/scheduleEProperties/#${prop}/isAggregated`]: createBooleanWrapper(false),
    [`/scheduleEProperties/#${prop}/hasSuspendedPassiveLoss`]: createBooleanWrapper(false),
    ...extra,
  });

  it(`section 162 rental is Form 8995 line 1 and the safe-harbor stops still refuse`, ({ task }) => {
    // 26 U.S.C. 199A(c)(1). 2026 Instructions for Form 8995 draft, PDF p. 5, Line 1.
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleETradeOrBusinessQbi`,
      `/form8995Required`,
      `/form8995Line1iQbi`,
      `/scheduleESectionIsComplete`,
    ];
    const ok = fg(section162());
    expect(get(ok, `/flowKnockoutScheduleETradeOrBusinessQbi`).complete).toBe(true);
    expect(get(ok, `/flowKnockoutScheduleETradeOrBusinessQbi`).get).toBe(false);
    expect(get(ok, `/form8995Required`).get).toBe(true);
    expect(get(ok, `/form8995Line1iName`).get).toBe(`Oak Street Rental`);
    expect(get(ok, `/form8995Line1iTin`).complete).toBe(true);
    expect(get(ok, `/form8995Line1iTin`).get.toString()).toBe(get(ok, `/primaryFiler/tin`).get.toString());
    expect(get(ok, `/form8995Line1iQbi`).get.toString()).toBe(`12000.00`);
    expect(get(ok, `/scheduleESectionIsComplete`).get).toBe(true);
    for (const [path, key] of [
      [`/scheduleEProperties/#${prop}/reliesOnRp201938SafeHarbor`, `safe harbor`],
      [`/scheduleEProperties/#${prop}/isAggregated`, `aggregation`],
      [`/scheduleEProperties/#${prop}/hasSuspendedPassiveLoss`, `suspended loss`],
    ] as const) {
      const stopped = fg(section162({ [path]: createBooleanWrapper(true) }));
      expect(get(stopped, `/flowKnockoutScheduleETradeOrBusinessQbi`).get, key).toBe(true);
      expect(get(stopped, `/flowIsKnockedOut`).get, key).toBe(true);
      expect(get(stopped, `/form8995Line1iTin`).complete, key).toBe(key !== `aggregation`);
    }
    // 26 U.S.C. 199A(c)(3)(A)(ii): line 1(c) cannot exceed the Part I net included in taxable income.
    const rentsOver = fg(section162({ '/scheduleEWritableRents': createDollarWrapper(`11000`) }));
    expect(get(rentsOver, `/flowKnockoutScheduleETradeOrBusinessQbi`).get).toBe(true);
    const line1cOver = fg(
      section162({
        '/scheduleEWritableRents': createDollarWrapper(`12000`),
        '/scheduleEWritableExpenses': createDollarWrapper(`4000`),
      })
    );
    expect(get(line1cOver, `/scheduleENetIncome`).get.toString()).toBe(`8000.00`);
    expect(get(line1cOver, `/form8995Line1iQbi`).get.toString()).toBe(`12000.00`);
    expect(get(line1cOver, `/flowKnockoutScheduleETradeOrBusinessQbi`).get).toBe(true);
    expect(get(line1cOver, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`K-1 yes without details stays incomplete and is not filed as zero (#85)`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleENetIncome`,
      `/schedule1Line5`,
      `/scheduleEPartIILine32`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/scheduleESectionIsComplete`,
    ];
    // A yes is not a blanket stop. Line 32 stays incomplete until the entities show the supported path or an
    // out-of-scope fact, so Schedule 1 line 5 is not a silent zero. 2026 draft Schedule E, PDF p. 4, line 41.
    const g = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
    });
    expect(get(g, `/hasScheduleEIncome`).get).toBe(false);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine32`).complete).toBe(false);
    expect(get(g, `/schedule1Line5`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(false);
    const section = get(g, `/scheduleESectionIsComplete`);
    expect(Boolean(section.complete && section.get)).toBe(false);
  });

  it(`Schedule C plus K-1 box 14 code A is on line 2 and stops for the QBI split (#84)`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeNetProfit`,
      `/flowKnockoutScheduleEPartIIBox14CodeA`,
      `/flowKnockoutScheduleCQbiAndK1Box14CodeA`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule SE, PDF p. 2, line 2 adds Schedule C line 31 and nonfarm box 14 code A.
    // 26 U.S.C. 1402(a). Treas. Reg. 1.199A-3(b)(1)(vi) attributes the deductible part of SE tax to each
    // trade. $10,000 gross - $2,000 expenses = $8,000. Box 14 code A $12,000. Line 2 is $20,000. The
    // return stops because that split is not computed.
    const businessId = `a59c03d1-af4a-447f-96aa-d19397048a01`;
    const scheduleC = {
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
      [`/scheduleCBusinesses/#${businessId}/businessName`]: createStringWrapper(`Gig Work`),
      [`/scheduleCBusinesses/#${businessId}/writableGrossReceipts`]: createDollarWrapper(`10000`),
      [`/scheduleCBusinesses/#${businessId}/writableTotalExpenses`]: createDollarWrapper(`2000`),
      [`/scheduleCBusinesses/#${businessId}/materiallyParticipates`]: createBooleanWrapper(true),
      '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
      '/hadScheduleEIncome': createBooleanWrapper(false),
    };
    const withoutK1 = fg({ ...scheduleC, '/scheduleEHasPartIIIncome': createBooleanWrapper(false) });
    const box14 = k1(partnershipId, `0`, `P`, {
      [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`12000`),
    });
    const withK1 = fg({
      ...scheduleC,
      '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
      '/scheduleEPartIILine27': createBooleanWrapper(false),
      '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      '/scheduleEK1sIsDone': createBooleanWrapper(true),
      ...box14,
    });
    expect(get(withoutK1, `/primaryFilerSeNetProfit`).get.toString()).toBe(`8000.00`);
    expect(get(withoutK1, `/flowKnockoutScheduleCQbiAndK1Box14CodeA`).get).toBe(false);
    expect(get(withK1, `/primaryFilerSeNetProfit`).get.toString()).toBe(`20000.00`);
    expect(get(withK1, `/scheduleENetIncome`).get.toString()).toBe(`0.00`);
    expect(get(withK1, `/flowKnockoutScheduleEPartIIBox14CodeA`).get).toBe(false);
    expect(get(withK1, `/flowKnockoutScheduleCQbiAndK1Box14CodeA`).get).toBe(true);
    expect(get(withK1, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(withK1, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`EITC-qualifying return with rental profit is knocked out (32(i)(2)(C))`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleEEitc`, `/flowIsKnockedOut`];
    const eitcBase = {
      ...Object.fromEntries(Object.entries(baseFilerData).filter(([k]) => !k.startsWith(`/formW2s`))),
      '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1995-01-01`),
      '/eitcQcOfAnother': createBooleanWrapper(false),
      '/eitcHadImproperClaims': createBooleanWrapper(false),
      [`/formW2s/#${uuid}/writableWages`]: createDollarWrapper(`12000`),
      [`/formW2s/#${uuid}/writableFederalWithholding`]: createDollarWrapper(`500`),
    };
    const rental = {
      ...supported,
      '/scheduleEWritableRents': createDollarWrapper(`1500`),
      '/scheduleEWritableRoyalties': createDollarWrapper(`0`),
      '/scheduleEWritableExpenses': createDollarWrapper(`500`),
    };
    const noRental = fg(eitcBase);
    const g = fg({ ...eitcBase, ...rental });
    expect(get(noRental, `/eitcQualified`).get).toBe(true);
    expect(get(noRental, `/flowKnockoutScheduleEEitc`).get).toBe(false);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/eitcQualified`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEEitc`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
});

const partIIKnockouts = [
  `/flowKnockoutScheduleEPartII`,
  `/flowKnockoutScheduleEPartIIMoreThanTwenty`,
  `/flowKnockoutScheduleEPartIIIMoreThanTen`,
  `/flowKnockoutScheduleEPartIILoss`,
  `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
  `/flowKnockoutScheduleEPartIIBox14CodeA`,
  `/flowKnockoutScheduleEPartIIBox14CodeAReduction`,
  `/flowKnockoutScheduleEPartIIBox14CodeAFarm`,
  `/flowKnockoutScheduleEPartIIBox14CodeALimitedPartner`,
  `/flowKnockoutScheduleEPartIIBox14CodeAMfj`,
  `/flowKnockoutScheduleCQbiAndK1Box14CodeA`,
  `/flowKnockoutScheduleEPartIIQbiCode`,
  `/flowKnockoutScheduleEPartIIOtherK1Amount`,
  `/flowKnockoutScheduleEPartIIPtep`,
  `/flowKnockoutScheduleEPartIICleanRenewableEnergyBond`,
  `/flowKnockoutScheduleEPartIIQualifiedDividends`,
  `/flowKnockoutScheduleEPartIIColumnE`,
  `/flowKnockoutScheduleEPartIIColumnF`,
  `/flowKnockoutScheduleEPartIIForeignOrPtp`,
  `/flowKnockoutScheduleEPartIITrading`,
  `/flowKnockoutScheduleEPartIILine27`,
  `/flowKnockoutScheduleEPartIII`,
  `/flowKnockoutScheduleEPartIIILoss`,
  `/flowKnockoutScheduleEPartIIINotMaterialParticipation`,
  `/flowKnockoutScheduleEPartIIIBox5`,
  `/flowKnockoutScheduleEPartIIIBox7`,
  `/flowKnockoutScheduleEPartIIIPriorYearPassiveLoss`,
  `/flowKnockoutScheduleEPartIIIBox8`,
  `/flowKnockoutScheduleEPartIIIBox2b`,
  `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`,
  `/flowKnockoutScheduleEPartIIIOtherK1Amount`,
  `/flowKnockoutScheduleEPartIIIBasis`,
  `/flowKnockoutScheduleEPartIIIAtRisk`,
  `/flowKnockoutScheduleEPartIII` + `PassiveLoss`,
  `/flowKnockoutScheduleEPartIIIForeign`,
  `/flowKnockoutScheduleEPartIIIInconsistent`,
  `/flowKnockoutScheduleEPartIV`,
  `/flowKnockoutScheduleEPartIIKiddieTax`,
];

describe(`Schedule E Part II ordinary income (#85)`, () => {
  it(`one Form 1065 K-1 box 1 $12,000 with material participation is column (k) and Schedule 1 line 5`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIILine28AColumnK`,
      `/scheduleEPartIILine29aColumnK`,
      `/scheduleEPartIILine30`,
      `/scheduleEPartIILine32`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartII`,
      `/form8960Line4a`,
    ];
    // Schedule E (2026) draft, PDF p. 3, column (k) nonpassive income; line 30 adds columns (h) and (k) of line
    // 29a; line 32 combines lines 30 and 31. PDF p. 4, line 41 goes to Schedule 1 line 5. 26 U.S.C. 702(a)(8).
    const partI = fg(supported);
    const g = fg({
      ...supported,
      ...partIIGate,
      '/hadScheduleEIncome': createBooleanWrapper(true),
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      ...k1(partnershipId, `12000`, `P`),
    });
    expect(get(g, `/scheduleEPartIILine28AColumnK`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/columnH`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine29aColumnH`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine29aColumnK`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/scheduleEPartIILine30`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/scheduleEPartIILine31`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`8500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`20500.00`);
    expect(Number(get(g, `/totalIncome`).get.toString())).toBe(
      Number(get(partI, `/totalIncome`).get.toString()) + 12000
    );
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    // 26 U.S.C. 1411(c)(2): material-participation ordinary income that is not a trading business is not NII.
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(get(partI, `/form8960Line4a`).get.toString());
    // Box 20 code Z / box 17 code V are blank, so Form 8995 line 6 stays zero. Box 14 code A is zero, so
    // Schedule SE line 2 is not increased. 26 U.S.C. 199A(c); 26 U.S.C. 1402(a).
    expect(get(g, `/form8995Line6`).get.toString()).toBe(`0.00`);
    expect(get(g, `/primaryFilerSeNetProfit`).get.toString()).toBe(
      get(partI, `/primaryFilerSeNetProfit`).get.toString()
    );
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`a partnership of $8,000 and an S corporation of $4,500 total $12,500 on lines 30 and 32`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEPartIILine30`, `/scheduleEPartIILine32`, `/schedule1Line5`];
    const g = fg({
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([partnershipId, sCorpId]),
      ...k1(partnershipId, `8000`, `P`),
      ...k1(sCorpId, `4500`, `S`),
    });
    expect(get(g, `/scheduleEPartIILine29aColumnK`).get.toString()).toBe(`12500.00`);
    expect(get(g, `/scheduleEPartIILine30`).get.toString()).toBe(`12500.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`12500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`12500.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/primaryFilerSeNetProfit`).get.toString()).toBe(`0.00`);
  });

  const knockouts: [string, string, Record<string, unknown>][] = [
    [
      `box 1 loss`,
      `/flowKnockoutScheduleEPartIILoss`,
      { [`/scheduleEK1s/#${partnershipId}/box1`]: createDollarWrapper(`-1000`) },
    ],
    [
      `box 14 code A reduced by expenses`,
      `/flowKnockoutScheduleEPartIIBox14CodeAReduction`,
      {
        [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`12000`),
        [`/scheduleEK1s/#${partnershipId}/box14CodeAWasReduced`]: createBooleanWrapper(true),
      },
    ],
    [
      `farm box 14 code A or code B`,
      `/flowKnockoutScheduleEPartIIBox14CodeAFarm`,
      { [`/scheduleEK1s/#${partnershipId}/box14CodeAIsFarm`]: createBooleanWrapper(true) },
    ],
    [
      `limited partner amount is not only guaranteed payments`,
      `/flowKnockoutScheduleEPartIIBox14CodeALimitedPartner`,
      {
        [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`12000`),
        [`/scheduleEK1s/#${partnershipId}/box14CodeANotLimitedPartnerAmount`]: createBooleanWrapper(true),
      },
    ],
    [
      `S corporation box 14 code A`,
      `/flowKnockoutScheduleEPartIIBox14CodeA`,
      {
        [`/scheduleEK1s/#${partnershipId}/entityType`]: createEnumWrapper(`S`, `/scheduleEK1EntityTypeOptions`),
        [`/scheduleEK1s/#${partnershipId}/entityName`]: createStringWrapper(`Northwind Inc`),
        [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`12000`),
      },
    ],
    [
      `box 20 code Z`,
      `/flowKnockoutScheduleEPartIIQbiCode`,
      {
        [`/scheduleEK1s/#${partnershipId}/hasQbiStatement`]: createBooleanWrapper(true),
        [`/scheduleEK1s/#${partnershipId}/employerIdentificationNumber`]: createEinWrapper(`12`, `3456789`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQbi`]: createDollarWrapper(`11000`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZMoreThanOneTrade`]: createBooleanWrapper(false),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZAggregationElection`]: createBooleanWrapper(false),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedReitDividends`]: createDollarWrapper(`0`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedPtpIncome`]: createDollarWrapper(`0`),
      },
    ],
    [
      `S corporation distribution`,
      `/flowKnockoutScheduleEPartIIColumnE`,
      {
        [`/scheduleEK1s/#${partnershipId}/entityType`]: createEnumWrapper(`S`, `/scheduleEK1EntityTypeOptions`),
        [`/scheduleEK1s/#${partnershipId}/basisComputationRequired`]: createBooleanWrapper(true),
      },
    ],
    [`line 27 yes`, `/flowKnockoutScheduleEPartIILine27`, { '/scheduleEPartIILine27': createBooleanWrapper(true) }],
  ];
  for (const [label, ko, extra] of knockouts) {
    it(`knocks out ${label}`, ({ task }) => {
      task.meta.testedFactPaths = [ko, `/flowKnockoutScheduleEPartII`, `/flowIsKnockedOut`];
      const g = fg({
        ...partIIGate,
        '/scheduleEK1s': createCollectionWrapper([partnershipId]),
        ...k1(partnershipId, `12000`, `P`),
        ...extra,
      });
      expect(get(g, ko).complete).toBe(true);
      expect(get(g, ko).get).toBe(true);
      expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
      expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    });
  }

  it(`a W-2 return with no Schedule K-1 has every Part II and Part III knockout complete false`, ({ task }) => {
    task.meta.testedFactPaths = partIIKnockouts;
    const g = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
    });
    for (const path of partIIKnockouts) {
      expect(get(g, path).complete, path).toBe(true);
      expect(get(g, path).get, path).toBe(false);
    }
  });
});

const rowId = (n: number) => `b7e1c2a0-1111-4222-8333-${String(n).padStart(12, `0`)}`;
const estateRowId = (n: number) => `c8f2d3b1-2222-4333-8444-${String(n).padStart(12, `0`)}`;
/** Form 1065 K-1s. Box 1 is $100, $200, $300, $400, $500, $600, then $100. */
const form1065s = (count: number, extra: Record<string, unknown> = {}) => {
  const ids = Array.from({ length: count }, (_, i) => rowId(i + 1));
  const rows = Object.assign(
    {},
    ...ids.map((id, i) =>
      k1(id, String(i < 6 ? (i + 1) * 100 : 100), `P`, {
        [`/scheduleEK1s/#${id}/entityName`]: createStringWrapper(
          [`Alpha Partners`, `Bravo Partners`, `Charlie Partners`, `Delta Partners`, `Echo Partners`, `Foxtrot Partners`][
            i
          ] ?? `Partner ${i + 1}`
        ),
      })
    )
  );
  return {
    ...supported,
    ...partIIGate,
    '/hadScheduleEIncome': createBooleanWrapper(true),
    // Wages of $50,000 keep MAGI at or under the 26 U.S.C. 1411(b) threshold. Part I rents and royalties
    // are net investment income, and MAGI over the threshold with Schedule E income stops on Form 8960.
    [`/formW2s/#${uuid}/writableWages`]: createDollarWrapper(`50000`),
    '/scheduleEK1s': createCollectionWrapper(ids),
    ...rows,
    ...extra,
  };
};
/** Estates. Box 6 is $1,000, $2,000, $3,000, then $100. */
const estates = (count: number, extra: Record<string, unknown> = {}) => {
  const ids = Array.from({ length: count }, (_, i) => estateRowId(i + 1));
  const rows = Object.assign(
    {},
    ...ids.map((id, i) =>
      estate(id, String(i < 3 ? (i + 1) * 1000 : 100), {
        [`/scheduleEEstates/#${id}/entityName`]: createStringWrapper(
          [`Harbor Trust`, `Inlet Trust`, `Jetty Trust`][i] ?? `Trust ${i + 1}`
        ),
      })
    )
  );
  return {
    ...form1065s(0),
    '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
    '/scheduleEEstatesIsDone': createBooleanWrapper(true),
    '/scheduleEK1s': createCollectionWrapper([]),
    '/scheduleEEstates': createCollectionWrapper(ids),
    ...rows,
    ...extra,
  };
};

describe(`Schedule E Part II and Part III continuation sheets (#85)`, () => {
  it(`six Form 1065 K-1s and three estates do not stop, and the totals are every row`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIIMoreThanTwenty`,
      `/flowKnockoutScheduleEPartIIIMoreThanTen`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/scheduleEPartIILine29aColumnK`,
      `/scheduleEPartIILine30`,
      `/scheduleEPartIILine32`,
      `/scheduleEPartIIILine34aColumnF`,
      `/scheduleEPartIIILine35`,
      `/scheduleEPartIIILine37`,
      `/scheduleELine41`,
      `/schedule1Line5`,
    ];
    // 2026 draft Instructions for Schedule E, PDF p. 10. Lines 29a, 30, and 32 sum every partnership.
    // Lines 34a, 35, and 37 sum every estate. Line 41 combines lines 26, 32, and 37.
    // Box 1: 100 + 200 + 300 + 400 + 500 + 600 = 2,100. Box 6: 1,000 + 2,000 + 3,000 = 6,000.
    // Part I net is 8,500. Line 41 is 8,500 + 2,100 + 6,000 = 16,600. 26 U.S.C. 702(a), 652(a), 662(a).
    const g = fg({
      ...form1065s(6),
      '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
      '/scheduleEEstatesIsDone': createBooleanWrapper(true),
      '/scheduleEEstates': createCollectionWrapper([estateRowId(1), estateRowId(2), estateRowId(3)]),
      ...estate(estateRowId(1), `1000`, {
        [`/scheduleEEstates/#${estateRowId(1)}/entityName`]: createStringWrapper(`Harbor Trust`),
      }),
      ...estate(estateRowId(2), `2000`, {
        [`/scheduleEEstates/#${estateRowId(2)}/entityName`]: createStringWrapper(`Inlet Trust`),
      }),
      ...estate(estateRowId(3), `3000`, {
        [`/scheduleEEstates/#${estateRowId(3)}/entityName`]: createStringWrapper(`Jetty Trust`),
      }),
    });
    expect(get(g, `/flowKnockoutScheduleEPartIIMoreThanTwenty`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIMoreThanTen`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(g, `/scheduleEPartIILine29aColumnK`).get.toString()).toBe(`2100.00`);
    expect(get(g, `/scheduleEPartIILine30`).get.toString()).toBe(`2100.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`2100.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnF`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEPartIIILine35`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEPartIIILine36`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`8500.00`);
    expect(get(g, `/scheduleELine41`).get.toString()).toBe(`16600.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`16600.00`);
  });

  it(`twenty partnerships and ten estates do not stop, and one more does`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIIMoreThanTwenty`,
      `/flowKnockoutScheduleEPartIIIMoreThanTen`,
      `/flowIsKnockedOut`,
    ];
    const twenty = fg(form1065s(20));
    expect(get(twenty, `/flowKnockoutScheduleEPartIIMoreThanTwenty`).get).toBe(false);
    expect(get(twenty, `/flowIsKnockedOut`).get).toBe(false);
    const twentyOne = fg(form1065s(21));
    expect(get(twentyOne, `/flowKnockoutScheduleEPartIIMoreThanTwenty`).get).toBe(true);
    expect(get(twentyOne, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(twentyOne, `/flowIsKnockedOut`).get).toBe(true);

    const ten = fg(estates(10));
    expect(get(ten, `/flowKnockoutScheduleEPartIIIMoreThanTen`).get).toBe(false);
    expect(get(ten, `/flowIsKnockedOut`).get).toBe(false);
    const eleven = fg(estates(11));
    expect(get(eleven, `/flowKnockoutScheduleEPartIIIMoreThanTen`).get).toBe(true);
    expect(get(eleven, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`a loss on row E and a basis limit on row C still stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIILoss`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIIIBasis`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartIIMoreThanTwenty`,
      `/flowKnockoutScheduleEPartIIIMoreThanTen`,
      `/flowIsKnockedOut`,
    ];
    const fifth = rowId(5);
    const loss = fg({
      ...form1065s(5),
      [`/scheduleEK1s/#${fifth}/box1`]: createDollarWrapper(`-1`),
    });
    expect(get(loss, `/flowKnockoutScheduleEPartIIMoreThanTwenty`).get).toBe(false);
    expect(get(loss, `/flowKnockoutScheduleEPartIILoss`).get).toBe(true);
    expect(get(loss, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(loss, `/flowIsKnockedOut`).get).toBe(true);

    const third = estateRowId(3);
    const basis = fg({
      ...form1065s(6),
      '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
      '/scheduleEEstatesIsDone': createBooleanWrapper(true),
      '/scheduleEEstates': createCollectionWrapper([estateRowId(1), estateRowId(2), third]),
      ...estate(estateRowId(1), `1000`),
      ...estate(estateRowId(2), `2000`),
      ...estate(third, `3000`, {
        [`/scheduleEEstates/#${third}/basisLimitApplies`]: createBooleanWrapper(true),
      }),
    });
    expect(get(basis, `/flowKnockoutScheduleEPartIIIMoreThanTen`).get).toBe(false);
    expect(get(basis, `/flowKnockoutScheduleEPartIIIBasis`).get).toBe(true);
    expect(get(basis, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(basis, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(basis, `/flowIsKnockedOut`).get).toBe(true);
  });
});

const estateId = `c8f2d3b1-2222-4333-8444-555566667777`;
const estate2Id = `c8f2d3b1-2222-4333-8444-555566667778`;
/** Supported Part III estate: domestic, nonnegative box 6 and box 7, material participation, no carryover. */
const estate = (id: string, box6: string, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEEstates/#${id}/entityName`]: createStringWrapper(`Harbor Trust`),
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
const partIIIGate = {
  ...partIIGate,
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
  '/scheduleEEstatesIsDone': createBooleanWrapper(true),
  '/scheduleEK1s': createCollectionWrapper([]),
};
const oneEstate = (box6: string, extra: Record<string, unknown> = {}) => ({
  ...partIIIGate,
  '/scheduleEEstates': createCollectionWrapper([estateId]),
  ...estate(estateId, box6, extra),
});

describe(`Schedule E Part III estates and trusts (#85)`, () => {
  it(`box 12 code A is Form 6251 line 2j and codes B through I stay stopped`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEBox12CodeATotal`,
      `/form6251Line2j`,
      `/form6251Line4`,
      `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`,
      `/flowKnockoutScheduleEPartIII`,
      `/scheduleESectionIsComplete`,
    ];
    // Beneficiary's Instructions for Schedule K-1 (Form 1041) (2025) PDF p. 3: "Code A, Adjustment for minimum
    // tax purposes, is the total amount reported on Form 6251, line 2j." Form 6251 (2026) draft line 2j. Line 4
    // combines lines 1b through 3. 26 U.S.C. 55(b)(2). Codes B through I are not line 2j.
    const base = fg();
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box12CodeA`]: createDollarWrapper(`1500.40`) }));
    expect(get(g, `/scheduleEBox12CodeATotal`).get.toString()).toBe(`1500.40`);
    expect(get(g, `/form6251Line2j`).get.toString()).toBe(`1500.00`);
    expect(Number(get(g, `/form6251Line4`).get.toString())).toBe(
      Number(get(base, `/form6251Line4`).get.toString()) + 1500
    );
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);

    const stopped = fg(
      oneEstate(`0`, {
        [`/scheduleEEstates/#${estateId}/box12CodeA`]: createDollarWrapper(`1500`),
        [`/scheduleEEstates/#${estateId}/hasBox12CodesBThroughI`]: createBooleanWrapper(true),
      })
    );
    expect(get(stopped, `/form6251Line2j`).get.toString()).toBe(`1500.00`);
    expect(get(stopped, `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`).get).toBe(true);
    expect(get(stopped, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(stopped, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`two estates' box 12 code A amounts are added and only the total is rounded`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEBox12CodeATotal`, `/form6251Line2j`];
    // 26 U.S.C. 6102(a): cents stay in the addition. 10.40 + 10.50 = 20.90, which rounds to 21.
    const g = fg({
      ...partIIIGate,
      '/scheduleEEstates': createCollectionWrapper([estateId, estate2Id]),
      ...estate(estateId, `0`, { [`/scheduleEEstates/#${estateId}/box12CodeA`]: createDollarWrapper(`10.40`) }),
      ...estate(estate2Id, `0`, { [`/scheduleEEstates/#${estate2Id}/box12CodeA`]: createDollarWrapper(`10.50`) }),
    });
    expect(get(g, `/scheduleEBox12CodeATotal`).get.toString()).toBe(`20.90`);
    expect(get(g, `/form6251Line2j`).get.toString()).toBe(`21.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
  });

  it(`a negative box 12 code A reduces Form 6251 line 4 and is not a Part III stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form6251Line2j`,
      `/form6251Line4`,
      `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`,
      `/scheduleESectionIsComplete`,
    ];
    // The beneficiary instructions report the code A amount on line 2j, including a negative adjustment.
    const base = fg();
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box12CodeA`]: createDollarWrapper(`-2500`) }));
    expect(get(g, `/form6251Line2j`).get.toString()).toBe(`-2500.00`);
    expect(Number(get(g, `/form6251Line4`).get.toString())).toBe(
      Number(get(base, `/form6251Line4`).get.toString()) - 2500
    );
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`box 12 code J is not a stop and is not Form 6251 line 2j`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIIIOtherK1Amount`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
      `/scheduleESectionIsComplete`,
      `/form6251Line2j`,
    ];
    // Schedule K-1 (Form 1041) (2025) page 2: "J Exclusion items — 2026 Form 8801." 26 U.S.C. 53. Code J is
    // not 26 U.S.C. 59(c) code A and is not Form 6251 line 2j. A yes with hasOtherK1Amount no does not stop.
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/hasBox12CodeJ`]: createBooleanWrapper(true) }));
    expect(get(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(g, `/form6251Line2j`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
  });

  it(`box 6 $9,000 with material participation is column (f) and Schedule 1 line 5`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIIILine33AColumnF`,
      `/scheduleEPartIIILine34aColumnF`,
      `/scheduleEPartIIILine34aColumnD`,
      `/scheduleEPartIIILine35`,
      `/scheduleEPartIIILine36`,
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIILine32`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIII`,
      `/form8960Line4a`,
    ];
    // Schedule K-1 (Form 1041) (2025) page 2 reports box 6 on Schedule E line 33, column (d) or (f).
    // Material participation (26 U.S.C. 469(h)(1)) puts it in column (f). 2026 draft Schedule E, PDF p. 3,
    // line 35 adds columns (d) and (f); line 37 combines lines 35 and 36. PDF p. 4, line 41 goes to
    // Schedule 1 line 5. 26 U.S.C. 652(a) and 662(a).
    const base = fg();
    const g = fg(oneEstate(`9000`));
    expect(get(g, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnF`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine35`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/scheduleEPartIIILine36`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/scheduleEPartIVLine39`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`0.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`9000.00`);
    expect(Number(get(g, `/totalIncome`).get.toString())).toBe(Number(get(base, `/totalIncome`).get.toString()) + 9000);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIKiddieTax`).get).toBe(false);
    // 26 U.S.C. 1411(c)(2): nonpassive box 6 is not net investment income.
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(get(base, `/form8960Line4a`).get.toString());
    // Without code I, box 6 is column (f) and is not a Form 8995 row. Line 6 stays $0.
    // A beneficiary's share is not on Schedule SE. 26 U.S.C. 1402(a).
    expect(get(g, `/form8995Line6`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form8995Required`).get).toBe(false);
    expect(get(g, `/form8995Line1iName`).complete).toBe(false);
    expect(get(g, `/scheduleEHasSupportedEstateQbiStatement`).get).toBe(false);
    expect(get(g, `/flowKnockoutQbiEstateMinimumDeduction`).get).toBe(false);
    expect(get(g, `/primaryFilerSeNetProfit`).get.toString()).toBe(
      get(base, `/primaryFilerSeNetProfit`).get.toString()
    );
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`box 6 $4,000 stays in column (f) and nonnegative box 8 $1,500 is column (d) and Form 8960`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box8ColumnD`,
      `/scheduleEPartIIILine33AColumnF`,
      `/scheduleEPartIIILine34aColumnD`,
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIIIBox8ColumnD`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), page 2: "8. Other rental income" is reported on "Schedule E, line
    // 33, column (d) or (f)". 26 U.S.C. 469(c)(2) and 469(c)(4) put a nonnegative amount in column (d).
    // 26 U.S.C. 1411(c)(2) leaves material-participation box 6 off Form 8960. 26 U.S.C. 1411(c)(1)(A)(i)
    // includes the $1,500 of other rental income.
    const base = fg();
    const g = fg(oneEstate(`4000`, { [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`1500`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/box8ColumnD`).get.toString()).toBe(`1500.00`);
    expect(get(g, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`1500.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`5500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`5500.00`);
    expect(get(g, `/scheduleEPartIIIBox8ColumnD`).get.toString()).toBe(`1500.00`);
    expect(Number(get(g, `/form8960Line4a`).get.toString())).toBe(
      Number(get(base, `/form8960Line4a`).get.toString()) + 1500
    );
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox8`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`two estates of $3,000 and $2,500 total $5,500 on line 37`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEPartIIILine34aColumnF`, `/scheduleEPartIIILine37`];
    const g = fg({
      ...partIIIGate,
      '/scheduleEEstates': createCollectionWrapper([estateId, estate2Id]),
      ...estate(estateId, `3000`),
      ...estate(estate2Id, `2500`),
    });
    expect(get(g, `/scheduleEPartIIILine34aColumnF`).get.toString()).toBe(`5500.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`5500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`5500.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`Part I $8,500 plus Part III $9,000 is $17,500 on Schedule 1 line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleENetIncome`, `/scheduleEPartIIILine37`, `/schedule1Line5`];
    const g = fg({
      ...supported,
      ...oneEstate(`9000`),
      '/hadScheduleEIncome': createBooleanWrapper(true),
    });
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`8500.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`17500.00`);
  });

  it(`Part II $12,000 plus Part III $9,000 is $21,000 on Schedule 1 line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEPartIILine32`, `/scheduleEPartIIILine37`, `/schedule1Line5`];
    const g = fg({
      ...oneEstate(`9000`),
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      ...k1(partnershipId, `12000`, `P`),
    });
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`21000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
  });

  it(`Part III yes without an estate leaves line 37 incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartII`,
    ];
    const g = fg(partIIIGate);
    expect(get(g, `/scheduleEPartIIILine37`).complete).toBe(false);
    expect(get(g, `/schedule1Line5`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(false);
  });

  it(`rounds a half dollar of box 6 up to the next dollar`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEPartIIILine37`];
    // 26 U.S.C. 6102(a): a fractional part of a dollar of one-half or more increases to one dollar.
    const g = fg(oneEstate(`10.50`));
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`11.00`);
  });

  it(`stops a filer under 24 who has line 37 income and does not file jointly`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleEPartIIKiddieTax`, `/flowKnockoutScheduleEPartII`];
    // 26 U.S.C. 1(g). Form 8615 is not computed, so estate or trust income stops the return.
    const g = fg({
      ...oneEstate(`9000`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`2005-06-06`),
    });
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIKiddieTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  const knockouts: [string, string, Record<string, unknown>][] = [
    [
      `box 6 loss`,
      `/flowKnockoutScheduleEPartIIILoss`,
      { [`/scheduleEEstates/#${estateId}/box6`]: createDollarWrapper(`-1000`) },
    ],
    [
      `no material participation`,
      `/flowKnockoutScheduleEPartIIINotMaterialParticipation`,
      { [`/scheduleEEstates/#${estateId}/materiallyParticipates`]: createBooleanWrapper(false) },
    ],
    [
      `box 5 loss`,
      `/flowKnockoutScheduleEPartIIIBox5`,
      { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`-1`) },
    ],
    [
      `box 7 rental real estate loss`,
      `/flowKnockoutScheduleEPartIIIBox7`,
      { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`-1`) },
    ],
    [
      `box 8 other rental loss`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      { [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`-100`) },
    ],
    [
      `box 12 codes B through I`,
      `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`,
      { [`/scheduleEEstates/#${estateId}/hasBox12CodesBThroughI`]: createBooleanWrapper(true) },
    ],
    [
      `another K-1 amount`,
      `/flowKnockoutScheduleEPartIIIOtherK1Amount`,
      { [`/scheduleEEstates/#${estateId}/hasOtherK1Amount`]: createBooleanWrapper(true) },
    ],
    [
      `a basis limit`,
      `/flowKnockoutScheduleEPartIIIBasis`,
      { [`/scheduleEEstates/#${estateId}/basisLimitApplies`]: createBooleanWrapper(true) },
    ],
    [
      `an amount not at risk`,
      `/flowKnockoutScheduleEPartIIIAtRisk`,
      { [`/scheduleEEstates/#${estateId}/anyAmountNotAtRisk`]: createBooleanWrapper(true) },
    ],
    [
      `a passive deduction or loss`,
      `/flowKnockoutScheduleEPartIII` + `PassiveLoss`,
      { [`/scheduleEEstates/#${estateId}/passiveDeductionOrLoss`]: createBooleanWrapper(true) },
    ],
    [
      `a foreign beneficiary`,
      `/flowKnockoutScheduleEPartIIIForeign`,
      { [`/scheduleEEstates/#${estateId}/isForeignBeneficiary`]: createBooleanWrapper(true) },
    ],
    [
      `a foreign trust`,
      `/flowKnockoutScheduleEPartIIIForeign`,
      { [`/scheduleEEstates/#${estateId}/isForeignTrust`]: createBooleanWrapper(true) },
    ],
    [
      `Form 8082 inconsistent treatment`,
      `/flowKnockoutScheduleEPartIIIInconsistent`,
      { [`/scheduleEEstates/#${estateId}/inconsistentTreatment`]: createBooleanWrapper(true) },
    ],
  ];
  for (const [label, ko, extra] of knockouts) {
    it(`knocks out ${label}`, ({ task }) => {
      task.meta.testedFactPaths = [ko, `/flowKnockoutScheduleEPartIII`, `/flowKnockoutScheduleEPartII`];
      const g = fg(oneEstate(`9000`, extra));
      expect(get(g, ko).complete, label).toBe(true);
      expect(get(g, ko).get, label).toBe(true);
      expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
      expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
      expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    });
  }

  it(`reports nonnegative box 5 in column (f), Schedule 1 line 5, and Form 8960`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box5ColumnF`,
      `/scheduleEPartIIILine33AColumnF`,
      `/scheduleEPartIIILine34aColumnF`,
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/scheduleEPartIIIBox5ColumnF`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIIIBox5`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), page 2: box 5 is reported on Schedule E line 33, column (f).
    // 26 U.S.C. 469(e)(1)(A). 26 U.S.C. 1411(c)(1)(A). Other supported boxes are zero.
    const base = fg();
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`1000`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/box5ColumnF`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/columnF`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnF`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEPartIIIBox5ColumnF`).get.toString()).toBe(`1000.00`);
    expect(Number(get(g, `/form8960Line4a`).get.toString())).toBe(
      Number(get(base, `/form8960Line4a`).get.toString()) + 1000
    );
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox5`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`adds nonnegative box 5 to material-participation box 6 on column (f) and keeps box 6 off Form 8960`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box5ColumnF`,
      `/scheduleEEstates/*/box6ColumnF`,
      `/scheduleEEstates/*/columnF`,
      `/scheduleEPartIIILine33AColumnF`,
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/scheduleEPartIIIBox5ColumnF`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // Column (f) is box 5 $1,000 plus material-participation box 6 $5,000. 26 U.S.C. 1411(c)(2) leaves the
    // $5,000 off Form 8960. 26 U.S.C. 1411(c)(1)(A) includes the $1,000.
    const base = fg();
    const g = fg(oneEstate(`5000`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`1000`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/box5ColumnF`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/box6ColumnF`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/columnF`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEPartIIIBox5ColumnF`).get.toString()).toBe(`1000.00`);
    expect(Number(get(g, `/form8960Line4a`).get.toString())).toBe(
      Number(get(base, `/form8960Line4a`).get.toString()) + 1000
    );
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox5`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops a negative box 5 and leaves line 37 incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box5Negative`,
      `/flowKnockoutScheduleEPartIIIBox5`,
      `/flowKnockoutScheduleEPartIII`,
      `/scheduleEPartIIILine37`,
      `/flowIsKnockedOut`,
    ];
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`-1`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/box5Negative`).get).toBe(true);
    expect(get(g, `/scheduleEPartIIILine37`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox5`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(false);
  });

  it(`stops a PA-40 with nonzero box 5 and leaves PA-40 line 7 at zero`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstateK1Box5Nonzero`,
      `/flowKnockoutPaUnsupportedItems`,
      `/paLine7`,
      `/flowKnockoutStateReturn`,
      `/flowIsKnockedOut`,
      `/scheduleEPartIIILine33AColumnF`,
    ];
    // PA-40 IN (2025) p. 19, LINE 7, ESTATE OR TRUST INCOME, is PA Schedule J. 72 P.S. §7303(a)(8).
    // /paLine7 stays $0. The stop is /flowKnockoutPaUnsupportedItems, including when the filer answered no.
    const paNo = {
      '/paHasUnsupportedItems': createBooleanWrapper(false),
      '/paHasEstimatedInstallmentPayments': createBooleanWrapper(false),
    };
    const fullYear = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`1000`) }),
      ...residence(`pa`),
      ...paNo,
    });
    expect(get(fullYear, `/scheduleEEstateK1Box5Nonzero`).get).toBe(true);
    expect(get(fullYear, `/paLine7`).get.toString()).toBe(`0.00`);
    expect(get(fullYear, `/flowKnockoutPaUnsupportedItems`).get).toBe(true);
    expect(get(fullYear, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(fullYear, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(fullYear, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`1000.00`);
    const cents = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`0.40`) }),
      ...residence(`pa`),
      ...paNo,
    });
    expect(get(cents, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`0.00`);
    expect(get(cents, `/scheduleEEstateK1Box5Nonzero`).get).toBe(true);
    expect(get(cents, `/paLine7`).get.toString()).toBe(`0.00`);
    expect(get(cents, `/flowKnockoutPaUnsupportedItems`).get).toBe(true);
    const loss = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`-1`) }),
      ...residence(`pa`),
      ...paNo,
    });
    expect(get(loss, `/flowKnockoutPaUnsupportedItems`).get).toBe(true);
    expect(get(loss, `/paLine7`).get.toString()).toBe(`0.00`);
    const zero = fg({ ...oneEstate(`0`), ...residence(`pa`), ...paNo });
    expect(get(zero, `/scheduleEEstateK1Box5Nonzero`).get).toBe(false);
    expect(get(zero, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expect(get(zero, `/paLine7`).get.toString()).toBe(`0.00`);
    expect(get(zero, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    const florida = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box5`]: createDollarWrapper(`1000`) }),
      ...residence(`fl`),
    });
    expect(get(florida, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expect(get(florida, `/scheduleEPartIIILine33AColumnF`).get.toString()).toBe(`1000.00`);
    expect(get(florida, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(florida, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`reports nonnegative box 7 in column (d), Schedule 1 line 5, and Form 8960 line 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/columnD`,
      `/scheduleEPartIIILine34aColumnD`,
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/scheduleEPartIIIBox7ColumnD`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIIIBox7`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // Schedule K-1 (Form 1041) (2025) page 2: box 7 goes on Schedule E line 33, column (d) or (f).
    // 26 U.S.C. 469(c)(2) puts rental real estate in column (d). A positive amount is not a passive
    // activity deduction, so Form 8582 is not filed. 2025 Instructions for Form 8582, PDF p. 1, Who Must File.
    const base = fg();
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/columnD`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/scheduleEPartIIIBox7ColumnD`).get.toString()).toBe(`4000.00`);
    expect(Number(get(g, `/form8960Line4a`).get.toString())).toBe(
      Number(get(base, `/form8960Line4a`).get.toString()) + 4000
    );
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox7`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIPriorYearPassiveLoss`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`a single Florida filer with box 7 of $4,000 and MAGI over $200,000 shows it on Form 8960 line 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8960Line4a`,
      `/form8960Line13`,
      `/form8960MagiOverThreshold`,
      `/flowKnockoutForm8960Unsupported`,
      `/flowKnockoutPaK11041Box7`,
      `/flowIsKnockedOut`,
    ];
    // 26 U.S.C. 1411(b): the threshold is $200,000 for a single filer. 26 U.S.C. 1411(c)(1)(A)(i) includes
    // the rent once it is on Schedule 1 line 5. No Schedule C and no Schedule E Part I, so
    // /flowKnockoutForm8960Unsupported stays false.
    const minimal = Object.fromEntries(
      Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
    );
    const g = setupFactGraph({
      ...minimal,
      ...baseFilerData,
      ...singleFilerData,
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
      '/flowHasSeenDeductions': createBooleanWrapper(true),
      ...makeW2Data(210000),
      '/interestReports': createCollectionWrapper([]),
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`) }),
      ...residence(`fl`),
    }).factGraph;
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(`4000.00`);
    expect(Number(get(g, `/form8960Line13`).get.toString())).toBeGreaterThan(200000);
    expect(get(g, `/form8960MagiOverThreshold`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaK11041Box7`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  const floridaWages = (wages: number, extra: Record<string, unknown> = {}) => {
    const minimal = Object.fromEntries(
      Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
    );
    return setupFactGraph({
      ...minimal,
      ...baseFilerData,
      ...singleFilerData,
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
      '/flowHasSeenDeductions': createBooleanWrapper(true),
      ...makeW2Data(wages),
      '/interestReports': createCollectionWrapper([]),
      ...oneEstate(`0`, extra),
      ...residence(`fl`),
    }).factGraph;
  };

  it(`a single Florida filer with box 8 of $2,500 reports it on line 33(d) and AGI $62,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box8ColumnD`,
      `/scheduleEEstates/*/columnD`,
      `/scheduleEPartIIILine34aColumnD`,
      `/scheduleEPartIIILine35`,
      `/scheduleEPartIIILine37`,
      `/scheduleELine41`,
      `/schedule1Line5`,
      `/agi`,
      `/scheduleEPartIIIBox8ColumnD`,
      `/form8960Line4a`,
      `/requiresForm8960`,
      `/form8960MagiOverThreshold`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), page 2: "8. Other rental income" is reported on "Schedule E, line
    // 33, column (d) or (f)". 26 U.S.C. 469(c)(2) and 469(c)(4). W-2 $60,000 plus Schedule 1 line 5 $2,500 is
    // AGI $62,500. i8960 (2026 draft), Who Must File: Form 8960 is required only when MAGI is over the
    // threshold. 26 U.S.C. 1411(b) is $200,000 for a single filer.
    const g = floridaWages(60000, { [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`2500`) });
    expect(get(g, `/scheduleEEstates/#${estateId}/box8ColumnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/columnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEPartIIILine35`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleELine41`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/agi`).get.toString()).toBe(`62500.00`);
    expect(get(g, `/scheduleEPartIIIBox8ColumnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/form8960Line13`).get.toString()).toBe(`62500.00`);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form8960MagiOverThreshold`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox8`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`box 7 of $1,000 plus box 8 of $2,500 is $3,500 on line 33 column (d)`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box7ColumnD`,
      `/scheduleEEstates/*/box8ColumnD`,
      `/scheduleEEstates/*/columnD`,
      `/scheduleEPartIIILine34aColumnD`,
      `/scheduleEPartIIIBox7ColumnD`,
      `/scheduleEPartIIIBox8ColumnD`,
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIIIBox7`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      `/flowIsKnockedOut`,
    ];
    // Both amounts are column (d). 26 U.S.C. 469(c)(2). Box 7 is rental real estate. Box 8 is any other
    // rental activity, and 26 U.S.C. 469(c)(4) applies that rule without regard to material participation.
    const base = fg();
    const g = fg(
      oneEstate(`0`, {
        [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`1000`),
        [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`2500`),
      })
    );
    expect(get(g, `/scheduleEEstates/#${estateId}/box7ColumnD`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/box8ColumnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/columnD`).get.toString()).toBe(`3500.00`);
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`3500.00`);
    expect(get(g, `/scheduleEPartIIIBox7ColumnD`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleEPartIIIBox8ColumnD`).get.toString()).toBe(`2500.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`3500.00`);
    expect(get(g, `/scheduleELine41`).get.toString()).toBe(`3500.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`3500.00`);
    expect(Number(get(g, `/form8960Line4a`).get.toString())).toBe(
      Number(get(base, `/form8960Line4a`).get.toString()) + 3500
    );
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox7`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox8`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops a box 8 loss of $100 and leaves line 37 incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box8Negative`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartII`,
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIIIBox8ColumnD`,
      `/flowIsKnockedOut`,
    ];
    // 2025 Instructions for Form 8582, PDF p. 1, Who Must File. A loss is a passive activity deduction.
    // Form 8582 is not computed. 26 U.S.C. 469(a)(1).
    const g = fg(oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`-100`) }));
    expect(get(g, `/scheduleEEstates/#${estateId}/box8Negative`).get).toBe(true);
    expect(get(g, `/scheduleEPartIIILine37`).complete).toBe(false);
    expect(get(g, `/scheduleEPartIIIBox8ColumnD`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox8`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(false);
  });

  it(`a single filer with box 8 of $5,000 and wages of $210,000 owes $190 of net investment income tax`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIIIBox8ColumnD`,
      `/form8960Line4a`,
      `/form8960Line12`,
      `/form8960Line13`,
      `/form8960Line15`,
      `/form8960Line16`,
      `/form8960Line17`,
      `/agi`,
      `/flowKnockoutForm8960Unsupported`,
      `/flowKnockoutScheduleEPartIIIBox8`,
      `/flowIsKnockedOut`,
    ];
    // 26 U.S.C. 1411(c)(1)(A)(i) includes the rent on line 4a. 26 U.S.C. 1411(a)(1) taxes 3.8 percent of the
    // lesser of net investment income and the excess of MAGI over the threshold. 26 U.S.C. 1411(b) is
    // $200,000 for a single filer. W-2 $210,000 plus box 8 $5,000 is MAGI $215,000 (Form 8960 line 13).
    // The 2026 draft Form 8960 puts the lesser amount on line 16 and the tax on line 17:
    // min($5,000, $215,000 − $200,000) × 3.8% = $190.00. No Schedule C and no Schedule E Part I, so
    // /flowKnockoutForm8960Unsupported stays false.
    const g = floridaWages(210000, { [`/scheduleEEstates/#${estateId}/box8`]: createDollarWrapper(`5000`) });
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/agi`).get.toString()).toBe(`215000.00`);
    expect(get(g, `/scheduleEPartIIIBox8ColumnD`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/form8960Line12`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/form8960Line13`).get.toString()).toBe(`215000.00`);
    expect(get(g, `/form8960Line15`).get.toString()).toBe(`15000.00`);
    expect(get(g, `/form8960Line16`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/form8960Line17`).get.toString()).toBe(`190.00`);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox8`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`box 7 of zero stays in column (d) at zero and does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/columnD`,
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIIIBox7ColumnD`,
      `/flowKnockoutScheduleEPartIIIBox7`,
      `/flowKnockoutPaK11041Box7`,
    ];
    const g = fg(oneEstate(`0`));
    expect(get(g, `/scheduleEEstates/#${estateId}/columnD`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIIBox7ColumnD`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox7`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaK11041Box7`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`leaves line 37 and the box 7 knockout incomplete when box 7 is blank`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIIIBox7ColumnD`,
      `/flowKnockoutScheduleEPartIIIBox7`,
      `/flowKnockoutScheduleEPartIII`,
    ];
    const facts = oneEstate(`0`) as Record<string, unknown>;
    delete facts[`/scheduleEEstates/#${estateId}/box7`];
    const g = fg(facts);
    expect(get(g, `/scheduleEPartIIILine37`).complete).toBe(false);
    expect(get(g, `/scheduleEPartIIIBox7ColumnD`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox7`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).complete).toBe(false);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).complete).toBe(false);
  });

  it(`stops a prior-year unallowed passive loss even when box 7 is positive`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/hasPriorYearUnallowedPassiveLoss`,
      `/flowKnockoutScheduleEPartIIIPriorYearPassiveLoss`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // 2025 Instructions for Form 8582, PDF p. 1, Who Must File: prior year unallowed losses are passive
    // activity deductions. Form 8582 is not computed.
    const g = fg(
      oneEstate(`0`, {
        [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`),
        [`/scheduleEEstates/#${estateId}/hasPriorYearUnallowedPassiveLoss`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIIPriorYearPassiveLoss`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(false);
  });

  it(`stops any PA-40 with a nonzero box 7, including cents that round to zero`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK11041Box7`,
      `/flowKnockoutStateReturn`,
      `/flowIsKnockedOut`,
      `/scheduleEPartIIILine34aColumnD`,
    ];
    // PA-40 IN (2025) p. 19, LINE 7, ESTATE OR TRUST INCOME, reports the amount on PA Schedule J. A
    // beneficiary cannot report a loss. 72 P.S. §7303(a)(8).
    const fullYear = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`) }),
      ...residence(`pa`),
    });
    expect(get(fullYear, `/flowKnockoutPaK11041Box7`).get).toBe(true);
    expect(get(fullYear, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(fullYear, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(fullYear, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`4000.00`);
    const loss = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`-1`) }),
      ...residence(`pa`),
    });
    expect(get(loss, `/flowKnockoutPaK11041Box7`).get).toBe(true);
    const cents = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`0.40`) }),
      ...residence(`pa`),
    });
    expect(get(cents, `/scheduleEPartIIILine34aColumnD`).get.toString()).toBe(`0.00`);
    expect(get(cents, `/flowKnockoutPaK11041Box7`).get).toBe(true);
    const partYear = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`) }),
      '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
      '/paPartYearMove': createEnumWrapper(`paToFl`, `/paPartYearMoveOptions`),
      '/paPartYearMoveDate': createDayWrapper(`2026-07-01`),
    });
    expect(get(partYear, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(partYear, `/flowKnockoutPaK11041Box7`).get).toBe(true);
    const zero = fg({ ...oneEstate(`0`), ...residence(`pa`) });
    expect(get(zero, `/flowKnockoutPaK11041Box7`).get).toBe(false);
  });

  it(`lets a Florida filer report box 7`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK11041Box7`,
      `/scheduleEPartIIILine37`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // Fla. Const. art. VII, sec. 5(a): no personal income tax. The federal Schedule E lines still apply.
    const g = fg({
      ...oneEstate(`0`, { [`/scheduleEEstates/#${estateId}/box7`]: createDollarWrapper(`4000`) }),
      ...residence(`fl`),
    });
    expect(get(g, `/flowKnockoutPaK11041Box7`).get).toBe(false);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`a box 6 loss leaves line 37 incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEPartIIILine37`, `/flowKnockoutScheduleEPartIIILoss`];
    const g = fg(oneEstate(`-1000`));
    expect(get(g, `/scheduleEPartIIILine37`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIILoss`).get).toBe(true);
    expect(get(g, `/schedule1Line5`).complete).toBe(false);
  });

  it(`Part IV yes leaves line 39 incomplete and stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIIILine37`,
      `/scheduleEPartIVLine39`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartIV`,
      `/flowKnockoutScheduleEPartII`,
    ];
    // 2026 draft Schedule E, PDF p. 3, line 39. 26 U.S.C. 860C. Part IV is not computed.
    const g = fg({ ...oneEstate(`9000`), '/scheduleEHasPartIVIncome': createBooleanWrapper(true) });
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`9000.00`);
    expect(get(g, `/scheduleEPartIVLine39`).complete).toBe(false);
    expect(get(g, `/schedule1Line5`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIV`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`a Schedule Q holder with no Part II income stops and does not zero line 39`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIV`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/scheduleEPartIVLine39`,
      `/schedule1Line5`,
    ];
    // 2026 draft Instructions for Schedule E, PDF p. 14: a residual interest is reported in Part IV from
    // Schedule Q (Form 1066). 26 U.S.C. 860C. The stop does not depend on the K-1 question.
    const g = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIVIncome': createBooleanWrapper(true),
    });
    expect(get(g, `/flowKnockoutScheduleEPartIV`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEPartIVLine39`).complete).toBe(false);
    expect(get(g, `/schedule1Line5`).complete).toBe(false);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleENetIncome`).get.toString()).toBe(`0.00`);
  });
});

const interestId = `a1b2c3d4-1111-4222-8333-444455556601`;

describe(`Schedule K-1 (Form 1041) boxes 1, 2a, and 2b`, () => {
  const portfolio = (extra: Record<string, unknown> = {}) =>
    oneEstate(`0`, {
      [`/scheduleEEstates/#${estateId}/entityName`]: createStringWrapper(`Harbor Trust`),
      [`/scheduleEEstates/#${estateId}/box1`]: createDollarWrapper(`900`),
      [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`1200`),
      [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`800`),
      ...extra,
    });

  it(`reports box 1, 2a, and 2b on Form 1040 lines 2b, 3b, and 3a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box1`,
      `/scheduleEEstates/*/box2a`,
      `/scheduleEEstates/*/box2b`,
      `/interestIncome`,
      `/ordinaryDividends`,
      `/qualifiedDividends`,
      `/qdcgLine2`,
      `/qdcgLine4`,
      `/requiresScheduleB`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartIIIBox2b`,
    ];
    // Schedule K-1 (Form 1041) (2025) page 2: box 1 is Form 1040 line 2b, box 2a is line 3b, box 2b is line 3a.
    // Beneficiary's Instructions (2025) PDF p. 2. 26 U.S.C. 61(a)(4), 61(a)(7), 1(h)(11), 662(b), 652(b).
    // $900 and $1,200 are not over the Schedule B $1,500 threshold. Instructions for Schedule B (2025) p. 1.
    const g = fg(portfolio());
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/qdcgLine2`).get.toString()).toBe(`800.00`);
    expect(get(g, `/qdcgLine4`).get.toString()).toBe(`800.00`);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox2b`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`requires Schedule B when box 2a is over $1,500 and prints the estate on Part I and Part II`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/requiresScheduleB`,
      `/requiresScheduleBForOrdinaryDividends`,
      `/scheduleBPartIRow0Payer`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIIRow0Payer`,
      `/scheduleBPartIIRow0Amount`,
      `/interestIncome`,
      `/ordinaryDividends`,
    ];
    // Instructions for Schedule B (2025) p. 1: over $1,500 of ordinary dividends. Exactly $1,500 does not.
    // Beneficiary's Instructions (2025) PDF p. 2: box 1 on Part I line 1 and box 2a on Part II line 5, if applicable.
    const under = fg(
      portfolio({
        [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`1500`),
        [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`800`),
      })
    );
    expect(get(under, `/ordinaryDividends`).get.toString()).toBe(`1500.00`);
    expect(get(under, `/requiresScheduleB`).get).toBe(false);
    const g = fg(
      portfolio({
        [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`1600`),
        [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`800`),
      })
    );
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`Harbor Trust`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`900.00`);
    expect(get(g, `/scheduleBPartIIRow0Payer`).get).toBe(`Harbor Trust`);
    expect(get(g, `/scheduleBPartIIRow0Amount`).get.toString()).toBe(`1600.00`);
  });

  it(`lists a 1099-INT before the estate on Schedule B Part I`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestIncome`,
      `/requiresScheduleBForInterest`,
      `/scheduleBPartIRow0Payer`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIRow1Payer`,
      `/scheduleBPartIRow1Amount`,
    ];
    // Form 1040 instr. (2025) p. 23: round only the total when Schedule B is not required, and sum the rounded
    // line 1 amounts when it is. $800 + $800 = $1,600, which is over $1,500.
    const g = fg({
      ...portfolio({
        [`/scheduleEEstates/#${estateId}/box1`]: createDollarWrapper(`800`),
        [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`0`),
        [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`0`),
      }),
      '/interestReports': createCollectionWrapper([interestId]),
      [`/interestReports/#${interestId}/has1099`]: createBooleanWrapper(false),
      [`/interestReports/#${interestId}/no1099Amount`]: createDollarWrapper(`800`),
      [`/interestReports/#${interestId}/payer`]: createStringWrapper(`First National`),
    });
    expect(get(g, `/interestIncome`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Harbor Trust`);
    expect(get(g, `/scheduleBPartIRow1Amount`).get.toString()).toBe(`800.00`);
  });

  it(`includes box 1 and box 2a on Form 8960 lines 1 and 2 above $200,000`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8960Line1`,
      `/form8960Line2`,
      `/form8960Line17`,
      `/flowKnockoutForm8960Unsupported`,
      `/agi`,
    ];
    // 26 U.S.C. 1411(c)(1)(A)(i). Wages $200,000 plus box 1 $900 and box 2a $1,200. MAGI $202,100.
    // Line 15 is $2,100. Line 17 is 3.8% of $2,100 = $79.80, rounded to $80. 26 U.S.C. 1411(a)(1), 6102(a).
    // hadScheduleEIncome is false, so the Part I Form 8960 stop does not apply.
    const g = fg(portfolio());
    expect(get(g, `/agi`).get.toString()).toBe(`202100.00`);
    expect(get(g, `/form8960Line1`).get.toString()).toBe(`900.00`);
    expect(get(g, `/form8960Line2`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/form8960Line17`).get.toString()).toBe(`80.00`);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
  });

  it(`stops the return when box 2b is larger than box 2a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box2bExceedsBox2a`,
      `/flowKnockoutScheduleEPartIIIBox2b`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // Beneficiary's Instructions (2025) PDF p. 2, Box 2b: qualified dividends are a portion of box 2a.
    const g = fg(
      portfolio({
        [`/scheduleEEstates/#${estateId}/box2a`]: createDollarWrapper(`800`),
        [`/scheduleEEstates/#${estateId}/box2b`]: createDollarWrapper(`900`),
      })
    );
    expect(get(g, `/scheduleEEstates/#${estateId}/box2bExceedsBox2a`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox2b`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
});

type K1Type = `P` | `S`;
const portfolioBoxes = { interest: `900`, ordinary: `1200`, qualified: `800` };
/** Box 1 is zero. Interest and dividends are Form 1040 lines 2b, 3b, and 3a, not Schedule E line 28. */
const portfolioK1 = (
  id: string,
  type: K1Type,
  boxes: { interest: string; ordinary: string; qualified: string } = portfolioBoxes,
  extra: Record<string, unknown> = {}
) =>
  k1(
    id,
    `0`,
    type,
    type === `P`
      ? {
          [`/scheduleEK1s/#${id}/form1065Box5`]: createDollarWrapper(boxes.interest),
          [`/scheduleEK1s/#${id}/form1065Box6a`]: createDollarWrapper(boxes.ordinary),
          [`/scheduleEK1s/#${id}/form1065Box6b`]: createDollarWrapper(boxes.qualified),
          ...extra,
        }
      : {
          [`/scheduleEK1s/#${id}/form1120sBox4`]: createDollarWrapper(boxes.interest),
          [`/scheduleEK1s/#${id}/form1120sBox5a`]: createDollarWrapper(boxes.ordinary),
          [`/scheduleEK1s/#${id}/form1120sBox5b`]: createDollarWrapper(boxes.qualified),
          ...extra,
        }
  );
const onePortfolioK1 = (
  id: string,
  type: K1Type,
  boxes?: { interest: string; ordinary: string; qualified: string },
  extra: Record<string, unknown> = {}
) => ({
  ...partIIGate,
  '/scheduleEK1s': createCollectionWrapper([id]),
  ...portfolioK1(id, type, boxes, extra),
});

describe(`Schedule K-1 (Form 1065 and Form 1120-S) interest and dividends`, () => {
  it(`reports Form 1065 boxes 5, 6a, and 6b on Form 1040 lines 2b, 3b, and 3a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box5`,
      `/scheduleEK1s/*/form1065Box6a`,
      `/scheduleEK1s/*/form1065Box6b`,
      `/scheduleEK1s/*/k1Interest`,
      `/interestIncome`,
      `/ordinaryDividends`,
      `/qualifiedDividends`,
      `/qdcgLine2`,
      `/qdcgLine4`,
      `/requiresScheduleB`,
      `/scheduleEPartIILine32`,
      `/schedule1Line5`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIIPtep`,
      `/flowKnockoutScheduleEPartIIQualifiedDividends`,
    ];
    // Partner's Instructions for Schedule K-1 (Form 1065) (2025), PDF p. 15: box 5 is Form 1040 line 2b,
    // box 6a is line 3b, and box 6b is line 3a. Portfolio income is not Schedule E line 28.
    // 26 U.S.C. 61(a)(4), 61(a)(7), 1(h)(11), 702(a)(5), 702(b).
    // $900 and $1,200 are not over the Schedule B $1,500 threshold. Instructions for Schedule B (2025) p. 1.
    const g = fg(onePortfolioK1(partnershipId, `P`));
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/qdcgLine2`).get.toString()).toBe(`800.00`);
    expect(get(g, `/qdcgLine4`).get.toString()).toBe(`800.00`);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`0.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIPtep`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIQualifiedDividends`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`reports Form 1120-S boxes 4, 5a, and 5b on the same Form 1040 lines`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1120sBox4`,
      `/scheduleEK1s/*/form1120sBox5a`,
      `/scheduleEK1s/*/form1120sBox5b`,
      `/interestIncome`,
      `/ordinaryDividends`,
      `/qualifiedDividends`,
      `/scheduleEPartIILine32`,
      `/flowKnockoutScheduleEPartII`,
    ];
    // Shareholder's Instructions for Schedule K-1 (Form 1120-S) (2025), PDF p. 7: box 4 is Form 1040 line 2b,
    // box 5a is line 3b, and box 5b is line 3a. 26 U.S.C. 61(a)(4), 61(a)(7), 1(h)(11), 1366(a)(1)(A), 1366(b).
    const g = fg(onePortfolioK1(sCorpId, `S`));
    expect(get(g, `/scheduleEK1s/#${sCorpId}/k1Interest`).get.toString()).toBe(`900.00`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/k1OrdinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/k1QualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
  });

  it(`keeps box 1 in column (k) and keeps interest and dividends off Schedule E line 32`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEPartIILine32`,
      `/schedule1Line5`,
      `/interestIncome`,
      `/ordinaryDividends`,
      `/qualifiedDividends`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Portfolio Income: boxes 5 through 9b are not entered on
    // Schedule E line 28. Column (k) is box 1. 26 U.S.C. 702(a)(8).
    const g = fg(
      onePortfolioK1(partnershipId, `P`, portfolioBoxes, {
        [`/scheduleEK1s/#${partnershipId}/box1`]: createDollarWrapper(`12000`),
      })
    );
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`requires Schedule B when ordinary dividends are over $1,500 and prints the partnership`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/requiresScheduleB`,
      `/requiresScheduleBForOrdinaryDividends`,
      `/scheduleBPartIRow0Payer`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIIRow0Payer`,
      `/scheduleBPartIIRow0Amount`,
      `/interestIncome`,
      `/ordinaryDividends`,
    ];
    // Instructions for Schedule B (2025) p. 1: over $1,500 of ordinary dividends. Exactly $1,500 does not.
    // Partner's Instructions (2025), PDF p. 15: box 5 on Form 1040 line 2b and box 6a on line 3b.
    const under = fg(onePortfolioK1(partnershipId, `P`, { interest: `900`, ordinary: `1500`, qualified: `800` }));
    expect(get(under, `/ordinaryDividends`).get.toString()).toBe(`1500.00`);
    expect(get(under, `/requiresScheduleB`).get).toBe(false);
    const g = fg(onePortfolioK1(partnershipId, `P`, { interest: `900`, ordinary: `1600`, qualified: `800` }));
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`Northwind Partners`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`900.00`);
    expect(get(g, `/scheduleBPartIIRow0Payer`).get).toBe(`Northwind Partners`);
    expect(get(g, `/scheduleBPartIIRow0Amount`).get.toString()).toBe(`1600.00`);
  });

  it(`lists a 1099, then the estate, then the partnership on Schedule B Part I`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestIncome`,
      `/requiresScheduleBForInterest`,
      `/scheduleBPartIRow0Payer`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIRow1Payer`,
      `/scheduleBPartIRow1Amount`,
      `/scheduleBPartIRow2Payer`,
      `/scheduleBPartIRow2Amount`,
    ];
    // Form 1040 instr. (2025) p. 23: when Schedule B is required, line 2b is the sum of the rounded line 1
    // amounts. $600 + $500 + $500 = $1,600, which is over $1,500. Instructions for Schedule B (2025) p. 1.
    const g = fg({
      ...partIIGate,
      '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
      '/scheduleEEstatesIsDone': createBooleanWrapper(true),
      '/scheduleEEstates': createCollectionWrapper([estateId]),
      ...estate(estateId, `0`, {
        [`/scheduleEEstates/#${estateId}/box1`]: createDollarWrapper(`500`),
      }),
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      ...portfolioK1(partnershipId, `P`, { interest: `500`, ordinary: `0`, qualified: `0` }),
      '/interestReports': createCollectionWrapper([interestId]),
      [`/interestReports/#${interestId}/has1099`]: createBooleanWrapper(false),
      [`/interestReports/#${interestId}/no1099Amount`]: createDollarWrapper(`600`),
      [`/interestReports/#${interestId}/payer`]: createStringWrapper(`First National`),
    });
    expect(get(g, `/interestIncome`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`600.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Harbor Trust`);
    expect(get(g, `/scheduleBPartIRow1Amount`).get.toString()).toBe(`500.00`);
    expect(get(g, `/scheduleBPartIRow2Payer`).get).toBe(`Northwind Partners`);
    expect(get(g, `/scheduleBPartIRow2Amount`).get.toString()).toBe(`500.00`);
  });

  it(`requires Schedule B when two K-1 interest amounts total more than $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestIncome`,
      `/requiresScheduleBForInterest`,
      `/scheduleBPartIRow0Payer`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIRow1Payer`,
      `/scheduleBPartIRow1Amount`,
    ];
    // Instructions for Schedule B (2025) p. 1: interest over $1,500. $800 + $800 = $1,600.
    const g = fg({
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([partnershipId, sCorpId]),
      ...portfolioK1(partnershipId, `P`, { interest: `800`, ordinary: `0`, qualified: `0` }),
      ...portfolioK1(sCorpId, `S`, { interest: `800`, ordinary: `0`, qualified: `0` }),
    });
    expect(get(g, `/interestIncome`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`Northwind Partners`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Northwind Inc`);
    expect(get(g, `/scheduleBPartIRow1Amount`).get.toString()).toBe(`800.00`);
  });

  it(`rounds a half dollar of box 5 up when Schedule B is not required`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestIncome`, `/requiresScheduleB`];
    // Form 1040 instr. (2025) p. 23: round only the total when Schedule B is not required.
    // 26 U.S.C. 6102(a): a fractional part of one-half dollar or more increases to one dollar.
    const g = fg(onePortfolioK1(partnershipId, `P`, { interest: `10.50`, ordinary: `0`, qualified: `0` }));
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`11.00`);
  });

  it(`uses each rounded K-1 amount on line 2b when Schedule B is required`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestIncome`, `/requiresScheduleB`, `/scheduleEK1InterestRounded`];
    // Instructions for Schedule B (2025) p. 1, Line 2: line 2 is the total of the line 1 amounts.
    // Each line 1 amount is already in whole dollars. 26 U.S.C. 6102(a).
    // $800.40 rounds to $800 and $800.40 rounds to $800, so line 2b is $1,600.
    const g = fg({
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([partnershipId, sCorpId]),
      ...portfolioK1(partnershipId, `P`, { interest: `800.40`, ordinary: `0`, qualified: `0` }),
      ...portfolioK1(sCorpId, `S`, { interest: `800.40`, ordinary: `0`, qualified: `0` }),
    });
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleEK1InterestRounded`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`1600.00`);
  });

  it(`leaves line 2b incomplete when a listed partnership's box 5 is blank`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestIncome`, `/scheduleEK1Interest`, `/ordinaryDividends`];
    // A blank box is not zero. The sum stays incomplete so Form 1040 line 2b is not filed short.
    const facts: Record<string, unknown> = {
      ...onePortfolioK1(partnershipId, `P`, { interest: `0`, ordinary: `100`, qualified: `0` }),
    };
    delete facts[`/scheduleEK1s/#${partnershipId}/form1065Box5`];
    const g = fg(facts);
    expect(get(g, `/scheduleEK1Interest`).complete).toBe(false);
    expect(get(g, `/interestIncome`).complete).toBe(false);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`100.00`);
  });

  it(`includes box 5 and box 6a on Form 8960 lines 1 and 2 above $200,000`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8960Line1`,
      `/form8960Line2`,
      `/form8960Line17`,
      `/flowKnockoutForm8960Unsupported`,
      `/agi`,
    ];
    // 26 U.S.C. 1411(c)(1)(A)(i). Wages $200,000 plus box 5 $900 and box 6a $1,200. MAGI $202,100.
    // Line 15 is $2,100. Line 17 is 3.8% of $2,100 = $79.80, rounded to $80. 26 U.S.C. 1411(a)(1), 6102(a).
    // Qualified dividends are already inside ordinary dividends. hadScheduleEIncome is false, so the Part I
    // Form 8960 stop does not apply.
    const g = fg(onePortfolioK1(partnershipId, `P`));
    expect(get(g, `/agi`).get.toString()).toBe(`202100.00`);
    expect(get(g, `/form8960Line1`).get.toString()).toBe(`900.00`);
    expect(get(g, `/form8960Line2`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/form8960Line17`).get.toString()).toBe(`80.00`);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
  });

  it(`stops the return when box 6b is larger than box 6a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/qualifiedDividendsExceedOrdinary`,
      `/flowKnockoutScheduleEPartIIQualifiedDividends`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 6b: qualified dividends are a portion of box 6a.
    const g = fg(onePortfolioK1(partnershipId, `P`, { interest: `0`, ordinary: `800`, qualified: `900` }));
    expect(get(g, `/scheduleEK1s/#${partnershipId}/qualifiedDividendsExceedOrdinary`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIQualifiedDividends`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`900.00`);
  });

  it(`stops the return when dividends include previously taxed earnings and profits`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/dividendIncludesPtep`,
      `/flowKnockoutScheduleEPartIIPtep`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/ordinaryDividends`,
      `/qualifiedDividends`,
      `/scheduleEK1OrdinaryDividends`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Boxes 6a and 6b: do not include PTEP on Form 1040 lines 3b
    // and 3a. Use Schedule K-3, Part V. Shareholder's Instructions (2025), PDF p. 7, Boxes 5a and 5b.
    // 26 U.S.C. 959(a). Schedule K-3, Part V, is not computed, so the exclusion is not subtracted.
    const g = fg(
      onePortfolioK1(partnershipId, `P`, portfolioBoxes, {
        [`/scheduleEK1s/#${partnershipId}/dividendIncludesPtep`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/flowKnockoutScheduleEPartIIPtep`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEK1OrdinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`800.00`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(false);
  });

  it(`prints an S corporation on Schedule B Part II when box 5a is over $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/ordinaryDividends`,
      `/requiresScheduleB`,
      `/requiresScheduleBForOrdinaryDividends`,
      `/scheduleBPartIIRow0Payer`,
      `/scheduleBPartIIRow0Amount`,
    ];
    // Shareholder's Instructions for Schedule K-1 (Form 1120-S) (2025), PDF p. 7, Box 5a: report ordinary
    // dividends on Form 1040 line 3b. Instructions for Schedule B (2025) p. 1: over $1,500. Exactly $1,500
    // does not. The payer is the S corporation.
    const g = fg(onePortfolioK1(sCorpId, `S`, { interest: `0`, ordinary: `1600`, qualified: `400` }));
    expect(get(g, `/ordinaryDividends`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/qualifiedDividends`).get.toString()).toBe(`400.00`);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIIRow0Payer`).get).toBe(`Northwind Inc`);
    expect(get(g, `/scheduleBPartIIRow0Amount`).get.toString()).toBe(`1600.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`stops the return when box 6c dividend equivalents are reported`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/hasOtherK1Amount`,
      `/flowKnockoutScheduleEPartIIOtherK1Amount`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 6c: "Dividend equivalents aren't reported on Form 1040
    // or 1040-SR." Box 6c is not Form 1040 line 3b. It is an amount other than boxes 5, 6a, and 6b.
    const g = fg({
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      ...k1(partnershipId, `0`, `P`, {
        [`/scheduleEK1s/#${partnershipId}/hasOtherK1Amount`]: createBooleanWrapper(true),
      }),
    });
    expect(get(g, `/flowKnockoutScheduleEPartIIOtherK1Amount`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops the return when box 5 includes clean renewable energy bond interest`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/box5IncludesCleanRenewableEnergyBondInterest`,
      `/scheduleEK1s/*/cleanRenewableEnergyBondInterestStops`,
      `/flowKnockoutScheduleEPartIICleanRenewableEnergyBond`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/interestIncome`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 5: the partnership attaches a statement, and the partner
    // must reduce basis by the interest from the credit for holders of clean renewable energy bonds.
    // PDF p. 3, Line 4d, is that reduction. 26 U.S.C. 54. The worksheet is not computed. The interest stays
    // on Form 1040 line 2b; it is not subtracted.
    const g = fg(
      onePortfolioK1(partnershipId, `P`, portfolioBoxes, {
        [`/scheduleEK1s/#${partnershipId}/box5IncludesCleanRenewableEnergyBondInterest`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/scheduleEK1s/#${partnershipId}/cleanRenewableEnergyBondInterestStops`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIICleanRenewableEnergyBond`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(false);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
  });
});

const residence = (state: `pa` | `fl`) => ({
  '/filerResidenceAndIncomeState': createEnumWrapper(state, `/scopedStateOptions`),
});
const capitalGain = (box3: string, box4a: string, extra: Record<string, unknown> = {}) =>
  oneEstate(`0`, {
    [`/scheduleEEstates/#${estateId}/box3`]: createDollarWrapper(box3),
    [`/scheduleEEstates/#${estateId}/box4a`]: createDollarWrapper(box4a),
    ...extra,
  });

describe(`Schedule K-1 (Form 1041) boxes 3 and 4a on Schedule D lines 5 and 12`, () => {
  it(`reports box 3 on Schedule D line 5 and Form 1040 line 7a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box3`,
      `/scheduleDLine5`,
      `/scheduleDLine7`,
      `/scheduleDLine16`,
      `/requiresScheduleD`,
      `/capitalGainsOrLosses`,
      `/scheduleEPartIIILine37`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), PDF p. 3: box 3 is Schedule D line 5. 2026 draft Schedule D, PDF p. 2,
    // line 5. 26 U.S.C. 652(b), 662(b), 1222(5). Line 37 stays box 6.
    const g = fg(capitalGain(`1200`, `0`));
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine15`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/requiresScheduleD`).get).toBe(true);
    expect(get(g, `/capitalGainsOrLosses`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`reports box 4a on Schedule D line 12, the QDCG worksheet, and Form 8960 line 5a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/box4a`,
      `/scheduleDLine12`,
      `/scheduleDLine15`,
      `/qdcgLine3`,
      `/form8960Line5a`,
      `/flowKnockoutForm8960Unsupported`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), PDF p. 3: box 4a is Schedule D line 12. QDCG worksheet line 3 is the
    // smaller of Schedule D lines 15 and 16. 26 U.S.C. 1(h)(11), 1222(11), 1411(c)(1)(A)(iii).
    const g = fg(capitalGain(`0`, `3400`));
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine15`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/qdcgLine3`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/form8960Line5a`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/capitalGainsOrLosses`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`adds box 3 and box 4a on Schedule D line 16`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleDLine5`, `/scheduleDLine12`, `/scheduleDLine16`, `/capitalGainsOrLosses`];
    // 2026 draft Schedule D, PDF p. 3, line 16: combine lines 7 and 15.
    const g = fg(capitalGain(`1200`, `3400`));
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine15`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`4600.00`);
    expect(get(g, `/capitalGainsOrLosses`).get.toString()).toBe(`4600.00`);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`rounds the sum of box 3 once on Schedule D line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEEstateK1NetShortTermCapitalGain`, `/scheduleDLine5`];
    // 26 U.S.C. 6102(a). $10.40 + $10.50 = $20.90, which rounds to $21. Same half-up rule as Form 6251 line 2j.
    const g = fg({
      ...partIIIGate,
      '/scheduleEEstates': createCollectionWrapper([estateId, estate2Id]),
      ...estate(estateId, `0`, { [`/scheduleEEstates/#${estateId}/box3`]: createDollarWrapper(`10.40`) }),
      ...estate(estate2Id, `0`, { [`/scheduleEEstates/#${estate2Id}/box3`]: createDollarWrapper(`10.50`) }),
    });
    expect(get(g, `/scheduleEEstateK1NetShortTermCapitalGain`).get.toString()).toBe(`20.90`);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`21.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`21.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
  });

  it(`keeps a box 3 loss on Schedule D and limits it on Form 1040 line 7a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleDLine5`,
      `/scheduleDLine16`,
      `/scheduleDLine21`,
      `/capitalGainsOrLosses`,
      `/flowKnockoutScheduleEPartIII`,
    ];
    // 2026 draft Schedule D, PDF p. 2, line 5 is a gain or (loss). 26 U.S.C. 1211(b) limits the deduction on
    // line 21 and Form 1040 line 7a. A box 3 loss is not /scheduleEEstates/*/isLoss.
    const under = fg(capitalGain(`-2000`, `0`));
    expect(get(under, `/scheduleDLine5`).get.toString()).toBe(`-2000.00`);
    expect(get(under, `/scheduleDLine16`).get.toString()).toBe(`-2000.00`);
    expect(get(under, `/scheduleDLine21`).get.toString()).toBe(`2000.00`);
    expect(get(under, `/capitalGainsOrLosses`).get.toString()).toBe(`-2000.00`);
    expect(get(under, `/scheduleEEstates/#${estateId}/isLoss`).get).toBe(false);
    expect(get(under, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(under, `/flowIsKnockedOut`).get).toBe(false);
    const over = fg(capitalGain(`-5000`, `0`));
    expect(get(over, `/scheduleDLine5`).get.toString()).toBe(`-5000.00`);
    expect(get(over, `/scheduleDLine16`).get.toString()).toBe(`-5000.00`);
    expect(get(over, `/scheduleDLine21`).get.toString()).toBe(`3000.00`);
    expect(get(over, `/capitalGainsOrLosses`).get.toString()).toBe(`-3000.00`);
    expect(get(over, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
  });

  it(`does not require Schedule D when box 3 and box 4a are zero`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEHasEstateK1CapitalGain`, `/requiresScheduleD`, `/scheduleDLine5`];
    const g = fg(capitalGain(`0`, `0`));
    expect(get(g, `/scheduleEHasEstateK1CapitalGain`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`0.00`);
    expect(get(g, `/capitalGainsOrLosses`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
  });

  it(`leaves Schedule D line 5 and the Part III knockout incomplete when box 3 is unanswered`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleDLine5`,
      `/flowKnockoutScheduleEPartIII`,
      `/scheduleEHasEstateK1CapitalGain`,
    ];
    const facts = capitalGain(`0`, `0`) as Record<string, unknown>;
    delete facts[`/scheduleEEstates/#${estateId}/box3`];
    const g = fg(facts);
    expect(get(g, `/scheduleDLine5`).complete).toBe(false);
    expect(get(g, `/scheduleEHasEstateK1CapitalGain`).complete).toBe(true);
    expect(get(g, `/scheduleEHasEstateK1CapitalGain`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).complete).toBe(false);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).complete).toBe(true);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(false);
  });

  it(`stops the return when box 4b or 4c is reported, even if box 3 and box 4a are filled`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEEstates/*/hasOtherK1Amount`,
      `/flowKnockoutScheduleEPartIIIOtherK1Amount`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // 2026 draft Schedule K-1 (Form 1041), PDF p. 3: box 4b is the 28% Rate Gain Worksheet line 4 and box 4c is
    // the Unrecaptured Section 1250 Gain Worksheet line 11. Box 11 codes C and D are the same stop.
    const g = fg(
      capitalGain(`1200`, `3400`, {
        [`/scheduleEEstates/#${estateId}/hasOtherK1Amount`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIIOtherK1Amount`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEEstates/#${estateId}/isSupported`).get).toBe(false);
  });

  it(`stops a full-year Pennsylvania return with a nonzero box 3 or box 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK11041CapitalGain`,
      `/flowKnockoutPaUnsupportedIncome`,
      `/flowKnockoutStateReturn`,
      `/flowIsKnockedOut`,
    ];
    // PA-40 IN (2025) p. 19, LINE 7, reports estate or trust income on PA Schedule J. p. 17, LINE 5, is a sale.
    // A beneficiary cannot report a loss. 72 P.S. §7303(a)(3) and §7303(a)(8).
    const box3 = fg({ ...capitalGain(`1200`, `0`), ...residence(`pa`) });
    expect(get(box3, `/flowKnockoutPaK11041CapitalGain`).get).toBe(true);
    expect(get(box3, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    expect(get(box3, `/flowIsKnockedOut`).get).toBe(true);
    const box4a = fg({ ...capitalGain(`0`, `-400`), ...residence(`pa`) });
    expect(get(box4a, `/flowKnockoutPaK11041CapitalGain`).get).toBe(true);
    expect(get(box4a, `/scheduleDLine12`).get.toString()).toBe(`-400.00`);
    const cents = fg({ ...capitalGain(`0.40`, `0`), ...residence(`pa`) });
    expect(get(cents, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(cents, `/flowKnockoutPaK11041CapitalGain`).get).toBe(true);
    const zero = fg({ ...capitalGain(`0`, `0`), ...residence(`pa`) });
    expect(get(zero, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
    expect(get(zero, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
  });

  it(`lets a Florida filer report box 3 and box 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK11041CapitalGain`,
      `/scheduleDLine5`,
      `/scheduleDLine12`,
      `/flowKnockoutScheduleEPartIII`,
      `/flowIsKnockedOut`,
    ];
    // Fla. Const. art. VII, sec. 5(a): no personal income tax. The federal Schedule D lines still apply.
    const g = fg({ ...capitalGain(`1200`, `3400`), ...residence(`fl`) });
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1200.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`3400.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`4600.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`is complete false on a return with no estate or trust`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPaK11041CapitalGain`, `/scheduleDLine5`, `/scheduleDLine12`];
    const g = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
    });
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEHasEstateK1CapitalGain`).get).toBe(false);
  });
});

/** One supported Part II K-1 with the capital-gain boxes in extra. */
const oneK1 = (type: `P` | `S`, extra: Record<string, unknown> = {}) => {
  const id = type === `P` ? partnershipId : sCorpId;
  return {
    ...partIIGate,
    '/scheduleEK1s': createCollectionWrapper([id]),
    ...k1(id, `0`, type, extra),
  };
};
const boxes = (id: string, shortTerm: string, longTerm: string, type: `P` | `S`) =>
  type === `P`
    ? {
        [`/scheduleEK1s/#${id}/form1065Box8`]: createDollarWrapper(shortTerm),
        [`/scheduleEK1s/#${id}/form1065Box9a`]: createDollarWrapper(longTerm),
      }
    : {
        [`/scheduleEK1s/#${id}/form1120sBox7`]: createDollarWrapper(shortTerm),
        [`/scheduleEK1s/#${id}/form1120sBox8a`]: createDollarWrapper(longTerm),
      };

/**
 * Single filer, W-2 wages, and one Part II K-1. filerWithRefundDueData is $200,000 of wages, which is over the
 * section 1411 threshold, so the hand-verified case uses this instead.
 */
const wagesAndK1 = (wages: number, type: `P` | `S`, extra: Record<string, unknown> = {}) => {
  const minimal = Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
  );
  return setupFactGraph({
    ...minimal,
    ...baseFilerData,
    ...singleFilerData,
    [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
    '/flowHasSeenDeductions': createBooleanWrapper(true),
    ...makeW2Data(wages),
    '/interestReports': createCollectionWrapper([]),
    ...oneK1(type, extra),
  }).factGraph;
};

describe(`Schedule K-1 (Form 1065) boxes 8 and 9a and (Form 1120-S) boxes 7 and 8a on Schedule D`, () => {
  it(`reports Form 1065 box 8 and box 9a on Schedule D and the QDCG worksheet`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box8`,
      `/scheduleEK1s/*/form1065Box9a`,
      `/scheduleDLine5`,
      `/scheduleDLine7`,
      `/scheduleDLine12`,
      `/scheduleDLine15`,
      `/scheduleDLine16`,
      `/agi`,
      `/taxableIncome`,
      `/qdcgLine5`,
      `/qdcgLine9`,
      `/qdcgLine18`,
      `/qdcgLine22`,
      `/qdcgLine25`,
      `/form8960Line5a`,
      `/requiresScheduleD`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions for Schedule K-1 (Form 1065) (2025), PDF p. 15: box 8 is Schedule D line 5 and
    // box 9a is line 12. Single, W-2 $60,000, box 1 $0, box 8 $1,000, box 9a $5,000. Rev. Proc. 2025-32
    // §4.01 and §4.03: the single 0% amount is $49,450, so $4,550 of the long-term gain is taxed at 0% and
    // $450 at 15% ($67.50). The tax table midpoint of the $44,900 ordinary amount is $44,925.
    const g = wagesAndK1(60000, `P`, boxes(partnershipId, `1000`, `5000`, `P`));
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleDLine15`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/capitalGainsOrLosses`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/agi`).get.toString()).toBe(`66000.00`);
    expect(get(g, `/taxableIncome`).get.toString()).toBe(`49900.00`);
    expect(get(g, `/qdcgLine3`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/qdcgLine5`).get.toString()).toBe(`44900.00`);
    expect(get(g, `/qdcgLine9`).get.toString()).toBe(`4550.00`);
    expect(get(g, `/qdcgLine17`).get.toString()).toBe(`450.00`);
    expect(get(g, `/qdcgLine18`).get.toString()).toBe(`67.50`);
    expect(get(g, `/qdcgLine22`).get.toString()).toBe(`5143.00`);
    expect(get(g, `/qdcgLine23`).get.toString()).toBe(`5210.50`);
    expect(get(g, `/qdcgLine24`).get.toString()).toBe(`5743.00`);
    expect(get(g, `/qdcgLine25`).get.toString()).toBe(`5211.00`);
    expect(get(g, `/form8960Line5a`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/requiresScheduleD`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIColumnE`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIForeignSourceCapitalGain`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`reports Form 1120-S box 7 and box 8a with the same Schedule D and QDCG totals`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1120sBox7`,
      `/scheduleEK1s/*/form1120sBox8a`,
      `/scheduleDLine7`,
      `/scheduleDLine15`,
      `/scheduleDLine16`,
      `/agi`,
      `/taxableIncome`,
      `/qdcgLine9`,
      `/qdcgLine18`,
      `/qdcgLine25`,
    ];
    // Shareholder's Instructions for Schedule K-1 (Form 1120-S) (2025), PDF p. 7: box 7 is Schedule D line 5
    // and box 8a is line 12, after the limits on losses. Same wages and amounts as the Form 1065 case.
    const g = wagesAndK1(60000, `S`, boxes(sCorpId, `1000`, `5000`, `S`));
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleDLine7`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleDLine15`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/agi`).get.toString()).toBe(`66000.00`);
    expect(get(g, `/taxableIncome`).get.toString()).toBe(`49900.00`);
    expect(get(g, `/qdcgLine9`).get.toString()).toBe(`4550.00`);
    expect(get(g, `/qdcgLine18`).get.toString()).toBe(`67.50`);
    expect(get(g, `/qdcgLine22`).get.toString()).toBe(`5143.00`);
    expect(get(g, `/qdcgLine25`).get.toString()).toBe(`5211.00`);
    expect(get(g, `/form8960Line5a`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`does not require Schedule D when the capital gain boxes are zero`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1HasCapitalGain`, `/requiresScheduleD`, `/scheduleDLine5`];
    const g = fg(oneK1(`P`));
    expect(get(g, `/scheduleEK1NetShortTermCapitalGain`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEK1NetLongTermCapitalGain`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEK1HasCapitalGain`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(false);
  });

  it(`stops a net capital loss and still shows it on Schedule D`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/capitalGainIsLoss`,
      `/flowKnockoutScheduleEPartIIColumnE`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/scheduleDLine5`,
      `/scheduleDLine12`,
    ];
    // Partner's Instructions (2025), PDF p. 15, report a loss on Schedule D, but 26 U.S.C. 704(d), 465, and
    // 469 (Forms 7203, 6198, and 8582) are not computed. Shareholder's Instructions (2025), PDF p. 7, say
    // "after applying the limitations on losses and deductions."
    const shortLoss = fg(oneK1(`P`, boxes(partnershipId, `-1000`, `5000`, `P`)));
    expect(get(shortLoss, `/scheduleEK1s/#${partnershipId}/capitalGainIsLoss`).get).toBe(true);
    expect(get(shortLoss, `/scheduleDLine5`).get.toString()).toBe(`-1000.00`);
    expect(get(shortLoss, `/scheduleDLine12`).get.toString()).toBe(`5000.00`);
    expect(get(shortLoss, `/flowKnockoutScheduleEPartIIColumnE`).get).toBe(true);
    expect(get(shortLoss, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(shortLoss, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(shortLoss, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(false);
    const longLoss = fg(oneK1(`S`, boxes(sCorpId, `1000`, `-1`, `S`)));
    expect(get(longLoss, `/scheduleEK1s/#${sCorpId}/capitalGainIsLoss`).get).toBe(true);
    expect(get(longLoss, `/scheduleDLine12`).get.toString()).toBe(`-1.00`);
    expect(get(longLoss, `/flowKnockoutScheduleEPartIIColumnE`).get).toBe(true);
    expect(get(longLoss, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops Form 1065 boxes 9b and 9c and Form 1120-S boxes 8b and 8c`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/hasOtherK1Amount`,
      `/flowKnockoutScheduleEPartIIOtherK1Amount`,
      `/flowKnockoutScheduleEPartII`,
      `/scheduleDLine5`,
      `/scheduleDLine12`,
    ];
    // Partner's Instructions (2025), PDF p. 16: box 9b is the 28% Rate Gain Worksheet line 4 and box 9c is
    // unrecaptured section 1250 gain. Shareholder's Instructions (2025), PDF p. 7, boxes 8b and 8c are the
    // same worksheets. Those boxes stay on /scheduleEK1s/*/hasOtherK1Amount.
    const g = fg(
      oneK1(`P`, {
        ...boxes(partnershipId, `1000`, `5000`, `P`),
        [`/scheduleEK1s/#${partnershipId}/hasOtherK1Amount`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIOtherK1Amount`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(false);
  });

  it(`stops foreign-source long-term capital gain`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/longTermCapitalGainIsForeignSource`,
      `/flowKnockoutScheduleEPartIIForeignSourceCapitalGain`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 9a, Caution. Schedule K-3 is not computed. 26 U.S.C.
    // 1366(b) is the same character rule for an S corporation. A yes stops even when box 9a is zero.
    const g = fg(
      oneK1(`P`, {
        [`/scheduleEK1s/#${partnershipId}/longTermCapitalGainIsForeignSource`]: createBooleanWrapper(true),
      })
    );
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIForeignSourceCapitalGain`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(false);
  });

  it(`stops a Pennsylvania return with a nonzero partnership or S corporation capital gain`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK1PartIICapitalGain`,
      `/flowKnockoutPaUnsupportedIncome`,
      `/flowKnockoutStateReturn`,
      `/flowIsKnockedOut`,
    ];
    // PA-40 IN (2025) p. 17, LINE 5, is a sale on PA Schedule D. Pennsylvania uses the PA RK-1, not the
    // federal K-1 copied onto federal Schedule D. 72 P.S. §7303(a)(3).
    const gain = fg({ ...oneK1(`P`, boxes(partnershipId, `1000`, `5000`, `P`)), ...residence(`pa`) });
    expect(get(gain, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(true);
    expect(get(gain, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    expect(get(gain, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(gain, `/flowIsKnockedOut`).get).toBe(true);
    const loss = fg({ ...oneK1(`S`, boxes(sCorpId, `0`, `-400`, `S`)), ...residence(`pa`) });
    expect(get(loss, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(true);
    expect(get(loss, `/scheduleDLine12`).get.toString()).toBe(`-400.00`);
    const cents = fg({ ...oneK1(`P`, boxes(partnershipId, `0.40`, `0`, `P`)), ...residence(`pa`) });
    expect(get(cents, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(cents, `/scheduleEK1CapitalGainNonzero`).get).toBe(true);
    expect(get(cents, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(true);
    const zero = fg({ ...oneK1(`P`), ...residence(`pa`) });
    expect(get(zero, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(false);
    expect(get(zero, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
  });

  it(`lets a Florida filer report the gain`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK1PartIICapitalGain`,
      `/scheduleDLine5`,
      `/scheduleDLine12`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Fla. Const. art. VII, sec. 5(a): no personal income tax. The federal Schedule D lines still apply.
    const g = fg({ ...oneK1(`P`, boxes(partnershipId, `1000`, `5000`, `P`)), ...residence(`fl`) });
    expect(get(g, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(false);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`6000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`leaves Schedule D line 5 incomplete when box 8 is unanswered`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleDLine5`, `/scheduleEK1HasCapitalGain`, `/flowKnockoutScheduleEPartII`];
    const facts = oneK1(`P`) as Record<string, unknown>;
    delete facts[`/scheduleEK1s/#${partnershipId}/form1065Box8`];
    const g = fg(facts);
    expect(get(g, `/scheduleDLine5`).complete).toBe(false);
    expect(get(g, `/scheduleEK1HasCapitalGain`).complete).toBe(true);
    expect(get(g, `/scheduleEK1HasCapitalGain`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
  });

  it(`adds an estate box 3 to a partnership box 8 on Schedule D line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleDLine5`, `/scheduleDLine12`];
    // 26 U.S.C. 6102(a): the two unrounded totals are added, then rounded once.
    const g = fg({
      ...partIIIGate,
      '/scheduleEEstates': createCollectionWrapper([estateId]),
      ...estate(estateId, `0`, {
        [`/scheduleEEstates/#${estateId}/box3`]: createDollarWrapper(`100`),
        [`/scheduleEEstates/#${estateId}/box4a`]: createDollarWrapper(`200`),
      }),
      '/scheduleEK1s': createCollectionWrapper([partnershipId]),
      ...k1(partnershipId, `0`, `P`, boxes(partnershipId, `1000`, `5000`, `P`)),
    });
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`1100.00`);
    expect(get(g, `/scheduleDLine12`).get.toString()).toBe(`5200.00`);
    expect(get(g, `/scheduleDLine16`).get.toString()).toBe(`6300.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`rounds the partnership short-term sum once on Schedule D line 5`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1NetShortTermCapitalGain`, `/scheduleDLine5`];
    // 26 U.S.C. 6102(a). $10.40 + $10.50 = $20.90, which rounds to $21.
    const g = fg({
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([partnershipId, sCorpId]),
      ...k1(partnershipId, `0`, `P`, boxes(partnershipId, `10.40`, `0`, `P`)),
      ...k1(sCorpId, `0`, `S`, boxes(sCorpId, `10.50`, `0`, `S`)),
    });
    expect(get(g, `/scheduleEK1NetShortTermCapitalGain`).get.toString()).toBe(`20.90`);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`21.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`is complete false when there is no partnership or S corporation`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK1PartIICapitalGain`,
      `/scheduleEK1NetShortTermCapitalGain`,
      `/scheduleDLine5`,
    ];
    const g = fg({
      '/hadScheduleEIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
      '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
    });
    expect(get(g, `/scheduleEK1NetShortTermCapitalGain`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEK1NetLongTermCapitalGain`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEK1HasCapitalGain`).get).toBe(false);
    expect(get(g, `/scheduleDLine5`).get.toString()).toBe(`0.00`);
    expect(get(g, `/flowKnockoutPaK1PartIICapitalGain`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaK1PartIICapitalGain`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIForeignSourceCapitalGain`).get).toBe(false);
  });
});

const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
/** Single filer. W-2 $50,000. One general-partner K-1 with box 4a $20,000. Rev. Proc. 2025-32 §4.01 and §4.14. */
const guaranteedPaymentsFacts = (extra: Record<string, unknown> = {}) => {
  const minimal = Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
  );
  return {
    ...minimal,
    ...baseFilerData,
    ...singleFilerData,
    [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
    [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `900`, group: `00`, serial: `0001` }),
    '/flowHasSeenDeductions': createBooleanWrapper(true),
    ...makeW2Data(50000),
    [`/formW2s/#${w2Id}/writableFederalWithholding`]: createDollarWrapper(`6000`),
    [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(`50000`),
    [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(`50000`),
    '/interestReports': createCollectionWrapper([]),
    '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadChurchEmployeeIncome': createBooleanWrapper(false),
    '/usesSeOptionalMethod': createBooleanWrapper(false),
    '/hasMinisterOrSeExemption': createBooleanWrapper(false),
    '/hasNotarySeExclusion': createBooleanWrapper(false),
    '/hadForm8919Wages': createBooleanWrapper(false),
    ...residence(`fl`),
    ...oneK1(`P`, {
      [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`20000`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`20000`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4b`]: createDollarWrapper(`0`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`20000`),
    }),
    ...extra,
  };
};
const gp = (extra: Record<string, unknown> = {}) => setupFactGraph(guaranteedPaymentsFacts(extra)).factGraph;
const money = (g: ReturnType<typeof gp>, path: string) => get(g, path).get.toString();

describe(`Schedule K-1 (Form 1065) box 4a guaranteed payments for services`, () => {
  it(`puts box 4a on Schedule E line 28 column (k) and leaves QBI at $0`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box4a`,
      `/scheduleEK1s/*/columnK`,
      `/scheduleEPartIILine28AColumnK`,
      `/scheduleEPartIILine29aColumnK`,
      `/scheduleEPartIILine32`,
      `/scheduleELine41`,
      `/schedule1Line5`,
      `/primaryFilerSeReportedLine4a`,
      `/primaryFilerSeNetEarnings`,
      `/primaryFilerSeSocialSecurityTax`,
      `/primaryFilerSeMedicareTax`,
      `/primaryFilerSelfEmploymentTax`,
      `/selfEmploymentTax`,
      `/primaryFilerDeductibleSelfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/agi`,
      `/standardDeduction`,
      `/form8995Line2`,
      `/qualifiedBusinessIncomeDeduction`,
      `/form8995Required`,
      `/form8995Line1iQbi`,
      `/taxableIncome`,
      `/roundedTaxableIncome`,
      `/taxOnTaxableIncomeRegularRates`,
      `/tentativeTaxFromTaxableIncome`,
      `/totalTax`,
      `/balanceDue`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 4a: column (k) of Schedule E line 28. 26 U.S.C. 707(c).
    // Not QBI. 26 U.S.C. 199A(c)(4)(B). Not Form 8960 line 4a. 26 U.S.C. 1411(c)(6). Box 14 code A already
    // includes it, so Schedule SE is not increased again. Single. W-2 $50,000, box 2 $6,000, box 3 and box 5
    // $50,000. Box 1 $0, box 4a $20,000, box 4c $20,000, box 14 code A $20,000. Rev. Proc. 2025-32 §4.01
    // (tax table) and §4.14 (standard deduction $16,100). The pinned 2026 draft Schedule E calls this row
    // line 28A.
    const g = gp();
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`20000.00`);
    expect(money(g, `/scheduleEPartIILine28AColumnK`)).toBe(`20000.00`);
    expect(money(g, `/scheduleEPartIILine29aColumnK`)).toBe(`20000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`20000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`20000.00`);
    expect(money(g, `/schedule1Line5`)).toBe(`20000.00`);
    expect(money(g, `/primaryFilerSeReportedLine4a`)).toBe(`18470.00`);
    expect(money(g, `/primaryFilerSeNetEarnings`)).toBe(`18470.00`);
    expect(money(g, `/primaryFilerSeSocialSecurityTax`)).toBe(`2290.00`);
    expect(money(g, `/primaryFilerSeMedicareTax`)).toBe(`536.00`);
    expect(money(g, `/primaryFilerSelfEmploymentTax`)).toBe(`2826.00`);
    expect(money(g, `/selfEmploymentTax`)).toBe(`2826.00`);
    expect(money(g, `/primaryFilerDeductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(money(g, `/deductibleSelfEmploymentTax`)).toBe(`1413.00`);
    expect(money(g, `/agi`)).toBe(`68587.00`);
    expect(money(g, `/standardDeduction`)).toBe(`16100.00`);
    expect(money(g, `/form8995Line2`)).toBe(`0.00`);
    expect(money(g, `/qualifiedBusinessIncomeDeduction`)).toBe(`0.00`);
    expect(get(g, `/form8995Required`).get).toBe(false);
    expect(get(g, `/form8995Line1iQbi`).complete).toBe(false);
    expect(money(g, `/taxableIncome`)).toBe(`52487.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`52475.00`);
    expect(money(g, `/taxOnTaxableIncomeRegularRates`)).toBe(`6257.00`);
    expect(money(g, `/tentativeTaxFromTaxableIncome`)).toBe(`6257.00`);
    expect(money(g, `/totalTax`)).toBe(`9083.00`);
    expect(money(g, `/balanceDue`)).toBe(`3083.00`);
    expect(money(g, `/form8960Line4a`)).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsInconsistent`).get).toBe(false);
  });

  it(`adds box 4a alongside nonnegative box 1 in column (k)`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/columnK`, `/scheduleEPartIILine32`, `/scheduleELine41`];
    // Box 1 $12,000 plus box 4a $20,000, rounded once. 26 U.S.C. 6102(a).
    const g = gp({
      [`/scheduleEK1s/#${partnershipId}/box1`]: createDollarWrapper(`12000`),
    });
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`32000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`32000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`32000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });

  it(`keeps a one-dollar box 4b when modified AGI is under the threshold and box 4c matches`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box4b`,
      `/scheduleEK1s/*/form1065Box4cDoesNotMatch`,
      `/scheduleEK1s/*/columnK`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 15, Box 4b is column (k). 26 U.S.C. 707(c). Box 4c is 4a plus 4b.
    // Wages $50,000 plus column (k) $20,001 is under the $200,000 single threshold. Treas. Reg. 1.1411-4(g)(10).
    const g = gp({
      [`/scheduleEK1s/#${partnershipId}/form1065Box4b`]: createDollarWrapper(`1`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`20001`),
    });
    expect(get(g, `/scheduleEK1s/#${partnershipId}/hasOtherK1Amount`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4bIsNonzero`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(false);
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`20001.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops when box 14 code A is less than box 4a`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleEPartIIGuaranteedPaymentsInconsistent`, `/flowIsKnockedOut`];
    // 26 U.S.C. 1402(a). Guaranteed payments for services are already in box 14 code A.
    const g = gp({
      [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`19999`),
    });
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4aInconsistentWithBox14`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsInconsistent`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stays incomplete when box 14 code A is blank and box 4a is greater than zero`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutScheduleEPartIIGuaranteedPaymentsInconsistent`];
    const facts = guaranteedPaymentsFacts();
    delete facts[`/scheduleEK1s/#${partnershipId}/box14CodeA`];
    const g = setupFactGraph(facts).factGraph;
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4aInconsistentWithBox14`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsInconsistent`).complete).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
  });

  it(`does not put box 4a in column (k) when the partner does not materially participate`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/columnK`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowKnockoutScheduleEPartII`,
    ];
    const g = gp({
      [`/scheduleEK1s/#${partnershipId}/materiallyParticipates`]: createBooleanWrapper(false),
    });
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
  });

  it(`treats a box 4c that is not box 4a plus box 4b as a validation, not a stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box4cDoesNotMatch`,
      `/scheduleEK1s/*/isComplete`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
    ];
    const g = gp({
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`0`),
    });
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isComplete`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(false);
  });

  it(`stops a PA-40 with box 4a and stays false when the unrounded total is zero`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK1GuaranteedPayments`,
      `/flowKnockoutStateReturn`,
      `/flowKnockoutPaUnsupportedIncome`,
      `/scheduleEK1GuaranteedPaymentsForServicesNonzero`,
    ];
    // 72 P.S. §7303. PA Schedule RK-1 is not produced. Same treatment as the capital-gain stop.
    const paid = gp(residence(`pa`));
    expect(get(paid, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(true);
    expect(get(paid, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(paid, `/flowIsKnockedOut`).get).toBe(true);
    const zero = gp({
      ...residence(`pa`),
      [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`0`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`0`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`0`),
    });
    expect(get(zero, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(false);
    expect(get(zero, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    const cents = gp({
      ...residence(`pa`),
      [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`0.40`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`0.40`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`0.40`),
    });
    expect(money(cents, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`0.00`);
    expect(get(cents, `/scheduleEK1GuaranteedPaymentsForServicesNonzero`).get).toBe(true);
    expect(get(cents, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(true);
    const unanswered = guaranteedPaymentsFacts(residence(`pa`));
    delete unanswered[`/scheduleEK1s/#${partnershipId}/form1065Box4a`];
    const open = setupFactGraph(unanswered).factGraph;
    expect(get(open, `/flowKnockoutPaK1GuaranteedPayments`).complete).toBe(false);
  });

  it(`does not stop a Florida return for box 4a`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutPaK1GuaranteedPayments`, `/flowKnockoutScheduleEPartII`];
    const g = gp();
    expect(get(g, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(money(g, `/scheduleEPartIILine28AColumnK`)).toBe(`20000.00`);
  });

  it(`does not use box 4a on an S corporation`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/columnK`, `/scheduleEK1s/*/isSupportedOrdinaryIncome`];
    const g = fg(
      oneK1(`S`, {
        [`/scheduleEK1s/#${sCorpId}/box1`]: createDollarWrapper(`12000`),
        [`/scheduleEK1s/#${sCorpId}/form1065Box4a`]: createDollarWrapper(`5000`),
      })
    );
    expect(money(g, `/scheduleEK1s/#${sCorpId}/columnK`)).toBe(`12000.00`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
  });
});

/**
 * Form 1065 box 4b, guaranteed payments for capital. Partner's Instructions (2025), PDF p. 15: column (k).
 * 26 U.S.C. 707(c). 26 U.S.C. 1402(a)(13): not Schedule SE. Treas. Reg. 1.1411-4(g)(10) reserves net
 * investment income treatment, so a nonnegative amount is allowed only when modified AGI is at or under
 * /netInvestmentIncomeTaxThreshold. Single threshold is $200,000. 26 U.S.C. 1411(b)(3).
 */
const capitalPayment = (box4b: string, wages: number, extra: Record<string, unknown> = {}) =>
  guaranteedPaymentsFacts({
    ...makeW2Data(wages),
    [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(`${wages}`),
    [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(`${wages}`),
    [`/scheduleEK1s/#${partnershipId}/box1`]: createDollarWrapper(`0`),
    [`/scheduleEK1s/#${partnershipId}/box14CodeA`]: createDollarWrapper(`0`),
    [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`0`),
    [`/scheduleEK1s/#${partnershipId}/form1065Box4b`]: createDollarWrapper(box4b),
    [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(box4b),
    ...extra,
  });
const capitalGraph = (box4b: string, wages: number, extra: Record<string, unknown> = {}) =>
  setupFactGraph(capitalPayment(box4b, wages, extra)).factGraph;
const sePaths = [
  `/scheduleEK1PrimaryFilerBox14CodeA`,
  `/primaryFilerSeNetProfit`,
  `/primaryFilerSeReportedLine4a`,
  `/primaryFilerSeNetEarnings`,
  `/primaryFilerSeSocialSecurityTax`,
  `/primaryFilerSeMedicareTax`,
  `/primaryFilerSelfEmploymentTax`,
  `/selfEmploymentTax`,
  `/primaryFilerDeductibleSelfEmploymentTax`,
  `/deductibleSelfEmploymentTax`,
];

describe(`Schedule K-1 (Form 1065) box 4b guaranteed payments for capital`, () => {
  it(`puts nonnegative box 4b on Schedule E line 28 column (k) below the NIIT threshold`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box4b`,
      `/scheduleEK1s/*/columnK`,
      `/scheduleEPartIILine28AColumnK`,
      `/scheduleEPartIILine32`,
      `/scheduleELine41`,
      `/schedule1Line5`,
      `/form8960Line13`,
      `/netInvestmentIncomeTaxThreshold`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Wages $50,000 and box 4b $5,000. Modified AGI $55,000 is under $200,000. Not Schedule SE. Not Form 8960
    // line 4a. 26 U.S.C. 6102(a) rounds the column once.
    const g = capitalGraph(`5000`, 50000);
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`5000.00`);
    expect(money(g, `/scheduleEPartIILine28AColumnK`)).toBe(`5000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`5000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`5000.00`);
    expect(money(g, `/schedule1Line5`)).toBe(`5000.00`);
    expect(money(g, `/form8960Line13`)).toBe(`55000.00`);
    expect(money(g, `/netInvestmentIncomeTaxThreshold`)).toBe(`200000.00`);
    expect(money(g, `/agi`)).toBe(`55000.00`);
    expect(money(g, `/form8960Line4a`)).toBe(`0.00`);
    expect(money(g, `/selfEmploymentTax`)).toBe(`0.00`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`allows box 4b when modified AGI equals the NIIT threshold`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8960Line13`,
      `/netInvestmentIncomeTaxThreshold`,
      `/scheduleEK1s/*/columnK`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
      `/flowIsKnockedOut`,
    ];
    // Wages $150,000 plus box 4b $50,000. 26 U.S.C. 1411(a)(1) taxes only the excess over the threshold.
    const g = capitalGraph(`50000`, 150000);
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`50000.00`);
    expect(money(g, `/form8960Line13`)).toBe(`200000.00`);
    expect(money(g, `/netInvestmentIncomeTaxThreshold`)).toBe(`200000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`50000.00`);
    expect(money(g, `/selfEmploymentTax`)).toBe(`0.00`);
    expect(money(g, `/form8960Line4a`)).toBe(`0.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops when modified AGI is over the NIIT threshold`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8960Line13`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
      `/scheduleEK1s/*/columnK`,
    ];
    // One dollar over $200,000. Treas. Reg. 1.1411-4(g)(10) is reserved, so the return stops. Column (k)
    // still includes the amount. It is not Schedule SE and not Form 8960 line 4a.
    const g = capitalGraph(`50001`, 150000);
    expect(money(g, `/form8960Line13`)).toBe(`200001.00`);
    expect(money(g, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`50001.00`);
    expect(money(g, `/selfEmploymentTax`)).toBe(`0.00`);
    expect(money(g, `/form8960Line4a`)).toBe(`0.00`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4bIsPositive`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops on a negative box 4b even when modified AGI is under the threshold`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1065Box4bIsNegative`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
      `/flowIsKnockedOut`,
    ];
    const g = capitalGraph(`-100`, 50000);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box4bIsNegative`).get).toBe(true);
    expect(money(g, `/form8960Line13`)).toBe(`49900.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`does not change Schedule SE when box 4b is added to box 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/primaryFilerSeNetProfit`,
      `/selfEmploymentTax`,
      `/deductibleSelfEmploymentTax`,
      `/scheduleEK1s/*/columnK`,
    ];
    // Box 14 code A stays $20,000. 26 U.S.C. 1402(a)(13). Box 4b $5,000 is column (k) only.
    const without = gp();
    const withCapital = gp({
      [`/scheduleEK1s/#${partnershipId}/form1065Box4b`]: createDollarWrapper(`5000`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`25000`),
    });
    for (const path of sePaths) {
      expect(money(withCapital, path)).toBe(money(without, path));
    }
    expect(money(without, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`20000.00`);
    expect(money(withCapital, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`25000.00`);
    expect(get(withCapital, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(false);
    expect(get(withCapital, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
  });

  it(`treats box 4c as the sum of box 4a and box 4b`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/form1065Box4cDoesNotMatch`, `/scheduleEK1s/*/isComplete`];
    const match = capitalGraph(`2500`, 40000, {
      [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`1500`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`4000`),
    });
    expect(get(match, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(false);
    expect(get(match, `/scheduleEK1s/#${partnershipId}/isComplete`).get).toBe(true);
    const mismatch = capitalGraph(`2500`, 40000, {
      [`/scheduleEK1s/#${partnershipId}/form1065Box4a`]: createDollarWrapper(`1500`),
      [`/scheduleEK1s/#${partnershipId}/form1065Box4c`]: createDollarWrapper(`2500`),
    });
    expect(get(mismatch, `/scheduleEK1s/#${partnershipId}/form1065Box4cDoesNotMatch`).get).toBe(true);
    expect(get(mismatch, `/scheduleEK1s/#${partnershipId}/isComplete`).get).toBe(false);
    expect(get(mismatch, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
  });

  it(`stops a full-year PA-40 when box 4b is not zero and stays false in Florida`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutPaK1GuaranteedPayments`,
      `/scheduleEK1GuaranteedPaymentsForCapitalNonzero`,
      `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`,
    ];
    // 72 P.S. §7303. PA Schedule RK-1 is not produced. Federal column (k) is not a PA-40 line.
    const paid = capitalGraph(`1000`, 50000, residence(`pa`));
    expect(get(paid, `/scheduleEK1GuaranteedPaymentsForCapitalNonzero`).get).toBe(true);
    expect(get(paid, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(true);
    expect(get(paid, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(paid, `/flowKnockoutScheduleEPartIIGuaranteedPaymentsForCapital`).get).toBe(false);
    const cents = capitalGraph(`0.40`, 50000, residence(`pa`));
    expect(money(cents, `/scheduleEK1s/#${partnershipId}/columnK`)).toBe(`0.00`);
    expect(get(cents, `/scheduleEK1GuaranteedPaymentsForCapitalNonzero`).get).toBe(true);
    expect(get(cents, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(true);
    const zero = capitalGraph(`0`, 50000, residence(`pa`));
    expect(get(zero, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(false);
    expect(get(zero, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    const florida = capitalGraph(`1000`, 50000);
    expect(get(florida, `/flowKnockoutPaK1GuaranteedPayments`).get).toBe(false);
    expect(get(florida, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(money(florida, `/scheduleEPartIILine28AColumnK`)).toBe(`1000.00`);
    const unanswered = capitalPayment(`1000`, 50000, residence(`pa`));
    delete unanswered[`/scheduleEK1s/#${partnershipId}/form1065Box4b`];
    const open = setupFactGraph(unanswered).factGraph;
    expect(get(open, `/flowKnockoutPaK1GuaranteedPayments`).complete).toBe(false);
  });
});

/**
 * Form 1120-S box 17 code V on Form 8995 line 1. 26 U.S.C. 199A(a), (b)(2), (c)(1). The 2025 instructions
 * (Who Can Take the Deduction) still print the 2025 threshold. This return uses /qbiThresholdAmount.
 */
const box17vStatement = (qbi = `40000`, extra: Record<string, unknown> = {}) => ({
  [`/scheduleEK1s/#${sCorpId}/hasQbiStatement`]: createBooleanWrapper(true),
  [`/scheduleEK1s/#${sCorpId}/employerIdentificationNumber`]: createEinWrapper(`12`, `3456789`),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQbi`]: createDollarWrapper(qbi),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VMoreThanOneTrade`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VAggregationElection`]: createBooleanWrapper(false),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedReitDividends`]: createDollarWrapper(`0`),
  [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedPtpIncome`]: createDollarWrapper(`0`),
  ...extra,
});
const box17vFacts = (
  wages: number,
  statement: Record<string, unknown> | null = box17vStatement(),
  extra: Record<string, unknown> = {}
) => {
  const minimal = Object.fromEntries(
    Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
  );
  return {
    ...minimal,
    ...baseFilerData,
    ...singleFilerData,
    [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
    '/flowHasSeenDeductions': createBooleanWrapper(true),
    ...makeW2Data(wages),
    [`/formW2s/#${w2Id}/writableFederalWithholding`]: createDollarWrapper(`12000`),
    [`/formW2s/#${w2Id}/writableOasdiWages`]: createDollarWrapper(`${wages}`),
    [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(`${wages}`),
    '/interestReports': createCollectionWrapper([]),
    '/hadSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
    '/hadChurchEmployeeIncome': createBooleanWrapper(false),
    '/usesSeOptionalMethod': createBooleanWrapper(false),
    '/hasMinisterOrSeExemption': createBooleanWrapper(false),
    '/hasNotarySeExclusion': createBooleanWrapper(false),
    '/hadForm8919Wages': createBooleanWrapper(false),
    '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
    '/qbiIsCooperativePatron': createBooleanWrapper(false),
    ...residence(`fl`),
    ...oneK1(`S`, {
      [`/scheduleEK1s/#${sCorpId}/box1`]: createDollarWrapper(`40000`),
      ...(statement ?? {}),
    }),
    ...extra,
  };
};
const box17vGraph = (
  wages = 60000,
  statement: Record<string, unknown> | null = box17vStatement(),
  extra: Record<string, unknown> = {}
) => setupFactGraph(box17vFacts(wages, statement, extra)).factGraph;

describe(`Schedule K-1 (Form 1120-S) box 17 code V on Form 8995`, () => {
  it(`puts a matching code V statement on Form 8995 line 1 under the threshold`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1120SBox17VQbi`,
      `/scheduleEK1s/*/form1120SBox17VSupported`,
      `/scheduleEK1s/*/box17VQbiForForm8995`,
      `/scheduleEK1Box17VQbiTotal`,
      `/scheduleEHasSupportedBox17VQbi`,
      `/form8995Line1iName`,
      `/form8995Line1iTin`,
      `/form8995Line1iQbi`,
      `/form8995Line2`,
      `/form8995Line5`,
      `/form8995Line11`,
      `/form8995Line12`,
      `/form8995Line13`,
      `/form8995Line14`,
      `/form8995Line15`,
      `/form8995Line16`,
      `/form8995Line17`,
      `/qualifiedBusinessIncomeDeduction`,
      `/scheduleEPartIILine28AColumnK`,
      `/scheduleEPartIILine32`,
      `/scheduleELine41`,
      `/agi`,
      `/standardDeduction`,
      `/taxableIncome`,
      `/roundedTaxableIncome`,
      `/taxOnTaxableIncomeRegularRates`,
      `/totalTax`,
      `/overpayment`,
      `/primaryFilerSeTaxApplies`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIIQbiCode`,
      `/flowKnockoutQbiAboveThreshold`,
      `/flowKnockoutForm8995WithoutTy2026Template`,
    ];
    // Single. W-2 $60,000, box 2 $12,000. One S corporation, material participation, box 1 $40,000, code V
    // QBI $40,000. Rev. Proc. 2025-32 §4.14 standard deduction $16,100. Tax table midpoint $75,925:
    // 5,800 + 22% x 25,525 = $11,416. The 2026 draft line 16 minimum is $400; line 17 stays $8,000.
    const g = box17vGraph();
    const k1Path = `/scheduleEK1s/#${sCorpId}`;
    expect(get(g, `${k1Path}/form1120SBox17VSupported`).get).toBe(true);
    expect(get(g, `${k1Path}/qbiStatementStops`).get).toBe(false);
    expect(get(g, `${k1Path}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(money(g, `${k1Path}/columnK`)).toBe(`40000.00`);
    expect(money(g, `/scheduleEPartIILine28AColumnK`)).toBe(`40000.00`);
    expect(money(g, `/scheduleEPartIILine29aColumnK`)).toBe(`40000.00`);
    expect(money(g, `/scheduleEPartIILine32`)).toBe(`40000.00`);
    expect(money(g, `/scheduleELine41`)).toBe(`40000.00`);
    expect(get(g, `/primaryFilerSeTaxApplies`).get).toBe(false);
    expect(money(g, `/selfEmploymentTax`)).toBe(`0.00`);
    expect(money(g, `/agi`)).toBe(`100000.00`);
    expect(money(g, `/standardDeduction`)).toBe(`16100.00`);
    expect(money(g, `/form8995Line11`)).toBe(`83900.00`);
    expect(get(g, `/form8995Line1iName`).get.toString()).toBe(`Northwind Inc`);
    expect(get(g, `/form8995Line1iTin`).get.toString()).toBe(`12-3456789`);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`40000.00`);
    expect(get(g, `/form8995Line1iiQbi`).complete).toBe(false);
    expect(money(g, `/form8995Line2`)).toBe(`40000.00`);
    expect(money(g, `/form8995Line5`)).toBe(`8000.00`);
    expect(money(g, `/form8995Line12`)).toBe(`0.00`);
    expect(money(g, `/form8995Line13`)).toBe(`83900.00`);
    expect(money(g, `/form8995Line14`)).toBe(`16780.00`);
    expect(money(g, `/form8995Line15`)).toBe(`8000.00`);
    expect(money(g, `/form8995Line16`)).toBe(`400.00`);
    expect(money(g, `/form8995Line17`)).toBe(`8000.00`);
    expect(money(g, `/qualifiedBusinessIncomeDeduction`)).toBe(`8000.00`);
    expect(money(g, `/taxableIncome`)).toBe(`75900.00`);
    expect(money(g, `/roundedTaxableIncome`)).toBe(`75925.00`);
    expect(money(g, `/taxOnTaxableIncomeRegularRates`)).toBe(`11416.00`);
    expect(money(g, `/totalTax`)).toBe(`11416.00`);
    expect(money(g, `/overpayment`)).toBe(`584.00`);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(false);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/flowKnockoutQbiPriorYearCarryforward`).get).toBe(false);
    expect(get(g, `/flowKnockoutQbiCooperativePatron`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`does not take the deduction when box 17 code V is absent`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/form8995Line15`,
      `/form8995Required`,
      `/qualifiedBusinessIncomeDeduction`,
      `/taxableIncome`,
      `/flowKnockoutScheduleEPartIIQbiCode`,
    ];
    const g = box17vGraph(60000, null);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/qbiStatementStops`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(false);
    expect(get(g, `/form8995Required`).get).toBe(false);
    expect(money(g, `/form8995Line15`)).toBe(`0.00`);
    expect(money(g, `/qualifiedBusinessIncomeDeduction`)).toBe(`0.00`);
    expect(money(g, `/taxableIncome`)).toBe(`83900.00`);
    expect(money(g, `/overpayment`)).not.toBe(`584.00`);
  });

  it(`stops when statement QBI does not equal box 1`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/qbiStatementStops`,
      `/flowKnockoutScheduleEPartIIQbiCode`,
      `/flowIsKnockedOut`,
    ];
    const g = box17vGraph(60000, box17vStatement(`39000`));
    expect(get(g, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/qbiStatementStops`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/isComplete`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops when taxable income before the deduction is above the Form 8995 threshold`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutQbiAboveThreshold`, `/form8995Line11`, `/qbiThresholdAmount`];
    // W-2 $180,000 plus box 1 $40,000, standard deduction $16,100. Line 11 is $203,900, above $201,750.
    const g = box17vGraph(180000);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(false);
    expect(money(g, `/form8995Line11`)).toBe(`203900.00`);
    expect(money(g, `/qbiThresholdAmount`)).toBe(`201750.00`);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`still stops Form 1065 box 20 code Z when statement QBI does not equal box 1`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleEK1s/*/qbiStatementStops`, `/flowKnockoutScheduleEPartIIQbiCode`];
    // Box 1 is $0. A complete statement with QBI $1 is not the supported path, so the stop stays true.
    const g = fg(
      oneK1(`P`, {
        [`/scheduleEK1s/#${partnershipId}/hasQbiStatement`]: createBooleanWrapper(true),
        [`/scheduleEK1s/#${partnershipId}/employerIdentificationNumber`]: createEinWrapper(`12`, `3456789`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQbi`]: createDollarWrapper(`1`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZMoreThanOneTrade`]: createBooleanWrapper(false),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZAggregationElection`]: createBooleanWrapper(false),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedReitDividends`]: createDollarWrapper(`0`),
        [`/scheduleEK1s/#${partnershipId}/form1065Box20ZQualifiedPtpIncome`]: createDollarWrapper(`0`),
      })
    );
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1120SBox17VSupported`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/form1065Box20ZSupported`).get).toBe(false);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/qbiStatementStops`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isComplete`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`supported code V with statement REIT $1,000 is Form 8995 line 6 and leaves line 1 unchanged`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1120SBox17VSupported`,
      `/scheduleEK1s/*/box17VQualifiedReitForForm8995`,
      `/form8995Line1iQbi`,
      `/form8995Line6`,
    ];
    const g = box17vGraph(
      60000,
      box17vStatement(`40000`, {
        [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedReitDividends`]: createDollarWrapper(`1000`),
        [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedPtpIncome`]: createDollarWrapper(`0`),
      })
    );
    expect(get(g, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/qbiStatementStops`).get).toBe(false);
    expect(money(g, `/form8995Line1iQbi`)).toBe(`40000.00`);
    expect(money(g, `/form8995Line6`)).toBe(`1000.00`);
  });

  it(`stops a statement with PTP income, an aggregation, more than one trade, or a prior-year loss`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/form1120SBox17VQualifiedReitDividends`,
      `/scheduleEK1s/*/form1120SBox17VQualifiedPtpIncome`,
      `/scheduleEK1s/*/form1120SBox17VAggregationElection`,
      `/scheduleEK1s/*/form1120SBox17VMoreThanOneTrade`,
      `/flowKnockoutQbiPriorYearCarryforward`,
      `/flowKnockoutPaUnsupportedIncome`,
    ];
    const stops = [
      box17vStatement(`40000`, {
        [`/scheduleEK1s/#${sCorpId}/form1120SBox17VQualifiedPtpIncome`]: createDollarWrapper(`1`),
      }),
      box17vStatement(`40000`, {
        [`/scheduleEK1s/#${sCorpId}/form1120SBox17VAggregationElection`]: createBooleanWrapper(true),
      }),
      box17vStatement(`40000`, {
        [`/scheduleEK1s/#${sCorpId}/form1120SBox17VMoreThanOneTrade`]: createBooleanWrapper(true),
      }),
      box17vStatement(`-1`),
    ];
    for (const statement of stops) {
      const g = box17vGraph(60000, statement);
      expect(get(g, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(false);
      expect(get(g, `/scheduleEK1s/#${sCorpId}/qbiStatementStops`).get).toBe(true);
      expect(get(g, `/flowKnockoutScheduleEPartIIQbiCode`).get).toBe(true);
    }
    const carry = box17vGraph(60000, box17vStatement(), {
      '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(true),
    });
    expect(get(carry, `/scheduleEK1s/#${sCorpId}/form1120SBox17VSupported`).get).toBe(true);
    expect(get(carry, `/flowKnockoutQbiPriorYearCarryforward`).get).toBe(true);
    const pa = box17vGraph(60000, box17vStatement(), residence(`pa`));
    expect(get(pa, `/flowKnockoutPaUnsupportedIncome`).get).toBe(true);
    expect(get(pa, `/flowIsKnockedOut`).get).toBe(true);
  });
});

/**
 * Nonnegative passive K-1 box 1 is Schedule E line 28 column (h) and Form 8960 line 4a.
 * Partner's Instructions for Schedule K-1 (Form 1065) (2025), https://www.irs.gov/pub/irs-pdf/i1065sk1.pdf,
 * PDF p. 14, box 1 item 2a. Shareholder's Instructions for Schedule K-1 (Form 1120-S) (2025),
 * https://www.irs.gov/pub/irs-pdf/i1120ssk.pdf, PDF p. 6, box 1 item 2a. Instructions for Schedule E (2026),
 * https://www.irs.gov/pub/irs-pdf/i1040se.pdf, PDF p. 12, line 28, and PDF pp. 10-11. Instructions for Form
 * 8582 (2026), https://www.irs.gov/pub/irs-pdf/i8582.pdf, PDF p. 1, Who Must File. 26 U.S.C. 1411(c)(2)(A).
 */
describe(`Schedule E Part II nonnegative passive box 1 (#85)`, () => {
  const passiveWages = (type: `P` | `S`, box1: string, extra: Record<string, unknown> = {}) => {
    const id = type === `P` ? partnershipId : sCorpId;
    const minimal = Object.fromEntries(
      Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
    );
    return setupFactGraph({
      ...minimal,
      ...baseFilerData,
      ...singleFilerData,
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
      '/flowHasSeenDeductions': createBooleanWrapper(true),
      ...makeW2Data(210000),
      [`/formW2s/#${w2Id}/writableMedicareWages`]: createDollarWrapper(`210000`),
      [`/formW2s/#${w2Id}/writableMedicareWithholding`]: createDollarWrapper(`3135`),
      '/interestReports': createCollectionWrapper([]),
      ...partIIGate,
      '/scheduleEK1s': createCollectionWrapper([id]),
      ...k1(id, box1, type, {
        [`/scheduleEK1s/#${id}/materiallyParticipates`]: createBooleanWrapper(false),
      }),
      ...residence(`fl`),
      ...extra,
    }).factGraph;
  };

  it(`a single Florida filer with passive box 1 of $40,000 owes the pinned tax`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/columnH`,
      `/scheduleEPartIILine28AColumnH`,
      `/scheduleEPartIILine29aColumnH`,
      `/scheduleEPartIILine30`,
      `/scheduleEPartIILine32`,
      `/scheduleELine41`,
      `/schedule1Line5`,
      `/agi`,
      `/taxableIncome`,
      `/tentativeTaxFromTaxableIncome`,
      `/form8960Line4a`,
      `/form8960Line17`,
      `/form8959Line7`,
      `/form8959Line24`,
      `/amt`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowIsKnockedOut`,
    ];
    // W-2 $210,000 plus column (h) $40,000 is AGI $250,000. Taxable income is $250,000 − $16,100 = $233,900.
    // Rev. Proc. 2025-32 §1(j)(2)(C): $41,024 + 32% × ($233,900 − $201,775) = $51,304. 26 U.S.C. 1411(a)(1)
    // and 1411(b): min($40,000, $250,000 − $200,000) × 3.8% = $1,520. 26 U.S.C. 3101(b)(2): 0.9% ×
    // ($210,000 − $200,000) = $90, and box 6 of $3,135 withholds that $90. No QBI statement, so no section
    // 199A deduction. Box 14 code A is $0, so there is no self-employment tax.
    const g = passiveWages(`P`, `40000`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/columnH`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/columnK`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine28AColumnH`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/scheduleEPartIILine29aColumnH`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/scheduleEPartIILine29aColumnK`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine30`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/scheduleEPartIILine31`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/scheduleELine41`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/agi`).get.toString()).toBe(`250000.00`);
    expect(get(g, `/standardDeduction`).get.toString()).toBe(`16100.00`);
    expect(get(g, `/taxableIncome`).get.toString()).toBe(`233900.00`);
    expect(get(g, `/tentativeTaxFromTaxableIncome`).get.toString()).toBe(`51304.00`);
    expect(get(g, `/qualifiedBusinessIncomeDeduction`).get.toString()).toBe(`0.00`);
    expect(get(g, `/primaryFilerSeNetProfit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/form8960Line12`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/form8960Line13`).get.toString()).toBe(`250000.00`);
    expect(get(g, `/form8960Line16`).get.toString()).toBe(`40000.00`);
    expect(get(g, `/form8960Line17`).get.toString()).toBe(`1520.00`);
    expect(get(g, `/form8959Line1`).get.toString()).toBe(`210000.00`);
    expect(get(g, `/form8959Line7`).get.toString()).toBe(`90.00`);
    expect(get(g, `/form8959Line24`).get.toString()).toBe(`90.00`);
    expect(get(g, `/amt`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`an S corporation passive box 1 of $4,000 is column (h) and Form 8960 line 4a`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/scheduleEK1s/*/columnH`,
      `/scheduleEPartIILine32`,
      `/form8960Line4a`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowIsKnockedOut`,
    ];
    // Shareholder's Instructions for Schedule K-1 (Form 1120-S) (2025), PDF p. 6, box 1 item 2a.
    const g = passiveWages(`S`, `4000`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/columnH`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/scheduleEK1s/#${sCorpId}/columnK`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleEPartIILine32`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/form8960Line4a`).get.toString()).toBe(`4000.00`);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops a passive box 1 loss`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIILoss`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowKnockoutScheduleEPartII`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 14, box 1 item 2b: a loss follows Form 8582. Instructions for
    // Form 8582 (2026), PDF p. 1, Who Must File. Form 8582 is not computed.
    const g = passiveWages(`P`, `-1000`);
    expect(get(g, `/flowKnockoutScheduleEPartIILoss`).get).toBe(true);
    expect(get(g, `/scheduleEK1s/#${partnershipId}/passiveBox1NotSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops a prior-year unallowed loss even when passive box 1 is income`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIILine27`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowIsKnockedOut`,
    ];
    // Instructions for Schedule E (2026), PDF p. 12, line 27: a prior-year unallowed passive loss is not
    // netted against current-year income. Instructions for Form 8582 (2026), PDF p. 1.
    const g = passiveWages(`P`, `40000`, { '/scheduleEPartIILine27': createBooleanWrapper(true) });
    expect(get(g, `/scheduleEK1s/#${partnershipId}/isSupportedOrdinaryIncome`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIILine27`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops a publicly traded partnership even when box 1 is passive income`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleEPartIIForeignOrPtp`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowIsKnockedOut`,
    ];
    // Partner's Instructions (2025), PDF p. 14, box 1 item 2a: a PTP follows the PTP rules, not column (h).
    const g = passiveWages(`P`, `40000`, {
      [`/scheduleEK1s/#${partnershipId}/isPubliclyTradedPartnership`]: createBooleanWrapper(true),
    });
    expect(get(g, `/scheduleEK1s/#${partnershipId}/passiveBox1NotSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIForeignOrPtp`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops a Part I loss even when passive box 1 is income`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutScheduleELoss`,
      `/flowKnockoutScheduleEPartIINotMaterialParticipation`,
      `/flowIsKnockedOut`,
    ];
    // Instructions for Form 8582 (2026), PDF p. 1. A Part I loss is not netted against column (h).
    const g = passiveWages(`P`, `40000`, {
      ...supported,
      '/hadScheduleEIncome': createBooleanWrapper(true),
      '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
      '/scheduleEAnyPropertyLoss': createBooleanWrapper(true),
    });
    expect(get(g, `/flowKnockoutScheduleEPartIINotMaterialParticipation`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleELoss`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
});
