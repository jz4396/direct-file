import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createTinWrapper,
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
 * #93 slice 11. Full-year New Jersey resident, W-2 wages only, Form NJ-1040.
 * Spec: https://github.com/jz4396/direct-file/issues/93#issuecomment-7256845336
 * The tax base is W-2 box 16, rounded once on the total.
 * Line 42 under $100,000 uses the tax table at the row midpoint. A row is at least the low
 * amount and less than the high amount. $100,000 or more uses the tax rate schedule.
 * The married filing jointly band over $70,000 and not over $80,000 subtracts $1,155.00.
 * The printed schedule says $1,154.50. That band is not used on the schedule path.
 * Line 43 is zero when line 29 is at or under the filing threshold.
 */
type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
const spouseW2Id = `559c03d1-af4a-447f-96aa-d19397048a55`;
const secondW2Id = `6b1c03d1-af4a-447f-96aa-d19397048a66`;
const noW2 = Object.fromEntries(
  Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
);

const cents = (amount: string | number) => {
  const text = String(amount);
  if (!text.includes(`.`)) return `${text}.00`;
  const [whole, frac] = text.split(`.`);
  return `${whole}.${frac.padEnd(2, `0`)}`;
};

const screeners = {
  '/njResidencyStatus': createEnumWrapper(`fullYear`, `/njResidencyOptions`),
  '/njHasCivilUnion': createBooleanWrapper(false),
  '/njIsVeteranOrDisabled': createBooleanWrapper(false),
  '/njHasDeductions': createBooleanWrapper(false),
  '/njHasPropertyTax': createBooleanWrapper(false),
  '/njLackedCoverage': createBooleanWrapper(false),
  '/njHasUseTax': createBooleanWrapper(false),
  '/njHasUnmodeledCredits': createBooleanWrapper(false),
  '/njHasTaxPaidOtherState': createBooleanWrapper(false),
  '/soldCapitalAssets': createBooleanWrapper(false),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0001` }),
  [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0002` }),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
};

const w2 = (
  wages: string | number,
  withheld: string | number,
  state?: `sameState` | `differentState`,
  filer: string = primaryFilerId,
  id: string = w2Id,
  medicare?: string | number
) => ({
  ...makeW2Data(Number(wages), id, filer),
  [`/formW2s/#${id}/writableWages`]: createDollarWrapper(cents(wages)),
  ...(state ? { [`/formW2s/#${id}/writableState`]: createEnumWrapper(state, `/incomeFormStateOptions`) } : {}),
  [`/formW2s/#${id}/writableStateWages`]: createDollarWrapper(cents(wages)),
  [`/formW2s/#${id}/writableStateWithholding`]: createDollarWrapper(cents(withheld)),
  ...(medicare === undefined
    ? {}
    : { [`/formW2s/#${id}/writableMedicareWages`]: createDollarWrapper(cents(medicare)) }),
});

const jointW2s = (primary: [number, number], spouse: [number, number]) => ({
  ...w2(primary[0], primary[1], `sameState`, primaryFilerId, w2Id),
  ...w2(spouse[0], spouse[1], `sameState`, spouseId, spouseW2Id),
  '/formW2s': createCollectionWrapper([w2Id, spouseW2Id]),
});

const build = (status: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
  setupFactGraph({
    ...noW2,
    ...baseFilerData,
    ...status,
    ...screeners,
    '/njCountyCode': { $type: `gov.irs.factgraph.persisters.StringWrapper`, item: `0252` },
    '/filerResidenceAndIncomeState': createEnumWrapper(`nj`, `/scopedStateOptions`),
    ...w2(60000, 1900, `sameState`),
    ...extra,
  }).factGraph;

const KOS = [
  `/flowKnockoutNjPartYearOrNonresident`,
  `/flowKnockoutNjFilingStatus`,
  `/flowKnockoutNjW2NotNewJersey`,
  `/flowKnockoutNjOtherStateOrLocal`,
  `/flowKnockoutNjOtherFederalIncome`,
  `/flowKnockoutNjDependents`,
  `/flowKnockoutNjAgeBlindVeteranOrDisabled`,
  `/flowKnockoutNjClaimedAsDependent`,
  `/flowKnockoutNjDeductions`,
  `/flowKnockoutNjPropertyTax`,
  `/flowKnockoutNjHealthCoverage`,
  `/flowKnockoutNjEarnedIncomeCredit`,
  `/flowKnockoutNjExcessPayroll`,
  `/flowKnockoutNjUseTax`,
  `/flowKnockoutNjUnderpaymentInterest`,
  `/flowKnockoutNjCredits`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

describe(`NJ-1040 full-year resident, W-2 wages only (#93 slice 11)`, () => {
  it(`T1 single: line 13 1,000; line 42 59,000; line 43 1,769; refund 131`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine15`, `/njLine42`, `/njLine43`, `/njLine80`];
    const g = build(singleFilerData);
    expect(get(g, `/livedInNj`).get).toBe(true);
    expect(get(g, `/stateReturnIsNj`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/njLine6`)).toBe(`1000.00`);
    expect(val(g, `/njLine13`)).toBe(`1000.00`);
    expect(val(g, `/njLine15`)).toBe(`60000.00`);
    expect(val(g, `/njLine29`)).toBe(`60000.00`);
    expect(val(g, `/njLine42`)).toBe(`59000.00`);
    expect(val(g, `/njTaxMidpoint`)).toBe(`59025.00`);
    // Row 59,000–59,050. Midpoint 59,025: 5.525% × 59,025 − 1,492.50 = 1,768.63125, half-up 1,769.
    expect(val(g, `/njLine43`)).toBe(`1769.00`);
    expect(val(g, `/njLine50`)).toBe(`1769.00`);
    expect(val(g, `/njLine55`)).toBe(`1900.00`);
    expect(val(g, `/njLine79`)).toBe(`0.00`);
    expect(val(g, `/njLine80`)).toBe(`131.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`1769.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`1900.00`);
    expect(val(g, `/stateRefund`)).toBe(`131.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`T2 joint: line 42 148,000; line 43 5,402; refund 98`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine42`, `/njLine43`, `/njLine80`];
    const g = build(mfjFilerData, jointW2s([90000, 3000], [60000, 2500]));
    expect(val(g, `/njLine6`)).toBe(`2000.00`);
    expect(val(g, `/njLine15`)).toBe(`150000.00`);
    expect(val(g, `/njLine42`)).toBe(`148000.00`);
    expect(get(g, `/njUsesTable`).get).toBe(false);
    // Schedule: 5.525% × 148,000 − 2,775.00 = 5,402 exactly.
    expect(val(g, `/njLine43`)).toBe(`5402.00`);
    expect(val(g, `/njLine55`)).toBe(`5500.00`);
    expect(val(g, `/njLine80`)).toBe(`98.00`);
    expect(val(g, `/njLine79`)).toBe(`0.00`);
    expect(val(g, `/stateRefund`)).toBe(`98.00`);
    clear(g);
  });

  it(`T3 joint table: line 42 46,000; line 43 735; owed 35`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine42`, `/njLine43`, `/njLine79`];
    const g = build(mfjFilerData, jointW2s([40000, 400], [8000, 300]));
    expect(val(g, `/njLine15`)).toBe(`48000.00`);
    expect(val(g, `/njLine42`)).toBe(`46000.00`);
    expect(val(g, `/njTaxMidpoint`)).toBe(`46025.00`);
    // Row 46,000–46,050. Midpoint 46,025: 1.75% × 46,025 − 70.00 = 735.4375, half-up 735.
    expect(val(g, `/njLine43`)).toBe(`735.00`);
    expect(val(g, `/njLine55`)).toBe(`700.00`);
    expect(val(g, `/njLine79`)).toBe(`35.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`35.00`);
    clear(g);
  });

  it(`T4 single: line 42 399,000; line 43 23,290; owed 1,290`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine42`, `/njLine43`, `/njLine79`];
    const g = build(singleFilerData, w2(400000, 22000, `sameState`));
    expect(val(g, `/njLine42`)).toBe(`399000.00`);
    expect(get(g, `/njUsesTable`).get).toBe(false);
    // 6.37% × 399,000 − 2,126.25 = 23,290.05, half-up 23,290.
    expect(val(g, `/njLine43`)).toBe(`23290.00`);
    expect(val(g, `/njLine79`)).toBe(`1290.00`);
  });

  it(`T4b joint: line 42 1,248,000 rounds 99,317.50 half up to 99,318`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine42`, `/njLine43`];
    const g = build(mfjFilerData, jointW2s([1000000, 0], [250000, 0]));
    expect(val(g, `/njLine42`)).toBe(`1248000.00`);
    // 10.75% × 1,248,000 − 34,842.50 = 99,317.50, half-up 99,318.
    expect(val(g, `/njLine43`)).toBe(`99318.00`);
  });

  it(`T5 boundary: line 42 of 100,000 uses the schedule and 99,999 uses the table`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine42`, `/njLine43`];
    const schedule = build(singleFilerData, w2(101000, 0, `sameState`));
    expect(val(schedule, `/njLine42`)).toBe(`100000.00`);
    expect(get(schedule, `/njUsesTable`).get).toBe(false);
    // 6.37% × 100,000 − 2,126.25 = 4,243.75, half-up 4,244.
    expect(val(schedule, `/njLine43`)).toBe(`4244.00`);
    const table = build(singleFilerData, w2(100999, 0, `sameState`));
    expect(val(table, `/njLine42`)).toBe(`99999.00`);
    expect(get(table, `/njUsesTable`).get).toBe(true);
    expect(val(table, `/njTaxMidpoint`)).toBe(`99975.00`);
    // Row 99,950–100,000. Midpoint 99,975: 6.37% × 99,975 − 2,126.25 = 4,242.1575, half-up 4,242.
    expect(val(table, `/njLine43`)).toBe(`4242.00`);
  });

  it(`T6 filing threshold: tax is zero at the threshold and starts on the next dollar`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine29`, `/njLine43`];
    const singleZero = build(singleFilerData, w2(10000, 150, `sameState`));
    expect(val(singleZero, `/njLine29`)).toBe(`10000.00`);
    expect(val(singleZero, `/njLine43`)).toBe(`0.00`);
    expect(val(singleZero, `/njLine80`)).toBe(`150.00`);
    const singleTax = build(singleFilerData, w2(10001, 0, `sameState`));
    expect(val(singleTax, `/njLine42`)).toBe(`9001.00`);
    expect(val(singleTax, `/njTaxMidpoint`)).toBe(`9025.00`);
    // Row 9,000–9,050. Midpoint 9,025: 1.4% × 9,025 = 126.35, half-up 126.
    expect(val(singleTax, `/njLine43`)).toBe(`126.00`);
    const jointZero = build(mfjFilerData, jointW2s([12000, 0], [8000, 0]));
    expect(val(jointZero, `/njLine29`)).toBe(`20000.00`);
    expect(val(jointZero, `/njLine43`)).toBe(`0.00`);
    const jointTax = build(mfjFilerData, jointW2s([12001, 0], [8000, 0]));
    expect(val(jointTax, `/njLine42`)).toBe(`18001.00`);
    expect(val(jointTax, `/njTaxMidpoint`)).toBe(`18025.00`);
    // Row 18,000–18,050. Midpoint 18,025: 1.4% × 18,025 = 252.35, half-up 252.
    expect(val(jointTax, `/njLine43`)).toBe(`252.00`);
  });

  it(`T7 table rows match the schedule at the midpoint, including the $1,155.00 band`, ({ task }) => {
    task.meta.testedFactPaths = [`/njRoundedTax`, `/njLine43`];
    const low = build(singleFilerData, w2(0, 0, `sameState`));
    expect(val(low, `/njLine42`)).toBe(`0.00`);
    expect(val(low, `/njTaxMidpoint`)).toBe(`25.00`);
    // Midpoint 25: 1.4% × 25 = 0.35, half-up 0. Line 43 is still zero because line 29 is under the threshold.
    expect(val(low, `/njRoundedTax`)).toBe(`0.00`);
    expect(val(low, `/njLine43`)).toBe(`0.00`);
    const lowJoint = build(mfjFilerData, jointW2s([0, 0], [0, 0]));
    expect(val(lowJoint, `/njRoundedTax`)).toBe(`0.00`);
    const fifty = build(singleFilerData, w2(1075, 0, `sameState`));
    expect(val(fifty, `/njLine42`)).toBe(`75.00`);
    expect(val(fifty, `/njTaxMidpoint`)).toBe(`75.00`);
    // Midpoint 75: 1.4% × 75 = 1.05, half-up 1. Line 43 stays zero under the filing threshold.
    expect(val(fifty, `/njRoundedTax`)).toBe(`1.00`);
    expect(val(fifty, `/njLine43`)).toBe(`0.00`);
    const fiftyJoint = build(mfjFilerData, jointW2s([1075, 0], [1000, 0]));
    expect(val(fiftyJoint, `/njLine42`)).toBe(`75.00`);
    expect(val(fiftyJoint, `/njRoundedTax`)).toBe(`1.00`);
    const jointBand = build(mfjFilerData, jointW2s([33850, 0], [8000, 0]));
    expect(val(jointBand, `/njLine42`)).toBe(`39850.00`);
    expect(val(jointBand, `/njTaxMidpoint`)).toBe(`39875.00`);
    // Row 39,850–39,900. Midpoint 39,875: 1.75% × 39,875 − 70 = 627.8125, half-up 628.
    expect(val(jointBand, `/njLine43`)).toBe(`628.00`);
    const singleBand = build(singleFilerData, w2(40850, 0, `sameState`));
    expect(val(singleBand, `/njLine42`)).toBe(`39850.00`);
    // Midpoint 39,875: 3.5% × 39,875 − 682.50 = 713.125, half-up 713.
    expect(val(singleBand, `/njLine43`)).toBe(`713.00`);
    const table1155 = build(mfjFilerData, jointW2s([64100, 0], [8000, 0]));
    expect(val(table1155, `/njLine42`)).toBe(`70100.00`);
    expect(val(table1155, `/njTaxMidpoint`)).toBe(`70125.00`);
    // Midpoint 70,125: 3.5% × 70,125 − 1,155.00 = 1,299.375, half-up 1,299.
    // The printed $1,154.50 subtraction would be 1,299.875 and would round to 1,300.
    expect(val(table1155, `/njLine43`)).toBe(`1299.00`);
    const top = build(singleFilerData, w2(100950, 0, `sameState`));
    expect(val(top, `/njLine42`)).toBe(`99950.00`);
    expect(val(top, `/njLine43`)).toBe(`4242.00`);
  });

  it(`T8 underpayment interest stops above $400 when withholding is under 80 percent`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine67`, `/flowKnockoutNjUnderpaymentInterest`];
    const fires = build(singleFilerData, w2(60000, 1368, `sameState`));
    expect(val(fires, `/njLine43`)).toBe(`1769.00`);
    expect(val(fires, `/njLine67`)).toBe(`401.00`);
    expect(get(fires, `/flowKnockoutNjUnderpaymentInterest`).get).toBe(true);
    const clears = build(singleFilerData, w2(60000, 1369, `sameState`));
    expect(val(clears, `/njLine67`)).toBe(`400.00`);
    expect(get(clears, `/flowKnockoutNjUnderpaymentInterest`).get).toBe(false);
    const jointFires = build(mfjFilerData, {
      ...w2(90000, 4321, `sameState`, primaryFilerId, w2Id),
      ...w2(60000, 0, `sameState`, spouseId, spouseW2Id),
      '/formW2s': createCollectionWrapper([w2Id, spouseW2Id]),
    });
    expect(val(jointFires, `/njLine43`)).toBe(`5402.00`);
    expect(val(jointFires, `/njLine55`)).toBe(`4321.00`);
    expect(get(jointFires, `/flowKnockoutNjUnderpaymentInterest`).get).toBe(true);
    const jointClears = build(mfjFilerData, {
      ...w2(90000, 4322, `sameState`, primaryFilerId, w2Id),
      ...w2(60000, 0, `sameState`, spouseId, spouseW2Id),
      '/formW2s': createCollectionWrapper([w2Id, spouseW2Id]),
    });
    expect(val(jointClears, `/njLine55`)).toBe(`4322.00`);
    expect(get(jointClears, `/flowKnockoutNjUnderpaymentInterest`).get).toBe(false);
  });

  it(`T9 rounding is once on the total, and the table uses the rounded line 42`, ({ task }) => {
    task.meta.testedFactPaths = [`/njLine15`, `/njLine55`, `/njLine43`];
    const g = build(singleFilerData, {
      ...w2(`20000.50`, `600.50`, `sameState`, primaryFilerId, w2Id),
      ...w2(`20000.50`, `600.49`, `sameState`, primaryFilerId, secondW2Id),
      '/formW2s': createCollectionWrapper([w2Id, secondW2Id]),
    });
    // 20,000.50 + 20,000.50 = 40,001. Rounding each box first would be 40,002.
    expect(val(g, `/njLine15`)).toBe(`40001.00`);
    // 600.50 + 600.49 = 1,200.99, half-up 1,201.
    expect(val(g, `/njLine55`)).toBe(`1201.00`);
    expect(val(g, `/njLine42`)).toBe(`39001.00`);
    expect(val(g, `/njTaxMidpoint`)).toBe(`39025.00`);
    // Row 39,000–39,050. Midpoint 39,025: 3.5% × 39,025 − 682.50 = 683.375, half-up 683.
    expect(val(g, `/njLine43`)).toBe(`683.00`);
  });

  it(`T10 stops for the earned income credit, excess payroll tax, and the yes-or-no screeners`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutNjEarnedIncomeCredit`, `/flowKnockoutNjExcessPayroll`];
    const young = build(singleFilerData, {
      ...w2(12000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`2003-06-15`),
    });
    expect(get(young, `/flowKnockoutNjEarnedIncomeCredit`).get).toBe(true);
    const atLimit = build(singleFilerData, {
      ...w2(19540, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`2003-06-15`),
    });
    expect(get(atLimit, `/flowKnockoutNjEarnedIncomeCredit`).get).toBe(false);
    const older = build(singleFilerData, {
      ...w2(12000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1996-06-15`),
    });
    expect(Number(val(older, `/earnedIncomeCredit`))).toBeGreaterThan(0);
    expect(get(older, `/flowKnockoutNjEarnedIncomeCredit`).get).toBe(true);

    const excess = build(singleFilerData, {
      ...w2(30000, 0, `sameState`, primaryFilerId, w2Id, 30000),
      ...w2(20000, 0, `sameState`, primaryFilerId, secondW2Id, 20000),
      '/formW2s': createCollectionWrapper([w2Id, secondW2Id]),
    });
    expect(get(excess, `/flowKnockoutNjExcessPayroll`).get).toBe(true);
    const underBase = build(singleFilerData, {
      ...w2(25000, 0, `sameState`, primaryFilerId, w2Id, 25000),
      ...w2(18000, 0, `sameState`, primaryFilerId, secondW2Id, 18000),
      '/formW2s': createCollectionWrapper([w2Id, secondW2Id]),
    });
    expect(get(underBase, `/flowKnockoutNjExcessPayroll`).get).toBe(false);
    const oneForm = build(singleFilerData, w2(50000, 0, `sameState`, primaryFilerId, w2Id, 50000));
    expect(get(oneForm, `/flowKnockoutNjExcessPayroll`).get).toBe(false);

    const otherState = build(singleFilerData, { '/njHasTaxPaidOtherState': createBooleanWrapper(true) });
    expect(get(otherState, `/flowKnockoutNjOtherStateOrLocal`).get).toBe(true);
    const property = build(singleFilerData, { '/njHasPropertyTax': createBooleanWrapper(true) });
    expect(get(property, `/flowKnockoutNjPropertyTax`).get).toBe(true);
    const coverage = build(singleFilerData, { '/njLackedCoverage': createBooleanWrapper(true) });
    expect(get(coverage, `/flowKnockoutNjHealthCoverage`).get).toBe(true);
    const below = build(singleFilerData, {
      ...w2(10000, 0, `sameState`),
      '/njHasPropertyTax': createBooleanWrapper(true),
    });
    expect(get(below, `/flowKnockoutNjPropertyTax`).get).toBe(false);
  });

  it(`a Florida return leaves every New Jersey stop complete and false`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
      ...w2(60000, 1900, `sameState`),
    }).factGraph;
    expect(get(g, `/stateReturnIsNj`).get).toBe(false);
    clear(g);
  });
});
