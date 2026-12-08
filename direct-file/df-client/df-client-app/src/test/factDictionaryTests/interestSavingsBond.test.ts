// #86: U.S. savings bond interest previously reported is subtracted on Schedule B line 1 and Form 1040 line 2b.
// Pub. 550 (2025) https://www.irs.gov/pub/irs-pdf/p550.pdf (SHA-256
// 83552968a07e63d1c81e5b4f311fc0e54728b5ff9654b5a0d2ba6292c5574317) p. 25: report the Form 1099-INT interest on
// Schedule B line 1, enter a subtotal, then enter "U.S. Savings Bond Interest Previously Reported" and subtract it
// on line 2. 26 U.S.C. 454(a) (https://www.law.cornell.edu/uscode/text/26/454) is the election to include the
// increase in redemption price in income for the year. 2026 draft Instructions for Schedule B (Form 1040)
// https://www.irs.gov/pub/irs-dft/i1040sb--dft.pdf (SHA-256 94d34f2eae6ff134bb31b8ba9d5f52961b44e029b1dec2b39db6b62ca5a6a57b)
// PDF p. 2 (printed p. 1), Line 1: include interest from series EE, H, HH, and I U.S. savings bonds. The amount
// cannot exceed box 3. A nominee or accrued amount on the same return still stops. A computed state return stops.
// Line 1 has 14 rows, so the subtotal and the subtraction do not fit when the payer count is greater than 12.
// OID Adjustment is not collected. ABP Adjustment still stops (/flowKnockoutHasBonds). Form 1040 line 2a is unchanged.
import { describe, it, expect } from 'vitest';
import { ConcretePath, DollarFactory } from '@irs/js-factgraph-scala';
import { Path } from '../../flow/Path.js';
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
  // Form 8815 is not claimed. A blank answer would leave the new stop incomplete.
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

const answeredNo = { nominee: false, accrued: false } as const;

describe(`1099-INT U.S. savings bond interest previously reported on Schedule B (#86)`, () => {
  it(`Florida single subtracts $1,600 of box 3 and matches a return whose box 3 is already $800`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReportedAmount`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
      `/flowIsKnockedOut`,
      `/requiresScheduleB`,
      `/scheduleBPartIRow0Amount`,
      `/scheduleBPartIRow1Amount`,
      `/scheduleBPartIRow2Payer`,
      `/scheduleBPartIRow2Amount`,
      `/scheduleBPartIRow3Payer`,
      `/scheduleBPartIRow3Amount`,
      `/interestIncomeBeforeNominee`,
      `/interestIncome`,
      `/agi`,
      `/taxableIncome`,
      `/tentativeTaxFromTaxableIncome`,
      `/taxExemptInterest`,
    ];
    // Bank box 1 $1,000. Treasury box 3 $2,400, of which $1,600 was previously reported. Subtotal $3,400.
    // Line 2 and Form 1040 line 2b are $1,800. The treasury amount is larger than box 1 and not larger than box 3.
    const reported = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `1000`, box3: 0, ...answeredNo, payer: `First National` },
        {
          id: i2,
          box1: `0`,
          box3: 2400,
          ...answeredNo,
          savings: true,
          savingsAmount: `1600`,
          payer: `Treasury Direct`,
        },
      ]),
    });
    const direct = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `1000`, box3: 0, ...answeredNo, payer: `First National` },
        { id: i2, box1: `0`, box3: 800, ...answeredNo, savings: false, payer: `Treasury Direct` },
      ]),
    });
    expect(get(reported, `/stateReturnComputed`).get).toBe(false);
    expect(get(reported, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(reported, `/interestReports/#${i2}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(false);
    expect(get(reported, KO).get).toBe(false);
    expect(get(reported, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(reported, `/requiresScheduleB`).get).toBe(true);
    expect(get(reported, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(true);
    expect(get(reported, `/scheduleBPartIShowsNomineeRows`).get).toBe(false);
    expect(get(reported, `/scheduleBPartIShowsAccruedRows`).get).toBe(false);
    expect(get(reported, `/scheduleBPartIRow0Payer`).get).toBe(`First National`);
    expect(val(reported, `/scheduleBPartIRow0Amount`)).toBe(`1000.00`);
    expect(get(reported, `/scheduleBPartIRow1Payer`).get).toBe(`Treasury Direct`);
    expect(val(reported, `/scheduleBPartIRow1Amount`)).toBe(`2400.00`);
    expect(get(reported, `/scheduleBPartIRow2Payer`).get).toBe(`Subtotal`);
    expect(val(reported, `/scheduleBPartIRow2Amount`)).toBe(`3400.00`);
    expect(val(reported, `/interestIncomeBeforeNominee`)).toBe(`3400.00`);
    expect(get(reported, `/scheduleBPartIRow3Payer`).get).toBe(`U.S. Savings Bond Interest Previously Reported`);
    expect(val(reported, `/scheduleBPartIRow3Amount`)).toBe(`-1600.00`);
    expect(val(reported, `/interestIncome`)).toBe(`1800.00`);
    expect(val(reported, `/taxExemptInterest`)).toBe(`0.00`);
    expect(val(reported, `/taxExemptInterest`)).toBe(val(direct, `/taxExemptInterest`));
    for (const line of [`/interestIncome`, `/agi`, `/taxableIncome`, `/tentativeTaxFromTaxableIncome`]) {
      expect(val(reported, line), line).toBe(val(direct, line));
    }
  });

  it(`prints the savings bond rows when line 2 is not over $1,500`, ({ task }) => {
    task.meta.testedFactPaths = [
      KO,
      `/requiresScheduleB`,
      `/requiresScheduleBForInterest`,
      `/requiresScheduleBForSavingsBondInterestPreviouslyReported`,
      `/scheduleBPartIShowsSavingsBondRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 800, ...answeredNo, savings: true, savingsAmount: `200` }]),
    });
    expect(val(g, `/interestIncome`)).toBe(`600.00`);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForSavingsBondInterestPreviouslyReported`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(true);
    expect(val(g, `/scheduleBPartIRow0Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).get).toBe(`Subtotal`);
    expect(val(g, `/scheduleBPartIRow1Amount`)).toBe(`800.00`);
    expect(get(g, `/scheduleBPartIRow2Payer`).get).toBe(`U.S. Savings Bond Interest Previously Reported`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-200.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
  });

  it(`rounds the previously reported total, not each form`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/totalSavingsBondInterestPreviouslyReported`,
      `/totalSavingsBondInterestPreviouslyReportedRounded`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `0`, box3: 1000, ...answeredNo, savings: true, savingsAmount: `10.40`, payer: `Payer 1` },
        { id: i2, box1: `0`, box3: 1000, ...answeredNo, savings: true, savingsAmount: `10.40`, payer: `Payer 2` },
      ]),
    });
    expect(val(g, `/totalSavingsBondInterestPreviouslyReported`)).toBe(`20.80`);
    expect(val(g, `/totalSavingsBondInterestPreviouslyReportedRounded`)).toBe(`21.00`);
    expect(val(g, `/interestIncome`)).toBe(`1979.00`);
    expect(get(g, KO).get).toBe(false);
  });

  it(`stops an amount greater than box 3`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReportedOverBox3`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 2400, ...answeredNo, savings: true, savingsAmount: `2401` }]),
    });
    expect(get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(true);
    stopped(g);
  });

  it(`an amount equal to box 3 does not stop`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReportedOverBox3`,
      `/interestIncome`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `1000`, box3: 2400, ...answeredNo, savings: true, savingsAmount: `2400` }]),
    });
    expect(get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`1000.00`);
    expect(val(g, `/scheduleBPartIRow2Amount`)).toBe(`-2400.00`);
  });

  it(`stops any previously reported amount on a Pennsylvania full-year return and leaves PA line 2 gross`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [
      `/stateReturnComputed`,
      `/paInterestFullYear`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build({
      ...state(`pa`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `1000`, box3: 0, ...answeredNo, payer: `First National` },
        {
          id: i2,
          box1: `0`,
          box3: 2400,
          ...answeredNo,
          savings: true,
          savingsAmount: `1600`,
          payer: `Treasury Direct`,
        },
      ]),
    });
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    // PA-40 line 2 removes all of box 3. It does not subtract the $1,600 again. The bank interest remains.
    expect(val(g, `/paInterestFullYear`)).toBe(`1000.00`);
    stopped(g, i2);
  });

  it(`stops any previously reported amount on a North Carolina return`, ({ task }) => {
    task.meta.testedFactPaths = [`/stateReturnComputed`, `/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`nc`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 2400, ...answeredNo, savings: true, savingsAmount: `1600` }]),
    });
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    stopped(g);
  });

  it(`stops when the same form has both a nominee amount and a previously reported amount`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        {
          id: i1,
          box1: `2000`,
          box3: 2400,
          nominee: true,
          nomineeAmount: `100`,
          accrued: false,
          savings: true,
          savingsAmount: `1600`,
        },
      ]),
    });
    expect(get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(false);
    stopped(g);
  });

  it(`stops when the same form has both an accrued amount and a previously reported amount`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        {
          id: i1,
          box1: `2000`,
          box3: 2400,
          nominee: false,
          accrued: true,
          accruedAmount: `100`,
          savings: true,
          savingsAmount: `1600`,
        },
      ]),
    });
    stopped(g);
  });

  it(`stops when one form is a nominee and another has savings bond interest previously reported`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleBPartIShowsNomineeRows`, `/scheduleBPartIShowsSavingsBondRows`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `2000`, box3: 0, nominee: true, nomineeAmount: `100`, accrued: false, payer: `Nominee Bank` },
        {
          id: i2,
          box1: `0`,
          box3: 2400,
          ...answeredNo,
          savings: true,
          savingsAmount: `1600`,
          payer: `Treasury Direct`,
        },
      ]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsNomineeRows`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
  });

  it(`stops when one form has accrued interest and another has savings bond interest previously reported`, ({
    task,
  }) => {
    task.meta.testedFactPaths = [`/scheduleBPartIShowsAccruedRows`, `/scheduleBPartIShowsSavingsBondRows`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `2000`, box3: 0, nominee: false, accrued: true, accruedAmount: `100`, payer: `Bond Bank` },
        {
          id: i2,
          box1: `0`,
          box3: 2400,
          ...answeredNo,
          savings: true,
          savingsAmount: `1600`,
          payer: `Treasury Direct`,
        },
      ]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsAccruedRows`).get).toBe(true);
    expect(get(g, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
  });

  it(`keeps amortizable bond premium knocked out`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutHasBonds`, `/flowIsKnockedOut`, KO];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([
        { id: i1, box1: `0`, box3: 2400, ...answeredNo, savings: true, savingsAmount: `100`, bondPremium: `10` },
      ]),
    });
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`stops when 13 payer rows leave no room, and prints when 12 fit`, ({ task }) => {
    task.meta.testedFactPaths = [`/scheduleBPartISavingsBondRowsDoNotFit`, `/scheduleBPartIEntryCount`, KO];
    const forms = (count: number) =>
      Array.from({ length: count }, (_, n) => ({
        id: idFor(n + 1),
        box1: n === 0 ? `0` : `100`,
        box3: n === 0 ? 100 : 0,
        payer: `Payer ${n + 1}`,
        ...answeredNo,
        savings: n === 0 ? true : undefined,
        savingsAmount: n === 0 ? `10` : undefined,
      }));
    const thirteen = build({ ...state(`fl`), ...wages(50000), ...interest(forms(13)) });
    const twelve = build({ ...state(`fl`), ...wages(50000), ...interest(forms(12)) });
    expect(val(thirteen, `/scheduleBPartIEntryCount`)).toBe(`13`);
    expect(get(thirteen, `/scheduleBPartISavingsBondRowsDoNotFit`).get).toBe(true);
    stopped(thirteen);
    expect(val(twelve, `/scheduleBPartIEntryCount`)).toBe(`12`);
    expect(get(twelve, `/scheduleBPartISavingsBondRowsDoNotFit`).get).toBe(false);
    expect(get(twelve, KO).get).toBe(false);
    expect(get(twelve, `/scheduleBPartIRow12Payer`).get).toBe(`Subtotal`);
    expect(get(twelve, `/scheduleBPartIRow13Payer`).get).toBe(`U.S. Savings Bond Interest Previously Reported`);
    expect(val(twelve, `/scheduleBPartIRow13Amount`)).toBe(`-10.00`);
    expect(val(twelve, `/interestIncome`)).toBe(`1190.00`);
  });

  it(`a $0 previously reported amount does not stop and does not print the rows`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/hasSavingsBondInterestPreviouslyReportedAmount`,
      `/scheduleBPartIShowsSavingsBondRows`,
      `/requiresScheduleBForSavingsBondInterestPreviouslyReported`,
      `/interestIncome`,
      KO,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 2400, ...answeredNo, savings: true, savingsAmount: `0` }]),
    });
    expect(val(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedAmount`)).toBe(`0.00`);
    expect(get(g, `/interestReports/#${i1}/hasSavingsBondInterestPreviouslyReportedAmount`).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(false);
    expect(get(g, `/requiresScheduleBForSavingsBondInterestPreviouslyReported`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(val(g, `/interestIncome`)).toBe(`2400.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).complete).toBe(false);
  });

  it(`a blank previously reported amount is incomplete, not $0`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/writableSavingsBondInterestPreviouslyReported`,
      `/interestReports/*/savingsBondInterestPreviouslyReportedAmount`,
      `/interestReports/*/isComplete`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
      `/scheduleBPartIShowsSavingsBondRows`,
      `/interestIncome`,
    ];
    const g = build({
      ...state(`fl`),
      ...wages(50000),
      ...interest([{ id: i1, box1: `0`, box3: 2400, ...answeredNo, savings: true }]),
    });
    const writable = get(g, `/interestReports/#${i1}/writableSavingsBondInterestPreviouslyReported`);
    const amount = get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedAmount`);
    expect(writable.complete).toBe(false);
    expect(amount.complete).toBe(false);
    expect(get(g, `/interestReports/#${i1}/isComplete`).get).toBe(false);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/scheduleBPartIShowsSavingsBondRows`).get).toBe(false);
    expect(get(g, `/interestIncome`).complete).toBe(false);
  });

  it(`editing box 3 from $500 to $300 makes a stored $400 previously reported amount stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/savingsBondInterestPreviouslyReportedOverBox3`, KO];
    const { factGraph } = setupFactGraph(
      shell({
        ...state(`fl`),
        ...wages(50000),
        ...interest([{ id: i1, box1: `1000`, box3: 500, ...answeredNo, savings: true, savingsAmount: `400` }]),
      })
    );
    expect(get(factGraph, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(false);
    expect(get(factGraph, KO).get).toBe(false);
    factGraph.set(
      Path.concretePath(`/interestReports/*/writableInterestOnGovernmentBonds`, i1),
      DollarFactory(`300.00`).right
    );
    factGraph.save();
    expect(get(factGraph, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(true);
    expect(get(factGraph, KO).get).toBe(true);
  });
});
