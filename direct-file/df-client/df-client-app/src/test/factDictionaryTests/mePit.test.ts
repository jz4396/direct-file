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
 * #93 slice 13. Full-year Maine resident, W-2 wages only, Form 1040ME.
 * 36 M.R.S. sections 5111, 5124-C, 5126-A, and 5403, as adjusted for 2026.
 * Single, under 65, wages $60,000, withholding $2,000:
 * AGI $60,000, standard deduction $15,700, exemption $5,300, taxable $39,000,
 * tax $1,589 + 6.75% × $11,600 = $2,372, balance due $372.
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
  '/meResidencyStatus': createEnumWrapper(`fullYear`, `/meResidencyOptions`),
  '/meHasSchedule1AOr1S': createBooleanWrapper(false),
  '/meItemizes': createBooleanWrapper(false),
  '/meHasCredits': createBooleanWrapper(false),
  '/meHasUseTax': createBooleanWrapper(false),
  '/meHasOtherPayments': createBooleanWrapper(false),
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
    '/filerResidenceAndIncomeState': createEnumWrapper(`me`, `/scopedStateOptions`),
    ...(hasW2 ? {} : w2(60000, 2000, `sameState`)),
    ...extra,
  }).factGraph;
};

const KOS = [
  `/flowKnockoutMePartYearOrNonresident`,
  `/flowKnockoutMeW2NotMaine`,
  `/flowKnockoutMeOtherFederalIncome`,
  `/flowKnockoutMeSchedule1AOr1S`,
  `/flowKnockoutMeDependents`,
  `/flowKnockoutMeItemizedDeductions`,
  `/flowKnockoutMeCredits`,
  `/flowKnockoutMeUseTax`,
  `/flowKnockoutMeOtherPayments`,
  `/flowKnockoutMePhaseout`,
  `/flowKnockoutMeUnderpayment`,
];

const clear = (g: Fg) => {
  KOS.forEach((k) => {
    expect(get(g, k).complete, k).toBe(true);
    expect(get(g, k).get, k).toBe(false);
  });
};

describe(`Form 1040ME full-year resident, W-2 wages only (#93 slice 13)`, () => {
  it(`pins the single $60,000 return: tax $2,372 and balance due $372`, () => {
    const g = build(singleFilerData);
    expect(get(g, `/livedInMe`).get).toBe(true);
    expect(get(g, `/stateReturnIsMe`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(val(g, `/meLine14`)).toBe(`60000.00`);
    expect(val(g, `/meLine15a`)).toBe(`0.00`);
    expect(val(g, `/meLine15b`)).toBe(`0.00`);
    expect(val(g, `/meLine16`)).toBe(`60000.00`);
    expect(val(g, `/meLine17`)).toBe(`15700.00`);
    expect(val(g, `/meLine18`)).toBe(`5300.00`);
    expect(get(g, `/meExemptionCount`).get.toString()).toBe(`1`);
    expect(val(g, `/meLine19`)).toBe(`39000.00`);
    // 1,589 + 6.75% × 11,600 = 2,372 exactly.
    expect(val(g, `/meLine20`)).toBe(`2372.00`);
    expect(val(g, `/meLine24`)).toBe(`2372.00`);
    expect(val(g, `/meLine25a`)).toBe(`2000.00`);
    expect(val(g, `/meLine29`)).toBe(`372.00`);
    expect(val(g, `/meLine34b`)).toBe(`0.00`);
    expect(val(g, `/meLine35`)).toBe(`372.00`);
    expect(val(g, `/stateTaxLiability`)).toBe(`2372.00`);
    expect(val(g, `/stateTaxWithheld`)).toBe(`2000.00`);
    expect(val(g, `/stateRefund`)).toBe(`0.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`372.00`);
    clear(g);
  });

  it(`uses the printed bases at the bracket edges`, () => {
    const first = build(singleFilerData, w2(31000, 0, `sameState`));
    expect(val(first, `/meLine19`)).toBe(`10000.00`);
    expect(val(first, `/meLine20`)).toBe(`580.00`);
    const below = build(singleFilerData, w2(48399, 0, `sameState`));
    expect(val(below, `/meLine19`)).toBe(`27399.00`);
    expect(val(below, `/meLine20`)).toBe(`1589.00`);
    const atMiddle = build(singleFilerData, w2(48400, 0, `sameState`));
    expect(val(atMiddle, `/meLine19`)).toBe(`27400.00`);
    expect(val(atMiddle, `/meLine20`)).toBe(`1589.00`);
    const underTop = build(singleFilerData, w2(85849, 0, `sameState`));
    expect(val(underTop, `/meLine19`)).toBe(`64849.00`);
    expect(val(underTop, `/meLine20`)).toBe(`4117.00`);
    const atTop = build(singleFilerData, w2(85850, 0, `sameState`));
    expect(val(atTop, `/meLine19`)).toBe(`64850.00`);
    expect(val(atTop, `/meLine20`)).toBe(`4117.00`);
    const hoh = build(statusOf(`headOfHousehold`), w2(69950, 0, `sameState`));
    expect(val(hoh, `/meLine17`)).toBe(`23550.00`);
    expect(val(hoh, `/meLine19`)).toBe(`41100.00`);
    expect(val(hoh, `/meLine20`)).toBe(`2384.00`);
    const joint = build(mfjFilerData, w2(96850, 0, `sameState`));
    expect(val(joint, `/meLine17`)).toBe(`31400.00`);
    expect(val(joint, `/meLine18`)).toBe(`10600.00`);
    expect(get(joint, `/meExemptionCount`).get.toString()).toBe(`2`);
    expect(val(joint, `/meLine19`)).toBe(`54850.00`);
    expect(val(joint, `/meLine20`)).toBe(`3181.00`);
  });

  it(`adds the age and blindness amounts and keeps the senior deduction in scope`, () => {
    const older = build(singleFilerData, {
      ...w2(60000, 2000, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
    });
    expect(val(older, `/meLine17`)).toBe(`17750.00`);
    expect(val(older, `/meLine19`)).toBe(`36950.00`);
    expect(val(older, `/meLine20`)).toBe(`2234.00`);
    expect(get(older, `/flowKnockoutMeSchedule1AOr1S`).get).toBe(false);
    const both = build(singleFilerData, {
      ...w2(60000, 2000, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${primaryFilerId}/isBlind`]: createBooleanWrapper(true),
    });
    expect(val(both, `/meLine17`)).toBe(`19800.00`);
    expect(val(both, `/meLine20`)).toBe(`2095.00`);
    const joint = build(mfjFilerData, {
      ...w2(60000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${spouseId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
    });
    expect(val(joint, `/meLine17`)).toBe(`34700.00`);
    expect(val(joint, `/meLine18`)).toBe(`10600.00`);
    expect(val(joint, `/meLine20`)).toBe(`853.00`);
    const separate = build(mfsFilerData, {
      ...w2(60000, 0, `sameState`),
      [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${spouseId}/dateOfBirth`]: createDayWrapper(`1960-01-01`),
      [`/filers/#${spouseId}/isBlind`]: createBooleanWrapper(true),
    });
    expect(val(separate, `/meLine17`)).toBe(`17350.00`);
    expect(val(separate, `/meLine20`)).toBe(`2261.00`);
    const surviving = build(statusOf(`qualifiedSurvivingSpouse`), w2(60000, 0, `sameState`));
    expect(val(surviving, `/meLine17`)).toBe(`31400.00`);
    expect(val(surviving, `/meLine18`)).toBe(`5300.00`);
    expect(val(surviving, `/meLine20`)).toBe(`1351.00`);
  });

  it(`drops the exemption when the filer can be claimed`, () => {
    const claimed = build(singleFilerData, {
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(true),
    });
    expect(val(claimed, `/meLine17`)).toBe(`15700.00`);
    expect(val(claimed, `/meLine18`)).toBe(`0.00`);
    expect(get(claimed, `/meExemptionCount`).get.toString()).toBe(`0`);
    expect(val(claimed, `/meLine19`)).toBe(`44300.00`);
    expect(val(claimed, `/meLine20`)).toBe(`2730.00`);
    const one = build(mfjFilerData, {
      [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(true),
    });
    expect(val(one, `/meLine18`)).toBe(`5300.00`);
    expect(get(one, `/meExemptionCount`).get.toString()).toBe(`1`);
    expect(val(one, `/meLine19`)).toBe(`23300.00`);
    expect(val(one, `/meLine20`)).toBe(`1351.00`);
    const neither = build(mfjFilerData, {
      [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(true),
      [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(true),
    });
    expect(val(neither, `/meLine18`)).toBe(`0.00`);
    expect(get(neither, `/meExemptionCount`).get.toString()).toBe(`0`);
    expect(val(neither, `/meLine20`)).toBe(`1659.00`);
  });

  it(`keeps the full deduction at $102,250 and stops one dollar over`, () => {
    const at = build(singleFilerData, w2(102250, 6000, `sameState`));
    expect(val(at, `/meLine16`)).toBe(`102250.00`);
    expect(val(at, `/meLine17`)).toBe(`15700.00`);
    expect(val(at, `/meLine19`)).toBe(`81250.00`);
    expect(val(at, `/meLine20`)).toBe(`5290.00`);
    expect(get(at, `/flowKnockoutMePhaseout`).get).toBe(false);
    const over = build(singleFilerData, w2(102251, 6000, `sameState`));
    expect(get(over, `/flowKnockoutMePhaseout`).get).toBe(true);
  });

  it(`refunds withholding above the tax`, () => {
    const g = build(singleFilerData, w2(60000, 3000, `sameState`));
    expect(val(g, `/meLine20`)).toBe(`2372.00`);
    expect(val(g, `/meLine34b`)).toBe(`628.00`);
    expect(val(g, `/meLine35`)).toBe(`0.00`);
    expect(val(g, `/stateRefund`)).toBe(`628.00`);
    expect(val(g, `/stateAmountOwed`)).toBe(`0.00`);
    clear(g);
  });

  it(`stops on the out-of-scope answers`, () => {
    const partYear = build(singleFilerData, {
      '/meResidencyStatus': createEnumWrapper(`partYear`, `/meResidencyOptions`),
    });
    expect(get(partYear, `/flowKnockoutMePartYearOrNonresident`).get).toBe(true);
    const otherState = build(singleFilerData, w2(60000, 2000, `differentState`));
    expect(get(otherState, `/flowKnockoutMeW2NotMaine`).get).toBe(true);
    const blankBox = build(singleFilerData, w2(60000, 2000));
    expect(get(blankBox, `/flowKnockoutMeW2NotMaine`).get).toBe(true);
    const blankWages = { ...w2(60000, 2000, `sameState`) };
    delete blankWages[`/formW2s/#${w2Id}/writableStateWages`];
    const blankBox16 = build(singleFilerData, blankWages);
    expect(get(blankBox16, `/flowKnockoutMeW2NotMaine`).get).toBe(true);
    const sale = build(singleFilerData, { '/soldCapitalAssets': createBooleanWrapper(true) });
    expect(get(sale, `/flowKnockoutMeOtherFederalIncome`).get).toBe(true);
    const adjustment = build(singleFilerData, { '/meHasSchedule1AOr1S': createBooleanWrapper(true) });
    expect(get(adjustment, `/flowKnockoutMeSchedule1AOr1S`).get).toBe(true);
    const itemized = build(singleFilerData, { '/meItemizes': createBooleanWrapper(true) });
    expect(get(itemized, `/flowKnockoutMeItemizedDeductions`).get).toBe(true);
    const credit = build(singleFilerData, { '/meHasCredits': createBooleanWrapper(true) });
    expect(get(credit, `/flowKnockoutMeCredits`).get).toBe(true);
    const dependent = build(singleFilerData, {
      '/familyAndHousehold': createCollectionWrapper([depId]),
    });
    expect(get(dependent, `/flowKnockoutMeDependents`).get).toBe(true);
    const useTax = build(singleFilerData, { '/meHasUseTax': createBooleanWrapper(true) });
    expect(get(useTax, `/flowKnockoutMeUseTax`).get).toBe(true);
    const payments = build(singleFilerData, { '/meHasOtherPayments': createBooleanWrapper(true) });
    expect(get(payments, `/flowKnockoutMeOtherPayments`).get).toBe(true);
    const penalty = build(singleFilerData, w2(90000, 0, `sameState`));
    expect(val(penalty, `/meLine20`)).toBe(`4414.00`);
    expect(val(penalty, `/meLine35`)).toBe(`4414.00`);
    expect(get(penalty, `/flowKnockoutMeUnderpayment`).get).toBe(true);
    const underFloor = build(singleFilerData, w2(90000, 3415, `sameState`));
    expect(val(underFloor, `/meLine35`)).toBe(`999.00`);
    expect(get(underFloor, `/flowKnockoutMeUnderpayment`).get).toBe(false);
  });

  it(`a Florida return leaves every Maine stop complete and false`, () => {
    const g = setupFactGraph({
      ...noW2,
      ...baseFilerData,
      ...singleFilerData,
      '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
      ...w2(60000, 2000, `sameState`),
    }).factGraph;
    expect(get(g, `/stateReturnIsMe`).get).toBe(false);
    clear(g);
  });
});
