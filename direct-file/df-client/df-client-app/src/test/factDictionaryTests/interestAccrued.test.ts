// #86: accrued interest paid to the seller of a bond is subtracted on Schedule B line 1 and Form 1040 line 2b.
// 2026 draft Instructions for Schedule B (Form 1040) https://www.irs.gov/pub/irs-dft/i1040sb--dft.pdf (SHA-256
// 94d34f2eae6ff134bb31b8ba9d5f52961b44e029b1dec2b39db6b62ca5a6a57b) PDF p. 3 (printed p. 2), Part I, Line 1,
// Accrued interest: "When you buy bonds between interest payment dates and pay accrued interest to the seller,
// this interest is taxable to the seller. If you received a Form 1099 for interest as a purchaser of a bond with
// accrued interest, follow the rules earlier under Nominees to see how to report the accrued interest. But
// identify the amount to be subtracted as “Accrued Interest.”" PDF p. 2 (printed p. 1), General Instructions:
// "You have accrued interest from a bond." The same page says to attach a statement when more space is needed.
// This tool stops instead. Line 1 of the 2026 form has 14 rows. The subtotal and Accrued Interest need two of
// those rows, so they do not fit when the payer count is greater than 12. OID Adjustment is not collected. ABP
// Adjustment still stops (/flowKnockoutHasBonds). A computed state return stops, including PA-40 line 2, which
// still reads gross taxable interest.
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

const w2Id = `86180000-0000-4000-8000-0000000000b1`;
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
  box1: string;
  box3?: number;
  nominee?: boolean;
  nomineeAmount?: string;
  accrued?: boolean;
  accruedAmount?: string;
  savings?: boolean;
  savingsAmount?: string;
  bondPremium?: string;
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
      [`/interestReports/#${f.id}/writable1099Amount`]: createDollarWrapper(f.box1),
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
      ...(f.bondPremium === undefined
        ? {}
        : { [`/interestReports/#${f.id}/writableBondPremium`]: createDollarWrapper(f.bondPremium) }),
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

const idFor = (n: number) => `86180000-0000-4000-8000-${n.toString(16).padStart(12, `0`)}`;
const i1 = idFor(1);
const i2 = idFor(2);

const stopped = (g: Fg, id = i1) => {
  const form = get(g, `/interestReports/#${id}/hasScheduleBSubtraction`);
  const flow = get(g, KO);
  expect(form.complete).toBe(true);
  expect(form.get).toBe(true);
  expect(flow.complete).toBe(true);
  expect(flow.get).toBe(true);
};

describe(`1099-INT accrued interest paid to a seller on Schedule B (#86)`, () => {
  it(`Florida single subtracts $500 of box 1 and matches a return whose box 1 is already $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/accruedInterest`,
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
    const accrued = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, box3: 0, nominee: false, accrued: true, accruedAmount: `500` }]),
    });
    const direct = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `1500`, box3: 0, nominee: false, accrued: false }]),
    });
    expect(get(accrued, `/stateReturnComputed`).get).toBe(false);
    expect(get(accrued, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(accrued, KO).complete).toBe(true);
    expect(get(accrued, KO).get).toBe(false);
    expect(get(accrued, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(accrued, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(get(accrued, `/requiresScheduleB`).get).toBe(true);
    expect(get(accrued, `/scheduleBPartIShowsAccruedRows`).get).toBe(true);
    expect(get(accrued, `/scheduleBPartIShowsNomineeRows`).get).toBe(false);
    expect(get(accrued, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(val(accrued, `/scheduleBPartIRow0Amount`)).toBe(`2000.00`);
    expect(get(accrued, `/scheduleBPartIRow1Payer`).get).toBe(`Subtotal`);
    expect(val(accrued, `/scheduleBPartIRow1Amount`)).toBe(`2000.00`);
    expect(get(accrued, `/scheduleBPartIRow2Payer`).get).toBe(`Accrued Interest`);
    expect(val(accrued, `/scheduleBPartIRow2Amount`)).toBe(`-500.00`);
    expect(val(accrued, `/interestIncome`)).toBe(`1500.00`);
    expect(val(accrued, `/taxExemptInterest`)).toBe(val(direct, `/taxExemptInterest`));
    expect(val(accrued, `/agi`)).toBe(`51500.00`);
    expect(val(accrued, `/taxableIncome`)).toBe(`35400.00`);
    expect(val(accrued, `/tentativeTaxFromTaxableIncome`)).toBe(`4003.00`);
    for (const line of [`/interestIncome`, `/agi`, `/taxableIncome`, `/tentativeTaxFromTaxableIncome`]) {
      expect(val(accrued, line), line).toBe(val(direct, line));
    }
  });

  it(`prints the accrued rows when line 2b is not over $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/requiresScheduleB`,
      `/requiresScheduleBForInterest`,
      `/requiresScheduleBForAccruedInterest`,
      `/scheduleBPartIShowsAccruedRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `800`, accrued: true, accruedAmount: `200` }]),
    });
    expect(val(g, `/interestIncome`)).toBe(`600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForAccruedInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsAccruedRows`).get).toBe(true);
    expect(val(g, `/scheduleBPartIRow0Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Subtotal`);
    expect(val(g, `/scheduleBPartIRow1Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow2Payer`).get).toBe(`Accrued Interest`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-200.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
  });

  it(`rounds the accrued total, not each form`, ({ task }) => {
    task.meta.testedFactPaths = [`/totalAccruedInterest`, `/totalAccruedInterestRounded`, `/interestIncome`];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `1000`, accrued: true, accruedAmount: `10.40`, payer: `Payer 1` },
        { id: i2, box1: `1000`, accrued: true, accruedAmount: `10.40`, payer: `Payer 2` },
      ]),
    });
    expect(val(g, `/totalAccruedInterest`)).toBe(`20.80`);
    expect(val(g, `/totalAccruedInterestRounded`)).toBe(`21.00`);
    expect(val(g, `/interestIncome`)).toBe(`1979.00`);
    expect(get(g, KO).get).toBe(false);
  });

  it(`stops an accrued amount greater than box 1`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/accruedInterestOverBox1`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `2001` }]),
    });
    expect(get(g, `/interestReports/#${i1}/accruedInterestOverBox1`).get).toBe(true);
    stopped(g);
  });

  it(`an accrued amount equal to box 1 does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/accruedInterestOverBox1`, `/interestIncome`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `2000` }]),
    });
    expect(get(g, `/interestReports/#${i1}/accruedInterestOverBox1`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`0.00`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-2000.00`);
  });

  it(`stops any accrued amount on a Pennsylvania full-year return and leaves PA line 2 gross`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/stateReturnComputed`,
      `/paInterestFullYear`,
      `/flowKnockoutPaScheduleA`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`pa`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `100` }]),
    });
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/paInterestFullYear`)).toBe(`2000.00`);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    stopped(g);
  });

  it(`stops any accrued amount on a North Carolina return`, ({ task }) => {
    task.meta.testedFactPaths = [`/stateReturnComputed`, `/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`nc`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `100` }]),
    });
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    stopped(g);
  });

  it(`stops box 3 greater than $0 on an accrued form`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, box3: 50, accrued: true, accruedAmount: `100` }]),
    });
    stopped(g);
  });

  it(`does not stop a supported savings-bond amount previously reported`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReportedAmount`,
      `/interestIncome`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 50, accrued: false, savings: true, savingsAmount: `40` }]),
    });
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`10.00`);
  });

  it(`stops when the same form has both a nominee amount and an accrued amount`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, nominee: true, nomineeAmount: `100`, accrued: true, accruedAmount: `50` }]),
    });
    stopped(g);
  });

  it(`stops when one form is a nominee and another has accrued interest`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleBPartIShowsNomineeRows`, `/scheduleBPartIShowsAccruedRows`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `2000`, nominee: true, nomineeAmount: `100`, accrued: false, payer: `Nominee Bank` },
        { id: i2, box1: `800`, nominee: false, accrued: true, accruedAmount: `40`, payer: `Bond Bank` },
      ]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsAccruedRows`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
  });

  it(`keeps amortizable bond premium knocked out`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutHasBonds`, `/flowIsKnockedOut`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `100`, bondPremium: `10` }]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops when 13 payer rows leave no room, and prints when 12 fit`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleBPartIAccruedRowsDoNotFit`, `/scheduleBPartIEntryCount`, KO];
    const forms = (count: number) =>
      Array.from({ length: count }, (_, n) => ({
        id: idFor(n + 1),
        box1: `100`,
        payer: `Payer ${n + 1}`,
        accrued: n === 0,
        accruedAmount: n === 0 ? `10` : undefined,
      }));
    const thirteen = build({ ...state(`fl`), ...wages(50000), ...interest(forms(13)) });
    const twelve = build({ ...state(`fl`), ...wages(50000), ...interest(forms(12)) });
    expect(val(thirteen, `/scheduleBPartIEntryCount`)).toBe(`13`);
    expect(get(thirteen, `/scheduleBPartIAccruedRowsDoNotFit`).get).toBe(true);
    stopped(thirteen);
    expect(val(twelve, `/scheduleBPartIEntryCount`)).toBe(`12`);
    expect(get(twelve, `/scheduleBPartIAccruedRowsDoNotFit`).get).toBe(false);
    expect(get(twelve, KO).get).toBe(false);
    expect(get(twelve, `/scheduleBPartIRow12Payer`).get).toBe(`Subtotal`);
    expect(get(twelve, `/scheduleBPartIRow13Payer`).get).toBe(`Accrued Interest`);
    expect(val(twelve, `/scheduleBPartIRow13Amount`)).toBe(`-10.00`);
    expect(val(twelve, `/interestIncome`)).toBe(`1190.00`);
  });

  it(`a $0 accrued amount does not stop and does not print the accrued rows`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/hasAccruedInterestAmount`,
      `/scheduleBPartIShowsAccruedRows`,
      `/requiresScheduleBForAccruedInterest`,
      `/interestIncome`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true, accruedAmount: `0` }]),
    });
    expect(val(g, `/interestReports/#${i1}/accruedInterest`)).toBe(`0.00`);
    expect(get(g, `/interestReports/#${i1}/hasAccruedInterestAmount`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsAccruedRows`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForAccruedInterest`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`2000.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).complete).toBe(false);
  });

  it(`a blank accrued amount is incomplete, not $0`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/writableAccruedInterest`,
      `/interestReports/*/accruedInterest`,
      `/interestReports/*/isComplete`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
      `/scheduleBPartIShowsAccruedRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `2000`, accrued: true }]),
    });
    const writable = get(g, `/interestReports/#${i1}/writableAccruedInterest`);
    const amount = get(g, `/interestReports/#${i1}/accruedInterest`);
    expect(writable.complete).toBe(false);
    expect(amount.complete).toBe(false);
    expect(get(g, `/interestReports/#${i1}/isComplete`).get).toBe(false);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsAccruedRows`).get).toBe(false);
    expect(get(g, `/interestIncome`).complete).toBe(false);
  });
});
