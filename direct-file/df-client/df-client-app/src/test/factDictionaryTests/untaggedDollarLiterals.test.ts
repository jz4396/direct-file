import { describe, it, expect } from 'vitest';
import { readXmlModules } from '../../fact-dictionary/yearConfig/yearConfig.js';

/**
 * Every non-zero <Dollar> literal, every <Rational> that is not 0 and not n/n, and every <Int>
 * whose absolute value is at least 100 belongs to a fact tagged <TaxYear>, so it is listed
 * in the year's parameter file with the authority for it (Rev. Proc. page and quote, IRC
 * section and quote, an IRS form or instructions page and quote, or the HHS poverty
 * guidelines notice). Fact paths written with single quotes are included.
 *
 * The facts below are the only exceptions. A `structural` entry is arithmetic, not a
 * tax-law amount (rounding to a table band, cents, a sign test, a field length). A
 * `remaining` entry is a tax-law amount that still needs a citable source or a review of
 * its value before it can be tagged. A new untagged literal of those kinds, or an entry
 * here that no longer needs to be here, fails this test.
 */
type Exception = { kind: `structural` | `remaining`; reason: string };

const CENTS_INPUT = `rounds a typed amount to whole dollars`;
const TAX_TABLE = `Tax Table band rounding ($5/$25/$50 bands up to $100,000 and the $3,000 band start)`;
const EITC_TABLE = `EIC Table band rounding`;
const UNIT_DOLLAR = `multiplies by $1 to turn a ratio into a Dollar`;
const PHASEOUT_ROUNDING = `rounds up to the next $1,000 before the phaseout rate`;
const THOUSAND_SCALE = `1/1000 scale factor: count of whole $1,000s before a phaseout that is cited on the threshold fact`;
const HUNDRED_SCALE = `100/1 scale factor: multiplies that count by the $100 already cited on the phaseout fact`;

const EXCEPTIONS: Record<string, Exception> = {
  '/carLoanPartialThousandAddend': {
    kind: `structural`,
    reason: `adds $999.99 so a partial $1,000 increases to the next whole thousand before the § 163(h)(4)(C) rate on /carLoanLine35`,
  },
  '/carLoanLine34': {
    kind: `structural`,
    reason: `adds $999.99 then multiplies by 1/1000 to round up to the next $1,000; the $200 rate is /carLoanLine35`,
  },
  '/roundedDependentCreditMagiAboveThreshold': { kind: `structural`, reason: PHASEOUT_ROUNDING },
  '/cdccCareExpensesSecondPhaseoutStep': {
    kind: `structural`,
    reason: `§ 21(a)(2) one percentage point per $2,000 ($4,000 joint) stored as 1/2000 and 1/4000`,
  },
  '/cdccCareExpensesDecimalAmount': {
    kind: `structural`,
    reason: `§ 21(a)(2) percentage steps written as decimals, including the 1/2000 step`,
  },
  '/writableCdccCarryoverAmountFromPriorTaxYear': { kind: `structural`, reason: `minimum of one cent` },
  '/maxEitcFromAGI': { kind: `structural`, reason: EITC_TABLE },
  '/eitcAmountWithoutCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcRoundedEarnedIncomeWithoutCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcAmountWithPrimaryCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcRoundedEarnedIncomeWithPrimaryCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcAmountWithSecondaryCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcRoundedEarnedIncomeWithSecondaryCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcAmountWithBothTPCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcRoundedEarnedIncomeWithBothTPCombatPay': { kind: `structural`, reason: EITC_TABLE },
  '/eitcRoundedAGI': { kind: `structural`, reason: EITC_TABLE },
  '/roundedTaxableIncome': { kind: `structural`, reason: TAX_TABLE },
  '/qdcgRoundedLine5': { kind: `structural`, reason: TAX_TABLE },
  '/minimumInterestIncome': {
    kind: `structural`,
    reason: `$10 Form 1099-INT payer reporting floor; bounds an input, not a tax amount`,
  },
  '/minimumUnemploymentCompensation': {
    kind: `structural`,
    reason: `$10 Form 1099-G payer reporting floor; bounds an input, not a tax amount`,
  },
  '/householdIncomeAsPercent': { kind: `structural`, reason: UNIT_DOLLAR },
  '/applicableFigure': {
    kind: `structural`,
    reason: `Form 8962 line 7 applicable figure rounded to four decimals by scaling with 1/10000`,
  },
  '/ptcAnnualContributionAmount': { kind: `structural`, reason: UNIT_DOLLAR },
  '/meetsOneDollarCombinedCreditLimit': {
    kind: `structural`,
    reason: `checks whether the combined credit limit is exactly $1`,
  },
  '/socialSecurityBenefitsWkshtLine7': { kind: `structural`, reason: `one-half written as a Dollar` },
  '/socialSecurityBenefitsAreLossUpto3k': {
    kind: `structural`,
    reason: `sign test against the § 1341(a)(3) $3,000 (cited on /maximumSocialSecurityBenefitsRepaidSupported)`,
  },
  '/socialSecurityBenefitsAreLossGreaterThan3k': {
    kind: `structural`,
    reason: `sign test against the § 1341(a)(3) $3,000 (cited on /maximumSocialSecurityBenefitsRepaidSupported)`,
  },
  '/paSpTableBase': {
    kind: `remaining`,
    reason: `standing PA Tax Forgiveness table ($6,500 / $13,000 / $9,500); 2026 PA-40 instructions are not published`,
  },
  '/paSpLine15': {
    kind: `remaining`,
    reason: `standing PA Tax Forgiveness $250 columns and 9/10 through 1/10; #102 parked, 2026 PA-40 instructions are not published`,
  },
  '/paSpCouldQualify': {
    kind: `remaining`,
    reason: `standing PA Tax Forgiveness 10% column ($2,250); 2026 PA-40 instructions are not published`,
  },
  '/isTaxYearLeapYear': {
    kind: `structural`,
    reason: `calendar years divisible by 4, standing in for the leap-year rule; 2026 is not one of them`,
  },
  '/familyAndHousehold/*/daysLivedWithTPInUS': {
    kind: `structural`,
    reason: `cumulative days at each month-end, used to test whether the person lived with the taxpayer`,
  },
  '/isHouseholdIncome401PercentOfPovertyLine': {
    kind: `structural`,
    reason: `one more than the § 36B 400 percent of the poverty line, so income above that line compares at 401`,
  },
  '/form8949Transactions/*/description': {
    kind: `structural`,
    reason: `Form 8949 column (a) description is limited to 100 characters`,
  },
  '/schedule1ALine13': { kind: `structural`, reason: THOUSAND_SCALE },
  '/schedule1ALine14': { kind: `structural`, reason: HUNDRED_SCALE },
  '/schedule1AOvertimeLine25': { kind: `structural`, reason: THOUSAND_SCALE },
  '/schedule1AOvertimeLine26': { kind: `structural`, reason: HUNDRED_SCALE },
  '/overtimeSelfFiguredAmount': {
    kind: `structural`,
    reason: `premium share of a reported total: 1/3 of time-and-a-half, 1/4 of double time, or 1/2 of the premium (§ 225(c)(1) excess over the regular rate)`,
  },
  '/flowKnockoutWashingtonCapitalGainsTax': {
    kind: `structural`,
    reason: `greater-than stop at the RCW 82.87.060(1) statutory $250,000 standard deduction floor, not the higher amount indexed under RCW 82.87.150 (WA DOR: $278,000 for 2025; the 2026 figure is not yet published). Deliberately not a tax-year parameter. The WA return is not produced. Refs #93.`,
  },
  '/idLine20Times100': {
    kind: `structural`,
    reason: `100 times Form 40 line 20 before the dollar round: worksheet line 3 times 53/10, which is 100 times the 5.3% rate in /idTaxRate. The rate itself is the tax-year parameter. Refs #93.`,
  },
  '/idLine20': {
    kind: `structural`,
    reason: `half-up guard: multiply the cent-then-dollar round by 100, and subtract $1 only when that exceeds the exact product by more than 50 cents. 38,783 times 5.3% stays $2,055. Refs #93.`,
  },
  '/ksLine8Times100': {
    kind: `structural`,
    reason: `100 times Form K-40 line 8 before the dollar round: line 7 times 558/100, which is 100 times the 5.58% rate in /ksTaxRate, minus 100 times the worksheet subtraction. The rate itself is the tax-year parameter. Refs #93.`,
  },
  '/ksLine8': {
    kind: `structural`,
    reason: `half-up guard: multiply the cent-then-dollar round by 100, and subtract $1 only when that exceeds the exact product by more than 50 cents. 100,224 times 5.58% minus $87 stays $5,505. Refs #93.`,
  },
  '/nmMidpoint': {
    kind: `structural`,
    reason: `Tax rate table row midpoint. The $0–$60 row uses $30, the $60–$100 row uses $80, and a later row steps line 17 minus $1 down by $100 and adds $50, so the row is lo < line 17 <= hi. The ceilings are /nmTableBand60 and /nmTableBand100. Refs #93.`,
  },
  '/nmTaxTimes100': {
    kind: `structural`,
    reason: `100 times PIT-1 line 18 before the dollar round: 100 times the bracket base plus the excess times 100 times the rate. The rates and bases are the tax-year parameters. Refs #93.`,
  },
  '/nmPit1Line18': {
    kind: `structural`,
    reason: `half-up guard: multiply the cent-then-dollar round by 100, and subtract $1 only when that exceeds the exact product by more than 50 cents. An exact half dollar stays the half-up dollar. Refs #93.`,
  },
  '/wiStdMidpoint': {
    kind: `structural`,
    reason: `Standard deduction row midpoint. Half an edge, the average of an odd row, or $250 above the $500 boundary. The row is at least lo and less than hi. Refs #93.`,
  },
  '/wiStdTimes100': {
    kind: `structural`,
    reason: `100 times the capped standard deduction before the dollar round. Refs #93.`,
  },
  '/wiStdRounded': {
    kind: `structural`,
    reason: `half-up guard for Form 1 line 8. Subtract $1 only when the cent-then-dollar round exceeds the exact product by more than 50 cents. Refs #93.`,
  },
  '/wiTaxMidpoint': {
    kind: `structural`,
    reason: `Tax table row midpoint. Below $20 the midpoint is $10, below $40 it is $30, below $100 it is $70, and a later row adds $50 to the $100 boundary. The row is at least lo and less than hi. Refs #93.`,
  },
  '/wiTableTimes100': {
    kind: `structural`,
    reason: `100 times the exact tax table amount: 100 times the bracket base plus the excess times 100 times the rate. Refs #93.`,
  },
  '/wiTableTax': {
    kind: `structural`,
    reason: `half-up guard for the tax table amount. Refs #93.`,
  },
  '/wiWsTimes100': {
    kind: `structural`,
    reason: `100 times the exact page 44 worksheet tax. Refs #93.`,
  },
  '/wiWorksheetTax': {
    kind: `structural`,
    reason: `half-up guard for the page 44 worksheet. Refs #93.`,
  },
  '/njTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact NJ-1040 tax, so the half-up guard can compare cents. Refs #93.`,
  },
  '/njRoundedTax': {
    kind: `structural`,
    reason: `half-up guard for the NJ-1040 tax table and rate schedule. Refs #93.`,
  },
  '/nyTaxMidpoint': {
    kind: `structural`,
    reason: `IT-201 tax table row midpoint. The first rows are 0 to 13, 13 to 25, and 25 to 50. A later row adds 25 to the 50-dollar boundary. Refs #93.`,
  },
  '/nyTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact IT-201 tax, so the half-up guard can compare cents. Refs #93.`,
  },
  '/nyRoundedTax': {
    kind: `structural`,
    reason: `half-up guard for the IT-201 tax table and rate schedule. Refs #93.`,
  },
  '/meTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact Form 1040ME tax, so the half-up guard can compare cents. Refs #93.`,
  },
  '/meRoundedTax': {
    kind: `structural`,
    reason: `half-up guard for the Form 1040ME rate schedule. Refs #93.`,
  },
  '/orFederalTaxCapForStatus': {
    kind: `structural`,
    reason: `half of the cited $8,750 federal tax subtraction cap when married filing separately. Refs #93.`,
  },
  '/orTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact Form OR-40 tax, so the half-up guard can compare cents. Refs #93.`,
  },
  '/orRoundedTax': {
    kind: `structural`,
    reason: `half-up guard for the Form OR-40 tax rate charts. Refs #93.`,
  },
  '/laTaxTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact IT-540 line 11, so the half-up guard can compare cents. Refs #93.`,
  },
  '/laRoundedTax': {
    kind: `structural`,
    reason: `half-up guard for IT-540 line 11. Refs #93.`,
  },
  '/laEicTimes100': {
    kind: `structural`,
    reason: `one hundred times the exact IT-540 line 16, so the half-up guard can compare cents. Refs #93.`,
  },
  '/laRoundedEic': {
    kind: `structural`,
    reason: `half-up guard for IT-540 line 16. Refs #93.`,
  },
  '/caTableFirstBandTop': {
    kind: `structural`,
    reason: `Form 540 tax table first band ends at $50. Refs #93.`,
  },
  '/caTableFirstMidpoint': {
    kind: `structural`,
    reason: `integer midpoint of the $1 through $50 tax-table band. Refs #93.`,
  },
  '/caTableBandOrigin': {
    kind: `structural`,
    reason: `$100 tax-table bands start at $51. Refs #93.`,
  },
  '/caTableBandSpan': {
    kind: `structural`,
    reason: `a tax-table band runs 99 dollars past its floor. Refs #93.`,
  },
  '/caTableHalf': {
    kind: `structural`,
    reason: `1/2 integer division for the tax-table midpoint. Refs #93.`,
  },
  '/caMillRoundAddend': {
    kind: `structural`,
    reason: `adds 5 mills so integer division by 10 rounds half up to the cent. Refs #93.`,
  },
  '/caMillsPerTen': {
    kind: `structural`,
    reason: `divides a mill count by 10 after the half-up addend. Refs #93.`,
  },
  '/caCentsPerDollar': {
    kind: `structural`,
    reason: `divides a cent count by 100. Not a tax rate. Refs #93.`,
  },
  '/caEitcAgiStop': {
    kind: `remaining`,
    reason: `CalEITC stop under federal AGI of $35,000 until the 2026 booklet posts. The 2025 FTB 3514 limit is federal AGI less than $32,901. Refs #93.`,
  },
};
for (const field of [
  `writablePtcAnnualPremium`,
  `writableAptcAnnualAmount`,
  ...[`Jan`, `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`, `Aug`, `Sep`, `Oct`, `Nov`, `Dec`].map(
    (m) => `writablePtcMonthlyPremium${m}`
  ),
]) {
  EXCEPTIONS[`/1095As/*/${field}`] = { kind: `structural`, reason: CENTS_INPUT };
}

const FACT_PATTERN = /<Fact path=["']([^"']+)["']>([\s\S]*?)<\/Fact>/g;
const AMOUNT_PATTERN = /<(Dollar|Int|Rational)>([^<]*)<\/\1>/g;

/** Non-zero dollars, rationals other than 0 and n/n, and ints of at least 100. */
function isGuardedLiteral(type: string, text: string): boolean {
  if (type === `Dollar`) return Number(text) !== 0;
  if (type === `Int`) return Math.abs(Number(text)) >= 100;
  if (type === `Rational`) {
    const [num, den] = text.split(`/`);
    return num !== `0` && num !== den;
  }
  return false;
}

function untaggedAmountFacts(modules: Map<string, string>): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const xml of modules.values()) {
    for (const m of xml.matchAll(FACT_PATTERN)) {
      if (m[2].includes(`<TaxYear>`)) continue;
      const amounts = [...m[2].matchAll(AMOUNT_PATTERN)]
        .filter((d) => isGuardedLiteral(d[1], d[2].trim()))
        .map((d) => `${d[1]}:${d[2].trim()}`);
      if (amounts.length) found.set(m[1], amounts);
    }
  }
  return found;
}

describe(`untagged Dollar, Rational, and large Int literals`, () => {
  const found = untaggedAmountFacts(readXmlModules());

  it(`appear only in facts listed as structural or remaining, each with a reason`, () => {
    const unlisted = [...found.keys()].filter((f) => !(f in EXCEPTIONS));
    expect(unlisted, `tag these facts <TaxYear> and cite them in the parameter file`).toEqual([]);
    for (const [fact, e] of Object.entries(EXCEPTIONS)) {
      expect(e.reason.length, fact).toBeGreaterThan(10);
    }
  });

  it(`lists no fact that has no untagged Dollar, Rational, or large Int literal`, () => {
    const stale = Object.keys(EXCEPTIONS).filter((f) => !found.has(f));
    expect(stale, `remove these from EXCEPTIONS`).toEqual([]);
  });
});
