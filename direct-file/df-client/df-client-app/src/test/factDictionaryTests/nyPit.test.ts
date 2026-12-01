import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import {
  createBooleanWrapper,
  createCollectionWrapper,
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
 * #93 slice 12. Full-year New York resident, W-2 wages only, Form IT-201.
 * Spec: https://github.com/jz4396/direct-file/issues/93#issuecomment-7280503148
 * Line 1 rounds the sum of box 1 once. Line 38 under $65,000 uses the tax table at the row midpoint.
 * $65,000 or more uses the rate schedule. The printed whole-dollar bases are the 2026 section 601 amounts.
 * Federal AGI rounds each W-2 before summing, so two forms with cents can leave line 19 one dollar from AGI.
 */
type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
const spouseW2Id = `559c03d1-af4a-447f-96aa-d19397048a55`;
const thirdW2Id = `6b1c03d1-af4a-447f-96aa-d19397048a66`;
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
  '/nyResidencyStatus': createEnumWrapper(`fullYear`, `/nyResidencyOptions`),
  '/nyNycResident': createBooleanWrapper(false),
  '/nyMaintainedYonkersQuarters': createBooleanWrapper(false),
  '/nyWorkedInYonkers': createBooleanWrapper(false),
  '/nyHasForeignAccount': createBooleanWrapper(false),
  '/nyItemizes': createBooleanWrapper(false),
  '/nyHasModifications': createBooleanWrapper(false),
  '/nyHasTaxPaidOtherState': createBooleanWrapper(false),
  '/nyHasCredits': createBooleanWrapper(false),
  '/nyHasUseTax': createBooleanWrapper(false),
  '/nyCountyOfResidence': { $type: `gov.irs.factgraph.persisters.StringWrapper`, item: `Albany` },
  '/nySchoolDistrictName': { $type: `gov.irs.factgraph.persisters.StringWrapper`, item: `Albany` },
  '/nySchoolDistrictCode': { $type: `gov.irs.factgraph.persisters.StringWrapper`, item: `123` },
  '/soldCapitalAssets': createBooleanWrapper(false),
  '/receivedDigitalAssets': createBooleanWrapper(false),
  '/disposedDigitalAssets': createBooleanWrapper(false),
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
  id: string = w2Id
) => ({
  ...makeW2Data(Number(wages), id, filer),
  [`/formW2s/#${id}/writableWages`]: createDollarWrapper(cents(wages)),
  ...(state ? { [`/formW2s/#${id}/writableState`]: createEnumWrapper(state, `/incomeFormStateOptions`) } : {}),
  [`/formW2s/#${id}/writableStateWages`]: createDollarWrapper(cents(wages)),
  [`/formW2s/#${id}/writableStateWithholding`]: createDollarWrapper(cents(withheld)),
});

const jointW2s = (primary: [string | number, string | number], spouse: [string | number, string | number]) => ({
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
    '/filerResidenceAndIncomeState': createEnumWrapper(`ny`, `/scopedStateOptions`),
    ...w2(58100, 2600, `sameState`),
    ...extra,
  }).factGraph;

const KOS = [
  `/flowKnockoutNyPartYearOrNonresident`,
  `/flowKnockoutNyFilingStatus`,
  `/flowKnockoutNyNycResident`,
  `/flowKnockoutNyYonkers`,
  `/flowKnockoutNyW2NotNewYork`,
  `/flowKnockoutNyOtherStateOrLocal`,
  `/flowKnockoutNyBox14`,
  `/flowKnockoutNyOtherFederalIncome`,
  `/flowKnockoutNyTips`,
  `/flowKnockoutNyDependents`,
  `/flowKnockoutNyClaimedAsDependent`,
  `/flowKnockoutNyItemizedDeductions`,
  `/flowKnockoutNyModifications`,
  `/flowKnockoutNySupplementalTax`,
  `/flowKnockoutNyEarnedIncomeCredit`,
  `/flowKnockoutNyCreditsAndPayments`,
  `/flowKnockoutNyUseTax`,
  `/flowKnockoutNyUnderpayment`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

describe(`IT-201 full-year resident, W-2 wages only (#93 slice 12)`, () => {
  it(`T1 single: line 33 58,100; line 38 50,100; tax 2,542; refund 58`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine33`, `/nyLine38`, `/nyLine39`, `/nyLine78`];
    const g = build(singleFilerData);
    expect(get(g, `/livedInNy`).get).toBe(true);
    expect(get(g, `/stateReturnIsNy`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/nyLine1`)).toBe(`58100.00`);
    expect(val(g, `/nyLine19`)).toBe(`58100.00`);
    expect(val(g, `/agi`)).toBe(`58100.00`);
    expect(val(g, `/nyLine33`)).toBe(`58100.00`);
    expect(val(g, `/nyLine34`)).toBe(`8000.00`);
    expect(val(g, `/nyLine38`)).toBe(`50100.00`);
    expect(val(g, `/nyTaxMidpoint`)).toBe(`50125.00`);
    // Row 50,100–50,150. Midpoint 50,125: 586 + 5.4% × 36,225 = 2,542.15, half-up 2,542.
    expect(val(g, `/nyLine39`)).toBe(`2542.00`);
    expect(val(g, `/nyLine40`)).toBe(`0.00`);
    expect(val(g, `/nyLine46`)).toBe(`2542.00`);
    expect(val(g, `/nyLine59`)).toBe(`0.00`);
    expect(val(g, `/nyLine72`)).toBe(`2600.00`);
    expect(val(g, `/nyLine78`)).toBe(`58.00`);
    expect(val(g, `/nyLine80`)).toBe(`0.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`2542.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`2600.00`);
    expect(val(g, `/stateRefund`)).toBe(`58.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`T1r single: line 38 52,000; printed rule 2,645; refund 55`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine38`, `/nyLine39`, `/nyLine78`];
    const g = build(singleFilerData, w2(60000, 2700, `sameState`));
    expect(val(g, `/nyLine38`)).toBe(`52000.00`);
    expect(val(g, `/nyTaxMidpoint`)).toBe(`52025.00`);
    // Midpoint 52,025: 586 + 5.4% × 38,125 = 2,644.75, half-up 2,645. The continuous base rounds to 2,644.
    expect(val(g, `/nyLine39`)).toBe(`2645.00`);
    expect(val(g, `/nyLine78`)).toBe(`55.00`);
    clear(g);
  });

  it(`T2 joint: line 33 90,000; line 38 73,950; tax 3,661; owed 161`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine33`, `/nyLine38`, `/nyLine39`, `/nyLine80`];
    const g = build(mfjFilerData, jointW2s([50000, 2000], [40000, 1500]));
    expect(val(g, `/nyLine1`)).toBe(`90000.00`);
    expect(val(g, `/nyLine19`)).toBe(val(g, `/agi`));
    expect(val(g, `/nyLine33`)).toBe(`90000.00`);
    expect(val(g, `/nyLine34`)).toBe(`16050.00`);
    expect(val(g, `/nyLine38`)).toBe(`73950.00`);
    expect(get(g, `/nyUsesTable`).get).toBe(false);
    // Schedule: 1,174 + 5.4% × 46,050 = 3,660.70, half-up 3,661.
    expect(val(g, `/nyLine39`)).toBe(`3661.00`);
    expect(val(g, `/nyLine72`)).toBe(`3500.00`);
    expect(val(g, `/nyLine80`)).toBe(`161.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`161.00`);
    clear(g);
  });

  it(`T3 single: line 38 82,000; tax 4,271; refund 129`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine38`, `/nyLine39`, `/nyLine78`];
    const g = build(singleFilerData, w2(90000, 4400, `sameState`));
    expect(val(g, `/nyLine38`)).toBe(`82000.00`);
    // 4,191 + 5.9% × 1,350 = 4,270.65, half-up 4,271.
    expect(val(g, `/nyLine39`)).toBe(`4271.00`);
    expect(val(g, `/nyLine78`)).toBe(`129.00`);
    clear(g);
  });

  it(`T4 table and schedule edge`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine38`, `/nyLine39`];
    const table = build(singleFilerData, w2(72999, 0, `sameState`));
    expect(val(table, `/nyLine38`)).toBe(`64999.00`);
    expect(get(table, `/nyUsesTable`).get).toBe(true);
    // Row 64,950–65,000. Midpoint 64,975: 586 + 5.4% × 51,075 = 3,344.05, half-up 3,344.
    expect(val(table, `/nyLine39`)).toBe(`3344.00`);
    const schedule = build(singleFilerData, w2(73000, 0, `sameState`));
    expect(val(schedule, `/nyLine38`)).toBe(`65000.00`);
    expect(get(schedule, `/nyUsesTable`).get).toBe(false);
    // Schedule on 65,000: 586 + 5.4% × 51,100 = 3,345.40, half-up 3,345.
    expect(val(schedule, `/nyLine39`)).toBe(`3345.00`);
  });

  it(`T5 stop 14 edge`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine38`, `/nyLine39`, `/flowKnockoutNySupplementalTax`];
    const atLimit = build(singleFilerData, w2(107650, 0, `sameState`));
    expect(val(atLimit, `/nyLine19`)).toBe(`107650.00`);
    expect(val(atLimit, `/nyLine38`)).toBe(`99650.00`);
    // 4,191 + 5.9% × 19,000 = 5,312 exactly.
    expect(val(atLimit, `/nyLine39`)).toBe(`5312.00`);
    expect(get(atLimit, `/flowKnockoutNySupplementalTax`).get).toBe(false);
    const over = build(singleFilerData, w2(107651, 0, `sameState`));
    expect(get(over, `/flowKnockoutNySupplementalTax`).get).toBe(true);
    const joint = build(mfjFilerData, jointW2s([60000, 0], [47650, 0]));
    expect(val(joint, `/nyLine38`)).toBe(`91600.00`);
    // 1,174 + 5.4% × 63,700 = 4,613.80, half-up 4,614.
    expect(val(joint, `/nyLine39`)).toBe(`4614.00`);
    expect(get(joint, `/flowKnockoutNySupplementalTax`).get).toBe(false);
    const jointOver = build(mfjFilerData, jointW2s([60000, 0], [47651, 0]));
    expect(get(jointOver, `/flowKnockoutNySupplementalTax`).get).toBe(true);
  });

  it(`T6 household credit`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine39`, `/nyLine40`, `/nyLine44`];
    const low = build(singleFilerData, w2(19540, 400, `sameState`));
    expect(val(low, `/nyLine38`)).toBe(`11540.00`);
    // Midpoint 11,525: 332 + 4.40% × 3,025 = 465.10, half-up 465.
    expect(val(low, `/nyLine39`)).toBe(`465.00`);
    expect(val(low, `/nyLine40`)).toBe(`45.00`);
    expect(val(low, `/nyLine44`)).toBe(`420.00`);
    expect(val(low, `/nyLine80`)).toBe(`20.00`);
    clear(low);
    const mid = build(singleFilerData, w2(22100, 600, `sameState`));
    // Midpoint 14,125: 586 + 5.4% × 225 = 598.15, half-up 598.
    expect(val(mid, `/nyLine39`)).toBe(`598.00`);
    expect(val(mid, `/nyLine40`)).toBe(`40.00`);
    expect(val(mid, `/nyLine44`)).toBe(`558.00`);
    expect(val(mid, `/nyLine78`)).toBe(`42.00`);
    const band = build(singleFilerData, w2(27950, 1000, `sameState`));
    // Midpoint 19,975: 586 + 5.4% × 6,075 = 914.05, half-up 914.
    expect(val(band, `/nyLine39`)).toBe(`914.00`);
    expect(val(band, `/nyLine40`)).toBe(`20.00`);
    expect(val(band, `/nyLine44`)).toBe(`894.00`);
    const none = build(singleFilerData, w2(28051, 1000, `sameState`));
    // Midpoint 20,075: 586 + 5.4% × 6,175 = 919.45, half-up 919.
    expect(val(none, `/nyLine39`)).toBe(`919.00`);
    expect(val(none, `/nyLine40`)).toBe(`0.00`);
    const joint = build(mfjFilerData, jointW2s([18000, 300], [12000, 250]));
    expect(val(joint, `/nyLine38`)).toBe(`13950.00`);
    // Midpoint 13,975: 3.90% × 13,975 = 545.025, half-up 545.
    expect(val(joint, `/nyLine39`)).toBe(`545.00`);
    expect(val(joint, `/nyLine40`)).toBe(`25.00`);
    expect(val(joint, `/nyLine44`)).toBe(`520.00`);
    expect(val(joint, `/nyLine78`)).toBe(`30.00`);
    clear(joint);
  });

  it(`T7 small table rows`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine39`];
    const row = (wages: number, tax: string) => {
      const g = build(singleFilerData, w2(wages, 0, `sameState`));
      expect(val(g, `/nyLine39`)).toBe(tax);
      expect(get(g, `/flowKnockoutNyEarnedIncomeCredit`).get).toBe(true);
    };
    // Midpoints 6.50, 19, 37.50, and 75 at 3.90 percent.
    row(8000, `0.00`);
    row(8013, `1.00`);
    row(8025, `1.00`);
    row(8050, `3.00`);
  });

  it(`T8 stop 18`, ({ task }) => {
    task.meta.testedFactPaths = [`/flowKnockoutNyUnderpayment`, `/nyLine80`];
    const fires = build(singleFilerData, w2(90000, 3843, `sameState`));
    expect(val(fires, `/nyLine46`)).toBe(`4271.00`);
    expect(val(fires, `/nyLine80`)).toBe(`428.00`);
    expect(get(fires, `/flowKnockoutNyUnderpayment`).get).toBe(true);
    const clears = build(singleFilerData, w2(90000, 3844, `sameState`));
    expect(val(clears, `/nyLine80`)).toBe(`427.00`);
    expect(get(clears, `/flowKnockoutNyUnderpayment`).get).toBe(false);
    const owed = build(singleFilerData, w2(19540, 0, `sameState`));
    expect(val(owed, `/nyLine80`)).toBe(`420.00`);
    expect(get(owed, `/flowKnockoutNyUnderpayment`).get).toBe(true);
    const under = build(singleFilerData, w2(19540, 121, `sameState`));
    expect(val(under, `/nyLine80`)).toBe(`299.00`);
    expect(get(under, `/flowKnockoutNyUnderpayment`).get).toBe(false);
  });

  it(`T9 rounding on the totals`, ({ task }) => {
    task.meta.testedFactPaths = [`/nyLine1`, `/nyLine38`, `/nyLine39`, `/nyLine72`, `/nyLine80`];
    const g = build(mfjFilerData, jointW2s([`30000.50`, `1000.50`], [`30000.50`, `1000.49`]));
    // Sum of box 1 is 60,001.00, which rounds to 60,001. Each federal W-2 rounds to 30,001 first, so AGI is 60,002.
    expect(val(g, `/nyLine1`)).toBe(`60001.00`);
    expect(val(g, `/agi`)).toBe(`60002.00`);
    expect(val(g, `/nyLine72`)).toBe(`2001.00`);
    expect(val(g, `/nyLine38`)).toBe(`43951.00`);
    // Midpoint 43,975: 1,174 + 5.4% × 16,075 = 2,042.05, half-up 2,042.
    expect(val(g, `/nyLine39`)).toBe(`2042.00`);
    expect(val(g, `/nyLine80`)).toBe(`41.00`);
    clear(g);
  });

  it(`T10 stops and line 59`, ({ task }) => {
    task.meta.testedFactPaths = [
      `/flowKnockoutNyEarnedIncomeCredit`,
      `/flowKnockoutNyTips`,
      `/flowKnockoutNyBox14`,
      `/flowKnockoutNyNycResident`,
      `/flowKnockoutNyYonkers`,
      `/nyLine59`,
    ];
    const below = build(singleFilerData, w2(19539, 400, `sameState`));
    expect(get(below, `/flowKnockoutNyEarnedIncomeCredit`).get).toBe(true);
    const at = build(singleFilerData, w2(19540, 400, `sameState`));
    expect(get(at, `/flowKnockoutNyEarnedIncomeCredit`).get).toBe(false);
    const jointBelow = build(mfjFilerData, w2(26819, 0, `sameState`));
    expect(get(jointBelow, `/flowKnockoutNyEarnedIncomeCredit`).get).toBe(true);
    const jointAt = build(mfjFilerData, w2(26820, 0, `sameState`));
    expect(get(jointAt, `/flowKnockoutNyEarnedIncomeCredit`).get).toBe(false);
    const tips = build(singleFilerData, {
      ...w2(58100, 2600, `sameState`),
      [`/formW2s/#${w2Id}/writableOasdiTips`]: createDollarWrapper(`1.00`),
    });
    expect(get(tips, `/flowKnockoutNyTips`).get).toBe(true);
    const box14 = build(singleFilerData, {
      ...w2(58100, 2600, `sameState`),
      [`/formW2s/#${w2Id}/414H`]: createDollarWrapper(`10.00`),
    });
    expect(get(box14, `/flowKnockoutNyBox14`).get).toBe(true);
    const nyc = build(singleFilerData, { '/nyNycResident': createBooleanWrapper(true) });
    expect(get(nyc, `/flowKnockoutNyNycResident`).get).toBe(true);
    const yonkers = build(singleFilerData, { '/nyMaintainedYonkersQuarters': createBooleanWrapper(true) });
    expect(get(yonkers, `/flowKnockoutNyYonkers`).get).toBe(true);
    const useTax = build(singleFilerData);
    expect(val(useTax, `/nyLine59`)).toBe(`0.00`);
    expect(get(useTax, `/flowKnockoutNyUseTax`).get).toBe(false);
    // A third W-2 still calculates. IT-2 repeats a page, so there is no count stop.
    const three = build(singleFilerData, {
      ...w2(20000, 500, `sameState`, primaryFilerId, w2Id),
      ...w2(20000, 500, `sameState`, primaryFilerId, spouseW2Id),
      ...w2(18100, 1600, `sameState`, primaryFilerId, thirdW2Id),
      '/formW2s': createCollectionWrapper([w2Id, spouseW2Id, thirdW2Id]),
    });
    expect(val(three, `/nyLine1`)).toBe(`58100.00`);
    expect(get(three, `/flowKnockoutNyW2NotNewYork`).get).toBe(false);
  });

  it(`a Florida return leaves every New York stop complete and false`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
      ...w2(58100, 2600, `sameState`),
    }).factGraph;
    expect(get(g, `/stateReturnIsNy`).get).toBe(false);
    clear(g);
  });
});
