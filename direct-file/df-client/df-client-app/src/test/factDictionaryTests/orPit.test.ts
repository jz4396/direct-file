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
  mfsFilerData,
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

/**
 * #93 slice 14. Full-year Oregon resident, W-2 wages only, Form OR-40.
 * Single, under 65, not blind, no dependents, wages $80,000, Oregon withholding $6,000:
 * federal taxable $63,900. The rate schedule on that exact amount is $8,770. Taxable income
 * under $100,000 uses the Form 1040 Tax Table (26 U.S.C. § 3): the $63,900–$63,950 row is
 * taxed at its midpoint, $63,925, which is $8,775.50 and rounds to $8,776. Both amounts are
 * above the $8,750 federal tax subtraction cap, so the Oregon lines are unchanged:
 * line 10 $8,750, line 15 $71,250, line 17 $2,900, line 19 $68,350, line 20 $5,661,
 * line 25 $260, line 29 $5,401, refund $599.
 */
type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const val = (fg: Fg, p: string) => get(fg, p).get.toString();
const w2Id = `4623aac9-6d6f-424e-9ba2-8cdf19d45b10`;
const depId = `ccaefe14-e170-4a4f-82a1-2084416d2836`;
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
  '/orResidencyStatus': createEnumWrapper(`fullYear`, `/orResidencyOptions`),
  '/orHasAdditionsOrSubtractions': createBooleanWrapper(false),
  '/orItemizes': createBooleanWrapper(false),
  '/orHasCredits': createBooleanWrapper(false),
  '/orHasOtherPayments': createBooleanWrapper(false),
  '/orSeverelyDisabled': createBooleanWrapper(false),
  '/orMfsSpouseItemizes': createBooleanWrapper(false),
  '/soldCapitalAssets': createBooleanWrapper(false),
  '/receivedDigitalAssets': createBooleanWrapper(false),
  '/disposedDigitalAssets': createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0001` }),
  [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0002` }),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
};

const w2 = (wages: string | number, withheld: string | number, state?: `sameState` | `differentState`) => ({
  ...makeW2Data(Number(wages), w2Id, primaryFilerId),
  [`/formW2s/#${w2Id}/writableWages`]: createDollarWrapper(cents(wages)),
  ...(state ? { [`/formW2s/#${w2Id}/writableState`]: createEnumWrapper(state, `/incomeFormStateOptions`) } : {}),
  [`/formW2s/#${w2Id}/writableStateWages`]: createDollarWrapper(cents(wages)),
  [`/formW2s/#${w2Id}/writableStateWithholding`]: createDollarWrapper(cents(withheld)),
});

const statusOf = (status: string) => ({
  ...singleFilerData,
  '/filingStatus': createEnumWrapper(status, `/filingStatusOptions`),
});

const build = (status: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
  const hasW2 = Object.keys(extra).some((k) => k.startsWith(`/formW2s`));
  return setupFactGraph({
    ...noW2,
    ...baseFilerData,
    ...status,
    ...screeners,
    '/filerResidenceAndIncomeState': createEnumWrapper(`or`, `/scopedStateOptions`),
    ...(hasW2 ? {} : w2(80000, 6000, `sameState`)),
    ...extra,
  }).factGraph;
};

const KOS = [
  `/flowKnockoutOrPartYearOrNonresident`,
  `/flowKnockoutOrW2NotOregon`,
  `/flowKnockoutOrOtherFederalIncome`,
  `/flowKnockoutOrAdditionsOrSubtractions`,
  `/flowKnockoutOrDependents`,
  `/flowKnockoutOrItemizedDeductions`,
  `/flowKnockoutOrCredits`,
  `/flowKnockoutOrOtherPayments`,
  `/flowKnockoutOrPhaseout`,
  `/flowKnockoutOrUnderpayment`,
  `/flowKnockoutOrClaimedAsDependent`,
  `/flowKnockoutOrSevereDisability`,
  `/flowKnockoutOrMfsSpouseItemizes`,
  `/flowKnockoutOrFederalTaxWorksheet`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

describe(`Form OR-40 full-year resident, W-2 wages only (#93 slice 14)`, () => {
  it(`pins the single $80,000 return: net tax $5,401 and refund $599`, () => {
    const g = build(singleFilerData);
    expect(get(g, `/livedInOr`).get).toBe(true);
    expect(get(g, `/stateReturnIsOr`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/taxableIncome`)).toBe(`63900.00`);
    // Tax Table midpoint $63,925, not the $8,770 rate-schedule amount. The $8,750 cap still binds.
    expect(val(g, `/tentativeTaxFromTaxableIncome`)).toBe(`8776.00`);
    expect(val(g, `/taxLessNonRefundableCredits`)).toBe(`8776.00`);
    expect(val(g, `/orLine7`)).toBe(`80000.00`);
    expect(val(g, `/orLine8`)).toBe(`0.00`);
    expect(val(g, `/orLine10`)).toBe(`8750.00`);
    expect(val(g, `/orLine14`)).toBe(`8750.00`);
    expect(val(g, `/orLine15`)).toBe(`71250.00`);
    expect(val(g, `/orLine16`)).toBe(`0.00`);
    expect(val(g, `/orLine17`)).toBe(`2900.00`);
    expect(val(g, `/orLine18`)).toBe(`2900.00`);
    expect(val(g, `/orLine19`)).toBe(`68350.00`);
    // 678 + 8.75% × 56,950 = 5,661.125, half up to 5,661.
    expect(val(g, `/orLine20`)).toBe(`5661.00`);
    expect(val(g, `/orLine24`)).toBe(`5661.00`);
    expect(get(g, `/orExemptionTotal`).get.toString()).toBe(`1`);
    expect(val(g, `/orLine25`)).toBe(`260.00`);
    expect(val(g, `/orLine28`)).toBe(`260.00`);
    expect(val(g, `/orLine29`)).toBe(`5401.00`);
    expect(val(g, `/orLine31`)).toBe(`5401.00`);
    expect(val(g, `/orLine33`)).toBe(`6000.00`);
    expect(val(g, `/orLine40`)).toBe(`6000.00`);
    expect(val(g, `/orLine41`)).toBe(`599.00`);
    expect(val(g, `/orLine42`)).toBe(`0.00`);
    expect(val(g, `/orLine46`)).toBe(`0.00`);
    expect(val(g, `/orLine47`)).toBe(`599.00`);
    expect(val(g, `/orLine53`)).toBe(`599.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`5401.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`6000.00`);
    expect(val(g, `/stateRefund`)).toBe(`599.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`uses Chart S and Chart J at the printed bracket edges`, () => {
    const first = build(singleFilerData, w2(7450, 0, `sameState`));
    expect(val(first, `/orLine19`)).toBe(`4550.00`);
    expect(val(first, `/orLine20`)).toBe(`216.00`);
    const second = build(singleFilerData, w2(14300, 0, `sameState`));
    expect(val(second, `/orLine19`)).toBe(`11400.00`);
    expect(val(second, `/orLine20`)).toBe(`678.00`);
    const jointFirst = build(mfjFilerData, w2(14900, 0, `sameState`));
    expect(val(jointFirst, `/orLine17`)).toBe(`5800.00`);
    expect(val(jointFirst, `/orLine19`)).toBe(`9100.00`);
    expect(val(jointFirst, `/orLine20`)).toBe(`432.00`);
    const jointSecond = build(mfjFilerData, w2(28600, 0, `sameState`));
    expect(val(jointSecond, `/orLine19`)).toBe(`22800.00`);
    expect(val(jointSecond, `/orLine20`)).toBe(`1357.00`);
  });

  it(`calculates a joint return, a head of household return, and the separate half cap`, () => {
    const joint = build(mfjFilerData, w2(80000, 6000, `sameState`));
    // Taxable $47,800. Tax Table midpoint $47,825: $2,480 + 12% × $23,025 = $5,243.
    // Withholding of $6,000 keeps line 42 under the $1,000 underpayment floor.
    expect(val(joint, `/orLine10`)).toBe(`5243.00`);
    expect(val(joint, `/orLine15`)).toBe(`74757.00`);
    expect(val(joint, `/orLine17`)).toBe(`5800.00`);
    expect(val(joint, `/orLine19`)).toBe(`68957.00`);
    // $1,357 + 8.75% × $46,157 = $5,395.7375, half up to $5,396.
    expect(val(joint, `/orLine20`)).toBe(`5396.00`);
    expect(get(joint, `/orExemptionTotal`).get.toString()).toBe(`2`);
    expect(val(joint, `/orLine25`)).toBe(`520.00`);
    expect(val(joint, `/orLine29`)).toBe(`4876.00`);
    clear(joint);
    const hoh = build(statusOf(`headOfHousehold`), w2(50000, 0, `sameState`));
    // Taxable $25,850. Tax Table midpoint $25,875: $1,770 + 12% × $8,175 = $2,751.
    expect(val(hoh, `/orLine10`)).toBe(`2751.00`);
    expect(val(hoh, `/orLine17`)).toBe(`4650.00`);
    expect(val(hoh, `/orLine19`)).toBe(`42599.00`);
    // $1,357 + 8.75% × $19,799 = $3,089.4125, half up to $3,089.
    expect(val(hoh, `/orLine20`)).toBe(`3089.00`);
    expect(val(hoh, `/orLine25`)).toBe(`260.00`);
    expect(val(hoh, `/orLine29`)).toBe(`2829.00`);
    const separate = build(mfsFilerData, w2(80000, 0, `sameState`));
    expect(val(separate, `/orFederalTaxCapForStatus`)).toBe(`4375.00`);
    expect(val(separate, `/orLine10`)).toBe(`4375.00`);
    expect(val(separate, `/orLine15`)).toBe(`75625.00`);
    expect(val(separate, `/orLine17`)).toBe(`2900.00`);
    expect(val(separate, `/orLine19`)).toBe(`72725.00`);
    expect(val(separate, `/orLine20`)).toBe(`6044.00`);
    expect(val(separate, `/orLine25`)).toBe(`260.00`);
    expect(val(separate, `/orLine29`)).toBe(`5784.00`);
    const surviving = build(statusOf(`qualifiedSurvivingSpouse`), w2(80000, 0, `sameState`));
    expect(val(surviving, `/orLine17`)).toBe(`5800.00`);
    // Same Tax Table federal tax as the joint return, $5,243, so line 19 is $68,957.
    expect(val(surviving, `/orLine19`)).toBe(`68957.00`);
    expect(val(surviving, `/orLine20`)).toBe(`5396.00`);
    expect(get(surviving, `/orExemptionTotal`).get.toString()).toBe(`1`);
    expect(val(surviving, `/orLine25`)).toBe(`260.00`);
    expect(val(surviving, `/orLine29`)).toBe(`5136.00`);
  });

  it(`adds the age and blindness amounts and keeps the senior deduction in scope`, () => {
    const older = build(singleFilerData, {
      ...w2(80000, 6000, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
    });
    // Schedule 1-A enhanced deduction for seniors (§151(d)(5)(C)): MAGI $80,000, single threshold
    // $75,000, line 40 is 6% × $5,000 = $300, so line 43 is $6,000 − $300 = $5,700. Standard
    // deduction $16,100 plus the $2,050 additional amount is $18,150. Taxable income is
    // $80,000 − $23,850 = $56,150. Tax Table midpoint $56,175: $5,800 + 22% × $5,775 = $7,070.50,
    // which rounds to $7,071 and is under the $8,750 cap.
    expect(val(older, `/agi`)).toBe(`80000.00`);
    expect(val(older, `/schedule1ALine43`)).toBe(`5700.00`);
    expect(val(older, `/taxableIncome`)).toBe(`56150.00`);
    expect(val(older, `/tentativeTaxFromTaxableIncome`)).toBe(`7071.00`);
    expect(val(older, `/orLine10`)).toBe(`7071.00`);
    expect(val(older, `/orLine17`)).toBe(`4100.00`);
    expect(val(older, `/orLine19`)).toBe(`68829.00`);
    // $678 + 8.75% × $57,429 = $5,703.0375, half up to $5,703.
    expect(val(older, `/orLine20`)).toBe(`5703.00`);
    expect(get(older, `/flowKnockoutOrAdditionsOrSubtractions`).get).toBe(false);
    expect(get(older, `/flowKnockoutOrOtherFederalIncome`).get).toBe(false);
    const both = build(singleFilerData, {
      ...w2(80000, 6000, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${primaryFilerId}/isBlind`]: createBooleanWrapper(true),
    });
    // Another $2,050 federal additional amount. Taxable $54,100, midpoint $54,125, tax $6,620.
    expect(val(both, `/orLine17`)).toBe(`5300.00`);
    expect(val(both, `/orLine10`)).toBe(`6620.00`);
    // $678 + 8.75% × $56,680 = $5,637.50, half up to $5,638. The cent correction is exactly $0.50, so it stays.
    expect(val(both, `/orLine20`)).toBe(`5638.00`);
    const joint = build(mfjFilerData, {
      ...w2(80000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
    });
    // Joint threshold is $150,000, so the senior deduction is the full $6,000. Taxable $40,150,
    // midpoint $40,175, tax $4,325. Chart J: $1,357 + 8.75% × $46,075 = $5,388.5625, half up to $5,389.
    expect(val(joint, `/orLine17`)).toBe(`6800.00`);
    expect(val(joint, `/orLine10`)).toBe(`4325.00`);
    expect(val(joint, `/orLine20`)).toBe(`5389.00`);
    const bothSpouses = build(mfjFilerData, {
      ...w2(80000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${spouseId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${spouseId}/isBlind`]: createBooleanWrapper(true),
    });
    expect(val(bothSpouses, `/orLine17`)).toBe(`8800.00`);
    const surviving = build(statusOf(`qualifiedSurvivingSpouse`), {
      ...w2(80000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
    });
    expect(val(surviving, `/orLine17`)).toBe(`6800.00`);
    expect(val(surviving, `/orAdditionalAmount`)).toBe(`1000.00`);
  });

  it(`keeps the exemption credit at the AGI cliff and drops it one dollar over`, () => {
    const at = build(singleFilerData, w2(100000, 0, `sameState`));
    expect(val(at, `/orLine7`)).toBe(`100000.00`);
    expect(val(at, `/orLine25`)).toBe(`260.00`);
    expect(get(at, `/flowKnockoutOrPhaseout`).get).toBe(false);
    const over = build(singleFilerData, w2(100001, 0, `sameState`));
    expect(val(over, `/orLine25`)).toBe(`0.00`);
    expect(get(over, `/flowKnockoutOrPhaseout`).get).toBe(false);
    const jointAt = build(mfjFilerData, w2(200000, 0, `sameState`));
    expect(val(jointAt, `/orLine25`)).toBe(`520.00`);
    const jointOver = build(mfjFilerData, w2(200001, 0, `sameState`));
    expect(val(jointOver, `/orLine25`)).toBe(`0.00`);
    expect(get(jointOver, `/flowKnockoutOrPhaseout`).get).toBe(false);
  });

  it(`keeps the full federal tax cap at the phaseout start and stops one dollar over`, () => {
    const at = build(singleFilerData, w2(125000, 0, `sameState`));
    expect(val(at, `/orLine7`)).toBe(`125000.00`);
    expect(val(at, `/orLine10`)).toBe(`8750.00`);
    expect(get(at, `/flowKnockoutOrPhaseout`).get).toBe(false);
    const over = build(singleFilerData, w2(125001, 0, `sameState`));
    expect(get(over, `/flowKnockoutOrPhaseout`).get).toBe(true);
    const jointAt = build(mfjFilerData, w2(250000, 0, `sameState`));
    expect(val(jointAt, `/orLine10`)).toBe(`8750.00`);
    expect(get(jointAt, `/flowKnockoutOrPhaseout`).get).toBe(false);
    const jointOver = build(mfjFilerData, w2(250001, 0, `sameState`));
    expect(get(jointOver, `/flowKnockoutOrPhaseout`).get).toBe(true);
    const hohOver = build(statusOf(`headOfHousehold`), w2(250001, 0, `sameState`));
    expect(get(hohOver, `/flowKnockoutOrPhaseout`).get).toBe(true);
  });

  it(`stops when underpayment interest may be due and not when the balance is under $1,000`, () => {
    const penalty = build(singleFilerData, w2(80000, 4000, `sameState`));
    expect(val(penalty, `/orLine29`)).toBe(`5401.00`);
    expect(val(penalty, `/orLine42`)).toBe(`1401.00`);
    expect(get(penalty, `/flowKnockoutOrUnderpayment`).get).toBe(true);
    const underFloor = build(singleFilerData, w2(80000, 4402, `sameState`));
    expect(val(underFloor, `/orLine42`)).toBe(`999.00`);
    expect(get(underFloor, `/flowKnockoutOrUnderpayment`).get).toBe(false);
  });

  it(`stops on the out-of-scope answers`, () => {
    const partYear = build(singleFilerData, {
      '/orResidencyStatus': createEnumWrapper(`partYear`, `/orResidencyOptions`),
    });
    expect(get(partYear, `/flowKnockoutOrPartYearOrNonresident`).get).toBe(true);
    const nonresident = build(singleFilerData, {
      '/orResidencyStatus': createEnumWrapper(`nonresident`, `/orResidencyOptions`),
    });
    expect(get(nonresident, `/flowKnockoutOrPartYearOrNonresident`).get).toBe(true);
    const otherState = build(singleFilerData, w2(80000, 6000, `differentState`));
    expect(get(otherState, `/flowKnockoutOrW2NotOregon`).get).toBe(true);
    const blankBox = build(singleFilerData, w2(80000, 6000));
    expect(get(blankBox, `/flowKnockoutOrW2NotOregon`).get).toBe(true);
    const blankWages = { ...w2(80000, 6000, `sameState`) };
    delete blankWages[`/formW2s/#${w2Id}/writableStateWages`];
    const blankBox16 = build(singleFilerData, blankWages);
    expect(get(blankBox16, `/flowKnockoutOrW2NotOregon`).get).toBe(true);
    const sale = build(singleFilerData, { '/soldCapitalAssets': createBooleanWrapper(true) });
    expect(get(sale, `/flowKnockoutOrOtherFederalIncome`).get).toBe(true);
    const adjustment = build(singleFilerData, { '/orHasAdditionsOrSubtractions': createBooleanWrapper(true) });
    expect(get(adjustment, `/flowKnockoutOrAdditionsOrSubtractions`).get).toBe(true);
    const itemized = build(singleFilerData, { '/orItemizes': createBooleanWrapper(true) });
    expect(get(itemized, `/flowKnockoutOrItemizedDeductions`).get).toBe(true);
    const credit = build(singleFilerData, { '/orHasCredits': createBooleanWrapper(true) });
    expect(get(credit, `/flowKnockoutOrCredits`).get).toBe(true);
    const dependent = build(singleFilerData, {
      '/familyAndHousehold': createCollectionWrapper([depId]),
    });
    expect(get(dependent, `/flowKnockoutOrDependents`).get).toBe(true);
    const payments = build(singleFilerData, { '/orHasOtherPayments': createBooleanWrapper(true) });
    expect(get(payments, `/flowKnockoutOrOtherPayments`).get).toBe(true);
    const disabled = build(singleFilerData, { '/orSeverelyDisabled': createBooleanWrapper(true) });
    expect(get(disabled, `/flowKnockoutOrSevereDisability`).get).toBe(true);
    const claimed = build(singleFilerData, {
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(true),
    });
    expect(get(claimed, `/flowKnockoutOrClaimedAsDependent`).get).toBe(true);
    const spouseItemizes = build(mfsFilerData, { '/orMfsSpouseItemizes': createBooleanWrapper(true) });
    expect(get(spouseItemizes, `/flowKnockoutOrMfsSpouseItemizes`).get).toBe(true);
    const singleUnanswered = build(singleFilerData);
    const withoutMfs = Object.fromEntries(
      Object.entries({
        ...noW2,
        ...baseFilerData,
        ...singleFilerData,
        ...screeners,
        '/filerResidenceAndIncomeState': createEnumWrapper(`or`, `/scopedStateOptions`),
        ...w2(80000, 6000, `sameState`),
      }).filter(([k]) => k !== `/orMfsSpouseItemizes`)
    );
    const unanswered = setupFactGraph(withoutMfs).factGraph;
    expect(get(unanswered, `/flowKnockoutOrMfsSpouseItemizes`).complete).toBe(true);
    expect(get(unanswered, `/flowKnockoutOrMfsSpouseItemizes`).get).toBe(false);
    expect(get(singleUnanswered, `/flowKnockoutOrMfsSpouseItemizes`).get).toBe(false);
  });

  it(`a Florida return leaves every Oregon stop complete and false`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
      ...w2(80000, 6000, `sameState`),
    }).factGraph;
    expect(get(g, `/stateReturnIsOr`).get).toBe(false);
    clear(g);
  });
});
