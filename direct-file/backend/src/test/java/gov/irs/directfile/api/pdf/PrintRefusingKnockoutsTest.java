package gov.irs.directfile.api.pdf;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import scala.Option;

import gov.irs.factgraph.Graph;
import gov.irs.factgraph.monads.Result;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.api.loaders.domain.TaxFact;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.loaders.service.SubmissionBlockingFactsTest;
import gov.irs.directfile.api.taxreturn.models.TaxReturn;
import gov.irs.directfile.models.FactTypeWithItem;

import static org.junit.jupiter.api.Assertions.*;

/** The shared list of knockouts that stop the printed package, and which paths refuse the print. */
class PrintRefusingKnockoutsTest {
    static final String CODE_Q_KNOCKOUT = "/flowKnockoutForm8949CodeQ";
    static final String SCHEDULE_EIC_KNOCKOUT = "/flowKnockoutScheduleEicWithoutTy2026Template";
    static final String PA_NRH_KNOCKOUT = "/flowKnockoutPaNonresidentPaSourcePay";
    static final String PA_UE_KNOCKOUT = "/flowKnockoutPaUnreimbursedEmployeeExpenses";
    static final String PA_DIVIDENDS_KNOCKOUT = "/flowKnockoutPaDividends";
    /** 1099-DIV box 6 on a PA-40. 26 U.S.C. 67(g). No PA subtraction is pinned. */
    static final String PA_DIVIDEND_BOX6_KNOCKOUT = "/flowKnockoutPaDividendInvestmentExpenses";
    static final String PA_UNSUPPORTED_ITEMS_KNOCKOUT = "/flowKnockoutPaUnsupportedItems";
    static final String PA_UNSUPPORTED_INCOME_KNOCKOUT = "/flowKnockoutPaUnsupportedIncome";
    static final String PA_SP_KNOCKOUT = "/flowKnockoutPaSpUnsupported";
    static final String PA_PART_YEAR_KNOCKOUT = "/flowKnockoutPaPartYear";
    static final String PA_SCHEDULE_A_KNOCKOUT = "/flowKnockoutPaScheduleA";
    static final String PA_SCHEDULE_B_KNOCKOUT = "/flowKnockoutPaScheduleB";
    static final String PA_SCHEDULE_C_KNOCKOUT = "/flowKnockoutPaScheduleC";
    static final String PA_SCHEDULE_D_KNOCKOUT = "/flowKnockoutPaScheduleD";
    static final String PA_K1_1041_CAPITAL_GAIN_KNOCKOUT = "/flowKnockoutPaK11041CapitalGain";
    static final String PA_K1_1041_BOX7_KNOCKOUT = "/flowKnockoutPaK11041Box7";
    static final String FORM_2210_KNOCKOUT = "/flowKnockoutForm2210";
    static final String FORM_8962_UNRESOLVED_KNOCKOUT = "/flowKnockoutForm8962NeededOrUnresolved";
    static final List<String> PTC_KNOCKOUTS = List.of(
            FORM_8962_UNRESOLVED_KNOCKOUT,
            "/flowKnockoutPtcAllocationOfPolicyAmounts",
            "/flowKnockoutPtcAlternativeCalculationForYearOfMarriage",
            "/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl",
            "/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod",
            "/flowKnockoutPtcSelfEmployedHealthInsurance",
            "/flowKnockoutPtcForm8814");
    static final int FORM_8962_SCENARIO_COUNT = 7;
    /** Negative modified AGI, so Form 8962 line 5 is under 100%. */
    static final String PTC_BELOW_100_SCENARIO = "ptc-no-aptc-negative-magi.json";
    /** A return without a Form 1095-A. */
    static final String PTC_NONE_SCENARIO = "form2210-mfj-irs-will-bill.json";
    /** A return with one Form 1095-A that Form 8962 here computes. */
    static final String SEP_KNOCKOUT = "/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod";

    static final String SEP_ANSWER = "/writableEnrolledDuringIncomeBasedSpecialEnrollmentPeriod";
    static final String PTC_SCENARIO = "ptc-annual-amounts-rounding.json";

    static final String INTEREST_SUBTRACTION_KNOCKOUT = "/flowKnockoutInterestScheduleBSubtraction";
    /** Fail-closed print gate. Not an operand of {@code /flowIsKnockedOut}. */
    static final String SCHEDULE_B_PART_III_PRINT_REFUSE = "/flowPrintRefuseScheduleBPartIII";

    /**
     * Interview knockout: line 8 Yes, Form 8938 Yes, or line 7b countries that do not fit. Complete false while Part
     * III is unanswered.
     */
    static final String SCHEDULE_B_PART_III_FLOW_KNOCKOUT = "/flowKnockoutScheduleBPartIII";

    static final String SCHEDULE_E_LOSS_KNOCKOUT = "/flowKnockoutScheduleELoss";
    static final String SCHEDULE_E_DEPRECIATION_KNOCKOUT = "/flowKnockoutScheduleEDepreciation";
    static final String SCHEDULE_E_PERSONAL_USE_KNOCKOUT = "/flowKnockoutScheduleEPersonalUse";
    static final String SCHEDULE_E_SUBSTANTIAL_SERVICES_KNOCKOUT = "/flowKnockoutScheduleESubstantialServices";
    static final String SCHEDULE_E_QBI_KNOCKOUT = "/flowKnockoutScheduleETradeOrBusinessQbi";
    static final String SCHEDULE_E_PART_II_KNOCKOUT = "/flowKnockoutScheduleEPartII";
    static final String SCHEDULE_E_PART_II_MORE_THAN_TWENTY_KNOCKOUT = "/flowKnockoutScheduleEPartIIMoreThanTwenty";
    static final String SCHEDULE_E_PART_III_MORE_THAN_TEN_KNOCKOUT = "/flowKnockoutScheduleEPartIIIMoreThanTen";
    static final String QBI_ABOVE_THRESHOLD_KNOCKOUT = "/flowKnockoutQbiAboveThreshold";
    static final String QBI_CARRYFORWARD_KNOCKOUT = "/flowKnockoutQbiPriorYearCarryforward";
    static final String QBI_COOPERATIVE_KNOCKOUT = "/flowKnockoutQbiCooperativePatron";
    static final String QBI_MIXED_PARTICIPATION_KNOCKOUT = "/flowKnockoutQbiMixedParticipation";
    static final String QBI_ESTATE_MINIMUM_DEDUCTION_KNOCKOUT = "/flowKnockoutQbiEstateMinimumDeduction";
    static final String SCHEDULE_C_QBI_AND_K1_BOX14_KNOCKOUT = "/flowKnockoutScheduleCQbiAndK1Box14CodeA";
    static final String SCHEDULE_C_QBI_KNOCKOUT = "/flowKnockoutScheduleCQbi";
    static final String FORM_8995_MORE_THAN_FIVE_KNOCKOUT = "/flowKnockoutForm8995MoreThanFiveBusinesses";
    static final String SCHEDULE_C_OUT_OF_SCOPE_KNOCKOUT = "/flowKnockoutScheduleCOutOfScope";
    static final String SCHEDULE_SE_OUT_OF_SCOPE_KNOCKOUT = "/flowKnockoutScheduleSEOutOfScope";
    static final String SCHEDULE_SE_NONFARM_OPTIONAL_KNOCKOUT = "/flowKnockoutScheduleSENonfarmOptionalMethod";
    static final String SCHEDULE_SE_NONFARM_OPTIONAL_CREDITS_KNOCKOUT =
            "/flowKnockoutScheduleSENonfarmOptionalMethodCredits";
    static final String FORM_8995_KNOCKOUT = "/flowKnockoutForm8995WithoutTy2026Template";
    /**
     * Form 6251 lines 2c-2f, 2h-2i, 2k-2t, 3 and 8 are not computed (26 U.S.C. 55(b)(2), 56, 57). Lines 2g and 2j are
     * computed. Who Must File item 4 uses the 26% or 28% line 7 figured without lines 2c through 3.
     */
    static final String AMT_PREFERENCE_KNOCKOUT = "/flowKnockoutAmtPreferenceItems";
    /**
     * Same lines when Form 6251 is required and /hasAmtPreferenceItems is not a complete answer. The yes knockout is
     * complete false in that case.
     */
    static final String AMT_PREFERENCE_UNANSWERED_KNOCKOUT = "/flowKnockoutAmtPreferenceItemsUnanswered";
    /** 26 U.S.C. 55(d)(2) last sentence: MFS AMTI add-back above the $640,200 complete phaseout. */
    static final String AMT_MFS_ADD_BACK_KNOCKOUT = "/flowKnockoutAmtMfsAddBack";
    /**
     * Form 1099-DIV box 2c, and box 14 greater than $0 that is not the supported path, including
     * section 1202 gain. Boxes 9 and 10 at or below remaining basis are not this stop. Box 14 is allowed when the
     * state return is not computed, the resident state has an income tax, and box 15 is that state. Boxes 2b and 2d
     * are supported. Box 8 and boxes 15-16 are supported when box 14
     * is $0. Box 11
     * (FATCA) asks Form 8938 and is not this stop. Boxes 2e, 2f and 6 are portions of box 1a or 2a. Box 13 is line 2g.
     */
    static final String DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT = "/flowKnockoutDividendUnsupportedBoxes";
    /** 1099-DIV box 16 differs from box 1a plus box 2a on a state return computed here (`/stateReturnComputed`). */
    static final String DIVIDEND_STATE_DISTRIBUTION_KNOCKOUT = "/flowKnockoutDividendStateDistribution";
    /** 26 U.S.C. 301(c)(3)(A) and 331(a): box 3, or boxes 3, 9, and 10 together, above remaining basis. Form 8949. */
    static final String DIVIDEND_OVER_BASIS_KNOCKOUT = "/flowKnockoutNondividendDistributionsOverBasis";
    /** 26 U.S.C. 1(h)(11)(B)(iii): box 1b that is not a qualified dividend. */
    static final String DIVIDEND_HOLDING_PERIOD_KNOCKOUT = "/flowKnockoutQualifiedDividendsHoldingPeriod";
    /** 26 CFR 1.199A-3(c)(2)(ii): box 5 that is not a qualified REIT dividend. */
    static final String DIVIDEND_REIT_HOLDING_PERIOD_KNOCKOUT = "/flowKnockoutSection199ADividendsHoldingPeriod";
    /** 26 U.S.C. 904(j): box 7 that needs Form 1116. */
    static final String DIVIDEND_FOREIGN_TAX_KNOCKOUT = "/flowKnockoutDividendForeignTaxPaid";
    /** 26 U.S.C. 904(j): 1099-INT box 6 that needs Form 1116, including a negative box 6. */
    static final String INTEREST_FOREIGN_TAX_KNOCKOUT = "/flowKnockoutHasForeignTaxPaid";
    /**
     * Nominee dividends that are not the Schedule B subtraction: another box, an amount over box 1a or box 1b, a
     * subtraction that leaves box 1b above box 1a, a computed state return, or subtotal rows that do not fit. A
     * supported box 1a / box 1b nominee amount prints.
     */
    static final String DIVIDEND_NOMINEE_KNOCKOUT = "/flowKnockoutDividendNominee";
    /** Box 1b or box 5 larger than box 1a, or box 2b, 2d, or 2f larger than box 2a. */
    static final String DIVIDEND_INCONSISTENT_KNOCKOUT = "/flowKnockoutDividendAmountsInconsistent";
    /** Box 2d greater than $0 with a Schedule D line 7 loss or a line 14 capital loss carryover. */
    static final String COLLECTIBLES_28_RATE_GAIN_NETTING_KNOCKOUT = "/flowKnockoutCollectibles28RateGainNetting";
    /** 1099-INT box 9 larger than box 8. 26 U.S.C. 57(a)(5). */
    static final String PAB_INTEREST_EXCEEDS_BOX_8 = "/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8";
    /** 1099-DIV box 13 larger than box 12. 26 U.S.C. 57(a)(5). */
    static final String PAB_DIVIDENDS_EXCEED_BOX_12 = "/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12";
    /**
     * RCW 82.87.040; RCW 82.87.060(1) $250,000 standard deduction, indexed under RCW 82.87.150. The WA return is not
     * produced.
     */
    static final String WASHINGTON_CAPITAL_GAINS_KNOCKOUT = "/flowKnockoutWashingtonCapitalGainsTax";

    static final String DIVIDEND_ID = "13500000-0000-4000-8000-000000000502";
    /**
     * Knockouts the field-map tests may still see while filling forms the public path refuses. A full-year line-item
     * Schedule C prints PA-40 C. /flowKnockoutPaScheduleC still refuses public print when the business uses the
     * single expense total or the return is not full-year; PA-40 line 4 field maps still fill (see
     * {@link #FIELD_MAP_CHECKS}). Form 8995 prints from the 2026 draft (#17). Schedule C and Schedule 3-A federal
     * templates are pinned (#239), so they are not in this list.
     */
    static final List<String> TEMPLATE_PENDING = List.of(PA_SCHEDULE_C_KNOCKOUT);
    /** {@link PrintRefusingKnockouts#FACT_PATHS} without {@link #TEMPLATE_PENDING}. */
    static final List<String> FIELD_MAP_CHECKS = PrintRefusingKnockouts.FACT_PATHS.stream()
            .filter(p -> !TEMPLATE_PENDING.contains(p))
            .toList();
    /** Lines 4 and 7 are $1,000 or more and every Part II answer is no, so the IRS figures any penalty. */
    static final String FORM_2210_SCENARIO = "form2210-mfj-irs-will-bill.json";

    static final String SECRET = "value 123-45-6789";

    static Result<Object> complete(Object v) {
        return Result.apply(v, true);
    }

    static Result<Object> placeholder(Object v) {
        return Result.apply(v, false);
    }

    static Result<Object> incomplete() {
        return Result.apply(Option.empty());
    }

    static Function<String, Result<Object>> evaluator(Map<String, Result<Object>> results) {
        return path -> {
            if ("/throws".equals(path)) {
                throw new IllegalStateException(SECRET);
            }
            return results.get(path);
        };
    }

    @Test
    void listHoldsThePrintRefusingKnockoutsIncludingTheForm6251Stops() {
        List<String> expected = new ArrayList<>(List.of(
                CODE_Q_KNOCKOUT, // Form 8949 code Q
                SCHEDULE_EIC_KNOCKOUT, // EIC qualifying child who is another person's qualifying child
                PA_NRH_KNOCKOUT, // PA Schedule NRH
                PA_UE_KNOCKOUT, // PA-40 line 1b / Schedule UE
                PA_DIVIDENDS_KNOCKOUT, // PA-40 line 3 / Schedule B adjustments
                PA_DIVIDEND_BOX6_KNOCKOUT, // PA-40 with 1099-DIV box 6 (26 U.S.C. 67(g); no PA subtraction pinned)
                PA_UNSUPPORTED_ITEMS_KNOCKOUT, // PA-40 lines 7, 8, 10, 14, 16, REV-459B, 22, 23, 25.
                // Line 15 is computed (p. 21, LINE 15; 72 P.S. §7325). Line 18 is p. 22.
                PA_UNSUPPORTED_INCOME_KNOCKOUT, // line 4 stops for part-year/MFJ loss/tax shelter; line 6 for
                // K-1/part-year E
                PA_SP_KNOCKOUT, // Schedule SP Tax Forgiveness
                PA_PART_YEAR_KNOCKOUT, // PA/FL part-year cases not computed
                PA_SCHEDULE_A_KNOCKOUT, // PA Schedule A
                PA_SCHEDULE_B_KNOCKOUT, // PA Schedule B
                PA_SCHEDULE_C_KNOCKOUT, // PA Schedule C required; no PA Sch C PDF in this slice
                PA_SCHEDULE_D_KNOCKOUT, // PA Schedule D
                PA_K1_1041_CAPITAL_GAIN_KNOCKOUT, // PA-40 line 7 / Schedule J; K-1 (Form 1041) box 3 or 4a
                "/flowKnockoutPaK1PartIICapitalGain", // PA-40 line 5 / RK-1; 1065 boxes 8 and 9a, 1120-S boxes 7 and 8a
                "/flowKnockoutPaK1GuaranteedPayments", // PA-40; Form 1065 box 4a or 4b; PA Schedule RK-1 not produced
                PA_K1_1041_BOX7_KNOCKOUT, // PA-40 line 7 / Schedule J; K-1 (Form 1041) box 7
                "/flowKnockoutIlPartYearOrNonresident",
                "/flowKnockoutIlLivedInMoreThanOneState",
                "/flowKnockoutIlW2NotIllinois",
                "/flowKnockoutIlOtherFederalIncome",
                "/flowKnockoutIlScheduleM",
                "/flowKnockoutIlDependentsOrEitc",
                "/flowKnockoutIlNonrefundableCredits",
                "/flowKnockoutIlHouseholdEmployment",
                "/flowKnockoutIlUseTax",
                "/flowKnockoutIlCannabisGamingSurcharge",
                "/flowKnockoutIlPassThrough",
                "/flowKnockoutIlEstimatedPayments",
                "/flowKnockoutIl2210",
                "/flowKnockoutIlScheduleG",
                "/flowKnockoutIlClaimedAsDependent",
                "/flowKnockoutIlWitTooManyRows",
                "/flowKnockoutNcPartYearOrNonresident",
                "/flowKnockoutNcScheduleS",
                "/flowKnockoutNcOtherFederalIncome",
                "/flowKnockoutNcDependentsOrChildDeduction",
                "/flowKnockoutNcItemizedDeductions",
                "/flowKnockoutNcCredits",
                "/flowKnockoutNcUseTax",
                "/flowKnockoutNcOtherPayments",
                "/flowKnockoutNcW2NotNorthCarolina",
                "/flowKnockoutNcMfsSpouseItemizes",
                "/flowKnockoutAzPartYearOrNonresident",
                "/flowKnockoutAzW2NotArizona",
                "/flowKnockoutAzOtherFederalIncome",
                "/flowKnockoutAzDependentsOrQualifyingPerson",
                "/flowKnockoutAzAgeOrBlind",
                "/flowKnockoutAzItemizedDeductions",
                "/flowKnockoutAzCharitableContributions",
                "/flowKnockoutAzLowIncomeCredit",
                "/flowKnockoutAzSchedule1A",
                "/flowKnockoutAzFilingStatus",
                "/flowKnockoutMaPartYearOrNonresident",
                "/flowKnockoutMaW2NotMassachusetts",
                "/flowKnockoutMaOtherFederalIncome",
                "/flowKnockoutMaDependentsOrQualifyingPerson",
                "/flowKnockoutMaAgeOrBlind",
                "/flowKnockoutMaFilingStatus",
                "/flowKnockoutMaItemizedDeductions",
                "/flowKnockoutMaTaxTable",
                "/flowKnockoutMaSurtax",
                "/flowKnockoutMaEarnedIncomeCredit",
                "/flowKnockoutMaUseTax",
                "/flowKnockoutMaNoFullYearMcc",
                "/flowKnockoutMaRetirementContribution",
                "/flowKnockoutMaScheduleHcIdentifiers",
                "/flowKnockoutIdPartYearOrNonresident",
                "/flowKnockoutIdW2NotIdaho",
                "/flowKnockoutIdOtherFederalIncome",
                "/flowKnockoutIdDependents",
                "/flowKnockoutIdAgeOrBlind",
                "/flowKnockoutIdClaimedAsDependent",
                "/flowKnockoutIdFilingStatus",
                "/flowKnockoutIdItemizedDeductions",
                "/flowKnockoutIdSchedule1A",
                "/flowKnockoutIdPublicAssistance",
                "/flowKnockoutIdUseTax",
                "/flowKnockoutIdSnapOrIncarcerated",
                "/flowKnockoutIdForm39R",
                "/flowKnockoutKsPartYearOrNonresident",
                "/flowKnockoutKsW2NotKansas",
                "/flowKnockoutKsOtherFederalIncome",
                "/flowKnockoutKsDependents",
                "/flowKnockoutKsAgeOrBlind",
                "/flowKnockoutKsClaimedAsDependent",
                "/flowKnockoutKsFilingStatus",
                "/flowKnockoutKsItemizedDeductions",
                "/flowKnockoutKsEarnedIncomeCredit",
                "/flowKnockoutKsForm2441",
                "/flowKnockoutKsSchedule1A",
                "/flowKnockoutKsTaxTable",
                "/flowKnockoutNmPartYearOrNonresident",
                "/flowKnockoutNmW2NotNewMexico",
                "/flowKnockoutNmOtherFederalIncome",
                "/flowKnockoutNmDependents",
                "/flowKnockoutNmAgeOrBlind",
                "/flowKnockoutNmClaimedAsDependent",
                "/flowKnockoutNmFilingStatus",
                "/flowKnockoutNmItemizedDeductions",
                "/flowKnockoutNmSchedule1A",
                "/flowKnockoutNmLowAgi",
                "/flowKnockoutNmPitAdj",
                "/flowKnockoutNmCreditForTaxesPaid",
                "/flowKnockoutWiPartYearOrNonresident",
                "/flowKnockoutWiW2NotWisconsin",
                "/flowKnockoutWiOtherFederalIncome",
                "/flowKnockoutWiDependents",
                "/flowKnockoutWiAgeOrBlind",
                "/flowKnockoutWiClaimedAsDependent",
                "/flowKnockoutWiFilingStatus",
                "/flowKnockoutWiItemizedDeductions",
                "/flowKnockoutWiSchedule1A",
                "/flowKnockoutWiAdditionsOrSubtractions",
                "/flowKnockoutWiCredits",
                "/flowKnockoutWiUseTax",
                "/flowKnockoutWiTaxPaidOtherState",
                "/flowKnockoutWiUnderpaymentInterest",
                "/flowKnockoutWiMarriedCoupleAdjustments",
                "/flowKnockoutNjPartYearOrNonresident",
                "/flowKnockoutNjFilingStatus",
                "/flowKnockoutNjW2NotNewJersey",
                "/flowKnockoutNjOtherStateOrLocal",
                "/flowKnockoutNjOtherFederalIncome",
                "/flowKnockoutNjDependents",
                "/flowKnockoutNjAgeBlindVeteranOrDisabled",
                "/flowKnockoutNjClaimedAsDependent",
                "/flowKnockoutNjDeductions",
                "/flowKnockoutNjPropertyTax",
                "/flowKnockoutNjHealthCoverage",
                "/flowKnockoutNjEarnedIncomeCredit",
                "/flowKnockoutNjExcessPayroll",
                "/flowKnockoutNjUseTax",
                "/flowKnockoutNjUnderpaymentInterest",
                "/flowKnockoutNjCredits",
                "/flowKnockoutNyPartYearOrNonresident",
                "/flowKnockoutNyFilingStatus",
                "/flowKnockoutNyNycResident",
                "/flowKnockoutNyYonkers",
                "/flowKnockoutNyW2NotNewYork",
                "/flowKnockoutNyOtherStateOrLocal",
                "/flowKnockoutNyBox14",
                "/flowKnockoutNyOtherFederalIncome",
                "/flowKnockoutNyTips",
                "/flowKnockoutNyDependents",
                "/flowKnockoutNyClaimedAsDependent",
                "/flowKnockoutNyItemizedDeductions",
                "/flowKnockoutNyModifications",
                "/flowKnockoutNySupplementalTax",
                "/flowKnockoutNyEarnedIncomeCredit",
                "/flowKnockoutNyCreditsAndPayments",
                "/flowKnockoutNyUseTax",
                "/flowKnockoutNyUnderpayment",
                "/flowKnockoutMePartYearOrNonresident",
                "/flowKnockoutMeW2NotMaine",
                "/flowKnockoutMeOtherFederalIncome",
                "/flowKnockoutMeSchedule1AOr1S",
                "/flowKnockoutMeDependents",
                "/flowKnockoutMeItemizedDeductions",
                "/flowKnockoutMeCredits",
                "/flowKnockoutMeUseTax",
                "/flowKnockoutMeOtherPayments",
                "/flowKnockoutMePhaseout",
                "/flowKnockoutMeUnderpayment",
                "/flowKnockoutOrPartYearOrNonresident",
                "/flowKnockoutOrW2NotOregon",
                "/flowKnockoutOrOtherFederalIncome",
                "/flowKnockoutOrAdditionsOrSubtractions",
                "/flowKnockoutOrDependents",
                "/flowKnockoutOrItemizedDeductions",
                "/flowKnockoutOrCredits",
                "/flowKnockoutOrOtherPayments",
                "/flowKnockoutOrPhaseout",
                "/flowKnockoutOrUnderpayment",
                "/flowKnockoutOrClaimedAsDependent",
                "/flowKnockoutOrSevereDisability",
                "/flowKnockoutOrMfsSpouseItemizes",
                "/flowKnockoutOrFederalTaxWorksheet",
                "/flowKnockoutLaPartYearOrNonresident",
                "/flowKnockoutLaMfs",
                "/flowKnockoutLaItemizedDeductions",
                "/flowKnockoutLaScheduleE",
                "/flowKnockoutLaOtherFederalIncome",
                "/flowKnockoutLaLines14And15",
                "/flowKnockoutLaSchedulesCfji",
                "/flowKnockoutLaUseTaxOrVehicleFee",
                "/flowKnockoutLaEstimatedOrExtension",
                "/flowKnockoutLaW2NotLouisiana",
                "/flowKnockoutLaNotRequiredToFile",
                "/flowKnockoutCaPartYearOrNonresident",
                "/flowKnockoutCaW2NotCalifornia",
                "/flowKnockoutCaOtherFederalIncome",
                "/flowKnockoutCaScheduleCaAdjustments",
                "/flowKnockoutCaDependents",
                "/flowKnockoutCaAgeOrBlind",
                "/flowKnockoutCaClaimedAsDependent",
                "/flowKnockoutCaFilingStatus",
                "/flowKnockoutCaItemizedDeductions",
                "/flowKnockoutCaExemptionCreditPhaseout",
                "/flowKnockoutCaBehavioralHealthServicesTax",
                "/flowKnockoutCaEarnedIncomeCredit",
                "/flowKnockoutCaRentersCredit",
                "/flowKnockoutCaUseTax",
                "/flowKnockoutCaHealthCoverage",
                "/flowKnockoutCaUnderpayment",
                FORM_2210_KNOCKOUT)); // Form 2210 Part II box B, C, D, A or E
        expected.addAll(PTC_KNOCKOUTS); // Form 8962 unresolved, or a case the draft does not compute
        expected.addAll(List.of(
                INTEREST_SUBTRACTION_KNOCKOUT, // Schedule B line 1 subtraction this tool does not compute
                SCHEDULE_B_PART_III_PRINT_REFUSE, // Schedule B Part III blank or Yes; not /flowIsKnockedOut
                SCHEDULE_E_LOSS_KNOCKOUT, // Schedule E Part I loss
                SCHEDULE_E_DEPRECIATION_KNOCKOUT, // Form 4562
                SCHEDULE_E_PERSONAL_USE_KNOCKOUT, // 26 U.S.C. 280A
                SCHEDULE_E_SUBSTANTIAL_SERVICES_KNOCKOUT, // substantial services belong on Schedule C
                SCHEDULE_E_QBI_KNOCKOUT, // Schedule E rental treated as a trade or business (line 13b)
                SCHEDULE_E_PART_II_KNOCKOUT, // Schedule E Parts II-III and Schedule SE K-1 box 14 code A
                SCHEDULE_E_PART_II_MORE_THAN_TWENTY_KNOCKOUT, // line 28 prints four rows; continuation sheet to 20
                SCHEDULE_E_PART_III_MORE_THAN_TEN_KNOCKOUT, // line 33 prints two rows; continuation sheet to 10
                QBI_ABOVE_THRESHOLD_KNOCKOUT, // Form 8995-A
                QBI_CARRYFORWARD_KNOCKOUT, // prior-year QBI loss carryforward
                QBI_COOPERATIVE_KNOCKOUT, // cooperative patron
                QBI_MIXED_PARTICIPATION_KNOCKOUT, // active and non-active businesses
                QBI_ESTATE_MINIMUM_DEDUCTION_KNOCKOUT, // code I row and line 15 under $400
                SCHEDULE_C_QBI_AND_K1_BOX14_KNOCKOUT, // Schedule C QBI and Form 1065 box 14 code A
                SCHEDULE_C_QBI_KNOCKOUT, // any of the four Form 8995 stops with Schedule C income
                FORM_8995_MORE_THAN_FIVE_KNOCKOUT, // more than five Schedule C businesses; no statement
                SCHEDULE_C_OUT_OF_SCOPE_KNOCKOUT, // Schedule C line that needs a form or loss limit not computed here
                SCHEDULE_SE_OUT_OF_SCOPE_KNOCKOUT, // Schedule SE line this tool does not compute
                SCHEDULE_SE_NONFARM_OPTIONAL_KNOCKOUT, // nonfarm optional method not allowed on this return
                SCHEDULE_SE_NONFARM_OPTIONAL_CREDITS_KNOCKOUT, // election with the EITC, ACTC, or CDCC
                AMT_PREFERENCE_KNOCKOUT, // Form 6251 lines 2c-2f, 2h-2i, 2k-2t, 3 and 8 (not lines 2g and 2j)
                AMT_PREFERENCE_UNANSWERED_KNOCKOUT, // required Form 6251, preference question not complete
                AMT_MFS_ADD_BACK_KNOCKOUT, // MFS AMTI over $640,200, add-back not computed
                DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT, // 1099-DIV box 2c and unsupported box 14 > $0
                DIVIDEND_STATE_DISTRIBUTION_KNOCKOUT, // box 16 ≠ box 1a + box 2a on a state return computed here (`/stateReturnComputed`)
                DIVIDEND_OVER_BASIS_KNOCKOUT, // box 3, or boxes 3, 9, and 10 together, above remaining basis
                DIVIDEND_HOLDING_PERIOD_KNOCKOUT, // box 1b that is not qualified
                DIVIDEND_REIT_HOLDING_PERIOD_KNOCKOUT, // box 5 that is not a qualified REIT dividend
                DIVIDEND_FOREIGN_TAX_KNOCKOUT, // box 7 that needs Form 1116
                INTEREST_FOREIGN_TAX_KNOCKOUT, // 1099-INT box 6 that needs Form 1116
                DIVIDEND_NOMINEE_KNOCKOUT, // nominee dividends
                DIVIDEND_INCONSISTENT_KNOCKOUT, // box 1b, 2e, 5, or 6 larger than box 1a, or box 2b, 2d, or 2f larger than box 2a
                COLLECTIBLES_28_RATE_GAIN_NETTING_KNOCKOUT, // box 2d with a line 7 loss or a line 14 carryover
                PAB_INTEREST_EXCEEDS_BOX_8, // 1099-INT box 9 larger than box 8
                PAB_DIVIDENDS_EXCEED_BOX_12, // 1099-DIV box 13 larger than box 12
                WASHINGTON_CAPITAL_GAINS_KNOCKOUT)); // RCW 82.87.060(1): WA long-term gain over $250,000
        assertEquals(expected, PrintRefusingKnockouts.FACT_PATHS);
        // #123 adds the PA-40 and Schedule SP stops besides NRH. #89 adds the Form 6251 stops, including the
        // unanswered preference question when the form is required. #246 adds /flowKnockoutScheduleEPartII.
        // #239 drops the Schedule C and Schedule 3-A template knockouts. #17 drops the Form 8995 template knockout;
        // /flowKnockoutForm8995WithoutTy2026Template still blocks submission (no MeF mapping). #88 prints
        // pdf/2026/IRS8962 and keeps
        // /flowKnockoutForm8962NeededOrUnresolved when /needsToFileForm8962 is not complete true. Schedule B Part III
        // is
        // /flowPrintRefuseScheduleBPartIII (one path). An unanswered Part III refuses the print and does not
        // make /flowIsKnockedOut true.
        // #86 appends the 1099-DIV stops, including /flowKnockoutDividendStateDistribution, and does not list
        // Part III again. #347 adds /flowKnockoutPaK1GuaranteedPayments. #93 slice 6 adds the fourteen Massachusetts
        // stops. 112 on main plus the box 16 stop is 113. #93 slice 7 adds the thirteen Idaho stops. 113 plus 13 is
        // 126. #93 slice 8 adds the twelve Kansas stops. 126 plus 12 is 138. #85 adds
        // /flowKnockoutScheduleEK1Box14CodeAEarnedIncomeCredits. 138 plus 1 is 139. Lifting the nonnegative
        // Schedule K-1 (Form 1041) box 8 stop does not add or remove a path: /flowKnockoutScheduleEPartIIIBox8
        // stays inside /flowKnockoutScheduleEPartII, and a loss still refuses the print. 139 plus 0 is 139.
        // #93 slice 9 adds the twelve New Mexico stops. 139 plus 12 is 151.
        // Schedule E continuation sheets replace the four-row and two-row stops with the 20-row and 10-row
        // stops. 151 minus 2 plus 2 is 151.
        // #93 slice 10 adds the fifteen Wisconsin stops. 151 plus 15 is 166.
        // 1099-INT box 6 that needs Form 1116 is /flowKnockoutHasForeignTaxPaid. 166 plus 1 is 167.
        // #93 slice 11 adds the sixteen New Jersey stops. 167 plus 16 is 183.
        // #93 slice 12 adds the eighteen New York stops. 183 plus 18 is 201. IT-2 repeats two W-2s per page,
        // so there is no extra stop for a third W-2.
        // A supported Schedule K-1 (Form 1041) box 14 code I row with Form 8995 line 15 under $400 is
        // /flowKnockoutQbiEstateMinimumDeduction. 201 plus 1 is 202.
        // #93 slice 13 adds the eleven Maine stops. 202 plus 11 is 213.
        // Form 1065 box 14 code A is earned income for the CDCC and the ACTC, so
        // /flowKnockoutScheduleEK1Box14CodeAEarnedIncomeCredits is no longer a print-refusing path.
        // 213 minus 1 is 212. The EITC stays on /flowKnockoutScheduleEEitc.
        // Worksheet 1-2, line 3 (a dependent's Form 2555, lines 45 and 50) is Form 8962 line 2b, so
        // /flowKnockoutPtcDependentForm2555 is not a print refusal. 212 minus 1 is 211.
        // A supported accrued-interest subtraction prints on the same path. 211 plus 0 is 211.
        // #93 slice 14 adds the fourteen Oregon stops. 211 plus 14 is 225.
        // A supported U.S. savings bond interest previously reported subtraction prints on the same path.
        // Savings bond interest adds no path. 225 plus 0 is 225.
        // #93 slice 15 adds the eleven Louisiana stops. 225 plus 11 is 236.
        // Form 8962 with every month an income-based special enrollment period adds no path. 236 plus 0 is 236.
        // #93 slice 16 adds the sixteen California stops. 236 plus 16 is 252.
        // Employer HSA contributions, box 16 different from box 1, renter's credit eligibility,
        // and a California filing status that differs from federal stay on those sixteen stops.
        // 252 plus 0 is 252.
        // Two later slices each add one path before this merges. A merge of main, not a rebase, makes the count 254.
        // PA Schedule C print-refuse: PA-40 ∧ Sch C (IN p. 17; no PA Sch C PDF in this slice).
        assertEquals(252, PrintRefusingKnockouts.FACT_PATHS.size(), "FACT_PATHS entries");
        assertEquals(PrintRefusingKnockouts.FACT_PATHS.size() - TEMPLATE_PENDING.size(), FIELD_MAP_CHECKS.size());
        assertThrows(UnsupportedOperationException.class, () -> PrintRefusingKnockouts.FACT_PATHS.add("/x"));
        assertEquals(
                PrintRefusingKnockouts.FACT_PATHS.size(),
                new HashSet<>(PrintRefusingKnockouts.FACT_PATHS).size(),
                "no duplicates");
    }

    @Test
    void everyEntryIsAKnockoutCoveredByFlowIsKnockedOut() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Set<String> blocking = new HashSet<>();
        for (TaxFact f : fgs.getDigest().getSubmissionBlockingFacts()) {
            blocking.add(f.path());
        }
        Set<String> topLevel = fgs.getDigest().getSubmissionBlockingFactsRequiringValue();
        for (String path : PrintRefusingKnockouts.FACT_PATHS) {
            assertTrue(blocking.contains(path), path + " is a <BlockSubmissionOnTrue /> fact");
            assertFalse(topLevel.contains(path), path + " is covered by /flowIsKnockedOut, not top-level");
        }
    }

    static List<String> refusing(String path, Result<Object> result) {
        Map<String, Result<Object>> results = new HashMap<>();
        results.put(path, result);
        return PrintRefusingKnockouts.refusingPaths(List.of(path), evaluator(results));
    }

    @Test
    void completeFalseIsTheOnlyValueThatPrints() {
        assertEquals(List.of(), refusing("/k", complete(false)));
    }

    @Test
    void completeTrueRefuses() {
        assertEquals(List.of("/k"), refusing("/k", complete(true)));
    }

    @Test
    void placeholderTrueRefuses() {
        assertEquals(List.of("/k"), refusing("/k", placeholder(true)));
    }

    @Test
    void placeholderFalseRefuses() {
        assertEquals(List.of("/k"), refusing("/k", placeholder(false)));
    }

    @Test
    void incompleteRefuses() {
        assertEquals(List.of("/k"), refusing("/k", incomplete()));
    }

    @Test
    void missingRefuses() throws Exception {
        assertEquals(List.of("/k"), refusing("/k", null));
        Graph golden = CreditFormsTy2026PdfSmokeTest.factGraphService().getGraph(SubmissionBlockingFactsTest.golden());
        assertEquals(
                List.of("/noSuchKnockout"),
                PrintRefusingKnockouts.refusingPaths(List.of("/noSuchKnockout"), path -> golden.get(path)));
    }

    @Test
    void erroredRefusesAndLogsOnlyThePath() {
        Logger logger = (Logger) LoggerFactory.getLogger(PrintRefusingKnockouts.class);
        ListAppender<ILoggingEvent> appender = new ListAppender<>();
        appender.start();
        logger.addAppender(appender);
        try {
            assertEquals(List.of("/throws"), refusing("/throws", complete(false)));
        } finally {
            logger.detachAppender(appender);
        }
        assertEquals(1, appender.list.size());
        ILoggingEvent event = appender.list.get(0);
        assertEquals(Level.WARN, event.getLevel());
        assertEquals("Print-refusing knockout /throws could not be evaluated", event.getFormattedMessage());
        assertArrayEquals(new Object[] {"/throws"}, event.getArgumentArray());
        assertNull(event.getThrowableProxy(), "no stack trace");
        assertFalse(event.getFormattedMessage().contains(SECRET), "no exception message");
        assertFalse(event.getFormattedMessage().contains("IllegalStateException"), "no exception class");
    }

    @Test
    void returnsEveryRefusingPathInListOrder() {
        List<String> paths = List.of("/a", "/b", "/c", "/d", "/e", "/throws", "/missing", "/f");
        Map<String, Result<Object>> results = Map.of(
                "/a", complete(true),
                "/b", complete(false),
                "/c", placeholder(true),
                "/d", incomplete(),
                "/e", placeholder(false),
                "/f", complete(false));
        assertEquals(
                List.of("/a", "/c", "/d", "/e", "/throws", "/missing"),
                PrintRefusingKnockouts.refusingPaths(paths, evaluator(results)));
    }

    /**
     * Form 2210 (2026) draft, p. 1: "If box B, C, or D applies, you must figure your penalty and file Form 2210." With
     * no Form 2210 template, a Part II box answered yes refuses the print; with every answer no, the return prints.
     */
    @Test
    void form2210PartIIYesRefusesThePrint() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Map<String, FactTypeWithItem> facts = CreditFormsTy2026PdfSmokeTest.scenarioFacts(FORM_2210_SCENARIO);
        // The scenario lives in New York and has interest and unemployment, which Form IT-201 does not compute.
        // Connecticut has an income tax and no computed return, so this check is that same return filed from Connecticut.
        ObjectMapper mapper = new ObjectMapper();
        facts.put(
                "/filerResidenceAndIncomeState",
                mapper.readValue(
                        PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue("ct", "/scopedStateOptions"),
                        FactTypeWithItem.class));
        Graph allNo = fgs.getGraph(facts);
        assertEquals(Boolean.TRUE, allNo.get("/form2210AskPartII").get(), "Part II is asked");
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(allNo), "every Part II answer is no");
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        for (String box :
                List.of("/form2210WaiverRequested", "/form2210AnnualizedIncome", "/form2210WithholdingOnActualDates")) {
            Map<String, FactTypeWithItem> withYes = new HashMap<>(facts);
            withYes.put(box, yes);
            assertEquals(List.of(FORM_2210_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(fgs.getGraph(withYes)), box);
        }
    }

    static Map<String, FactTypeWithItem> scenarioFacts(ObjectMapper mapper, String name) throws Exception {
        JsonNode root = mapper.readTree(new PathMatchingResourcePatternResolver()
                .getResource("classpath:scenarios/" + name)
                .getInputStream());
        return mapper.convertValue(root.get("facts"), new TypeReference<Map<String, FactTypeWithItem>>() {});
    }

    /**
     * A Form 1095-A return that Form 8962 computes is not refused for lack of a template. A "yes" to the income-based
     * special enrollment period question (26 U.S.C. 36B(c)(3)(A)(iii)), or leaving it unanswered, still refuses. A
     * "no" clears that stop. Without Form 8962 every PTC knockout is complete and false.
     */
    @Test
    void form8962StopsRefuseThePrint() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> facts = scenarioFacts(mapper, PTC_SCENARIO);
        Graph computed = fgs.getGraph(facts);
        assertEquals(Boolean.TRUE, computed.get("/needsToFileForm8962").get(), "the scenario files Form 8962");
        // The scenario leaves the income-based special enrollment period question unanswered, so the stop fails
        // closed: true and complete, blocking submission and the print (26 U.S.C. 36B(c)(3)(A)(iii)).
        assertFalse(computed.get(SEP_ANSWER).complete(), "the scenario leaves the question unanswered");
        assertTrue(computed.get(SEP_KNOCKOUT).complete());
        assertEquals(Boolean.TRUE, computed.get(SEP_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, computed.get("/flowIsKnockedOut").get(), "submission is blocked too");
        assertEquals(List.of(SEP_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(computed));
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        FactTypeWithItem no = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);
        Map<String, FactTypeWithItem> answeredYes = new HashMap<>(facts);
        answeredYes.put(SEP_ANSWER, yes);
        assertEquals(List.of(SEP_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(fgs.getGraph(answeredYes)));
        // Only a "no" clears it. The return can then print Form 8962.
        Map<String, FactTypeWithItem> answeredNo = new HashMap<>(facts);
        answeredNo.put(SEP_ANSWER, no);
        Graph cleared = fgs.getGraph(answeredNo);
        assertEquals(Boolean.FALSE, cleared.get(SEP_KNOCKOUT).get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(cleared));

        Map<String, FactTypeWithItem> w2Only = scenarioFacts(mapper, PTC_NONE_SCENARIO);
        Graph none = fgs.getGraph(w2Only);
        for (String path : PTC_KNOCKOUTS) {
            Result<Object> r = none.get(path);
            assertTrue(r.complete() && Boolean.FALSE.equals(r.get()), path + " complete false without Form 8962");
        }
    }

    /**
     * A Form 1095-A return whose /needsToFileForm8962 is unresolved, or whose only Form 1095-A was deleted after a
     * qualifying-plan yes, refuses even when the income-based special enrollment period answer is no.
     * /flowKnockoutForm8962NeededOrUnresolved is true because /form8962NeededOrUnresolved is true and
     * /needsToFileForm8962 is not complete true, so Schedule 2 line 1a is not printed blank in place of Form 8962
     * line 27 (Form 8962 (2026) draft, PDF p. 1, line 27).
     */
    @Test
    void unresolvedForm8962ReturnIsRefusedByThePrintPath() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        PdfService pdfService = CreditFormsTy2026PdfSmokeTest.pdfService(fgs);
        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> facts = scenarioFacts(mapper, PTC_SCENARIO);
        FactTypeWithItem sepNo = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);
        facts.put(SEP_ANSWER, sepNo);
        Map<String, FactTypeWithItem> emptied = new HashMap<>(facts);
        emptied.keySet().removeIf(k -> k.startsWith("/1095As/"));
        emptied.put(
                "/1095As",
                mapper.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}",
                        FactTypeWithItem.class));
        emptied.put(
                "/1095AsIsDone",
                mapper.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}",
                        FactTypeWithItem.class));
        // The qualifying-plan answer is yes but the only Form 1095-A was deleted: /needsToFileForm8962 is a definite
        // no. "No" on the special enrollment period question does not clear the unresolved stop.
        Map<String, Map<String, FactTypeWithItem>> cases = new LinkedHashMap<>();
        for (String missing : List.of("/canBeClaimed", "/writableHasPtcQualifyingPlan")) {
            Map<String, FactTypeWithItem> unresolved = new HashMap<>(facts);
            unresolved.keySet().removeIf(k -> k.endsWith(missing));
            assertTrue(unresolved.size() < facts.size(), missing);
            cases.put(missing, unresolved);
        }
        cases.put("empty /1095As", emptied);
        for (Map.Entry<String, Map<String, FactTypeWithItem>> c : cases.entrySet()) {
            String missing = c.getKey();
            Map<String, FactTypeWithItem> unresolved = c.getValue();
            Graph graph = fgs.getGraph(unresolved);
            Result<Object> needs = graph.get("/needsToFileForm8962");
            if (missing.startsWith("empty")) {
                assertTrue(needs.complete() && Boolean.FALSE.equals(needs.get()), missing);
            } else {
                assertFalse(needs.complete(), missing);
            }
            assertEquals(Boolean.TRUE, graph.get("/form8962NeededOrUnresolved").get(), missing);
            assertEquals(Boolean.TRUE, graph.get(FORM_8962_UNRESOLVED_KNOCKOUT).get(), missing);
            assertEquals(Boolean.FALSE, graph.get(SEP_KNOCKOUT).get(), missing);
            assertEquals(Boolean.TRUE, graph.get("/flowIsKnockedOut").get(), missing);
            List<String> refused = PrintRefusingKnockouts.refusingPaths(graph);
            assertTrue(refused.contains(FORM_8962_UNRESOLVED_KNOCKOUT), missing + " " + refused);
            assertFalse(refused.contains("/flowKnockoutForm8962WithoutTy2026Template"), missing);
            TaxReturn taxReturn = new TaxReturn();
            taxReturn.setTaxYear(2026);
            taxReturn.setFactsWithoutDirtyingEntity(unresolved);
            SubmissionBlockingFactsResponseStatusException e = assertThrows(
                    SubmissionBlockingFactsResponseStatusException.class,
                    () -> pdfService.getTaxReturn("en", taxReturn, false),
                    missing);
            assertEquals(refused, e.getBody().getProperties().get("blockingFacts"), missing);
        }
    }

    /**
     * Form 1040 (2026) draft, PDF p. 3, line 13b: "Qualified business income deduction from Form 8995 or Form 8995-A".
     * A supported section 162 rental (26 CFR 1.199A-1(b)(14)) is Form 8995 line 1 and does not refuse the print. A
     * yes with no finished property stays incomplete and refuses. A no, or no Part I income, prints. An unanswered
     * question refuses.
     */
    @Test
    void scheduleERentalTradeOrBusinessYesWithoutPropertiesRefusesThePrint() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Map<String, FactTypeWithItem> facts = CreditFormsTy2026PdfSmokeTest.scenarioFacts(FORM_2210_SCENARIO);
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(facts)).contains(SCHEDULE_E_QBI_KNOCKOUT),
                "no Part I income");
        ObjectMapper mapper = new ObjectMapper();
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        FactTypeWithItem no = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);
        Map<String, FactTypeWithItem> withPartI = new HashMap<>(facts);
        withPartI.put("/hadScheduleEIncome", yes);
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(withPartI)).contains(SCHEDULE_E_QBI_KNOCKOUT),
                "unanswered fails closed");
        Map<String, FactTypeWithItem> answeredNo = new HashMap<>(withPartI);
        answeredNo.put("/scheduleERentalIsTradeOrBusiness", no);
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(answeredNo)).contains(SCHEDULE_E_QBI_KNOCKOUT),
                "not a trade or business");
        Map<String, FactTypeWithItem> answeredYes = new HashMap<>(withPartI);
        answeredYes.put("/scheduleERentalIsTradeOrBusiness", yes);
        Graph graph = fgs.getGraph(answeredYes);
        assertFalse(graph.get(SCHEDULE_E_QBI_KNOCKOUT).complete(), "yes without a property stays incomplete");
        assertTrue(PrintRefusingKnockouts.refusingPaths(graph).contains(SCHEDULE_E_QBI_KNOCKOUT), "trade or business");
    }

    /**
     * #85. 2026 draft Instructions for Schedule E, PDF p. 11: report the partnership or S corporation share "even if
     * not received." A yes with no entity is not filed as zero: line 32 and Schedule 1 line 5 stay incomplete and the
     * knockout stays incomplete, so the print is refused. Part III yes without an estate leaves line 37 and the
     * knockout incomplete, so the print is still refused and the income is not a silent zero. Part IV yes refuses
     * with the knockout true and leaves line 39 incomplete. Schedule SE line 2 stays Schedule C only. An answered no
     * does not refuse. An unanswered question refuses and leaves the Schedule E section incomplete.
     */
    @Test
    void k1WithoutPartIIncomeOmitsScheduleEAndScheduleSeLine2AndRefusesThePrint() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        FactTypeWithItem no = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);

        Map<String, FactTypeWithItem> answeredNo = new HashMap<>(SubmissionBlockingFactsTest.golden());
        Graph noK1 = fgs.getGraph(answeredNo);
        assertTrue(noK1.get(SCHEDULE_E_PART_II_KNOCKOUT).complete(), "answered no is complete");
        assertEquals(Boolean.FALSE, noK1.get(SCHEDULE_E_PART_II_KNOCKOUT).get());
        assertFalse(PrintRefusingKnockouts.refusingPaths(noK1).contains(SCHEDULE_E_PART_II_KNOCKOUT));

        Map<String, FactTypeWithItem> k1Only = new HashMap<>(answeredNo);
        k1Only.put("/scheduleEHasPartIIIncome", yes);
        Graph k1 = fgs.getGraph(k1Only);
        assertEquals(0, new BigDecimal(k1.get("/scheduleENetIncome").get().toString()).signum(), "Part I only");
        assertFalse(k1.get("/scheduleEPartIILine32").complete(), "line 32 is not a silent zero");
        assertFalse(k1.get("/schedule1Line5").complete(), "Schedule 1 line 5 is not a silent zero");
        assertEquals(
                0,
                new BigDecimal(k1.get("/primaryFilerSeNetProfit").get().toString()).signum(),
                "Schedule SE line 2 has no box 14 code A");
        assertFalse(k1.get(SCHEDULE_E_PART_II_KNOCKOUT).complete(), "yes without details stays incomplete");
        assertFalse(k1.get("/flowIsKnockedOut").complete());
        assertEquals(List.of(SCHEDULE_E_PART_II_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(k1));

        Map<String, FactTypeWithItem> partIII = new HashMap<>(k1Only);
        partIII.put("/scheduleEHasPartIIIIncome", yes);
        Graph estate = fgs.getGraph(partIII);
        assertFalse(
                estate.get("/flowKnockoutScheduleEPartIII").complete(),
                "Part III yes without an estate stays incomplete");
        assertFalse(estate.get("/scheduleEPartIIILine37").complete(), "line 37 is not a silent zero");
        assertFalse(estate.get("/schedule1Line5").complete(), "Schedule 1 line 5 is not a silent zero");
        assertFalse(estate.get(SCHEDULE_E_PART_II_KNOCKOUT).complete(), "yes without an estate stays incomplete");
        assertEquals(List.of(SCHEDULE_E_PART_II_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(estate));

        Map<String, FactTypeWithItem> partIV = new HashMap<>(k1Only);
        partIV.put("/scheduleEHasPartIIIIncome", no);
        partIV.put("/scheduleEHasPartIVIncome", yes);
        Graph remic = fgs.getGraph(partIV);
        assertEquals(Boolean.TRUE, remic.get("/flowKnockoutScheduleEPartIV").get());
        assertEquals(Boolean.TRUE, remic.get(SCHEDULE_E_PART_II_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, remic.get("/flowIsKnockedOut").get());
        assertFalse(remic.get("/scheduleEPartIVLine39").complete(), "line 39 is not a silent zero");
        assertEquals(List.of(SCHEDULE_E_PART_II_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(remic));

        Map<String, FactTypeWithItem> scheduleC = scheduleCOnly();
        Graph scheduleCGraph = fgs.getGraph(scheduleC);
        BigDecimal line2 = new BigDecimal(
                scheduleCGraph.get("/primaryFilerSeNetProfit").get().toString());
        assertTrue(line2.signum() > 0, "Schedule C profit is on line 2");
        Map<String, FactTypeWithItem> scheduleCAndK1 = new HashMap<>(scheduleC);
        scheduleCAndK1.put("/hadScheduleEIncome", no);
        scheduleCAndK1.put("/scheduleEHasPartIIIncome", yes);
        Graph both = fgs.getGraph(scheduleCAndK1);
        assertEquals(
                0,
                line2.compareTo(new BigDecimal(
                        both.get("/primaryFilerSeNetProfit").get().toString())),
                "line 2 unchanged");
        assertEquals(0, new BigDecimal(both.get("/scheduleENetIncome").get().toString()).signum());
        assertFalse(both.get(SCHEDULE_E_PART_II_KNOCKOUT).complete(), "yes without a K-1 stays incomplete");
        assertTrue(PrintRefusingKnockouts.refusingPaths(both).contains(SCHEDULE_E_PART_II_KNOCKOUT));
        assertEquals(
                both.get("/selfEmploymentTax").get().toString(),
                scheduleCGraph.get("/selfEmploymentTax").get().toString(),
                "SE tax is still the Schedule C amount");

        Map<String, FactTypeWithItem> unanswered = new HashMap<>(answeredNo);
        unanswered.remove("/scheduleEHasPartIIIncome");
        Graph open = fgs.getGraph(unanswered);
        assertFalse(open.get(SCHEDULE_E_PART_II_KNOCKOUT).complete(), "unanswered stays incomplete");
        assertEquals(0, new BigDecimal(open.get("/scheduleENetIncome").get().toString()).signum(), "Part I still $0");
        assertEquals(
                0,
                new BigDecimal(open.get("/primaryFilerSeNetProfit").get().toString()).signum(),
                "line 2 still has no box 14 code A");
        assertEquals(List.of(SCHEDULE_E_PART_II_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(open));
        assertFalse(open.get("/flowIsKnockedOut").complete(), "an incomplete operand leaves /flowIsKnockedOut open");
        assertEquals(Boolean.FALSE, open.get("/scheduleESectionIsComplete").get());
        assertEquals(Boolean.TRUE, open.get("/flowIncomplete").get());
    }

    /** Single filer, one W-2 and one Schedule C business with the given gross receipts and expenses. */
    static Map<String, FactTypeWithItem> scheduleCReturn(String wages, String receipts, String expenses)
            throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        // The same base return the Schedule SE smoke test prints, plus one Schedule C business.
        Map<String, FactTypeWithItem> facts = mapper.convertValue(
                mapper.readTree(new ClassPathResource("pdf-smoke/schedule-d-8949-synthetic.json").getInputStream())
                        .get("facts"),
                new TypeReference<Map<String, FactTypeWithItem>>() {});
        Map<String, String> m = ScheduleSETy2026PdfSmokeTest.selfEmployed(wages, wages, receipts);
        m.put(
                "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/writableTotalExpenses",
                ScheduleATy2026PdfSmokeTest.dollar(expenses));
        for (var e : m.entrySet()) {
            facts.put(e.getKey(), mapper.readValue(e.getValue(), FactTypeWithItem.class));
        }
        return facts;
    }

    /**
     * Form 8995 (2026) draft header: "Use this form if your taxable income, before your qualified business income
     * deduction, is at or below" the threshold. The 2026 draft prints (#17). Sign and submit stay blocked: there is
     * no MeF mapping. A carryforward or cooperative yes, or an unanswered question, still refuses the print through
     * its own stop. Schedule C itself prints (#239).
     */
    @Test
    void form8995TemplatePrintsAndOtherQbiStopsStillRefuse() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> facts = scheduleCReturn("20000.00", "30000.00", "0.00");
        Graph computed = fgs.getGraph(facts);
        assertEquals(Boolean.FALSE, computed.get(QBI_ABOVE_THRESHOLD_KNOCKOUT).get(), "at or below the threshold");
        assertTrue(computed.get(QBI_ABOVE_THRESHOLD_KNOCKOUT).complete());
        assertEquals(Boolean.TRUE, computed.get("/form8995Required").get());
        assertEquals(Boolean.TRUE, computed.get(FORM_8995_KNOCKOUT).get(), "submission still blocked");
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(computed), "Form 8995 template prints");
        assertEquals(Boolean.TRUE, computed.get("/flowIsKnockedOut").get(), "submission is blocked too");
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        Map<String, FactTypeWithItem> carryforward = new HashMap<>(facts);
        carryforward.put("/qbiHasPriorYearLossCarryforward", yes);
        assertEquals(
                List.of(QBI_CARRYFORWARD_KNOCKOUT, SCHEDULE_C_QBI_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(carryforward)));
        Map<String, FactTypeWithItem> cooperative = new HashMap<>(facts);
        cooperative.put("/qbiIsCooperativePatron", yes);
        assertEquals(
                List.of(QBI_COOPERATIVE_KNOCKOUT, SCHEDULE_C_QBI_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(cooperative)));
        Map<String, FactTypeWithItem> unanswered = new HashMap<>(facts);
        unanswered.remove("/qbiHasPriorYearLossCarryforward");
        Graph open = fgs.getGraph(unanswered);
        List<String> unansweredPaths = PrintRefusingKnockouts.refusingPaths(open);
        assertTrue(unansweredPaths.contains(QBI_CARRYFORWARD_KNOCKOUT), "unanswered fails closed");
        assertTrue(unansweredPaths.contains(SCHEDULE_C_QBI_KNOCKOUT), "Schedule C knockout fails closed too");
        assertFalse(unansweredPaths.contains(FORM_8995_KNOCKOUT), "the template knockout is not a print refusal");
        assertEquals(Boolean.TRUE, open.get(FORM_8995_KNOCKOUT).get(), "Form 8995 is still required");
        Graph noScheduleC = fgs.getGraph(CreditFormsTy2026PdfSmokeTest.scenarioFacts(FORM_2210_SCENARIO));
        assertEquals(Boolean.FALSE, noScheduleC.get(SCHEDULE_C_QBI_KNOCKOUT).get());
        assertTrue(noScheduleC.get(SCHEDULE_C_QBI_KNOCKOUT).complete(), "complete false without Schedule C");
    }

    /** A Schedule C loss still files Form 8995: line 18 carries the loss forward (26 U.S.C. 199A(c)(2)). */
    @Test
    void form8995LossYearPrintsWhileSubmissionStaysBlocked() throws Exception {
        Graph loss = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(scheduleCReturn("20000.00", "1000.00", "6000.00"));
        Result<Object> line18 = loss.get("/form8995Line18");
        assertTrue(line18.complete(), "line 18 complete");
        assertTrue(
                ((Number) line18.get()).doubleValue() < 0
                        || line18.get().toString().startsWith("-"),
                "a carryforward");
        assertEquals(Boolean.TRUE, loss.get("/form8995Required").get());
        assertEquals(Boolean.TRUE, loss.get(FORM_8995_KNOCKOUT).get());
        assertTrue(loss.get(FORM_8995_KNOCKOUT).complete());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(loss));
        assertEquals(Boolean.TRUE, loss.get("/flowIsKnockedOut").get());
    }

    /** No QBI: the Form 8995 knockout is complete and false, so it doesn't stop the print. */
    @Test
    void form8995KnockoutIsCompleteFalseWithoutQbi() throws Exception {
        Graph noQbi = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(CreditFormsTy2026PdfSmokeTest.scenarioFacts(FORM_2210_SCENARIO));
        assertEquals(Boolean.FALSE, noQbi.get("/form8995Required").get());
        assertEquals(Boolean.FALSE, noQbi.get(FORM_8995_KNOCKOUT).get());
        assertTrue(noQbi.get(FORM_8995_KNOCKOUT).complete(), "complete false without QBI");
        assertFalse(PrintRefusingKnockouts.refusingPaths(noQbi).contains(FORM_8995_KNOCKOUT));
    }

    @Test
    void returnsNothingWhenEveryKnockoutIsCompleteAndFalse() {
        Map<String, Result<Object>> results = Map.of("/a", complete(false), "/b", complete(false));
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(List.of("/a", "/b"), evaluator(results)));
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(List.of(), evaluator(results)));
    }

    static boolean positive(Graph graph, String path) {
        Result<Object> r = graph.get(path);
        return r.complete() && new BigDecimal(r.get().toString()).signum() > 0;
    }

    /**
     * Every backend scenario refuses exactly the knockouts its own facts call for, worked out here from the facts the
     * knockouts read: Schedule EIC when an EIC qualifying child is another person's qualifying child
     * (/scheduleEicWithoutTy2026TemplateApplies; 26 U.S.C. 152(c)(4)). A qualifying-child EIC that is not a shared
     * qualifying child prints Schedule EIC (#17). Form 8995 prints (#17) even though
     * /flowKnockoutForm8995WithoutTy2026Template still blocks submission. Form 8962 prints when
     * /needsToFileForm8962 is true (#88). A Form 8962 scenario that leaves the income-based special enrollment period
     * question unanswered still refuses through that stop. Schedule C and Schedule 3-A print (#239): a business no
     * longer refuses on its own, and Form 1040 line 27a, 28 or 29 above $0 attaches Schedule 3-A instead of refusing.
     * None has a Form 8949
     * code Q row or a PA/FL part-year return, and each knockout is complete in each, so fail-closed refuses no clean
     * return. The code Q refusal through the real print path is
     * ScheduleDForm8949PdfSmokeTest#codeQReturnIsRefusedByThePrintPath. {@link #PTC_BELOW_100_SCENARIO} also has
     * household income under 100% of the poverty line, which 26 U.S.C. 36B(c)(1)(A) requires and Form 8962 here does
     * not cover. A Form 8962 scenario that leaves the income-based special enrollment period question unanswered also
     * refuses through that stop, which fails closed (26 U.S.C. 36B(c)(3)(A)(iii)). A scenario whose Form 6251 is
     * required (Who Must File item 1) and whose /hasAmtPreferenceItems is not a complete answer refuses on
     * /flowKnockoutAmtPreferenceItemsUnanswered. Line 4 would otherwise combine lines 1b through 3 with lines 2c-3
     * omitted.
     */
    @Test
    void everyScenarioRefusesExactlyTheKnockoutsItsFactsCallFor() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        Resource[] files = new PathMatchingResourcePatternResolver().getResources("classpath:scenarios/*.json");
        assertTrue(files.length > 100, "scenarios found: " + files.length);
        int withScheduleEic = 0;
        int withSharedQc = 0;
        List<String> sharedQcScenarios = new ArrayList<>();
        List<String> scheduleEicRefused = new ArrayList<>();
        int withSchedule3A = 0;
        int printed = 0;
        int form8962Refused = 0;
        for (Resource file : files) {
            JsonNode root = mapper.readTree(file.getInputStream());
            Map<String, FactTypeWithItem> facts =
                    mapper.convertValue(root.get("facts"), new TypeReference<Map<String, FactTypeWithItem>>() {});
            Graph graph = fgs.getGraph(facts);
            List<String> expected = new ArrayList<>();
            Result<Object> schedule = graph.get("/pdfIncludeScheduleEic");
            if (schedule.complete() && Boolean.TRUE.equals(schedule.get())) {
                withScheduleEic++;
            }
            // #17: refuse only a Schedule EIC return whose qualifying child is another person's qualifying child.
            Result<Object> sharedQc = graph.get("/scheduleEicWithoutTy2026TemplateApplies");
            if (sharedQc.complete() && Boolean.TRUE.equals(sharedQc.get())) {
                assertTrue(
                        schedule.complete() && Boolean.TRUE.equals(schedule.get()),
                        file.getFilename() + " shared QC is a Schedule EIC return");
                expected.add(SCHEDULE_EIC_KNOCKOUT);
                withSharedQc++;
                sharedQcScenarios.add(file.getFilename());
            }
            Result<Object> form8962 = graph.get("/needsToFileForm8962");
            boolean files8962 = form8962.complete() && Boolean.TRUE.equals(form8962.get());
            Result<Object> guard = graph.get("/form8962NeededOrUnresolved");
            if (guard.complete() && Boolean.TRUE.equals(guard.get()) && !files8962) {
                expected.add(FORM_8962_UNRESOLVED_KNOCKOUT);
            }
            if (files8962) {
                if (PTC_BELOW_100_SCENARIO.equals(file.getFilename())) {
                    expected.add("/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl");
                }
                Result<Object> sep = graph.get(SEP_ANSWER);
                if (!sep.complete() || Boolean.TRUE.equals(sep.get())) {
                    expected.add(SEP_KNOCKOUT);
                }
                form8962Refused++;
            }
            // Form 6251 line 4 combines lines 1b through 3. An unanswered preference question is not "no".
            Result<Object> form6251 = graph.get("/form6251Required");
            Result<Object> preferenceAnswer = graph.get("/hasAmtPreferenceItems");
            if (form6251.complete() && Boolean.TRUE.equals(form6251.get()) && !preferenceAnswer.complete()) {
                expected.add(AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
            }
            if (positive(graph, "/earnedIncomeCredit")
                    || positive(graph, "/additionalCtc")
                    || positive(graph, "/americanOpportunityCredit")) {
                withSchedule3A++;
            }
            // #93 slice 3: an Illinois resident return refuses while an Illinois stop is unanswered or true.
            // Screeners that the federal scenarios never ask stay incomplete, which refuses the package.
            Result<Object> ilReturn = graph.get("/stateReturnIsIl");
            if (ilReturn.complete() && Boolean.TRUE.equals(ilReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutIl")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 4: a North Carolina resident return refuses the same way.
            Result<Object> ncReturn = graph.get("/stateReturnIsNc");
            if (ncReturn.complete() && Boolean.TRUE.equals(ncReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutNc")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 5: an Arizona resident return refuses the same way.
            Result<Object> azReturn = graph.get("/stateReturnIsAz");
            if (azReturn.complete() && Boolean.TRUE.equals(azReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutAz")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 6: a Massachusetts resident return refuses the same way.
            Result<Object> maReturn = graph.get("/stateReturnIsMa");
            if (maReturn.complete() && Boolean.TRUE.equals(maReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutMa")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 8: a Kansas resident return refuses the same way.
            Result<Object> ksReturn = graph.get("/stateReturnIsKs");
            if (ksReturn.complete() && Boolean.TRUE.equals(ksReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutKs")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 12: a New York resident return refuses while a New York stop is unanswered or true.
            Result<Object> nyReturn = graph.get("/stateReturnIsNy");
            if (nyReturn.complete() && Boolean.TRUE.equals(nyReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutNy")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 11: a New Jersey resident return refuses while a New Jersey stop is unanswered or true.
            Result<Object> njReturn = graph.get("/stateReturnIsNj");
            if (njReturn.complete() && Boolean.TRUE.equals(njReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutNj")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 14: an Oregon resident return refuses while an Oregon stop is unanswered or true.
            Result<Object> orReturn = graph.get("/stateReturnIsOr");
            if (orReturn.complete() && Boolean.TRUE.equals(orReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutOr")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 7: an Idaho resident return refuses the same way.
            Result<Object> idReturn = graph.get("/stateReturnIsId");
            if (idReturn.complete() && Boolean.TRUE.equals(idReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutId")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 15: a Louisiana resident return refuses while a Louisiana stop is unanswered or true.
            Result<Object> laReturn = graph.get("/stateReturnIsLa");
            if (laReturn.complete() && Boolean.TRUE.equals(laReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutLa")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // #93 slice 16: a California resident return refuses while a California stop is unanswered or true.
            Result<Object> caReturn = graph.get("/stateReturnIsCa");
            if (caReturn.complete() && Boolean.TRUE.equals(caReturn.get())) {
                for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                    if (!path.startsWith("/flowKnockoutCa")) {
                        continue;
                    }
                    Result<Object> knock = graph.get(path);
                    if (!(knock.complete() && Boolean.FALSE.equals(knock.get()))) {
                        expected.add(path);
                    }
                }
            }
            // refusingPaths follows FACT_PATHS. Arizona stops sit ahead of the Form 8962 stops, so an Arizona
            // scenario that also refuses on a premium tax credit is listed with the Arizona paths first.
            List<String> ordered = new ArrayList<>();
            for (String path : PrintRefusingKnockouts.FACT_PATHS) {
                if (expected.contains(path)) {
                    ordered.add(path);
                }
            }
            expected = ordered;
            assertEquals(expected, PrintRefusingKnockouts.refusingPaths(graph), file.getFilename());
            if (schedule.complete() && Boolean.TRUE.equals(schedule.get()) && !expected.isEmpty()) {
                scheduleEicRefused.add(file.getFilename() + " " + expected);
            }
            if (expected.isEmpty()) {
                printed++;
            }
        }
        assertEquals(50, withScheduleEic, "scenarios with Schedule EIC");
        // npe-form-2441-without-cdcc.json still refuses on the income-based special enrollment period question
        // (26 U.S.C. 36B(c)(3)(A)(iii)), which is independent of Schedule EIC. Arizona resident returns that attach
        // Schedule EIC also refuse while Arizona residency is unanswered.
        assertEquals(
                Set.of(
                        "cdcc-mfj-carryover-equal-income.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage]",
                        "cdcc-mfj-filer-qp-multiple-qps.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaAgeOrBlind, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage]",
                        "hoh-40k-2.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage, /flowKnockoutCaUnderpayment]",
                        "hoh-40k.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage, /flowKnockoutCaUnderpayment]",
                        "hoh-cdcc-combat-pay.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage, /flowKnockoutCaUnderpayment]",
                        "hoh-cdcc-multiple-careproviders.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage, /flowKnockoutCaUnderpayment]",
                        "mfj-30k-eitc-ctc-actc.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaAgeOrBlind, /flowKnockoutCaClaimedAsDependent, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaEarnedIncomeCredit, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage]",
                        "ticket-6256.json [/flowKnockoutCaPartYearOrNonresident, /flowKnockoutCaW2NotCalifornia, /flowKnockoutCaOtherFederalIncome, /flowKnockoutCaScheduleCaAdjustments, /flowKnockoutCaDependents, /flowKnockoutCaFilingStatus, /flowKnockoutCaItemizedDeductions, /flowKnockoutCaRentersCredit, /flowKnockoutCaUseTax, /flowKnockoutCaHealthCoverage, /flowKnockoutCaUnderpayment]",
                        "cfa-npe-01-26.json [/flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions]",
                        "cfa-xml-error-1.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyBox14, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]",
                        "cfa-xml-error-2.json [/flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions]",
                        "hoh-12k-income.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "hoh-13936-actc-eitc.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "HOH-32k-EITC.json [/flowKnockoutMaPartYearOrNonresident, /flowKnockoutMaOtherFederalIncome, /flowKnockoutMaDependentsOrQualifyingPerson, /flowKnockoutMaAgeOrBlind, /flowKnockoutMaFilingStatus, /flowKnockoutMaItemizedDeductions, /flowKnockoutMaTaxTable, /flowKnockoutMaSurtax, /flowKnockoutMaEarnedIncomeCredit, /flowKnockoutMaUseTax, /flowKnockoutMaNoFullYearMcc, /flowKnockoutMaRetirementContribution, /flowKnockoutMaScheduleHcIdentifiers]",
                        "hoh-35k-2.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]",
                        "HOH-35K-dep-credits.json [/flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions, /flowKnockoutAzFilingStatus]",
                        "hoh-35k.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]",
                        "hoh-43k-plus-interest.json [/flowKnockoutMaPartYearOrNonresident, /flowKnockoutMaOtherFederalIncome, /flowKnockoutMaDependentsOrQualifyingPerson, /flowKnockoutMaFilingStatus, /flowKnockoutMaItemizedDeductions, /flowKnockoutMaTaxTable, /flowKnockoutMaSurtax, /flowKnockoutMaEarnedIncomeCredit, /flowKnockoutMaUseTax, /flowKnockoutMaNoFullYearMcc, /flowKnockoutMaRetirementContribution, /flowKnockoutMaScheduleHcIdentifiers]",
                        "hoh-9300.json [/flowKnockoutMaPartYearOrNonresident, /flowKnockoutMaOtherFederalIncome, /flowKnockoutMaDependentsOrQualifyingPerson, /flowKnockoutMaFilingStatus, /flowKnockoutMaItemizedDeductions, /flowKnockoutMaTaxTable, /flowKnockoutMaSurtax, /flowKnockoutMaEarnedIncomeCredit, /flowKnockoutMaUseTax, /flowKnockoutMaNoFullYearMcc, /flowKnockoutMaRetirementContribution, /flowKnockoutMaScheduleHcIdentifiers]",
                        "hoh-cdcc-income-excluded.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]",
                        "hoh-cdcc.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]",
                        "hoh-self-only-eic-third-party-designee-form-9000.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "mfj-40k-eitc-ctc.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyClaimedAsDependent, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "mfj-deceased-spouse.json [/flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzAgeOrBlind, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions]",
                        "mfs-35k-cod-eitc.json [/flowKnockoutMaPartYearOrNonresident, /flowKnockoutMaOtherFederalIncome, /flowKnockoutMaDependentsOrQualifyingPerson, /flowKnockoutMaAgeOrBlind, /flowKnockoutMaFilingStatus, /flowKnockoutMaItemizedDeductions, /flowKnockoutMaTaxTable, /flowKnockoutMaSurtax, /flowKnockoutMaEarnedIncomeCredit, /flowKnockoutMaUseTax, /flowKnockoutMaNoFullYearMcc, /flowKnockoutMaRetirementContribution, /flowKnockoutMaScheduleHcIdentifiers]",
                        "npe-form-2441-without-cdcc.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment, /flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod]",
                        "qss_35K_1 dependent-signed.json [/flowKnockoutScheduleEicWithoutTy2026Template, /flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzAgeOrBlind, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions, /flowKnockoutAzSchedule1A, /flowKnockoutAzFilingStatus]",
                        "single-10k-eitc-qcs-without-ssn.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyW2NotNewYork, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyClaimedAsDependent, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "ticket-4893.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyFilingStatus, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax]",
                        "ticket-6196.json [/flowKnockoutAzPartYearOrNonresident, /flowKnockoutAzOtherFederalIncome, /flowKnockoutAzDependentsOrQualifyingPerson, /flowKnockoutAzAgeOrBlind, /flowKnockoutAzItemizedDeductions, /flowKnockoutAzCharitableContributions]",
                        "w2-with-box-14-value-set-to-0.json [/flowKnockoutNyPartYearOrNonresident, /flowKnockoutNyNycResident, /flowKnockoutNyYonkers, /flowKnockoutNyOtherStateOrLocal, /flowKnockoutNyOtherFederalIncome, /flowKnockoutNyDependents, /flowKnockoutNyItemizedDeductions, /flowKnockoutNyModifications, /flowKnockoutNyEarnedIncomeCredit, /flowKnockoutNyCreditsAndPayments, /flowKnockoutNyUseTax, /flowKnockoutNyUnderpayment]"),
                Set.copyOf(scheduleEicRefused),
                "Schedule EIC scenarios that still refuse");
        // qss_35K_1 dependent-signed.json claims the EIC for a child who is another person's qualifying child
        // (writableCouldBeQualifyingChildOfAnother and tpClaims). That is the shared-QC stop (#17).
        assertEquals(1, withSharedQc, "scenarios knocked out for a shared qualifying child");
        assertEquals(List.of("qss_35K_1 dependent-signed.json"), sharedQcScenarios);
        // #186: the screener answers complete the EIC or ACTC in mfj-11k, ticket-12386, ticket-6192-ctc and
        // ticket-6718, so those four now attach Schedule 3-A (they read incomplete before).
        assertEquals(63, withSchedule3A, "scenarios that attach Schedule 3-A");
        assertEquals(FORM_8962_SCENARIO_COUNT, form8962Refused, "scenarios with Form 8962");
        // #239: a return whose only refusal was Schedule 3-A now prints. #17: a return whose only refusal was Form
        // 8995 now prints too, and a qualifying-child EIC that is not a shared qualifying child prints Schedule EIC.
        // Of the 50 Schedule EIC scenarios, qss still refuses for a shared qualifying child and
        // npe-form-2441-without-cdcc still refuses for the special enrollment period, so 106 + 48.
        // #93 slice 3: 8862-ctc-no-letter-for-improper-claims.json is an Illinois resident return, so the unanswered
        // Illinois screeners refuse it. #93 slice 4: hsa-mfj-ticket-11914.json is a North Carolina resident return,
        // so the unanswered North Carolina screeners refuse it. #93 slice 5: an Arizona resident return refuses while
        // Arizona residency is unanswered. These thirteen otherwise printed: cfa-npe-01-26, cfa-xml-error-2,
        // HOH-35K-dep-credits, mfj-11k, mfj-15k, mfj-20k, mfj-50k-ctc-odc, mfj-deceased-spouse, ny-rejected-0126,
        // qss-12k, ticket-6192-ctc, ticket-6192-odc, and ticket-6196. qss_35K_1 dependent-signed and ptc-high-income
        // already refused. 152 minus those thirteen is 139. #93 slice 6: 29 Massachusetts resident returns that
        // previously printed now refuse, because a Form 1 stop is true or a Form 1 question is unanswered.
        // 139 minus 29 is 110. The in-scope full-year W-2 scenarios that answer those questions still print.
        // #93 slice 7 adds the Idaho stops. No packaged scenario is an Idaho resident, so 110 is unchanged.
        // #93 slice 11: nj-box-14.json is a New Jersey resident, and its New Jersey stops are true or unanswered.
        // It already refused before this slice (it has a Form 1095-A), so the count of scenarios that print stays 110.
        // #93 slice 12: 25 New York resident scenarios that previously printed now refuse, because an IT-201 stop is
        // true or an IT-201 question is unanswered. 110 minus 25 is 85. The in-scope full-year W-2 scenarios that
        // answer those questions still print.
        // #93 slice 14: ticket-11416.json is an Oregon resident. Its Oregon stops are unanswered, so it refuses.
        // 85 minus 1 is 84.
        // #93 slice 16: 22 California resident scenarios now refuse while a Form 540 stop is unanswered.
        // 84 minus 22 is 62.
        assertEquals(62, printed, "scenarios that print");
    }

    /**
     * The field-map tests' print: the public path must print, or refuse with only {@link #TEMPLATE_PENDING}
     * knockouts; the package is then filled with {@link #FIELD_MAP_CHECKS}, so every other knockout still refuses.
     */
    static byte[] printForFieldMaps(PdfService pdfService, TaxReturn taxReturn, Graph graph) throws Exception {
        List<String> refused = PrintRefusingKnockouts.refusingPaths(graph);
        assertTrue(TEMPLATE_PENDING.containsAll(refused), "refused by " + refused);
        if (!refused.isEmpty()) {
            SubmissionBlockingFactsResponseStatusException e = assertThrows(
                    SubmissionBlockingFactsResponseStatusException.class,
                    () -> pdfService.getTaxReturn("en", taxReturn, false));
            assertEquals(refused, e.getBody().getProperties().get("blockingFacts"), "the public print path refuses");
        }
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn, false, FIELD_MAP_CHECKS)) {
            return in.readAllBytes();
        }
    }

    /** The shared smoke fixture with the given facts layered on, as the Schedule SE smoke test builds it. */
    static Map<String, FactTypeWithItem> smoke(Map<String, String> extra) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root =
                mapper.readTree(new ClassPathResource("pdf-smoke/schedule-d-8949-synthetic.json").getInputStream());
        Map<String, FactTypeWithItem> facts =
                mapper.convertValue(root.get("facts"), new TypeReference<Map<String, FactTypeWithItem>>() {});
        for (var e : extra.entrySet()) {
            facts.put(e.getKey(), mapper.readValue(e.getValue(), FactTypeWithItem.class));
        }
        return facts;
    }

    /** A Schedule C return with no EIC, ACTC or AOTC: single, $170,000 wages, $30,000 Schedule C profit. */
    static Map<String, FactTypeWithItem> scheduleCOnly() throws Exception {
        return smoke(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "30000.00"));
    }

    /** A Schedule 3-A return with no Schedule C: the family scenario with group-00 test SSNs and an ACTC, no EIC. */
    static Map<String, FactTypeWithItem> schedule3AOnly() throws Exception {
        Map<String, FactTypeWithItem> facts = Ty2026PdfPackageTest.scenarioFile(
                Ty2026PdfPackageTest.FAMILY, Ty2026PdfPackageTest.CTC_FILER_SSN, true);
        Ty2026PdfPackageTest.noEitc(facts);
        // hoh-cdcc.json lives in New York. Dependents and care benefits are outside IT-201, so the federal
        // Schedule 3-A check is that return filed from Connecticut.
        return Ty2026PdfPackageTest.filedFromConnecticut(facts);
    }

    /**
     * Schedule SE lines 1a, 1b, 4b, Part II, checkbox A, and 8c. 26 U.S.C. 1402(a), 1402(a)(1), 1402(a)(8),
     * 1402(c)(1), 1402(c)(4), 1402(e), 1402(g), and 1402(l). The primary filer's lines 5a and 5b are church
     * employee income (26 U.S.C. 3121(w), 1402(a)(12), 1402(a)(14), 1402(j)) and do not refuse the print. The
     * secondary filer's church employee income is that spouse's own lines 5a and 5b and does not refuse the print. A return
     * with no self-employment income is complete false. An unanswered question while self-employment income is yes
     * refuses the print. Every stopping answer no does not. A yes on a line this tool does not compute refuses the
     * print.
     */
    @Test
    void scheduleSeOutOfScopeRefusesPrintUntilEveryQuestionIsNo() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        String ko = SCHEDULE_SE_OUT_OF_SCOPE_KNOCKOUT;

        Graph absent = fgs.getGraph(SubmissionBlockingFactsTest.golden());
        assertTrue(absent.get(ko).complete(), "no self-employment income is complete");
        assertEquals(Boolean.FALSE, absent.get(ko).get());
        assertFalse(PrintRefusingKnockouts.refusingPaths(absent).contains(ko));

        Map<String, String> openFacts =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "30000.00"));
        for (String path : List.of(
                "/hadFarmSelfEmploymentIncome",
                "/hadChurchEmployeeIncome",
                "/usesSeOptionalMethod",
                "/hasMinisterOrSeExemption",
                "/hasNotarySeExclusion",
                "/hadForm8919Wages")) {
            openFacts.remove(path);
        }
        Graph open = fgs.getGraph(smoke(openFacts));
        assertFalse(open.get(ko).complete(), "unanswered stays incomplete");
        assertTrue(PrintRefusingKnockouts.refusingPaths(open).contains(ko));

        Graph supported = fgs.getGraph(scheduleCOnly());
        assertTrue(supported.get(ko).complete());
        assertEquals(Boolean.FALSE, supported.get(ko).get());
        assertFalse(PrintRefusingKnockouts.refusingPaths(supported).contains(ko));
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(supported));
        assertEquals(Boolean.TRUE, supported.get(FORM_8995_KNOCKOUT).get(), "Form 8995 still blocks submission");

        Map<String, FactTypeWithItem> farmFacts = new HashMap<>(scheduleCOnly());
        farmFacts.put("/hadFarmSelfEmploymentIncome", yes);
        Graph farm = fgs.getGraph(farmFacts);
        assertEquals(Boolean.TRUE, farm.get(ko).get());
        assertEquals(Boolean.TRUE, farm.get("/flowIsKnockedOut").get());
        assertTrue(PrintRefusingKnockouts.refusingPaths(farm).contains(ko));

        Map<String, String> churchFacts =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "30000.00"));
        churchFacts.put("/hadChurchEmployeeIncome", ScheduleATy2026PdfSmokeTest.bool(true));
        churchFacts.put("/churchEmployeeIncome", ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        Graph church = fgs.getGraph(smoke(churchFacts));
        assertEquals(Boolean.FALSE, church.get(ko).get(), "lines 5a and 5b do not stop the return");
        assertFalse(PrintRefusingKnockouts.refusingPaths(church).contains(ko));
        assertEquals("924.00", church.get("/primaryFilerSeLine5b").get().toString());

        Map<String, String> spouseFacts =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "30000.00"));
        // selfEmployed() answers this "no" for a single filer. On a joint return it is the spouse's
        // question (26 U.S.C. 1402(j)(2)(B); 26 U.S.C. 3121(w)(1)). 2026 Instructions for Schedule SE,
        // PDF p. 2: if both spouses have self-employment income, each files a separate Schedule SE. The
        // spouse's church employee income is not the primary filer's line 5a.
        spouseFacts.remove("/hadSecondaryFilerChurchEmployeeIncome");
        spouseFacts.put(
                "/filingStatus",
                PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue("marriedFilingJointly", "/filingStatusOptions"));
        Graph spouseOpen = fgs.getGraph(smoke(spouseFacts));
        assertFalse(spouseOpen.get(ko).complete(), "an unanswered spouse question refuses the print");
        assertTrue(PrintRefusingKnockouts.refusingPaths(spouseOpen).contains(ko));

        spouseFacts.put("/hadSecondaryFilerChurchEmployeeIncome", ScheduleATy2026PdfSmokeTest.bool(true));
        spouseFacts.put("/secondaryFilerChurchEmployeeIncome", ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        Graph spouse = fgs.getGraph(smoke(spouseFacts));
        assertEquals(Boolean.FALSE, spouse.get(ko).get(), "spouse lines 5a and 5b do not stop the return");
        assertFalse(PrintRefusingKnockouts.refusingPaths(spouse).contains(ko));
        assertEquals("0.00", spouse.get("/primaryFilerSeLine5a").get().toString());
        assertEquals("1000.00", spouse.get("/secondaryFilerSeLine5a").get().toString());
        assertEquals("924.00", spouse.get("/secondaryFilerSeLine5b").get().toString());

        spouseFacts.put("/hadSecondaryFilerChurchEmployeeIncome", ScheduleATy2026PdfSmokeTest.bool(false));
        spouseFacts.put("/hadChurchEmployeeIncome", ScheduleATy2026PdfSmokeTest.bool(true));
        spouseFacts.put("/churchEmployeeIncome", ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        Graph primaryOnJoint = fgs.getGraph(smoke(spouseFacts));
        assertEquals(Boolean.FALSE, primaryOnJoint.get(ko).get());
        assertFalse(PrintRefusingKnockouts.refusingPaths(primaryOnJoint).contains(ko));
        assertEquals("1000.00", primaryOnJoint.get("/primaryFilerSeLine5a").get().toString());
        assertEquals("924.00", primaryOnJoint.get("/primaryFilerSeLine5b").get().toString());
    }

    /**
     * Notary net profit with other net earnings of $400 or more is subtracted on line 3 and does not refuse the print.
     * Notary-only income and a notary amount on a loss still refuse it. 26 U.S.C. 1402(b)(2), 1402(c)(1). 2026 draft
     * Instructions for Schedule SE, PDF p. 5, Line 2 item 2.
     */
    @Test
    void notaryWithOtherSelfEmploymentIncomePrintsAndNotaryOnlyOrALossRefuses() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        String biz = "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/notaryNetProfit";
        String ko = SCHEDULE_SE_OUT_OF_SCOPE_KNOCKOUT;

        Map<String, String> mixed =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "20000.00"));
        mixed.put(biz, ScheduleATy2026PdfSmokeTest.dollar("3000.00"));
        Graph computed = fgs.getGraph(smoke(mixed));
        assertEquals("17000.00", computed.get("/primaryFilerSeLine3").get().toString());
        assertEquals(
                "15700.00", computed.get("/primaryFilerSeNetEarnings").get().toString());
        assertEquals(Boolean.FALSE, computed.get(ko).get());
        assertFalse(PrintRefusingKnockouts.refusingPaths(computed).contains(ko));

        Map<String, String> only =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "20000.00"));
        only.put(biz, ScheduleATy2026PdfSmokeTest.dollar("20000.00"));
        Graph notaryOnly = fgs.getGraph(smoke(only));
        assertEquals(Boolean.TRUE, notaryOnly.get(ko).get());
        assertTrue(PrintRefusingKnockouts.refusingPaths(notaryOnly).contains(ko));

        Map<String, String> loss =
                new HashMap<>(ScheduleSETy2026PdfSmokeTest.selfEmployed("170000.00", "170000.00", "1000.00"));
        loss.put(
                "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/writableTotalExpenses",
                ScheduleATy2026PdfSmokeTest.dollar("2000.00"));
        loss.put(biz, ScheduleATy2026PdfSmokeTest.dollar("500.00"));
        Graph notaryLoss = fgs.getGraph(smoke(loss));
        assertEquals(
                Boolean.TRUE, notaryLoss.get("/scheduleCNotaryExceedsLine31").get());
        assertEquals(Boolean.TRUE, notaryLoss.get(ko).get());
        assertTrue(PrintRefusingKnockouts.refusingPaths(notaryLoss).contains(ko));
    }

    /**
     * #17: Form 8995 prints (2026 draft, ASN 55). #87: the same fact still blocks sign and submit because there is no
     * MeF mapping (Instructions for Form 1040 (2025) draft, PDF p. 35, "Attach whichever form you use (Form 8995 or
     * 8995-A) to your return."). Schedule C itself prints (#239). An ACTC return (2026 draft Form 1040 lines 32a-32c,
     * "attach Sch. 3-A") is not refused: Schedule 3-A prints.
     */
    @Test
    void scheduleCReturnPrintsWhileForm8995StillBlocksSubmission() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Graph business = fgs.getGraph(scheduleCOnly());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(business));
        assertEquals(Boolean.TRUE, business.get(FORM_8995_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, business.get("/flowIsKnockedOut").get(), "Form 8995 in /flowIsKnockedOut");
        assertEquals(Boolean.TRUE, business.get("/hasScheduleCBusinesses").get());
        Graph actc = fgs.getGraph(schedule3AOnly());
        assertTrue(positive(actc, "/additionalCtc"), "Form 1040 line 28 ACTC above $0");
        assertFalse(positive(actc, "/earnedIncomeCredit"), "no EIC");
        assertEquals(Boolean.TRUE, actc.get("/pdfIncludeSchedule3A").get(), "Schedule 3-A is attached");
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(actc), "Schedule 3-A does not refuse the print");
        assertEquals(Boolean.FALSE, actc.get("/flowIsKnockedOut").get());
    }

    /**
     * #89. Form 6251 (2026) draft, PDF p. 2 (form p. 1), line 4: "Combine lines 1b through 3. (If married filing
     * separately and line 4 is more than $640,200, see instructions.)" A yes to the adjustments question would print
     * lines 2c-2t, 3 and 8 blank (26 U.S.C. 55(b)(2), 56, 57). An unanswered question on a required Form 6251 is not
     * that yes stop: /flowKnockoutAmtPreferenceItems is complete false, and line 4 would still combine lines 1b
     * through 3 as if lines 2c-3 were zero. /flowKnockoutAmtPreferenceItemsUnanswered refuses that print. It stays
     * complete false when the form is not required. An MFS return over $640,200 would print line 4 without the
     * 26 U.S.C. 55(d)(2) add-back. The supported golden end-to-end scenario (synthetic data) leaves each stop complete
     * and false, so that return still prints.
     */
    @Test
    void form6251StopsRefuseThePrintAndASupportedReturnDoesNot() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Map<String, FactTypeWithItem> supported = smoke(Form6251Ty2026PdfSmokeTest.amtScenario());
        Graph printed = fgs.getGraph(supported);
        assertEquals(Boolean.TRUE, printed.get("/form6251Required").get(), "Who Must File item 1");
        assertCompleteFalse(printed, AMT_PREFERENCE_KNOCKOUT);
        assertCompleteFalse(printed, AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
        assertCompleteFalse(printed, AMT_MFS_ADD_BACK_KNOCKOUT);
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(printed), "supported AMT return prints");

        ObjectMapper mapper = new ObjectMapper();
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        Map<String, FactTypeWithItem> adjustments = new HashMap<>(supported);
        adjustments.put("/hasAmtPreferenceItems", yes);
        Graph partial = fgs.getGraph(adjustments);
        assertEquals(Boolean.TRUE, partial.get(AMT_PREFERENCE_KNOCKOUT).get());
        assertCompleteFalse(partial, AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
        assertEquals(Boolean.TRUE, partial.get("/flowIsKnockedOut").get());
        assertEquals(List.of(AMT_PREFERENCE_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(partial));

        Map<String, FactTypeWithItem> unanswered = new HashMap<>(supported);
        unanswered.remove("/hasAmtPreferenceItems");
        Graph open = fgs.getGraph(unanswered);
        assertEquals(Boolean.TRUE, open.get("/form6251Required").get(), "Who Must File item 1");
        assertFalse(open.get("/hasAmtPreferenceItems").complete(), "preference question unanswered");
        assertCompleteFalse(open, AMT_PREFERENCE_KNOCKOUT);
        assertEquals(Boolean.TRUE, open.get(AMT_PREFERENCE_UNANSWERED_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, open.get("/flowIsKnockedOut").get());
        assertEquals(List.of(AMT_PREFERENCE_UNANSWERED_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(open));

        Map<String, FactTypeWithItem> notRequired = smoke(Map.of());
        notRequired.remove("/hasAmtPreferenceItems");
        Graph low = fgs.getGraph(notRequired);
        assertEquals(Boolean.FALSE, low.get("/form6251Required").get(), "AMT is $0, so Form 6251 is not required");
        assertFalse(low.get("/hasAmtPreferenceItems").complete());
        assertCompleteFalse(low, AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
        assertFalse(PrintRefusingKnockouts.refusingPaths(low).contains(AMT_PREFERENCE_UNANSWERED_KNOCKOUT));

        Map<String, FactTypeWithItem> mfs = mfsAboveAddBack(supported);
        Graph addBack = fgs.getGraph(mfs);
        assertTrue(addBack.get("/form6251Line4").complete(), "line 4 is computed");
        assertTrue(
                new BigDecimal(addBack.get("/form6251Line4").get().toString()).compareTo(new BigDecimal("640200")) > 0,
                "line 4 is over $640,200");
        assertEquals(Boolean.TRUE, addBack.get(AMT_MFS_ADD_BACK_KNOCKOUT).get());
        assertEquals(Boolean.FALSE, addBack.get(AMT_PREFERENCE_KNOCKOUT).get());
        assertCompleteFalse(addBack, AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
        assertEquals(List.of(AMT_MFS_ADD_BACK_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(addBack));

        Map<String, FactTypeWithItem> atThreshold = new HashMap<>(mfs);
        atThreshold.put(
                "/formW2s/#959c03d1-af4a-447f-96aa-d19397048a44/writableWages",
                mapper.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.DollarWrapper\",\"item\":\"640200.00\"}",
                        FactTypeWithItem.class));
        atThreshold.put(
                "/soldCapitalAssets",
                mapper.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}",
                        FactTypeWithItem.class));
        atThreshold.put(
                "/form8949Transactions",
                mapper.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}",
                        FactTypeWithItem.class));
        Graph boundary = fgs.getGraph(atThreshold);
        assertTrue(boundary.get("/form6251Line4").complete(), "line 4 at the threshold");
        assertTrue(
                new BigDecimal(boundary.get("/form6251Line4").get().toString()).compareTo(new BigDecimal("640200"))
                        <= 0,
                "line 4 at or under $640,200: " + boundary.get("/form6251Line4").get());
        assertCompleteFalse(boundary, AMT_MFS_ADD_BACK_KNOCKOUT);
        assertFalse(PrintRefusingKnockouts.refusingPaths(boundary).contains(AMT_MFS_ADD_BACK_KNOCKOUT));
    }

    static void assertCompleteFalse(Graph graph, String path) {
        Result<Object> result = graph.get(path);
        assertTrue(result.complete(), path + " complete");
        assertEquals(Boolean.FALSE, result.get(), path);
    }

    /** The supported AMT scenario switched to married filing separately, so line 4 is over the add-back threshold. */
    static Map<String, FactTypeWithItem> mfsAboveAddBack(Map<String, FactTypeWithItem> supported) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> mfs = new HashMap<>(supported);
        mfs.put(
                "/filingStatus",
                mapper.readValue(
                        PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue(
                                "marriedFilingSeparately", "/filingStatusOptions"),
                        FactTypeWithItem.class));
        mfs.put(
                "/maritalStatus",
                mapper.readValue(
                        PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue("married", "/maritalStatusOptions"),
                        FactTypeWithItem.class));
        FactTypeWithItem yes = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        FactTypeWithItem no = mapper.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);
        mfs.put("/MFSSpouseFilingReturn", yes);
        mfs.put("/MFSLivingSpouseFilingReturn", yes);
        mfs.put("/MFSSpouseHasGrossIncome", yes);
        mfs.put("/livedTogetherAllYearWithSpouse", yes);
        mfs.put("/MFSSpouse65OrOlder", no);
        return mfs;
    }

    /**
     * A Schedule C return that is not a PA-40 prints, including Form 8995 (#17). The same business on a full-year
     * PA-40 reports federal Schedule C line 31 on PA-40 line 4 (72 P.S. §7303(a)(2); PA-40 IN (2025) p. 17, LINE 4;
     * PA-40 C (EX) 03-26). The PA unsupported-income knockout is false on that supported path when the tax-shelter
     * screener is no. This business still uses the single expense total, so /flowKnockoutPaScheduleC refuses the print
     * Form 8995 prints and still blocks submission (no MeF mapping). The UE, unsupported-items, and tax-shelter screeners are answered no;
     * unanswered, those stops stay incomplete and refuse the print. This W-2 has no box 16, so PA taxable income is $0
     * and Tax Forgiveness is still possible (72 P.S. §7304). The Schedule SP nontaxable-income screener is answered no
     * for the same reason. The federal Schedule C PDF is not the PA schedule.
     */
    @Test
    void paScheduleCReportsLine4AndRefusesOnForm8995() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        Graph notPa = fgs.getGraph(scheduleCOnly());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(notPa));
        assertEquals(Boolean.TRUE, notPa.get(FORM_8995_KNOCKOUT).get());
        assertCompleteFalse(notPa, PA_UNSUPPORTED_INCOME_KNOCKOUT);
        assertCompleteFalse(notPa, PA_SCHEDULE_C_KNOCKOUT);

        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> facts = scheduleCOnly();
        facts.put(
                "/filerResidenceAndIncomeState",
                mapper.readValue(
                        PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue("pa", "/scopedStateOptions"),
                        FactTypeWithItem.class));
        // Box 16 is required on a PA-40; scheduleCOnly's W-2 otherwise has wages with no state wages and would
        // trip /formW2s/*/paMissingStateWages.
        facts.put(
                "/formW2s/#" + ScheduleSETy2026PdfSmokeTest.W2 + "/writableStateWages",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.dollar("170000.00"), FactTypeWithItem.class));
        facts.put(
                "/paHasUnreimbursedEmployeeExpenses",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.bool(false), FactTypeWithItem.class));
        facts.put(
                "/paHasUnsupportedItems",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.bool(false), FactTypeWithItem.class));
        facts.put(
                "/paHasEstimatedInstallmentPayments",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.bool(false), FactTypeWithItem.class));
        facts.put(
                "/paHasScheduleCTaxShelter",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.bool(false), FactTypeWithItem.class));
        facts.put(
                "/paHasSpNontaxableIncome",
                mapper.readValue(ScheduleATy2026PdfSmokeTest.bool(false), FactTypeWithItem.class));
        Graph pa = fgs.getGraph(facts);
        assertEquals(Boolean.TRUE, pa.get("/stateReturnPaFiled").get());
        assertEquals(Boolean.TRUE, pa.get("/hasScheduleCBusinesses").get());
        assertEquals(Boolean.FALSE, pa.get(PA_UNSUPPORTED_INCOME_KNOCKOUT).get());
        assertTrue(pa.get(PA_UNSUPPORTED_INCOME_KNOCKOUT).complete());
        assertEquals(Boolean.TRUE, pa.get(PA_SCHEDULE_C_KNOCKOUT).get());
        assertTrue(pa.get(PA_SCHEDULE_C_KNOCKOUT).complete());
        assertCompleteFalse(pa, PA_UE_KNOCKOUT);
        assertCompleteFalse(pa, PA_UNSUPPORTED_ITEMS_KNOCKOUT);
        assertCompleteFalse(pa, PA_SP_KNOCKOUT);
        assertEquals(Boolean.TRUE, pa.get(FORM_8995_KNOCKOUT).get());
        assertEquals(List.of(PA_SCHEDULE_C_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(pa));
        // scheduleCOnly: receipts $30,000, expenses $0 → federal line 31 and PA-40 line 4 are $30,000.
        assertEquals("30000.00", pa.get("/paLine4").get().toString());
    }

    static final List<String> DIVIDEND_PRINT_KNOCKOUTS = List.of(
            DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT,
            DIVIDEND_STATE_DISTRIBUTION_KNOCKOUT,
            DIVIDEND_OVER_BASIS_KNOCKOUT,
            DIVIDEND_HOLDING_PERIOD_KNOCKOUT,
            DIVIDEND_REIT_HOLDING_PERIOD_KNOCKOUT,
            DIVIDEND_FOREIGN_TAX_KNOCKOUT,
            INTEREST_FOREIGN_TAX_KNOCKOUT,
            DIVIDEND_NOMINEE_KNOCKOUT,
            DIVIDEND_INCONSISTENT_KNOCKOUT,
            COLLECTIBLES_28_RATE_GAIN_NETTING_KNOCKOUT,
            PAB_DIVIDENDS_EXCEED_BOX_12,
            SCHEDULE_B_PART_III_PRINT_REFUSE);

    static void putJson(Map<String, FactTypeWithItem> facts, ObjectMapper mapper, String path, String json)
            throws Exception {
        facts.put(path, mapper.readValue(json, FactTypeWithItem.class));
    }

    /** Boxes 1a, 1b, 2a and 4 on the golden 1099-DIV, Part III answered "No". */
    static Map<String, FactTypeWithItem> commonDividendReturn(ObjectMapper mapper) throws Exception {
        Map<String, FactTypeWithItem> facts = SubmissionBlockingFactsTest.golden();
        String div = "/dividendReports/#" + DIVIDEND_ID;
        putJson(facts, mapper, div + "/writableCapitalGainDistributions", ScheduleATy2026PdfSmokeTest.dollar("500.00"));
        putJson(facts, mapper, div + "/writableFederalTaxWithheld", ScheduleATy2026PdfSmokeTest.dollar("40.00"));
        return facts;
    }

    /**
     * #86. Form 1040 line 3b is ordinary dividends (box 1a), line 3a is qualified dividends (box 1b), and box 2a goes
     * through the QDCG worksheet. Box 4 is line 25b. Schedule B Part II is required when line 3b is over $1,500.
     * Out-of-scope boxes stop the print. Line 7a "Yes" with question 2 unanswered stops the print and does not knock
     * the interview out. Line 8 "Yes" and Form 8938 "Yes" knock the return out. A supported line 7a "Yes" (question 2
     * answered, countries when FinCEN Form 114 is required, Form 8938 "No", line 8 "No") prints. Part III "No"
     * prints, including when ordinary dividends are exactly $1,500 and Schedule B is not required.
     */
    @Test
    void dividendCommonPathPrintsAndOutOfScopeRefuses() throws Exception {
        FactGraphService fgs = CreditFormsTy2026PdfSmokeTest.factGraphService();
        ObjectMapper mapper = new ObjectMapper();
        String div = "/dividendReports/#" + DIVIDEND_ID;
        Graph common = fgs.getGraph(commonDividendReturn(mapper));
        assertEquals("0.00", common.get(div + "/cashLiquidationDistributions").get().toString(), "box 9 blank");
        assertEquals("0.00", common.get(div + "/noncashLiquidationDistributions").get().toString(), "box 10 blank");
        assertEquals("1000000.00", common.get("/ordinaryDividends").get().toString(), "line 3b");
        assertEquals("1000000.00", common.get("/qualifiedDividends").get().toString(), "line 3a");
        assertEquals("1000000.00", common.get("/qdcgLine2").get().toString(), "QDCG line 2");
        assertEquals(
                Boolean.TRUE,
                common.get("/capitalGainDistributionsWithoutScheduleD").get());
        assertEquals("500.00", common.get("/capitalGainsOrLosses").get().toString(), "line 7a");
        assertEquals("500.00", common.get("/qdcgLine3").get().toString(), "QDCG line 3");
        assertEquals(
                "40.00", common.get("/totalDividendFederalTaxWithheld").get().toString(), "box 4");
        assertEquals(
                Boolean.TRUE,
                common.get("/requiresScheduleBForOrdinaryDividends").get());
        assertEquals(Boolean.TRUE, common.get("/requiresScheduleB").get());
        assertEquals(Boolean.TRUE, common.get("/scheduleBPartIIIAnswered").get());
        for (String path : DIVIDEND_PRINT_KNOCKOUTS) {
            assertCompleteFalse(common, path);
        }
        assertCompleteFalse(common, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(common), "supported 1099-DIV prints");
        assertEquals(Boolean.FALSE, common.get("/flowIsKnockedOut").get());

        Map<String, FactTypeWithItem> boxes = commonDividendReturn(mapper);
        putJson(boxes, mapper, div + "/hasUnsupportedBoxes", ScheduleATy2026PdfSmokeTest.bool(true));
        assertEquals(
                List.of(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(boxes)));

        // Florida golden return. Box 14 $25 is state tax withheld for a no-income-tax resident, so it stops.
        // It is not Schedule A line 5a. Boxes 2c, 9, and 10 use the same stop.
        Map<String, FactTypeWithItem> box14 = commonDividendReturn(mapper);
        putJson(box14, mapper, div + "/writableStateTaxWithheld", ScheduleATy2026PdfSmokeTest.dollar("25.00"));
        putJson(
                box14,
                mapper,
                div + "/writableState",
                "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"sameState\"],\"enumOptionsPath\":\"/incomeFormStateOptions\"}}");
        Graph box14Graph = fgs.getGraph(box14);
        assertEquals("25.00", box14Graph.get(div + "/stateTaxWithheld").get().toString());
        assertEquals(Boolean.TRUE, box14Graph.get("/dividendResidentStateHasNoIncomeTax").get());
        assertEquals(
                List.of(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(box14Graph));

        // Connecticut single. Box 14 $100 and box 15 the resident state. Connecticut has an income tax and no
        // computed return, so the print is not refused. California now computes Form 540, so an unanswered Form 540
        // would refuse this print. Federal lines match the same return without box 14.
        // The amount is not Schedule A line 5a.
        Map<String, FactTypeWithItem> nyWithout = commonDividendReturn(mapper);
        putJson(
                nyWithout,
                mapper,
                "/filerResidenceAndIncomeState",
                "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"ct\"],\"enumOptionsPath\":\"/scopedStateOptions\"}}");
        Map<String, FactTypeWithItem> nyWith = new HashMap<>(nyWithout);
        putJson(nyWith, mapper, div + "/writableStateTaxWithheld", ScheduleATy2026PdfSmokeTest.dollar("100.00"));
        putJson(
                nyWith,
                mapper,
                div + "/writableState",
                "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"sameState\"],\"enumOptionsPath\":\"/incomeFormStateOptions\"}}");
        Graph nyWithoutGraph = fgs.getGraph(nyWithout);
        Graph nyWithGraph = fgs.getGraph(nyWith);
        assertEquals("100.00", nyWithGraph.get(div + "/stateTaxWithheld").get().toString());
        assertEquals(Boolean.FALSE, nyWithGraph.get("/stateReturnComputed").get());
        assertEquals(Boolean.FALSE, nyWithGraph.get("/dividendResidentStateHasNoIncomeTax").get());
        assertEquals(Boolean.FALSE, nyWithGraph.get(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT).get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(nyWithGraph), "CT box 14 prints");
        // The same box 14 on a New York return now computes Form IT-201. Dividends are outside that slice, and box 14
        // is allowed only while the state return is not computed, so both stops refuse the print.
        Map<String, FactTypeWithItem> nyResident = new HashMap<>(nyWith);
        putJson(
                nyResident,
                mapper,
                "/filerResidenceAndIncomeState",
                "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"ny\"],\"enumOptionsPath\":\"/scopedStateOptions\"}}");
        Graph nyResidentGraph = fgs.getGraph(nyResident);
        assertEquals(Boolean.TRUE, nyResidentGraph.get("/stateReturnComputed").get());
        // Box 14 is allowed only when the state return is not computed. New York now computes IT-201, so box 14 stops.
        assertEquals(Boolean.TRUE, nyResidentGraph.get(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT).get());
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(nyResidentGraph).contains(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT),
                "1099-DIV box 14 stops a computed New York return");
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(nyResidentGraph).contains("/flowKnockoutNyOtherFederalIncome"),
                "IT-201 stops a dividend return");
        for (String line : List.of(
                "/ordinaryDividends",
                "/qualifiedDividends",
                "/totalIncome",
                "/agi",
                "/standardDeduction",
                "/taxableIncome",
                "/scheduleAStateLocalIncomeOrSalesTax")) {
            assertEquals(
                    nyWithoutGraph.get(line).get().toString(),
                    nyWithGraph.get(line).get().toString(),
                    line);
        }
        assertEquals("0.00", nyWithGraph.get("/scheduleAStateLocalIncomeOrSalesTax").get().toString());

        // Florida: box 8 "Various", box 15 "FL 123", box 16 $2,000, box 14 $0. Box 16 is not box 1a plus box 2a
        // ($1,000,000 + $500). A return that is not a computed state return still prints.
        Map<String, FactTypeWithItem> stateBoxes = commonDividendReturn(mapper);
        putJson(stateBoxes, mapper, div + "/writableForeignCountry", ScheduleATy2026PdfSmokeTest.string("Various"));
        putJson(stateBoxes, mapper, div + "/writableStateTaxWithheld", ScheduleATy2026PdfSmokeTest.dollar("0.00"));
        putJson(stateBoxes, mapper, div + "/writableStateIdNumber", ScheduleATy2026PdfSmokeTest.string("FL 123"));
        putJson(stateBoxes, mapper, div + "/writableStateDistribution", ScheduleATy2026PdfSmokeTest.dollar("2000.00"));
        Graph stateGraph = fgs.getGraph(stateBoxes);
        assertEquals("Various", stateGraph.get(div + "/foreignCountry").get().toString());
        assertEquals("0.00", stateGraph.get(div + "/stateTaxWithheld").get().toString());
        assertEquals("FL 123", stateGraph.get(div + "/stateIdNumber").get().toString());
        assertEquals("2000.00", stateGraph.get(div + "/stateDistribution").get().toString());
        assertEquals(Boolean.FALSE, stateGraph.get(DIVIDEND_STATE_DISTRIBUTION_KNOCKOUT).get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(stateGraph), "box 8 and boxes 15-16 print");

        Map<String, FactTypeWithItem> overBasis = commonDividendReturn(mapper);
        putJson(
                overBasis,
                mapper,
                div + "/writableNondividendDistributions",
                ScheduleATy2026PdfSmokeTest.dollar("10.00"));
        putJson(
                overBasis,
                mapper,
                div + "/nondividendDistributionsExceedBasis",
                ScheduleATy2026PdfSmokeTest.bool(true));
        assertEquals(
                List.of(DIVIDEND_OVER_BASIS_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(fgs.getGraph(overBasis)));

        // Box 9 $5,000 with no: at or below basis. Not income. AGI, Schedule B, and Form 8960 stay the common return.
        Map<String, FactTypeWithItem> box9 = commonDividendReturn(mapper);
        putJson(
                box9,
                mapper,
                div + "/writableCashLiquidationDistributions",
                ScheduleATy2026PdfSmokeTest.dollar("5000.00"));
        putJson(
                box9, mapper, div + "/liquidationDistributionsExceedBasis", ScheduleATy2026PdfSmokeTest.bool(false));
        Graph box9Graph = fgs.getGraph(box9);
        assertEquals("5000.00", box9Graph.get(div + "/cashLiquidationDistributions").get().toString());
        assertEquals("1000000.00", box9Graph.get("/ordinaryDividends").get().toString());
        assertEquals("1000000.00", box9Graph.get(div + "/roundedOrdinaryDividends").get().toString());
        assertEquals(common.get("/agi").get().toString(), box9Graph.get("/agi").get().toString(), "AGI unchanged");
        assertEquals(common.get("/form8960Line2").get().toString(), box9Graph.get("/form8960Line2").get().toString());
        assertEquals(common.get("/form8960Line5a").get().toString(), box9Graph.get("/form8960Line5a").get().toString());
        assertEquals(Boolean.FALSE, box9Graph.get(DIVIDEND_OVER_BASIS_KNOCKOUT).get());
        assertEquals(Boolean.FALSE, box9Graph.get(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT).get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(box9Graph), "box 9 at or below basis prints");

        // Box 10 $2,000 with yes: the excess is Form 8949 and basis is not collected, so the print stops.
        Map<String, FactTypeWithItem> box10 = commonDividendReturn(mapper);
        putJson(
                box10,
                mapper,
                div + "/writableNoncashLiquidationDistributions",
                ScheduleATy2026PdfSmokeTest.dollar("2000.00"));
        putJson(
                box10, mapper, div + "/liquidationDistributionsExceedBasis", ScheduleATy2026PdfSmokeTest.bool(true));
        Graph box10Graph = fgs.getGraph(box10);
        assertEquals("2000.00", box10Graph.get(div + "/noncashLiquidationDistributions").get().toString());
        assertEquals(Boolean.FALSE, box10Graph.get(DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT).get());
        assertEquals(
                List.of(DIVIDEND_OVER_BASIS_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(box10Graph));

        Map<String, FactTypeWithItem> holding = commonDividendReturn(mapper);
        putJson(
                holding,
                mapper,
                div + "/qualifiedDividendsHoldingPeriodNotMet",
                ScheduleATy2026PdfSmokeTest.bool(true));
        assertEquals(
                List.of(DIVIDEND_HOLDING_PERIOD_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(fgs.getGraph(holding)));

        Map<String, FactTypeWithItem> section199a = commonDividendReturn(mapper);
        putJson(
                section199a,
                mapper,
                div + "/writableSection199ADividends",
                ScheduleATy2026PdfSmokeTest.dollar("100.00"));
        putJson(
                section199a,
                mapper,
                div + "/section199ADividendsHoldingPeriodMet",
                ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(section199a, mapper, "/qbiHasPriorYearLossCarryforward", ScheduleATy2026PdfSmokeTest.bool(false));
        // Golden wages and ordinary dividends are above the Form 8995 threshold. A qualified box 5 still files
        // Form 8995, so the above-threshold stop refuses the print. /flowKnockoutScheduleCQbi stays false without
        // Schedule C. 26 U.S.C. 199A(b)(1)(B); Rev. Proc. 2025-32 §3.26.
        assertEquals(
                List.of(QBI_ABOVE_THRESHOLD_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(section199a)));

        Map<String, FactTypeWithItem> holdingNo = commonDividendReturn(mapper);
        putJson(holdingNo, mapper, div + "/writableSection199ADividends", ScheduleATy2026PdfSmokeTest.dollar("100.00"));
        putJson(
                holdingNo,
                mapper,
                div + "/section199ADividendsHoldingPeriodMet",
                ScheduleATy2026PdfSmokeTest.bool(false));
        putJson(holdingNo, mapper, "/qbiHasPriorYearLossCarryforward", ScheduleATy2026PdfSmokeTest.bool(false));
        assertEquals(
                List.of(QBI_ABOVE_THRESHOLD_KNOCKOUT, DIVIDEND_REIT_HOLDING_PERIOD_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(holdingNo)));

        Map<String, FactTypeWithItem> foreignTax = commonDividendReturn(mapper);
        putJson(foreignTax, mapper, div + "/writableForeignTaxPaid", ScheduleATy2026PdfSmokeTest.dollar("301.00"));
        putJson(foreignTax, mapper, div + "/foreignTaxElectionRequirementsMet", ScheduleATy2026PdfSmokeTest.bool(true));
        assertEquals(
                List.of(DIVIDEND_FOREIGN_TAX_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(fgs.getGraph(foreignTax)));

        // Golden box 1a and box 1b are $1,000,000. Nominee qualified $1,000 keeps line 3a equal to line 3b.
        // Nominee qualified $800 would leave line 3a $200 above line 3b, which stops.
        Map<String, FactTypeWithItem> nomineePrints = commonDividendReturn(mapper);
        putJson(nomineePrints, mapper, div + "/receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(
                nomineePrints,
                mapper,
                div + "/writableNomineeOrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(
                nomineePrints,
                mapper,
                div + "/writableNomineeQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(nomineePrints, mapper, div + "/nomineeShareOfOtherBoxes", ScheduleATy2026PdfSmokeTest.bool(false));
        Graph nomineePrinted = fgs.getGraph(nomineePrints);
        assertEquals("999000.00", nomineePrinted.get("/ordinaryDividends").get().toString(), "line 3b after nominee");
        assertEquals("999000.00", nomineePrinted.get("/qualifiedDividends").get().toString(), "line 3a after nominee");
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(nomineePrinted).contains(DIVIDEND_NOMINEE_KNOCKOUT),
                "supported nominee dividends print");

        Map<String, FactTypeWithItem> nomineeQualifiedOverOrdinary = commonDividendReturn(mapper);
        putJson(
                nomineeQualifiedOverOrdinary, mapper, div + "/receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(
                nomineeQualifiedOverOrdinary,
                mapper,
                div + "/writableNomineeOrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(
                nomineeQualifiedOverOrdinary,
                mapper,
                div + "/writableNomineeQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("800.00"));
        putJson(
                nomineeQualifiedOverOrdinary,
                mapper,
                div + "/nomineeShareOfOtherBoxes",
                ScheduleATy2026PdfSmokeTest.bool(false));
        Graph qualifiedOverOrdinary = fgs.getGraph(nomineeQualifiedOverOrdinary);
        assertEquals(
                Boolean.FALSE,
                qualifiedOverOrdinary
                        .get("/dividendReports/#" + DIVIDEND_ID + "/nomineeAmountsOverLimit")
                        .get(),
                "box limits still hold");
        assertEquals(
                List.of(DIVIDEND_NOMINEE_KNOCKOUT), PrintRefusingKnockouts.refusingPaths(qualifiedOverOrdinary));

        Map<String, FactTypeWithItem> nomineeOtherBox = commonDividendReturn(mapper);
        putJson(nomineeOtherBox, mapper, div + "/receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(
                nomineeOtherBox,
                mapper,
                div + "/writableNomineeOrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(
                nomineeOtherBox,
                mapper,
                div + "/writableNomineeQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(nomineeOtherBox, mapper, div + "/nomineeShareOfOtherBoxes", ScheduleATy2026PdfSmokeTest.bool(true));
        assertEquals(
                List.of(DIVIDEND_NOMINEE_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(nomineeOtherBox)));

        Map<String, FactTypeWithItem> nomineeOverOrdinary = commonDividendReturn(mapper);
        putJson(nomineeOverOrdinary, mapper, div + "/receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(
                nomineeOverOrdinary,
                mapper,
                div + "/writableNomineeOrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000001.00"));
        putJson(
                nomineeOverOrdinary,
                mapper,
                div + "/writableNomineeQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("0.00"));
        putJson(
                nomineeOverOrdinary, mapper, div + "/nomineeShareOfOtherBoxes", ScheduleATy2026PdfSmokeTest.bool(false));
        assertEquals(
                List.of(DIVIDEND_NOMINEE_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(nomineeOverOrdinary)));

        Map<String, FactTypeWithItem> nomineeOverQualified = commonDividendReturn(mapper);
        putJson(nomineeOverQualified, mapper, div + "/receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(
                nomineeOverQualified,
                mapper,
                div + "/writableNomineeOrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000.00"));
        putJson(
                nomineeOverQualified,
                mapper,
                div + "/writableNomineeQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1200.00"));
        putJson(
                nomineeOverQualified,
                mapper,
                div + "/nomineeShareOfOtherBoxes",
                ScheduleATy2026PdfSmokeTest.bool(false));
        assertEquals(
                List.of(DIVIDEND_NOMINEE_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(nomineeOverQualified)));

        Map<String, FactTypeWithItem> inconsistent = commonDividendReturn(mapper);
        putJson(
                inconsistent,
                mapper,
                div + "/writableQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000001.00"));
        assertEquals(
                List.of(DIVIDEND_INCONSISTENT_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(inconsistent)));

        // Boxes 2e, 2f and 6 at the parent box are already in box 1a or box 2a. 26 U.S.C. 897(a), 67(g).
        // The Florida golden return still prints, and lines 3b and 7a do not change.
        Map<String, FactTypeWithItem> portions = commonDividendReturn(mapper);
        putJson(
                portions,
                mapper,
                div + "/writableSection897OrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000000.00"));
        putJson(
                portions,
                mapper,
                div + "/writableSection897CapitalGain",
                ScheduleATy2026PdfSmokeTest.dollar("500.00"));
        putJson(
                portions,
                mapper,
                div + "/writableInvestmentExpenses",
                ScheduleATy2026PdfSmokeTest.dollar("1000000.00"));
        Graph atParent = fgs.getGraph(portions);
        assertEquals("1000000.00", atParent.get("/ordinaryDividends").get().toString(), "line 3b unchanged");
        assertEquals("500.00", atParent.get("/capitalGainsOrLosses").get().toString(), "line 7a unchanged");
        assertEquals("500.00", atParent.get("/totalCapitalGainDistributions").get().toString(), "box 2a unchanged");
        assertEquals("0.00", atParent.get("/scheduleDLine13").get().toString(), "Schedule D line 13 stays blank");
        assertCompleteFalse(atParent, DIVIDEND_INCONSISTENT_KNOCKOUT);
        assertCompleteFalse(atParent, DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT);
        assertCompleteFalse(atParent, PA_DIVIDEND_BOX6_KNOCKOUT);
        assertEquals(Boolean.FALSE, atParent.get("/flowIsKnockedOut").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(atParent), "2e, 2f and 6 at the parent box print");

        Map<String, FactTypeWithItem> box2eOver = commonDividendReturn(mapper);
        putJson(
                box2eOver,
                mapper,
                div + "/writableSection897OrdinaryDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1000001.00"));
        assertEquals(
                List.of(DIVIDEND_INCONSISTENT_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(box2eOver)));

        Map<String, FactTypeWithItem> box2fOver = commonDividendReturn(mapper);
        putJson(box2fOver, mapper, div + "/writableSection897CapitalGain", ScheduleATy2026PdfSmokeTest.dollar("501.00"));
        assertEquals(
                List.of(DIVIDEND_INCONSISTENT_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(box2fOver)));

        Map<String, FactTypeWithItem> box6Over = commonDividendReturn(mapper);
        putJson(box6Over, mapper, div + "/writableInvestmentExpenses", ScheduleATy2026PdfSmokeTest.dollar("1000001.00"));
        assertEquals(
                List.of(DIVIDEND_INCONSISTENT_KNOCKOUT),
                PrintRefusingKnockouts.refusingPaths(fgs.getGraph(box6Over)));

        Map<String, FactTypeWithItem> foreignAccount = commonDividendReturn(mapper);
        putJson(foreignAccount, mapper, "/hasForeignAccounts", ScheduleATy2026PdfSmokeTest.bool(true));
        Graph yes = fgs.getGraph(foreignAccount);
        assertEquals(Boolean.FALSE, yes.get("/scheduleBPartIIIAnswered").get());
        assertEquals(Boolean.TRUE, yes.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertCompleteFalse(yes, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertNotFlowKnockedOut(yes);
        assertEquals(List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(yes));

        Map<String, FactTypeWithItem> fbar = commonDividendReturn(mapper);
        putJson(fbar, mapper, "/hasForeignAccounts", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(fbar, mapper, "/requiredToFileFinCENForm114", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(fbar, mapper, "/foreignAccountCountryLine1", ScheduleATy2026PdfSmokeTest.string("France"));
        putJson(fbar, mapper, "/foreignAccountCountryLine2", ScheduleATy2026PdfSmokeTest.string("Japan"));
        putJson(fbar, mapper, "/foreignAccountCountriesFitOnLine7b", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(fbar, mapper, "/requiredToFileForm8938", ScheduleATy2026PdfSmokeTest.bool(false));
        Graph printed = fgs.getGraph(fbar);
        assertEquals("France", printed.get("/scheduleBLine7bCountryLine1").get());
        assertEquals("Japan", printed.get("/scheduleBLine7bCountryLine2").get());
        assertEquals(Boolean.TRUE, printed.get("/scheduleBLine7aQuestion2Yes").get());
        assertCompleteFalse(printed, SCHEDULE_B_PART_III_PRINT_REFUSE);
        assertCompleteFalse(printed, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertEquals(Boolean.FALSE, printed.get("/flowIsKnockedOut").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(printed), "7a Yes with Q2 and countries prints");

        Map<String, FactTypeWithItem> countriesFitNo = commonDividendReturn(mapper);
        putJson(countriesFitNo, mapper, "/hasForeignAccounts", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(countriesFitNo, mapper, "/requiredToFileFinCENForm114", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(countriesFitNo, mapper, "/foreignAccountCountryLine1", ScheduleATy2026PdfSmokeTest.string("France"));
        putJson(countriesFitNo, mapper, "/foreignAccountCountriesFitOnLine7b", ScheduleATy2026PdfSmokeTest.bool(false));
        Graph needStatement = fgs.getGraph(countriesFitNo);
        assertEquals(Boolean.TRUE, needStatement.get("/scheduleBPartIIIOutOfScope").get());
        assertEquals(Boolean.TRUE, needStatement.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertEquals(Boolean.TRUE, needStatement.get(SCHEDULE_B_PART_III_FLOW_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, needStatement.get("/flowIsKnockedOut").get());
        assertEquals(
                List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(needStatement));

        Map<String, FactTypeWithItem> countriesFitOpen = commonDividendReturn(mapper);
        putJson(countriesFitOpen, mapper, "/hasForeignAccounts", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(countriesFitOpen, mapper, "/requiredToFileFinCENForm114", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(countriesFitOpen, mapper, "/foreignAccountCountryLine1", ScheduleATy2026PdfSmokeTest.string("France"));
        Graph fitUnanswered = fgs.getGraph(countriesFitOpen);
        assertEquals(Boolean.FALSE, fitUnanswered.get("/scheduleBPartIIIAnswered").get());
        assertEquals(Boolean.TRUE, fitUnanswered.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertCompleteFalse(fitUnanswered, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertNotFlowKnockedOut(fitUnanswered);
        assertEquals(
                List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(fitUnanswered));

        Map<String, FactTypeWithItem> form8938 = commonDividendReturn(mapper);
        putJson(form8938, mapper, "/hasForeignAccounts", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(form8938, mapper, "/requiredToFileFinCENForm114", ScheduleATy2026PdfSmokeTest.bool(false));
        putJson(form8938, mapper, "/requiredToFileForm8938", ScheduleATy2026PdfSmokeTest.bool(true));
        Graph form8938Yes = fgs.getGraph(form8938);
        assertEquals(
                Boolean.TRUE, form8938Yes.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertEquals(
                Boolean.TRUE, form8938Yes.get(SCHEDULE_B_PART_III_FLOW_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, form8938Yes.get("/flowIsKnockedOut").get());
        assertEquals(List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(form8938Yes));

        Map<String, FactTypeWithItem> unanswered = commonDividendReturn(mapper);
        unanswered.remove("/hasForeignAccounts");
        unanswered.remove("/isForeignTrustsGrantor");
        unanswered.remove("/hasForeignTrustsTransactions");
        Graph open = fgs.getGraph(unanswered);
        assertEquals(Boolean.FALSE, open.get("/scheduleBPartIIIAnswered").get());
        assertEquals(Boolean.TRUE, open.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertCompleteFalse(open, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertNotFlowKnockedOut(open);
        assertEquals(List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(open));

        Map<String, FactTypeWithItem> under = commonDividendReturn(mapper);
        putJson(under, mapper, div + "/ordinaryDividends", ScheduleATy2026PdfSmokeTest.dollar("1500.00"));
        putJson(under, mapper, div + "/writableQualifiedDividends", ScheduleATy2026PdfSmokeTest.dollar("1500.00"));
        putJson(under, mapper, div + "/writableCapitalGainDistributions", ScheduleATy2026PdfSmokeTest.dollar("0.00"));
        under.remove("/hasForeignAccounts");
        under.remove("/isForeignTrustsGrantor");
        under.remove("/hasForeignTrustsTransactions");
        Graph atLimit = fgs.getGraph(under);
        assertEquals("1500.00", atLimit.get("/ordinaryDividends").get().toString());
        assertEquals(
                Boolean.FALSE,
                atLimit.get("/requiresScheduleBForOrdinaryDividends").get());
        assertEquals(Boolean.FALSE, atLimit.get("/scheduleBPartIIIAnswered").get());
        assertEquals(Boolean.TRUE, atLimit.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertCompleteFalse(atLimit, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertNotFlowKnockedOut(atLimit);
        assertEquals(List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(atLimit));

        Map<String, FactTypeWithItem> atLimitNoFacts = commonDividendReturn(mapper);
        putJson(atLimitNoFacts, mapper, div + "/ordinaryDividends", ScheduleATy2026PdfSmokeTest.dollar("1500.00"));
        putJson(
                atLimitNoFacts,
                mapper,
                div + "/writableQualifiedDividends",
                ScheduleATy2026PdfSmokeTest.dollar("1500.00"));
        putJson(
                atLimitNoFacts,
                mapper,
                div + "/writableCapitalGainDistributions",
                ScheduleATy2026PdfSmokeTest.dollar("0.00"));
        Graph answeredNo = fgs.getGraph(atLimitNoFacts);
        assertEquals("1500.00", answeredNo.get("/ordinaryDividends").get().toString());
        assertEquals(
                Boolean.FALSE,
                answeredNo.get("/requiresScheduleBForOrdinaryDividends").get());
        assertEquals(Boolean.TRUE, answeredNo.get("/scheduleBPartIIIAnswered").get());
        assertCompleteFalse(answeredNo, SCHEDULE_B_PART_III_PRINT_REFUSE);
        assertCompleteFalse(answeredNo, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertEquals(Boolean.FALSE, answeredNo.get("/flowIsKnockedOut").get());
        assertEquals(
                List.of(), PrintRefusingKnockouts.refusingPaths(answeredNo), "exactly $1,500 with Part III No prints");

        // Box 11 checked is not a stop. Form 8938 No prints Schedule B. Form 8938 Yes stops. Form 1099-DIV
        // (Rev. December 2027) draft, Instructions for Recipient, Box 11. 26 U.S.C. 6038D.
        Map<String, FactTypeWithItem> box11No = commonDividendReturn(mapper);
        putJson(box11No, mapper, div + "/fatcaFilingRequirement", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(box11No, mapper, "/requiredToFileForm8938", ScheduleATy2026PdfSmokeTest.bool(false));
        Graph box11Proceeds = fgs.getGraph(box11No);
        assertEquals("1000000.00", box11Proceeds.get("/ordinaryDividends").get().toString());
        assertEquals(Boolean.TRUE, box11Proceeds.get("/requiresScheduleB").get());
        assertEquals(Boolean.TRUE, box11Proceeds.get("/hasDividendFatcaFilingRequirement").get());
        assertEquals(Boolean.TRUE, box11Proceeds.get("/flowShouldAskForm8938").get());
        assertEquals(Boolean.FALSE, box11Proceeds.get("/scheduleBPartIIIOutOfScope").get());
        assertEquals(Boolean.TRUE, box11Proceeds.get("/scheduleBPartIIIAnswered").get());
        assertCompleteFalse(box11Proceeds, SCHEDULE_B_PART_III_PRINT_REFUSE);
        assertCompleteFalse(box11Proceeds, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertCompleteFalse(box11Proceeds, DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT);
        assertEquals(Boolean.FALSE, box11Proceeds.get("/flowIsKnockedOut").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(box11Proceeds), "box 11 and Form 8938 No prints");

        Map<String, FactTypeWithItem> box11Yes = commonDividendReturn(mapper);
        putJson(box11Yes, mapper, div + "/fatcaFilingRequirement", ScheduleATy2026PdfSmokeTest.bool(true));
        putJson(box11Yes, mapper, "/requiredToFileForm8938", ScheduleATy2026PdfSmokeTest.bool(true));
        Graph box11Stops = fgs.getGraph(box11Yes);
        assertEquals(Boolean.TRUE, box11Stops.get("/scheduleBPartIIIOutOfScope").get());
        assertEquals(Boolean.TRUE, box11Stops.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertEquals(Boolean.TRUE, box11Stops.get(SCHEDULE_B_PART_III_FLOW_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, box11Stops.get("/flowIsKnockedOut").get());
        assertCompleteFalse(box11Stops, DIVIDEND_UNSUPPORTED_BOXES_KNOCKOUT);
        assertEquals(List.of(SCHEDULE_B_PART_III_PRINT_REFUSE), PrintRefusingKnockouts.refusingPaths(box11Stops));

        Map<String, FactTypeWithItem> box11Open = commonDividendReturn(mapper);
        putJson(box11Open, mapper, div + "/fatcaFilingRequirement", ScheduleATy2026PdfSmokeTest.bool(true));
        Graph box11Unanswered = fgs.getGraph(box11Open);
        assertEquals(Boolean.FALSE, box11Unanswered.get("/scheduleBPartIIIAnswered").get());
        assertEquals(Boolean.FALSE, box11Unanswered.get("/scheduleBPartIIIOutOfScope").get());
        assertEquals(Boolean.TRUE, box11Unanswered.get(SCHEDULE_B_PART_III_PRINT_REFUSE).get());
        assertCompleteFalse(box11Unanswered, SCHEDULE_B_PART_III_FLOW_KNOCKOUT);
        assertNotFlowKnockedOut(box11Unanswered);

        Graph box11Unchecked = fgs.getGraph(commonDividendReturn(mapper));
        assertEquals(Boolean.FALSE, box11Unchecked.get("/hasDividendFatcaFilingRequirement").get());
        assertEquals(Boolean.FALSE, box11Unchecked.get("/flowShouldAskForm8938").get());
    }

    /** Unanswered Part III leaves /flowIsKnockedOut incomplete or false. It must not be a complete true. */
    private static void assertNotFlowKnockedOut(Graph graph) {
        Result<Object> knockedOut = graph.get("/flowIsKnockedOut");
        assertFalse(knockedOut.complete() && Boolean.TRUE.equals(knockedOut.get()), "/flowIsKnockedOut");
    }
}
