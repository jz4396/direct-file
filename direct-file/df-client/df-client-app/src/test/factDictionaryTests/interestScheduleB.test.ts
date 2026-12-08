// #144: Form 1099-INT amounts that Schedule B (Form 1040) Part I reports on line 1 and then subtracts below a
// subtotal before line 2. Instructions for Schedule B (Form 1040) (2025) https://www.irs.gov/pub/irs-pdf/i1040sb.pdf
// p. 1, Line 1, Nominees: "Below this subtotal, enter “Nominee Distribution” and show the total interest you received
// as a nominee. Subtract this amount from the subtotal and enter the result on line 2." p. 2, Accrued interest:
// "follow the rules earlier under Nominees to see how to report the accrued interest. But identify the amount to be
// subtracted as “Accrued Interest.”" Pub. 550 (2025) https://www.irs.gov/pub/irs-pdf/p550.pdf p. 25: "Below the
// subtotal, enter “U.S. Savings Bond Interest Previously Reported” and enter amounts previously reported or interest
// accrued before you received the bond." A nominee amount that is part of box 1 is subtracted (#86,
// interestNominee.test.ts). A supported accrued amount is subtracted as "Accrued Interest"
// (interestAccrued.test.ts). A supported savings-bond amount previously reported is subtracted
// (interestSavingsBond.test.ts). An amount greater than box 3 still stops the return. Box 3 greater than $0 on a
// nominee or accrued form still stops it. OID Adjustment is not collected. ABP Adjustment still stops
// (/flowKnockoutHasBonds).
import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { createBooleanWrapper, createCollectionWrapper, createDollarWrapper } from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import { submissionBlockingFacts } from '../../fact-dictionary/generated/submissionBlockingFacts.js';
import { baseFilerData, singleFilerData } from '../testData.js';

type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);

const i1 = `7d4b70b2-5e80-46be-a387-24d22e6fad46`;
const i2 = `8e5c81c3-6f91-47cf-b498-35e33f7abe57`;
const KO = `/flowKnockoutInterestScheduleBSubtraction`;

type Answers = {
  nominee?: boolean;
  nomineeAmount?: string;
  accrued?: boolean;
  accruedAmount?: string;
  savingsBond?: boolean;
  savingsAmount?: string;
  box3?: number;
  box1?: string;
};
const report = (id: string, a: Answers) => ({
  [`/interestReports/#${id}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${id}/writable1099Amount`]: createDollarWrapper(a.box1 ?? `500`),
  [`/interestReports/#${id}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`${a.box3 ?? 0}`),
  ...(a.nominee === undefined
    ? {}
    : { [`/interestReports/#${id}/receivedAsNominee`]: createBooleanWrapper(a.nominee) }),
  ...(a.nomineeAmount === undefined
    ? {}
    : { [`/interestReports/#${id}/writableNomineeInterest`]: createDollarWrapper(a.nomineeAmount) }),
  ...(a.accrued === undefined
    ? {}
    : { [`/interestReports/#${id}/paidAccruedInterest`]: createBooleanWrapper(a.accrued) }),
  ...(a.accruedAmount === undefined
    ? {}
    : { [`/interestReports/#${id}/writableAccruedInterest`]: createDollarWrapper(a.accruedAmount) }),
  ...(a.savingsBond === undefined
    ? {}
    : { [`/interestReports/#${id}/savingsBondInterestPreviouslyReported`]: createBooleanWrapper(a.savingsBond) }),
  ...(a.savingsAmount === undefined
    ? {}
    : {
        [`/interestReports/#${id}/writableSavingsBondInterestPreviouslyReported`]: createDollarWrapper(a.savingsAmount),
      }),
});
const build = (...reports: [string, Answers][]) =>
  setupFactGraph({
    ...baseFilerData,
    ...singleFilerData,
    '/excludesInterestOnEducationSavingsBonds': createBooleanWrapper(false),
    '/interestReports': createCollectionWrapper(reports.map(([id]) => id)),
    ...Object.assign({}, ...reports.map(([id, a]) => report(id, a))),
  }).factGraph;

const allNo: Answers = { nominee: false, accrued: false, savingsBond: false, box3: 200 };

describe(`#144 Schedule B Part I subtraction knockouts (1099-INT)`, () => {
  it(`is a submission-blocking fact listed in /flowIsKnockedOut`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    expect(submissionBlockingFacts).toContain(KO);
  });
  it(`a supported nominee amount does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/receivedAsNominee`,
      `/interestReports/*/nomineeInterest`,
      `/interestReports/*/hasScheduleBSubtraction`,
      KO,
    ];
    const g = build([i1, { nominee: true, nomineeAmount: `100`, accrued: false, savingsBond: false, box3: 0 }]);
    expect(get(g, `/interestReports/#${i1}/nomineeInterest`).get.toString()).toBe(`100.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });
  it(`box 3 on a nominee form still stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build([i1, { ...allNo, nominee: true, nomineeAmount: `100` }]);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
  it(`a supported accrued amount does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/paidAccruedInterest`, `/interestReports/*/accruedInterest`, KO];
    const g = build([i1, { nominee: false, accrued: true, accruedAmount: `100`, savingsBond: false, box3: 0 }]);
    expect(get(g, `/interestReports/#${i1}/accruedInterest`).get.toString()).toBe(`100.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });
  it(`box 3 on an accrued-interest form still stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/paidAccruedInterest`, KO];
    const g = build([i1, { ...allNo, accrued: true, accruedAmount: `100` }]);
    expect(get(g, KO).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
  it(`a supported savings bond amount does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/interestReports/*/savingsBondInterestPreviouslyReported`,
      `/interestReports/*/savingsBondInterestPreviouslyReportedAmount`,
      KO,
      `/interestIncome`,
    ];
    const g = build([i1, { ...allNo, savingsBond: true, savingsAmount: `100`, box3: 200 }]);
    expect(get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedAmount`).get.toString()).toBe(`100.00`);
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`600.00`);
  });
  it(`a savings bond amount greater than box 3 stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/savingsBondInterestPreviouslyReportedOverBox3`, KO];
    const g = build([i1, { ...allNo, savingsBond: true, savingsAmount: `201`, box3: 200 }]);
    expect(get(g, `/interestReports/#${i1}/savingsBondInterestPreviouslyReportedOverBox3`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });
  it(`a supported accrued amount on the second of two 1099-INTs does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/interestIncome`];
    const g = build(
      [i1, { nominee: false, accrued: false, box3: 0 }],
      [i2, { nominee: false, accrued: true, accruedAmount: `100`, box3: 0 }]
    );
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/interestIncome`).get.toString()).toBe(`900.00`);
  });
  it(`an accrued amount greater than box 1 on the second form stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    const g = build(
      [i1, { nominee: false, accrued: false, box3: 0 }],
      [i2, { nominee: false, accrued: true, accruedAmount: `501`, box3: 0 }]
    );
    expect(get(g, `/interestReports/#${i1}/hasScheduleBSubtraction`).get).toBe(false);
    expect(get(g, `/interestReports/#${i2}/hasScheduleBSubtraction`).get).toBe(true);
    expect(get(g, KO).get).toBe(true);
  });
  it(`all No does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasScheduleBSubtraction`, KO];
    const g = build([i1, allNo], [i2, { nominee: false, accrued: false, box3: 0 }]);
    expect(get(g, KO).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });
  it(`box 3 decides whether the savings bond question is asked`, ({ task }) => {
    task.meta.testedFactPaths = [`/interestReports/*/hasInterestOnGovernmentBonds`];
    const g = build([i1, { box3: 200 }], [i2, { box3: 0 }]);
    expect(get(g, `/interestReports/#${i1}/hasInterestOnGovernmentBonds`).get).toBe(true);
    expect(get(g, `/interestReports/#${i2}/hasInterestOnGovernmentBonds`).get).toBe(false);
  });
  it(`no interest reports does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO];
    const g = setupFactGraph({ ...baseFilerData, ...singleFilerData }).factGraph;
    expect(get(g, KO).get).toBe(false);
  });
});
