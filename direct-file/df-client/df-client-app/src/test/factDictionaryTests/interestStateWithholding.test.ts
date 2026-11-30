// #86: 1099-INT box 17 (state tax withheld) is allowed on the same path as 1099-DIV box 14.
// Form 1099-INT (Rev. January 2024) https://www.irs.gov/pub/irs-dft/f1099int--dft.pdf (SHA-256
// bfea6f3606a39e06d04b64619d2e8464ff34f0b18e1892df9511a963ff7f46e3) PDF p. 7: "Boxes 15–17. State tax withheld
// reporting boxes." The amount is a state income tax under 26 U.S.C. 164(a)(3). It is not added to a federal line.
// The filer includes it in /scheduleAWritableStateLocalIncomeOrSalesTax. Instructions for Schedule A (Form 1040)
// (2025) draft https://www.irs.gov/pub/irs-dft/i1040sca--dft.pdf (SHA-256 prefix 84da8806bf69b12a) PDF p. 4, Line 5a.
// Allowed only when /stateReturnComputed is complete false, dividends /dividendResidentStateHasNoIncomeTax is
// complete false, and box 15 is sameState. Rev's cite uses New York for the income-tax resident who has no computed
// return. Dev-1 is adding New York as a computed state, so these cases use Ohio instead. Ohio is an income-tax state
// and is not in /stateReturnComputed. The joint Ohio case is the one the cite already used.
// Tax Table midpoints: Rev. Proc. 2025-32 §4.01, Table 3 (single) and Table 1 (MFJ). Standard deduction $16,100 /
// $32,200, Rev. Proc. 2025-32 §4.14.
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
import { submissionBlockingFacts } from '../../fact-dictionary/generated/submissionBlockingFacts.js';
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
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();

const i1 = `86170000-0000-4000-8000-0000000000a1`;
const d1 = `86170000-0000-4000-8000-0000000000d1`;
const w2Id = `86170000-0000-4000-8000-0000000000b1`;
const KO = `/flowKnockoutStateTaxWithheld`;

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

type Box15 = `sameState` | `differentState`;
type IntForm = { box1?: number; box17?: number; box15?: Box15 };
const interest = (f: IntForm) => ({
  '/interestReports': createCollectionWrapper([i1]),
  [`/interestReports/#${i1}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${i1}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${i1}/payer`]: createStringWrapper(`First National`),
  [`/interestReports/#${i1}/writable1099Amount`]: createDollarWrapper(`${f.box1 ?? 0}`),
  [`/interestReports/#${i1}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${i1}/writableTaxWithheld`]: createDollarWrapper(`0`),
  [`/interestReports/#${i1}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/paidAccruedInterest`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/savingsBondInterestPreviouslyReported`]: createBooleanWrapper(false),
  [`/interestReports/#${i1}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  ...(f.box17 === undefined
    ? {}
    : { [`/interestReports/#${i1}/writableStateTaxWithheld`]: createDollarWrapper(`${f.box17}`) }),
  ...(f.box15 === undefined
    ? {}
    : { [`/interestReports/#${i1}/writableState`]: createEnumWrapper(f.box15, `/incomeFormStateOptions`) }),
});

const divs = (box14: number, box15?: Box15) => ({
  '/dividendReports': createCollectionWrapper([d1]),
  '/dividendReportsIsDone': createBooleanWrapper(true),
  [`/dividendReports/#${d1}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/dividendReports/#${d1}/payer`]: createStringWrapper(`Index Fund Co`),
  [`/dividendReports/#${d1}/ordinaryDividends`]: createDollarWrapper(`100`),
  [`/dividendReports/#${d1}/writableStateTaxWithheld`]: createDollarWrapper(`${box14}`),
  ...(box15 === undefined
    ? {}
    : { [`/dividendReports/#${d1}/writableState`]: createEnumWrapper(box15, `/incomeFormStateOptions`) }),
  [`/dividendReports/#${d1}/hasUnsupportedBoxes`]: createBooleanWrapper(false),
  [`/dividendReports/#${d1}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/dividendReports/#${d1}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
});

const shell = (extra: Record<string, unknown>, status: Record<string, unknown> = singleFilerData) => ({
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
  ...extra,
});
const build = (extra: Record<string, unknown>, status: Record<string, unknown> = singleFilerData) =>
  setupFactGraph(shell(extra, status)).factGraph;
const withoutResidence = (extra: Record<string, unknown>) => {
  const facts = shell(extra);
  delete facts[`/filerResidenceAndIncomeState`];
  return setupFactGraph(facts).factGraph;
};

const FEDERAL = [
  `/wages`,
  `/interestIncome`,
  `/ordinaryDividends`,
  `/totalIncome`,
  `/agi`,
  `/standardDeduction`,
  `/taxableIncome`,
  `/tentativeTaxFromTaxableIncome`,
  `/totalTax`,
  `/scheduleAStateLocalIncomeOrSalesTax`,
];

const formUnsupported = (g: Fg) => get(g, `/interestReports/#${i1}/stateTaxWithheldUnsupported`);

describe(`1099-INT box 17 state withholding (#86)`, () => {
  it(`is still a submission-blocking fact`, () => {
    expect(submissionBlockingFacts).toContain(KO);
  });

  it(`Ohio single, W-2 $60,000, box 17 $100 does not stop and leaves federal values unchanged`, ({ task }) => {
    // Single. Standard deduction $16,100. Taxable income $44,900 (60,000 + 1,000 − 16,100). Tax Table midpoint
    // $44,925, Table 3, line 16 $5,143. Box 17 is not added to Schedule A line 5a.
    task.meta.testedFactPaths = [
      `/interestReports/*/stateTaxWithheld`,
      `/interestReports/*/stateTaxWithheldIsSupported`,
      `/interestReports/*/stateTaxWithheldUnsupported`,
      KO,
      `/interestIncome`,
      `/taxableIncome`,
      `/tentativeTaxFromTaxableIncome`,
      `/stateReturnComputed`,
      `/dividendResidentStateHasNoIncomeTax`,
    ];
    const before = build({
      ...state(`oh`),
      ...wages(60000),
      ...interest({ box1: 1000, box15: `sameState` }),
    });
    const after = build({
      ...state(`oh`),
      ...wages(60000),
      ...interest({ box1: 1000, box15: `sameState`, box17: 100 }),
    });
    for (const line of FEDERAL) expect(val(after, line), line).toBe(val(before, line));
    expect(val(after, `/wages`)).toBe(`60000.00`);
    expect(val(after, `/interestIncome`)).toBe(`1000.00`);
    expect(val(after, `/totalIncome`)).toBe(`61000.00`);
    expect(val(after, `/agi`)).toBe(`61000.00`);
    expect(val(after, `/standardDeduction`)).toBe(`16100.00`);
    expect(val(after, `/taxableIncome`)).toBe(`44900.00`);
    expect(val(after, `/tentativeTaxFromTaxableIncome`)).toBe(`5143.00`);
    expect(val(after, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`100.00`);
    expect(val(after, `/scheduleAStateLocalIncomeOrSalesTax`)).toBe(`0.00`);
    expect(get(after, `/stateReturnComputed`).get).toBe(false);
    expect(get(after, `/dividendResidentStateHasNoIncomeTax`).get).toBe(false);
    expect(get(after, `/interestReports/#${i1}/stateTaxWithheldIsSupported`).get).toBe(true);
    expect(formUnsupported(after).get).toBe(false);
    expect(get(after, KO).get).toBe(false);
    expect(get(after, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`Ohio MFJ, W-2 $100,000, box 1 $2,500, box 17 $75 does not stop and Schedule B Part I prints`, ({ task }) => {
    // Married filing jointly. Standard deduction $32,200. Taxable income $70,300 (100,000 + 2,500 − 32,200).
    // Tax Table midpoint $70,325, Table 1, line 16 $7,943. Interest over $1,500 requires Schedule B Part I.
    task.meta.testedFactPaths = [
      KO,
      `/interestIncome`,
      `/taxableIncome`,
      `/tentativeTaxFromTaxableIncome`,
      `/requiresScheduleB`,
      `/requiresScheduleBForInterest`,
      `/scheduleBPartIRow0Amount`,
    ];
    const g = build(
      { ...state(`oh`), ...wages(100000), ...interest({ box1: 2500, box15: `sameState`, box17: 75 }) },
      mfjFilerData
    );
    expect(val(g, `/wages`)).toBe(`100000.00`);
    expect(val(g, `/interestIncome`)).toBe(`2500.00`);
    expect(val(g, `/totalIncome`)).toBe(`102500.00`);
    expect(val(g, `/standardDeduction`)).toBe(`32200.00`);
    expect(val(g, `/taxableIncome`)).toBe(`70300.00`);
    expect(val(g, `/tentativeTaxFromTaxableIncome`)).toBe(`7943.00`);
    expect(val(g, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`75.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(val(g, `/scheduleBPartIRow0Amount`)).toBe(`2500.00`);
    expect(formUnsupported(g).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops box 17 $25 when box 15 is the resident state for Florida, Texas, and full-year Pennsylvania, Massachusetts, and Idaho`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/interestReports/*/stateTaxWithheldUnsupported`, KO];
    for (const st of [`fl`, `tx`, `pa`, `ma`, `id`]) {
      const g = build({ ...state(st), ...interest({ box1: 100, box17: 25, box15: `sameState` }) });
      expect(val(g, `/interestReports/#${i1}/stateTaxWithheld`), st).toBe(`25.00`);
      expect(get(g, `/interestReports/#${i1}/hasStateTaxWithheld`).get, st).toBe(true);
      expect(get(g, `/interestReports/#${i1}/stateTaxWithheldIsSupported`).get, st).toBe(false);
      expect(formUnsupported(g).complete, st).toBe(true);
      expect(formUnsupported(g).get, st).toBe(true);
      expect(get(g, KO).complete, st).toBe(true);
      expect(get(g, KO).get, st).toBe(true);
    }
  });

  it(`stops an Ohio single when box 15 is blank`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/stateTaxWithheldUnsupported`, KO];
    const g = build({ ...state(`oh`), ...interest({ box1: 100, box17: 25 }) });
    expect(val(g, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`25.00`);
    expect(get(g, `/interestReports/#${i1}/state`).complete).toBe(false);
    expect(formUnsupported(g).complete).toBe(true);
    expect(formUnsupported(g).get).toBe(true);
    expect(get(g, KO).complete).toBe(true);
    expect(get(g, KO).get).toBe(true);
  });

  it(`stops an Ohio single when box 15 is a different state`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowKnockoutWithholdingUnsupportedState`];
    const g = build({ ...state(`oh`), ...interest({ box1: 100, box17: 25, box15: `differentState` }) });
    expect(val(g, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`25.00`);
    expect(val(g, `/interestReports/#${i1}/state`)).toContain(`differentState`);
    expect(formUnsupported(g).complete).toBe(true);
    expect(formUnsupported(g).get).toBe(true);
    expect(get(g, KO).complete).toBe(true);
    expect(get(g, KO).get).toBe(true);
    expect(get(g, `/flowKnockoutWithholdingUnsupportedState`).get).toBe(true);
  });

  it(`a Pennsylvania full-year return with box 17 blank or $0 does not stop on box 17`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/stateTaxWithheldUnsupported`, `/interestReports/*/stateTaxWithheld`];
    const blank = build({ ...state(`pa`), ...interest({ box1: 100, box15: `sameState` }) });
    const zero = build({ ...state(`pa`), ...interest({ box1: 100, box15: `sameState`, box17: 0 }) });
    expect(val(blank, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`0.00`);
    expect(val(zero, `/interestReports/#${i1}/stateTaxWithheld`)).toBe(`0.00`);
    expect(get(blank, `/interestReports/#${i1}/hasStateTaxWithheld`).get).toBe(false);
    expect(get(zero, `/interestReports/#${i1}/hasStateTaxWithheld`).get).toBe(false);
    expect(formUnsupported(blank).complete).toBe(true);
    expect(formUnsupported(blank).get).toBe(false);
    expect(formUnsupported(zero).complete).toBe(true);
    expect(formUnsupported(zero).get).toBe(false);
  });

  it(`residence unanswered with box 17 greater than $0 is not a complete false, matching 1099-DIV box 14`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/stateTaxWithheldUnsupported`,
      KO,
      `/dividendReports/*/stateTaxWithheldUnsupported`,
      `/flowKnockoutDividendUnsupportedBoxes`,
    ];
    const div = withoutResidence(divs(25, `sameState`));
    const int = withoutResidence(interest({ box1: 100, box17: 25, box15: `sameState` }));
    const divForm = get(div, `/dividendReports/#${d1}/stateTaxWithheldUnsupported`);
    const intForm = formUnsupported(int);
    const divFlow = get(div, `/flowKnockoutDividendUnsupportedBoxes`);
    const intFlow = get(int, KO);
    expect(intForm.complete).toBe(divForm.complete);
    if (divForm.complete) expect(intForm.get).toBe(divForm.get);
    expect(intFlow.complete).toBe(divFlow.complete);
    if (divFlow.complete) expect(intFlow.get).toBe(divFlow.get);
    // The stop must not pass. Incomplete or true both satisfy that; a complete false would not.
    expect(intForm.complete && intForm.get === false).toBe(false);
    expect(intFlow.complete && intFlow.get === false).toBe(false);
  });

  it(`pins 1099-DIV box 14 $25 on a Kansas or New Jersey full-year return`, ({ task }) => {
    task.meta.testedFactPaths = [`/dividendReports/*/stateTaxWithheldUnsupported`, `/stateReturnComputed`];
    for (const st of [`ks`, `nj`]) {
      const g = build({ ...state(st), ...divs(25, `sameState`) });
      expect(get(g, `/stateReturnComputed`).get, st).toBe(true);
      expect(val(g, `/dividendReports/#${d1}/stateTaxWithheld`), st).toBe(`25.00`);
      expect(get(g, `/dividendReports/#${d1}/stateTaxWithheldIsSupported`).get, st).toBe(false);
      expect(get(g, `/dividendReports/#${d1}/stateTaxWithheldUnsupported`).get, st).toBe(true);
    }
  });
});
