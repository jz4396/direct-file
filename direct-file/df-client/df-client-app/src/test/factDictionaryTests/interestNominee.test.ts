// #86: Form 1099-INT interest received as a nominee is subtracted on Schedule B line 1 and Form 1040 line 2b.
// 2026 draft Instructions for Schedule B (Form 1040) https://www.irs.gov/pub/irs-dft/i1040sb--dft.pdf (SHA-256
// 94d34f2eae6ff134bb31b8ba9d5f52961b44e029b1dec2b39db6b62ca5a6a57b) PDF p. 2 (printed p. 1), Line 1, Nominees:
// "report the total on line 1. ... Under your last entry on line 1, put a subtotal of all interest listed on line 1.
// Below this subtotal, enter “Nominee Distribution” and show the total interest you received as a nominee. Subtract
// this amount from the subtotal and enter the result on line 2." The same page: "You received interest or ordinary
// dividends as a nominee." PDF p. 2 also says to attach a statement when more space is needed. This tool stops
// instead. Line 1 of the 2026 form has 14 rows (tooltip "1. Amount. Line 1 of 14." on f1_04[0]). The subtotal and
// Nominee Distribution need two of those rows, so they do not fit when the payer count is greater than 12. Line 5
// uses greater than 13 because that line has 15 rows. Form 1040 line 2a is not this subtraction.
// Single standard deduction $16,100 and Tax Table midpoints: Rev. Proc. 2025-32 §4.01 Table 3 and §4.14.
// Supported cases use Florida. Pennsylvania is a computed state (/stateReturnComputed).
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
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();

const w2Id = `86170000-0000-4000-8000-0000000000b1`;
const KO = `/flowKnockoutInterestScheduleBSubtraction`;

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

type IntForm = {
  id: string;
  box1: number;
  box3?: number;
  nominee?: boolean;
  nomineeAmount?: string;
  accrued?: boolean;
  accruedAmount?: string;
  savings?: boolean;
  savingsAmount?: string;
  payer?: string;
};
const interest = (forms: IntForm[]) => ({
  '/interestReports': createCollectionWrapper(forms.map((f) => f.id)),
  ...Object.assign(
    {},
    ...forms.map((f) => ({
      [`/interestReports/#${f.id}/has1099`]: createBooleanWrapper(true),
      [`/interestReports/#${f.id}/filer`]: createCollectionItemWrapper(primaryFilerId),
      [`/interestReports/#${f.id}/payer`]: createStringWrapper(f.payer ?? `First National`),
      [`/interestReports/#${f.id}/writable1099Amount`]: createDollarWrapper(`${f.box1}`),
      [`/interestReports/#${f.id}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`${f.box3 ?? 0}`),
      [`/interestReports/#${f.id}/writableTaxWithheld`]: createDollarWrapper(`0`),
      [`/interestReports/#${f.id}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
      ...(f.nominee === undefined
        ? {}
        : { [`/interestReports/#${f.id}/receivedAsNominee`]: createBooleanWrapper(f.nominee) }),
      ...(f.nomineeAmount === undefined
        ? {}
        : { [`/interestReports/#${f.id}/writableNomineeInterest`]: createDollarWrapper(f.nomineeAmount) }),
      ...(f.accrued === undefined
        ? {}
        : { [`/interestReports/#${f.id}/paidAccruedInterest`]: createBooleanWrapper(f.accrued) }),
      ...(f.accruedAmount === undefined
        ? {}
        : { [`/interestReports/#${f.id}/writableAccruedInterest`]: createDollarWrapper(f.accruedAmount) }),
      ...(f.savings === undefined
        ? {}
        : { [`/interestReports/#${f.id}/savingsBondInterestPreviouslyReported`]: createBooleanWrapper(f.savings) }),
      ...(f.savingsAmount === undefined
        ? {}
        : {
            [`/interestReports/#${f.id}/writableSavingsBondInterestPreviouslyReported`]: createDollarWrapper(
              f.savingsAmount
            ),
          }),
    }))
  ),
});

const shell = (extra: Record<string, unknown>) => ({
  ...noW2,
  ...baseFilerData,
  ...singleFilerData,
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
  '/soldCapitalAssets': createBooleanWrapper(false),
  '/paHasUnreimbursedEmployeeExpenses': createBooleanWrapper(false),
  '/paHasUnsupportedItems': createBooleanWrapper(false),
  '/paHasEstimatedInstallmentPayments': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/excludesInterestOnEducationSavingsBonds': createBooleanWrapper(false),
  ...extra,
});
const build = (extra: Record<string, unknown>) => setupFactGraph(shell(extra)).factGraph;

const idFor = (n: number) => `86170000-0000-4000-8000-${n.toString(16).padStart(12, `0`)}`;
const i1 = idFor(1);

const stopped = (g: Fg, id = i1) => {
  const form = get(g, `/interestReports/#${id}/hasScheduleBSubtraction`);
  const flow = get(g, KO);
  expect(form.complete).toBe(true);
  expect(form.get).toBe(true);
  expect(flow.complete).toBe(true);
  expect(flow.get).toBe(true);
};

describe(`1099-INT nominee interest on Schedule B (#86)`, () => {
  it(`Florida single subtracts $500 of box 1 and matches a return whose box 1 is already $1,500`, ({ task }) => {
    // W-2 $50,000 + net interest $1,500. AGI $51,500. Taxable income $35,400. Tax Table midpoint $35,425.
    // 10% of $12,400 = $1,240, plus 12% of $23,025 = $2,763. Line 16 is $4,003.
    task.meta.testedFactPaths = [
      `/interestReports/*/nomineeInterest`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
      `/flowIsKnockedOut`,
      `/requiresScheduleB`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIRow1Payer`,
      `/scheduleBPartIRow2Payer`,
      `/scheduleBPartIRow2Amount`,
      `/interestIncome`,
      `/agi`,
      `/taxableIncome`,
      `/tentativeTaxFromTaxableIncome`,
      `/taxExemptInterest`,
    ];
    const nominee = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, box3: 0, nominee: true, nomineeAmount: `500` }]),
    });
    const direct = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 1500, box3: 0, nominee: false }]),
    });
    expect(get(nominee, `/stateReturnComputed`).get).toBe(false);
    expect(get(nominee, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(nominee, KO).complete).toBe(true);
    expect(get(nominee, KO).get).toBe(false);
    expect(get(nominee, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(nominee, `/requiresScheduleB`).get).toBe(true);
    expect(get(nominee, `/scheduleBPartIShowsNomineeRows`).get).toBe(true);
    expect(get(nominee, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(val(nominee, `/scheduleBPartIRow0Amount`)).toBe(`2000.00`);
    expect(get(nominee, `/scheduleBPartIRow1Payer`).get).toBe(`Subtotal`);
    expect(val(nominee, `/scheduleBPartIRow1Amount`)).toBe(`2000.00`);
    expect(get(nominee, `/scheduleBPartIRow2Payer`).get).toBe(`Nominee Distribution`);
    expect(val(nominee, `/scheduleBPartIRow2Amount`)).toBe(`-500.00`);
    expect(val(nominee, `/interestIncome`)).toBe(`1500.00`);
    expect(val(nominee, `/taxExemptInterest`)).toBe(val(direct, `/taxExemptInterest`));
    expect(val(nominee, `/agi`)).toBe(`51500.00`);
    expect(val(nominee, `/taxableIncome`)).toBe(`35400.00`);
    expect(val(nominee, `/tentativeTaxFromTaxableIncome`)).toBe(`4003.00`);
    for (const line of [`/interestIncome`, `/agi`, `/taxableIncome`, `/tentativeTaxFromTaxableIncome`]) {
      expect(val(nominee, line), line).toBe(val(direct, line));
    }
  });

  it(`prints the nominee rows when line 2b is not over $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/requiresScheduleB`,
      `/requiresScheduleBForInterest`,
      `/requiresScheduleBForNomineeInterest`,
      `/scheduleBPartIShowsNomineeRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 800, nominee: true, nomineeAmount: `200` }]),
    });
    expect(val(g, `/interestIncome`)).toBe(`600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForNomineeInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).get).toBe(true);
    expect(val(g, `/scheduleBPartIRow0Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Subtotal`);
    expect(val(g, `/scheduleBPartIRow1Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow2Payer`).get).toBe(`Nominee Distribution`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-200.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`stops a nominee amount greater than box 1`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/nomineeInterestOverBox1`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true, nomineeAmount: `2001` }]),
    });
    expect(get(g, `/interestReports/#${i1}/nomineeInterestOverBox1`).get).toBe(true);
    stopped(g);
  });

  it(`stops any nominee amount on a Pennsylvania full-year return`, ({ task }) => {
    task.meta.testedFactPaths = [`/stateReturnComputed`, `/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`pa`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true, nomineeAmount: `100` }]),
    });
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    stopped(g);
  });

  it(`stops box 3 greater than $0 on a nominee form`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, box3: 50, nominee: true, nomineeAmount: `100` }]),
    });
    stopped(g);
  });

  it(`does not stop a supported accrued amount on a form that is not a nominee form`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/paidAccruedInterest`,
      `/interestReports/*/accruedInterest`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: false, accrued: true, accruedAmount: `500` }]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`1500.00`);
  });

  it(`does not stop a supported savings-bond amount previously reported`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReported`,
      `/interestReports/*/savingsBondInterestPreviouslyReportedAmount`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 0, box3: 50, nominee: false, accrued: false, savings: true, savingsAmount: `40` }]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`10.00`);
  });

  it(`stops a nominee amount on a form that also has accrued interest or savings-bond interest previously reported`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const accrued = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true, nomineeAmount: `100`, accrued: true, accruedAmount: `50` }]),
    });
    const savings = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        {
          id: i1,
          box1: 2000,
          box3: 50,
          nominee: true,
          nomineeAmount: `100`,
          accrued: false,
          savings: true,
          savingsAmount: `40`,
        },
      ]),
    });
    stopped(accrued);
    stopped(savings);
  });

  it(`stops when 14 payer rows leave no room, and when 13 do, and prints when 12 fit`, ({ task }) => {
    // Line 1 has 14 rows. Twelve payers plus the subtotal and Nominee Distribution fill it. Thirteen or fourteen
    // payers do not. /scheduleBPartIINomineeRowsDoNotFit uses greater than 13 because line 5 has 15 rows.
    task.meta.testedFactPaths = [`/scheduleBPartINomineeRowsDoNotFit`, `/scheduleBPartIEntryCount`, KO];
    const forms = (count: number) =>
      Array.from({ length: count }, (_, n) => ({
        id: idFor(n + 1),
        box1: 100,
        payer: `Payer ${n + 1}`,
        nominee: n === 0,
        nomineeAmount: n === 0 ? `10` : undefined,
      }));
    const fourteen = build({ ...state(`fl`), ...wages(50000), ...interest(forms(14)) });
    const thirteen = build({ ...state(`fl`), ...wages(50000), ...interest(forms(13)) });
    const twelve = build({ ...state(`fl`), ...wages(50000), ...interest(forms(12)) });
    expect(val(fourteen, `/scheduleBPartIEntryCount`)).toBe(`14`);
    expect(get(fourteen, `/scheduleBPartINomineeRowsDoNotFit`).get).toBe(true);
    stopped(fourteen);
    expect(val(thirteen, `/scheduleBPartIEntryCount`)).toBe(`13`);
    expect(get(thirteen, `/scheduleBPartINomineeRowsDoNotFit`).get).toBe(true);
    stopped(thirteen);
    expect(val(twelve, `/scheduleBPartIEntryCount`)).toBe(`12`);
    expect(get(twelve, `/scheduleBPartINomineeRowsDoNotFit`).get).toBe(false);
    expect(get(twelve, `/interestReports/#${idFor(1)}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(twelve, KO).get).toBe(false);
    expect(get(twelve, `/scheduleBPartIRow12Payer`).get).toBe(`Subtotal`);
    expect(get(twelve, `/scheduleBPartIRow13Payer`).get).toBe(`Nominee Distribution`);
    expect(val(twelve, `/scheduleBPartIRow13Amount`)).toBe(`-10.00`);
    expect(val(twelve, `/interestIncome`)).toBe(`1190.00`);
  });

  it(`a nominee amount equal to box 1 does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/nomineeInterestOverBox1`, `/interestIncome`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true, nomineeAmount: `2000` }]),
    });
    expect(get(g, `/interestReports/#${i1}/nomineeInterestOverBox1`).get).toBe(false);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`0.00`);
    expect(val(g, `/scheduleBPartIRow0Amount`)).toBe(`2000.00`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-2000.00`);
  });

  it(`a $0 nominee amount does not stop and does not print the nominee rows`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/hasNomineeInterestAmount`,
      `/scheduleBPartIShowsNomineeRows`,
      `/requiresScheduleBForNomineeInterest`,
      `/interestIncome`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true, nomineeAmount: `0` }]),
    });
    expect(get(g, `/interestReports/#${i1}/nomineeInterest`).complete).toBe(true);
    expect(val(g, `/interestReports/#${i1}/nomineeInterest`)).toBe(`0.00`);
    expect(get(g, `/interestReports/#${i1}/hasNomineeInterestAmount`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForNomineeInterest`).get).toBe(false);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).complete).toBe(true);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`2000.00`);
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(get(g, `/scheduleBPartIRow1Payer`).complete).toBe(false);
  });

  it(`a blank nominee amount is incomplete, not $0`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/writableNomineeInterest`,
      `/interestReports/*/nomineeInterest`,
      `/interestReports/*/isComplete`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
      `/scheduleBPartIShowsNomineeRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: 2000, nominee: true }]),
    });
    const writable = get(g, `/interestReports/#${i1}/writableNomineeInterest`);
    const amount = get(g, `/interestReports/#${i1}/nomineeInterest`);
    expect(writable.complete).toBe(false);
    expect(amount.complete).toBe(false);
    expect(amount.complete && amount.get?.toString() === `0.00`).toBe(false);
    expect(get(g, `/interestReports/#${i1}/isComplete`).get).toBe(false);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).complete).toBe(true);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).complete).toBe(true);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).complete).toBe(true);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).get).toBe(false);
    expect(get(g, `/interestIncome`).complete).toBe(false);
  });
});
