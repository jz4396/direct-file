/* eslint-disable max-len */
import { CollectionLoop, Screen, Subcategory, SubSubcategory } from '../../flowDeclarations.js';
import {
  Address,
  Boolean,
  CollectionItemManager,
  CollectionItemReference,
  ContextHeading,
  Dollar,
  DFAlert,
  Ein,
  Enum,
  GenericString,
  Heading,
  InfoDisplay,
  KnockoutButton,
  LimitingString,
  MultiEnum,
  DatePicker,
  SaveAndOrContinueButton,
  SquareFeet,
  Miles,
  IconDisplay,
} from '../../ContentDeclarations.js';

/**
 * Schedule C interview: Part I income, supported Part II lines, and up to three Part V lines.
 * Computations and cites live in scheduleC.xml.
 */
export const ScheduleCIncomeSubcategory = (
  <Subcategory
    route='schedule-c'
    completeIf='/scheduleCSectionIsComplete'
    collectionContext='/scheduleCBusinesses'
    dataItems={[
      {
        itemKey: `scheduleCHasBusiness`,
        conditions: [`/hasScheduleCBusinesses`],
      },
      {
        itemKey: `scheduleCNone`,
        conditions: [{ operator: `isFalse`, condition: `/hasScheduleCBusinesses` }],
      },
    ]}
  >
    <SubSubcategory route='schedule-c-eligibility'>
      <Screen route='schedule-c-intro'>
        <ContextHeading displayOnlyOn='edit' i18nKey='/heading/income/schedule-c' />
        <Heading i18nKey='/heading/income/schedule-c/intro' />
        <InfoDisplay i18nKey='/info/income/schedule-c/intro' />
        <Boolean path='/hadSelfEmploymentIncome' />
        <SaveAndOrContinueButton />
      </Screen>

      <Screen route='schedule-c-qbi-carryforward' condition='/hadSelfEmploymentIncome'>
        <Heading i18nKey='/heading/income/schedule-c/qbi-carryforward' />
        <InfoDisplay i18nKey='/info/income/schedule-c/qbi-carryforward' />
        <Boolean path='/qbiHasPriorYearLossCarryforward' />
        <SaveAndOrContinueButton />
      </Screen>

      <Screen route='schedule-c-qbi-cooperative' condition='/hadSelfEmploymentIncome'>
        <Heading i18nKey='/heading/income/schedule-c/qbi-cooperative' />
        <InfoDisplay i18nKey='/info/income/schedule-c/qbi-cooperative' />
        <Boolean path='/qbiIsCooperativePatron' />
        <SaveAndOrContinueButton />
      </Screen>

      <Screen
        route='schedule-c-k1-box14-knockout'
        condition='/flowKnockoutScheduleCQbiAndK1Box14CodeA'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/schedule-c-k1-box14' />
        <DFAlert i18nKey='/info/knockout/schedule-c-k1-box14' headingLevel='h2' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>

      <Screen route='schedule-c-qbi-knockout' condition='/flowKnockoutScheduleCQbi' isKnockout={true}>
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/schedule-c-qbi' />
        <DFAlert i18nKey='/info/knockout/schedule-c-qbi' headingLevel='h2' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>

      <Screen route='schedule-c-farm' condition='/scheduleSEOutOfScopeQuestionsApply'>
        <Heading i18nKey='/heading/income/schedule-c/farm' />
        <InfoDisplay i18nKey='/info/income/schedule-c/farm' />
        <Boolean path='/hadFarmSelfEmploymentIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-church-employee' condition='/primaryFilerChurchEmployeeQuestionsApply'>
        <Heading i18nKey='/heading/income/schedule-c/church-employee' />
        <InfoDisplay i18nKey='/info/income/schedule-c/church-employee' />
        <Boolean path='/hadChurchEmployeeIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-church-employee-amount' condition='/hadChurchEmployeeIncome'>
        <Heading i18nKey='/heading/income/schedule-c/church-employee-amount' />
        <InfoDisplay i18nKey='/info/income/schedule-c/church-employee-amount' />
        <Dollar path='/churchEmployeeIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-spouse-church-employee' condition='/askSecondaryFilerChurchEmployeeIncome'>
        <Heading i18nKey='/heading/income/schedule-c/spouse-church-employee' />
        <InfoDisplay i18nKey='/info/income/schedule-c/spouse-church-employee' />
        <Boolean path='/hadSecondaryFilerChurchEmployeeIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-spouse-church-employee-amount' condition='/hadSecondaryFilerChurchEmployeeIncome'>
        <Heading i18nKey='/heading/income/schedule-c/spouse-church-employee-amount' />
        <InfoDisplay i18nKey='/info/income/schedule-c/spouse-church-employee-amount' />
        <Dollar path='/secondaryFilerChurchEmployeeIncome' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-optional-method' condition='/scheduleSEOutOfScopeQuestionsApply'>
        <Heading i18nKey='/heading/income/schedule-c/optional-method' />
        <InfoDisplay i18nKey='/info/income/schedule-c/optional-method' />
        <Boolean path='/usesSeOptionalMethod' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-nonfarm-prior-years' condition='/usesSeOptionalMethod'>
        <Heading i18nKey='/heading/income/schedule-c/nonfarm-prior-years' />
        <InfoDisplay i18nKey='/info/income/schedule-c/nonfarm-prior-years' />
        <Boolean path='/hadAtLeast400NetEarningsInTwoOfPriorThreeYears' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-nonfarm-prior-uses' condition='/usesSeOptionalMethod'>
        <Heading i18nKey='/heading/income/schedule-c/nonfarm-prior-uses' />
        <InfoDisplay i18nKey='/info/income/schedule-c/nonfarm-prior-uses' />
        <Boolean path='/nonfarmOptionalMethodUsedFewerThanFivePriorYears' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-minister' condition='/scheduleSEOutOfScopeQuestionsApply'>
        <Heading i18nKey='/heading/income/schedule-c/minister' />
        <InfoDisplay i18nKey='/info/income/schedule-c/minister' />
        <Boolean path='/hasMinisterOrSeExemption' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-form-8919' condition='/scheduleSEOutOfScopeQuestionsApply'>
        <Heading i18nKey='/heading/income/schedule-c/form-8919' />
        <InfoDisplay i18nKey='/info/income/schedule-c/form-8919' />
        <Boolean path='/hadForm8919Wages' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen
        route='schedule-c-se-out-of-scope-knockout'
        condition='/flowKnockoutScheduleSEOutOfScope'
        isKnockout={true}
      >
        <IconDisplay name='ErrorOutline' size={9} isCentered />
        <Heading i18nKey='/heading/knockout/schedule-se-out-of-scope' />
        <DFAlert i18nKey='/info/knockout/schedule-se-out-of-scope' headingLevel='h2' type='warning' />
        <KnockoutButton i18nKey='button.knockout' />
      </Screen>
    </SubSubcategory>

    <Screen route='schedule-c-loop-intro' condition='/hadSelfEmploymentIncome'>
      <Heading i18nKey='/heading/income/schedule-c/loop-intro' />
      <InfoDisplay i18nKey='/info/income/schedule-c/loop-intro' />
      <CollectionItemManager
        path='/scheduleCBusinesses'
        loopName='/scheduleCBusinesses'
        donePath='/scheduleCBusinessesIsDone'
      />
    </Screen>

    <CollectionLoop
      loopName='/scheduleCBusinesses'
      collection='/scheduleCBusinesses'
      iconName='AttachMoney'
      collectionItemCompletedCondition='/scheduleCBusinesses/*/isComplete'
      donePath='/scheduleCBusinessesIsDone'
    >
      <SubSubcategory route='schedule-c-business'>
        <Screen route='schedule-c-business-basics'>
          <Heading i18nKey='/heading/income/schedule-c/business-basics' />
          <CollectionItemReference path='/scheduleCBusinesses/*/filer' displayOnlyOn='edit' />
          <GenericString path='/scheduleCBusinesses/*/filer/fullName' displayOnlyOn='data-view' />
          <LimitingString path='/scheduleCBusinesses/*/businessName' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-activity'>
          <Heading i18nKey='/heading/income/schedule-c/activity' />
          <InfoDisplay i18nKey='/info/income/schedule-c/activity' />
          <LimitingString path='/scheduleCBusinesses/*/principalBusinessActivity' />
          <LimitingString path='/scheduleCBusinesses/*/principalProductOrService' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-code'>
          <Heading i18nKey='/heading/income/schedule-c/code' />
          <InfoDisplay i18nKey='/info/income/schedule-c/code' />
          <LimitingString path='/scheduleCBusinesses/*/principalBusinessCode' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-ein'>
          <Heading i18nKey='/heading/income/schedule-c/ein' />
          <InfoDisplay i18nKey='/info/income/schedule-c/ein' />
          <Boolean path='/scheduleCBusinesses/*/hasEmployerIdNumber' />
          <Ein path='/scheduleCBusinesses/*/employerIdNumber' condition='/scheduleCBusinesses/*/hasEmployerIdNumber' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-address'>
          <Heading i18nKey='/heading/income/schedule-c/address' />
          <InfoDisplay i18nKey='/info/income/schedule-c/address' />
          <Boolean path='/scheduleCBusinesses/*/businessConductedAtHome' />
          <Address
            path='/scheduleCBusinesses/*/businessAddress'
            condition='/scheduleCBusinesses/*/businessAddressIsSeparate'
            hintKey='/info/why-cant-i-change-country'
          />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-accounting-method'>
          <Heading i18nKey='/heading/income/schedule-c/accounting-method' />
          <InfoDisplay i18nKey='/info/income/schedule-c/accounting-method' />
          <Enum path='/scheduleCBusinesses/*/accountingMethod' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-accounting-method-knockout'
          condition='/scheduleCBusinesses/*/accountingMethodIsOther'
          isKnockout={true}
        >
          <IconDisplay name='ErrorOutline' size={9} isCentered />
          <Heading i18nKey='/heading/knockout/schedule-c-accounting-method' />
          <DFAlert i18nKey='/info/knockout/schedule-c-accounting-method' headingLevel='h2' type='warning' />
          <KnockoutButton i18nKey='button.knockout' />
        </Screen>
        <Screen route='schedule-c-started-or-acquired'>
          <Heading i18nKey='/heading/income/schedule-c/started-or-acquired' />
          <InfoDisplay i18nKey='/info/income/schedule-c/started-or-acquired' />
          <Boolean path='/scheduleCBusinesses/*/startedOrAcquiredThisYear' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-form-1099'>
          <Heading i18nKey='/heading/income/schedule-c/form-1099' />
          <InfoDisplay i18nKey='/info/income/schedule-c/form-1099' />
          <Boolean path='/scheduleCBusinesses/*/madePaymentsRequiringForm1099' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-file-1099' condition='/scheduleCBusinesses/*/madePaymentsRequiringForm1099'>
          <Heading i18nKey='/heading/income/schedule-c/file-1099' />
          <InfoDisplay i18nKey='/info/income/schedule-c/file-1099' />
          <Boolean path='/scheduleCBusinesses/*/willFileRequiredForms1099' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-i'>
          <Heading i18nKey='/heading/income/schedule-c/part-i' />
          <InfoDisplay i18nKey='/info/income/schedule-c/part-i' />
          <Dollar path='/scheduleCBusinesses/*/writableGrossReceipts' />
          <Dollar path='/scheduleCBusinesses/*/writableReturnsAndAllowances' />
          <Dollar path='/scheduleCBusinesses/*/writableOtherIncome' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-other-income-form' condition='/scheduleCBusinesses/*/otherIncomeAboveZero'>
          <Heading i18nKey='/heading/income/schedule-c/other-income-form' />
          <InfoDisplay i18nKey='/info/income/schedule-c/other-income-form' />
          <Boolean path='/scheduleCBusinesses/*/otherIncomeNeedsAnotherForm' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-inventory'>
          <Heading i18nKey='/heading/income/schedule-c/inventory' />
          <InfoDisplay i18nKey='/info/income/schedule-c/inventory' />
          <Boolean path='/scheduleCBusinesses/*/hasInventoryOrCogs' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-inventory-method' condition='/scheduleCBusinesses/*/hasInventoryOrCogs'>
          <Heading i18nKey='/heading/income/schedule-c/inventory-method' />
          <InfoDisplay i18nKey='/info/income/schedule-c/inventory-method' />
          <Enum path='/scheduleCBusinesses/*/inventoryAccountingMethod' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-inventory-change' condition='/scheduleCBusinesses/*/inventoryMethodIsSimple'>
          <Heading i18nKey='/heading/income/schedule-c/inventory-change' />
          <InfoDisplay i18nKey='/info/income/schedule-c/inventory-change' />
          <Boolean path='/scheduleCBusinesses/*/inventoryValuationChanged' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-small-business' condition='/scheduleCBusinesses/*/asksSmallBusinessTaxpayerQuestions'>
          <Heading i18nKey='/heading/income/schedule-c/small-business' />
          <InfoDisplay i18nKey='/info/income/schedule-c/small-business' />
          <Dollar path='/scheduleCBusinesses/*/writablePriorThreeYearAverageGrossReceipts' />
          <Boolean path='/scheduleCBusinesses/*/isTaxShelter' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-line-35' condition='/scheduleCBusinesses/*/asksLine35Screener'>
          <Heading i18nKey='/heading/income/schedule-c/line-35' />
          <InfoDisplay i18nKey='/info/income/schedule-c/line-35' />
          <Boolean path='/scheduleCBusinesses/*/openingInventoryDiffersFromPriorClosing' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-inventory-amounts' condition='/scheduleCBusinesses/*/simplePartIIIApplies'>
          <Heading i18nKey='/heading/income/schedule-c/inventory-amounts' />
          <InfoDisplay i18nKey='/info/income/schedule-c/inventory-amounts' />
          <Dollar path='/scheduleCBusinesses/*/writableInventoryAtBeginning' />
          <Dollar path='/scheduleCBusinesses/*/writablePurchases' />
          <Dollar path='/scheduleCBusinesses/*/writablePersonalUseWithdrawals' />
          <Dollar path='/scheduleCBusinesses/*/writableInventoryLabor' />
          <Dollar path='/scheduleCBusinesses/*/writableInventoryMaterials' />
          <Dollar path='/scheduleCBusinesses/*/writableInventoryOtherCosts' />
          <Dollar path='/scheduleCBusinesses/*/writableInventoryAtEnd' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle' />
          <Boolean path='/scheduleCBusinesses/*/hasCarTruckOrVehicleLoan' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-loan' condition='/scheduleCBusinesses/*/hasCarTruckOrVehicleLoan'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-loan' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-loan' />
          <Boolean path='/scheduleCBusinesses/*/hasVehicleLoanInterest' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-standard-mileage' condition='/scheduleCBusinesses/*/asksStandardMileageMethod'>
          <Heading i18nKey='/heading/income/schedule-c/standard-mileage' />
          <InfoDisplay i18nKey='/info/income/schedule-c/standard-mileage' />
          <Boolean path='/scheduleCBusinesses/*/usesStandardMileageRate' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-count' condition='/scheduleCBusinesses/*/asksVehicleCount'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-count' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-count' />
          <Boolean path='/scheduleCBusinesses/*/hasMoreThanOneVehicle' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-five-or-more' condition='/scheduleCBusinesses/*/asksFiveOrMoreVehicles'>
          <Heading i18nKey='/heading/income/schedule-c/five-or-more' />
          <InfoDisplay i18nKey='/info/income/schedule-c/five-or-more' />
          <Boolean path='/scheduleCBusinesses/*/usesFiveOrMoreVehiclesSimultaneously' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-prior-depreciation' condition='/scheduleCBusinesses/*/asksPriorDepreciationMethod'>
          <Heading i18nKey='/heading/income/schedule-c/prior-depreciation' />
          <InfoDisplay i18nKey='/info/income/schedule-c/prior-depreciation' />
          <Boolean path='/scheduleCBusinesses/*/vehiclePriorActualMacrs179OrBonus' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-form-4562' condition='/scheduleCBusinesses/*/asksForm4562ForVehicle'>
          <Heading i18nKey='/heading/income/schedule-c/form-4562' />
          <InfoDisplay i18nKey='/info/income/schedule-c/form-4562' />
          <Boolean path='/scheduleCBusinesses/*/vehicleRequiresForm4562' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-miles' condition='/scheduleCBusinesses/*/asksStandardMileageAmounts'>
          <Heading i18nKey='/heading/income/schedule-c/miles' />
          <InfoDisplay i18nKey='/info/income/schedule-c/miles' />
          <Miles path='/scheduleCBusinesses/*/writableBusinessMilesJanJun' />
          <Miles path='/scheduleCBusinesses/*/writableBusinessMilesJulDec' />
          <Dollar path='/scheduleCBusinesses/*/writableBusinessParkingAndTolls' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-placed-in-service' condition='/scheduleCBusinesses/*/asksStandardMileageAmounts'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-placed-in-service' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-placed-in-service' />
          <DatePicker path='/scheduleCBusinesses/*/vehiclePlacedInService' />
          <Miles path='/scheduleCBusinesses/*/writableCommutingMiles' />
          <Miles path='/scheduleCBusinesses/*/writableOtherMiles' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-use' condition='/scheduleCBusinesses/*/asksStandardMileageAmounts'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-off-duty' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-off-duty' />
          <Boolean path='/scheduleCBusinesses/*/vehicleAvailableForPersonalUseOffDuty' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-another-vehicle' condition='/scheduleCBusinesses/*/asksStandardMileageAmounts'>
          <Heading i18nKey='/heading/income/schedule-c/another-vehicle' />
          <InfoDisplay i18nKey='/info/income/schedule-c/another-vehicle' />
          <Boolean path='/scheduleCBusinesses/*/hasAnotherVehicleForPersonalUse' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-evidence' condition='/scheduleCBusinesses/*/asksStandardMileageAmounts'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-evidence' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-evidence' />
          <Boolean path='/scheduleCBusinesses/*/vehicleHasEvidence' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-evidence-written' condition='/scheduleCBusinesses/*/asksWrittenEvidence'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-evidence-written' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-evidence-written' />
          <Boolean path='/scheduleCBusinesses/*/vehicleEvidenceIsWritten' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-depreciation'>
          <Heading i18nKey='/heading/income/schedule-c/depreciation' />
          <InfoDisplay i18nKey='/info/income/schedule-c/depreciation' />
          <Boolean path='/scheduleCBusinesses/*/hasDepreciationOrSection179' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-depletion'>
          <Heading i18nKey='/heading/income/schedule-c/depletion' />
          <InfoDisplay i18nKey='/info/income/schedule-c/depletion' />
          <Boolean path='/scheduleCBusinesses/*/hasDepletion' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-vehicle-lease'>
          <Heading i18nKey='/heading/income/schedule-c/vehicle-lease' />
          <InfoDisplay i18nKey='/info/income/schedule-c/vehicle-lease' />
          <Boolean path='/scheduleCBusinesses/*/hasVehicleRentOrLease' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-equipment-rent'>
          <Heading i18nKey='/heading/income/schedule-c/equipment-rent' />
          <InfoDisplay i18nKey='/info/income/schedule-c/equipment-rent' />
          <Boolean path='/scheduleCBusinesses/*/hasMachineryOrEquipmentRent' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-equipment-rent-amount' condition='/scheduleCBusinesses/*/hasMachineryOrEquipmentRent'>
          <Heading i18nKey='/heading/income/schedule-c/equipment-rent-amount' />
          <InfoDisplay i18nKey='/info/income/schedule-c/equipment-rent-amount' />
          <Dollar path='/scheduleCBusinesses/*/writableMachineryEquipmentRent' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-home-office'>
          <Heading i18nKey='/heading/income/schedule-c/home-office' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office' />
          <Boolean path='/scheduleCBusinesses/*/hasHomeOffice' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-home-office-method' condition='/scheduleCBusinesses/*/hasHomeOffice'>
          <Heading i18nKey='/heading/income/schedule-c/home-office-method' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-method' />
          <Boolean path='/scheduleCBusinesses/*/homeOfficeUsesSimplifiedMethod' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-same-area'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeYear'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-same-area' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-same-area' />
          <Boolean path='/scheduleCBusinesses/*/simplifiedMethodSameAreaAllYear' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-gross-income'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeGrossIncome'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-gross-income' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-gross-income' />
          <Boolean path='/scheduleCBusinesses/*/simplifiedMethodGrossIncomeIsLine29' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-shared-space'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeSharedSpace'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-shared-space' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-shared-space' />
          <Boolean path='/scheduleCBusinesses/*/simplifiedMethodSpaceNotShared' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-rental'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeRentalUse'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-rental' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-rental' />
          <Boolean path='/scheduleCBusinesses/*/simplifiedMethodNotRentalUse' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-carryover'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeCarryover'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-carryover' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-carryover' />
          <Boolean path='/scheduleCBusinesses/*/simplifiedMethodNoPrior8829Carryover' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen
          route='schedule-c-home-office-square-feet'
          condition='/scheduleCBusinesses/*/asksSimplifiedHomeOfficeSquareFeet'
        >
          <Heading i18nKey='/heading/income/schedule-c/home-office-square-feet' />
          <InfoDisplay i18nKey='/info/income/schedule-c/home-office-square-feet' />
          <SquareFeet path='/scheduleCBusinesses/*/writableHomeTotalSquareFeet' />
          <SquareFeet path='/scheduleCBusinesses/*/writableBusinessUseSquareFeet' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-energy'>
          <Heading i18nKey='/heading/income/schedule-c/energy' />
          <InfoDisplay i18nKey='/info/income/schedule-c/energy' />
          <Boolean path='/scheduleCBusinesses/*/hasEnergyEfficientBuildingsDeduction' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-has-expenses'>
          <Heading i18nKey='/heading/income/schedule-c/has-expenses' />
          <InfoDisplay i18nKey='/info/income/schedule-c/has-expenses' />
          <Boolean path='/scheduleCBusinesses/*/hasDeductibleExpenses' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-which-expenses' condition='/scheduleCBusinesses/*/hasDeductibleExpenses'>
          <Heading i18nKey='/heading/income/schedule-c/which-expenses' />
          <InfoDisplay i18nKey='/info/income/schedule-c/which-expenses' />
          <MultiEnum path='/scheduleCBusinesses/*/expenseLinesChosen' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-expense-amounts' condition='/scheduleCBusinesses/*/hasSelectedExpenseLines'>
          <Heading i18nKey='/heading/income/schedule-c/expense-amounts' />
          <InfoDisplay i18nKey='/info/income/schedule-c/expense-amounts' />
          <Dollar
            path='/scheduleCBusinesses/*/writableAdvertising'
            condition='/scheduleCBusinesses/*/choseAdvertising'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableCommissionsAndFees'
            condition='/scheduleCBusinesses/*/choseCommissionsAndFees'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableContractLabor'
            condition='/scheduleCBusinesses/*/choseContractLabor'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableEmployeeBenefitPrograms'
            condition='/scheduleCBusinesses/*/choseEmployeeBenefitPrograms'
          />
          <Dollar path='/scheduleCBusinesses/*/writableInsurance' condition='/scheduleCBusinesses/*/choseInsurance' />
          <Dollar
            path='/scheduleCBusinesses/*/writableMortgageInterest'
            condition='/scheduleCBusinesses/*/choseMortgageInterest'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableOtherInterest'
            condition='/scheduleCBusinesses/*/choseOtherInterest'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableLegalAndProfessional'
            condition='/scheduleCBusinesses/*/choseLegalAndProfessional'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableOfficeExpense'
            condition='/scheduleCBusinesses/*/choseOfficeExpense'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writablePensionAndProfitSharing'
            condition='/scheduleCBusinesses/*/chosePensionAndProfitSharing'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableRentOtherBusinessProperty'
            condition='/scheduleCBusinesses/*/choseRentOtherBusinessProperty'
          />
          <Dollar
            path='/scheduleCBusinesses/*/writableRepairsAndMaintenance'
            condition='/scheduleCBusinesses/*/choseRepairsAndMaintenance'
          />
          <Dollar path='/scheduleCBusinesses/*/writableSupplies' condition='/scheduleCBusinesses/*/choseSupplies' />
          <Dollar
            path='/scheduleCBusinesses/*/writableTaxesAndLicenses'
            condition='/scheduleCBusinesses/*/choseTaxesAndLicenses'
          />
          <Dollar path='/scheduleCBusinesses/*/writableTravel' condition='/scheduleCBusinesses/*/choseTravel' />
          <Dollar path='/scheduleCBusinesses/*/writableMeals' condition='/scheduleCBusinesses/*/choseMeals' />
          <Dollar path='/scheduleCBusinesses/*/writableUtilities' condition='/scheduleCBusinesses/*/choseUtilities' />
          <Dollar path='/scheduleCBusinesses/*/writableWages' condition='/scheduleCBusinesses/*/choseWages' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-meals-limit' condition='/scheduleCBusinesses/*/choseMeals'>
          <Heading i18nKey='/heading/income/schedule-c/meals-limit' />
          <InfoDisplay i18nKey='/info/income/schedule-c/meals-limit' />
          <Boolean path='/scheduleCBusinesses/*/mealsAreStandardHalfLimit' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-wage-credits' condition='/scheduleCBusinesses/*/choseWages'>
          <Heading i18nKey='/heading/income/schedule-c/wage-credits' />
          <InfoDisplay i18nKey='/info/income/schedule-c/wage-credits' />
          <Boolean path='/scheduleCBusinesses/*/wagesReducedByEmploymentCredits' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-interest-allocation' condition='/scheduleCBusinesses/*/choseMortgageOrOtherInterest'>
          <Heading i18nKey='/heading/income/schedule-c/interest-allocation' />
          <InfoDisplay i18nKey='/info/income/schedule-c/interest-allocation' />
          <Boolean path='/scheduleCBusinesses/*/interestNeedsAllocation' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-amortization' condition='/scheduleCBusinesses/*/choseOtherExpenses'>
          <Heading i18nKey='/heading/income/schedule-c/amortization' />
          <InfoDisplay i18nKey='/info/income/schedule-c/amortization' />
          <Boolean path='/scheduleCBusinesses/*/partVIncludesNewAmortization' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-1' condition='/scheduleCBusinesses/*/choseOtherExpenses'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-1' />
          <InfoDisplay i18nKey='/info/income/schedule-c/part-v' />
          <LimitingString path='/scheduleCBusinesses/*/partV1Description' />
          <Dollar path='/scheduleCBusinesses/*/partV1Amount' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-another' condition='/scheduleCBusinesses/*/choseOtherExpenses'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-another' />
          <Boolean path='/scheduleCBusinesses/*/hasAnotherPartVExpense' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-2' condition='/scheduleCBusinesses/*/hasAnotherPartVExpense'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-2' />
          <LimitingString path='/scheduleCBusinesses/*/partV2Description' />
          <Dollar path='/scheduleCBusinesses/*/partV2Amount' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-another-2' condition='/scheduleCBusinesses/*/hasAnotherPartVExpense'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-another-2' />
          <Boolean path='/scheduleCBusinesses/*/hasAnotherPartVExpense2' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-3' condition='/scheduleCBusinesses/*/hasAnotherPartVExpense2'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-3' />
          <LimitingString path='/scheduleCBusinesses/*/partV3Description' />
          <Dollar path='/scheduleCBusinesses/*/partV3Amount' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-part-v-more' condition='/scheduleCBusinesses/*/hasAnotherPartVExpense2'>
          <Heading i18nKey='/heading/income/schedule-c/part-v-more' />
          <InfoDisplay i18nKey='/info/income/schedule-c/part-v-more' />
          <Boolean path='/scheduleCBusinesses/*/hasMorePartVExpenses' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-material-participation'>
          <Heading i18nKey='/heading/income/schedule-c/material-participation' />
          <InfoDisplay i18nKey='/info/income/schedule-c/material-participation' />
          <Boolean path='/scheduleCBusinesses/*/materiallyParticipates' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-at-risk' condition='/scheduleCBusinesses/*/hasLoss'>
          <Heading i18nKey='/heading/income/schedule-c/at-risk' />
          <InfoDisplay i18nKey='/info/income/schedule-c/at-risk' />
          <Boolean path='/scheduleCBusinesses/*/allInvestmentAtRisk' />
          <SaveAndOrContinueButton />
        </Screen>
        <Screen route='schedule-c-notary-amount'>
          <Heading i18nKey='/heading/income/schedule-c/notary' />
          <InfoDisplay i18nKey='/info/income/schedule-c/notary' />
          <Dollar path='/scheduleCBusinesses/*/notaryNetProfit' />
          <SaveAndOrContinueButton />
        </Screen>
      </SubSubcategory>
    </CollectionLoop>

    <SubSubcategory route='schedule-c-spouse'>
      <Screen route='schedule-c-qualified-joint-venture' condition='/askScheduleCQualifiedJointVenture'>
        <Heading i18nKey='/heading/income/schedule-c/qualified-joint-venture' />
        <InfoDisplay i18nKey='/info/income/schedule-c/qualified-joint-venture' />
        <Boolean path='/scheduleCIsQualifiedJointVenture' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-qjv-only-owners' condition='/askScheduleCQjvFollowUps'>
        <Heading i18nKey='/heading/income/schedule-c/qjv-only-owners' />
        <InfoDisplay i18nKey='/info/income/schedule-c/qjv-only-owners' />
        <Boolean path='/scheduleCQjvSpousesAreOnlyOwners' />
        <SaveAndOrContinueButton />
      </Screen>
      <Screen route='schedule-c-qjv-not-an-entity' condition='/askScheduleCQjvFollowUps'>
        <Heading i18nKey='/heading/income/schedule-c/qjv-not-an-entity' />
        <InfoDisplay i18nKey='/info/income/schedule-c/qjv-not-an-entity' />
        <Boolean path='/scheduleCQjvHeldThroughLlc' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>

    <Screen
      route='schedule-c-qualified-joint-venture-knockout'
      condition='/flowKnockoutScheduleCQualifiedJointVenture'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-c-qualified-joint-venture' />
      <DFAlert
        condition='/scheduleCQjvReasonNotJointReturn'
        i18nKey='/info/knockout/schedule-c-qjv-not-joint-return'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonSecondBusiness'
        i18nKey='/info/knockout/schedule-c-qjv-second-business'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonNotOneEach'
        i18nKey='/info/knockout/schedule-c-qjv-not-one-each'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonMaterialParticipation'
        i18nKey='/info/knockout/schedule-c-qjv-material-participation'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonNotOnlyOwners'
        i18nKey='/info/knockout/schedule-c-qjv-not-only-owners'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonLlc'
        i18nKey='/info/knockout/schedule-c-qjv-llc'
        headingLevel='h2'
        type='warning'
      />
      <DFAlert
        condition='/scheduleCQjvReasonCommunityProperty'
        i18nKey='/info/knockout/schedule-c-qjv-community-property'
        headingLevel='h2'
        type='warning'
      />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <Screen
      route='schedule-c-spouse-business-knockout'
      condition='/flowKnockoutScheduleCSpouseBusiness'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-c-spouse-business' />
      <DFAlert i18nKey='/info/knockout/schedule-c-spouse-business' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <Screen
      route='schedule-c-community-property-knockout'
      condition='/flowKnockoutScheduleCCommunityProperty'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-c-community-property' />
      <DFAlert i18nKey='/info/knockout/schedule-c-community-property' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <Screen
      route='schedule-c-nonfarm-optional-method-knockout'
      condition='/flowKnockoutScheduleSENonfarmOptionalMethod'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-se-nonfarm-optional-method' />
      <DFAlert i18nKey='/info/knockout/schedule-se-nonfarm-optional-method' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <Screen
      route='schedule-c-nonfarm-optional-method-credits-knockout'
      condition='/flowKnockoutScheduleSENonfarmOptionalMethodCredits'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-se-nonfarm-optional-method-credits' />
      <DFAlert i18nKey='/info/knockout/schedule-se-nonfarm-optional-method-credits' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <SubSubcategory route='schedule-c-simplified-home'>
      <Screen route='schedule-c-primary-one-home' condition='/asksScheduleCPrimaryFilerOneHome'>
        <Heading i18nKey='/heading/income/schedule-c/primary-one-home' />
        <InfoDisplay i18nKey='/info/income/schedule-c/primary-one-home' />
        <Boolean path='/scheduleCPrimaryFilerSimplifiedHomeOfficesAreOneHome' />
        <SaveAndOrContinueButton />
      </Screen>

      <Screen route='schedule-c-secondary-one-home' condition='/asksScheduleCSecondaryFilerOneHome'>
        <Heading i18nKey='/heading/income/schedule-c/secondary-one-home' />
        <InfoDisplay i18nKey='/info/income/schedule-c/secondary-one-home' />
        <Boolean path='/scheduleCSecondaryFilerSimplifiedHomeOfficesAreOneHome' />
        <SaveAndOrContinueButton />
      </Screen>

      <Screen route='schedule-c-spouses-same-space' condition='/asksScheduleCSpousesDoNotClaimSameHomeSpace'>
        <Heading i18nKey='/heading/income/schedule-c/spouses-same-space' />
        <InfoDisplay i18nKey='/info/income/schedule-c/spouses-same-space' />
        <Boolean path='/scheduleCSpousesDoNotClaimSameHomeSpace' />
        <SaveAndOrContinueButton />
      </Screen>
    </SubSubcategory>

    <Screen route='schedule-c-out-of-scope-knockout' condition='/flowKnockoutScheduleCOutOfScope' isKnockout={true}>
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-c-out-of-scope' />
      <DFAlert i18nKey='/info/knockout/schedule-c-out-of-scope' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>

    <Screen
      route='schedule-c-qbi-participation-knockout'
      condition='/flowKnockoutQbiMixedParticipation'
      isKnockout={true}
    >
      <IconDisplay name='ErrorOutline' size={9} isCentered />
      <Heading i18nKey='/heading/knockout/schedule-c-qbi' />
      <DFAlert i18nKey='/info/knockout/schedule-c-qbi' headingLevel='h2' type='warning' />
      <KnockoutButton i18nKey='button.knockout' />
    </Screen>
  </Subcategory>
);
