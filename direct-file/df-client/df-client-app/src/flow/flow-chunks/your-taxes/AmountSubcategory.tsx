/* eslint-disable max-len */
import { Screen, Subcategory, SubSubcategory } from '../../flowDeclarations.js';
import {
  BigContent,
  Boolean,
  DFAlert,
  Enum,
  Dollar,
  ContextHeading,
  DFModal,
  GenericString,
  Heading,
  IconDisplay,
  InfoDisplay,
  KnockoutButton,
  SaveAndOrContinueButton,
  SetFactAction,
  SummaryTable,
  TaxReturnAlert,
} from '../../ContentDeclarations.js';

export const AmountSubcategory = (
  <Subcategory
    route='amount'
    completeIf={[`/flowHasSeenAmount`, `/form2210PartIIIsComplete`, `/schedule3AQuestionsComplete`]}
  >
    {/* #93: WA capital gains excise. RCW 82.87.040; RCW 82.87.060(1) $250,000. The WA return is not produced. */}
    <SubSubcategory route='wa-capital-gains' hidden={true}>
      <Screen route='wa-capital-gains-ko' condition='/flowKnockoutWashingtonCapitalGainsTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/income/wa-capital-gains-ko' />
        <InfoDisplay i18nKey='/info/knockout/income/wa-capital-gains-ko' />
        <DFAlert i18nKey='/info/knockout/generic-other-ways-to-file' headingLevel='h2' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #78 PA-40 core: full-year PA residents. */}
    <SubSubcategory route='pa-40'>
      {/* #123 PA-40 School Code (PA-40 IN p. 5): the district where the filer lived on Dec. 31. */}
      <Screen route='pa-school-district' condition='/paAskSchoolDistrictCode'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-school-district' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-school-district' />
        <GenericString path='/paSchoolDistrictCode' />
        <SaveAndOrContinueButton />
      </Screen>
      {/* #102 PA-40 line 1b (PA Schedule UE) isn't computed: ask, and knock out on yes. */}
      <Screen route='pa-unreimbursed-employee-expenses' condition='/stateReturnPaFiled'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-unreimbursed-employee-expenses' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-unreimbursed-employee-expenses' />
        <Boolean path='/paHasUnreimbursedEmployeeExpenses' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen
        route='pa-unreimbursed-employee-expenses-knockout'
        condition='/flowKnockoutPaUnreimbursedEmployeeExpenses'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-unreimbursed-employee-expenses' />
        <DFAlert i18nKey='/info/knockout/pa-unreimbursed-employee-expenses' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      {/* #86 PA Schedule B adjustments to dividends aren't computed: ask, and knock out on yes. */}
      <Screen route='pa-exempt-obligation-dividends' condition='/paAskExemptObligationDividends'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-exempt-obligation-dividends' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-exempt-obligation-dividends' />
        <Boolean path='/paHasExemptObligationDividends' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-dividends-knockout' condition='/flowKnockoutPaDividends' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-dividends' />
        <DFAlert i18nKey='/info/knockout/pa-dividends' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      {/* #86: 1099-DIV box 6 is included in box 1a (26 U.S.C. 67(g)). No PA subtraction is pinned. */}
      <Screen
        route='pa-dividend-investment-expenses-knockout'
        condition='/flowKnockoutPaDividendInvestmentExpenses'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-dividend-investment-expenses' />
        <DFAlert i18nKey='/info/knockout/pa-dividend-investment-expenses' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-unsupported-items' condition='/stateReturnPaFiled'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-unsupported-items' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-unsupported-items' />
        <Boolean path='/paHasUnsupportedItems' />
        <SaveAndOrContinueButton />
      </Screen>
      {/* #80 PA part-year residency. */}
      <Screen route='pa-part-year-interest' condition='/paPartYearHasInterest'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-part-year-interest' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-part-year-interest' />
        <Dollar path='/paPartYearResidentInterest' />
        <SaveAndOrContinueButton />
      </Screen>
      {/* #135: 1099-DIVs have no dates. Dividends received while not a PA resident are PA Schedule B line 4. */}
      <Screen route='pa-part-year-dividends' condition='/paPartYearHasDividends'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-part-year-dividends' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-part-year-dividends' />
        <Dollar path='/paPartYearResidentDividends' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-part-year-knockout' condition='/flowKnockoutPaPartYear' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-part-year' />
        <DFAlert i18nKey='/info/knockout/pa-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      {/* #135 PA-source pay in the nonresident period needs PA Schedule NRH (PA-40 IN p. 43): ask, and knock out on yes. */}
      <Screen route='pa-part-year-nonresident-pa-pay' condition='/stateReturnIsPaPartYear'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-part-year-nonresident-pa-pay' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-part-year-nonresident-pa-pay' />
        <Boolean path='/paPartYearHasNonresidentPaSourcePay' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen
        route='pa-part-year-nonresident-pa-pay-knockout'
        condition='/flowKnockoutPaNonresidentPaSourcePay'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-part-year-nonresident-pa-pay' />
        <DFAlert i18nKey='/info/knockout/pa-part-year-nonresident-pa-pay' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-unsupported-items-knockout' condition='/flowKnockoutPaUnsupportedItems' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-unsupported-items' />
        <DFAlert i18nKey='/info/knockout/pa-unsupported-items' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-schedule-c-tax-shelter' condition='/paAskScheduleCTaxShelter'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-schedule-c-tax-shelter' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-schedule-c-tax-shelter' />
        <Boolean path='/paHasScheduleCTaxShelter' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-unsupported-income-knockout' condition='/flowKnockoutPaUnsupportedIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-unsupported-income' />
        <DFAlert i18nKey='/info/knockout/pa-unsupported-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      {/* #123 PA Schedules A and D are not printed. PA Schedule C prints for a full-year line-item business.
          PA Schedule B prints for the full-year, not-joint taxpayer Form 1099-DIV box 2a path (#89). This screen stays
          for every other Schedule B amount. For a full-year resident, each spouse's line 12 is still PA-40 line 3. */}
      <Screen route='pa-schedule-a-knockout' condition='/flowKnockoutPaScheduleA' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-schedule-a' />
        <DFAlert i18nKey='/info/knockout/pa-schedule-a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-schedule-b-knockout' condition='/flowKnockoutPaScheduleB' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-schedule-b' />
        <DFAlert i18nKey='/info/knockout/pa-schedule-b' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-schedule-c-knockout' condition='/flowKnockoutPaScheduleC' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-schedule-c' />
        <DFAlert i18nKey='/info/knockout/pa-schedule-c' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-schedule-d-knockout' condition='/flowKnockoutPaScheduleD' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-schedule-d' />
        <DFAlert i18nKey='/info/knockout/pa-schedule-d' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen
        route='pa-k1-part-ii-capital-gain-knockout'
        condition='/flowKnockoutPaK1PartIICapitalGain'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-k1-part-ii-capital-gain' />
        <DFAlert i18nKey='/info/knockout/pa-k1-part-ii-capital-gain' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen
        route='pa-k1-guaranteed-payments-knockout'
        condition='/flowKnockoutPaK1GuaranteedPayments'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-k1-guaranteed-payments' />
        <DFAlert i18nKey='/info/knockout/pa-k1-guaranteed-payments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-k1-1041-capital-gain-knockout' condition='/flowKnockoutPaK11041CapitalGain' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-k1-1041-capital-gain' />
        <DFAlert i18nKey='/info/knockout/pa-k1-1041-capital-gain' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='pa-k1-1041-box-7-knockout' condition='/flowKnockoutPaK11041Box7' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-k1-1041-box-7' />
        <DFAlert i18nKey='/info/knockout/pa-k1-1041-box-7' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      {/* PA-40 line 15. Lines 14, 16, 17 and Form REV-459B stay stopped. */}
      <Screen route='pa-estimated-installment-payments' condition='/stateReturnPaFiled'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-estimated-installment-payments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-estimated-installment-payments' />
        <Boolean path='/paHasEstimatedInstallmentPayments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-estimated-installment-payments-amount' condition='/paHasEstimatedInstallmentPayments'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-estimated-installment-payments-amount' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-estimated-installment-payments-amount' />
        <Dollar path='/paEstimatedInstallmentPayments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-sp-nontaxable-income' condition='/flowShowPaSpQuestion'>
        <Heading i18nKey='/heading/your-taxes/amount/pa-sp-nontaxable-income' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/pa-sp-nontaxable-income' />
        <Boolean path='/paHasSpNontaxableIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='pa-sp-unsupported-knockout' condition='/flowKnockoutPaSpUnsupported' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/pa-sp-unsupported' />
        <DFAlert i18nKey='/info/knockout/pa-sp-unsupported' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 3: full-year Illinois resident, W-2 wages only. No local return. */}
    <SubSubcategory route='il-1040'>
      <Screen route='il-residency' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-residency' />
        <Enum path='/ilResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-part-year-knockout' condition='/flowKnockoutIlPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-part-year' />
        <DFAlert i18nKey='/info/knockout/il-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-more-than-one-knockout' condition='/flowKnockoutIlLivedInMoreThanOneState' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-more-than-one-state' />
        <DFAlert i18nKey='/info/knockout/il-more-than-one-state' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-w2-knockout' condition='/flowKnockoutIlW2NotIllinois' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-w2-not-illinois' />
        <DFAlert i18nKey='/info/knockout/il-w2-not-illinois' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-other-income-knockout' condition='/flowKnockoutIlOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-other-income' />
        <DFAlert i18nKey='/info/knockout/il-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-schedule-m' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-schedule-m' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-schedule-m' />
        <Boolean path='/ilHasScheduleM' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-schedule-m-knockout' condition='/flowKnockoutIlScheduleM' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-schedule-m' />
        <DFAlert i18nKey='/info/knockout/il-schedule-m' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-eitc' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-eitc' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-eitc' />
        <Boolean path='/ilClaimsIlEitcOrCtc' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-dependents-knockout' condition='/flowKnockoutIlDependentsOrEitc' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-dependents' />
        <DFAlert i18nKey='/info/knockout/il-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-credits' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-credits' />
        <Boolean path='/ilHasNonrefundableCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-credits-knockout' condition='/flowKnockoutIlNonrefundableCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-credits' />
        <DFAlert i18nKey='/info/knockout/il-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-household-knockout' condition='/flowKnockoutIlHouseholdEmployment' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-household' />
        <DFAlert i18nKey='/info/knockout/il-household' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-use-tax' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-use-tax' />
        <Boolean path='/ilHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-use-tax-knockout' condition='/flowKnockoutIlUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-use-tax' />
        <DFAlert i18nKey='/info/knockout/il-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-surcharge' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-surcharge' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-surcharge' />
        <Boolean path='/ilHasCannabisOrGamingSurcharge' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-surcharge-knockout' condition='/flowKnockoutIlCannabisGamingSurcharge' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-surcharge' />
        <DFAlert i18nKey='/info/knockout/il-surcharge' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-pass-through' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-pass-through' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-pass-through' />
        <Boolean path='/ilHasPassThroughWithholdingOrCredit' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-pass-through-knockout' condition='/flowKnockoutIlPassThrough' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-pass-through' />
        <DFAlert i18nKey='/info/knockout/il-pass-through' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-estimates' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-estimates' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-estimates' />
        <Boolean path='/ilHasEstimatedOrPriorYearCredit' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-estimates-knockout' condition='/flowKnockoutIlEstimatedPayments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-estimates' />
        <DFAlert i18nKey='/info/knockout/il-estimates' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-2210' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-2210' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-2210' />
        <Boolean path='/ilNeedsForm2210' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-2210-knockout' condition='/flowKnockoutIl2210' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-2210' />
        <DFAlert i18nKey='/info/knockout/il-2210' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-schedule-g' condition='/stateReturnIsIl'>
        <Heading i18nKey='/heading/your-taxes/amount/il-schedule-g' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/il-schedule-g' />
        <Boolean path='/ilHasScheduleGDonation' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='il-schedule-g-knockout' condition='/flowKnockoutIlScheduleG' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-schedule-g' />
        <DFAlert i18nKey='/info/knockout/il-schedule-g' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-dependent-filer-knockout' condition='/flowKnockoutIlClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-claimed-as-dependent' />
        <DFAlert i18nKey='/info/knockout/il-claimed-as-dependent' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='il-wit-rows-knockout' condition='/flowKnockoutIlWitTooManyRows' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/il-wit-rows' />
        <DFAlert i18nKey='/info/knockout/il-wit-rows' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 4: full-year North Carolina resident, W-2 wages only. No local return. */}
    <SubSubcategory route='nc-d400'>
      <Screen route='nc-residency' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-residency' />
        <Enum path='/ncResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-part-year-knockout' condition='/flowKnockoutNcPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-part-year' />
        <DFAlert i18nKey='/info/knockout/nc-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-county' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-county' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-county' />
        <GenericString path='/ncCounty' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-veteran' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-veteran' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-veteran' />
        <Boolean path='/ncIsVeteran' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-spouse-veteran' condition='/ncAskSpouseVeteran'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-spouse-veteran' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-spouse-veteran' />
        <Boolean path='/ncSpouseIsVeteran' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-schedule-s' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-schedule-s' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-schedule-s' />
        <Boolean path='/ncHasScheduleS' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-schedule-s-knockout' condition='/flowKnockoutNcScheduleS' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-schedule-s' />
        <DFAlert i18nKey='/info/knockout/nc-schedule-s' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-other-income-knockout' condition='/flowKnockoutNcOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-other-income' />
        <DFAlert i18nKey='/info/knockout/nc-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-child-deduction' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-child-deduction' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-child-deduction' />
        <Boolean path='/ncClaimsChildDeduction' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-dependents-knockout' condition='/flowKnockoutNcDependentsOrChildDeduction' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-dependents' />
        <DFAlert i18nKey='/info/knockout/nc-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-itemized' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-itemized' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-itemized' />
        <Boolean path='/ncItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-itemized-knockout' condition='/flowKnockoutNcItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-itemized' />
        <DFAlert i18nKey='/info/knockout/nc-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-credits' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-credits' />
        <Boolean path='/ncHasD400TcCredit' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-credits-knockout' condition='/flowKnockoutNcCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-credits' />
        <DFAlert i18nKey='/info/knockout/nc-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-use-tax' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-use-tax' />
        <Boolean path='/ncHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-use-tax-knockout' condition='/flowKnockoutNcUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-use-tax' />
        <DFAlert i18nKey='/info/knockout/nc-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-payments' condition='/stateReturnIsNc'>
        <Heading i18nKey='/heading/your-taxes/amount/nc-payments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nc-payments' />
        <Boolean path='/ncHasOtherPayments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nc-payments-knockout' condition='/flowKnockoutNcOtherPayments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-payments' />
        <DFAlert i18nKey='/info/knockout/nc-payments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-w2-knockout' condition='/flowKnockoutNcW2NotNorthCarolina' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-w2' />
        <DFAlert i18nKey='/info/knockout/nc-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nc-mfs-itemized-knockout' condition='/flowKnockoutNcMfsSpouseItemizes' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nc-mfs-itemized' />
        <DFAlert i18nKey='/info/knockout/nc-mfs-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 5: full-year Arizona resident, W-2 wages only. No local return. */}
    <SubSubcategory route='az-140'>
      <Screen route='az-residency' condition='/stateReturnIsAz'>
        <Heading i18nKey='/heading/your-taxes/amount/az-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/az-residency' />
        <Enum path='/azResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='az-part-year-knockout' condition='/flowKnockoutAzPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-part-year' />
        <DFAlert i18nKey='/info/knockout/az-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-w2-knockout' condition='/flowKnockoutAzW2NotArizona' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-w2' />
        <DFAlert i18nKey='/info/knockout/az-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-other-income-knockout' condition='/flowKnockoutAzOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-other-income' />
        <DFAlert i18nKey='/info/knockout/az-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-dependents-knockout' condition='/flowKnockoutAzDependentsOrQualifyingPerson' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-dependents' />
        <DFAlert i18nKey='/info/knockout/az-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-age-blind-knockout' condition='/flowKnockoutAzAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-age-blind' />
        <DFAlert i18nKey='/info/knockout/az-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-itemized-knockout' condition='/flowKnockoutAzItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-itemized' />
        <DFAlert i18nKey='/info/knockout/az-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-charity-knockout' condition='/flowKnockoutAzCharitableContributions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-charity' />
        <DFAlert i18nKey='/info/knockout/az-charity' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-low-income-knockout' condition='/flowKnockoutAzLowIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-low-income' />
        <DFAlert i18nKey='/info/knockout/az-low-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-schedule-1a-knockout' condition='/flowKnockoutAzSchedule1A' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-schedule-1a' />
        <DFAlert i18nKey='/info/knockout/az-schedule-1a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='az-filing-status-knockout' condition='/flowKnockoutAzFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/az-filing-status' />
        <DFAlert i18nKey='/info/knockout/az-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 6: full-year Massachusetts resident, W-2 wages only. No local return. */}
    <SubSubcategory route='ma-form-1'>
      <Screen route='ma-residency' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-residency' />
        <Enum path='/maResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-part-year-knockout' condition='/flowKnockoutMaPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-part-year' />
        <DFAlert i18nKey='/info/knockout/ma-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-w2-knockout' condition='/flowKnockoutMaW2NotMassachusetts' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-w2' />
        <DFAlert i18nKey='/info/knockout/ma-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-other-income-knockout' condition='/flowKnockoutMaOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-other-income' />
        <DFAlert i18nKey='/info/knockout/ma-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-dependents-knockout' condition='/flowKnockoutMaDependentsOrQualifyingPerson' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-dependents' />
        <DFAlert i18nKey='/info/knockout/ma-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-age-blind-knockout' condition='/flowKnockoutMaAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-age-blind' />
        <DFAlert i18nKey='/info/knockout/ma-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-filing-status-knockout' condition='/flowKnockoutMaFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-filing-status' />
        <DFAlert i18nKey='/info/knockout/ma-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-itemized-knockout' condition='/flowKnockoutMaItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-itemized' />
        <DFAlert i18nKey='/info/knockout/ma-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-use-tax' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-use-tax' />
        <Boolean path='/maHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-use-tax-knockout' condition='/flowKnockoutMaUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-use-tax' />
        <DFAlert i18nKey='/info/knockout/ma-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-rent' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-rent' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-rent' />
        <Dollar path='/maRentPaid' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-optional-rate' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-optional-rate' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-optional-rate' />
        <Boolean path='/maElectsOptionalRate' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-mcc' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-mcc' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-mcc' />
        <Boolean path='/maHasFullYearMcc' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-spouse-mcc' condition='/maAskSpouse'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-spouse-mcc' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-spouse-mcc' />
        <Boolean path='/maSpouseHasFullYearMcc' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-mcc-knockout' condition='/flowKnockoutMaNoFullYearMcc' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-mcc' />
        <DFAlert i18nKey='/info/knockout/ma-mcc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-retirement' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-retirement' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-retirement' />
        <Boolean path='/maHasRetirementContribution' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-retirement-knockout' condition='/flowKnockoutMaRetirementContribution' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-retirement' />
        <DFAlert i18nKey='/info/knockout/ma-retirement' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-insurer' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-insurer' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-insurer' />
        <GenericString path='/maInsurerName' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-subscriber' condition='/stateReturnIsMa'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-subscriber' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-subscriber' />
        <GenericString path='/maSubscriberId' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-spouse-insurer' condition='/maAskSpouse'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-spouse-insurer' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-spouse-insurer' />
        <GenericString path='/maSpouseInsurerName' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-spouse-subscriber' condition='/maAskSpouse'>
        <Heading i18nKey='/heading/your-taxes/amount/ma-spouse-subscriber' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ma-spouse-subscriber' />
        <GenericString path='/maSpouseSubscriberId' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ma-tax-table-knockout' condition='/flowKnockoutMaTaxTable' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-tax-table' />
        <DFAlert i18nKey='/info/knockout/ma-tax-table' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-surtax-knockout' condition='/flowKnockoutMaSurtax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-surtax' />
        <DFAlert i18nKey='/info/knockout/ma-surtax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ma-eitc-knockout' condition='/flowKnockoutMaEarnedIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ma-eitc' />
        <DFAlert i18nKey='/info/knockout/ma-eitc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 7: full-year Idaho resident, W-2 wages only. No local return. */}
    <SubSubcategory route='id-form-40'>
      <Screen route='id-residency' condition='/stateReturnIsId'>
        <Heading i18nKey='/heading/your-taxes/amount/id-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/id-residency' />
        <Enum path='/idResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='id-part-year-knockout' condition='/flowKnockoutIdPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-part-year' />
        <DFAlert i18nKey='/info/knockout/id-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-w2-knockout' condition='/flowKnockoutIdW2NotIdaho' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-w2' />
        <DFAlert i18nKey='/info/knockout/id-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-other-income-knockout' condition='/flowKnockoutIdOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-other-income' />
        <DFAlert i18nKey='/info/knockout/id-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-dependents-knockout' condition='/flowKnockoutIdDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-dependents' />
        <DFAlert i18nKey='/info/knockout/id-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-age-blind-knockout' condition='/flowKnockoutIdAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-age-blind' />
        <DFAlert i18nKey='/info/knockout/id-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-claimed-knockout' condition='/flowKnockoutIdClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-claimed' />
        <DFAlert i18nKey='/info/knockout/id-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-filing-status-knockout' condition='/flowKnockoutIdFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-filing-status' />
        <DFAlert i18nKey='/info/knockout/id-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-itemized-knockout' condition='/flowKnockoutIdItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-itemized' />
        <DFAlert i18nKey='/info/knockout/id-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-schedule-1a-knockout' condition='/flowKnockoutIdSchedule1A' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-schedule-1a' />
        <DFAlert i18nKey='/info/knockout/id-schedule-1a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-use-tax' condition='/stateReturnIsId'>
        <Heading i18nKey='/heading/your-taxes/amount/id-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/id-use-tax' />
        <Boolean path='/idHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='id-use-tax-knockout' condition='/flowKnockoutIdUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-use-tax' />
        <DFAlert i18nKey='/info/knockout/id-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-public-assistance' condition='/stateReturnIsId'>
        <Heading i18nKey='/heading/your-taxes/amount/id-public-assistance' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/id-public-assistance' />
        <Boolean path='/idReceivedPublicAssistance' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='id-public-assistance-knockout' condition='/flowKnockoutIdPublicAssistance' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-public-assistance' />
        <DFAlert i18nKey='/info/knockout/id-public-assistance' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='id-snap' condition='/stateReturnIsId'>
        <Heading i18nKey='/heading/your-taxes/amount/id-snap' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/id-snap' />
        <Boolean path='/idReceivedSnapOrIncarcerated' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='id-spouse-snap' condition='/idAskSpouse'>
        <Heading i18nKey='/heading/your-taxes/amount/id-spouse-snap' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/id-spouse-snap' />
        <Boolean path='/idSpouseReceivedSnapOrIncarcerated' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='id-snap-knockout' condition='/flowKnockoutIdSnapOrIncarcerated' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/id-snap' />
        <DFAlert i18nKey='/info/knockout/id-snap' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 8: full-year Kansas resident, W-2 wages only, line 7 over $100,000. No local return. */}
    <SubSubcategory route='ks-form-k-40'>
      <Screen route='ks-residency' condition='/stateReturnIsKs'>
        <Heading i18nKey='/heading/your-taxes/amount/ks-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ks-residency' />
        <Enum path='/ksResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ks-part-year-knockout' condition='/flowKnockoutKsPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-part-year' />
        <DFAlert i18nKey='/info/knockout/ks-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-w2-knockout' condition='/flowKnockoutKsW2NotKansas' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-w2' />
        <DFAlert i18nKey='/info/knockout/ks-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-other-income-knockout' condition='/flowKnockoutKsOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-other-income' />
        <DFAlert i18nKey='/info/knockout/ks-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-dependents-knockout' condition='/flowKnockoutKsDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-dependents' />
        <DFAlert i18nKey='/info/knockout/ks-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-age-blind-knockout' condition='/flowKnockoutKsAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-age-blind' />
        <DFAlert i18nKey='/info/knockout/ks-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-claimed-knockout' condition='/flowKnockoutKsClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-claimed' />
        <DFAlert i18nKey='/info/knockout/ks-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-filing-status-knockout' condition='/flowKnockoutKsFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-filing-status' />
        <DFAlert i18nKey='/info/knockout/ks-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-itemized-knockout' condition='/flowKnockoutKsItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-itemized' />
        <DFAlert i18nKey='/info/knockout/ks-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-eitc-knockout' condition='/flowKnockoutKsEarnedIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-eitc' />
        <DFAlert i18nKey='/info/knockout/ks-eitc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-form-2441-knockout' condition='/flowKnockoutKsForm2441' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-form-2441' />
        <DFAlert i18nKey='/info/knockout/ks-form-2441' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-schedule-1a-knockout' condition='/flowKnockoutKsSchedule1A' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-schedule-1a' />
        <DFAlert i18nKey='/info/knockout/ks-schedule-1a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ks-tax-table-knockout' condition='/flowKnockoutKsTaxTable' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ks-tax-table' />
        <DFAlert i18nKey='/info/knockout/ks-tax-table' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 9: full-year New Mexico resident, W-2 wages only. No local return. */}
    <SubSubcategory route='nm-pit-1'>
      <Screen route='nm-residency' condition='/stateReturnIsNm'>
        <Heading i18nKey='/heading/your-taxes/amount/nm-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nm-residency' />
        <Enum path='/nmResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nm-part-year-knockout' condition='/flowKnockoutNmPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-part-year' />
        <DFAlert i18nKey='/info/knockout/nm-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-w2-knockout' condition='/flowKnockoutNmW2NotNewMexico' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-w2' />
        <DFAlert i18nKey='/info/knockout/nm-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-other-income-knockout' condition='/flowKnockoutNmOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-other-income' />
        <DFAlert i18nKey='/info/knockout/nm-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-dependents-knockout' condition='/flowKnockoutNmDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-dependents' />
        <DFAlert i18nKey='/info/knockout/nm-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-age-blind-knockout' condition='/flowKnockoutNmAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-age-blind' />
        <DFAlert i18nKey='/info/knockout/nm-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-claimed-knockout' condition='/flowKnockoutNmClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-claimed' />
        <DFAlert i18nKey='/info/knockout/nm-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-filing-status-knockout' condition='/flowKnockoutNmFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-filing-status' />
        <DFAlert i18nKey='/info/knockout/nm-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-itemized-knockout' condition='/flowKnockoutNmItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-itemized' />
        <DFAlert i18nKey='/info/knockout/nm-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-schedule-1a-knockout' condition='/flowKnockoutNmSchedule1A' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-schedule-1a' />
        <DFAlert i18nKey='/info/knockout/nm-schedule-1a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-low-agi-knockout' condition='/flowKnockoutNmLowAgi' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-low-agi' />
        <DFAlert i18nKey='/info/knockout/nm-low-agi' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-pit-adj' condition='/stateReturnIsNm'>
        <Heading i18nKey='/heading/your-taxes/amount/nm-pit-adj' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nm-pit-adj' />
        <Boolean path='/nmHasPitAdj' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nm-pit-adj-knockout' condition='/flowKnockoutNmPitAdj' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-pit-adj' />
        <DFAlert i18nKey='/info/knockout/nm-pit-adj' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nm-other-state' condition='/stateReturnIsNm'>
        <Heading i18nKey='/heading/your-taxes/amount/nm-other-state-credit' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nm-other-state-credit' />
        <Boolean path='/nmHasCreditForTaxesPaid' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nm-other-state-knockout' condition='/flowKnockoutNmCreditForTaxesPaid' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nm-other-state' />
        <DFAlert i18nKey='/info/knockout/nm-other-state' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 10: full-year Wisconsin resident, W-2 wages only. No local return. */}
    <SubSubcategory route='wi-form-1'>
      <Screen route='wi-residency' condition='/stateReturnIsWi'>
        <Heading i18nKey='/heading/your-taxes/amount/wi-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/wi-residency' />
        <Enum path='/wiResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='wi-part-year-knockout' condition='/flowKnockoutWiPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-part-year' />
        <DFAlert i18nKey='/info/knockout/wi-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-w2-knockout' condition='/flowKnockoutWiW2NotWisconsin' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-w2' />
        <DFAlert i18nKey='/info/knockout/wi-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-other-income-knockout' condition='/flowKnockoutWiOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-other-income' />
        <DFAlert i18nKey='/info/knockout/wi-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-dependents-knockout' condition='/flowKnockoutWiDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-dependents' />
        <DFAlert i18nKey='/info/knockout/wi-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-age-blind-knockout' condition='/flowKnockoutWiAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-age-blind' />
        <DFAlert i18nKey='/info/knockout/wi-age-blind' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-claimed-knockout' condition='/flowKnockoutWiClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-claimed' />
        <DFAlert i18nKey='/info/knockout/wi-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-filing-status-knockout' condition='/flowKnockoutWiFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-filing-status' />
        <DFAlert i18nKey='/info/knockout/wi-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-itemized-knockout' condition='/flowKnockoutWiItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-itemized' />
        <DFAlert i18nKey='/info/knockout/wi-itemized' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-schedule-1a-knockout' condition='/flowKnockoutWiSchedule1A' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-schedule-1a' />
        <DFAlert i18nKey='/info/knockout/wi-schedule-1a' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-additions' condition='/stateReturnIsWi'>
        <Heading i18nKey='/heading/your-taxes/amount/wi-additions' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/wi-additions' />
        <Boolean path='/wiHasAdditionsOrSubtractions' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='wi-additions-knockout' condition='/flowKnockoutWiAdditionsOrSubtractions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-additions' />
        <DFAlert i18nKey='/info/knockout/wi-additions' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-credits' condition='/stateReturnIsWi'>
        <Heading i18nKey='/heading/your-taxes/amount/wi-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/wi-credits' />
        <Boolean path='/wiHasUnmodeledCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='wi-credits-knockout' condition='/flowKnockoutWiCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-credits' />
        <DFAlert i18nKey='/info/knockout/wi-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-use-tax' condition='/stateReturnIsWi'>
        <Heading i18nKey='/heading/your-taxes/amount/wi-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/wi-use-tax' />
        <Boolean path='/wiHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='wi-use-tax-knockout' condition='/flowKnockoutWiUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-use-tax' />
        <DFAlert i18nKey='/info/knockout/wi-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-other-state' condition='/stateReturnIsWi'>
        <Heading i18nKey='/heading/your-taxes/amount/wi-other-state' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/wi-other-state' />
        <Boolean path='/wiHasTaxPaidOtherState' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='wi-other-state-knockout' condition='/flowKnockoutWiTaxPaidOtherState' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-other-state' />
        <DFAlert i18nKey='/info/knockout/wi-other-state' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-underpayment-knockout' condition='/flowKnockoutWiUnderpaymentInterest' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-underpayment' />
        <DFAlert i18nKey='/info/knockout/wi-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='wi-married-couple-knockout' condition='/flowKnockoutWiMarriedCoupleAdjustments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/wi-married-couple' />
        <DFAlert i18nKey='/info/knockout/wi-married-couple' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 11: full-year New Jersey resident, W-2 wages only. No local return. */}
    <SubSubcategory route='nj-1040'>
      <Screen route='nj-residency' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-residency' />
        <Enum path='/njResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-part-year-knockout' condition='/flowKnockoutNjPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-part-year' />
        <DFAlert i18nKey='/info/knockout/nj-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-civil-union' condition='/njShowCivilUnionQuestion'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-civil-union' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-civil-union' />
        <Boolean path='/njHasCivilUnion' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-filing-status-knockout' condition='/flowKnockoutNjFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-filing-status' />
        <DFAlert i18nKey='/info/knockout/nj-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-w2-knockout' condition='/flowKnockoutNjW2NotNewJersey' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-w2' />
        <DFAlert i18nKey='/info/knockout/nj-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-other-income-knockout' condition='/flowKnockoutNjOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-other-income' />
        <DFAlert i18nKey='/info/knockout/nj-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-dependents-knockout' condition='/flowKnockoutNjDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-dependents' />
        <DFAlert i18nKey='/info/knockout/nj-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-veteran' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-veteran' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-veteran' />
        <Boolean path='/njIsVeteranOrDisabled' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-age-knockout' condition='/flowKnockoutNjAgeBlindVeteranOrDisabled' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-age' />
        <DFAlert i18nKey='/info/knockout/nj-age' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-claimed-knockout' condition='/flowKnockoutNjClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-claimed' />
        <DFAlert i18nKey='/info/knockout/nj-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-deductions' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-deductions' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-deductions' />
        <Boolean path='/njHasDeductions' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-deductions-knockout' condition='/flowKnockoutNjDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-deductions' />
        <DFAlert i18nKey='/info/knockout/nj-deductions' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-property' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-property' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-property' />
        <Boolean path='/njHasPropertyTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-property-knockout' condition='/flowKnockoutNjPropertyTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-property' />
        <DFAlert i18nKey='/info/knockout/nj-property' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-coverage' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-coverage' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-coverage' />
        <Boolean path='/njLackedCoverage' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-coverage-knockout' condition='/flowKnockoutNjHealthCoverage' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-coverage' />
        <DFAlert i18nKey='/info/knockout/nj-coverage' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-eitc-knockout' condition='/flowKnockoutNjEarnedIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-eitc' />
        <DFAlert i18nKey='/info/knockout/nj-eitc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-excess-knockout' condition='/flowKnockoutNjExcessPayroll' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-excess' />
        <DFAlert i18nKey='/info/knockout/nj-excess' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-use-tax' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-use-tax' />
        <Boolean path='/njHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-use-tax-knockout' condition='/flowKnockoutNjUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-use-tax' />
        <DFAlert i18nKey='/info/knockout/nj-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-other-state' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-other-state' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-other-state' />
        <Boolean path='/njHasTaxPaidOtherState' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-other-state-knockout' condition='/flowKnockoutNjOtherStateOrLocal' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-other-state' />
        <DFAlert i18nKey='/info/knockout/nj-other-state' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-underpayment-knockout' condition='/flowKnockoutNjUnderpaymentInterest' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-underpayment' />
        <DFAlert i18nKey='/info/knockout/nj-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-credits' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-credits' />
        <Boolean path='/njHasUnmodeledCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='nj-credits-knockout' condition='/flowKnockoutNjCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/nj-credits' />
        <DFAlert i18nKey='/info/knockout/nj-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='nj-county' condition='/stateReturnIsNj'>
        <Heading i18nKey='/heading/your-taxes/amount/nj-county' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/nj-county' />
        <GenericString path='/njCountyCode' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 12: full-year New York resident, W-2 wages only. No local return. */}
    <SubSubcategory route='ny-it201'>
      <Screen route='ny-residency' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-residency' />
        <Enum path='/nyResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-part-year-knockout' condition='/flowKnockoutNyPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-part-year' />
        <DFAlert i18nKey='/info/knockout/ny-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-filing-status-knockout' condition='/flowKnockoutNyFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-filing-status' />
        <DFAlert i18nKey='/info/knockout/ny-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-nyc' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-nyc' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-nyc' />
        <Boolean path='/nyNycResident' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-nyc-knockout' condition='/flowKnockoutNyNycResident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-nyc' />
        <DFAlert i18nKey='/info/knockout/ny-nyc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-yonkers' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-yonkers' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-yonkers' />
        <Boolean path='/nyMaintainedYonkersQuarters' />
        <Boolean path='/nyWorkedInYonkers' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-yonkers-knockout' condition='/flowKnockoutNyYonkers' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-yonkers' />
        <DFAlert i18nKey='/info/knockout/ny-yonkers' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-w2-knockout' condition='/flowKnockoutNyW2NotNewYork' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-w2' />
        <DFAlert i18nKey='/info/knockout/ny-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-other-state' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-other-state' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-other-state' />
        <Boolean path='/nyHasTaxPaidOtherState' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-other-state-knockout' condition='/flowKnockoutNyOtherStateOrLocal' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-other-state' />
        <DFAlert i18nKey='/info/knockout/ny-other-state' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-box-14-knockout' condition='/flowKnockoutNyBox14' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-box-14' />
        <DFAlert i18nKey='/info/knockout/ny-box-14' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-other-income-knockout' condition='/flowKnockoutNyOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-other-income' />
        <DFAlert i18nKey='/info/knockout/ny-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-tips-knockout' condition='/flowKnockoutNyTips' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-tips' />
        <DFAlert i18nKey='/info/knockout/ny-tips' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-dependents-knockout' condition='/flowKnockoutNyDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-dependents' />
        <DFAlert i18nKey='/info/knockout/ny-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-claimed-knockout' condition='/flowKnockoutNyClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-claimed' />
        <DFAlert i18nKey='/info/knockout/ny-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-itemize' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-itemize' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-itemize' />
        <Boolean path='/nyItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-itemize-knockout' condition='/flowKnockoutNyItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-itemize' />
        <DFAlert i18nKey='/info/knockout/ny-itemize' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-modifications' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-modifications' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-modifications' />
        <Boolean path='/nyHasModifications' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-modifications-knockout' condition='/flowKnockoutNyModifications' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-modifications' />
        <DFAlert i18nKey='/info/knockout/ny-modifications' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-supplemental-knockout' condition='/flowKnockoutNySupplementalTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-supplemental' />
        <DFAlert i18nKey='/info/knockout/ny-supplemental' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-eitc-knockout' condition='/flowKnockoutNyEarnedIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-eitc' />
        <DFAlert i18nKey='/info/knockout/ny-eitc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-credits' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-credits' />
        <Boolean path='/nyHasCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-credits-knockout' condition='/flowKnockoutNyCreditsAndPayments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-credits' />
        <DFAlert i18nKey='/info/knockout/ny-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-use-tax' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-use-tax' />
        <Boolean path='/nyHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-use-tax-knockout' condition='/flowKnockoutNyUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-use-tax' />
        <DFAlert i18nKey='/info/knockout/ny-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-underpayment-knockout' condition='/flowKnockoutNyUnderpayment' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ny-underpayment' />
        <DFAlert i18nKey='/info/knockout/ny-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ny-foreign' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-foreign' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-foreign' />
        <Boolean path='/nyHasForeignAccount' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ny-place' condition='/stateReturnIsNy'>
        <Heading i18nKey='/heading/your-taxes/amount/ny-place' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ny-place' />
        <GenericString path='/nyCountyOfResidence' />
        <GenericString path='/nySchoolDistrictName' />
        <GenericString path='/nySchoolDistrictCode' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 13: full-year Maine resident, W-2 wages only. No local return. */}
    <SubSubcategory route='me-1040me'>
      <Screen route='me-residency' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-residency' />
        <Enum path='/meResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-part-year-knockout' condition='/flowKnockoutMePartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-part-year' />
        <DFAlert i18nKey='/info/knockout/me-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-adjustments' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-adjustments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-adjustments' />
        <Boolean path='/meHasSchedule1AOr1S' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-adjustments-knockout' condition='/flowKnockoutMeSchedule1AOr1S' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-adjustments' />
        <DFAlert i18nKey='/info/knockout/me-adjustments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-dependents-knockout' condition='/flowKnockoutMeDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-dependents' />
        <DFAlert i18nKey='/info/knockout/me-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-itemize' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-itemize' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-itemize' />
        <Boolean path='/meItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-itemize-knockout' condition='/flowKnockoutMeItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-itemize' />
        <DFAlert i18nKey='/info/knockout/me-itemize' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-credits' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-credits' />
        <Boolean path='/meHasCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-credits-knockout' condition='/flowKnockoutMeCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-credits' />
        <DFAlert i18nKey='/info/knockout/me-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-use-tax' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-use-tax' />
        <Boolean path='/meHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-use-tax-knockout' condition='/flowKnockoutMeUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-use-tax' />
        <DFAlert i18nKey='/info/knockout/me-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-payments' condition='/stateReturnIsMe'>
        <Heading i18nKey='/heading/your-taxes/amount/me-payments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/me-payments' />
        <Boolean path='/meHasOtherPayments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='me-payments-knockout' condition='/flowKnockoutMeOtherPayments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-payments' />
        <DFAlert i18nKey='/info/knockout/me-payments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-w2-knockout' condition='/flowKnockoutMeW2NotMaine' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-w2' />
        <DFAlert i18nKey='/info/knockout/me-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-other-income-knockout' condition='/flowKnockoutMeOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-other-income' />
        <DFAlert i18nKey='/info/knockout/me-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-phaseout-knockout' condition='/flowKnockoutMePhaseout' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-phaseout' />
        <DFAlert i18nKey='/info/knockout/me-phaseout' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='me-underpayment-knockout' condition='/flowKnockoutMeUnderpayment' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/me-underpayment' />
        <DFAlert i18nKey='/info/knockout/me-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 15: full-year Louisiana resident, W-2 wages only. No local return. */}
    <SubSubcategory route='la-it540'>
      <Screen route='la-residency' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-residency' />
        <Enum path='/laResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-part-year-knockout' condition='/flowKnockoutLaPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-part-year' />
        <DFAlert i18nKey='/info/knockout/la-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-mfs-knockout' condition='/flowKnockoutLaMfs' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-mfs' />
        <DFAlert i18nKey='/info/knockout/la-mfs' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-itemize-knockout' condition='/flowKnockoutLaItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-itemize' />
        <DFAlert i18nKey='/info/knockout/la-itemize' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-schedule-e' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-schedule-e' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-schedule-e' />
        <Boolean path='/laHasScheduleEExemption' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-schedule-e-knockout' condition='/flowKnockoutLaScheduleE' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-schedule-e' />
        <DFAlert i18nKey='/info/knockout/la-schedule-e' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-lines-14-15' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-lines-14-15' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-lines-14-15' />
        <Boolean path='/laHasLines14Or15' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-lines-14-15-knockout' condition='/flowKnockoutLaLines14And15' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-lines-14-15' />
        <DFAlert i18nKey='/info/knockout/la-lines-14-15' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-credits' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-credits' />
        <Boolean path='/laHasSchedulesCfji' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-credits-knockout' condition='/flowKnockoutLaSchedulesCfji' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-credits' />
        <DFAlert i18nKey='/info/knockout/la-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-use-tax' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-use-tax' />
        <Boolean path='/laHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-vehicle-fee' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-vehicle-fee' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-vehicle-fee' />
        <Boolean path='/laHasVehicleFee' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-use-tax-knockout' condition='/flowKnockoutLaUseTaxOrVehicleFee' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-use-tax' />
        <DFAlert i18nKey='/info/knockout/la-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-payments' condition='/stateReturnIsLa'>
        <Heading i18nKey='/heading/your-taxes/amount/la-payments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/la-payments' />
        <Boolean path='/laHasEstimatedOrExtension' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='la-payments-knockout' condition='/flowKnockoutLaEstimatedOrExtension' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-payments' />
        <DFAlert i18nKey='/info/knockout/la-payments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-w2-knockout' condition='/flowKnockoutLaW2NotLouisiana' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-w2' />
        <DFAlert i18nKey='/info/knockout/la-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-other-income-knockout' condition='/flowKnockoutLaOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-other-income' />
        <DFAlert i18nKey='/info/knockout/la-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='la-filing-requirement-knockout' condition='/flowKnockoutLaNotRequiredToFile' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/la-filing-requirement' />
        <DFAlert i18nKey='/info/knockout/la-filing-requirement' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 16: full-year California resident, W-2 wages only. No local return. */}
    <SubSubcategory route='ca-540'>
      <Screen route='ca-residency' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-residency' />
        <Enum path='/caResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-part-year-knockout' condition='/flowKnockoutCaPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-part-year' />
        <DFAlert i18nKey='/info/knockout/ca-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-filing-status' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-filing-status' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-filing-status' />
        <Boolean path='/caFilingStatusDiffersFromFederal' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-filing-status-knockout' condition='/flowKnockoutCaFilingStatus' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-filing-status' />
        <DFAlert i18nKey='/info/knockout/ca-filing-status' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-w2-knockout' condition='/flowKnockoutCaW2NotCalifornia' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-w2' />
        <DFAlert i18nKey='/info/knockout/ca-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-other-income-knockout' condition='/flowKnockoutCaOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-other-income' />
        <DFAlert i18nKey='/info/knockout/ca-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-adjustments' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-adjustments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-adjustments' />
        <Boolean path='/caHasScheduleCaAdjustments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-adjustments-knockout' condition='/flowKnockoutCaScheduleCaAdjustments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-adjustments' />
        <DFAlert i18nKey='/info/knockout/ca-adjustments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-dependents-knockout' condition='/flowKnockoutCaDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-dependents' />
        <DFAlert i18nKey='/info/knockout/ca-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-age-knockout' condition='/flowKnockoutCaAgeOrBlind' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-age' />
        <DFAlert i18nKey='/info/knockout/ca-age' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-claimed-knockout' condition='/flowKnockoutCaClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-claimed' />
        <DFAlert i18nKey='/info/knockout/ca-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-itemize' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-itemize' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-itemize' />
        <Boolean path='/caItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-itemize-knockout' condition='/flowKnockoutCaItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-itemize' />
        <DFAlert i18nKey='/info/knockout/ca-itemize' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-phaseout-knockout' condition='/flowKnockoutCaExemptionCreditPhaseout' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-phaseout' />
        <DFAlert i18nKey='/info/knockout/ca-phaseout' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-bhst-knockout' condition='/flowKnockoutCaBehavioralHealthServicesTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-bhst' />
        <DFAlert i18nKey='/info/knockout/ca-bhst' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-eitc-knockout' condition='/flowKnockoutCaEarnedIncomeCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-eitc' />
        <DFAlert i18nKey='/info/knockout/ca-eitc' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-renters' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-renters' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-renters' />
        <Boolean path='/caRentedPrincipalResidence' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-renters-knockout' condition='/flowKnockoutCaRentersCredit' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-renters' />
        <DFAlert i18nKey='/info/knockout/ca-renters' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-use-tax' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-use-tax' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-use-tax' />
        <Boolean path='/caHasUseTax' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-use-tax-knockout' condition='/flowKnockoutCaUseTax' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-use-tax' />
        <DFAlert i18nKey='/info/knockout/ca-use-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-health' condition='/stateReturnIsCa'>
        <Heading i18nKey='/heading/your-taxes/amount/ca-health' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/ca-health' />
        <Boolean path='/caFullYearHealthCoverage' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='ca-health-knockout' condition='/flowKnockoutCaHealthCoverage' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-health' />
        <DFAlert i18nKey='/info/knockout/ca-health' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='ca-underpayment-knockout' condition='/flowKnockoutCaUnderpayment' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/ca-underpayment' />
        <DFAlert i18nKey='/info/knockout/ca-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #93 slice 14: full-year Oregon resident, W-2 wages only. No local return. */}
    <SubSubcategory route='or-40'>
      <Screen route='or-residency' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-residency' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-residency' />
        <Enum path='/orResidencyStatus' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-part-year-knockout' condition='/flowKnockoutOrPartYearOrNonresident' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-part-year' />
        <DFAlert i18nKey='/info/knockout/or-part-year' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-adjustments' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-adjustments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-adjustments' />
        <Boolean path='/orHasAdditionsOrSubtractions' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-adjustments-knockout' condition='/flowKnockoutOrAdditionsOrSubtractions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-adjustments' />
        <DFAlert i18nKey='/info/knockout/or-adjustments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-dependents-knockout' condition='/flowKnockoutOrDependents' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-dependents' />
        <DFAlert i18nKey='/info/knockout/or-dependents' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-itemize' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-itemize' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-itemize' />
        <Boolean path='/orItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-itemize-knockout' condition='/flowKnockoutOrItemizedDeductions' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-itemize' />
        <DFAlert i18nKey='/info/knockout/or-itemize' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-credits' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-credits' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-credits' />
        <Boolean path='/orHasCredits' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-credits-knockout' condition='/flowKnockoutOrCredits' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-credits' />
        <DFAlert i18nKey='/info/knockout/or-credits' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-payments' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-payments' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-payments' />
        <Boolean path='/orHasOtherPayments' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-payments-knockout' condition='/flowKnockoutOrOtherPayments' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-payments' />
        <DFAlert i18nKey='/info/knockout/or-payments' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-disability' condition='/stateReturnIsOr'>
        <Heading i18nKey='/heading/your-taxes/amount/or-disability' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-disability' />
        <Boolean path='/orSeverelyDisabled' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-disability-knockout' condition='/flowKnockoutOrSevereDisability' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-disability' />
        <DFAlert i18nKey='/info/knockout/or-disability' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-mfs-spouse' condition='/orAskMfsSpouseItemizes'>
        <Heading i18nKey='/heading/your-taxes/amount/or-mfs-spouse' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/or-mfs-spouse' />
        <Boolean path='/orMfsSpouseItemizes' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='or-mfs-spouse-knockout' condition='/flowKnockoutOrMfsSpouseItemizes' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-mfs-spouse' />
        <DFAlert i18nKey='/info/knockout/or-mfs-spouse' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-claimed-knockout' condition='/flowKnockoutOrClaimedAsDependent' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-claimed' />
        <DFAlert i18nKey='/info/knockout/or-claimed' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-w2-knockout' condition='/flowKnockoutOrW2NotOregon' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-w2' />
        <DFAlert i18nKey='/info/knockout/or-w2' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-other-income-knockout' condition='/flowKnockoutOrOtherFederalIncome' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-other-income' />
        <DFAlert i18nKey='/info/knockout/or-other-income' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-federal-tax-knockout' condition='/flowKnockoutOrFederalTaxWorksheet' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-federal-tax' />
        <DFAlert i18nKey='/info/knockout/or-federal-tax' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-phaseout-knockout' condition='/flowKnockoutOrPhaseout' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-phaseout' />
        <DFAlert i18nKey='/info/knockout/or-phaseout' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='or-underpayment-knockout' condition='/flowKnockoutOrUnderpayment' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/or-underpayment' />
        <DFAlert i18nKey='/info/knockout/or-underpayment' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>
    {/* #77 Form 6251 cases this tool doesn't compute */}
    <Screen route='amt-mfs-add-back-knockout' condition='/flowKnockoutAmtMfsAddBack' isKnockout={true}>
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/amt-mfs-add-back' />
      <DFAlert i18nKey='/info/knockout/amt-mfs-add-back' headingLevel='h3' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>
    {/* #86 Form 8615 (tax for certain children who have unearned income) isn't computed */}
    <Screen route='form-8615-knockout' condition='/flowKnockoutForm8615' isKnockout={true}>
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/form-8615' />
      <DFAlert i18nKey='/info/knockout/form-8615' headingLevel='h3' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>
    {/* 2026 draft Schedule 3-A line 7, then line 8 (8 U.S.C. 1641(b)), when line 6 is more than zero. */}
    <SubSubcategory route='schedule-3a'>
      <Screen route='schedule-3a-line-7' condition='/schedule3ALine6IsPositive'>
        <Heading i18nKey='/heading/your-taxes/amount/schedule-3a-line-7' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/schedule-3a-line-7' />
        <Boolean path='/schedule3AWantsFederalPublicBenefit' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-3a-line-8' condition='/schedule3ALine8Applies'>
        <Heading i18nKey='/heading/your-taxes/amount/schedule-3a-line-8' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/schedule-3a-line-8' />
        <Boolean path='/schedule3AIsCitizenNationalOrQualifiedAlien' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>
    {/* #92 Form 2210: lines 1-7 are computed; when a penalty is possible, ask the Part II questions. Any box knocks
        out; with none, the IRS figures any penalty and sends a bill, and Form 1040 line 38 stays blank. */}
    <SubSubcategory route='estimated-tax-penalty'>
      <Screen route='est-tax-penalty-waiver' condition='/form2210AskPartII'>
        <Heading i18nKey='/heading/your-taxes/amount/est-tax-penalty-waiver' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/est-tax-penalty-waiver' />
        <Boolean path='/form2210WaiverRequested' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='est-tax-penalty-annualized' condition='/form2210AskPartII'>
        <Heading i18nKey='/heading/your-taxes/amount/est-tax-penalty-annualized' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/est-tax-penalty-annualized' />
        <Boolean path='/form2210AnnualizedIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='est-tax-penalty-withholding-dates' condition='/form2210AskPartII'>
        <Heading i18nKey='/heading/your-taxes/amount/est-tax-penalty-withholding-dates' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/est-tax-penalty-withholding-dates' />
        <Boolean path='/form2210WithholdingOnActualDates' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='est-tax-penalty-joint-prior-year' condition='/form2210AskPartII'>
        <Heading
          i18nKey='/heading/your-taxes/amount/est-tax-penalty-joint-prior-year'
          condition={{ operator: `isFalse`, condition: `/isFilingStatusMFJ` }}
        />
        <Heading
          i18nKey='/heading/your-taxes/amount/est-tax-penalty-joint-prior-year-mfj'
          condition='/isFilingStatusMFJ'
        />
        <Boolean path='/form2210FiledJointReturnPriorYear' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='est-tax-penalty-knockout' condition='/flowKnockoutForm2210' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/form-2210' />
        <DFAlert i18nKey='/info/knockout/form-2210' headingLevel='h3' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
      <Screen route='est-tax-penalty-irs-will-bill' condition='/form2210ShowIrsWillBillNote'>
        <Heading i18nKey='/heading/your-taxes/amount/est-tax-penalty-irs-will-bill' />
        <InfoDisplay i18nKey='/info/your-taxes/amount/est-tax-penalty-irs-will-bill' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>
    <Screen route='tax-amount-intro'>
      <ContextHeading displayOnlyOn='edit' i18nKey='/heading/your-taxes/amount/tax-amount' />
      <Heading i18nKey='/heading/your-taxes/amount/tax-amount-intro' />
      <TaxReturnAlert
        type='warning'
        i18nKey='/info/your-taxes/amount/tax-amount-has-changed'
        conditions={[{ operator: `isTrueAndComplete`, condition: `/flowHasAmountChanged` }]}
        checklistSubcategoryWarningLabel='/info/your-taxes/amount/tax-amount-has-changed'
      />
      <InfoDisplay i18nKey='/info/your-taxes/amount/tax-amount-intro' />
      <SaveAndOrContinueButton />
    </Screen>
    <Screen route='tax-amount-number'>
      <Heading
        i18nKey='/heading/your-taxes/amount/tax-amount-number-owed'
        condition={{ operator: `isFalse`, condition: `/dueRefund` }}
      />
      <Heading i18nKey='/heading/your-taxes/amount/tax-amount-number-refund' condition='/dueRefund' />
      <BigContent
        i18nKey='/info/your-taxes/amount/tax-amount-number-owed'
        condition={{ operator: `isFalse`, condition: `/dueRefund` }}
      />
      <BigContent i18nKey='/info/your-taxes/amount/tax-amount-number-refund' condition='/dueRefund' />
      <DFModal i18nKey='/info/your-taxes/amount/irs-may-adjust' />
      <DFModal i18nKey='/info/your-taxes/amount/tax-amount-means-to-owe' condition='/owesBalance' />
      <DFModal i18nKey='/info/your-taxes/amount/tax-amount-means-to-refund' condition='/dueRefund' />
      <DFModal i18nKey='/info/your-taxes/amount/tax-amount-means-to-zero' condition='/zeroBalance' />
      <DFModal
        i18nKey='/info/your-taxes/amount/tax-amount-withholdings-effect'
        condition={{ operator: `isFalse`, condition: `/zeroBalance` }}
      />
      <SaveAndOrContinueButton />
    </Screen>
    <Screen route='tax-amount-explanation' actAsDataView={true}>
      <Heading i18nKey='/heading/your-taxes/amount/tax-amount-explanation' />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-total-income'
        items={[
          {
            itemKey: `totalIncome`,
          },
        ]}
      />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-adjustments'
        items={[
          {
            itemKey: `adjustmentsSubheader`,
            conditions: [`/hasAdjustmentsToIncome`],
          },
          {
            itemKey: `hsaDeductions`,
            conditions: [`/hasHsaDeduction`],
            indent: true,
          },
          {
            itemKey: `educatorAdjustments`,
            conditions: [`/isReceivingEducatorExpensesAdjustment`],
            indent: true,
          },
          {
            itemKey: `studentLoanDeduction`,
            conditions: [`/isReceivingStudentLoanInterestAdjustment`],
            indent: true,
          },
          {
            itemKey: `agi`,
            showTopBorder: true,
          },
          {
            itemKey: `standardDeduction`,
          },
          {
            itemKey: `taxableIncome`,
            showTopBorder: true,
          },
        ]}
      />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-tax-amount'
        items={[
          {
            itemKey: `initialTaxAmount`,
            showTopBorder: true,
          },
        ]}
      />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-with-additional-taxes'
        items={[
          {
            itemKey: `excessAdvancePTC`,
          },
          {
            itemKey: `addtionalTaxes`,
            showTopBorder: true,
          },
        ]}
        condition={`/owesPtc`}
      />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-credits'
        batches={[`ptc-1`]}
        items={[
          {
            itemKey: `nonrefundableCredits`,
            conditions: [`/isReceivingNonrefundableCredits`],
          },
          {
            itemKey: `cdcc`,
            conditions: [`/isReceivingCdccCredit`],
            indent: true,
          },
          {
            itemKey: `edc`,
            indent: true,
            conditions: [`/isReceivingEdc`],
          },
          {
            itemKey: `odc`,
            conditions: [`/isReceivingOdc`],
            indent: true,
          },
          {
            itemKey: `ctc`,
            conditions: [`/isReceivingCtc`],
            indent: true,
          },
          {
            itemKey: `savers`,
            conditions: [`/isReceivingSaversCredit`],
            indent: true,
          },
          {
            itemKey: `refundableCredits`,
            conditions: [`/isReceivingRefundableCredits`],
          },
          {
            itemKey: `ptcPositive`,
            conditions: [`/isReceivingPtc`],
            indent: true,
          },
          {
            itemKey: `actc`,
            conditions: [`/isReceivingActc`],
            indent: true,
          },
          {
            itemKey: `eitc`,
            conditions: [`/isReceivingEitc`],
            indent: true,
          },
          {
            itemKey: `taxAmount`,
            showTopBorder: true,
          },
        ]}
      />
      <SummaryTable
        i18nKey='/info/your-taxes/amount/tax-amount-explanation-final'
        items={[
          {
            itemKey: `withholdings`,
          },
          {
            itemKey: `estimated`,
          },
          {
            itemKey: `taxAmount`,
            showTopBorder: true,
          },
        ]}
      />
      <InfoDisplay i18nKey='/info/your-taxes/amount/tax-amount-explanation-refund' condition='/dueRefund' />
      <InfoDisplay i18nKey='/info/your-taxes/amount/tax-amount-explanation-owe' condition='/owesBalance' />
      <InfoDisplay i18nKey='/info/your-taxes/amount/tax-amount-explanation-zero' condition='/zeroBalance' />
      <SetFactAction path='/flowHasSeenAmount' source='/flowTrue' />
      <SetFactAction path='/flowHasAmountChanged' source='/flowFalse' />
      <SaveAndOrContinueButton />
    </Screen>
  </Subcategory>
);
