// #86: 1099-INT box 6 uses the same 26 U.S.C. 904(j) election as 1099-DIV box 7. The $300 ($600 if married
// filing jointly) limit applies to the combined total, rounded once on Schedule 3 line 1. Form 1040 instr. (2026)
// draft https://www.irs.gov/pub/irs-dft/i1040gi--dft.pdf (SHA-256
// d25f70df6575fd1347d9b220a2a8e70d7c49bf20b8428179456d9ecce5219f3f) PDF p. 119, Schedule 3 Line 1. Form 1099-INT
// (Rev. January 2024) https://www.irs.gov/pub/irs-dft/f1099int--dft.pdf (SHA-256
// bfea6f3606a39e06d04b64619d2e8464ff34f0b18e1892df9511a963ff7f46e3) PDF p. 5, Box 6. 26 U.S.C. 904(j)(2)(B)
// https://www.law.cornell.edu/uscode/text/26/904. Tax Table midpoints: Rev. Proc. 2025-32 §4.01. Standard deduction
// $16,100 / $32,200, Rev. Proc. 2025-32 §4.14. Qualified dividends are taxed at 0% up to $49,450 (single).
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
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeW2Data,
  mfjFilerData,
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
type Item = { complete: boolean; get: unknown };
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const bool = (fg: Fg, p: string) => get(fg, p).get as boolean;

// IsComplete over /x/*/y is a list. Graph.get throws; Graph.getVect returns one result per item.
const vectItem = (fg: Fg, p: string, i = 0): Item => {
  const vect = (fg.sfgGraph as unknown as { getVect: (path: string) => { apply__I__O: (n: number) => Item } }).getVect(
    p
  );
  return vect.apply__I__O(i);
};

const d1 = `86b00000-0000-4000-8000-0000000000d1`;
const i1 = `86b00000-0000-4000-8000-0000000000a1`;
const w2Id = `86b00000-0000-4000-8000-0000000000b1`;
const INT_KO = `/flowKnockoutHasForeignTaxPaid`;
const DIV_KO = `/flowKnockoutDividendForeignTaxPaid`;

const noW2 = Object.fromEntries(
  Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
);
const state = (s: string) => ({ '/filerResidenceAndIncomeState': createEnumWrapper(s, `/scopedStateOptions`) });
const wages = (amount: number) => ({
  ...makeW2Data(amount, w2Id),
  [`/formW2s/#${w2Id}/writableState`]: createEnumWrapper(`sameState`, `/incomeFormStateOptions`),
  [`/formW2s/#${w2Id}/writableStateWages`]: createDollarWrapper(`${amount}`),
  [`/formW2s/#${w2Id}/writableStateWithholding`]: createDollarWrapper(`0`),
});

type Div = { box1a: number; box1b?: number; box2a?: number; box7?: number | string; election?: boolean };
const money = (n: number | string) => (typeof n === `number` ? n.toFixed(2) : n);
const divs = (f: Div) => ({
  '/dividendReports': createCollectionWrapper([d1]),
  '/dividendReportsIsDone': createBooleanWrapper(true),
  [`/dividendReports/#${d1}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/dividendReports/#${d1}/payer`]: createStringWrapper(`Index Fund Co`),
  [`/dividendReports/#${d1}/ordinaryDividends`]: createDollarWrapper(money(f.box1a)),
  ...(f.box1b === undefined
    ? {}
    : {
        [`/dividendReports/#${d1}/writableQualifiedDividends`]: createDollarWrapper(money(f.box1b)),
        [`/dividendReports/#${d1}/qualifiedDividendsHoldingPeriodNotMet`]: createBooleanWrapper(false),
      }),
  ...(f.box2a === undefined
    ? {}
    : { [`/dividendReports/#${d1}/writableCapitalGainDistributions`]: createDollarWrapper(money(f.box2a)) }),
  ...(f.box7 === undefined
    ? {}
    : {
        [`/dividendReports/#${d1}/writableForeignTaxPaid`]: createDollarWrapper(money(f.box7)),
        ...(f.election === undefined
          ? {}
          : { [`/dividendReports/#${d1}/foreignTaxElectionRequirementsMet`]: createBooleanWrapper(f.election) }),
      }),
  [`/dividendReports/#${d1}/hasUnsupportedBoxes`]: createBooleanWrapper(false),
  [`/dividendReports/#${d1}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/dividendReports/#${d1}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
});

type IntForm = { box1?: number; box6?: string; election?: boolean; imported?: boolean };
const interest = (f: IntForm) => ({
  '/interestReports': createCollectionWrapper([i1]),
  [`/interestReports/#${i1}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${i1}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${i1}/payer`]: createStringWrapper(`Foreign Bank`),
  [`/interestReports/#${i1}/writable1099Amount`]: createDollarWrapper(`${f.box1 ?? 0}`),
  [`/interestReports/#${i1}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${i1}/writableTaxWithheld`]: createDollarWrapper(`0`),
  [`/interestReports/#${i1}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/paidAccruedInterest`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/savingsBondInterestPreviouslyReported`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  ...(f.box6 === undefined
    ? {}
    : { [`/interestReports/#${i1}/writableForeignTaxPaid`]: createDollarWrapper(f.box6) }),
  ...(f.election === undefined
    ? {}
    : { [`/interestReports/#${i1}/foreignTaxElectionRequirementsMet`]: createBooleanWrapper(f.election) }),
  ...(f.imported
    ? {
        [`/interestReports/#${i1}/isImported`]: createBooleanWrapper(true),
        [`/interestReports/#${i1}/importedBox6`]: createDollarWrapper(f.box6 ?? `0`),
      }
    : {}),
});

const build = (extra: Record<string, unknown>, status: Record<string, unknown> = singleFilerData) =>
  setupFactGraph({
    ...noW2,
    ...baseFilerData,
    ...status,
    [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
    '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
    '/soldCapitalAssets': createBooleanWrapper(false),
    '/paHasUnreimbursedEmployeeExpenses': createBooleanWrapper(false),
    '/paHasUnsupportedItems': createBooleanWrapper(false),
    '/paHasEstimatedInstallmentPayments': createBooleanWrapper(false),
    '/paHasExemptObligationDividends': createBooleanWrapper(false),
    '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
    '/paHasSpNontaxableIncome': createBooleanWrapper(false),
    ...state(`fl`),
    ...extra,
  }).factGraph;

const fl = (extra: Record<string, unknown>, status: Record<string, unknown> = singleFilerData) =>
  build({ ...wages(60000), ...extra }, status);

describe(`1099-INT box 6 foreign tax credit (#86)`, () => {
  it(`combines box 6 $100 and box 7 $150 under the $300 limit`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/totalInterestForeignTaxPaid`,
      `/totalElectionForeignTaxPaid`,
      `/dividendForeignTaxCredit`,
      `/sched3Line1`,
      `/taxLessNonRefundableCredits`,
      `/qdcgLine5`,
      `/qdcgLine22`,
      `/qdcgLine24`,
      `/tentativeTaxFromTaxableIncome`,
      INT_KO,
      DIV_KO,
      `/requiresScheduleB`,
    ];
    const g = fl({
      ...interest({ box1: 1000, box6: `100`, election: true }),
      ...divs({ box1a: 2000, box1b: 2000, box7: 150, election: true }),
    });
    expect(val(g, `/totalIncome`)).toBe(`63000.00`);
    expect(val(g, `/taxableIncome`)).toBe(`46900.00`);
    expect(val(g, `/qdcgLine5`)).toBe(`44900.00`);
    expect(val(g, `/qdcgLine22`)).toBe(`5143.00`);
    expect(val(g, `/qdcgLine24`)).toBe(`5383.00`);
    expect(val(g, `/tentativeTaxFromTaxableIncome`)).toBe(`5143.00`);
    expect(val(g, `/totalInterestForeignTaxPaid`)).toBe(`100.00`);
    expect(val(g, `/totalElectionForeignTaxPaid`)).toBe(`250.00`);
    expect(val(g, `/sched3Line1`)).toBe(`250.00`);
    expect(val(g, `/taxLessNonRefundableCredits`)).toBe(`4893.00`);
    expect(bool(g, `/requiresScheduleB`)).toBe(true);
    expect(bool(g, `/scheduleBPartIIIAnswered`)).toBe(true);
    expect(bool(g, INT_KO)).toBe(false);
    expect(bool(g, DIV_KO)).toBe(false);
    expect(bool(g, `/flowIsKnockedOut`)).toBe(false);
  });

  it(`stops both foreign-tax knockouts when the combined total is $350`, () => {
    const g = fl({
      ...interest({ box1: 1000, box6: `200`, election: true }),
      ...divs({ box1a: 2000, box1b: 2000, box7: 150, election: true }),
    });
    expect(val(g, `/totalElectionForeignTaxPaid`)).toBe(`350.00`);
    expect(bool(g, INT_KO)).toBe(true);
    expect(bool(g, DIV_KO)).toBe(true);
    expect(bool(g, `/flowIsKnockedOut`)).toBe(true);
  });

  it(`allows a joint return at the $600 limit and stops one dollar over`, ({ task }) => {
    task.meta.testedFactPaths = [`/dividendForeignTaxElectionLimit`, `/sched3Line1`, `/taxLessNonRefundableCredits`];
    const atLimit = fl(
      {
        ...wages(100000),
        ...interest({ box1: 5000, box6: `350`, election: true }),
        ...divs({ box1a: 4000, box1b: 4000, box7: 250, election: true }),
      },
      mfjFilerData
    );
    expect(val(atLimit, `/taxableIncome`)).toBe(`76800.00`);
    expect(val(atLimit, `/qdcgLine5`)).toBe(`72800.00`);
    expect(val(atLimit, `/qdcgLine22`)).toBe(`8243.00`);
    expect(val(atLimit, `/qdcgLine24`)).toBe(`8723.00`);
    expect(val(atLimit, `/tentativeTaxFromTaxableIncome`)).toBe(`8243.00`);
    expect(val(atLimit, `/dividendForeignTaxElectionLimit`)).toBe(`600.00`);
    expect(val(atLimit, `/totalElectionForeignTaxPaid`)).toBe(`600.00`);
    expect(val(atLimit, `/sched3Line1`)).toBe(`600.00`);
    expect(val(atLimit, `/taxLessNonRefundableCredits`)).toBe(`7643.00`);
    expect(bool(atLimit, INT_KO)).toBe(false);
    expect(bool(atLimit, DIV_KO)).toBe(false);

    const over = fl(
      {
        ...wages(100000),
        ...interest({ box1: 5000, box6: `351`, election: true }),
        ...divs({ box1a: 4000, box1b: 4000, box7: 250, election: true }),
      },
      mfjFilerData
    );
    expect(val(over, `/totalElectionForeignTaxPaid`)).toBe(`601.00`);
    expect(bool(over, INT_KO)).toBe(true);
    expect(bool(over, DIV_KO)).toBe(true);
  });

  it(`claims box 6 alone when there is no 1099-DIV`, () => {
    const g = fl(interest({ box1: 1000, box6: `40`, election: true }));
    expect(val(g, `/totalElectionForeignTaxPaid`)).toBe(`40.00`);
    expect(val(g, `/sched3Line1`)).toBe(`40.00`);
    expect(bool(g, INT_KO)).toBe(false);
    expect(bool(g, DIV_KO)).toBe(false);
  });

  it(`rounds the combined total once and compares the limit before rounding`, () => {
    const rounded = fl({
      ...interest({ box1: 1000, box6: `100.40`, election: true }),
      ...divs({ box1a: 2000, box1b: 2000, box7: `150.30`, election: true }),
    });
    expect(val(rounded, `/totalElectionForeignTaxPaid`)).toBe(`250.70`);
    expect(val(rounded, `/sched3Line1`)).toBe(`251.00`);
    expect(bool(rounded, INT_KO)).toBe(false);
    expect(bool(rounded, DIV_KO)).toBe(false);

    const overByCents = fl({
      ...interest({ box1: 1000, box6: `150.40`, election: true }),
      ...divs({ box1a: 2000, box1b: 2000, box7: 150, election: true }),
    });
    expect(val(overByCents, `/totalElectionForeignTaxPaid`)).toBe(`300.40`);
    expect(bool(overByCents, INT_KO)).toBe(true);
    expect(bool(overByCents, DIV_KO)).toBe(true);
  });

  it(`stops when the election is no`, () => {
    const g = fl(interest({ box1: 1000, box6: `100`, election: false }));
    expect(bool(g, `/interestReports/#${i1}/foreignTaxElectionNotMet`)).toBe(true);
    expect(bool(g, INT_KO)).toBe(true);
    expect(bool(g, DIV_KO)).toBe(false);
    expect(bool(g, `/flowIsKnockedOut`)).toBe(true);
  });

  it(`stops when box 6 is negative`, () => {
    const g = fl(interest({ box1: 1000, box6: `-10.00` }));
    expect(val(g, `/interestReports/#${i1}/foreignTaxPaid`)).toBe(`-10.00`);
    expect(bool(g, INT_KO)).toBe(true);
    expect(bool(g, `/flowIsKnockedOut`)).toBe(true);
  });

  it(`stops box 6 when Form 6251 line 7 is more than $0, and does not show the 1099-DIV stop`, () => {
    // Same income as the 1099-DIV Part III fixture: $300,000 wages, box 1a $60,000 (1b $50,000), box 2a $20,000.
    // Box 6 replaces box 7. Line 7 stays $67,674.
    const g = build({
      ...state(`nj`),
      ...wages(300000),
      ...interest({ box1: 0, box6: `100`, election: true }),
      ...divs({ box1a: 60000, box1b: 50000, box2a: 20000 }),
    });
    expect(val(g, `/form6251Line7`)).toBe(`67674.00`);
    expect(bool(g, INT_KO)).toBe(true);
    expect(bool(g, DIV_KO)).toBe(false);
    expect(bool(g, `/flowIsKnockedOut`)).toBe(true);
  });

  it(`does not ask the election when box 6 is blank`, () => {
    const g = fl(interest({ box1: 1000 }));
    expect(() => get(g, `/interestReports/*/foreignTaxElectionRequirementsMet`)).toThrow(/getVect/);
    const election = vectItem(g, `/interestReports/*/foreignTaxElectionRequirementsMet`);
    expect(election.complete).toBe(false);
    const asked = vectItem(g, `/interestReports/*/hasForeignTaxPaid`);
    expect(asked.complete).toBe(true);
    expect(asked.get).toBe(false);
    const report = vectItem(g, `/interestReports/*/isComplete`);
    expect(report.complete).toBe(true);
    expect(report.get).toBe(true);
    expect(bool(g, INT_KO)).toBe(false);
  });

  it(`keeps the import gate for an imported box 6 of $50`, () => {
    const g = fl(interest({ box1: 100, box6: `50`, imported: true }));
    expect(val(g, `/interestReports/#${i1}/importedBox6`)).toBe(`50.00`);
    expect(val(g, `/interestReports/#${i1}/foreignTaxPaid`)).toBe(`50.00`);
    expect(bool(g, `/interestForeignTaxReported`)).toBe(true);
    expect(bool(g, `/knockoutInterestIncome`)).toBe(true);
  });
});
