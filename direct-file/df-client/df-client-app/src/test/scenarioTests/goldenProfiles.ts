// Golden end-to-end scenarios (synthetic data), #135: profiles 5 and 7, profile A (dividends + NIIT), profile B
// (Florida only), profile C (PA to FL part-year resident with AMT and NIIT), profile D (head of household, 65 or
// older, itemizing, with a qualifying child), profile E (PA to FL part-year resident with AMT and dividends),
// profile F (full-year Pennsylvania resident, head of household, with AMT and Schedule C), profile G (married
// filing jointly, Florida, two qualifying children: Schedule 8812, Form 2441 and the EITC), profile H
// (full-year Pennsylvania resident, Schedule E Part I residential rental, and dividends), profile I
// (married filing jointly, Florida, wages, standard deduction, AMTI inside the exemption phaseout),
// profile J (full-year Florida resident, single: W-2, Form 1099-DIV boxes 1a, 1b, and 2a, and Schedule E
// Part I rental income), and profile K (Florida full-year single, one Schedule C, Form 8995 with the line 14
// income limitation), and profile L (Florida full-year single: W-2, Schedule C, and Form 1099-INT boxes 8 and 9,
// with the box 9 amount on Form 6251 line 2g producing alternative minimum tax), and profile M
// (Golden M: full-year Pennsylvania resident, W-2 wages $60,000 with box 17 PA withholding $1,842,
// and one Schedule C, so PA-40 and PA-40 C both print on the public path), and profile N
// (Golden N: full-year Pennsylvania resident, single, one W-2 of $600,000, so PA-40, Form 6251 in the
// exemption phaseout, and Form 8959 run on the same return), and profile O
// (Golden O: full-year Florida resident, single, W-2 wages $150,000, Form 1099-DIV boxes 1a, 1b, 2a, 2f, and 6,
// and Schedule K-1 (Form 1041) boxes 3 and 4a, through Schedule D and the qualified dividends and capital gain
// tax worksheet in the 24% bracket, with an AMT check), and profile P
// (Golden P: full-year Alaska resident, single, W-2 wages $55,000 and the $1,200 Alaska Permanent Fund Dividend
// on Schedule 1 line 8g, with no state return), and profile Q
// (Golden Q: full-year Pennsylvania resident, married filing jointly, two qualifying children under 17 for the
// Child Tax Credit and Form 8812, one W-2, standard deduction, no Form 2441), and profile R
// (Golden R: full-year Florida resident, head of household, one qualifying child age 10, itemized deductions
// with the SALT cap and the 0.5% charitable floor, and Form 1099-INT box 9 on Form 6251 line 2g so alternative
// minimum tax is owed), and profile S
// (Golden S: full-year Florida resident, married filing jointly, both under 65, no dependents, standard deduction,
// two W-2s, and Form 1099-DIV boxes 12 and 13 so the standard-deduction add-back and the private activity bond
// dividends produce alternative minimum tax, with Form 8959 on the combined Medicare wages), and profile T
// (Golden T: full-year Florida resident, married filing jointly, both under 65, no dependents, standard deduction,
// one primary W-2, one spouse-owned Schedule C, Form 1099-DIV boxes 1a, 1b, 2a, and 2d through the Schedule D Tax
// Worksheet, the section 199A deduction, and estimated tax payments), and profile U
// (Golden U: full-year Florida resident, single, under 65, no dependents, standard deduction, one W-2, and one
// Form 1099-DIV with qualified dividends, capital gain distributions, and boxes 12 and 13, so Form 6251 Part III
// taxes the preferential income at 15% and Form 8960 computes net investment income tax), and profile V
// (Golden V: single filer who moves from Pennsylvania to Florida on July 1, wages only, so the PA-40 is a part-year
// return with residency oval P and no Schedule A), and profile W
// (Golden W: full-year Arizona resident, married filing jointly, both under 65, no dependents, two W-2s, Form 140),
// and profile X
// (Golden X: full-year Pennsylvania resident, married filing jointly, both under 65, no dependents, two W-2s, Form
// 8959 Additional Medicare Tax at the joint threshold with no employer withholding, and an AMT check that does not
// apply), and profile Y
// (Golden Y: full-year Florida resident, married filing separately, under 65, no dependents, standard deduction,
// one W-2, and Form 1099-INT boxes 8 and 9 so Form 6251 line 2g produces alternative minimum tax, with Form 8959
// at the $125,000 married-filing-separately threshold), and profile Z
// (Golden Z: full-year Pennsylvania resident, married filing separately, under 65, no dependents, standard deduction,
// one W-2 and Form 1099-DIV boxes 1a and 1b, so the MFS AMT exemption phases out and Form 6251 Part III produces
// alternative minimum tax, with Form 8960 and Form 8959 at the married-filing-separately thresholds), and profile AA
// (Golden AA: full-year Pennsylvania resident, married filing jointly, under 65, no dependents, standard deduction,
// two W-2s and Form 1099-DIV boxes 1a and 1b, so the joint AMT exemption phases out and Form 6251 Part III produces
// alternative minimum tax, with Form 8960 and Form 8959, including Part V withholding, at the joint thresholds), and
// profile AB
// (Golden AB: full-year Pennsylvania resident, head of household, one qualifying child under 17, standard deduction,
// one W-2 and Form 1099-DIV boxes 1a and 1b equal, so the unmarried AMT exemption phases out and Form 6251 Part III
// produces alternative minimum tax, with Form 8960 at the $200,000 threshold and a fully phased-out child tax credit), and
// profile AC
// (Golden AC: full-year Pennsylvania resident, married filing jointly, under 65, no dependents, standard deduction,
// two W-2s each at or under $200,000, Form 1099-INT box 1, and Form 1099-DIV boxes 1a and 1b, so the joint AMT
// exemption phases out and Form 6251 Part III produces alternative minimum tax, with Form 8960 and Form 8959 at the
// joint thresholds and no employer 0.9% withholding), and profile AD
// (Golden AD: full-year Florida resident, single, under 65, no dependents, standard deduction, one W-2 of $650,000
// and Form 1099-INT box 1 of $2,000, so the unmarried AMT exemption phases out, Form 8959 is 0.9% of Medicare wages
// over $200,000, and Form 8960 is 3.8% of the $2,000 of interest, with no state return), and profile AE
// (Golden AE: full-year Florida resident, single, under 65, no dependents, standard deduction, one W-2 of $180,000
// and one Schedule K-1 (Form 1041) with box 1 interest $5,000 and box 12 code A $40,000, so Form 6251 line 2j
// produces alternative minimum tax, with no NIIT, no Form 8959, and no state return), and profile AF
// (Golden AF: single filer who moves from Florida to Pennsylvania on April 1, wages only, so the PA-40 is a
// part-year return with residency oval P and school code 22275), and profile AG
// (Golden AG: full-year Florida resident, single, itemized real estate tax at the $40,400 cap, and Form 1099-INT
// boxes 8 and 9, so Form 6251 line 2a and line 2g produce alternative minimum tax).
// Every name, SSN, address, EIN and payer
// in this file is made up. SSNs use the 900-999 area (never issued by SSA), with group numbers outside the ITIN
// ranges, or group 00 (never issued by SSA either), so no fixture can match a real person. The expected figures are
// hand-computed in goldenProfiles.test.ts.
import {
  createAddressWrapper,
  createBooleanWrapper,
  createCollectionItemWrapper,
  createCollectionWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEinWrapper,
  createEnumWrapper,
  createMultEnumWrapper,
  createStringWrapper,
  createTinWrapper,
} from '../persistenceWrappers.js';
import {
  baseFilerData,
  filerWithW2NoDeductionsNoCreditsBaseData,
  makeChildData,
  mfjFilerData,
  mfsFilerData,
  primaryFilerId,
  singleFilerData,
  spouseId,
} from '../testData.js';

export const GOLDEN_SSN_PATTERN = /^9\d{2}-?\d{2}-?\d{4}$/;

/**
 * SSN-shaped test numbers a golden profile may use where the fact graph must read a TIN as an SSN (a 9xx area is
 * never an SSN to the fact graph, Tin.isSSN). Each one has group number 00, which SSA never assigns:
 * https://www.ssa.gov/employer/randomizationfaqs.html "SSN randomization will not assign group number 00 or serial
 * number 0000. SSNs containing group number 00 or serial number 0000 will continue to be invalid."
 * goldenProfiles.test.ts checks the group number.
 */
export const GOLDEN_SSN_ALLOWLIST: readonly string[] = [
  `444-00-4444`,
  `444-00-0333`,
  `444-00-1007`,
  `444-00-1008`,
  `444-00-2001`,
  `444-00-2002`,
  `444-00-2003`,
  `444-00-2004`,
  `444-00-2005`,
  `444-00-2006`,
  `444-00-2007`,
  `444-00-2008`,
  `444-00-2009`,
  `444-00-2010`,
  `444-00-2011`,
  `444-00-2012`,
  `444-00-2013`,
  `444-00-2014`,
  `444-00-2015`,
  `444-00-2016`,
  `444-00-2017`,
  `444-00-2018`,
  `444-00-2019`,
  `444-00-2020`,
  `444-00-2021`,
  `444-00-2022`,
  `444-00-2023`,
  `444-00-2024`,
  `444-00-2025`,
  `444-00-2026`,
  `444-00-2027`,
  `444-00-2028`,
  `444-00-2029`,
  `444-00-2030`,
  `444-00-2031`,
  `444-00-2032`,
  `444-00-2033`,
  `444-00-2034`,
];

export const isGoldenTestTin = (tin: string) => GOLDEN_SSN_PATTERN.test(tin) || GOLDEN_SSN_ALLOWLIST.includes(tin);

const noW2 = Object.fromEntries(
  Object.entries(filerWithW2NoDeductionsNoCreditsBaseData).filter(([k]) => !k.startsWith(`/formW2s`))
);

type Person = { first: string; last: string; ssn: [string, string, string]; dob: string };
type Home = { street: string; city: string; zip: string; state: string };

const single = (p: Person, home: Home) => ({
  ...noW2,
  ...baseFilerData,
  ...singleFilerData,
  [`/filers/#${primaryFilerId}/firstName`]: createStringWrapper(p.first),
  [`/filers/#${primaryFilerId}/writableMiddleInitial`]: createStringWrapper(``),
  [`/filers/#${primaryFilerId}/lastName`]: createStringWrapper(p.last),
  [`/filers/#${primaryFilerId}/occupation`]: createStringWrapper(`Analyst`),
  [`/filers/#${primaryFilerId}/tin`]: createTinWrapper({ area: p.ssn[0], group: p.ssn[1], serial: p.ssn[2] }),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(p.dob),
  [`/filers/#${primaryFilerId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/email': { $type: `gov.irs.factgraph.persisters.EmailAddressWrapper`, item: { email: `filer@example.com` } },
  '/address': createAddressWrapper(home.street, home.city, home.zip, home.state),
  '/livedTogetherAllYearWithSpouse': createBooleanWrapper(true),
  '/hasAmtPreferenceItems': createBooleanWrapper(false),
  '/paHasUnreimbursedEmployeeExpenses': createBooleanWrapper(false),
  '/paHasUnsupportedItems': createBooleanWrapper(false),
  '/paHasEstimatedInstallmentPayments': createBooleanWrapper(false),
  // PA-40 C Form 8271 / tax-shelter screener. Answered no when Schedule C is present; complete false without Sch C.
  '/paHasScheduleCTaxShelter': createBooleanWrapper(false),
  // Interview answers that clear the remaining screening questions (all "no").
  '/someFilerHadNonW2HsaActivity': createBooleanWrapper(false),
  '/writablePrimaryFilerHadNonW2HsaActivity': createBooleanWrapper(false),
  '/hasHouseholdEmployeeScheduleH': createBooleanWrapper(false),
  '/writableHasHsaExcessContributionsPreviousYear': createBooleanWrapper(false),
  '/writableHasHsaWithdrawnExcessContributionsYesNo': createBooleanWrapper(false),
  '/writableHasPtcQualifyingPlan': createBooleanWrapper(false),
  '/overtimeNotOnW2CodeTT': createBooleanWrapper(false),
  '/hasUnreportedTips': createBooleanWrapper(false),
  '/hadSelfEmploymentIncome': createBooleanWrapper(false),
  '/hasHsaMedicalSavingsAccountType': createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/hasMadeQualifiedHsaFundingDistribution`]: createBooleanWrapper(false),
  '/writableHasAdvancedPtc': createBooleanWrapper(false),
});

export type W2 = {
  id: string;
  employer: string;
  ein: [string, string];
  box1: number;
  box2: number;
  box3?: number;
  box4?: number;
  box5?: number;
  box6?: number;
  box16?: number;
  box17?: number;
  paPartYearState?: `pa` | `fl`;
  residentPeriodWages?: number;
  /** Defaults to the primary filer. */
  filerId?: string;
  /** Defaults to the `ssn` argument of `w2s`. */
  tin?: [string, string, string];
};
const w2s = (ssn: [string, string, string], ...forms: W2[]) => {
  let out: Record<string, unknown> = { '/formW2s': createCollectionWrapper(forms.map((f) => f.id)) };
  for (const f of forms) {
    const p = `/formW2s/#${f.id}`;
    const tin = f.tin ?? ssn;
    out = {
      ...out,
      [`${p}/filer`]: createCollectionItemWrapper(f.filerId ?? primaryFilerId),
      [`${p}/employerName`]: createStringWrapper(f.employer),
      [`${p}/ein`]: createEinWrapper(...f.ein),
      [`${p}/employerAddress`]: createAddressWrapper(`500 Sample Ave`, `Harrisburg`, `17101`, `PA`),
      [`${p}/addressMatchesReturn`]: createBooleanWrapper(true),
      [`${p}/statutoryEmployee`]: createBooleanWrapper(false),
      [`${p}/thirdPartySickPay`]: createBooleanWrapper(false),
      [`${p}/hasRRTACodes`]: createBooleanWrapper(false),
      [`${p}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
      [`${p}/tin`]: createTinWrapper({ area: tin[0], group: tin[1], serial: tin[2] }),
      [`${p}/nonstandardOrCorrectedChoice`]: createEnumWrapper(`neither`, `/w2NonstandardCorrectedOptions`),
      [`${p}/writableCombatPay`]: createDollarWrapper(`0`),
      [`${p}/writableDependentCareBenefits`]: createDollarWrapper(`0`),
      [`${p}/writableWages`]: createDollarWrapper(`${f.box1}`),
      [`${p}/writableFederalWithholding`]: createDollarWrapper(`${f.box2}`),
      ...(f.box3 === undefined ? {} : { [`${p}/writableOasdiWages`]: createDollarWrapper(`${f.box3}`) }),
      ...(f.box4 === undefined ? {} : { [`${p}/writableOasdiWithholding`]: createDollarWrapper(`${f.box4}`) }),
      ...(f.box5 === undefined ? {} : { [`${p}/writableMedicareWages`]: createDollarWrapper(`${f.box5}`) }),
      ...(f.box6 === undefined ? {} : { [`${p}/writableMedicareWithholding`]: createDollarWrapper(`${f.box6}`) }),
      ...(f.box16 === undefined && f.box17 === undefined
        ? {}
        : { [`${p}/writableState`]: createEnumWrapper(`sameState`, `/incomeFormStateOptions`) }),
      ...(f.box16 === undefined ? {} : { [`${p}/writableStateWages`]: createDollarWrapper(`${f.box16}`) }),
      ...(f.box17 === undefined ? {} : { [`${p}/writableStateWithholding`]: createDollarWrapper(`${f.box17}`) }),
      ...(f.paPartYearState === undefined
        ? {}
        : { [`${p}/paPartYearW2State`]: createEnumWrapper(f.paPartYearState, `/paPartYearW2StateOptions`) }),
      ...(f.residentPeriodWages === undefined
        ? {}
        : { [`${p}/paPartYearResidentPeriodWages`]: createDollarWrapper(`${f.residentPeriodWages}`) }),
    };
  }
  return out;
};

const interest = (id: string, payer: string, box1: number) => ({
  '/interestReports': createCollectionWrapper([id]),
  [`/interestReports/#${id}/payer`]: createStringWrapper(payer),
  [`/interestReports/#${id}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/interestReports/#${id}/has1099`]: createBooleanWrapper(true),
  [`/interestReports/#${id}/writable1099Amount`]: createDollarWrapper(`${box1}`),
  [`/interestReports/#${id}/writableInterestOnGovernmentBonds`]: createDollarWrapper(`0`),
  [`/interestReports/#${id}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
});

/** Form 1099-INT with box 1 at $0, box 8 (Form 1040 line 2a), and box 9 (Form 6251 line 2g). */
const taxExemptInterest = (id: string, payer: string, box8: number, box9: number) => ({
  ...interest(id, payer, 0),
  [`/interestReports/#${id}/writableTaxExemptInterest`]: createDollarWrapper(`${box8}`),
  [`/interestReports/#${id}/writableSpecifiedPrivateActivityBondInterest`]: createDollarWrapper(`${box9}`),
});

const qualifiedDividends = (id: string, payer: string, box1a: number, box1b: number, box2a?: number) => ({
  '/dividendReports': createCollectionWrapper([id]),
  [`/dividendReports/#${id}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/dividendReports/#${id}/payer`]: createStringWrapper(payer),
  [`/dividendReports/#${id}/ordinaryDividends`]: createDollarWrapper(`${box1a}`),
  [`/dividendReports/#${id}/writableQualifiedDividends`]: createDollarWrapper(`${box1b}`),
  ...(box2a === undefined
    ? {}
    : { [`/dividendReports/#${id}/writableCapitalGainDistributions`]: createDollarWrapper(`${box2a}`) }),
  [`/dividendReports/#${id}/qualifiedDividendsHoldingPeriodNotMet`]: createBooleanWrapper(false),
  [`/dividendReports/#${id}/hasUnsupportedBoxes`]: createBooleanWrapper(false),
  [`/dividendReports/#${id}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/dividendReports/#${id}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  '/dividendReportsIsDone': createBooleanWrapper(true),
});

/**
 * Form 1099-DIV with box 12 (Form 1040 line 2a) and box 13 (Form 6251 line 2g). Every other dollar box stays unset,
 * which the derived facts read as $0. Box 1a is the one required writable: a blank box 1a leaves the form incomplete,
 * so it is stored as $0.
 */
const exemptInterestDividends = (id: string, payer: string, box12: number, box13: number) => ({
  '/dividendReports': createCollectionWrapper([id]),
  [`/dividendReports/#${id}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/dividendReports/#${id}/payer`]: createStringWrapper(payer),
  [`/dividendReports/#${id}/ordinaryDividends`]: createDollarWrapper(`0`),
  [`/dividendReports/#${id}/writableExemptInterestDividends`]: createDollarWrapper(`${box12}`),
  [`/dividendReports/#${id}/writableSpecifiedPrivateActivityBondInterestDividends`]: createDollarWrapper(`${box13}`),
  [`/dividendReports/#${id}/hasUnsupportedBoxes`]: createBooleanWrapper(false),
  [`/dividendReports/#${id}/receivedAsNominee`]: createBooleanWrapper(false),
  [`/dividendReports/#${id}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  '/dividendReportsIsDone': createBooleanWrapper(true),
});

const casey: Person = { first: `Casey`, last: `Sample`, ssn: [`900`, `41`, `1001`], dob: `1980-02-17` };
const morgan: Person = { first: `Morgan`, last: `Sample`, ssn: [`900`, `42`, `1002`], dob: `1981-08-30` };
const taylor: Person = { first: `Taylor`, last: `Placeholder`, ssn: [`900`, `43`, `1003`], dob: `1992-04-03` };
const avery: Person = { first: `Avery`, last: `Sample`, ssn: [`900`, `12`, `3456`], dob: `1975-03-09` };
const jordan: Person = { first: `Jordan`, last: `Example`, ssn: [`900`, `23`, `4567`], dob: `1988-11-21` };
const riley: Person = { first: `Riley`, last: `Placeholder`, ssn: [`900`, `34`, `5678`], dob: `1990-05-14` };

/**
 * Profile 5: single Florida resident (no state return), high W-2 wages plus large qualified dividends:
 * Form 6251 AMT, Form 8959 Additional Medicare Tax (and Form 8960 NIIT on the dividends).
 */
export const profile5AmtAnd8959 = {
  ...single(avery, { street: `123 Example St`, city: `Tallahassee`, zip: `32301`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(avery.ssn, {
    id: `13500000-0000-4000-8000-000000000501`,
    employer: `Example Widgets LLC`,
    ein: [`00`, `0000501`],
    box1: 250000,
    box2: 70000,
    box5: 250000,
    box6: 4075,
  }),
  ...qualifiedDividends(`13500000-0000-4000-8000-000000000502`, `Example Index Fund`, 1000000, 1000000),
};

/** Profile 7a: PA full-year resident, single: W-2 and 1099-INT. */
export const profile7PaFullYear = {
  ...single(jordan, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  ...w2s(jordan.ssn, {
    id: `13500000-0000-4000-8000-000000000701`,
    employer: `Sample Manufacturing Co`,
    ein: [`00`, `0000701`],
    box1: 62000,
    box2: 5000,
    box16: 65000,
    box17: 2100,
  }),
  ...interest(`13500000-0000-4000-8000-000000000702`, `Example Savings Bank`, 800),
};

/** Profile 7b: part-year resident, moves from PA to FL on July 1, 2026, single: one W-2 from each state. */
export const profile7PaToFlPartYear = {
  ...single(riley, { street: `123 Example St`, city: `Tallahassee`, zip: `32301`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
  '/paPartYearMove': createEnumWrapper(`paToFl`, `/paPartYearMoveOptions`),
  '/paPartYearMoveDate': createDayWrapper(`2026-07-01`),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  ...w2s(
    riley.ssn,
    {
      id: `13500000-0000-4000-8000-000000000711`,
      employer: `Sample Manufacturing Co`,
      ein: [`00`, `0000701`],
      box1: 30000,
      box2: 2500,
      box16: 30000,
      box17: 1000,
      paPartYearState: `pa`,
    },
    {
      id: `13500000-0000-4000-8000-000000000712`,
      employer: `Example Coastal Services Inc`,
      ein: [`00`, `0000712`],
      box1: 40000,
      box2: 3500,
      paPartYearState: `fl`,
      residentPeriodWages: 0,
    }
  ),
};

const spouse = (p: Person) => ({
  [`/filers/#${spouseId}/firstName`]: createStringWrapper(p.first),
  [`/filers/#${spouseId}/writableMiddleInitial`]: createStringWrapper(``),
  [`/filers/#${spouseId}/lastName`]: createStringWrapper(p.last),
  [`/filers/#${spouseId}/occupation`]: createStringWrapper(`Designer`),
  [`/filers/#${spouseId}/tin`]: createTinWrapper({ area: p.ssn[0], group: p.ssn[1], serial: p.ssn[2] }),
  [`/filers/#${spouseId}/dateOfBirth`]: createDayWrapper(p.dob),
});

/**
 * Profile A: single Florida resident, W-2 wages $210,000 plus Form 1099-DIV ordinary dividends $20,000 (qualified
 * $15,000): Form 8960 NIIT on the dividends, Form 8959 on wages over $200,000, QDCG worksheet.
 */
export const profileADividendsNiit = {
  ...single(casey, { street: `123 Example St`, city: `Orlando`, zip: `32801`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(casey.ssn, {
    id: `13500000-0000-4000-8000-000000000a01`,
    employer: `Example Analytics LLC`,
    ein: [`00`, `0000101`],
    box1: 210000,
    box2: 40000,
    box5: 210000,
    // 1.45% x 210,000 = 3,045, plus the employer's 0.9% on wages over $200,000 (IRC §3102(f)(1)): 90.
    box6: 3135,
  }),
  ...qualifiedDividends(`13500000-0000-4000-8000-000000000a02`, `Example Dividend Fund`, 20000, 15000),
};

/** Profile A boundary row: the same income on a joint return (spouse with no income). */
export const profileADividendsNiitMfj = {
  ...profileADividendsNiit,
  ...mfjFilerData,
  ...spouse(morgan),
  // Spouse state-scope screening answers: same state as the filer, no Alaska PFD, no income forms.
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`noForms`, `/primaryFilerW2And1099IntStateOptions`),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(casey.dob),
};

/** Profile A boundary row: married filing separately, W-2 $124,001 plus $1,000 dividends (MAGI $125,001). */
export const profileADividendsNiitMfs = {
  ...profileADividendsNiit,
  ...mfsFilerData,
  ...spouse(morgan),
  // Separate-return screening answers: the spouse files their own return, doesn't itemize, has an SSN (not an
  // NRA TIN), isn't 65 or older and has no gross income.
  '/MFSLivingSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseHasNRTIN': createBooleanWrapper(false),
  '/spouseItemizes': createBooleanWrapper(false),
  '/MFSSpouse65OrOlder': createBooleanWrapper(false),
  '/MFSSpouseHasGrossIncome': createBooleanWrapper(false),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(casey.dob),
  ...w2s(casey.ssn, {
    id: `13500000-0000-4000-8000-000000000a01`,
    employer: `Example Analytics LLC`,
    ein: [`00`, `0000101`],
    box1: 124001,
    box2: 20000,
    box5: 124001,
    box6: 1798,
  }),
  ...qualifiedDividends(`13500000-0000-4000-8000-000000000a02`, `Example Dividend Fund`, 1000, 1000),
};

/** Profile B: single Florida resident, no state return: W-2, Form 1099-INT and Form 1099-DIV. */
export const profileBFloridaOnly = {
  ...single(taylor, { street: `123 Example St`, city: `Jacksonville`, zip: `32202`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(taylor.ssn, {
    id: `13500000-0000-4000-8000-000000000b01`,
    employer: `Example Coastal Services Inc`,
    ein: [`00`, `0000201`],
    box1: 48000,
    box2: 4000,
  }),
  ...interest(`13500000-0000-4000-8000-000000000b02`, `Example Savings Bank`, 600),
  ...qualifiedDividends(`13500000-0000-4000-8000-000000000b03`, `Example Index Fund`, 900, 400),
};

/** Profile B negative row: the same return with $150 of state income tax withheld in W-2 box 17. */
export const profileBFloridaStateWithholding = {
  ...profileBFloridaOnly,
  ...w2s(taylor.ssn, {
    id: `13500000-0000-4000-8000-000000000b01`,
    employer: `Example Coastal Services Inc`,
    ein: [`00`, `0000201`],
    box1: 48000,
    box2: 4000,
    box16: 48000,
    box17: 150,
  }),
};

/** One Form 8949 box D (long-term, basis reported) sale. */
export const form8949Sale = (id: string, acquired: string, sold: string, proceeds: number, basis: number) => ({
  '/form8949Transactions': createCollectionWrapper([id]),
  [`/form8949Transactions/#${id}/description`]: createStringWrapper(`100 sh Example Index Fund`),
  [`/form8949Transactions/#${id}/dateAcquired`]: createDayWrapper(acquired),
  [`/form8949Transactions/#${id}/dateAcquiredKind`]: createEnumWrapper(`date`, `/form8949DateAcquiredKindOptions`),
  [`/form8949Transactions/#${id}/dateSold`]: createDayWrapper(sold),
  [`/form8949Transactions/#${id}/proceeds`]: createDollarWrapper(`${proceeds}`),
  [`/form8949Transactions/#${id}/costBasis`]: createDollarWrapper(`${basis}`),
  [`/form8949Transactions/#${id}/box`]: createEnumWrapper(`D`, `/form8949BoxOptions`),
  [`/form8949Transactions/#${id}/holdingPeriod`]: createEnumWrapper(`longTerm`, `/form8949HoldingPeriodOptions`),
  [`/form8949Transactions/#${id}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  '/form8949TransactionsIsDone': createBooleanWrapper(true),
});

/**
 * Profile C: single, moved from Pennsylvania to Florida on July 1, 2026 (PA part-year resident). A PA W-2 for the PA
 * period and a FL W-2 for the FL period, plus a $350,000 long-term gain from a sale in the FL period: Form 6251 AMT
 * inside the exemption phaseout (the 50% rate), Form 8960 NIIT on the gain, and a PA-40 that leaves the gain out
 * (a nonresident is not taxed on gains from intangible property).
 */
const quinn: Person = { first: `Quinn`, last: `Example`, ssn: [`444`, `00`, `4444`], dob: `1979-09-12` };
export const profileCPaW2: W2 = {
  id: `13500000-0000-4000-8000-000000000c01`,
  employer: `Sample Manufacturing Co`,
  ein: [`00`, `0000301`],
  box1: 150000,
  box2: 30000,
  box5: 150000,
  // 1.45% x 150,000; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 2175,
  box16: 150000,
  box17: 4700,
  paPartYearState: `pa`,
};
export const profileCFlW2: W2 = {
  id: `13500000-0000-4000-8000-000000000c02`,
  employer: `Example Coastal Services Inc`,
  ein: [`00`, `0000302`],
  box1: 100000,
  box2: 20000,
  box5: 100000,
  // 1.45% x 100,000; no 0.9% (under $200,000 from this employer).
  box6: 1450,
  paPartYearState: `fl`,
  residentPeriodWages: 0,
};
export const profileCSaleId = `13500000-0000-4000-8000-000000000c03`;
export const profileCPaToFlAmtNiit = {
  ...single(quinn, { street: `123 Example St`, city: `Tallahassee`, zip: `32301`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
  '/paPartYearMove': createEnumWrapper(`paToFl`, `/paPartYearMoveOptions`),
  '/paPartYearMoveDate': createDayWrapper(`2026-07-01`),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  ...w2s(quinn.ssn, profileCPaW2, profileCFlW2),
  ...form8949Sale(profileCSaleId, `2020-03-02`, `2026-09-15`, 450000, 100000),
};

/** Profile C negative-row inputs (each row in goldenProfiles.test.ts changes one thing). */
export const profileCRows = {
  w2s: (...forms: W2[]) => w2s(quinn.ssn, ...forms),
  interest,
  qualifiedDividends,
  spouse: () => spouse(morgan),
};

/**
 * Profile D: head of household, Florida resident, filer born March 15, 1960 (66 at the end of 2026), one daughter
 * born May 1, 2010 who lived in the home all year. W-2 wages $125,000 and $1,000 of Form 1099-INT interest; itemizes
 * $41,500 of real estate tax, $500 of personal property tax, $15,000 of mortgage interest and $3,000 of cash gifts:
 * the $40,400 SALT cap, the 0.5%-of-AGI charitable floor, the Schedule 1-A senior deduction phaseout, Form 6251 with
 * no AMT, and the child tax credit.
 */
const dana: Person = { first: `Dana`, last: `Example`, ssn: [`444`, `00`, `4444`], dob: `1960-03-15` };
export const profileDChildId = `13500000-0000-4000-8000-000000000d03`;
export const profileDW2: W2 = {
  id: `13500000-0000-4000-8000-000000000d01`,
  employer: `Example Coastal Services Inc`,
  ein: [`00`, `0000401`],
  box1: 125000,
  box2: 14000,
  box3: 125000,
  // 6.2% x 125,000 (IRC §3101(a), https://www.law.cornell.edu/uscode/text/26/3101).
  box4: 7750,
  box5: 125000,
  // 1.45% x 125,000 = 1,812.50; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 1812.5,
};
export const profileDHohItemizerChild = {
  ...single(dana, { street: `123 Example St`, city: `Gainesville`, zip: `32601`, state: `FL` }),
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/familyAndHousehold': createCollectionWrapper([profileDChildId]),
  ...makeChildData(profileDChildId, `2010-05-01`),
  [`/familyAndHousehold/#${profileDChildId}/firstName`]: createStringWrapper(`Riley`),
  [`/familyAndHousehold/#${profileDChildId}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${profileDChildId}/monthsLivedWithTPInUS`]: createEnumWrapper(
    `twelve`,
    `/monthsLivedWithTPInUSOptions`
  ),
  [`/familyAndHousehold/#${profileDChildId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `0333` }),
  [`/familyAndHousehold/#${profileDChildId}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileDChildId}/unableToCareForSelf`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileDChildId}/tpPaidMostOfHomeUpkeep`]: createBooleanWrapper(true),
  '/hohQualifyingPerson': createCollectionItemWrapper(profileDChildId),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  ...w2s(dana.ssn, profileDW2),
  ...interest(`13500000-0000-4000-8000-000000000d02`, `Example Savings Bank`, 1000),
  '/scheduleAWantsToItemize': createBooleanWrapper(true),
  '/scheduleAWritableMedical': createDollarWrapper(`0`),
  '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
  '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`41500`),
  '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`500`),
  '/scheduleAWritableMortgageInterest': createDollarWrapper(`15000`),
  '/scheduleAWritableCashGifts': createDollarWrapper(`3000`),
  '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
  '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
};

/**
 * Profile E: single, moved from Pennsylvania to Florida on July 1, 2026. Same wages and FL-period long-term gain as
 * profile C, plus $2,000 of qualified dividends received entirely while a PA resident (PA Schedule B line 4 is $0
 * because none were received while a nonresident). Form 6251 AMT inside the
 * exemption phaseout, Form 8960 on the dividends and the gain, and a PA-40 that taxes the dividends and the PA wages.
 */
const parker: Person = { first: `Parker`, last: `Example`, ssn: [`900`, `45`, `1006`], dob: `1982-06-18` };
export const profileEPaW2: W2 = {
  id: `13500000-0000-4000-8000-000000000e01`,
  employer: `Sample Manufacturing Co`,
  ein: [`00`, `0000801`],
  box1: 150000,
  box2: 30000,
  box5: 150000,
  // 1.45% x 150,000; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 2175,
  box16: 150000,
  box17: 4700,
  paPartYearState: `pa`,
};
export const profileEFlW2: W2 = {
  id: `13500000-0000-4000-8000-000000000e02`,
  employer: `Example Coastal Services Inc`,
  ein: [`00`, `0000802`],
  box1: 100000,
  box2: 20000,
  box5: 100000,
  // 1.45% x 100,000; no 0.9% (under $200,000 from this employer).
  box6: 1450,
  paPartYearState: `fl`,
  residentPeriodWages: 0,
};
export const profileESaleId = `13500000-0000-4000-8000-000000000e03`;
export const profileEDividendId = `13500000-0000-4000-8000-000000000e04`;
export const profileEPaToFlAmtDividends = {
  ...single(parker, { street: `123 Example St`, city: `Tallahassee`, zip: `32301`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
  '/paPartYearMove': createEnumWrapper(`paToFl`, `/paPartYearMoveOptions`),
  '/paPartYearMoveDate': createDayWrapper(`2026-07-01`),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/paPartYearResidentDividends': createDollarWrapper(`2000`),
  ...w2s(parker.ssn, profileEPaW2, profileEFlW2),
  ...form8949Sale(profileESaleId, `2020-03-02`, `2026-09-15`, 450000, 100000),
  ...qualifiedDividends(profileEDividendId, `Example Dividend Fund`, 2000, 2000),
};

/**
 * Profile F: full-year Pennsylvania resident, head of household, one child. W-2 wages plus one Schedule C
 * (single expense total) sized so taxable income before the section 199A deduction is exactly the head-of-household
 * Form 8995 threshold, and the $40,400 SALT cap produces Form 6251 AMT. PA-40 line 4 stays $0: any Schedule C on a
 * PA-40 stops the return. Form 8995 is computed and the PDF prints (#17). Submission still stops because there
 * is no MeF mapping.
 */
const skyler: Person = { first: `Skyler`, last: `Example`, ssn: [`444`, `00`, `1007`], dob: `1985-04-12` };
export const profileFBusinessId = `13500000-0000-4000-8000-000000000f01`;
export const profileFChildId = `13500000-0000-4000-8000-000000000f03`;
export const profileFW2: W2 = {
  id: `13500000-0000-4000-8000-000000000f02`,
  employer: `Sample Manufacturing Co`,
  ein: [`00`, `0000901`],
  box1: 190000,
  box2: 40000,
  box3: 184500,
  // 6.2% x 184,500 (the OASDI wage base). IRC §3101(a).
  box4: 11439,
  box5: 190000,
  // 1.45% x 190,000; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 2755,
  box16: 190000,
  box17: 6000,
};
export const profileFPaAmtScheduleC = {
  ...single(skyler, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  [`/filers/#${primaryFilerId}/occupation`]: createStringWrapper(`Consultant`),
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/familyAndHousehold': createCollectionWrapper([profileFChildId]),
  ...makeChildData(profileFChildId, `2014-06-01`),
  [`/familyAndHousehold/#${profileFChildId}/firstName`]: createStringWrapper(`Rowan`),
  [`/familyAndHousehold/#${profileFChildId}/writableMiddleInitial`]: createStringWrapper(``),
  [`/familyAndHousehold/#${profileFChildId}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${profileFChildId}/monthsLivedWithTPInUS`]: createEnumWrapper(
    `twelve`,
    `/monthsLivedWithTPInUSOptions`
  ),
  [`/familyAndHousehold/#${profileFChildId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `1008` }),
  [`/familyAndHousehold/#${profileFChildId}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileFChildId}/unableToCareForSelf`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileFChildId}/tpPaidMostOfHomeUpkeep`]: createBooleanWrapper(true),
  '/hohQualifyingPerson': createCollectionItemWrapper(profileFChildId),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  ...w2s(skyler.ssn, profileFW2),
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  // Answered no. Unanswered, /flowKnockoutScheduleSEOutOfScope stays incomplete and refuses the print.
  // 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(14), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l).
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([profileFBusinessId]),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileFBusinessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/scheduleCBusinesses/#${profileFBusinessId}/businessName`]: createStringWrapper(`Example Consulting`),
  [`/scheduleCBusinesses/#${profileFBusinessId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileFBusinessId}/writableGrossReceipts`]: createDollarWrapper(`64858`),
  [`/scheduleCBusinesses/#${profileFBusinessId}/writableTotalExpenses`]: createDollarWrapper(`12000`),
  '/scheduleAWantsToItemize': createBooleanWrapper(true),
  '/scheduleAWritableMedical': createDollarWrapper(`0`),
  '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
  '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`40400`),
  '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`0`),
  '/scheduleAWritableMortgageInterest': createDollarWrapper(`0`),
  '/scheduleAWritableCashGifts': createDollarWrapper(`0`),
  '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
  '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
};

/**
 * Profile G (issue #135 suggested profile 2): married filing jointly, Florida resident, two qualifying children.
 * Each spouse has $28,000 of W-2 wages. Each child has $3,000 of qualifying care expenses (Form 2441). Schedule 8812,
 * the child and dependent care credit, and the earned income credit for two children are all computed. Neither child
 * is another person's qualifying child, so Schedule EIC is live (#17). The return still stops when a child is the
 * qualifying child of more than one person (26 U.S.C. 152(c)(4)), which this profile does not set.
 */
const harper: Person = { first: `Harper`, last: `Example`, ssn: [`444`, `00`, `2001`], dob: `1985-06-12` };
const reese: Person = { first: `Reese`, last: `Example`, ssn: [`444`, `00`, `2002`], dob: `1986-11-03` };
export const profileGChild1Id = `13500000-0000-4000-8000-000000001003`;
export const profileGChild2Id = `13500000-0000-4000-8000-000000001004`;
const profileGChild = (id: string, dob: string, first: string, serial: string) => ({
  ...makeChildData(id, dob),
  [`/familyAndHousehold/#${id}/firstName`]: createStringWrapper(first),
  [`/familyAndHousehold/#${id}/writableMiddleInitial`]: createStringWrapper(``),
  [`/familyAndHousehold/#${id}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${id}/monthsLivedWithTPInUS`]: createEnumWrapper(`twelve`, `/monthsLivedWithTPInUSOptions`),
  [`/familyAndHousehold/#${id}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial }),
  [`/familyAndHousehold/#${id}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${id}/unableToCareForSelf`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${id}/cdccHasDependentCareExpenses`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${id}/cdccHadExpensesPaidToQualifyingProvider`]: createBooleanWrapper(true),
  [`/familyAndHousehold/#${id}/writableCdccQualifyingExpenseAmount`]: createDollarWrapper(`3000`),
});
export const profileGPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000001001`,
  employer: `Example Harbor Co`,
  ein: [`00`, `0002101`],
  box1: 28000,
  box2: 500,
  box3: 28000,
  // 6.2% x 28,000 (IRC §3101(a), https://www.law.cornell.edu/uscode/text/26/3101).
  box4: 1736,
  box5: 28000,
  // 1.45% x 28,000; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 406,
  filerId: primaryFilerId,
  tin: harper.ssn,
};
export const profileGSpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000001002`,
  employer: `Sample Studio LLC`,
  ein: [`00`, `0002102`],
  box1: 28000,
  box2: 500,
  box3: 28000,
  box4: 1736,
  box5: 28000,
  box6: 406,
  filerId: spouseId,
  tin: reese.ssn,
};
export const profileGMfjTwoChildren = {
  ...single(harper, { street: `123 Example St`, city: `Tampa`, zip: `33602`, state: `FL` }),
  ...mfjFilerData,
  ...spouse(reese),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(harper.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  '/familyAndHousehold': createCollectionWrapper([profileGChild1Id, profileGChild2Id]),
  ...profileGChild(profileGChild1Id, `2018-04-12`, `Robin`, `2003`),
  ...profileGChild(profileGChild2Id, `2020-09-15`, `Sky`, `2004`),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(true),
  '/writableCdccTotalQualifiedDependentCareExpenses': createDollarWrapper(`6000`),
  '/cdccHasCreditForPriorYearExpenses': createBooleanWrapper(false),
  '/cdccClaimedCreditForPriorYearExpenses': createBooleanWrapper(true),
  '/cdccClaimedMaxCreditForPriorTaxYear': createBooleanWrapper(true),
  '/receivedImproperClaims': createBooleanWrapper(false),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  // Schedule 3-A line 7 yes, line 8 yes: a U.S. citizen who wants the federal public benefit keeps line 32b at $0,
  // so the EIC and the additional child tax credit stay in the refund. 8 U.S.C. 1641(b).
  '/schedule3AWantsFederalPublicBenefit': createBooleanWrapper(true),
  '/schedule3AIsCitizenNationalOrQualifiedAlien': createBooleanWrapper(true),
  ...w2s(harper.ssn, profileGPrimaryW2, profileGSpouseW2),
};

/** Profile G with a different pair of W-2s (negative rows). */
export const profileGWithW2s = (...forms: W2[]) => ({
  ...profileGMfjTwoChildren,
  ...w2s(harper.ssn, ...forms),
});

/**
 * Profile H: full-year Pennsylvania resident, single, standard deduction. One W-2, one Schedule E Part I
 * residential rental (net income; no depreciation, personal use, substantial services, or per-property loss;
 * not a section 162 trade or business), and one Form 1099-DIV. Ordinary dividends are over $1,500, so federal
 * Schedule B Part II is required. PA Schedule B is not: no amount on its lines 2 through 11. Fixed identifiers: SSN
 * 900-46-1009, W-2 id 13500000-0000-4000-8000-000000001101, 1099-DIV id
 * 13500000-0000-4000-8000-000000001102. PA-40 line 6 is the Schedule E Part I net. That income does not stop the
 * return once Part II through Part IV are answered no.
 */
const hayden: Person = { first: `Hayden`, last: `Example`, ssn: [`900`, `46`, `1009`], dob: `1988-03-15` };
export const profileHDividendId = `13500000-0000-4000-8000-000000001102`;
export const profileHW2: W2 = {
  id: `13500000-0000-4000-8000-000000001101`,
  employer: `Example Payroll LLC`,
  ein: [`00`, `0001101`],
  box1: 48000,
  box2: 5200,
  box3: 48000,
  // 6.2% x 48,000 (the wage base is $184,500). IRC §3101(a).
  box4: 2976,
  box5: 48000,
  // 1.45% x 48,000; no 0.9% (this employer paid under $200,000, IRC §3102(f)(1)).
  box6: 696,
  box16: 48000,
  box17: 1600,
};
export const profileHPaRentalDividends = {
  ...single(hayden, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  ...w2s(hayden.ssn, profileHW2),
  ...qualifiedDividends(profileHDividendId, `Example Dividend Fund`, 1800, 1200),
  '/hadScheduleEIncome': createBooleanWrapper(true),
  // #276: answer Part II–IV no so full-year federal Part I nets to PA-40 line 6. Leaving Part II unanswered
  // left /flowKnockoutPaUnsupportedIncome incomplete/true and /paLine6 at $0.
  '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEProvidesSubstantialServices': createBooleanWrapper(false),
  '/scheduleEHasPersonalUse': createBooleanWrapper(false),
  '/scheduleEHasDepreciation': createBooleanWrapper(false),
  '/scheduleEAnyPropertyLoss': createBooleanWrapper(false),
  '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(false),
  '/scheduleEWritableRents': createDollarWrapper(`15000`),
  '/scheduleEWritableRoyalties': createDollarWrapper(`0`),
  '/scheduleEWritableExpenses': createDollarWrapper(`3000`),
};

/**
 * Profile I: married filing jointly, Florida resident. W-2 wages of $1,100,000. The filer does not itemize.
 * AMTI is $1,100,000, inside the joint exemption phaseout ($1,000,000 to $1,280,400). Rev. Proc. 2025-32 §4.10
 * pp. 16–17; IRC §55(d)(2), §55(d)(4)(A)(ii)(IV).
 */
const logan: Person = { first: `Logan`, last: `Example`, ssn: [`900`, `47`, `1010`], dob: `1984-01-20` };
const cameron: Person = { first: `Cameron`, last: `Example`, ssn: [`900`, `48`, `1011`], dob: `1986-07-09` };
export const profileIMfjAmtPhaseout = {
  ...single(logan, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  ...mfjFilerData,
  ...spouse(cameron),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(logan.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`noForms`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(logan.ssn, {
    id: `13500000-0000-4000-8000-000000001301`,
    employer: `Example Lattice LLC`,
    ein: [`00`, `0001301`],
    box1: 1100000,
    box2: 300000,
    box5: 1100000,
    // 1.45% x 1,100,000 = 15,950, plus the employer's 0.9% on wages over $200,000 (IRC §3102(f)(1)): 8,100.
    box6: 24050,
  }),
  '/scheduleAWantsToItemize': createBooleanWrapper(false),
  '/scheduleAWritableMedical': createDollarWrapper(`0`),
  '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
  '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`50000`),
  '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`0`),
  '/scheduleAWritableMortgageInterest': createDollarWrapper(`0`),
  '/scheduleAWritableCashGifts': createDollarWrapper(`0`),
  '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
  '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
};

/**
 * Profile J: full-year Florida resident, single, under 65. One W-2, one Form 1099-DIV (boxes 1a, 1b, and 2a only),
 * and one Schedule E Part I residential rental. Box 2a is Form 1040 line 7a under line 7a Exception 1 (Schedule D
 * is not required). Ordinary dividends are over $1,500, so Schedule B Part II is required. The rental is not a
 * section 162 trade or business. Fixed identifiers: SSN 900-49-1012, W-2 id
 * 13500000-0000-4000-8000-000000001401, 1099-DIV id 13500000-0000-4000-8000-000000001402.
 */
const rowan: Person = { first: `Rowan`, last: `Example`, ssn: [`900`, `49`, `1012`], dob: `1991-04-22` };
export const profileJDividendId = `13500000-0000-4000-8000-000000001402`;
export const profileJW2: W2 = {
  id: `13500000-0000-4000-8000-000000001401`,
  employer: `Example Sunshine LLC`,
  ein: [`00`, `0001401`],
  box1: 70000,
  box2: 11000,
};
export const profileJFlDividendsRental = {
  ...single(rowan, { street: `123 Example St`, city: `Tampa`, zip: `33602`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(rowan.ssn, profileJW2),
  ...qualifiedDividends(profileJDividendId, `Example Mutual Fund`, 4000, 3000, 1000),
  '/hadScheduleEIncome': createBooleanWrapper(true),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEProvidesSubstantialServices': createBooleanWrapper(false),
  '/scheduleEHasPersonalUse': createBooleanWrapper(false),
  '/scheduleEHasDepreciation': createBooleanWrapper(false),
  '/scheduleEAnyPropertyLoss': createBooleanWrapper(false),
  '/scheduleERentalIsTradeOrBusiness': createBooleanWrapper(false),
  '/scheduleEWritableRents': createDollarWrapper(`18000`),
  '/scheduleEWritableRoyalties': createDollarWrapper(`0`),
  '/scheduleEWritableExpenses': createDollarWrapper(`6000`),
};

/**
 * Profile K: Florida full-year resident, single, under 65. One Schedule C (line-item expenses, no inventory) whose
 * net profit is $50,000. Form 8995 line 14 (20 percent of taxable income before the deduction) is smaller than
 * line 10, so the income limitation is the deduction. Estimated tax payments of $9,800 are Form 1040 line 26.
 * Form 8995 prints. Submission still stops because there is no MeF mapping.
 */
const blake: Person = { first: `Blake`, last: `Example`, ssn: [`900`, `44`, `1013`], dob: `1983-09-04` };
export const profileKBusinessId = `13500000-0000-4000-8000-000000001501`;
const profileKScheduleCStops = [
  `hasInventoryOrCogs`,
  `hasCarTruckOrVehicleLoan`,
  `hasDepreciationOrSection179`,
  `hasDepletion`,
  `hasVehicleRentOrLease`,
  `hasMachineryOrEquipmentRent`,
  `hasHomeOffice`,
  `hasEnergyEfficientBuildingsDeduction`,
];
export const profileKFlSingleScheduleC = {
  ...single(blake, { street: `123 Example St`, city: `Tallahassee`, zip: `32301`, state: `FL` }),
  [`/filers/#${primaryFilerId}/occupation`]: createStringWrapper(`Consultant`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/formW2s': createCollectionWrapper([]),
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  // Answered no. Unanswered, /flowKnockoutScheduleSEOutOfScope stays incomplete and refuses the print.
  // 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(14), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l).
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([profileKBusinessId]),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileKBusinessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/scheduleCBusinesses/#${profileKBusinessId}/businessName`]: createStringWrapper(`Example Consulting`),
  [`/scheduleCBusinesses/#${profileKBusinessId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileKBusinessId}/writableGrossReceipts`]: createDollarWrapper(`60000`),
  [`/scheduleCBusinesses/#${profileKBusinessId}/writableReturnsAndAllowances`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileKBusinessId}/writableOtherIncome`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileKBusinessId}/hasDeductibleExpenses`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileKBusinessId}/expenseLinesChosen`]: createMultEnumWrapper(
    [`advertising`],
    `/scheduleCExpenseLineOptions`
  ),
  [`/scheduleCBusinesses/#${profileKBusinessId}/writableAdvertising`]: createDollarWrapper(`10000`),
  ...Object.fromEntries(
    profileKScheduleCStops.map((key) => [
      `/scheduleCBusinesses/#${profileKBusinessId}/${key}`,
      createBooleanWrapper(false),
    ])
  ),
  // Form 1040 line 26. 2026 draft Form 1040, line 26: "2026 estimated tax payments and amount applied from 2025 return".
  '/paidEstimatedTaxesOrFromLastYear': createBooleanWrapper(true),
  '/paidEstimatedTaxesOrFromLastYearUnderDifferentName': createBooleanWrapper(false),
  '/paidEstimatedTaxesWithFormerSpouse': createEnumWrapper(`neither`, `/paidEstimatedTaxesWithFormerSpouseOptions`),
  '/estimatedTaxPaymentWritable': createDollarWrapper(`9800`),
  // Form 2210 Part II, every box no. Line 6 is withholding only, so these payments do not reduce line 7.
  '/form2210WaiverRequested': createBooleanWrapper(false),
  '/form2210AnnualizedIncome': createBooleanWrapper(false),
  '/form2210WithholdingOnActualDates': createBooleanWrapper(false),
  '/form2210FiledJointReturnPriorYear': createBooleanWrapper(false),
};

/**
 * Profile L: Florida full-year resident, single, under 65. One W-2, one Schedule C (line-item expenses, no
 * inventory), and one Form 1099-INT whose box 8 and box 9 are equal. Box 8 is Form 1040 line 2a and is not gross
 * income. Box 9 is specified private activity bond interest, Form 6251 line 2g, and is the preference that produces
 * alternative minimum tax. Form 8995 prints. Submission still stops because there is no MeF mapping.
 * Fixed identifiers: SSN 900-39-1014, W-2 id 13500000-0000-4000-8000-000000001601, 1099-INT id
 * 13500000-0000-4000-8000-000000001602, Schedule C id 13500000-0000-4000-8000-000000001603.
 */
const drew: Person = { first: `Drew`, last: `Example`, ssn: [`900`, `39`, `1014`], dob: `1987-11-08` };
export const profileLBusinessId = `13500000-0000-4000-8000-000000001603`;
export const profileLInterestId = `13500000-0000-4000-8000-000000001602`;
export const profileLW2: W2 = {
  id: `13500000-0000-4000-8000-000000001601`,
  employer: `Example Harbor LLC`,
  ein: [`00`, `0001601`],
  box1: 150000,
  box2: 37000,
  box3: 150000,
  // 6.2% × 150,000 = 9,300 exactly. 26 U.S.C. 3101(a). Not used in the income tax.
  box4: 9300,
  box5: 150000,
  // 1.45% × 150,000 = 2,175 exactly. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 2175,
};
const profileLScheduleCStops = [
  `hasInventoryOrCogs`,
  `hasCarTruckOrVehicleLoan`,
  `hasDepreciationOrSection179`,
  `hasDepletion`,
  `hasVehicleRentOrLease`,
  `hasMachineryOrEquipmentRent`,
  `hasHomeOffice`,
  `hasEnergyEfficientBuildingsDeduction`,
];
export const profileLFlSinglePabInterest = {
  ...single(drew, { street: `123 Example St`, city: `Gainesville`, zip: `32601`, state: `FL` }),
  [`/filers/#${primaryFilerId}/occupation`]: createStringWrapper(`Consultant`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(drew.ssn, profileLW2),
  ...taxExemptInterest(profileLInterestId, `Example City Bond`, 40000, 40000),
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  // Answered no. Unanswered, /flowKnockoutScheduleSEOutOfScope stays incomplete and refuses the print.
  // 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(14), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l).
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([profileLBusinessId]),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileLBusinessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/scheduleCBusinesses/#${profileLBusinessId}/businessName`]: createStringWrapper(`Example Advisory`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableGrossReceipts`]: createDollarWrapper(`40000`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableReturnsAndAllowances`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableOtherIncome`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/hasDeductibleExpenses`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileLBusinessId}/expenseLinesChosen`]: createMultEnumWrapper(
    [`advertising`, `officeExpense`, `supplies`],
    `/scheduleCExpenseLineOptions`
  ),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableAdvertising`]: createDollarWrapper(`4000`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableOfficeExpense`]: createDollarWrapper(`2500`),
  [`/scheduleCBusinesses/#${profileLBusinessId}/writableSupplies`]: createDollarWrapper(`3500`),
  ...Object.fromEntries(
    profileLScheduleCStops.map((key) => [
      `/scheduleCBusinesses/#${profileLBusinessId}/${key}`,
      createBooleanWrapper(false),
    ])
  ),
};

/**
 * Profile M (Golden M, #135): full-year Pennsylvania resident, single, under 65. One W-2: wages $60,000, box 16 the
 * same $60,000 (PA-40 line 1a is box 16), box 17 PA withholding $1,842. The cite names no federal withholding, so
 * box 2 is $0. Boxes 3 and 5 are the same $60,000 wage, so Schedule SE line 8a is $60,000 and line 9 is the wage-base
 * room. Box 4 is 6.2% of that wage and box 6 is 1.45%. Schedule C is receipts $30,000 minus advertising $2,000 minus
 * supplies $3,000. No estimated payments. PA-40 line 4 is PA-40 C line 39 (no meals, so no add-back). The full-year
 * line-item path prints PA-40 and PA-40 C. Submission still stops because Form 8995 has no MeF mapping.
 * The person const is drewM because profile L already binds drew.
 */
const drewM: Person = { first: `Drew`, last: `Example`, ssn: [`900`, `40`, `1014`], dob: `1987-02-11` };
export const profileMBusinessId = `13500000-0000-4000-8000-000000001601`;
export const profileMW2: W2 = {
  id: `13500000-0000-4000-8000-000000001602`,
  employer: `Example Payroll LLC`,
  ein: [`00`, `0001601`],
  box1: 60000,
  // Not in the cite. $0 is no federal withholding, not a made-up payment.
  box2: 0,
  // Same $60,000 wage. Schedule SE line 8a is box 3.
  box3: 60000,
  // 6.2% × 60,000. 26 U.S.C. 3101(a).
  box4: 3720,
  box5: 60000,
  // 1.45% × 60,000. 26 U.S.C. 3101(b). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 870,
  // PA-40 line 1a is box 16. The cited wage, so line 1a plus the $25,000 net is line 9 $85,000.
  box16: 60000,
  box17: 1842,
};
const profileMScheduleCStops = [
  `hasInventoryOrCogs`,
  `hasCarTruckOrVehicleLoan`,
  `hasDepreciationOrSection179`,
  `hasDepletion`,
  `hasVehicleRentOrLease`,
  `hasMachineryOrEquipmentRent`,
  `hasHomeOffice`,
  `hasEnergyEfficientBuildingsDeduction`,
];
export const profileMPaScheduleC = {
  ...single(drewM, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  [`/filers/#${primaryFilerId}/occupation`]: createStringWrapper(`Consultant`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  ...w2s(drewM.ssn, profileMW2),
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  // Answered no. Unanswered, /flowKnockoutScheduleSEOutOfScope stays incomplete and refuses the print.
  // 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(14), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l).
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([profileMBusinessId]),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileMBusinessId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  [`/scheduleCBusinesses/#${profileMBusinessId}/businessName`]: createStringWrapper(`Example Consulting`),
  [`/scheduleCBusinesses/#${profileMBusinessId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileMBusinessId}/writableGrossReceipts`]: createDollarWrapper(`30000`),
  [`/scheduleCBusinesses/#${profileMBusinessId}/writableReturnsAndAllowances`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileMBusinessId}/writableOtherIncome`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileMBusinessId}/hasDeductibleExpenses`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileMBusinessId}/expenseLinesChosen`]: createMultEnumWrapper(
    [`advertising`, `supplies`],
    `/scheduleCExpenseLineOptions`
  ),
  [`/scheduleCBusinesses/#${profileMBusinessId}/writableAdvertising`]: createDollarWrapper(`2000`),
  [`/scheduleCBusinesses/#${profileMBusinessId}/writableSupplies`]: createDollarWrapper(`3000`),
  ...Object.fromEntries(
    profileMScheduleCStops.map((key) => [
      `/scheduleCBusinesses/#${profileMBusinessId}/${key}`,
      createBooleanWrapper(false),
    ])
  ),
  // The cite has no estimated payments. Form 1040 line 26 stays $0. These are not PA-40 line 15.
  '/paidEstimatedTaxesOrFromLastYear': createBooleanWrapper(false),
  // A penalty is possible (withholding is $0). Every Part II box is no, so the IRS bills it and the print is not refused.
  '/form2210WaiverRequested': createBooleanWrapper(false),
  '/form2210AnnualizedIncome': createBooleanWrapper(false),
  '/form2210WithholdingOnActualDates': createBooleanWrapper(false),
  '/form2210FiledJointReturnPriorYear': createBooleanWrapper(false),
};

/**
 * Profile N (Golden N, #135): full-year Pennsylvania resident, single, under 65. One W-2. Wages and Medicare wages
 * $600,000. Social Security wages capped at $184,500. Box 6 is 1.45% × 600,000 + 0.9% × 400,000 = $12,300. Box 16
 * is $600,000. Box 17 is 3.07% × 600,000 = $18,420. Standard deduction. No other income. The cite names no federal
 * withholding, so box 2 is $0. Fixed id 13500000-0000-4000-8000-000000001701. The first golden that runs PA-40 with
 * Form 6251 (exemption inside the phaseout) and Form 8959.
 */
const finley: Person = { first: `Finley`, last: `Example`, ssn: [`900`, `36`, `1015`], dob: `1985-09-14` };
export const profileNW2: W2 = {
  id: `13500000-0000-4000-8000-000000001701`,
  employer: `Example Payroll LLC`,
  ein: [`00`, `0001701`],
  box1: 600000,
  // Not in the cite. $0 is no federal withholding, not a made-up payment.
  box2: 0,
  // The cite caps Social Security wages at $184,500.
  box3: 184500,
  // 6.2% × 184,500 = 11,439. 26 U.S.C. 3101(a).
  box4: 11439,
  box5: 600000,
  // 1.45% × 600,000 = 8,700, plus 0.9% × (600,000 − 200,000) = 3,600. 26 U.S.C. 3101(b)(1), 3101(b)(2).
  box6: 12300,
  // PA-40 line 1a is box 16. Box 17 is PA-40 line 13. 72 P.S. §7302.
  box16: 600000,
  box17: 18420,
};
export const profileNPaSingleAmt8959 = {
  ...single(finley, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  ...w2s(finley.ssn, profileNW2),
  // The cite has no estimated payments. Form 1040 line 26 stays $0. These are not PA-40 line 15.
  '/paidEstimatedTaxesOrFromLastYear': createBooleanWrapper(false),
  // Withholding is only the Form 8959 line 24 credit, so a penalty is possible. Every Part II box is no.
  '/form2210WaiverRequested': createBooleanWrapper(false),
  '/form2210AnnualizedIncome': createBooleanWrapper(false),
  '/form2210WithholdingOnActualDates': createBooleanWrapper(false),
  '/form2210FiledJointReturnPriorYear': createBooleanWrapper(false),
};

/**
 * Profile O (Golden O, #135): full-year Florida resident, single, under 65, no dependents, standard deduction.
 * One W-2: box 1 $150,000, box 2 $28,000, boxes 3 and 5 $150,000, no box 17. One Form 1099-DIV: box 1a $5,000,
 * box 1b $5,000, box 2a $3,000, box 2f $1,000 (section 897, informational), box 6 $200 (no deduction under
 * 26 U.S.C. 67(g)). One domestic Schedule K-1 (Form 1041): box 3 −$2,000, box 4a $10,000, every other box $0.
 * Part III is asked only after the Schedule K-1 question is yes, and a trust-only return finishes that list with
 * no partnership or S corporation. Florida because a Pennsylvania return stops on these capital gains
 * (/flowKnockoutPaK11041CapitalGain). Fixed ids in the 13500000-0000-4000-8000-0000000018xx range.
 */
const emery: Person = { first: `Emery`, last: `Example`, ssn: [`900`, `35`, `1016`], dob: `1990-06-18` };
export const profileODividendId = `13500000-0000-4000-8000-000000001802`;
export const profileOEstateId = `13500000-0000-4000-8000-000000001803`;
export const profileOW2: W2 = {
  id: `13500000-0000-4000-8000-000000001801`,
  employer: `Example Ledger LLC`,
  ein: [`00`, `0001801`],
  box1: 150000,
  box2: 28000,
  box3: 150000,
  // 6.2% × 150,000 = 9,300 exactly. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 9300,
  box5: 150000,
  // 1.45% × 150,000 = 2,175 exactly. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 2175,
};
export const profileOFlQdcgK1 = {
  ...single(emery, { street: `123 Example St`, city: `Sarasota`, zip: `34236`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(emery.ssn, profileOW2),
  ...qualifiedDividends(profileODividendId, `Example Dividend Fund`, 5000, 5000, 3000),
  // Box 2f is the section 897 portion of box 2a. It is not added again. 26 U.S.C. 897(a).
  [`/dividendReports/#${profileODividendId}/writableSection897CapitalGain`]: createDollarWrapper(`1000`),
  // Box 6 is already in box 1a. 26 U.S.C. 67(g) disallows the miscellaneous itemized deduction.
  [`/dividendReports/#${profileODividendId}/writableInvestmentExpenses`]: createDollarWrapper(`200`),
  // No rental. The K-1 question is yes so Part III is reached. No partnership or S corporation is listed.
  '/hadScheduleEIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1s': createCollectionWrapper([]),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
  '/scheduleEEstates': createCollectionWrapper([profileOEstateId]),
  '/scheduleEEstatesIsDone': createBooleanWrapper(true),
  [`/scheduleEEstates/#${profileOEstateId}/entityName`]: createStringWrapper(`Example Estate`),
  [`/scheduleEEstates/#${profileOEstateId}/isForeignBeneficiary`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/isForeignTrust`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/inconsistentTreatment`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/box1`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box2a`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box2b`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box3`]: createDollarWrapper(`-2000`),
  [`/scheduleEEstates/#${profileOEstateId}/box4a`]: createDollarWrapper(`10000`),
  [`/scheduleEEstates/#${profileOEstateId}/box5`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box6`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box7`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/box8`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEEstates/#${profileOEstateId}/box12CodeA`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileOEstateId}/hasBox12CodesBThroughI`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/hasBox12CodeJ`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/hasOtherK1Amount`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/basisLimitApplies`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/anyAmountNotAtRisk`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileOEstateId}/passiveDeductionOrLoss`]: createBooleanWrapper(false),
};

/**
 * Profile P (Golden P, #135): full-year Alaska resident, single, under 65, not blind, no dependents, standard
 * deduction. One W-2: box 1 $55,000, box 2 $5,000, boxes 3 and 5 $55,000, boxes 16 and 17 blank. One Form 1099-MISC
 * box 3 $1,200, the 2026 Alaska Permanent Fund Dividend ($1,000) plus the $200 energy relief payment
 * (/alaskaPfdAmount). Every Form 1099-MISC in this tool is an Alaska PFD (isAlaskaPfd is derived true). No state
 * return: Alaska follows the no-state-return path (/stateReturnIsAk). Fixed ids in the
 * 13500000-0000-4000-8000-0000000019xx range.
 */
const sloane: Person = { first: `Sloane`, last: `Example`, ssn: [`900`, `33`, `1017`], dob: `1988-03-09` };
export const profilePPfdId = `13500000-0000-4000-8000-000000001902`;
export const profilePW2: W2 = {
  id: `13500000-0000-4000-8000-000000001901`,
  employer: `Example North Payroll LLC`,
  ein: [`00`, `0001901`],
  box1: 55000,
  box2: 5000,
  box3: 55000,
  // 6.2% × 55,000 = 3,410 exactly. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 3410,
  box5: 55000,
  // 1.45% × 55,000 = 797.50 exactly. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 797.5,
};
export const profilePAkSinglePfd = {
  ...single(sloane, { street: `123 Example St`, city: `Anchorage`, zip: `99501`, state: `AK` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`ak`, `/scopedStateOptions`),
  '/receivedAlaskaPfd': createBooleanWrapper(true),
  ...w2s(sloane.ssn, profilePW2),
  '/form1099Miscs': createCollectionWrapper([profilePPfdId]),
  [`/form1099Miscs/#${profilePPfdId}/filer`]: createCollectionItemWrapper(primaryFilerId),
  // Made-up payer name. The $1,200 is box 3. The payer TIN is not stored: the fixture SSN check reads every /tin,
  // and an EIN does not have an SSN area and group. /alaskaPfdIncome sums box 3 only.
  [`/form1099Miscs/#${profilePPfdId}/payer`]: createStringWrapper(`Example Permanent Fund`),
  [`/form1099Miscs/#${profilePPfdId}/writableOtherIncome`]: createDollarWrapper(`1200.00`),
  [`/form1099Miscs/#${profilePPfdId}/writableFederalWithholding`]: createDollarWrapper(`0.00`),
  [`/form1099Miscs/#${profilePPfdId}/hasSeenLastAvailableScreen`]: createBooleanWrapper(true),
  '/hasCompletedApfSection': createBooleanWrapper(true),
};

/**
 * Profile Q (Golden Q, #135): full-year Pennsylvania resident, married filing jointly, both spouses under 65 and not
 * blind, standard deduction. Two qualifying children under 17, both qualifying for the Child Tax Credit and Form 8812.
 * No Form 2441. One W-2 on the primary: box 1 $80,000, boxes 3 and 5 $80,000, box 2 $4,000, box 16 $80,000, box 17
 * $2,456. Spouse has no W-2. No other income.
 *
 * SSNs are group 00 (444-00-2005 through 444-00-2008), the same kind Golden G uses. Tin.isSSN is false for every area
 * starting with 9, and IRC §24(h)(7) allows no child tax credit unless the return includes an SSN for at least one
 * spouse and for the qualifying child. Group 00 is never assigned by SSA. A 900-area number would make the credit $0.
 * Fixed ids in the 13500000-0000-4000-8000-0000000020xx range. School code 22275 (Harrisburg City).
 */
const nolan: Person = { first: `Nolan`, last: `Example`, ssn: [`444`, `00`, `2005`], dob: `1984-05-20` };
const remy: Person = { first: `Remy`, last: `Example`, ssn: [`444`, `00`, `2006`], dob: `1986-08-14` };
export const profileQChild1Id = `13500000-0000-4000-8000-000000002002`;
export const profileQChild2Id = `13500000-0000-4000-8000-000000002003`;
const profileQChild = (id: string, dob: string, first: string, serial: string) => ({
  ...makeChildData(id, dob),
  [`/familyAndHousehold/#${id}/firstName`]: createStringWrapper(first),
  [`/familyAndHousehold/#${id}/writableMiddleInitial`]: createStringWrapper(``),
  [`/familyAndHousehold/#${id}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${id}/monthsLivedWithTPInUS`]: createEnumWrapper(`twelve`, `/monthsLivedWithTPInUSOptions`),
  [`/familyAndHousehold/#${id}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial }),
  [`/familyAndHousehold/#${id}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${id}/unableToCareForSelf`]: createBooleanWrapper(false),
});
export const profileQW2: W2 = {
  id: `13500000-0000-4000-8000-000000002001`,
  employer: `Example Keystone Payroll LLC`,
  ein: [`00`, `0002001`],
  box1: 80000,
  box2: 4000,
  box3: 80000,
  // 6.2% × 80,000 = 4,960. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 4960,
  box5: 80000,
  // 1.45% × 80,000 = 1,160. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1160,
  // PA-40 line 1a is box 16. Box 17 is PA-40 line 13. 80,000 × 3.07% = 2,456. 72 P.S. §7302.
  box16: 80000,
  box17: 2456,
  filerId: primaryFilerId,
  tin: nolan.ssn,
};
export const profileQPaMfjTwoChildren = {
  ...single(nolan, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  ...mfjFilerData,
  ...spouse(remy),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(nolan.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`noForms`, `/primaryFilerW2And1099IntStateOptions`),
  '/familyAndHousehold': createCollectionWrapper([profileQChild1Id, profileQChild2Id]),
  ...profileQChild(profileQChild1Id, `2017-03-08`, `Willa`, `2007`),
  ...profileQChild(profileQChild2Id, `2019-11-22`, `Kit`, `2008`),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  ...w2s(nolan.ssn, profileQW2),
};

/**
 * Profile R (Golden R, #135): full-year Florida resident, head of household, under 65, not blind. One qualifying
 * child age 10 (born 2016-06-15, so 10 on December 31, 2026) who lived in the home all year. Itemizes. One W-2:
 * boxes 1, 3, and 5 $180,000 (under the OASDI wage base), box 2 $31,000. One Form 1099-INT: box 1 $0, box 8
 * $60,000 tax-exempt interest, box 9 $60,000 specified private activity bond interest. Schedule A: real estate tax
 * $9,000, Form 1098 mortgage interest $15,000 (acquisition debt under $750,000, so not an unsupported item), cash
 * gifts $5,000. No state income tax and no state return.
 *
 * The cite names SSNs in the 9xx area. Those fail Tin.isSSN, and IRC §24(h)(7) allows no child tax credit without
 * an SSN for the taxpayer and the qualifying child. These SSNs are group 00 (444-00-2009 and 444-00-2010), the same
 * kind Golden G and Golden Q use. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000021xx range.
 */
const alex: Person = { first: `Alex`, last: `Example`, ssn: [`444`, `00`, `2009`], dob: `1983-09-04` };
export const profileRChildId = `13500000-0000-4000-8000-000000002103`;
export const profileRInterestId = `13500000-0000-4000-8000-000000002102`;
export const profileRW2: W2 = {
  id: `13500000-0000-4000-8000-000000002101`,
  employer: `Example Sunshine Payroll LLC`,
  ein: [`00`, `0002101`],
  box1: 180000,
  box2: 31000,
  box3: 180000,
  // 6.2% × 180,000 = 11,160. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 11160,
  box5: 180000,
  // 1.45% × 180,000 = 2,610. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 2610,
};
export const profileRFlHohItemizerAmt = {
  ...single(alex, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/familyAndHousehold': createCollectionWrapper([profileRChildId]),
  ...makeChildData(profileRChildId, `2016-06-15`),
  [`/familyAndHousehold/#${profileRChildId}/firstName`]: createStringWrapper(`Eden`),
  [`/familyAndHousehold/#${profileRChildId}/writableMiddleInitial`]: createStringWrapper(``),
  [`/familyAndHousehold/#${profileRChildId}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${profileRChildId}/monthsLivedWithTPInUS`]: createEnumWrapper(
    `twelve`,
    `/monthsLivedWithTPInUSOptions`
  ),
  [`/familyAndHousehold/#${profileRChildId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `2010` }),
  [`/familyAndHousehold/#${profileRChildId}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileRChildId}/unableToCareForSelf`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileRChildId}/tpPaidMostOfHomeUpkeep`]: createBooleanWrapper(true),
  '/hohQualifyingPerson': createCollectionItemWrapper(profileRChildId),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  ...w2s(alex.ssn, profileRW2),
  ...taxExemptInterest(profileRInterestId, `Example City Bond`, 60000, 60000),
  '/scheduleAWantsToItemize': createBooleanWrapper(true),
  '/scheduleAWritableMedical': createDollarWrapper(`0`),
  '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
  '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`9000`),
  '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`0`),
  '/scheduleAWritableMortgageInterest': createDollarWrapper(`15000`),
  '/scheduleAWritableCashGifts': createDollarWrapper(`5000`),
  '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
  '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
};

/**
 * Profile S (Golden S, #135): full-year Florida resident, married filing jointly, both under 65, not blind, no
 * dependents, standard deduction. Two W-2s. Primary: boxes 1, 3, and 5 $300,000, box 2 $72,000, box 4 $11,439
 * (6.2% of the $184,500 wage base), box 6 $5,250 (1.45% plus 0.9% over $200,000). Spouse: boxes 1, 3, and 5
 * $150,000, box 2 $30,000, box 4 $9,300, box 6 $2,175. One Form 1099-DIV on the primary: box 12 and box 13 $60,000.
 * No state income tax and no state return.
 *
 * The cite names 9xx SSNs. Those fail Tin.isSSN. These SSNs are group 00 (444-00-2011 and 444-00-2012), the same
 * kind Golden G and Golden Q use. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000022xx range.
 */
const lane: Person = { first: `Lane`, last: `Example`, ssn: [`444`, `00`, `2011`], dob: `1982-03-11` };
const noor: Person = { first: `Noor`, last: `Example`, ssn: [`444`, `00`, `2012`], dob: `1984-07-19` };
export const profileSDividendId = `13500000-0000-4000-8000-000000002203`;
export const profileSPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000002201`,
  employer: `Example Gulf Payroll LLC`,
  ein: [`00`, `0002201`],
  box1: 300000,
  box2: 72000,
  box3: 300000,
  // 6.2% × 184,500 = 11,439. 26 U.S.C. 3101(a). The wage base caps the tax; the cite still reports box 3 at $300,000.
  box4: 11439,
  box5: 300000,
  // 1.45% × 300,000 = 4,350, plus 0.9% × (300,000 − 200,000) = 900. 26 U.S.C. 3101(b), 3102(f)(1).
  box6: 5250,
  filerId: primaryFilerId,
  tin: lane.ssn,
};
export const profileSSpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000002202`,
  employer: `Example Coast Payroll LLC`,
  ein: [`00`, `0002202`],
  box1: 150000,
  box2: 30000,
  box3: 150000,
  // 6.2% × 150,000 = 9,300. 26 U.S.C. 3101(a). Under the wage base.
  box4: 9300,
  box5: 150000,
  // 1.45% × 150,000 = 2,175. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 2175,
  filerId: spouseId,
  tin: noor.ssn,
};
export const profileSFlMfjStandardAmt = {
  ...single(lane, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  ...mfjFilerData,
  ...spouse(noor),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(lane.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(lane.ssn, profileSPrimaryW2, profileSSpouseW2),
  ...exemptInterestDividends(profileSDividendId, `Example Muni Fund`, 60000, 60000),
};

/**
 * Profile T (Golden T, #135): full-year Florida resident, married filing jointly, both under 65, not blind, no
 * dependents, standard deduction. Primary W-2: boxes 1, 3, and 5 $120,000, box 2 $14,000, box 4 $7,440 (6.2% of
 * $120,000), box 6 $1,740 (1.45% of $120,000). Spouse Schedule C: one business, gross receipts $40,000, no expenses,
 * net profit $40,000. Primary Form 1099-DIV: box 1a $5,000, box 1b $3,000, box 2a $4,000, box 2d $1,000. Estimated
 * tax payments $8,000. No state income tax and no state return.
 *
 * The cite does not name SSNs. These are group 00 (444-00-2013 and 444-00-2014), the same kind Golden G, Golden Q,
 * Golden R, and Golden S use. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000023xx range.
 */
const wren: Person = { first: `Wren`, last: `Example`, ssn: [`444`, `00`, `2013`], dob: `1981-04-16` };
const eden: Person = { first: `Eden`, last: `Example`, ssn: [`444`, `00`, `2014`], dob: `1983-12-02` };
export const profileTDividendId = `13500000-0000-4000-8000-000000002302`;
export const profileTBusinessId = `13500000-0000-4000-8000-000000002303`;
export const profileTW2: W2 = {
  id: `13500000-0000-4000-8000-000000002301`,
  employer: `Example Bay Payroll LLC`,
  ein: [`00`, `0002301`],
  box1: 120000,
  box2: 14000,
  box3: 120000,
  // 6.2% × 120,000 = 7,440. 26 U.S.C. 3101(a). Under the $184,500 wage base.
  box4: 7440,
  box5: 120000,
  // 1.45% × 120,000 = 1,740. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 1740,
  filerId: primaryFilerId,
  tin: wren.ssn,
};
const profileTScheduleCStops = [
  `hasInventoryOrCogs`,
  `hasCarTruckOrVehicleLoan`,
  `hasDepreciationOrSection179`,
  `hasDepletion`,
  `hasVehicleRentOrLease`,
  `hasMachineryOrEquipmentRent`,
  `hasHomeOffice`,
  `hasEnergyEfficientBuildingsDeduction`,
];
export const profileTFlMfjSpouseScheduleC = {
  ...single(wren, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  ...mfjFilerData,
  ...spouse(eden),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(wren.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  [`/filers/#${spouseId}/occupation`]: createStringWrapper(`Owner`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  // The spouse has no W-2 and no 1099-G. The Schedule C is not one of those forms.
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`noForms`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(wren.ssn, profileTW2),
  ...qualifiedDividends(profileTDividendId, `Example Dividend Fund`, 5000, 3000, 4000),
  [`/dividendReports/#${profileTDividendId}/writableCollectibles28RateGain`]: createDollarWrapper(`1000`),
  '/hadSelfEmploymentIncome': createBooleanWrapper(true),
  // Answered no. Unanswered, /flowKnockoutScheduleSEOutOfScope stays incomplete and refuses the print.
  // 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8), 1402(a)(14), 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), 1402(j), 1402(l).
  '/hadFarmSelfEmploymentIncome': createBooleanWrapper(false),
  '/hadChurchEmployeeIncome': createBooleanWrapper(false),
  '/hadSecondaryFilerChurchEmployeeIncome': createBooleanWrapper(false),
  '/usesSeOptionalMethod': createBooleanWrapper(false),
  '/hasMinisterOrSeExemption': createBooleanWrapper(false),
  '/hasNotarySeExclusion': createBooleanWrapper(false),
  '/hadForm8919Wages': createBooleanWrapper(false),
  '/scheduleCIsQualifiedJointVenture': createBooleanWrapper(false),
  '/qbiHasPriorYearLossCarryforward': createBooleanWrapper(false),
  '/qbiIsCooperativePatron': createBooleanWrapper(false),
  '/scheduleCBusinesses': createCollectionWrapper([profileTBusinessId]),
  '/scheduleCBusinessesIsDone': createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileTBusinessId}/filer`]: createCollectionItemWrapper(spouseId),
  [`/scheduleCBusinesses/#${profileTBusinessId}/businessName`]: createStringWrapper(`Example Studio`),
  [`/scheduleCBusinesses/#${profileTBusinessId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleCBusinesses/#${profileTBusinessId}/writableGrossReceipts`]: createDollarWrapper(`40000`),
  [`/scheduleCBusinesses/#${profileTBusinessId}/writableReturnsAndAllowances`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileTBusinessId}/writableOtherIncome`]: createDollarWrapper(`0`),
  [`/scheduleCBusinesses/#${profileTBusinessId}/hasDeductibleExpenses`]: createBooleanWrapper(false),
  ...Object.fromEntries(
    profileTScheduleCStops.map((key) => [
      `/scheduleCBusinesses/#${profileTBusinessId}/${key}`,
      createBooleanWrapper(false),
    ])
  ),
  // Form 1040 line 26. 2026 draft Form 1040, line 26: "2026 estimated tax payments and amount applied from 2025 return".
  '/paidEstimatedTaxesOrFromLastYear': createBooleanWrapper(true),
  '/paidEstimatedTaxesOrFromLastYearUnderDifferentName': createBooleanWrapper(false),
  '/paidEstimatedTaxesWithFormerSpouse': createEnumWrapper(`neither`, `/paidEstimatedTaxesWithFormerSpouseOptions`),
  '/estimatedTaxPaymentWritable': createDollarWrapper(`8000`),
  // Form 2210 line 6 is withholding only. Tax $22,495 minus withholding $14,000 is $8,495, so Part II is asked.
  // 26 U.S.C. 6654(e)(1) reduces the tax by the section 31 withholding credit, not by estimated payments. The
  // prior-year return is also joint, so box E does not apply. Boxes A through D are no. The penalty is not computed.
  '/form2210WaiverRequested': createBooleanWrapper(false),
  '/form2210AnnualizedIncome': createBooleanWrapper(false),
  '/form2210WithholdingOnActualDates': createBooleanWrapper(false),
  '/form2210FiledJointReturnPriorYear': createBooleanWrapper(true),
};

/**
 * Profile U (Golden U, #135): full-year Florida resident, single, under 65, not blind, no dependents, standard
 * deduction. One W-2: boxes 1 and 5 $200,000, box 3 $184,500 (the OASDI wage base), box 2 $48,000, box 4 $11,439
 * (6.2% of $184,500), box 6 $2,900 (1.45% of $200,000). One Form 1099-DIV: box 1a $20,000, box 1b $20,000, box 2a
 * $10,000, box 12 $50,000, box 13 $50,000. Every other dollar box is blank. Box 2a alone does not require Schedule D.
 * No state income tax and no state return.
 *
 * The cite does not name an SSN. This one is group 00 (444-00-2015), the same kind Golden G, Golden Q, Golden R,
 * Golden S, and Golden T use. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000024xx range.
 */
const marlow: Person = { first: `Marlow`, last: `Example`, ssn: [`444`, `00`, `2015`], dob: `1986-08-09` };
export const profileUDividendId = `13500000-0000-4000-8000-000000002402`;
export const profileUW2: W2 = {
  id: `13500000-0000-4000-8000-000000002401`,
  employer: `Example Palm Payroll LLC`,
  ein: [`00`, `0002401`],
  box1: 200000,
  box2: 48000,
  box3: 184500,
  // 6.2% × 184,500 = 11,439. 26 U.S.C. 3101(a). Box 3 is the wage base; box 1 is above it.
  box4: 11439,
  box5: 200000,
  // 1.45% × 200,000 = 2,900. 26 U.S.C. 3101(b)(1). Medicare wages are not over $200,000, so there is no 0.9%.
  // 26 U.S.C. 3101(b)(2), 3102(f)(1).
  box6: 2900,
};
export const profileUFlSingleAmtPartIii = {
  ...single(marlow, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(marlow.ssn, profileUW2),
  ...qualifiedDividends(profileUDividendId, `Example Income Fund`, 20000, 20000, 10000),
  [`/dividendReports/#${profileUDividendId}/writableExemptInterestDividends`]: createDollarWrapper(`50000`),
  [`/dividendReports/#${profileUDividendId}/writableSpecifiedPrivateActivityBondInterestDividends`]:
    createDollarWrapper(`50000`),
};

/**
 * Profile V (Golden V, #135): single, under 65, not blind, no dependents. Moved from Pennsylvania to Florida;
 * /paPartYearMoveDate is 2026-07-01, so the PA residency period is 01/01/2026–06/30/2026. Wages only. No Form
 * 1099-INT: PA-40 IN (2025) p. 31 requires PA Schedule A when PA-taxable interest differs from the federal amount,
 * and this tool does not produce that schedule (/flowKnockoutPaScheduleA).
 *
 * W-2 #1, Pennsylvania employer, January–June: boxes 1, 3, and 5 $40,000; box 2 $4,500; box 15 PA; box 16 $40,000;
 * box 17 $1,200. Box 4 is 6.2% × $40,000 = $2,480 (26 U.S.C. 3101(a)). Box 6 is 1.45% × $40,000 = $580
 * (26 U.S.C. 3101(b)(1)). The cite names boxes 1, 3, and 5; boxes 4 and 6 are those statutory employee shares so
 * the W-2 is complete.
 *
 * W-2 #2, Florida employer, July–December, work done in Florida: boxes 1, 3, and 5 $45,000; box 2 $5,600; no box
 * 15, 16, or 17. Box 4 is 6.2% × $45,000 = $2,790. Box 6 is 1.45% × $45,000 = $652.50. The filer allocates $0 of
 * this W-2 to the PA residency period (/formW2s/paPartYearResidentPeriodWages) and answers no to PA-source pay
 * earned while not a PA resident (/paPartYearHasNonresidentPaSourcePay). PA-40 IN (2025) p. 43.
 *
 * The cite names the SSN: 444-00-2016, group 00, the same kind Golden U uses. Group 00 is never assigned by SSA.
 * Fixed ids in the 13500000-0000-4000-8000-0000000025xx range.
 */
const jules: Person = { first: `Jules`, last: `Example`, ssn: [`444`, `00`, `2016`], dob: `1989-03-22` };
export const profileVPaW2: W2 = {
  id: `13500000-0000-4000-8000-000000002501`,
  employer: `Example Keystone Staffing`,
  ein: [`00`, `0002501`],
  box1: 40000,
  box2: 4500,
  box3: 40000,
  // 6.2% × 40,000 = 2,480. 26 U.S.C. 3101(a).
  box4: 2480,
  box5: 40000,
  // 1.45% × 40,000 = 580. 26 U.S.C. 3101(b)(1). Under $200,000, so no 0.9%. 26 U.S.C. 3101(b)(2).
  box6: 580,
  box16: 40000,
  box17: 1200,
  paPartYearState: `pa`,
};
export const profileVFlW2: W2 = {
  id: `13500000-0000-4000-8000-000000002502`,
  employer: `Example Gulf Payroll LLC`,
  ein: [`00`, `0002502`],
  box1: 45000,
  box2: 5600,
  box3: 45000,
  // 6.2% × 45,000 = 2,790. 26 U.S.C. 3101(a).
  box4: 2790,
  box5: 45000,
  // 1.45% × 45,000 = 652.50. 26 U.S.C. 3101(b)(1).
  box6: 652.5,
  paPartYearState: `fl`,
  residentPeriodWages: 0,
};
export const profileVPaToFlWages = {
  ...single(jules, { street: `123 Example St`, city: `Tampa`, zip: `33602`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
  '/paPartYearMove': createEnumWrapper(`paToFl`, `/paPartYearMoveOptions`),
  '/paPartYearMoveDate': createDayWrapper(`2026-07-01`),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  ...w2s(jules.ssn, profileVPaW2, profileVFlW2),
};

/**
 * Profile W (Golden W, #135): full-year Arizona resident, married filing jointly, both under 65, not blind, no
 * dependents. Both spouses lived in Arizona all year, so this is Form 140 (not Form 140PY or Form 140NR). Standard
 * deduction. Two W-2s, each with box 15 Arizona.
 *
 * Primary, Example Sonoran Payroll LLC: boxes 1, 3, and 5 $70,000; box 2 $5,800; box 16 $70,000; box 17 $1,300.
 * Spouse, Example Canyon Payroll LLC: boxes 1, 3, and 5 $45,000; box 2 $3,700; box 16 $45,000; box 17 $800.
 * The cite names boxes 1, 3, and 5, not 4 or 6. Box 4 is 6.2% of box 3 and box 6 is 1.45% of box 5. Both wages are
 * under the OASDI wage base and under $200,000, so there is no 0.9% Additional Medicare Tax.
 * Primary box 4 is 6.2% × 70,000 = 4,340. Primary box 6 is 1.45% × 70,000 = 1,015. 26 U.S.C. 3101(a), 3101(b)(1).
 * Spouse box 4 is 6.2% × 45,000 = 2,790. Spouse box 6 is 1.45% × 45,000 = 652.50. 26 U.S.C. 3102(f)(1).
 *
 * SSNs are group 00 (444-00-2017 and 444-00-2018), the next pair after Golden V. Group 00 is never assigned by SSA.
 * Fixed ids in the 13500000-0000-4000-8000-0000000026xx range.
 *
 * Federal, Rev. Proc. 2025-32. Line 1z, line 9, and line 11 are 70,000 + 45,000 = 115,000. Line 12 is the joint
 * standard deduction $32,200 (§4.14; the 2026 draft prints it on line 12e). Line 15 is 115,000 − 32,200 = 82,800.
 * Line 16 uses the Tax Table because taxable income is under $100,000. The row is 82,800–82,850 and the midpoint is
 * 82,825. §4.01 Table 1 (MFJ): 10% to $24,800, then 12% to $100,800. 2,480 + 12% × (82,825 − 24,800) = 2,480 + 12% ×
 * 58,025 = 9,443. Line 24 is 9,443. Line 25a is 5,800 + 3,700 = 9,500. Line 34 refund is 9,500 − 9,443 = 57.
 *
 * Arizona Form 140, azPit cites, 2025 Form 140 instructions as the interim template. Line 12 and line 42 are federal
 * AGI, 115,000. Line 43 is the same $32,200 (A.R.S. 43-1041; Rev. Proc. 2025-32 §4.14). Line 45 is 82,800. Line 46 is
 * 82,800 × 0.025 = 2,070 exactly (2025 Form 140 instructions, line 46; A.R.S. 43-1011). Credits are $0. Line 53 is
 * 1,300 + 800 = 2,100. The refund is 2,100 − 2,070 = 30.
 */
const indy: Person = { first: `Indy`, last: `Example`, ssn: [`444`, `00`, `2017`], dob: `1985-04-18` };
const julesW: Person = { first: `Jules`, last: `Example`, ssn: [`444`, `00`, `2018`], dob: `1987-10-03` };
export const profileWPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000002601`,
  employer: `Example Sonoran Payroll LLC`,
  ein: [`00`, `0002601`],
  box1: 70000,
  box2: 5800,
  box3: 70000,
  // 6.2% × 70,000 = 4,340. 26 U.S.C. 3101(a). Under the wage base.
  box4: 4340,
  box5: 70000,
  // 1.45% × 70,000 = 1,015. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1015,
  // Form 140 line 53 includes box 17 when box 15 is Arizona. Box 16 is the Arizona wage.
  box16: 70000,
  box17: 1300,
  filerId: primaryFilerId,
  tin: indy.ssn,
};
export const profileWSpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000002602`,
  employer: `Example Canyon Payroll LLC`,
  ein: [`00`, `0002602`],
  box1: 45000,
  box2: 3700,
  box3: 45000,
  // 6.2% × 45,000 = 2,790. 26 U.S.C. 3101(a). Under the wage base.
  box4: 2790,
  box5: 45000,
  // 1.45% × 45,000 = 652.50. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 652.5,
  box16: 45000,
  box17: 800,
  filerId: spouseId,
  tin: julesW.ssn,
};
export const profileWAzMfjW2 = {
  ...single(indy, { street: `123 Example St`, city: `Phoenix`, zip: `85004`, state: `AZ` }),
  ...mfjFilerData,
  ...spouse(julesW),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(indy.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`az`, `/scopedStateOptions`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  // Both W-2s have box 15 Arizona, the residence state.
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  // Full year means both spouses lived in Arizona all year. Form 140, not Form 140PY or Form 140NR.
  '/azResidencyStatus': createEnumWrapper(`fullYear`, `/azResidencyOptions`),
  ...w2s(indy.ssn, profileWPrimaryW2, profileWSpouseW2),
};

/**
 * Profile X (Golden X, #135): full-year Pennsylvania resident, married filing jointly, both under 65, not blind, no
 * dependents, standard deduction. Neither spouse's Medicare wages pass $200,000, so neither employer withholds the
 * 0.9% Additional Medicare Tax. The joint return is over the $250,000 threshold, so the couple owes it on Form 8959.
 * AMT is checked and does not apply.
 *
 * Primary, Example Keystone Payroll LLC: boxes 1, 3, 5, and 16 $180,000; box 2 $31,000; box 4 $11,160; box 6 $2,610;
 * box 15 PA; box 17 $5,500. Spouse, Example Susquehanna Payroll LLC: boxes 1, 3, 5, and 16 $120,000; box 2 $19,000;
 * box 4 $7,440; box 6 $1,740; box 15 PA; box 17 $3,700.
 * Box 4 is 6.2% of box 3. Both wages are under the $184,500 OASDI wage base. 26 U.S.C. 3101(a).
 * Primary box 4 is 6.2% × 180,000 = 11,160. Spouse box 4 is 6.2% × 120,000 = 7,440.
 * Box 6 is 1.45% of box 5. Neither employer paid over $200,000, so there is no 0.9%. 26 U.S.C. 3101(b)(1), 3102(f)(1).
 * Primary box 6 is 1.45% × 180,000 = 2,610. Spouse box 6 is 1.45% × 120,000 = 1,740.
 *
 * SSNs are the cite's 444-00-2019 and 444-00-2020, group 00, the next pair after Golden W. Group 00 is never assigned
 * by SSA. Fixed ids in the 13500000-0000-4000-8000-0000000027xx range.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a, line 9, and line 11 are 180,000 + 120,000 = 300,000. Line 12e is the joint
 * standard deduction $32,200 (§4.14; /MFJStandardDeduction). Line 15 is 300,000 − 32,200 = 267,800. Taxable income is
 * over $100,000, so line 16 is the Tax Computation Worksheet, not the Tax Table. §4.01 Table 1 (joint): over $211,400
 * but not over $403,550, $35,932 plus 24% of the excess over $211,400. 35,932 + 24% × (267,800 − 211,400) = 35,932 +
 * 24% × 56,400 = 35,932 + 13,536 = 49,468. The same figure is 267,800 × 24% − 14,804 = 64,272 − 14,804 = 49,468.
 *
 * Form 8959 (2026 draft). Line 1 and line 4 are $300,000. Line 5 is the joint threshold $250,000. 26 U.S.C.
 * 3101(b)(2), 1401(b)(2). Line 6 is 300,000 − 250,000 = 50,000. Line 7 is 50,000 × 0.9% = 450. Line 12 is 450 and
 * goes to Schedule 2 line 17b. There is no self-employment income, so line 18 is $0 and Schedule 2 line 11 is $0.
 * Line 19 is 2,610 + 1,740 = 4,350. Line 20 is 300,000. Line 21 is 300,000 × 1.45% = 4,350. Line 22 and line 24 are
 * $0. Schedule 2 line 21 and Form 1040 line 23 are $450. Line 24 total tax is 49,468 + 450 = 49,918. Line 25a and
 * line 33 are 31,000 + 19,000 = 50,000. The refund is 50,000 − 49,918 = 82.
 *
 * Form 6251. Line 1b is taxable income $267,800 (the cite's "line 1"). Line 2a is the standard deduction $32,200.
 * Line 4 AMTI is $300,000. The exemption is $140,200 (§4.10). AMTI is under the $1,000,000 joint phaseout start, so
 * line 5 stays $140,200. Line 6 is 159,800. Line 7 is 159,800 × 26% = 41,548, under line 10's $49,468, so line 11 is
 * $0 and Schedule 2 line 2 is $0. Who Must File attaches Form 6251 only when line 7 is greater than line 10, so the
 * form does not print.
 *
 * PA-40, full-year resident, filing status (J). Line 1a is both box 16 amounts, $300,000. Lines 9 and 11 are
 * $300,000. Line 12 is 300,000 × 307/10000 = $9,210.00. 72 P.S. §7302. Line 13 is 5,500 + 3,700 = $9,200. Tax due is
 * $10.00.
 */
const kerry: Person = { first: `Kerry`, last: `Example`, ssn: [`444`, `00`, `2019`], dob: `1986-02-14` };
const shannon: Person = { first: `Shannon`, last: `Example`, ssn: [`444`, `00`, `2020`], dob: `1988-09-27` };
export const profileXPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000002701`,
  employer: `Example Keystone Payroll LLC`,
  ein: [`00`, `0002701`],
  box1: 180000,
  box2: 31000,
  box3: 180000,
  // 6.2% × 180,000 = 11,160. 26 U.S.C. 3101(a). Under the wage base.
  box4: 11160,
  box5: 180000,
  // 1.45% × 180,000 = 2,610. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 2610,
  // PA-40 line 1a is box 16. Box 17 is part of PA-40 line 13. 72 P.S. §7302.
  box16: 180000,
  box17: 5500,
  filerId: primaryFilerId,
  tin: kerry.ssn,
};
export const profileXSpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000002702`,
  employer: `Example Susquehanna Payroll LLC`,
  ein: [`00`, `0002702`],
  box1: 120000,
  box2: 19000,
  box3: 120000,
  // 6.2% × 120,000 = 7,440. 26 U.S.C. 3101(a). Under the wage base.
  box4: 7440,
  box5: 120000,
  // 1.45% × 120,000 = 1,740. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1740,
  box16: 120000,
  box17: 3700,
  filerId: spouseId,
  tin: shannon.ssn,
};
export const profileXPaMfj8959 = {
  ...single(kerry, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  ...mfjFilerData,
  ...spouse(shannon),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(kerry.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  // Both W-2s have box 15 Pennsylvania, the residence state.
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(kerry.ssn, profileXPrimaryW2, profileXSpouseW2),
};

/**
 * Profile Y (Golden Y, #135): full-year Florida resident, married filing separately, under 65, not blind, no
 * dependents, standard deduction. The spouse files a separate return and does not itemize. One W-2 and one Form
 * 1099-INT. Box 9 equals box 8, so the private-activity-bond preference is on Form 6251 line 2g and alternative
 * minimum tax is owed. Medicare wages are over the $125,000 married-filing-separately threshold and under $200,000,
 * so the employer does not withhold the 0.9% and the return owes it on Form 8959.
 *
 * W-2, Example Gulfshore Payroll LLC: boxes 1, 3, and 5 $130,000; box 2 $32,000; box 4 $8,060; box 6 $1,885. No
 * state boxes. Box 4 is 6.2% × 130,000 = 8,060. 26 U.S.C. 3101(a). The wage is under the OASDI wage base. Box 6 is
 * 1.45% × 130,000 = 1,885. 26 U.S.C. 3101(b)(1). No 0.9% in box 6, because this employer paid under $200,000.
 * 26 U.S.C. 3102(f)(1). The nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions.
 *
 * Form 1099-INT, Example Gulf Bond: box 1 $0, box 8 $60,000, box 9 $60,000. Box 8 is Form 1040 line 2a and is not
 * gross income. 26 U.S.C. 103(a). Box 9 is specified private activity bond interest. 26 U.S.C. 57(a)(5).
 *
 * SSNs are the cite's 444-00-2021 and 444-00-2022, group 00, the next pair after Golden X. Group 00 is never
 * assigned by SSA. Fixed ids in the 13500000-0000-4000-8000-0000000028xx range.
 *
 * Federal, Rev. Proc. 2025-32. Line 1z, line 9, and line 11 are $130,000. Line 2a is $60,000. Line 12 is the
 * single-or-MFS standard deduction $16,100 (§4.14; /singleOrMFSStandardDeduction; the 2026 draft prints it on line
 * 12e). Line 15 is 130,000 − 16,100 = 113,900. Line 16 is the Tax Computation Worksheet, because taxable income is
 * $100,000 or more. §4.01 Table 4 (married filing separately) is the same 24% band as Table 3: over $105,700 but not
 * over $201,775, $17,966 plus 24% of the excess over $105,700. 17,966 + 24% × (113,900 − 105,700) = 17,966 + 1,968
 * = 19,934. The same figure is 113,900 × 24% − 7,402 = 27,336 − 7,402 = 19,934.
 *
 * Form 6251. The cite's "line 1 $113,900" is draft line 1b. Line 1a is the $16,100 standard deduction. Line 2a is
 * the same $16,100. 26 U.S.C. 56(b)(1)(E). Line 2g is box 9, $60,000. Line 4 AMTI is 113,900 + 16,100 + 60,000 =
 * 190,000. That is under the $500,000 MFS phaseout start and under the $640,200 MFS add-back stop (§4.10, PDF p. 17),
 * so line 5 is the full exemption $70,100 (§4.10, PDF p. 16). Line 6 is 119,900, under the $122,250 MFS 28%
 * breakpoint, so line 7 is 119,900 × 26% = 31,174. Line 10 is the regular tax $19,934 (the cite's "line 9"). Line 11
 * is 31,174 − 19,934 = 11,240. That is Schedule 2 line 2. The cite's "Schedule 2 line 1" is this draft's line 2
 * (line 1z is $0).
 *
 * Form 8959. Line 1 and line 4 are $130,000. Line 5 is the $125,000 MFS threshold. 26 U.S.C. 3101(b)(2). The cite's
 * "5 = 4 = $130,000" and "6 $125,000" do not match this draft: line 5 is the threshold and line 6 is the excess,
 * $5,000. Line 7 is 5,000 × 0.9% = $45, which is line 12 and Schedule 2 line 17b. The cite's "Schedule 2 line 11
 * $45" is that wage tax. Draft line 11 is the self-employment tax, and line 18 is $0. Line 19 is $1,885. Line 21 is
 * 130,000 × 1.45% = $1,885. Line 24 is $0.
 *
 * Form 1040 line 18 is 19,934 + 11,240 = 31,174. Line 23 is $45. Line 24 is 31,219. Line 25a is $32,000. The refund
 * is 32,000 − 31,219 = 781. That is under $1,000, and withholding is more than the tax, so Form 2210 is not filed.
 * 26 U.S.C. 6654(e)(1). No state return.
 */
const sage: Person = { first: `Sage`, last: `Example`, ssn: [`444`, `00`, `2021`], dob: `1984-05-12` };
const blair: Person = { first: `Blair`, last: `Example`, ssn: [`444`, `00`, `2022`], dob: `1986-11-30` };
export const profileYInterestId = `13500000-0000-4000-8000-000000002802`;
export const profileYW2: W2 = {
  id: `13500000-0000-4000-8000-000000002801`,
  employer: `Example Gulfshore Payroll LLC`,
  ein: [`00`, `0002801`],
  box1: 130000,
  box2: 32000,
  box3: 130000,
  // 6.2% × 130,000 = 8,060. 26 U.S.C. 3101(a). Under the wage base.
  box4: 8060,
  box5: 130000,
  // 1.45% × 130,000 = 1,885. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1885,
  filerId: primaryFilerId,
  tin: sage.ssn,
};
export const profileYFlMfsPabAmt = {
  ...single(sage, { street: `123 Example St`, city: `Tampa`, zip: `33602`, state: `FL` }),
  ...mfsFilerData,
  ...spouse(blair),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(sage.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  // The spouse files a separate return, does not itemize, has an SSN, is under 65, and has no gross income.
  '/MFSLivingSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseHasNRTIN': createBooleanWrapper(false),
  '/spouseItemizes': createBooleanWrapper(false),
  '/MFSSpouse65OrOlder': createBooleanWrapper(false),
  '/MFSSpouseHasGrossIncome': createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(sage.ssn, profileYW2),
  ...taxExemptInterest(profileYInterestId, `Example Gulf Bond`, 60000, 60000),
};

/**
 * Profile Z (Golden Z, #135): full-year Pennsylvania resident, married filing separately, under 65, not blind, no
 * dependents, standard deduction. The spouse files a separate return and does not itemize. One W-2 and one Form
 * 1099-DIV. AMTI is inside the married-filing-separately exemption phaseout, so Form 6251 Part III produces
 * alternative minimum tax. Form 8960 and Form 8959 both apply at the $125,000 married-filing-separately thresholds.
 *
 * W-2, Example Allegheny Payroll LLC: boxes 1, 3, 5, and 16 $150,000; box 2 $115,000; box 4 $9,300; box 6 $2,175;
 * box 15 PA; box 17 $4,605. Box 4 is 6.2% × 150,000 = 9,300. 26 U.S.C. 3101(a). The wage is under the OASDI wage
 * base. Box 6 is 1.45% × 150,000 = 2,175. 26 U.S.C. 3101(b)(1). No 0.9% in box 6, because this employer paid under
 * $200,000. 26 U.S.C. 3102(f)(1). Box 17 is 3.07% × 150,000 = 4,605. 72 P.S. §7302(a). The nonstandard/corrected
 * answer is `neither` on /w2NonstandardCorrectedOptions. Box 2 is extra withholding (Form W-4 Step 4(c)).
 * 26 U.S.C. 6654(g)(1) treats withholding as paid ratably, so Form 2210 is not filed.
 *
 * Form 1099-DIV, Example Dividend Fund: box 1a $400,000; box 1b $398,750. No other boxes, so there is no box 2a and
 * no Schedule D. /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10 are $0 and the schedule
 * is not filed. PA-40 IN (2025) p. 15, LINE 3, and p. 32.
 *
 * SSNs are 444-00-2023 and 444-00-2024, group 00, the next pair after Golden Y. Group 00 is never assigned by SSA.
 * Fixed ids in the 13500000-0000-4000-8000-0000000029xx range. School code 22275. Address 123 Example St, Harrisburg,
 * PA 17101.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are $150,000. Line 3a is $398,750. Line 3b is $400,000. Lines 9
 * and 11 are $550,000. Line 12e is the single-or-MFS standard deduction $16,100 (§4.14(1), PDF p. 18). Line 15 is
 * 550,000 − 16,100 = 533,900.
 *
 * Line 16, Qualified Dividends and Capital Gain Tax Worksheet (2025 Form 1040 instructions p. 38). MFS breakpoints
 * are $49,450 and $306,850 (§4.03, PDF p. 13). Line 1 is 533,900. Lines 2 and 4 are 398,750. Line 5 is 135,150.
 * Lines 6, 7, and 8 are 49,450. Line 9 is 0. Lines 10 and 12 are 398,750. Lines 13 and 14 are 306,850. Line 15 is
 * 135,150. Lines 16 and 17 are 171,700. Line 18 is 15% × 171,700 = 25,755. Line 19 is 171,700. Line 20 is 227,050.
 * Line 21 is 20% × 227,050 = 45,410. Line 22 is the tax on 135,150: Table 4, over $105,700 but not over $201,775,
 * 17,966 + 24% × (135,150 − 105,700) = 17,966 + 7,068 = 25,034. Line 23 is 25,755 + 45,410 + 25,034 = 96,199. Line
 * 24 is the regular tax on 533,900: Table 4, over $384,350, 103,291.75 + 37% × (533,900 − 384,350) = 103,291.75 +
 * 55,333.50 = 158,625.25 before rounding. 26 U.S.C. 6102(a) and 26 CFR 301.6102-1(a) disregard a fractional part
 * under half a dollar, so /qdcgLine24 stores $158,625. Line 25, and Form 1040 line 16, are the smaller amount, $96,199.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $16,100 standard deduction. Line 1b is $533,900. Line 2g is $0.
 * Line 4 AMTI is $550,000. The reduction is 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(2),
 * 55(d)(4)(A)(ii)(IV). Line 5 is 70,100 − 25,000 = 45,100. Line 6 and line 12 are 504,900. Lines 13, 15, and 16 are
 * 398,750. Line 14 is $0. Line 17 is 106,150, which is not over the $122,250 MFS 28% breakpoint, so line 18 is
 * 26% × 106,150 = 27,599. Line 19 is 49,450. Line 20 is QDCG line 5, 135,150. Lines 21 and 23 are $0. Lines 22 and
 * 24 are 398,750. Line 25 is 306,850. Lines 27 and 28 are 135,150. Lines 29, 30, and 32 are 171,700. Line 31 is
 * 15% × 171,700 = 25,755. Line 33 is 227,050. Line 34 is 20% × 227,050 = 45,410. Line 35 is 504,900. Lines 36 and
 * 37 are $0. Line 38 is 27,599 + 25,755 + 45,410 = 98,764. Line 39 is 28% × 504,900 − 2,445 = 138,927. Lines 40, 7,
 * and 9 are the smaller amount, $98,764. Line 10 is the regular tax $96,199. Line 11 is 98,764 − 96,199 = 2,565.
 * AMTI $550,000 is not over the $640,200 MFS add-back stop, so /flowKnockoutAmtMfsAddBack is complete and false.
 *
 * Form 8959. Lines 1 and 4 are $150,000. Line 5 is the $125,000 threshold. 26 U.S.C. 3101(b)(2). Line 6 is 25,000.
 * Line 7 and line 12 are 25,000 × 0.9% = $225. Line 18 is $0. Line 19 and line 21 are $2,175. Line 24 is $0.
 *
 * Form 8960. Line 2 is $400,000. Lines 8 and 12 are $400,000. Line 13 MAGI is $550,000. Line 14 is $125,000.
 * 26 U.S.C. 1411(b). Line 15 is 425,000. Line 16 is 400,000. Line 17 is 400,000 × 3.8% = $15,200. No Schedule C,
 * Schedule E, or Schedule A, so /flowKnockoutForm8960Unsupported is false.
 *
 * Form 1040 line 18 and line 22 are $98,764. Schedule 2 line 21 is 225 + 15,200 = 15,425. Line 24 total tax is
 * 114,189. Line 25a and line 33 are $115,000. The refund is 115,000 − 114,189 = 811.
 *
 * PA-40, full-year resident, residency oval R, filing status oval M ("3"). PA-40 IN (2025) p. 7. Line 1a and line 1c
 * are $150,000. Line 2 is $0. Line 3 is $400,000. Lines 9 and 11 are $550,000. Line 12 is 550,000 × 307/10000 =
 * $16,885.00. 72 P.S. §7302(a). Line 13 is $4,605. Lines 15 and 18 are the estimated installment payments, $12,400.
 * PA-40 IN (2025) p. 21, LINE 15. Line 24 is 4,605 + 12,400 = 17,005. Line 26 is $0. Line 29, and line 30 the refund,
 * are 17,005 − 16,885 = $120.00. /paSpCouldQualify is false, so /flowKnockoutPaSpUnsupported is complete and false.
 * PA-40 Schedule SP's includeWhen key is /stateReturnPaFiled, so that key is true on this return. The credit on line
 * 21 is $0. PA-40 C is includeForEach /scheduleCBusinesses, and there is no business.
 */
const arden: Person = { first: `Arden`, last: `Example`, ssn: [`444`, `00`, `2023`], dob: `1985-06-09` };
const shay: Person = { first: `Shay`, last: `Example`, ssn: [`444`, `00`, `2024`], dob: `1987-03-22` };
export const profileZDividendId = `13500000-0000-4000-8000-000000002902`;
export const profileZW2: W2 = {
  id: `13500000-0000-4000-8000-000000002901`,
  employer: `Example Allegheny Payroll LLC`,
  ein: [`00`, `0002901`],
  box1: 150000,
  box2: 115000,
  box3: 150000,
  // 6.2% × 150,000 = 9,300. 26 U.S.C. 3101(a). Under the wage base.
  box4: 9300,
  box5: 150000,
  // 1.45% × 150,000 = 2,175. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 2175,
  // PA-40 line 1a is box 16. Box 17 is PA-40 line 13. 150,000 × 3.07% = 4,605. 72 P.S. §7302(a).
  box16: 150000,
  box17: 4605,
  filerId: primaryFilerId,
  tin: arden.ssn,
};
export const profileZPaMfsAmtPhaseout = {
  ...single(arden, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  ...mfsFilerData,
  ...spouse(shay),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(arden.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  // The spouse files a separate return, does not itemize, has an SSN, is under 65, and has no gross income.
  '/MFSLivingSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseFilingReturn': createBooleanWrapper(true),
  '/MFSSpouseHasNRTIN': createBooleanWrapper(false),
  '/spouseItemizes': createBooleanWrapper(false),
  '/MFSSpouse65OrOlder': createBooleanWrapper(false),
  '/MFSSpouseHasGrossIncome': createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/paHasEstimatedInstallmentPayments': createBooleanWrapper(true),
  '/paEstimatedInstallmentPayments': createDollarWrapper(`12400`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`noForms`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(arden.ssn, profileZW2),
  ...qualifiedDividends(profileZDividendId, `Example Dividend Fund`, 400000, 398750),
};

/**
 * Profile AA (Golden AA, #135): full-year Pennsylvania resident, married filing jointly, both under 65, not blind,
 * no dependents, standard deduction. Two W-2s and one Form 1099-DIV. AMTI is inside the joint exemption phaseout, so
 * Form 6251 Part III produces alternative minimum tax. Form 8960 and Form 8959 both apply at the $250,000 joint
 * thresholds. The primary's employer withholds the 0.9%, so Form 8959 Part V line 24 is on Form 1040 line 25c.
 *
 * Primary W-2, Example Juniata Payroll LLC: boxes 1, 3, 5, and 16 $250,000; box 2 $180,000; box 4 $11,439; box 6
 * $4,075; box 15 PA; box 17 $7,675. Box 2 is extra withholding (Form W-4 Step 4(c)). 26 U.S.C. 6654(g)(1) treats
 * withholding as paid ratably, so Form 2210 is not filed. Box 4 is 6.2% × the $184,500 OASDI wage base = 11,439.
 * 26 U.S.C. 3101(a); scheduleSE /socialSecurityWageBaseTy2026. Box 3 is still $250,000. Box 6 is 1.45% × 250,000 =
 * 3,625, plus 0.9% × (250,000 − 200,000) = 450, so $4,075. 26 U.S.C. 3101(b)(1), 3102(f)(1). Box 17 is 3.07% ×
 * 250,000 = 7,675. 72 P.S. §7302(a).
 *
 * Spouse W-2, Example Monongahela Payroll LLC: boxes 1, 3, 5, and 16 $100,000; box 2 $72,000; box 4 $6,200; box 6
 * $1,450; box 15 PA; box 17 $3,070. Box 4 is 6.2% × 100,000 = 6,200. Under the wage base. Box 6 is 1.45% × 100,000 =
 * 1,450. No 0.9%, because this employer paid under $200,000. 26 U.S.C. 3102(f)(1). Box 17 is 3.07% × 100,000 = 3,070.
 * Each spouse has one employer, so there is no excess Social Security credit. The nonstandard/corrected answer is
 * `neither` on /w2NonstandardCorrectedOptions. Both box 15 amounts are PA, so /spouseIncomeFormsInScopedState is
 * onlySame.
 *
 * Form 1099-DIV, Example Dividend Fund: box 1a $800,000; box 1b $798,800. No other boxes, so there is no box 2a and
 * no Schedule D. /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10 are $0 and the schedule
 * is not filed. PA-40 IN (2025) p. 15, LINE 3, and p. 32. Box 1b is $798,800 so no QDCG or Part III line has a cent
 * residue. PA estimated installment payments are $24,600. /paHasSpNontaxableIncome is no.
 *
 * SSNs are 444-00-2025 and 444-00-2026, group 00, the next pair after Golden Z. Group 00 is never assigned by SSA.
 * Fixed ids in the 13500000-0000-4000-8000-0000000030xx range. School code 22275. Address 123 Example St, Harrisburg,
 * PA 17101.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are 250,000 + 100,000 = 350,000. Line 3a is $798,800. Line 3b is
 * $800,000. Lines 9 and 11 are $1,150,000. Line 12e is the joint standard deduction $32,200 (§4.14(1), PDF p. 18).
 * Line 15 is 1,150,000 − 32,200 = 1,117,800.
 *
 * Line 16, Qualified Dividends and Capital Gain Tax Worksheet (2025 Form 1040 instructions p. 38). Joint breakpoints
 * are $98,900 and $613,700 (§4.03, PDF p. 13). Line 1 is 1,117,800. Lines 2 and 4 are 798,800. Line 5 is 319,000.
 * Lines 6, 7, and 8 are 98,900. Line 9 is 0. Lines 10 and 12 are 798,800. Lines 13 and 14 are 613,700. Line 15 is
 * 319,000. Lines 16 and 17 are 294,700. Line 18 is 15% × 294,700 = 44,205. Line 19 is 294,700. Line 20 is 504,100.
 * Line 21 is 20% × 504,100 = 100,820. Line 22 is the tax on 319,000: Table 1, over $211,400 but not over $403,550,
 * 35,932 + 24% × (319,000 − 211,400) = 35,932 + 25,824 = 61,756. Line 23 is 44,205 + 100,820 + 61,756 = 206,781.
 * Line 24 is the regular tax on 1,117,800: Table 1, over $768,700, 206,583.50 + 37% × (1,117,800 − 768,700) =
 * 206,583.50 + 129,167 = 335,750.50 before rounding. 26 U.S.C. 6102(a) and 26 CFR 301.6102-1(a) increase a fractional
 * part of one-half dollar or more, so /qdcgLine24 stores $335,751. Line 25, and Form 1040 line 16, are the smaller
 * amount, $206,781.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $32,200 standard deduction. Line 1b is $1,117,800. Line 2g is
 * $0. Line 4 AMTI is $1,150,000. The reduction is 50% × (1,150,000 − 1,000,000) = 75,000. 26 U.S.C. 55(d)(2),
 * 55(d)(4)(A)(ii)(IV). Line 5 is 140,200 − 75,000 = 65,200. Line 6 and line 12 are 1,084,800. Lines 13, 15, and 16
 * are 798,800. Line 14 is $0. Line 17 is 286,000, over the $244,500 28% breakpoint, so line 18 is 28% × 286,000 −
 * 4,890 = 75,190. Line 19 is 98,900. Line 20 is QDCG line 5, 319,000. Lines 21 and 23 are $0. Lines 22 and 24 are
 * 798,800. Line 25 is 613,700. Lines 27 and 28 are 319,000. Lines 29, 30, and 32 are 294,700. Line 31 is 15% ×
 * 294,700 = 44,205. Line 33 is 504,100. Line 34 is 20% × 504,100 = 100,820. Line 35 is 1,084,800. Lines 36 and 37
 * are $0. Line 38 is 75,190 + 44,205 + 100,820 = 220,215. Line 39 is 28% × 1,084,800 − 4,890 = 298,854. Lines 40, 7,
 * and 9 are the smaller amount, $220,215. Line 10 is the regular tax $206,781. Line 11 is 220,215 − 206,781 = 13,434.
 * AMTI $1,150,000 is between the $1,000,000 joint threshold and the $1,280,400 complete phaseout (§4.10, PDF pp.
 * 16–17). With the full $140,200 exemption, line 7 would be under line 10 and alternative minimum tax would be $0.
 *
 * Form 8959. Lines 1, 4, and 20 are $350,000. There is no separate line 20 fact: f8959 line 20 is the amount from
 * line 1. Line 5 is the $250,000 joint threshold. 26 U.S.C. 3101(b)(2). Line 6 is 100,000. Line 7 and line 12 are
 * 100,000 × 0.9% = $900. Line 18 is $0. Line 19 is 4,075 + 1,450 = $5,525. Line 21 is 350,000 × 1.45% = $5,075.
 * Line 22 and line 24 are 5,525 − 5,075 = $450. Line 24 is Form 1040 line 25c.
 *
 * Form 8960. Line 2 is $800,000. Lines 8 and 12 are $800,000. Line 13 MAGI is $1,150,000. Line 14 is $250,000.
 * 26 U.S.C. 1411(b). Line 15 is 900,000. Line 16 is 800,000. Line 17 is 800,000 × 3.8% = $30,400. No Schedule C,
 * Schedule E, or Schedule A, so /flowKnockoutForm8960Unsupported is false.
 *
 * Form 1040 line 18 and line 22 are 206,781 + 13,434 = 220,215. Schedule 2 line 21 is 900 + 30,400 = 31,300. Line 24
 * total tax is 251,515. Line 25a is 180,000 + 72,000 = 252,000. Line 25c is $450. Line 25d and line 33 are 252,450.
 * The refund is 252,450 − 251,515 = 935.
 *
 * PA-40, full-year resident, residency oval R, filing status oval J. PA-40 IN (2025) p. 6. Line 1a and line 1c are
 * $350,000. Line 2 is $0. Line 3 is $800,000. Lines 9 and 11 are $1,150,000. Line 12 is 1,150,000 × 307/10000 =
 * $35,305.00. 72 P.S. §7302(a). PA-40 IN (2025) p. 21, LINE 12. Line 13 is 7,675 + 3,070 = $10,745. Lines 15 and 18
 * are the estimated installment payments, $24,600, including the spouse's payments on a joint return. PA-40 IN (2025)
 * p. 21, LINE 15. Line 24 is 10,745 + 24,600 = 35,345. Line 26 is $0. Line 29, and line 30 the refund, are
 * 35,345 − 35,305 = $40.00. /paSpCouldQualify is false, so /flowKnockoutPaSpUnsupported is complete and false.
 * PA-40 Schedule SP's includeWhen key is /stateReturnPaFiled, so that key is true on this return. The credit on line
 * 21 is $0. PA-40 C is includeForEach /scheduleCBusinesses, and there is no business.
 */
const ellis: Person = { first: `Ellis`, last: `Example`, ssn: [`444`, `00`, `2025`], dob: `1983-07-16` };
const river: Person = { first: `River`, last: `Example`, ssn: [`444`, `00`, `2026`], dob: `1985-01-28` };
export const profileAADividendId = `13500000-0000-4000-8000-000000003003`;
export const profileAAPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000003001`,
  employer: `Example Juniata Payroll LLC`,
  ein: [`00`, `0003001`],
  box1: 250000,
  box2: 180000,
  box3: 250000,
  // 6.2% × the $184,500 wage base = 11,439. 26 U.S.C. 3101(a). Box 3 stays $250,000.
  box4: 11439,
  box5: 250000,
  // 1.45% × 250,000 = 3,625, plus 0.9% × 50,000 = 450. 26 U.S.C. 3101(b)(1), 3102(f)(1).
  box6: 4075,
  // PA-40 line 1a is box 16. Box 17 is part of PA-40 line 13. 250,000 × 3.07% = 7,675. 72 P.S. §7302(a).
  box16: 250000,
  box17: 7675,
  filerId: primaryFilerId,
  tin: ellis.ssn,
};
export const profileAASpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000003002`,
  employer: `Example Monongahela Payroll LLC`,
  ein: [`00`, `0003002`],
  box1: 100000,
  box2: 72000,
  box3: 100000,
  // 6.2% × 100,000 = 6,200. 26 U.S.C. 3101(a). Under the wage base.
  box4: 6200,
  box5: 100000,
  // 1.45% × 100,000 = 1,450. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1450,
  // 100,000 × 3.07% = 3,070. 72 P.S. §7302(a).
  box16: 100000,
  box17: 3070,
  filerId: spouseId,
  tin: river.ssn,
};
export const profileAAPaMfjAmtPhaseout = {
  ...single(ellis, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  ...mfjFilerData,
  ...spouse(river),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(ellis.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/paHasEstimatedInstallmentPayments': createBooleanWrapper(true),
  '/paEstimatedInstallmentPayments': createDollarWrapper(`24600`),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  // Both W-2s have box 15 Pennsylvania, the residence state.
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(ellis.ssn, profileAAPrimaryW2, profileAASpouseW2),
  ...qualifiedDividends(profileAADividendId, `Example Dividend Fund`, 800000, 798800),
};

/**
 * Profile AB (Golden AB, #135): full-year Pennsylvania resident, head of household, under 65, not blind, standard
 * deduction. One qualifying child under 17 who lived in the home all year. One W-2 and one Form 1099-DIV. AMTI is
 * inside the unmarried exemption phaseout, so Form 6251 Part III produces alternative minimum tax. Form 8960 applies
 * at the $200,000 head-of-household threshold. The child tax credit is fully phased out. Medicare wages are under
 * $200,000, so Form 8959 is not filed.
 *
 * W-2, Example Susquehanna Payroll LLC: boxes 1, 3, 5, and 16 $150,000; box 2 $100,000; box 4 $9,300; box 6 $2,175;
 * box 15 PA; box 17 $17,000. Box 2 is extra withholding (Form W-4 Step 4(c)). 26 U.S.C. 6654(g)(1) treats withholding
 * as paid ratably, so Form 2210 is not filed. Box 4 is 6.2% × 150,000 = 9,300. 26 U.S.C. 3101(a). The wage is under
 * the OASDI wage base. Box 6 is 1.45% × 150,000 = 2,175. 26 U.S.C. 3101(b)(1). No 0.9% in box 6, because this
 * employer paid under $200,000. 26 U.S.C. 3102(f)(1). Box 17 is the cite's $17,000, more than 3.07% of the wage.
 * 72 P.S. §7302(a). The nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions.
 *
 * Form 1099-DIV, Example Dividend Fund: box 1a $400,000 and box 1b $400,000. No other boxes, so there is no box 2a,
 * no box 6, and no Schedule D. /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10 are $0 and
 * the schedule is not filed. PA-40 line 3 is still the line 12 amount, box 1a. PA-40 IN (2025) p. 15, LINE 3, and
 * p. 32. There are no PA estimated installment payments. /paHasSpNontaxableIncome is no.
 *
 * SSNs are 444-00-2027 and 444-00-2028, group 00, the next pair after Golden AA. Group 00 is never assigned by SSA.
 * A 9xx area is not an SSN (Tin.isSSN), and IRC §24(h)(7) allows no child tax credit without an SSN. Fixed ids in
 * the 13500000-0000-4000-8000-0000000031xx range. School code 22275. Address 123 Example St, Harrisburg, PA 17101.
 * The child was born August 20, 2016, so age 10 on December 31, 2026, under 17.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are $150,000. Line 3a and line 3b are $400,000. Lines 9 and 11 are
 * $550,000. Line 12e is the head-of-household standard deduction $24,150 (§4.14(1), PDF p. 18). Line 15 is
 * 550,000 − 24,150 = 525,850.
 *
 * Line 16, Qualified Dividends and Capital Gain Tax Worksheet (2025 Form 1040 instructions p. 38). Head-of-household
 * breakpoints are $66,200 and $579,600 (§4.03, PDF p. 13). Line 1 is 525,850. Lines 2 and 4 are 400,000. Line 5 is
 * 125,850. Lines 6, 7, and 8 are 66,200. Line 9 is 0. Lines 10 and 12 are 400,000. Line 13 is 579,600. Line 14 is
 * 525,850. Line 15 is 125,850. Lines 16 and 17 are 400,000. Line 18 is 15% × 400,000 = 60,000. Line 20 is 0. Line 22
 * is the tax on 125,850: Table 2, over $105,700 but not over $201,750, 16,155 + 24% × (125,850 − 105,700) = 16,155 +
 * 4,836 = 20,991. Line 23 is 60,000 + 20,991 = 80,991. Line 24 is the regular tax on 525,850: Table 2, over $256,200
 * but not over $640,600, 56,631 + 35% × (525,850 − 256,200) = 56,631 + 94,377.50 = 151,008.50 before rounding.
 * 26 U.S.C. 6102(a) and 26 CFR 301.6102-1(a) increase a fractional part of one-half dollar or more, so /qdcgLine24
 * stores $151,009. Line 25, and Form 1040 line 16, are the smaller amount, $80,991.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $24,150 standard deduction. Line 1b is $525,850. Line 2g is $0.
 * Line 4 AMTI is $550,000. The reduction is 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(2),
 * 55(d)(4)(A)(ii)(IV). The head-of-household exemption is the unmarried amount, $90,100. Line 5 is 90,100 − 25,000 =
 * 65,100. Line 6 and line 12 are 484,900. Lines 13, 15, and 16 are 400,000. Line 14 is $0. Line 17 is 84,900, which
 * is not over the $244,500 breakpoint, so line 18 is 26% × 84,900 = 22,074. Line 19 is 66,200. Line 20 is QDCG line
 * 5, 125,850. Lines 21 and 23 are $0. Lines 22 and 24 are 400,000. Line 25 is 579,600. Lines 27 and 28 are 125,850.
 * Line 29 is 453,750. Line 30 is 400,000. Line 31 is 15% × 400,000 = 60,000. Line 33 is $0. Line 34 is $0. Line 35
 * is 484,900. Lines 36 and 37 are $0. Line 38 is 22,074 + 60,000 = 82,074. Line 39 is 28% × 484,900 − 4,890 =
 * 130,882. Lines 40, 7, and 9 are the smaller amount, $82,074. Line 10 is the regular tax $80,991. Line 11 is
 * 82,074 − 80,991 = 1,083. AMTI $550,000 is between the $500,000 unmarried threshold and the $680,200 complete
 * phaseout (§4.10, PDF pp. 16–17).
 *
 * Form 8960. Line 2 is $400,000. Lines 8 and 12 are $400,000. Line 13 MAGI is $550,000. Line 14 is $200,000.
 * 26 U.S.C. 1411(b)(3). Line 15 is 350,000. Line 16 is 350,000. Line 17 is 350,000 × 3.8% = $13,300. No Schedule C,
 * Schedule E, or Schedule A, so /flowKnockoutForm8960Unsupported is false.
 *
 * Child tax credit. One qualifying child under 17. The potential credit is $2,200. The phaseout threshold is
 * $200,000. IRC §24(b). The reduction is 5% × $350,000 = $17,500, which exceeds the credit, so the credit is $0.
 * Schedule 8812 is not attached.
 *
 * Form 1040 line 18 and line 22 are 80,991 + 1,083 = 82,074. Schedule 2 line 21 is $13,300. Line 24 total tax is
 * 95,374. Line 25a and line 33 are $100,000. The refund is 100,000 − 95,374 = 4,626. Withholding exceeds the tax, so
 * Form 2210 is not filed. 26 U.S.C. 6654(g)(1).
 *
 * PA-40, full-year resident, residency oval R (export value 1), filing status oval S (export value 1). Pennsylvania
 * has no head-of-household oval: an unmarried filer is S. PA-40 IN (2025) pp. 6–7. Line 1a and line 1c are $150,000.
 * Line 2 is $0. Line 3 is $400,000. Lines
 * 9 and 11 are $550,000. Line 12 is 550,000 × 307/10000 = $16,885.00. 72 P.S. §7302(a). Line 13 is $17,000. Line 15
 * is $0. Line 24 is $17,000. Line 26 is $0. Line 29, and line 30 the refund, are 17,000 − 16,885 = $115.00.
 * /paSpCouldQualify is false, so /flowKnockoutPaSpUnsupported is complete and false. PA-40 Schedule SP's includeWhen
 * key is /stateReturnPaFiled, so that key is true on this return. The credit on line 21 is $0. PA-40 C is
 * includeForEach /scheduleCBusinesses, and there is no business.
 */
const maren: Person = { first: `Maren`, last: `Example`, ssn: [`444`, `00`, `2027`], dob: `1984-02-14` };
export const profileABChildId = `13500000-0000-4000-8000-000000003103`;
export const profileABDividendId = `13500000-0000-4000-8000-000000003102`;
export const profileABW2: W2 = {
  id: `13500000-0000-4000-8000-000000003101`,
  employer: `Example Susquehanna Payroll LLC`,
  ein: [`00`, `0003101`],
  box1: 150000,
  box2: 100000,
  box3: 150000,
  // 6.2% × 150,000 = 9,300. 26 U.S.C. 3101(a). Under the wage base.
  box4: 9300,
  box5: 150000,
  // 1.45% × 150,000 = 2,175. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 2175,
  // PA-40 line 1a is box 16. Box 17 is PA-40 line 13. The cite's withholding is $17,000.
  box16: 150000,
  box17: 17000,
  filerId: primaryFilerId,
  tin: maren.ssn,
};
export const profileABPaHohAmtNiit = {
  ...single(maren, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(maren.dob),
  '/maritalStatus': createEnumWrapper(`single`, `/maritalStatusOptions`),
  '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/familyAndHousehold': createCollectionWrapper([profileABChildId]),
  ...makeChildData(profileABChildId, `2016-08-20`),
  [`/familyAndHousehold/#${profileABChildId}/firstName`]: createStringWrapper(`Jude`),
  [`/familyAndHousehold/#${profileABChildId}/writableMiddleInitial`]: createStringWrapper(``),
  [`/familyAndHousehold/#${profileABChildId}/lastName`]: createStringWrapper(`Example`),
  [`/familyAndHousehold/#${profileABChildId}/monthsLivedWithTPInUS`]: createEnumWrapper(
    `twelve`,
    `/monthsLivedWithTPInUSOptions`
  ),
  [`/familyAndHousehold/#${profileABChildId}/tin`]: createTinWrapper({ area: `444`, group: `00`, serial: `2028` }),
  [`/familyAndHousehold/#${profileABChildId}/hasIpPin`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileABChildId}/unableToCareForSelf`]: createBooleanWrapper(false),
  [`/familyAndHousehold/#${profileABChildId}/tpPaidMostOfHomeUpkeep`]: createBooleanWrapper(true),
  '/hohQualifyingPerson': createCollectionItemWrapper(profileABChildId),
  '/writableCdccHasQualifyingExpenses': createBooleanWrapper(false),
  '/receivedImproperClaims': createBooleanWrapper(false),
  '/eitcQcOfAnother': createBooleanWrapper(false),
  '/eitcHadImproperClaims': createBooleanWrapper(false),
  ...w2s(maren.ssn, profileABW2),
  ...qualifiedDividends(profileABDividendId, `Example Dividend Fund`, 400000, 400000),
};

/**
 * Profile AC (Golden AC, #135): full-year Pennsylvania resident, married filing jointly, both under 65, not blind,
 * no dependents, standard deduction. Two W-2s, one Form 1099-INT, and one Form 1099-DIV. AMTI is inside the joint
 * exemption phaseout, so Form 6251 Part III produces alternative minimum tax. Form 8960 and Form 8959 both apply at
 * the $250,000 joint thresholds. Neither employer paid over $200,000, so neither withholds the 0.9% and Form 8959
 * line 24 is $0.
 *
 * A Form 8949 sale stops a joint PA-40 (/flowKnockoutPaUnsupportedIncome: PA-40 IN (2025) p. 7, joint property sales
 * are not modeled; /flowKnockoutPaScheduleD also stops any full-year Form 8949). Form 1099-DIV box 2a stops a joint
 * PA-40 because PA Schedule B line 10 is not printed for married filing jointly (/paScheduleBSupported is false, so
 * /flowKnockoutPaScheduleB is true). The preferential-rate income is qualified dividends. Form 6251 (2026 draft)
 * line 7 completes Part III when Form 1040 line 3a is set. 26 U.S.C. 1(h), 55(b)(3).
 *
 * Primary W-2, Example Schuylkill Payroll LLC: boxes 1, 3, 5, and 16 $180,000; box 2 $160,000; box 4 $11,160; box 6
 * $2,610; box 15 PA; box 17 $20,000. Box 2 is extra withholding (Form W-4 Step 4(c)). 26 U.S.C. 6654(g)(1) treats
 * withholding as paid ratably, so Form 2210 is not filed. Box 4 is 6.2% × 180,000 = 11,160. 26 U.S.C. 3101(a). The
 * wage is under the $184,500 OASDI wage base. Box 6 is 1.45% × 180,000 = 2,610. 26 U.S.C. 3101(b)(1). No 0.9%,
 * because this employer did not pay over $200,000. 26 U.S.C. 3102(f)(1). Box 17 is extra Pennsylvania withholding.
 *
 * Spouse W-2, Example Lehigh Payroll LLC: boxes 1, 3, 5, and 16 $120,000; box 2 $72,000; box 4 $7,440; box 6 $1,740;
 * box 15 PA; box 17 $13,000. Box 4 is 6.2% × 120,000 = 7,440. Under the wage base. Box 6 is 1.45% × 120,000 = 1,740.
 * No 0.9%, because this employer paid under $200,000. Each spouse has one employer, so there is no excess Social
 * Security credit. The nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions. Both box 15
 * amounts are PA, so /spouseIncomeFormsInScopedState is onlySame.
 *
 * Form 1099-INT, Example Brandywine Bank: box 1 $20,000. Box 3 and box 8 are $0, so PA Schedule A is not required.
 * PA-40 IN (2025) p. 31. Form 1099-DIV, Example Growth Fund: box 1a $750,000; box 1b $650,000. No other boxes, so
 * there is no box 2a and no Schedule D. /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10
 * are $0 and the schedule is not filed. PA-40 line 3 is still the line 12 amount, box 1a. There are no PA estimated
 * installment payments. /paHasSpNontaxableIncome is no.
 *
 * SSNs are 444-00-2029 and 444-00-2030, group 00, the next pair after Golden AB. Group 00 is never assigned by SSA.
 * Fixed ids in the 13500000-0000-4000-8000-0000000032xx range. School code 22275. Address 123 Example St, Harrisburg,
 * PA 17101.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are 180,000 + 120,000 = 300,000. Line 2b is $20,000. Line 3a is
 * $650,000. Line 3b is $750,000. Lines 9 and 11 are $1,070,000. Line 12e is the joint standard deduction $32,200
 * (§4.14(1), PDF p. 18). Line 15 is 1,070,000 − 32,200 = 1,037,800.
 *
 * Line 16, Qualified Dividends and Capital Gain Tax Worksheet (2025 Form 1040 instructions p. 38). Joint breakpoints
 * are $98,900 and $613,700 (§4.03, PDF p. 13). Line 1 is 1,037,800. Lines 2 and 4 are 650,000. Line 3 is 0. Line 5 is
 * 387,800. Lines 6, 7, and 8 are 98,900. Line 9 is 0. Lines 10 and 12 are 650,000. Line 11 is 0. Lines 13 and 14 are
 * 613,700. Line 15 is 387,800. Lines 16 and 17 are 225,900. Line 18 is 15% × 225,900 = 33,885. Line 19 is 225,900.
 * Line 20 is 424,100. Line 21 is 20% × 424,100 = 84,820. Line 22 is the tax on 387,800: Table 1, over $211,400 but
 * not over $403,550, 35,932 + 24% × (387,800 − 211,400) = 35,932 + 42,336 = 78,268. Line 23 is
 * 33,885 + 84,820 + 78,268 = 196,973. Line 24 is the regular tax on 1,037,800: Table 1, over $768,700, 206,583.50 +
 * 37% × (1,037,800 − 768,700) = 206,583.50 + 99,567 = 306,150.50 before rounding. 26 U.S.C. 6102(a) and 26 CFR
 * 301.6102-1(a) increase a fractional part of one-half dollar or more, so /qdcgLine24 stores $306,151. Line 25, and
 * Form 1040 line 16, are the smaller amount, $196,973.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $32,200 standard deduction. Line 1b is $1,037,800. Line 2g is
 * $0. Line 4 AMTI is $1,070,000. The reduction is 50% × (1,070,000 − 1,000,000) = 35,000. 26 U.S.C. 55(d)(2),
 * 55(d)(4)(A)(ii)(IV). Line 5 is 140,200 − 35,000 = 105,200. Line 6 and line 12 are 964,800. Lines 13, 15, and 16
 * are 650,000. Line 14 is $0. Line 17 is 314,800, over the $244,500 28% breakpoint, so line 18 is
 * 28% × 314,800 − 4,890 = 83,254. Line 19 is 98,900. Line 20 is QDCG line 5, 387,800. Lines 21 and 23 are $0.
 * Lines 22 and 24 are 650,000. Line 25 is 613,700. Lines 27 and 28 are 387,800. Lines 29, 30, and 32 are 225,900.
 * Line 31 is 15% × 225,900 = 33,885. Line 33 is 424,100. Line 34 is 20% × 424,100 = 84,820. Line 35 is 964,800.
 * Lines 36 and 37 are $0. Line 38 is 83,254 + 33,885 + 84,820 = 201,959. Line 39 is 28% × 964,800 − 4,890 = 265,254.
 * Lines 40, 7, and 9 are the smaller amount, $201,959. Line 10 is the regular tax $196,973. Line 11 is
 * 201,959 − 196,973 = 4,986. The 15% and 20% slices match the regular-tax worksheet. The alternative minimum tax is
 * the excess of the 28% tax on the ordinary AMT base over the 24% tax on QDCG line 5. AMTI $1,070,000 is between the
 * $1,000,000 joint threshold and the $1,280,400 complete phaseout (§4.10, PDF pp. 16–17).
 *
 * Form 8959. Lines 1, 4, and 20 are $300,000. There is no separate line 20 fact: f8959 line 20 is the amount from
 * line 1. Line 5 is the $250,000 joint threshold. 26 U.S.C. 3101(b)(2). Line 6 is 50,000. Line 7 and line 12 are
 * 50,000 × 0.9% = $450. Line 18 is $0. Line 19 is 2,610 + 1,740 = $4,350. Line 21 is 300,000 × 1.45% = $4,350.
 * Line 22 and line 24 are $0. Line 12 is Schedule 2 line 17b.
 *
 * Form 8960. Line 1 is $20,000. Line 2 is $750,000. Lines 8 and 12 are $770,000. Line 13 MAGI is $1,070,000. Line 14
 * is $250,000. 26 U.S.C. 1411(b). Line 15 is 820,000. Line 16 is 770,000. Line 17 is 770,000 × 3.8% = $29,260. No
 * Schedule C, Schedule E, or Schedule A, so /flowKnockoutForm8960Unsupported is false.
 *
 * Form 1040 line 18 and line 22 are 196,973 + 4,986 = 201,959. Schedule 2 line 21 is 450 + 29,260 = 29,710. Line 24
 * total tax is 231,669. Line 25a is 160,000 + 72,000 = 232,000. Line 25c is $0. Line 25d and line 33 are 232,000.
 * The refund is 232,000 − 231,669 = 331.
 *
 * PA-40, full-year resident, residency oval R, filing status oval J. PA-40 IN (2025) p. 6. Line 1a and line 1c are
 * $300,000. Line 2 is $20,000. Line 3 is $750,000. Lines 9 and 11 are $1,070,000. Line 12 is
 * 1,070,000 × 307/10000 = $32,849.00. 72 P.S. §7302(a). PA-40 IN (2025) p. 21, LINE 12. Line 13 is
 * 20,000 + 13,000 = $33,000. Line 15 is $0. Line 24 is $33,000. Line 26 is $0. Line 29, and line 30 the refund, are
 * 33,000 − 32,849 = $151.00. /paSpCouldQualify is false, so /flowKnockoutPaSpUnsupported is complete and false.
 */
const indra: Person = { first: `Indra`, last: `Example`, ssn: [`444`, `00`, `2029`], dob: `1986-04-11` };
const keir: Person = { first: `Keir`, last: `Example`, ssn: [`444`, `00`, `2030`], dob: `1988-09-02` };
export const profileACInterestId = `13500000-0000-4000-8000-000000003203`;
export const profileACDividendId = `13500000-0000-4000-8000-000000003204`;
export const profileACPrimaryW2: W2 = {
  id: `13500000-0000-4000-8000-000000003201`,
  employer: `Example Schuylkill Payroll LLC`,
  ein: [`00`, `0003201`],
  box1: 180000,
  box2: 160000,
  box3: 180000,
  // 6.2% × 180,000 = 11,160. 26 U.S.C. 3101(a). Under the wage base.
  box4: 11160,
  box5: 180000,
  // 1.45% × 180,000 = 2,610. 26 U.S.C. 3101(b)(1). No 0.9% (this employer did not pay over $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 2610,
  // PA-40 line 1a is box 16. Box 17 is part of PA-40 line 13. Extra Pennsylvania withholding.
  box16: 180000,
  box17: 20000,
  filerId: primaryFilerId,
  tin: indra.ssn,
};
export const profileACSpouseW2: W2 = {
  id: `13500000-0000-4000-8000-000000003202`,
  employer: `Example Lehigh Payroll LLC`,
  ein: [`00`, `0003202`],
  box1: 120000,
  box2: 72000,
  box3: 120000,
  // 6.2% × 120,000 = 7,440. 26 U.S.C. 3101(a). Under the wage base.
  box4: 7440,
  box5: 120000,
  // 1.45% × 120,000 = 1,740. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)).
  box6: 1740,
  box16: 120000,
  box17: 13000,
  filerId: spouseId,
  tin: keir.ssn,
};
export const profileACPaMfjAmtPartIii = {
  ...single(indra, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  ...mfjFilerData,
  ...spouse(keir),
  [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(indra.dob),
  [`/filers/#${spouseId}/canBeClaimed`]: createBooleanWrapper(false),
  '/filerResidenceAndIncomeState': createEnumWrapper(`pa`, `/scopedStateOptions`),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  '/paHasSpNontaxableIncome': createBooleanWrapper(false),
  '/paHasExemptObligationDividends': createBooleanWrapper(false),
  '/spouseLivesInTPState': createEnumWrapper(`sameState`, `/spouseScopedStateOptions`),
  '/spouseReceivedAlaskaPfd': createBooleanWrapper(false),
  // Both W-2s have box 15 Pennsylvania, the residence state.
  '/spouseIncomeFormsInScopedState': createEnumWrapper(`onlySame`, `/primaryFilerW2And1099IntStateOptions`),
  ...w2s(indra.ssn, profileACPrimaryW2, profileACSpouseW2),
  ...interest(profileACInterestId, `Example Brandywine Bank`, 20000),
  ...qualifiedDividends(profileACDividendId, `Example Growth Fund`, 750000, 650000),
};

/**
 * Profile AD (Golden AD, #135): full-year Florida resident, single, under 65, not blind, no dependents, standard
 * deduction. One W-2 and one Form 1099-INT. Wages are ordinary income, so Form 6251 does not use Part III. AMTI is
 * inside the unmarried exemption phaseout. Form 8959 and Form 8960 both apply at the $200,000 single thresholds. The
 * employer paid over $200,000, so box 6 includes the 0.9% and Form 8959 line 24 equals line 7. Florida has no state
 * income tax and there is no state return.
 *
 * W-2, Example Coral Payroll LLC: box 1 $650,000; box 2 $190,634; box 3 $184,500; box 4 $11,439; box 5 $650,000;
 * box 6 $13,475. Box 3 is the OASDI wage base. Box 4 is 6.2% × 184,500 = 11,439. 26 U.S.C. 3101(a). Box 5 equals
 * box 1. Box 6 is 1.45% × 650,000 = 9,425 plus 0.9% × (650,000 − 200,000) = 4,050, so 13,475. 26 U.S.C. 3101(b),
 * 3102(f)(1). Box 2 is the Table 3 tax on the wages after the single standard deduction. Rev. Proc. 2025-32 §4.01
 * Table 3 and §4.14(1): 650,000 − 16,100 = 633,900; 58,448 + 35% × (633,900 − 256,225) = 58,448 + 132,186.25 =
 * 190,634.25, and half a dollar is not reached, so box 2 is $190,634. The $2,000 of interest is not wages, so it is
 * not in box 2. 26 U.S.C. 3402. The nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions.
 * There is no box 15, 16, or 17.
 *
 * Form 1099-INT, Example Coral Bank: box 1 $2,000. Box 3 and box 8 are $0. Interest is over $1,500, so Schedule B
 * Part I is required. /hasForeignAccounts, /isForeignTrustsGrantor, and /hasForeignTrustsTransactions are no, so
 * Schedule B line 7a and line 8 are No.
 *
 * SSN is 444-00-2031, group 00, the next serial after Golden AC. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000033xx range. Address 123 Example St, Miami, FL 33101.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are $650,000. Line 2b is $2,000. Lines 9 and 11 are $652,000.
 * Line 12e is the single standard deduction $16,100 (§4.14(1), PDF p. 18). Line 15 is 652,000 − 16,100 = 635,900.
 *
 * Line 16, Tax Computation Worksheet. Taxable income is $100,000 or more, so the tax is on 635,900 itself. [GI] p. 36.
 * Table 3, over $256,225 but not over $640,600: 58,448 + 35% × (635,900 − 256,225) = 58,448 + 35% × 379,675 =
 * 58,448 + 132,886.25 = 191,334.25. Half a dollar is not reached, so line 16 is $191,334.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $16,100 standard deduction. IRC §56(b)(1)(E). Line 1b is
 * $635,900. Line 2g is $0. Line 4 AMTI is $652,000. The reduction is 50% × (652,000 − 500,000) = 76,000.
 * 26 U.S.C. 55(d)(2), 55(d)(4)(A)(ii)(IV). Line 5 is 90,100 − 76,000 = 14,100. The unmarried exemption is $90,100,
 * the phaseout threshold is $500,000, and the 28% breakpoint is $244,500 (§4.10, PDF pp. 16–17). Line 6 is 637,900.
 * No capital gain and no qualified dividends, so Part III is not used. Line 7 is 26% × 244,500 + 28% ×
 * (637,900 − 244,500) = 63,570 + 110,152 = 173,722. The same figure is 28% × 637,900 − 4,890 = 173,722. Line 9 is
 * $173,722. Line 10 is the regular tax $191,334. Line 11 is $0: 173,722 does not exceed 191,334. Instructions for
 * Form 6251 (2025) p. 1, Who Must File, item 1: attach the form when line 7 is greater than line 10. It is not, so
 * Form 6251 is not in the package.
 *
 * Form 8959. Lines 1 and 4 are $650,000. The threshold is $200,000. 26 U.S.C. 3101(b)(2). Line 6 is 450,000. Line 7
 * and line 12 are 450,000 × 0.9% = $4,050. Line 18 is $0. Line 19 is $13,475. Line 21 is 650,000 × 1.45% = $9,425.
 * Line 22 and line 24 are 13,475 − 9,425 = $4,050. Line 12 is Schedule 2 line 17b. Line 24 is Form 1040 line 25c.
 *
 * Form 8960. Line 1 is $2,000. Line 2 is $0. Lines 8 and 12 are $2,000. Line 13 MAGI is $652,000. Line 14 is
 * $200,000. 26 U.S.C. 1411(b). Line 15 is 452,000. Line 16 is the smaller amount, $2,000. Line 17 is
 * 2,000 × 3.8% = $76. No Schedule C, Schedule E, or Schedule A, so /flowKnockoutForm8960Unsupported is false.
 *
 * Form 1040 line 18 and line 22 are $191,334. Schedule 2 line 21 is 4,050 + 76 = 4,126. Line 24 total tax is
 * 195,460. Line 25a is $190,634. Line 25c is $4,050. Line 25d and line 33 are $194,684. The amount owed is
 * 195,460 − 194,684 = $776. Form 2210 line 6 is withholding, $194,684, so line 7 is $776, under $1,000, and Form
 * 2210 is not filed. 26 U.S.C. 6654(e)(1). There is no child tax credit, no EITC, no Schedule C, no Schedule D, and
 * no Form 8962.
 */
const nico: Person = { first: `Nico`, last: `Example`, ssn: [`444`, `00`, `2031`], dob: `1989-01-15` };
export const profileADInterestId = `13500000-0000-4000-8000-000000003302`;
export const profileADW2: W2 = {
  id: `13500000-0000-4000-8000-000000003301`,
  employer: `Example Coral Payroll LLC`,
  ein: [`00`, `0003301`],
  box1: 650000,
  // Table 3 tax on 650,000 − 16,100 = 633,900: 58,448 + 35% × 377,675 = 190,634.25, which rounds to 190,634.
  // Rev. Proc. 2025-32 §4.01 Table 3, §4.14(1). The $2,000 of interest is not wages. 26 U.S.C. 3402.
  box2: 190634,
  // OASDI wage base. The wage is above it.
  box3: 184500,
  // 6.2% × 184,500 = 11,439. 26 U.S.C. 3101(a).
  box4: 11439,
  box5: 650000,
  // 1.45% × 650,000 = 9,425, plus 0.9% × (650,000 − 200,000) = 4,050. 26 U.S.C. 3101(b), 3102(f)(1).
  box6: 13475,
};
export const profileADFlSingleAmtNiit = {
  ...single(nico, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(nico.ssn, profileADW2),
  ...interest(profileADInterestId, `Example Coral Bank`, 2000),
};

/**
 * Profile AE (Golden AE, #135): full-year Florida resident, single, under 65, not blind, no dependents, standard
 * deduction. One W-2 and one domestic Schedule K-1 (Form 1041). Box 1 is interest on Form 1040 line 2b and, because
 * it is over $1,500, a Schedule B Part I payer row. Box 12 code A is Form 6251 line 2j. Codes B through J are no.
 * /hasAmtPreferenceItems is no. No capital gain and no qualified dividends, so Form 6251 does not use Part III.
 * AMTI is under the unmarried exemption phaseout. Medicare wages are under $200,000 and MAGI is under $200,000, so
 * Form 8959 and Form 8960 do not apply. Florida has no state income tax and there is no state return.
 *
 * W-2, Example Biscayne Payroll LLC: box 1, box 3, and box 5 $180,000; box 2 $36,000. Box 4 is 6.2% × 180,000 =
 * 11,160. 26 U.S.C. 3101(a). The wage is under the OASDI wage base. Box 6 is 1.45% × 180,000 = 2,610. 26 U.S.C.
 * 3101(b)(1). No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)). There is no box 15, 16, or 17.
 * The nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions.
 *
 * Schedule K-1 (Form 1041), Example Harbor Trust: box 1 $5,000. Boxes 2a, 2b, 3, 4a, 5, 6, 7, and 8 are $0. Box 12
 * code A is $40,000. Codes B through I are no. Code J is no. Box 14 code I is no. The beneficiary is domestic, the
 * trust is not foreign, treatment matches the K-1, material participation is yes, and the basis, at-risk, and
 * passive-loss answers are no. No partnership or S corporation is listed. The K-1 question is yes so the estate
 * interview is reached, and that list is finished empty.
 *
 * SSN is 444-00-2032, group 00, the next serial after Golden AD. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000034xx range. Address 123 Example St, Jacksonville, FL 32202.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a and line 1z are $180,000. Line 2b is $5,000. Lines 9 and 11b are $185,000.
 * Line 12e is the single standard deduction $16,100 (§4.14(1), PDF p. 18). Line 15 is 185,000 − 16,100 = 168,900.
 *
 * Line 16, Tax Computation Worksheet. Taxable income is $100,000 or more, so the tax is on 168,900 itself. [GI] p. 36.
 * Table 3, over $105,700 but not over $201,775: 17,966 + 24% × (168,900 − 105,700) = 17,966 + 24% × 63,200 =
 * 17,966 + 15,168 = 33,134. PDF p. 11.
 *
 * Form 6251 (2026 draft). Line 1a and line 2a are the $16,100 standard deduction. IRC §56(b)(1)(E). Line 1b is
 * $168,900. Line 2j is $40,000. Beneficiary's Instructions for Schedule K-1 (Form 1041), PDF p. 4: code A is the
 * total on Form 6251 line 2j. Line 4 AMTI is 168,900 + 16,100 + 40,000 = 225,000. AMTI is under the $500,000
 * phaseout threshold, so the reduction is $0 and line 5 is the unmarried exemption $90,100. Rev. Proc. 2025-32
 * §4.10, PDF pp. 16–17. The 28% breakpoint is $244,500. Line 6 is 225,000 − 90,100 = 134,900, which is not over
 * $244,500, so line 7 is 26% × 134,900 = 35,074. §55(b)(1)(A). Line 9 is $35,074. Line 10 is the regular tax
 * $33,134. Line 11 is 35,074 − 33,134 = 1,940, Schedule 2 line 2. Who Must File item 1 attaches the form.
 *
 * The same return with line 2j at $0 has AMTI 185,000, line 6 94,900, and tentative minimum tax 26% × 94,900 =
 * 24,674. That does not exceed $33,134, so line 11 is $0.
 *
 * Form 1040 line 17 is $1,940. Line 24 is 33,134 + 1,940 = 35,074. Line 25a is $36,000. The refund is
 * 36,000 − 35,074 = $926. No Form 8959 (Medicare wages $180,000 are not over $200,000). No Form 8960 (MAGI
 * $185,000 is not over $200,000). 26 U.S.C. 3101(b)(2); 1411(b). There is no child tax credit, no EITC, no
 * Schedule C, no Schedule D, and no Form 8962.
 */
const pax: Person = { first: `Pax`, last: `Example`, ssn: [`444`, `00`, `2032`], dob: `1991-04-12` };
export const profileAEEstateId = `13500000-0000-4000-8000-000000003402`;
export const profileAEW2: W2 = {
  id: `13500000-0000-4000-8000-000000003401`,
  employer: `Example Biscayne Payroll LLC`,
  ein: [`00`, `0003401`],
  box1: 180000,
  box2: 36000,
  box3: 180000,
  // 6.2% × 180,000 = 11,160. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 11160,
  box5: 180000,
  // 1.45% × 180,000 = 2,610. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 2610,
};
export const profileAEFlSingleK1Amt = {
  ...single(pax, { street: `123 Example St`, city: `Jacksonville`, zip: `32202`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(pax.ssn, profileAEW2),
  // No rental. The K-1 question is yes so the estate interview is reached. No partnership or S corporation.
  '/hadScheduleEIncome': createBooleanWrapper(false),
  '/scheduleEHasPartIIIncome': createBooleanWrapper(true),
  '/scheduleEPartIILine27': createBooleanWrapper(false),
  '/scheduleEHasPartIIIIncome': createBooleanWrapper(true),
  '/scheduleEHasPartIVIncome': createBooleanWrapper(false),
  '/scheduleEK1s': createCollectionWrapper([]),
  '/scheduleEK1sIsDone': createBooleanWrapper(true),
  '/scheduleEEstates': createCollectionWrapper([profileAEEstateId]),
  '/scheduleEEstatesIsDone': createBooleanWrapper(true),
  [`/scheduleEEstates/#${profileAEEstateId}/entityName`]: createStringWrapper(`Example Harbor Trust`),
  [`/scheduleEEstates/#${profileAEEstateId}/isForeignBeneficiary`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/isForeignTrust`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/inconsistentTreatment`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/box1`]: createDollarWrapper(`5000`),
  [`/scheduleEEstates/#${profileAEEstateId}/box2a`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box2b`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box3`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box4a`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box5`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box6`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box7`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/box8`]: createDollarWrapper(`0`),
  [`/scheduleEEstates/#${profileAEEstateId}/materiallyParticipates`]: createBooleanWrapper(true),
  [`/scheduleEEstates/#${profileAEEstateId}/box12CodeA`]: createDollarWrapper(`40000`),
  [`/scheduleEEstates/#${profileAEEstateId}/hasBox12CodesBThroughI`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/hasBox12CodeJ`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/hasOtherK1Amount`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/hasBox14CodeI`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/basisLimitApplies`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/anyAmountNotAtRisk`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/passiveDeductionOrLoss`]: createBooleanWrapper(false),
  [`/scheduleEEstates/#${profileAEEstateId}/hasPriorYearUnallowedPassiveLoss`]: createBooleanWrapper(false),
};

/**
 * Profile AF (Golden AF, #135): single, under 65, not blind, no dependents. Moved from Florida to Pennsylvania.
 * /paPartYearMoveDate is 2026-04-01, the first day in Pennsylvania, so the PA residency period is 04/01/2026 through
 * 12/31/2026. Wages only. No Form 1099-INT: PA-40 IN (2025) p. 31 requires PA Schedule A when PA-taxable interest
 * differs from the federal amount, and this tool does not produce that schedule. The year-end home is in
 * Pennsylvania, so the school district code is asked (PA-40 IN (2025) p. 6).
 *
 * W-2 #1, Florida employer, Example Bayside Payroll LLC: boxes 1, 3, and 5 $30,000; box 2 $3,000. Box 4 is
 * 6.2% × 30,000 = 1,860. 26 U.S.C. 3101(a). Box 6 is 1.45% × 30,000 = 435. 26 U.S.C. 3101(b)(1). Boxes 15, 16, and
 * 17 are empty. The filer allocates $5,000 of this W-2 to the PA residency period
 * (/formW2s/paPartYearResidentPeriodWages).
 *
 * W-2 #2, Pennsylvania employer, Example Keystone Payroll LLC: boxes 1, 3, 5, and 16 $60,000; box 2 $8,500; box 17
 * $1,842. Box 4 is 6.2% × 60,000 = 3,720. Box 6 is 1.45% × 60,000 = 870. Neither employer paid over $200,000, so
 * there is no 0.9%. 26 U.S.C. 3102(f)(1). /paPartYearHasNonresidentPaSourcePay is no.
 *
 * SSN is 444-00-2033, group 00, the next serial after Golden AE. Group 00 is never assigned by SSA. Fixed ids in the
 * 13500000-0000-4000-8000-0000000035xx block: 3501 (FL W-2) and 3502 (PA W-2). Address 123 Example St, Harrisburg,
 * PA 17101. School code 22275.
 *
 * Federal, Rev. Proc. 2025-32. Line 1z, line 9, and line 11 are 30,000 + 60,000 = 90,000. Line 12e is the single
 * standard deduction $16,100 (§4.14(1)). Line 15 is 90,000 − 16,100 = 73,900. Taxable income is under $100,000, so
 * line 16 uses the Tax Table. 2025 Instructions for Form 1040 p. 36. Row $73,900–$73,950, midpoint $73,925. §4.01
 * Table 3: $5,800 plus 22% of the excess over $50,400. 5,800 + 22% × (73,925 − 50,400) = 5,800 + 5,175.50 =
 * 10,975.50, which rounds to $10,976. Line 25a is 3,000 + 8,500 = 11,500. The refund is 11,500 − 10,976 = 524.
 *
 * PA-40. Oval (P). 72 P.S. §7302(a) taxes income at 3.07 percent. 72 P.S. §7303(a)(1) is the compensation class.
 * PA-40 IN (2025) p. 6 (part-year), p. 10 (line 1a, box 16), and p. 21 (lines 11, 12, and 13).
 * TODO: re-cite once the 2026 PA booklet posts. The 2025 booklet is the interim cite.
 * Line 1a is the FL allocation $5,000 plus the PA W-2's box 16 $60,000 = $65,000. Lines 9 and 11 are $65,000.
 * Line 12 is 65,000 × 307/10000 = $1,995.50. Lines 13 and 24 are box 17, $1,842. Tax due is 1,995.50 − 1,842 =
 * $153.50. Florida levies no tax on the income of a natural person (Fla. Const. art. VII §5(a)), so there is no
 * PA-40 resident credit for the Florida period.
 */
const wynn: Person = { first: `Wynn`, last: `Example`, ssn: [`444`, `00`, `2033`], dob: `1990-08-19` };
export const profileAFFlW2: W2 = {
  id: `13500000-0000-4000-8000-000000003501`,
  employer: `Example Bayside Payroll LLC`,
  ein: [`00`, `0003501`],
  box1: 30000,
  box2: 3000,
  box3: 30000,
  // 6.2% × 30,000 = 1,860. 26 U.S.C. 3101(a). Under the wage base.
  box4: 1860,
  box5: 30000,
  // 1.45% × 30,000 = 435. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 435,
  paPartYearState: `fl`,
  residentPeriodWages: 5000,
};
export const profileAFPaW2: W2 = {
  id: `13500000-0000-4000-8000-000000003502`,
  employer: `Example Keystone Payroll LLC`,
  ein: [`00`, `0003502`],
  box1: 60000,
  box2: 8500,
  box3: 60000,
  // 6.2% × 60,000 = 3,720. 26 U.S.C. 3101(a). Under the wage base.
  box4: 3720,
  box5: 60000,
  // 1.45% × 60,000 = 870. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 870,
  box16: 60000,
  box17: 1842,
  paPartYearState: `pa`,
};
export const profileAFFlToPaWages = {
  ...single(wynn, { street: `123 Example St`, city: `Harrisburg`, zip: `17101`, state: `PA` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`moreThanOne`, `/scopedStateOptions`),
  '/paPartYearMove': createEnumWrapper(`flToPa`, `/paPartYearMoveOptions`),
  '/paPartYearMoveDate': createDayWrapper(`2026-04-01`),
  '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(false),
  '/paSchoolDistrictCode': createStringWrapper(`22275`),
  ...w2s(wynn.ssn, profileAFFlW2, profileAFPaW2),
};

/**
 * Profile AG (Golden AG, #135): full-year Florida resident, single, under 65, not blind, no dependents. Itemizes.
 * One W-2 and one Form 1099-INT. Florida has no personal income tax (Fla. Const. art. VII §5(a)) and there is no
 * state return.
 *
 * W-2, Example Palmetto Payroll LLC: boxes 1, 3, and 5 $100,000; box 2 $13,000. Box 4 is 6.2% × 100,000 = 6,200.
 * 26 U.S.C. 3101(a). The wage is under the OASDI wage base. Box 6 is 1.45% × 100,000 = 1,450. 26 U.S.C. 3101(b)(1).
 * No 0.9% (this employer paid under $200,000, 26 U.S.C. 3102(f)(1)). Boxes 15, 16, and 17 are empty. The
 * nonstandard/corrected answer is `neither` on /w2NonstandardCorrectedOptions.
 *
 * Form 1099-INT, Example Palmetto Bond: box 1 $0, box 8 $40,000, box 9 $40,000. Box 9 is included in box 8. Box 8 is
 * Form 1040 line 2a and is not gross income. 26 U.S.C. 103(a). Box 9 is specified private activity bond interest,
 * Form 6251 line 2g. 26 U.S.C. 57(a)(5). /hasAmtPreferenceItems is no.
 *
 * Schedule A (2026 draft) line 5b real estate taxes $40,400. Lines 5a and 5c are $0, so line 5d is $40,400. Line 5e
 * is the smaller of line 5d and $40,400. IRC §164(b)(6)–(7). No mortgage interest and no gifts, so line 18 is
 * $40,400. That is more than the single standard deduction $16,100, so the filer itemizes. Rev. Proc. 2025-32
 * §4.14(1).
 *
 * SSN is 444-00-2034, group 00, the next serial after Golden AF. Group 00 is never assigned by SSA. The next fixed
 * ids in the 13500000-0000-4000-8000-0000000035xx block: 3503 (W-2) and 3504 (1099-INT). Address 123 Example St,
 * Miami, FL 33101.
 *
 * Federal, Rev. Proc. 2025-32. Line 1a, line 9, and line 11 are $100,000. Line 2a is $40,000. Line 2b is $0.
 * Line 12 is Schedule A line 18, $40,400. Line 15 is 100,000 − 40,400 = 59,600. Taxable income is under $100,000,
 * so line 16 uses the Tax Table. 2025 Instructions for Form 1040 p. 36. Row $59,600–$59,650, midpoint $59,625.
 * §4.01 Table 3: $5,800 plus 22% of the excess over $50,400. 5,800 + 22% × (59,625 − 50,400) = 5,800 + 2,029.50 =
 * 7,829.50, which rounds to $7,830.
 *
 * Form 6251 (2026 draft) and its instructions: line 2a p. 3, line 2g p. 5, Exemption Worksheet p. 10. Line 1a is the
 * $40,400 itemized deduction. Line 1b is 100,000 − 40,400 = 59,600. Line 2a is Schedule A line 5e, $40,400.
 * IRC §56(b)(1)(A)(ii) (no deduction for the taxes in §164(a)). Line 2g is box 9, $40,000. IRC §57(a)(5). Line 4
 * AMTI is 59,600 + 40,400 + 40,000 = 140,000. AMTI is under the $500,000 phaseout threshold, so the reduction is $0
 * and line 5 is the unmarried exemption $90,100. IRC §55(d). Rev. Proc. 2025-32 §4.10. The 28% breakpoint is
 * $244,500. Line 6 is 140,000 − 90,100 = 49,900, which is not over $244,500, so line 7 is 26% × 49,900 = 12,974.
 * IRC §55(b)(1)(A). Line 9 is $12,974. Line 10 is the regular tax $7,830. Line 11 is 12,974 − 7,830 = 5,144, which
 * is Schedule 2 line 2.
 *
 * Form 1040 line 24 is 7,830 + 5,144 = 12,974. Line 25a is $13,000. The refund is 13,000 − 12,974 = 26.
 *
 * The same W-2 and Form 1099-INT with the standard deduction instead of Schedule A: line 15 is 100,000 − 16,100 =
 * 83,900. Tax Table row $83,900–$83,950, midpoint $83,925. 5,800 + 22% × (83,925 − 50,400) = 5,800 + 7,375.50 =
 * 13,175.50, which rounds to $13,176. Form 6251 line 2a is then the standard deduction $16,100 (instructions: if not
 * filing Schedule A, enter Form 1040 line 12e). Line 4 is 83,900 + 16,100 + 40,000 = 140,000. Line 7 is again
 * 26% × 49,900 = 12,974. That does not exceed $13,176, so line 11 is $0.
 */
const vale: Person = { first: `Vale`, last: `Example`, ssn: [`444`, `00`, `2034`], dob: `1988-12-02` };
export const profileAGInterestId = `13500000-0000-4000-8000-000000003504`;
export const profileAGW2: W2 = {
  id: `13500000-0000-4000-8000-000000003503`,
  employer: `Example Palmetto Payroll LLC`,
  ein: [`00`, `0003503`],
  box1: 100000,
  box2: 13000,
  box3: 100000,
  // 6.2% × 100,000 = 6,200. 26 U.S.C. 3101(a). The wage base is above this wage.
  box4: 6200,
  box5: 100000,
  // 1.45% × 100,000 = 1,450. 26 U.S.C. 3101(b)(1). No 0.9% (this employer paid under $200,000).
  box6: 1450,
};
export const profileAGFlSingleItemizerAmt = {
  ...single(vale, { street: `123 Example St`, city: `Miami`, zip: `33101`, state: `FL` }),
  '/filerResidenceAndIncomeState': createEnumWrapper(`fl`, `/scopedStateOptions`),
  ...w2s(vale.ssn, profileAGW2),
  ...taxExemptInterest(profileAGInterestId, `Example Palmetto Bond`, 40000, 40000),
  '/scheduleAWantsToItemize': createBooleanWrapper(true),
  '/scheduleAWritableMedical': createDollarWrapper(`0`),
  '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
  '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`40400`),
  '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`0`),
  '/scheduleAWritableMortgageInterest': createDollarWrapper(`0`),
  '/scheduleAWritableCashGifts': createDollarWrapper(`0`),
  '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
  '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
};

export const goldenProfiles = {
  profileADividendsNiit,
  profileADividendsNiitMfj,
  profileADividendsNiitMfs,
  profileBFloridaOnly,
  profileBFloridaStateWithholding,
  profile5AmtAnd8959,
  profile7PaFullYear,
  profile7PaToFlPartYear,
  profileCPaToFlAmtNiit,
  profileDHohItemizerChild,
  profileEPaToFlAmtDividends,
  profileFPaAmtScheduleC,
  profileGMfjTwoChildren,
  profileHPaRentalDividends,
  profileIMfjAmtPhaseout,
  profileJFlDividendsRental,
  profileKFlSingleScheduleC,
  profileLFlSinglePabInterest,
  profileMPaScheduleC,
  profileNPaSingleAmt8959,
  profileOFlQdcgK1,
  profilePAkSinglePfd,
  profileQPaMfjTwoChildren,
  profileRFlHohItemizerAmt,
  profileSFlMfjStandardAmt,
  profileTFlMfjSpouseScheduleC,
  profileUFlSingleAmtPartIii,
  profileVPaToFlWages,
  profileWAzMfjW2,
  profileXPaMfj8959,
  profileYFlMfsPabAmt,
  profileZPaMfsAmtPhaseout,
  profileAAPaMfjAmtPhaseout,
  profileABPaHohAmtNiit,
  profileACPaMfjAmtPartIii,
  profileADFlSingleAmtNiit,
  profileAEFlSingleK1Amt,
  profileAFFlToPaWages,
  profileAGFlSingleItemizerAmt,
};
