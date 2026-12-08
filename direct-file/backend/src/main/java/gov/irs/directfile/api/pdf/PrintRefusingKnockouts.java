package gov.irs.directfile.api.pdf;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;

import lombok.extern.slf4j.Slf4j;

import gov.irs.factgraph.Graph;
import gov.irs.factgraph.monads.Result;

/**
 * Knockouts that stop the printed package as well as sign and submit. {@link PdfService#getTaxReturn} builds no PDF
 * unless every one of them is complete and false, and the PDF endpoint answers 400 with every refusing path as
 * {@code blockingFacts}.
 *
 * <p>Each entry must be a {@code <BlockSubmissionOnTrue />} fact covered by {@code /flowIsKnockedOut}: an operand of
 * that fact, or a dependency of such an operand, so it is not a top-level fact. An entry that is not itself an
 * operand does not make {@code /flowIsKnockedOut} true. {@code /flowPrintRefuseScheduleBPartIII} is that case. An
 * entry that only waits for a missing template is removed once that form has a template and field map. An entry that
 * stops a return from printing a form whose lines this tool does not compute stays, even when the form itself is in
 * the package. One path per line.
 */
@Slf4j
public final class PrintRefusingKnockouts {
    /** In the order they are reported. */
    public static final List<String> FACT_PATHS = List.of(
            // Form 8949 code Q (section 1202 exclusion): section 1202 gain is 28-percent rate gain
            // (26 U.S.C. 1(h)(4)(A)(ii), 1(h)(7)) on Schedule D line 18, which needs the Schedule D Tax Worksheet.
            "/flowKnockoutForm8949CodeQ",
            // An EIC qualifying child who is also another person's qualifying child. The 26 U.S.C. 152(c)(4)
            // tie-breaker is not computed (2025 Instructions for Form 1040, p. 44; 2026 Schedule EIC draft, page 2).
            // A qualifying child who is not another person's qualifying child prints on Schedule EIC (#17).
            "/flowKnockoutScheduleEicWithoutTy2026Template",
            // PA-source pay in the nonresident period of a PA/FL part-year return: PA-40 IN (2025) p. 43, "If your
            // employer does not report, or incorrectly reports, your PA-taxable compensation, you must use PA
            // Schedule NRH to apportion your compensation". Without PA Schedule NRH the PA-40 would understate line 1a.
            // An unanswered question on a PA/FL part-year return stays incomplete and refuses the print.
            "/flowKnockoutPaNonresidentPaSourcePay",
            // PA-40 line 1b needs PA Schedule UE. PA-40 IN (2025) p. 27: "PA law only permits expenses required to
            // perform the duties of a job or profession." 72 P.S. §7303(a)(1). Yes, or an unanswered question on a
            // PA-40, refuses the print so line 1b is not left blank.
            "/flowKnockoutPaUnreimbursedEmployeeExpenses",
            // Full-year PA-40 line 3 is the sum of each spouse's Schedule B line 12, including Form 1099-DIV box 2a
            // as that spouse's line 10 (PA-40 IN (2025) p. 32 and p. 33). A part-year return with box 2a stops here,
            // including when box 1a is $0, and does not add line 10. Exempt-obligation dividends, a positive
            // nonresident-period ordinary-dividend allocation, or an unanswered allocation or exempt-obligation
            // question also refuses the print (72 P.S. §7303(a)(5)). The full-year not-joint box 2a path does not
            // stop here; it prints PA-40 B when /paScheduleBSupported is true.
            "/flowKnockoutPaDividends",
            // Form 1099-DIV box 6 on a PA-40. 2026 draft Form 1099-DIV, Instructions for Recipient, PDF p. 5: "Box 6.
            // Shows your share of expenses of a nonpublicly offered RIC, generally a nonpublicly offered mutual fund.
            // This amount is included in box 1a." 26 U.S.C. 67(g) disallows the miscellaneous itemized deduction
            // (made permanent by P.L. 119-21), so the federal lines are not reduced. No PA-40 instruction is pinned
            // for a subtraction, so a nonzero box 6 refuses the Pennsylvania return rather than guessing. A non-PA
            // return, including Florida, is complete false. $0 or blank does not stop.
            "/flowKnockoutPaDividendInvestmentExpenses",
            // PA-40 lines 7, 8, 10, 14, 16, 22 (Schedule G-L), 23 and 25, and Form REV-459B. PA-40 IN (2025)
            // pp. 19-24. Line 15 estimated installment payments are computed (p. 21, LINE 15; 72 P.S. §7325).
            // Line 18 is p. 22. Yes, an unanswered unsupported-items question, or an unanswered line 15 question
            // on a PA-40, refuses the print. Line 17 (NRK-1) stays stopped
            // with the partnership, S corporation, and estate/trust income this tool does not compute.
            "/flowKnockoutPaUnsupportedItems",
            // Income this return does not classify (1099-R, 1099-MISC, tax-exempt interest, a missing box 16, a joint
            // sale, a forfeited-interest penalty). Full-year federally supported Schedule C is PA-40 line 4; a PA/FL
            // part-year resident with Schedule C, a joint Schedule C loss, or a yes to /paHasScheduleCTaxShelter
            // (PA-40 C Form 8271 / tax shelters) still stops. Full-year Schedule E Part I net is PA-40 line 6. A
            // Schedule K-1, or Schedule E Part I income of a PA/FL part-year resident, still stops. PA-40 IN (2025)
            // p. 17, p. 18, and p. 43. Tax Reform Code of 1971 §303(a)(2), §303(a)(4). 72 P.S. §7303(a).
            "/flowKnockoutPaUnsupportedIncome",
            // Tax Forgiveness cases Schedule SP here does not compute. 72 P.S. §7304. PA-40 IN (2025) pp. 36-39.
            // When forgiveness is still possible, an unanswered nontaxable-income question stays incomplete.
            "/flowKnockoutPaSpUnsupported",
            // PA/FL part-year cases not computed: a joint return, a move date outside the tax year, or a W-2 that is
            // not PA or FL. PA-40 IN (2025) pp. 6-7 and p. 42. 72 P.S. §7302(a), §7302(b).
            "/flowKnockoutPaPartYear",
            // PA Schedule A is required and not produced. PA-40 IN (2025) p. 31. 72 P.S. §7303(a)(6).
            "/flowKnockoutPaScheduleA",
            // PA Schedule B is required when lines 2-11 (not subtotal line 6) have an amount. Complete false when the
            // full-year, not-joint taxpayer box 2a path prints PA-40 B (/paScheduleBSupported). For a full-year
            // resident, line 10 is included in PA-40 line 3 either way. Joint, spouse line 10, part-year, nominee,
            // and exempt-obligation cases stay true. Whole dollars: box 2a under $0.50 rounds to $0 and does not
            // require the schedule. PA-40 Schedule B (2025), WHO MUST COMPLETE. 72 P.S. §7303(a)(5). An unanswered
            // exempt-obligation answer, when ordinary dividends are present, or an unanswered part-year allocation
            // stays incomplete.
            "/flowKnockoutPaScheduleB",
            // PA Schedule C is required for business income. PA-40 IN (2025) p. 17, LINE 4: "You must use PA Schedule
            // C… Do not use federal Schedules C or F." False on the full-year line-item path, which prints PA-40 C.
            // True when the return is not full-year or any business still uses the single expense total. The federal
            // Schedule C PDF is not the PA schedule. 72 P.S. §7303(a)(2).
            "/flowKnockoutPaScheduleC",
            // PA Schedule D is required for any sale, exchange or disposition, including a loss. PA-40 IN (2025) p. 17
            // and PA Schedule D (2025), WHO MUST COMPLETE. 72 P.S. §7303(a)(3).
            "/flowKnockoutPaScheduleD",
            // A nonzero Schedule K-1 (Form 1041) box 3 or box 4a on a PA-40. Federal Schedule D lines 5 and 12
            // are not PA-40 line 5. PA-40 IN (2025) p. 19, LINE 7, reports estate or trust income on PA Schedule J
            // from a PA-41 Schedule RK-1, and a beneficiary cannot report a loss. PA Schedule J is not produced.
            // 72 P.S. §7303(a)(3) and §7303(a)(8). Complete false when the return is not a PA-40 or both totals
            // are zero.
            "/flowKnockoutPaK11041CapitalGain",
            // A nonzero Form 1065 box 8 or box 9a, or Form 1120-S box 7 or box 8a, on a PA-40. Federal
            // Schedule D lines 5 and 12 are not PA-40 line 5. PA uses the RK-1 and PA-40 line 5 rules.
            // PA-40 IN (2025) p. 17, LINE 5. 72 P.S. §7303(a)(3). Complete false when the return is not a
            // PA-40 or both totals are zero. A loss is nonzero and refuses the print.
            "/flowKnockoutPaK1PartIICapitalGain",
            // A nonzero Form 1065 box 4a or box 4b on a PA-40. Federal Schedule E line 28 column (k) is not
            // copied onto a PA-40 line. PA Schedule RK-1 is not produced. Same treatment as
            // /flowKnockoutPaK1PartIICapitalGain. 72 P.S. §7303. Complete false when the return is not a
            // PA-40 or both unrounded totals are zero.
            "/flowKnockoutPaK1GuaranteedPayments",
            // A nonzero Schedule K-1 (Form 1041) box 7 on any PA-40. Federal Schedule E line 33 column (d)
            // is not PA-40 line 6. PA-40 IN (2025) p. 19, LINE 7, reports estate or trust income on PA
            // Schedule J from a PA-41 Schedule RK-1, and a beneficiary cannot report a loss. PA Schedule J
            // is not produced. 72 P.S. §7303(a)(8). Complete false when the return is not a PA-40 or box 7
            // is zero.
            "/flowKnockoutPaK11041Box7",
            // #93 slice 3: Illinois stops. Each is complete false when the return is not an IL-1040, and incomplete
            // when the Illinois question is unanswered, so the PDF is not printed with the unmodeled line as zero.
            // 2026 draft IL-1040; 2025 IL-1040 instructions; 35 ILCS 5/201, 5/203, 5/204, 5/304, 5/502.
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
            // #93 slice 4: North Carolina stops. Each is complete false when the return is not a D-400, and incomplete
            // when the North Carolina question is unanswered, so the PDF is not printed with the unmodeled line as
            // zero.
            // 2025 Form D-400 and D-401, used until the 2026 form is posted. G.S. 105-153.4, 105-153.5(a)(1),
            // 105-153.7(a), 105-164.6. Rate on the filled line 15 is 3.99 percent.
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
            // #93 slice 5: Arizona stops. Each is complete false when the return is not a Form 140, and incomplete
            // when the Arizona residency question is unanswered, so the PDF is not printed with the unmodeled line as
            // zero. Derived stops are complete false when the condition is false.
            // 2025 ADOR Form 140, used until the 2026 form is posted. A.R.S. 43-1011, 43-1041. Line 46 is 2.5 percent.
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
            // #93 slice 6: Massachusetts stops. Each is complete false when the return is not a Form 1, and incomplete
            // when the Massachusetts question is unanswered, so the PDF is not printed with the unmodeled line as
            // zero. Derived stops are complete false when the condition is false.
            // 2025 Form 1 and Schedule HC, used until the 2026 forms are posted. M.G.L. c. 62, §§ 3 and 4; c. 111M,
            // § 2. Line 22 is 5 percent, or 5.85 percent when that rate is elected, rounded once.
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
            // #93 slice 7: Idaho stops. Each is complete false when the return is not a Form 40, and incomplete when
            // the Idaho question is unanswered, so the PDF is not printed with the unmodeled line as zero. Derived
            // stops are complete false when the condition is false. 2025 Form 40 (EFO00089, rev. 03-02-2026), used
            // until the 2026 form is posted. Idaho Code §§ 63-3022, 63-3024, 63-3024A, and 63-3082. Line 20 is 5.3
            // percent of Idaho taxable income over the indexed threshold, rounded once.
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
            // #93 slice 8: Kansas stops. Each is complete false when the return is not a Form K-40, and incomplete
            // when the Kansas question is unanswered, so the PDF is not printed with the unmodeled line as zero.
            // Derived stops are complete false when the condition is false. 2025 Form K-40 (rev. 8-5-25), used until
            // the 2026 form is posted. K.S.A. 79-32,110b, 79-32,119, and 79-32,121. Line 8 is line 7 times 5.58
            // percent minus the worksheet subtraction, rounded once, and only when line 7 is more than $100,000.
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
            // #93 slice 9: New Mexico stops. Each is complete false when the return is not a PIT-1, and incomplete
            // when the New Mexico question is unanswered, so the PDF is not printed with the unmodeled line as zero.
            // 2025 PIT-1 is the interim template until the 2026 form is posted. NMSA 1978 § 7-2-7 (Laws 2024, ch. 67).
            // Line 18 is the tax rate table at the row midpoint when line 17 is $100,000 or less (lo < line 17 <= hi),
            // and the page T-7 worksheet when line 17 is over $100,000. The worksheet bases are $2 under the statute.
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
            // #93 slice 10: Wisconsin stops. Each is complete false when the return is not a Form 1, and incomplete
            // when the Wisconsin question is unanswered, so the PDF is not printed with the unmodeled line as zero.
            // Derived stops are complete false when the condition is false. 2025 Form 1 is the interim template until
            // the 2026 form is posted. Wis. Stat. §§ 71.05, 71.06, and 71.07. Line 8 phases out from the band
            // midpoint. Line 12 uses the tax table midpoint below $100,000 and the page 44 worksheet at $100,000
            // or more. Line 18 is 3 percent of the lower earner's wages, capped at $16,000 of wages.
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
            // #93 slice 11: New Jersey stops. Each is complete false when the return is not an NJ-1040, and
            // incomplete when the New Jersey question is unanswered, so the PDF is not printed with the unmodeled
            // line as zero. The tax base is W-2 box 16. Line 42 under $100,000 uses the tax table at the row
            // midpoint. $100,000 or more uses the tax rate schedule. The joint band over $70,000 and not over
            // $80,000 subtracts $1,155.00, the tax table amount. N.J.S.A. 54A:2-1 and 54A:2-4. The 2025 NJ-1040
            // is the interim template until the 2026 form is posted.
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
            // #93 slice 12: New York stops. Each is complete false when the return is not an IT-201, and
            // incomplete when the New York question is unanswered, so the PDF is not printed with the unmodeled
            // line as zero. The tax base is federal AGI (line 19). Line 38 under $65,000 uses the tax table at
            // the row midpoint. $65,000 or more uses the rate schedule. The 2026 rates are Tax Law section 601
            // as amended by S.3009-C, Part B. The 2025 IT-201 is the interim template until the 2026 form is
            // posted. IT-2 repeats, two W-2 records per page, so there is no stop for a third W-2.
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
            // #93 slice 13: Form 1040ME full-year resident W-2 only. 36 M.R.S. sections 5111, 5124-C, 5126-A, and 5403.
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
            // #93 slice 14: Form OR-40 full-year resident W-2 only. ORS 316.037, 316.085, 316.680, and 316.695.
            // Chart S and Chart J, the standard deduction, the $8,750 federal tax subtraction, and the $260
            // exemption credit are the 2026 Publication OR-ESTIMATE figures. Federal AGI above the subtraction
            // phaseout start stops. The 2025 Form OR-40 is the interim template.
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
            // #93 slice 15: Form IT-540 full-year resident W-2 only. La. R.S. 47:32(A), 47:294, and 47:297.8.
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
            // #93 slice 16: Form 540 full-year resident, W-2 only. R&TC §§ 17041, 17073.5, and 17043.
            // Box 12 code W and box 16 different from box 1 stay on /flowKnockoutCaW2NotCalifornia.
            // Renter's credit eligibility stays on /flowKnockoutCaRentersCredit.
            // A California filing status that differs from federal stays on /flowKnockoutCaFilingStatus.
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
            // Form 2210 Part II box applies: Form 2210 (2026) draft, p. 1, "If box B, C, or D applies, you must figure
            // your penalty and file Form 2210." and "If box A or E applies (but not B, C, or D), file only page 1 of
            // Form 2210." There is no Form 2210 template, so the package would omit it and leave line 38 blank.
            "/flowKnockoutForm2210",
            // Form 8962 (2026) draft, PDF p. 1, line 26 to Schedule 3 line 9 and line 27 to Schedule 2 line 1a.
            // True when /form8962NeededOrUnresolved is true and /needsToFileForm8962 is not complete true: the
            // Form 1095-A return is still unresolved, or the qualifying-plan answer is yes and every Form 1095-A
            // was deleted. Either case would leave Schedule 2 line 1a and Form 1040 line 31 blank while advance
            // payments still have to be reconciled. Complete false when the 2026 draft prints
            // (/needsToFileForm8962 complete true) and when Form 8962 is not in play.
            "/flowKnockoutForm8962NeededOrUnresolved",
            // Form 8962 cases not computed here, so Form 1040 line 31 (net premium tax credit) or Schedule 2 line 1a
            // (excess advance premium tax credit repayment) would be wrong. Form 8962 (2026) draft, PDF p. 1, line 9:
            // "Yes. Skip to Part IV, Allocation of Policy Amounts, or Part V, Alternative Calculation for Year of
            // Marriage" (Treas. Reg. 1.36B-4(a)(1)(ii), 1.36B-4(b)).
            "/flowKnockoutPtcAllocationOfPolicyAmounts",
            "/flowKnockoutPtcAlternativeCalculationForYearOfMarriage",
            // 26 U.S.C. 36B(c)(1)(A): household income that "equals or exceeds 100 percent" of the poverty line.
            "/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl",
            // 26 U.S.C. 36B(c)(3)(A)(iii): fails closed while the income-based special enrollment period question or
            // the month list is unanswered. A complete month list, including all 12 months, is computed.
            "/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod",
            // 26 U.S.C. 162(l) self-employed health insurance deduction and the credit depend on each other.
            "/flowKnockoutPtcSelfEmployedHealthInsurance",
            // Instructions for Form 8962 (2025), PDF p. 8, Line 2b: Form 8814, line 4, more than $1,350 must be
            // included on Worksheet 1-2, line 1 (line 1b, the lesser of line 4 or line 5, and the child's nontaxable
            // social security). Those amounts are not computed. /form8814Included is not this stop.
            // A dependent's section 911 exclusion (26 U.S.C. 36B(d)(2)(B)(i); Form 2555, lines 45 and 50) is
            // Worksheet 1-2, line 3, and is added on Form 8962 line 2b. It is not a print refusal.
            "/flowKnockoutPtcForm8814",
            // Schedule B line 1 prints each payer in full, then a subtotal, then one subtraction. A supported nominee
            // amount prints as "Nominee Distribution". A supported accrued interest amount paid to the seller prints
            // as "Accrued Interest" (2026 draft Instructions for Schedule B, PDF p. 3 / printed p. 2, Part I Line 1).
            // A supported U.S. savings bond amount previously reported prints as "U.S. Savings Bond Interest
            // Previously Reported" (Pub. 550 (2025) PDF p. 25; 26 U.S.C. 454(a); 2026 draft Instructions PDF p. 2).
            // This path still refuses the print when the subtraction is not that supported amount: an amount greater
            // than box 1 or box 3, box 3 on a nominee or accrued form, more than one of those labels on one return,
            // a computed state return, or rows that do not fit. OID Adjustment is not collected. ABP Adjustment stays
            // on /flowKnockoutHasBonds. The path is unchanged.
            "/flowKnockoutInterestScheduleBSubtraction",
            // Schedule B line 7a question 1 Yes prints, with question 2 (FinCEN Form 114, 31 U.S.C. 5314) and
            // line 7b countries when the FBAR is required. 2026 draft Instructions for Schedule B, PDF pp. 3–4.
            // Line 8 Yes (Form 3520, 26 U.S.C. 6048), "required to file Form 8938?" Yes (26 U.S.C. 6038D),
            // and line 7b countries that do not fit (PDF p. 4: attach a separate statement) refuse the print.
            // An unanswered question 2, a blank line 7b when the FBAR is required, or an unanswered "do the
            // countries fit?" question refuses the print so those lines are not left blank. Unanswered is not
            // "No", even under $1,500. Complete false when Part III is the supported answers, including exactly
            // $1,500 with every No. Not an operand of /flowIsKnockedOut. /flowKnockoutScheduleBPartIII is this
            // fact and /scheduleBPartIIIAnswered, so only line 8 Yes, Form 8938 Yes, or countries that do not
            // fit knock the interview out.
            "/flowPrintRefuseScheduleBPartIII",
            // Schedule E Part I loss. Lines 22 and 25 (Form 8582) are not printed. 26 U.S.C. 469, 465, 461(l).
            "/flowKnockoutScheduleELoss",
            // Schedule E depreciation or vehicle expenses. Form 4562 is not printed, so line 18 is not entered as $0.
            "/flowKnockoutScheduleEDepreciation",
            // Personal use of a dwelling unit. 26 U.S.C. 280A expense allocation is not computed.
            "/flowKnockoutScheduleEPersonalUse",
            // Substantial services to renters belong on Schedule C and can be subject to self-employment tax
            // (26 U.S.C. 1402(a)(1)). Printing the profit on Schedule E would leave that tax off.
            "/flowKnockoutScheduleESubstantialServices",
            // Schedule E section 162 rental. A supported property is Form 8995 line 1 and may print. This path
            // still refuses the print for a Rev. Proc. 2019-38 safe harbor (the required statement is not
            // attached), an aggregation (Schedule B (Form 8995-A) is not attached), a loss suspended this
            // year (2026 Instructions for Form 8995 draft, PDF p. 4 and line 1(c)), or property amounts that
            // exceed the Schedule E Part I totals (26 U.S.C. 199A(c)(3)(A)(ii)). A yes with no finished
            // property stays incomplete and refuses the print. An answer of no, or no Part I income, prints.
            "/flowKnockoutScheduleETradeOrBusinessQbi",
            // Schedule E Part II. 2026 draft Instructions for Schedule E, PDF p. 11: "use Part II to report your
            // share of the partnership or S corporation income (even if not received) or loss." 2026 draft
            // Schedule E, PDF p. 4, line 41 combines line 32 into Schedule 1 line 5 (26 U.S.C. 702(a), 1366(a)).
            // The supported path (domestic partnership or S corporation, nonnegative box 1, nonnegative
            // Form 1065 boxes 8 and 9a or Form 1120-S boxes 7 and 8a, material
            // participation, no column (e) or (f), line 27 no) is complete false and may print. A capital
            // loss, foreign-source long-term capital gain, and boxes 9b, 9c, 8b, and 8c refuse the print.
            // Supported
            // Part III column (f) (nonnegative Schedule K-1 (Form 1041) box 5, plus nonpassive box 6) may
            // print on the same path. Box 5 is net investment income on Form 8960. Box 6 is not. 26 U.S.C.
            // 469(e)(1)(A); 26 U.S.C. 1411(c)(1)(A); 26 U.S.C. 1411(c)(2). A negative box 5 refuses the print.
            // Boxes 3 and 4a are Schedule D lines 5 and 12 and do not refuse this path. Boxes 4b and 4c
            // still refuse it. Nonnegative box 7 is column (d) and may print. A negative box 7 and a
            // prior-year unallowed passive loss refuse the print (2025 Instructions for Form 8582, PDF p. 1,
            // Who Must File). Box 8 is other rental income. 2026 draft Schedule K-1 (Form 1041), page 2,
            // reports "8. Other rental income" on "Schedule E, line 33, column (d) or (f)". 26 U.S.C. 469(c)(2)
            // and 469(c)(4) make a rental activity passive without regard to material participation, so a
            // nonnegative box 8 is column (d) and may print. Form 8960 line 4a includes it. A negative box 8
            // refuses the print. The path is still /flowKnockoutScheduleEPartII; this list does not change.
            // An unanswered question, or any out-of-scope K-1 (loss, passive, foreign, PTP, box 14 code A
            // that is not the supported nonfarm Form 1065 amount on Schedule SE line 2, a section 199A
            // statement, an out-of-scope estate or trust, Part IV), refuses the print. A REMIC
            // yes (Schedule Q (Form 1066)) refuses through this same path even when the K-1 answer is no.
            // Nonnegative Form 1065 box 4a (guaranteed payments for services) is line 28 column (k) and may
            // print. It is not Form 8995 line 1 (26 U.S.C. 199A(c)(4)(B)) and not Form 8960 line 4a
            // (26 U.S.C. 1411(c)(6)). Box 4b and a box 4a greater than box 14 code A refuse the print through
            // this same path. This list does not gain another Schedule E path. Asked of every filer, not only
            // after Part I.
            "/flowKnockoutScheduleEPartII",
            // More than 20 partnerships or S corporations. Line 28 prints rows A-D. Rows from E on print on one
            // continuation page. 2026 draft Instructions for Schedule E, PDF p. 10 (SHA-256 prefix 71d19faaf741cf3c):
            // attach a continuation sheet and complete the totals for lines 29a and 29b. The instructions do not set a
            // maximum. This package stops above 20. Lines 29a, 30, and 32 already include every entity. Complete false
            // when Part II is not reported, the entity list is not finished (/flowKnockoutScheduleEPartII already
            // refuses that), or the finished list has 20 or fewer.
            "/flowKnockoutScheduleEPartIIMoreThanTwenty",
            // More than 10 estates or trusts. Line 33 prints rows A and B. Rows from C on print on the same
            // continuation page. PDF p. 10: complete the totals for lines 34a and 34b. The instructions do not set a
            // maximum. This package stops above 10. Lines 34a, 35, and 37 already include every estate. Complete false
            // when Part III is not reported, the estate list is not finished (/flowKnockoutScheduleEPartII already
            // refuses that), or the finished list has 10 or fewer.
            "/flowKnockoutScheduleEPartIIIMoreThanTen",
            // Form 8995 cases this return can't compute. Form 8995 (2026) draft header: "Use this form if your taxable
            // income, before your qualified business income deduction, is at or below" the 26 U.S.C. 199A(e)(2)
            // threshold; above it Form 8995-A applies. A prior-year QBI loss carryforward (Form 8995 line 3), a
            // cooperative patron (199A(b)(7), (g)) and a mix of active and non-active businesses (199A(i)(2)) are not
            // modeled either. Each would print line 13b at a value the package can't support.
            "/flowKnockoutQbiAboveThreshold",
            "/flowKnockoutQbiPriorYearCarryforward",
            "/flowKnockoutQbiCooperativePatron",
            "/flowKnockoutQbiMixedParticipation",
            // A supported Schedule K-1 (Form 1041) box 14 code I row is neither active nor non-active.
            // 26 U.S.C. 199A(i)(2)(B). When that row exists and Form 8995 line 15 is under $400
            // (/qbiMinimumDeductionAmount), the return stops. Complete false when there is no code I row,
            // without reading line 15.
            "/flowKnockoutQbiEstateMinimumDeduction",
            // Schedule C qualified business income and Form 1065 box 14 code A on the same return. Treas.
            // Reg. 1.199A-3(b)(1)(vi) reduces QBI by the deductible part of self-employment tax attributable
            // to that trade. Form 8995 line 2 subtracts the whole deduction from Schedule C. A nonzero box
            // 14 code A is also Schedule SE line 2 (26 U.S.C. 1402(a)), so the deduction has to be split.
            // That split is not computed. Complete false when either piece is absent. The Schedule E
            // umbrella does not include this path.
            "/flowKnockoutScheduleCQbiAndK1Box14CodeA",
            // Schedule C QBI case Form 8995 here can't compute: true when any of the four stops above applies to a
            // return with Schedule C income (26 U.S.C. 199A(c)(1), (c)(3)(A)); the Schedule C knockout screen reads it.
            "/flowKnockoutScheduleCQbi",
            // More than five trades or businesses, counting Schedule C, section 162 rentals, Part II K-1
            // rows, and supported box 14 code I rows together. 2026
            // Instructions for Form 8995 draft, PDF p. 5, line 2: "If you
            // have more than five trades or businesses, attach a statement with the name and taxpayer identification
            // number of the trade(s) or business(es) and include the income and loss from those trade(s) or
            // business(es) in the total for line 2." This package does not attach that statement. Column (c) is split
            // only across lines 1(i) through 1(v), so a sixth business would be omitted while line 2 still included
            // it. Complete false when Form 8995 is not required, the business list is not finished, or the finished
            // list has five or fewer.
            "/flowKnockoutForm8995MoreThanFiveBusinesses",
            // Schedule C line this tool does not compute. Part III cost of goods sold is figured for cost or
            // lower of cost or market with line 34 no, line 42 at least zero, line 35 equal to last year's closing
            // inventory, a 3-prior-year average that does not exceed $32,000,000, and the filer not a tax shelter
            // (2026 draft Schedule C, PDF p. 3, lines 33-42 and line 4; instructions PDF p. 16; Rev. Proc. 2025-32
            // §4.30, PDF p. 23; 26 U.S.C. 448(c), 448(d)(3), 471(a), 471(c), 263A(i)). The same path still refuses
            // the print for line 33c, a line 34 change, a 3-prior-year average greater than $32,000,000, a tax
            // shelter, line 42 below zero, line 35 different from last year's closing inventory, the section 471(c)
            // no-inventory method claimed while Part III is required, or Part III filled in after a no to inventory.
            // Line 9 standard mileage for one vehicle prints (Notice 2026-10 §3; IR-2026-29; Part IV lines 43-47b).
            // The same path still refuses the print for actual expenses, more than one vehicle, five or more
            // automobiles used at the same time (Rev. Proc. 2019-46 §4.05), a prior actual-expense or MACRS or
            // section 179 or bonus method, vehicle loan interest (line 16b, Form 4562), Form 4562 otherwise required,
            // or Part IV line 47a answered no. Also line 13 depreciation (PDF p. 8, Form 4562), line 12 depletion, a
            // vehicle
            // lease on line 20a (inclusion amount, Pub. 463 ch. 4; listed property, 26 U.S.C. 280F(c) and
            // 280F(d)(4)). Machinery and equipment rent that is not a vehicle prints on line 20a and does not refuse
            // the print. Line 30 home office (2026 draft Instructions for Schedule C, i1040sc--dft.pdf, Oct 8, 2026,
            // PDF p. 12). Several simplified-method businesses in one home print when that filer's allowable square
            // feet are not more than 300 and each line 30 is $5 times that business's square feet, not more than that
            // business's line 29. On a joint return each spouse has a separate 300 square foot maximum. The same path
            // still refuses the print for Form 8829, square feet over 300 for one filer, the simplified method and
            // Form 8829 for the same filer, more than one home, or spouses who claim the same portion of the home.
            // Line 27a Form 7205, line 24b meals that
            // are not 50 percent (PDF p. 11, 26 U.S.C. 274(n)), line 26 employment credits, lines 16a and 16c
            // interest allocation (PDF p. 9), Form 4562-B amortization (PDF p. 17), a loss without material
            // participation (Form 8582, 26 U.S.C. 469) or that is not fully at risk (line 32b, Form 6198,
            // 26 U.S.C. 465). The same fact refuses the print when Schedule 1 (Form 1040), line 3 is a loss of more
            // than $128,000. That amount is Form 461, line 2. 2026 draft Instructions for Form 461, PDF p. 2, Who
            // Must File (ii): "you would report a loss of more than $128,000 on any one of Form 461, lines 1 through
            // 8." 26 U.S.C. 461(l)(1)(B): "any excess business loss of the taxpayer for the taxable year shall not be
            // allowed." Rev. Proc. 2025-32 §4.31, PDF p. 23, sets the § 461(l)(3)(A)(ii)(II) amount at $256,000
            // ($512,000 for joint returns). Schedule 1 line 8p is not computed. No path was added: this existing
            // fact is the print-refuse fact for those stops.
            // Complete false when the filer has no Schedule C, only the single expense total and Schedule 1 line 3
            // is not a loss of more than $128,000, or a supported simple Part III. An unanswered Part III question
            // stays incomplete and refuses the print.
            "/flowKnockoutScheduleCOutOfScope",
            // Schedule SE lines this tool does not compute. 2026 draft Schedule SE: lines 1a and 1b (farm and
            // Conservation Reserve Program payments; 26 U.S.C. 1402(a), 1402(a)(1)), Part II line 15 (farm optional
            // method; 1402(a), 1402(l)), checkbox A and ministry (1402(a)(8), 1402(c)(4), 1402(e), 1402(g)),
            // and line 8c (Form 8919). Notary net profit (1402(c)(1); 2026 draft Instructions for Schedule SE,
            // PDF p. 5, Line 2 item 2) is subtracted on line 3 when other net earnings are $400 or more, and
            // "Exempt—Notary" is stamped on the dotted line. A notary-only return, a notary amount on a loss,
            // and a notary amount above Schedule C line 31 still refuse the print through this fact. The primary
            // filer's lines 5a and 5b (church
            // employee income; 26 U.S.C. 3121(w)(1), 1402(a)(12), 1402(a)(14), 1402(j)(2)(B)) are computed and do not
            // refuse the print. The secondary filer's church employee income is that spouse's own lines 5a and 5b
            // and does not refuse the print. Complete false when there is no Schedule C self-employment income and no
            // nonzero Form 1065 box 14 code A, or when every stopping question is answered no. An unanswered
            // question while either applies refuses the print. On a return that is not married filing jointly the
            // spouse question is not asked. 26 U.S.C. 1402(a), 1402(b). The nonfarm optional method is the next path.
            "/flowKnockoutScheduleSEOutOfScope",
            // Nonfarm optional method (line 4b and Part II lines 16 and 17). Stops when the filer elects it and
            // Schedule K-1 (Form 1065) box 14 code A is nonzero, a filer with Schedule C activity fails the dollar
            // tests or line 17 would be less than actual net earnings, neither filer has Schedule C activity, net
            // earnings were not at least $400 in 2 of the prior 3 years, or this would be the sixth or later use.
            // 26 U.S.C. 1402(a), 1402(l). Complete false when the election is unanswered or no, so the regular
            // method still files. An unanswered election while the Schedule SE questions apply refuses the print.
            "/flowKnockoutScheduleSENonfarmOptionalMethod",
            // The same election when the method applies and the return claims the earned income credit, the
            // additional child tax credit, or the child and dependent care credit. Line 4b is not earned income.
            // 2026 draft Instructions for Form 2441, PDF p. 5, lines 4 and 5: subtract Schedule 1 line 15 from the
            // total of Schedule SE lines 3 and 4b. Not part of /scheduleCSectionIsComplete. Complete false when the
            // method does not apply, without reading the credits.
            "/flowKnockoutScheduleSENonfarmOptionalMethodCredits",
            // Form 6251 lines 2c-2f, 2h, 2i, 2k-2t, 3 and 8 are not computed. A yes leaves them blank, and line 4
            // would combine lines 1b through 3 as if those adjustments were zero. Line 2g is /form6251Line2g. Line 2j
            // is /form6251Line2j (Schedule K-1 (Form 1041) box 12 code A). Form 6251
            // (2026) draft, https://www.irs.gov/pub/irs-dft/f6251--dft.pdf, PDF p. 2 (form p. 1), line 2i: "Exercise
            // of incentive stock options (excess of AMT income over regular tax income)"; line 3: "Other adjustments,
            // including income-based related adjustments"; line 4: "Alternative minimum taxable income. Combine lines
            // 1b through 3." 26 U.S.C. 55(b)(2), 56, 57. Already BlockSubmissionOnTrue via /hasAmtPreferenceItems.
            "/flowKnockoutAmtPreferenceItems",
            // The same lines when the question is unanswered. /flowKnockoutAmtPreferenceItems is complete false
            // then, because IsComplete(/hasAmtPreferenceItems) is its first All operand, so a required Form 6251
            // would still print and line 4 would combine lines 1b through 3 as if lines 2c-2f, 2h, 2i, and 2k-3 were
            // zero. True only when /form6251Required is true (Who Must File item 1: line 7 greater than line 10, or
            // item 4 when lines 2c through 3 are negative). A complete false still prints. Instructions for Form 6251
            // (2025), https://www.irs.gov/pub/irs-pdf/i6251.pdf p. 1.
            "/flowKnockoutAmtPreferenceItemsUnanswered",
            // Married filing separately and line 4 over $640,200. Form 6251 (2026) draft, PDF p. 2 (form p. 1),
            // line 4: "(If married filing separately and line 4 is more than $640,200, see instructions.)" 26 U.S.C.
            // 55(d)(2) last sentence: "In the case of a taxpayer described in paragraph (1)(C), alternative minimum
            // taxable income shall be increased by the lesser of (i) 25 percent of the excess of alternative minimum
            // taxable income (determined without regard to this sentence) over the minimum amount of such income (as
            // so determined) for which the exemption amount under paragraph (1)(C) is zero, or (ii) such exemption
            // amount (determined without regard to this paragraph)." That add-back is not implemented. $640,200 is the
            // Rev. Proc. 2025-32 §4.10 complete phaseout amount for a married individual filing a separate return
            // (https://www.irs.gov/pub/irs-drop/rp-25-32.pdf p. 17). Printing line 4 without it understates AMTI.
            "/flowKnockoutAmtMfsAddBack",
            // Form 1099-DIV boxes this return does not compute (2c, and box 14 greater than $0 that is not the
            // supported path: no computed state return, an income-tax resident state, and box 15 the resident state).
            // Boxes 9 and 10 at or below remaining basis are not income and are not this stop. Above remaining
            // basis they are /flowKnockoutNondividendDistributionsOverBasis.
            // Box 8 is the foreign country and is not this stop when box 7 is $0 or meets 26 U.S.C. 904(j). Boxes 15
            // and 16 are not this stop when box 14 is $0. Box 2b is unrecaptured section
            // 1250 gain already inside box 2a and is Schedule D line 19. Box 2d is collectibles (28%) gain already
            // inside box 2a and is Schedule D line 18. Box 2e and box 2f are section 897 portions of box 1a and box
            // 2a (26 U.S.C. 897(a)) and are not added again. Box 6 is included in box 1a and is not deducted
            // (26 U.S.C. 67(g)). A portion larger than its parent box is
            // /flowKnockoutDividendAmountsInconsistent. A box 2d greater than $0 with a Schedule D line 7 loss or a
            // line 14 capital loss carryover is /flowKnockoutCollectibles28RateGainNetting. A nonzero box 6 on a
            // PA-40 is /flowKnockoutPaDividendInvestmentExpenses. Box 12 is Form 1040 line 2a. Box 13 is Form 6251
            // line 2g. Form 1040 instr. (2025) https://www.irs.gov/pub/irs-pdf/i1040gi.pdf p. 31, Line 7a, Exception
            // 1, requires that none of the forms have an amount in box 2c (section 1202 gain). An amount in box 2b
            // or box 2d makes Schedule D required. 26 U.S.C. 1(h)(4), 1(h)(5), 1(h)(6), 1(h)(7). Printing only box
            // 2a would drop box 2c.
            "/flowKnockoutDividendUnsupportedBoxes",
            // Box 16 entered on a state return computed here (`/stateReturnComputed`)
            // and not equal to that form's box 1a plus box 2a. That state return reads the federal amounts. A blank
            // box 16, an equal amount, and a return that is not a state return computed here (`/stateReturnComputed`)
            // (including Florida) still print.
            // Box 14 greater than $0 on the unsupported path is /flowKnockoutDividendUnsupportedBoxes.
            "/flowKnockoutDividendStateDistribution",
            // Box 3 above basis, or boxes 3, 9, and 10 together above remaining basis, is capital gain.
            // 26 U.S.C. 301(c)(3)(A); 331(a). Form 1040 instr. (2025) p. 26, Nondividend Distributions: "After you
            // get back all of your cost (or other basis), you must report these distributions as capital gains on
            // Form 8949." Pub. 550 (2025) p. 31: a liquidating distribution is not taxable until basis is recovered.
            // Basis is not collected, so the gain is not zeroed. At or below basis, boxes 9 and 10 are not reported.
            "/flowKnockoutNondividendDistributionsOverBasis",
            // Box 1b that fails the holding period is not a qualified dividend. Form 1040 instr. (2025) p. 26, Line
            // 3a, Exception. 26 U.S.C. 1(h)(11)(B)(iii). Line 3a is not reduced by a split this return does not
            // collect.
            "/flowKnockoutQualifiedDividendsHoldingPeriod",
            // Box 5 that is not a qualified REIT dividend. 26 CFR 1.199A-3(c)(2)(ii): stock held for 45 days or
            // less during the 91-day period beginning 45 days before the ex-dividend date, or a related-payment
            // obligation. 26 U.S.C. 199A(b)(1)(B). A qualified amount is Form 8995 line 6. The per-share split is
            // not collected, so a "no" is not left on line 6.
            "/flowKnockoutSection199ADividendsHoldingPeriod",
            // Box 7 foreign tax that does not meet the 26 U.S.C. 904(j) election. Form 1040 instr. (2026) draft
            // PDF p. 119, Schedule 3 Line 1: "No. See Form 1116 to find out if you can take the credit and, if you
            // can, if you have to file Form 1116." Form 1116 is not computed. The $300/$600 limit is the combined
            // box 7 and 1099-INT box 6 total. A return with no box 7 does not use this stop.
            "/flowKnockoutDividendForeignTaxPaid",
            // Box 6 foreign tax that does not meet the same 26 U.S.C. 904(j) election. Form 1040 instr. (2026) draft
            // PDF p. 119, Schedule 3 Line 1. Form 1099-INT (Rev. January 2024) PDF p. 5, Box 6. The return stops when
            // the election is no, the combined box 6 and box 7 total is over $300 ($600 on a joint return), Form 6251
            // line 7 is more than $0, or any box 6 is negative. The import gate is /interestForeignTaxReported.
            "/flowKnockoutHasForeignTaxPaid",
            // Nominee dividends that are not the Schedule B line 5 subtraction. Ordinary and qualified nominee
            // dividends print ("Nominee Distribution") and are removed from lines 3b and 3a. The return still stops
            // when a nominee share includes another box, an amount is over box 1a or box 1b, the subtraction leaves
            // remaining box 1b above remaining box 1a (line 3a is included in line 3b), any nominee amount is on a
            // computed state return, or the subtotal rows do not fit. 2026 draft Instructions for Schedule B
            // PDF p. 3 (printed p. 2), Line 5, Nominees. 1099-INT nominee interest is a separate stop.
            "/flowKnockoutDividendNominee",
            // Box 1b, box 2e, box 5, or box 6 larger than box 1a, or box 2b, box 2d, or box 2f larger than box 2a.
            // Each is a portion of that box (2026 draft Form 1099-DIV, Instructions for Recipient, PDF p. 5). Lines
            // 3a, 3b, and 7a, and Schedule D line 13, are not computed from that form. An amount equal to the parent
            // box still prints.
            "/flowKnockoutDividendAmountsInconsistent",
            // 28% Rate Gain Worksheet lines 5 and 6. A Form 1099-DIV box 2d greater than $0 with a Schedule D line 7
            // loss or a line 14 capital loss carryover. Those losses are not netted against the collectibles gain.
            // 2025 Instructions for Schedule D p. 11. 26 U.S.C. 1(h)(4), 1(h)(5).
            "/flowKnockoutCollectibles28RateGainNetting",
            // 1099-INT box 9 larger than box 8. Instructions for Form 1099-INT, box 9: "This amount is included in
            // box 8." 26 U.S.C. 57(a)(5). Form 6251 line 2g is not filed from that form.
            "/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8",
            // 1099-DIV box 13 larger than box 12. Instructions for Form 1099-DIV, box 13: "This amount is included in
            // box 12." 26 U.S.C. 57(a)(5). Form 6251 line 2g is not filed from that form.
            "/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12",
            // Washington capital gains excise. RCW 82.87.040 imposes the tax on WA long-term capital gains.
            // RCW 82.87.060(1): "A standard deduction of $250,000 per individual, or in the case of spouses or
            // domestic partners, their combined standard deduction is limited to $250,000…", indexed under RCW
            // 82.87.150 (WA DOR: "The standard deduction for 2025 is $278,000"; 2026 figure not yet published).
            // Stop when federal net long-term gain exceeds $250,000 (statutory floor; deliberately conservative
            // since the indexed amount is higher). Schedule D line 15 when Schedule D is present, otherwise
            // total capital gain distributions. Married filing jointly uses the combined amount against the same
            // single $250,000. The WA return is not produced.
            "/flowKnockoutWashingtonCapitalGainsTax");

    private PrintRefusingKnockouts() {}

    /** The {@link #FACT_PATHS} that refuse the print on the graph. */
    public static List<String> refusingPaths(Graph graph) {
        return refusingPaths(FACT_PATHS, path -> graph.get(path));
    }

    /**
     * The given paths that refuse the print, in the given order. This fails closed: only a complete false value lets
     * the package print. True (complete or placeholder), a placeholder false, no value, a path the graph does not
     * have, and an evaluation error all refuse.
     */
    static List<String> refusingPaths(List<String> paths, Function<String, Result<Object>> evaluate) {
        List<String> out = new ArrayList<>();
        for (String path : paths) {
            if (!allowsPrinting(path, evaluate)) {
                out.add(path);
            }
        }
        return out;
    }

    private static boolean allowsPrinting(String path, Function<String, Result<Object>> evaluate) {
        try {
            Result<Object> result = evaluate.apply(path);
            return result != null && result.complete() && Boolean.FALSE.equals(result.get());
        } catch (RuntimeException e) {
            // Only the path: no fact value, exception message, class name or stack trace.
            log.warn("Print-refusing knockout {} could not be evaluated", path);
            return false;
        }
    }
}
