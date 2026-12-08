package gov.irs.directfile.api.pdf;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;

import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.collectionItem;
import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.fieldsOnPages;
import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.highIncomeScenario;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.EMPTY_COLLECTION;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.FORM_8815_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.INTEREST_SUBTRACTION_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_B_PART_III_PRINT_REFUSE;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_DEPRECIATION_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_LOSS_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_PART_III_MORE_THAN_TEN_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_PART_II_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_PART_II_MORE_THAN_TWENTY_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_PERSONAL_USE_KNOCKOUT;
import static gov.irs.directfile.api.pdf.PrintRefusingKnockoutsTest.SCHEDULE_E_SUBSTANTIAL_SERVICES_KNOCKOUT;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.cents;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.collection;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generatePublicPrint;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static gov.irs.directfile.api.pdf.Schedules123Ty2026PdfSmokeTest.standardDeduction;
import static gov.irs.directfile.api.pdf.Ty2026PdfPackageTest.checked;
import static gov.irs.directfile.api.pdf.Ty2026PdfPackageTest.syntheticFiler;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #17: 2026 draft Schedule B (https://www.irs.gov/pub/irs-dft/f1040sb--dft.pdf, created 4/7/26) and Schedule E
 * (https://www.irs.gov/pub/irs-dft/f1040se--dft.pdf, created 5/6/26) end-to-end through the real PdfService, fact
 * dictionary and application.yaml for tax year 2026. Draft-based field maps: re-verify when the final forms are
 * released.
 *
 * <p>Golden end-to-end scenario (synthetic data; made-up name, test-only 900-area SSN). Schedule B: one 1099-INT of
 * $10,000, so line 2 and line 4 are $10,000 (line 3, Form 8815, is not claimed). Schedule E Part I: $12,000 rents +
 * $500 royalties − $4,000 expenses = $8,500 (26 U.S.C. 61(a)(5), 61(a)(6), 212). Wages stay at $50,000 so modified
 * AGI is under the 26 U.S.C. 1411(b) threshold and Form 8960 does not stop the return. A supported Part II K-1 of
 * $12,000 makes line 41 and Schedule 1 line 5 $20,500 (26 U.S.C. 702(a)). A supported Part III estate, box 6
 * $9,000 in column (f), makes line 37 $9,000 and, with Part I, line 41 $17,500 (26 U.S.C. 652(a), 662(a)).
 * /scheduleEHasPartIVIncome is answered no on every printable fixture. A REMIC yes refuses the print even when
 * the K-1 answer is no (26 U.S.C. 860C).
 */
class ScheduleBAndETy2026PdfSmokeTest {
    static final String W2 = Form8959Form8960Ty2026PdfSmokeTest.W2;
    static final String INT = Form8959Form8960Ty2026PdfSmokeTest.INT;
    static final String K1 = "b7e1c2a0-1111-4222-8333-444455556666";
    static final String ESTATE = "c8f2d3b1-2222-4333-8444-555566667777";
    static final String ESTATE_2 = "c8f2d3b1-2222-4333-8444-555566667778";
    static final String SB_FOOTER = "Schedule B (Form 1040) 2026";
    static final String SE_FOOTER = "Schedule E (Form 1040) 2026";
    static final String SB_TEMPLATE = "pdf/2026/IRS1040SB/en/f1040sb--dft.pdf";
    static final String SE_TEMPLATE = "pdf/2026/IRS1040SE/en/f1040se--dft.pdf";

    /** Part I only, K-1 answered no, wages $50,000, no capital-gain sales. Under the NIIT threshold. */
    static Map<String, String> partI() {
        Map<String, String> m = new HashMap<>();
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("50000.00"));
        m.put("/formW2s/#" + W2 + "/writableOasdiWages", dollar("50000.00"));
        m.put("/formW2s/#" + W2 + "/writableMedicareWages", dollar("50000.00"));
        m.put("/form8949Transactions", EMPTY_COLLECTION);
        m.put("/soldCapitalAssets", bool(false));
        standardDeduction(m);
        partIScreeners(m, "12000.00", "500.00", "4000.00");
        m.put("/scheduleEHasPartIIIncome", bool(false));
        // #257: the Part II stop is also true when the REMIC answer is yes, even if the K-1 answer is no.
        // An unanswered REMIC question leaves that stop incomplete, so a printable fixture answers it no.
        m.put("/scheduleEHasPartIIIIncome", bool(false));
        m.put("/scheduleEHasPartIVIncome", bool(false));
        return syntheticFiler(m);
    }

    static void partIScreeners(Map<String, String> m, String rents, String royalties, String expenses) {
        m.put("/hadScheduleEIncome", bool(true));
        m.put("/scheduleEWritableRents", dollar(rents));
        m.put("/scheduleEWritableRoyalties", dollar(royalties));
        m.put("/scheduleEWritableExpenses", dollar(expenses));
        m.put("/scheduleEAnyPropertyLoss", bool(false));
        m.put("/scheduleEHasDepreciation", bool(false));
        m.put("/scheduleEHasPersonalUse", bool(false));
        m.put("/scheduleEProvidesSubstantialServices", bool(false));
        m.put("/scheduleERentalIsTradeOrBusiness", bool(false));
    }

    /** Supported Part II entity: domestic, box 1 only, material participation, every other box zero. */
    static void k1(Map<String, String> m, String id, String name, String type, String box1) {
        String p = "/scheduleEK1s/#" + id + "/";
        m.put(p + "entityName", string(name));
        m.put(p + "entityType", enumValue(type, "/scheduleEK1EntityTypeOptions"));
        m.put(p + "isForeignPartnership", bool(false));
        m.put(p + "isPubliclyTradedPartnership", bool(false));
        m.put(p + "isTradingBusiness", bool(false));
        m.put(p + "box1", dollar(box1));
        m.put(p + "materiallyParticipates", bool(true));
        m.put(p + "box14CodeA", dollar("0.00"));
        m.put(p + "box14CodeAWasReduced", bool(false));
        m.put(p + "box14CodeAIsFarm", bool(false));
        m.put(p + "box14CodeANotLimitedPartnerAmount", bool(false));
        // Form 1065 box 4a is column (k) with box 1. A supported entity has boxes 4a, 4b, and 4c at zero.
        m.put(p + "form1065Box4a", dollar("0.00"));
        m.put(p + "form1065Box4b", dollar("0.00"));
        m.put(p + "form1065Box4c", dollar("0.00"));
        m.put(p + "hasQbiStatement", bool(false));
        m.put(p + "hasOtherK1Amount", bool(false));
        m.put(p + "basisComputationRequired", bool(false));
        m.put(p + "anyAmountNotAtRisk", bool(false));
        // Form 1065 boxes 5, 6a, and 6b and Form 1120-S boxes 4, 5a, and 5b are Form 1040 lines 2b, 3b, and 3a.
        // A supported entity has them at zero. 26 U.S.C. 469(e)(1)(A).
        m.put(p + "form1065Box5", dollar("0.00"));
        m.put(p + "form1065Box6a", dollar("0.00"));
        m.put(p + "form1065Box6b", dollar("0.00"));
        m.put(p + "form1120sBox4", dollar("0.00"));
        m.put(p + "form1120sBox5a", dollar("0.00"));
        m.put(p + "form1120sBox5b", dollar("0.00"));
        m.put(p + "dividendIncludesPtep", bool(false));
        m.put(p + "box5IncludesCleanRenewableEnergyBondInterest", bool(false));
        // Form 1065 boxes 8 and 9a and Form 1120-S boxes 7 and 8a are Schedule D lines 5 and 12 when
        // nonnegative. A supported entity has them at zero. A loss stops on column (e).
        m.put(p + "form1065Box8", dollar("0.00"));
        m.put(p + "form1065Box9a", dollar("0.00"));
        m.put(p + "form1120sBox7", dollar("0.00"));
        m.put(p + "form1120sBox8a", dollar("0.00"));
        m.put(p + "longTermCapitalGainIsForeignSource", bool(false));
    }

    static Map<String, String> partIIGate(Map<String, String> m) {
        m.put("/scheduleEHasPartIIIncome", bool(true));
        m.put("/scheduleEPartIILine27", bool(false));
        m.put("/scheduleEHasPartIIIIncome", bool(false));
        m.put("/scheduleEHasPartIVIncome", bool(false));
        m.put("/scheduleEK1sIsDone", bool(true));
        return m;
    }

    /** Part I $8,500 plus one supported K-1 of $12,000. Line 41 = $20,500. */
    static Map<String, String> partIAndPartII() {
        Map<String, String> m = partI();
        partIIGate(m);
        m.put("/scheduleEK1s", collection(K1));
        k1(m, K1, "Northwind Partners", "P", "12000.00");
        return m;
    }

    /** Supported Part III estate: domestic, box 6 only, material participation. Box 7 and box 8 are zero. */
    static void estate(Map<String, String> m, String id, String name, String box6) {
        String p = "/scheduleEEstates/#" + id + "/";
        m.put(p + "entityName", string(name));
        m.put(p + "isForeignBeneficiary", bool(false));
        m.put(p + "isForeignTrust", bool(false));
        m.put(p + "inconsistentTreatment", bool(false));
        m.put(p + "box1", dollar("0.00"));
        m.put(p + "box2a", dollar("0.00"));
        m.put(p + "box2b", dollar("0.00"));
        m.put(p + "box3", dollar("0.00"));
        m.put(p + "box4a", dollar("0.00"));
        m.put(p + "box5", dollar("0.00"));
        m.put(p + "box6", dollar(box6));
        m.put(p + "box7", dollar("0.00"));
        m.put(p + "box8", dollar("0.00"));
        m.put(p + "materiallyParticipates", bool(true));
        // Box 12 code A is Form 6251 line 2j. Codes B through I are a separate stop. Code J is not a stop.
        m.put(p + "box12CodeA", dollar("0.00"));
        m.put(p + "hasBox12CodesBThroughI", bool(false));
        m.put(p + "hasBox12CodeJ", bool(false));
        m.put(p + "hasOtherK1Amount", bool(false));
        m.put(p + "hasBox14CodeI", bool(false));
        m.put(p + "basisLimitApplies", bool(false));
        m.put(p + "anyAmountNotAtRisk", bool(false));
        m.put(p + "passiveDeductionOrLoss", bool(false));
        m.put(p + "hasPriorYearUnallowedPassiveLoss", bool(false));
    }

    /**
     * Part I plus {@code k1Count} Form 1065 K-1s and {@code estateCount} estates. The first six K-1 box 1 amounts are
     * $100, $200, $300, $400, $500, and $600. The first three estate box 6 amounts are $1,000, $2,000, and $3,000.
     * Further rows are $100. Part III stays no when there are no estates.
     */
    static Map<String, String> partnershipsAndEstates(int k1Count, int estateCount) {
        Map<String, String> m = partI();
        partIIGate(m);
        if (k1Count == 0) {
            m.put("/scheduleEK1s", EMPTY_COLLECTION);
        } else {
            String[] ids = new String[k1Count];
            for (int i = 0; i < k1Count; i++) {
                ids[i] = String.format("e1000000-0000-4000-8000-%012d", i + 1);
            }
            m.put("/scheduleEK1s", collection(ids));
            String[] names = {
                "Alpha Partners",
                "Bravo Partners",
                "Charlie Partners",
                "Delta Partners",
                "Echo Partners",
                "Foxtrot Partners"
            };
            int[] box1 = {100, 200, 300, 400, 500, 600};
            for (int i = 0; i < k1Count; i++) {
                String name = i < names.length ? names[i] : "Partner " + (i + 1);
                String amount = (i < box1.length ? box1[i] : 100) + ".00";
                k1(m, ids[i], name, "P", amount);
            }
        }
        if (estateCount > 0) {
            m.put("/scheduleEHasPartIIIIncome", bool(true));
            m.put("/scheduleEEstatesIsDone", bool(true));
            String[] ids = new String[estateCount];
            for (int i = 0; i < estateCount; i++) {
                ids[i] = String.format("c8f2d3b1-2222-4333-8444-%012d", i + 1);
            }
            m.put("/scheduleEEstates", collection(ids));
            String[] names = {"Harbor Trust", "Inlet Trust", "Jetty Trust"};
            int[] box6 = {1000, 2000, 3000};
            for (int i = 0; i < estateCount; i++) {
                String name = i < names.length ? names[i] : "Trust " + (i + 1);
                String amount = (i < box6.length ? box6[i] : 100) + ".00";
                estate(m, ids[i], name, amount);
            }
        }
        return m;
    }

    /** Part I $8,500 plus one supported estate, box 6 $9,000. Line 41 = $17,500. */
    static Map<String, String> partIAndPartIII() {
        Map<String, String> m = partI();
        partIIGate(m);
        m.put("/scheduleEHasPartIIIIncome", bool(true));
        m.put("/scheduleEEstatesIsDone", bool(true));
        m.put("/scheduleEK1s", EMPTY_COLLECTION);
        m.put("/scheduleEEstates", collection(ESTATE));
        estate(m, ESTATE, "Harbor Trust", "9000.00");
        return m;
    }

    static void amount(Map<String, String> f, String suffix, long dollars, String line) {
        String v = ScheduleSETy2026PdfSmokeTest.value(f, suffix);
        assertFalse(v.isEmpty(), line + " printed");
        assertEquals(dollars * 100, cents(v), line);
    }

    static void blank(Map<String, String> f, String suffix, String line) {
        ScheduleSETy2026PdfSmokeTest.blank(f, suffix, line);
    }

    static void refuses(Map<String, String> facts, String knockout) throws Exception {
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(facts));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(List.of(knockout), e.getBody().getProperties().get("blockingFacts"));
    }

    @Test
    void scheduleBPrintsThe2026DraftAndLeavesUnsupportedLinesBlank() throws Exception {
        Map<String, String> m = syntheticFiler(standardDeduction(highIncomeScenario()));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertFalse(sb.isEmpty(), "Schedule B printed");
            assertTrue(
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_01[0]")
                            .toUpperCase()
                            .contains("EXAMPLETON"),
                    "name");
            assertEquals(
                    "Synthetic Savings Bank",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_03[0]").trim());
            amount(sb, "f1_04[0]", 10000, "line 1");
            amount(sb, "f1_31[0]", 10000, "line 2");
            amount(sb, "f1_33[0]", 10000, "line 4 = line 2 (line 3 not claimed)");
            blank(sb, "f1_32[0]", "line 3 Form 8815");
            assertFalse(checked(sb, "c1_1[0]"), "7a Yes");
            assertTrue(checked(sb, "c1_1[1]"), "7a No");
            blank(sb, "c1_2[0]", "7a question 2 Yes stays blank when line 7a is No");
            blank(sb, "c1_2[1]", "7a question 2 No stays blank when line 7a is No");
            blank(sb, "f1_65[0]", "7b country");
            blank(sb, "f1_66[0]", "7b country line 2");
            assertFalse(checked(sb, "c1_3[0]"), "line 8 Yes");
            assertTrue(checked(sb, "c1_3[1]"), "line 8 No");
            String text = new PDFTextStripper().getText(doc);
            assertTrue(text.contains(SB_FOOTER), "2026 Schedule B");
            assertFalse(text.contains("Schedule B (Form 1040) 2024"), "TY2026 does not print the 2024 Schedule B");
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
    }

    /**
     * FL, one 1099-DIV: box 1a $3,000, box 1b $2,000, nominee ordinary $1,000, nominee qualified $800. Schedule B
     * line 5 lists the payer, then Subtotal, then Nominee Distribution. Line 6 and Form 1040 line 3b are $2,000.
     * Line 3a is $1,200. 2026 draft Instructions for Schedule B, PDF p. 3 (printed p. 2), Line 5, Nominees.
     */
    @Test
    void scheduleBPrintsNomineeDistributionAndReducesLines3aAnd3b() throws Exception {
        Map<String, String> m = partI();
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableOasdiWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableMedicareWages", dollar("60000.00"));
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        String div = "d1e2f3a4-1111-4222-8333-444455556601";
        m.put("/dividendReports", collection(div));
        m.put("/dividendReportsIsDone", bool(true));
        String p = "/dividendReports/#" + div + "/";
        m.put(p + "filer", collectionItem(W2));
        m.put(p + "payer", string("Index Fund Co"));
        m.put(p + "ordinaryDividends", dollar("3000.00"));
        m.put(p + "writableQualifiedDividends", dollar("2000.00"));
        m.put(p + "qualifiedDividendsHoldingPeriodNotMet", bool(false));
        m.put(p + "hasUnsupportedBoxes", bool(false));
        m.put(p + "receivedAsNominee", bool(true));
        m.put(p + "writableNomineeOrdinaryDividends", dollar("1000.00"));
        m.put(p + "writableNomineeQualifiedDividends", dollar("800.00"));
        m.put(p + "nomineeShareOfOtherBoxes", bool(false));
        m.put(p + "hasSeenLastAvailableScreen", bool(true));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertEquals(
                    "Index Fund Co",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_34[0]").trim());
            amount(sb, "f1_35[0]", 3000, "line 5 payer");
            assertEquals(
                    "Subtotal",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_36[0]").trim());
            amount(sb, "f1_37[0]", 3000, "line 5 subtotal");
            assertEquals(
                    "Nominee Distribution",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_38[0]").trim());
            String nomineeAmount = ScheduleSETy2026PdfSmokeTest.value(sb, "f1_39[0]");
            assertTrue(nomineeAmount.contains("("), "Nominee Distribution is in parentheses: " + nomineeAmount);
            assertEquals(100000, cents(nomineeAmount), "Nominee Distribution $1,000");
            amount(sb, "f1_64[0]", 2000, "line 6");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "f1_60[0]", 1200, "line 3a");
            amount(f1040, "f1_61[0]", 2000, "line 3b");
        }
    }

    /**
     * FL, one 1099-INT: box 1 $2,000, nominee $500. Schedule B line 1 lists the payer, then Subtotal, then Nominee
     * Distribution. Line 2 and Form 1040 line 2b are $1,500. 2026 draft Instructions for Schedule B, PDF p. 2
     * (printed p. 1), Line 1, Nominees.
     */
    @Test
    void scheduleBPrintsNomineeInterestDistributionAndReducesLine2b() throws Exception {
        Map<String, String> m = partI();
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        m.put("/interestReports", collection(INT));
        String p = "/interestReports/#" + INT + "/";
        m.put(p + "payer", string("First National"));
        m.put(p + "filer", collectionItem(W2));
        m.put(p + "has1099", bool(true));
        m.put(p + "writable1099Amount", dollar("2000.00"));
        m.put(p + "writableInterestOnGovernmentBonds", dollar("0.00"));
        m.put(p + "receivedAsNominee", bool(true));
        m.put(p + "writableNomineeInterest", dollar("500.00"));
        m.put(p + "hasSeenLastAvailableScreen", bool(true));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertEquals(
                    "First National",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_03[0]").trim());
            amount(sb, "f1_04[0]", 2000, "line 1 payer");
            assertEquals(
                    "Subtotal", ScheduleSETy2026PdfSmokeTest.value(sb, "f1_05[0]").trim());
            amount(sb, "f1_06[0]", 2000, "line 1 subtotal");
            assertEquals(
                    "Nominee Distribution",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_07[0]").trim());
            String nomineeAmount = ScheduleSETy2026PdfSmokeTest.value(sb, "f1_08[0]");
            assertTrue(nomineeAmount.contains("("), "Nominee Distribution is in parentheses: " + nomineeAmount);
            assertEquals(50000, cents(nomineeAmount), "Nominee Distribution $500");
            amount(sb, "f1_31[0]", 1500, "line 2");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "f1_59[0]", 1500, "line 2b");
        }
    }

    /**
     * FL, one 1099-INT: box 1 $2,000, accrued interest paid to the seller $500. Schedule B line 1 lists the payer,
     * then Subtotal, then Accrued Interest. Line 2 and Form 1040 line 2b are $1,500. 2026 draft Instructions for
     * Schedule B https://www.irs.gov/pub/irs-dft/i1040sb--dft.pdf (SHA-256
     * 94d34f2eae6ff134bb31b8ba9d5f52961b44e029b1dec2b39db6b62ca5a6a57b) PDF p. 3 (printed p. 2), Part I, Line 1,
     * Accrued interest.
     */
    @Test
    void scheduleBPrintsAccruedInterestAndReducesLine2b() throws Exception {
        Map<String, String> m = partI();
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        m.put("/interestReports", collection(INT));
        String p = "/interestReports/#" + INT + "/";
        m.put(p + "payer", string("First National"));
        m.put(p + "filer", collectionItem(W2));
        m.put(p + "has1099", bool(true));
        m.put(p + "writable1099Amount", dollar("2000.00"));
        m.put(p + "writableInterestOnGovernmentBonds", dollar("0.00"));
        m.put(p + "receivedAsNominee", bool(false));
        m.put(p + "paidAccruedInterest", bool(true));
        m.put(p + "writableAccruedInterest", dollar("500.00"));
        m.put(p + "hasSeenLastAvailableScreen", bool(true));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertEquals(
                    "First National",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_03[0]").trim());
            amount(sb, "f1_04[0]", 2000, "line 1 payer");
            assertEquals(
                    "Subtotal", ScheduleSETy2026PdfSmokeTest.value(sb, "f1_05[0]").trim());
            amount(sb, "f1_06[0]", 2000, "line 1 subtotal");
            assertEquals(
                    "Accrued Interest",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_07[0]").trim());
            String accruedAmount = ScheduleSETy2026PdfSmokeTest.value(sb, "f1_08[0]");
            assertTrue(accruedAmount.contains("("), "Accrued Interest is in parentheses: " + accruedAmount);
            assertEquals(50000, cents(accruedAmount), "Accrued Interest $500");
            amount(sb, "f1_31[0]", 1500, "line 2");
            amount(sb, "f1_33[0]", 1500, "line 4");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "f1_59[0]", 1500, "line 2b");
        }
    }

    /**
     * FL single. Bank 1099-INT box 1 $1,000. Treasury 1099-INT box 3 $2,400 with $1,600 previously reported. Schedule
     * B subtotal $3,400, then "U.S. Savings Bond Interest Previously Reported" ($1,600). Line 2, line 4, and Form 1040
     * line 2b are $1,800. Line 2a is unchanged. Pub. 550 (2025) https://www.irs.gov/pub/irs-pdf/p550.pdf PDF p. 25.
     * 26 U.S.C. 454(a). 2026 draft Instructions for Schedule B https://www.irs.gov/pub/irs-dft/i1040sb--dft.pdf PDF p. 2
     * (printed p. 1), Line 1.
     */
    @Test
    void scheduleBPrintsSavingsBondInterestPreviouslyReportedAndReducesLine2b() throws Exception {
        Map<String, String> m = partI();
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        String treasury = "b8960000-0000-4000-8000-000000000002";
        m.put("/interestReports", collection(INT, treasury));
        String bank = "/interestReports/#" + INT + "/";
        m.put(bank + "payer", string("First National"));
        m.put(bank + "filer", collectionItem(W2));
        m.put(bank + "has1099", bool(true));
        m.put(bank + "writable1099Amount", dollar("1000.00"));
        m.put(bank + "writableInterestOnGovernmentBonds", dollar("0.00"));
        m.put(bank + "receivedAsNominee", bool(false));
        m.put(bank + "paidAccruedInterest", bool(false));
        m.put(bank + "hasSeenLastAvailableScreen", bool(true));
        String bond = "/interestReports/#" + treasury + "/";
        m.put(bond + "payer", string("Treasury Direct"));
        m.put(bond + "filer", collectionItem(W2));
        m.put(bond + "has1099", bool(true));
        m.put(bond + "writable1099Amount", dollar("0.00"));
        m.put(bond + "writableInterestOnGovernmentBonds", dollar("2400.00"));
        m.put(bond + "receivedAsNominee", bool(false));
        m.put(bond + "paidAccruedInterest", bool(false));
        m.put(bond + "savingsBondInterestPreviouslyReported", bool(true));
        m.put(bond + "writableSavingsBondInterestPreviouslyReported", dollar("1600.00"));
        m.put(bond + "hasSeenLastAvailableScreen", bool(true));
        // Box 3 is more than $0 and this return does not claim Form 8815.
        m.put("/excludesInterestOnEducationSavingsBonds", bool(false));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertEquals(
                    "First National",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_03[0]").trim());
            amount(sb, "f1_04[0]", 1000, "line 1 bank");
            assertEquals(
                    "Treasury Direct",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_05[0]").trim());
            amount(sb, "f1_06[0]", 2400, "line 1 treasury");
            assertEquals("Subtotal", ScheduleSETy2026PdfSmokeTest.value(sb, "f1_07[0]").trim());
            amount(sb, "f1_08[0]", 3400, "line 1 subtotal");
            assertEquals(
                    "U.S. Savings Bond Interest Previously Reported",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_09[0]").trim());
            String subtracted = ScheduleSETy2026PdfSmokeTest.value(sb, "f1_10[0]");
            assertTrue(subtracted.contains("("), "previously reported interest is in parentheses: " + subtracted);
            assertEquals(160000, cents(subtracted), "previously reported $1,600");
            amount(sb, "f1_31[0]", 1800, "line 2");
            amount(sb, "f1_33[0]", 1800, "line 4");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            blank(f1040, "f1_58[0]", "line 2a");
            amount(f1040, "f1_59[0]", 1800, "line 2b");
        }
    }

    @Test
    void scheduleBPrintsK1Form1041InterestAndOrdinaryDividends() throws Exception {
        // Schedule K-1 (Form 1041) (2025) page 2: box 1 is Form 1040 line 2b; box 2a is line 3b.
        // Beneficiary's Instructions (2025) PDF p. 2: box 1 on Schedule B Part I line 1, box 2a on Part II line 5,
        // if applicable. Box 2a $1,600 is over the $1,500 threshold. Instructions for Schedule B (2025) p. 1.
        Map<String, String> m = partIAndPartIII();
        estate(m, ESTATE, "Harbor Trust", "0.00");
        m.put("/scheduleEEstates/#" + ESTATE + "/box1", dollar("900.00"));
        m.put("/scheduleEEstates/#" + ESTATE + "/box2a", dollar("1600.00"));
        m.put("/scheduleEEstates/#" + ESTATE + "/box2b", dollar("800.00"));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertFalse(sb.isEmpty(), "Schedule B printed");
            assertEquals(
                    "Harbor Trust",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_03[0]").trim());
            amount(sb, "f1_04[0]", 900, "Part I box 1");
            amount(sb, "f1_31[0]", 900, "line 2");
            amount(sb, "f1_33[0]", 900, "line 4");
            assertEquals(
                    "Harbor Trust",
                    ScheduleSETy2026PdfSmokeTest.value(sb, "f1_34[0]").trim());
            amount(sb, "f1_35[0]", 1600, "Part II box 2a");
            amount(sb, "f1_64[0]", 1600, "line 6");
        }
    }

    @Test
    void scheduleEPartIPrintsColumnAAndTiesToSchedule1Line5() throws Exception {
        byte[] bytes = generate(partI());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            assertFalse(se.isEmpty(), "Schedule E printed");
            assertTrue(
                    ScheduleSETy2026PdfSmokeTest.value(se, "f1_1[0]")
                            .toUpperCase()
                            .contains("EXAMPLETON"),
                    "name");
            assertEquals(
                    "900000001",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f1_2[0]").replaceAll("\\D", ""),
                    "SSN");
            amount(se, "f1_28[0]", 12000, "line 3 column A rents");
            amount(se, "f1_31[0]", 500, "line 4 column A royalties");
            amount(se, "f1_83[0]", 4000, "line 19 other expenses");
            amount(se, "f1_86[0]", 4000, "line 20 = line 19");
            amount(se, "f1_89[0]", 8500, "line 21");
            blank(se, "f1_92[0]", "line 22");
            amount(se, "f1_95[0]", 12000, "line 23a");
            amount(se, "f1_96[0]", 500, "line 23b");
            blank(se, "f1_97[0]", "line 23c");
            blank(se, "f1_98[0]", "line 23d");
            amount(se, "f1_99[0]", 4000, "line 23e");
            amount(se, "f2_3[0]", 8500, "line 24");
            blank(se, "f2_4[0]", "line 25");
            amount(se, "f2_5[0]", 8500, "line 26");
            assertFalse(checked(se, "c2_1[0]"), "line 27 Yes");
            assertFalse(checked(se, "c2_1[1]"), "line 27 No stays unchecked when Part II is no");
            blank(se, "f2_6[0]", "line 28A name");
            blank(se, "f2_49[0]", "line 31");
            blank(se, "f2_50[0]", "line 32");
            blank(se, "f2_51[0]", "line 33A name");
            blank(se, "f2_58[0]", "line 33A column (f)");
            amount(se, "f2_64[0]", 0, "line 34a column (d) is zero");
            amount(se, "f2_66[0]", 0, "line 34a column (f) is zero");
            blank(se, "f2_71[0]", "line 35");
            blank(se, "f2_72[0]", "line 36");
            blank(se, "f2_73[0]", "line 37");
            blank(se, "f2_79[0]", "line 39 Part IV");
            blank(se, "f3_3[0]", "line 40");
            amount(se, "f3_4[0]", 8500, "line 41");
            blank(se, "f3_5[0]", "line 42");
            blank(se, "f3_6[0]", "line 43");
            assertTrue(
                    ScheduleSETy2026PdfSmokeTest.value(se, "f3_1[0]")
                            .toUpperCase()
                            .contains("EXAMPLETON"),
                    "page 3 name");

            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 8500, "Schedule 1 line 5 = Schedule E line 41");
            String text = new PDFTextStripper().getText(doc);
            assertTrue(text.contains(SE_FOOTER), "2026 Schedule E");
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
    }

    @Test
    void scheduleEPartIIPrintsColumnKAndFootsToLine41() throws Exception {
        byte[] bytes = generate(partIAndPartII());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f1_89[0]", 8500, "line 21");
            amount(se, "f2_5[0]", 8500, "line 26");
            assertTrue(checked(se, "c2_1[1]"), "line 27 No");
            assertEquals(
                    "Northwind Partners",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f2_6[0]").trim());
            assertEquals("P", ScheduleSETy2026PdfSmokeTest.value(se, "f2_7[0]").trim(), "column (b)");
            blank(se, "f2_8[0]", "column (d) EIN");
            amount(se, "f2_22[0]", 12000, "column (k)");
            amount(se, "f2_42[0]", 12000, "line 29a column (k)");
            amount(se, "f2_48[0]", 12000, "line 30");
            blank(se, "f2_49[0]", "line 31");
            amount(se, "f2_50[0]", 12000, "line 32");
            blank(se, "f2_51[0]", "line 33A name");
            amount(se, "f2_64[0]", 0, "line 34a column (d)");
            amount(se, "f2_66[0]", 0, "line 34a column (f)");
            blank(se, "f2_73[0]", "line 37 Part III");
            blank(se, "f2_79[0]", "line 39 Part IV");
            amount(se, "f3_4[0]", 20500, "line 41 = 8,500 + 12,000");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 20500, "Schedule 1 line 5 = line 41");
        }
    }

    /**
     * Form 1065 box 4b is Schedule E line 28 column (k) with box 1. Partner's Instructions for Schedule K-1 (Form
     * 1065) (2025), PDF p. 15. 26 U.S.C. 707(c). Wages stay at $50,000, so modified AGI is under the 26 U.S.C. 1411(b)
     * threshold. Box 14 code A stays zero, so Schedule SE is not increased. 26 U.S.C. 1402(a)(13).
     */
    @Test
    void scheduleEPartIIPrintsGuaranteedPaymentsForCapitalInColumnK() throws Exception {
        Map<String, String> m = partIAndPartII();
        String p = "/scheduleEK1s/#" + K1 + "/";
        m.put(p + "form1065Box4b", dollar("3000.00"));
        m.put(p + "form1065Box4c", dollar("3000.00"));
        byte[] bytes = generate(m);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f2_22[0]", 15000, "column (k) is box 1 $12,000 plus box 4b $3,000");
            amount(se, "f2_42[0]", 15000, "line 29a column (k)");
            amount(se, "f2_48[0]", 15000, "line 30");
            amount(se, "f2_50[0]", 15000, "line 32");
            amount(se, "f3_4[0]", 23500, "line 41 = 8,500 + 15,000");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 23500, "Schedule 1 line 5 = line 41");
        }
    }

    @Test
    void scheduleEPartIIIPrintsColumnFAndFootsToLine41() throws Exception {
        byte[] bytes = generate(partIAndPartIII());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f2_5[0]", 8500, "line 26");
            assertEquals(
                    "Harbor Trust",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f2_51[0]").trim());
            blank(se, "f2_52[0]", "line 33A EIN");
            blank(se, "f2_56[0]", "line 33A column (d)");
            amount(se, "f2_58[0]", 9000, "line 33A column (f)");
            blank(se, "f2_53[0]", "line 33B name");
            amount(se, "f2_64[0]", 0, "line 34a column (d)");
            amount(se, "f2_66[0]", 9000, "line 34a column (f)");
            amount(se, "f2_71[0]", 9000, "line 35");
            blank(se, "f2_72[0]", "line 36");
            amount(se, "f2_73[0]", 9000, "line 37");
            blank(se, "f2_74[0]", "Part IV name");
            blank(se, "f2_79[0]", "line 39");
            amount(se, "f3_4[0]", 17500, "line 41 = 8,500 + 9,000");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 17500, "Schedule 1 line 5 = line 41");
        }

        Map<String, String> two = partI();
        partIIGate(two);
        two.put("/scheduleEHasPartIIIIncome", bool(true));
        two.put("/scheduleEEstatesIsDone", bool(true));
        two.put("/scheduleEK1s", EMPTY_COLLECTION);
        two.put("/scheduleEEstates", collection(ESTATE, ESTATE_2));
        estate(two, ESTATE, "Harbor Trust", "3000.00");
        estate(two, ESTATE_2, "Cedar Trust", "2500.00");
        byte[] both = generate(two);
        try (PDDocument doc = Loader.loadPDF(both)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            assertEquals(
                    "Harbor Trust",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f2_51[0]").trim());
            amount(se, "f2_58[0]", 3000, "row A column (f)");
            assertEquals(
                    "Cedar Trust",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f2_53[0]").trim());
            amount(se, "f2_62[0]", 2500, "row B column (f)");
            amount(se, "f2_66[0]", 5500, "line 34a column (f)");
            amount(se, "f2_73[0]", 5500, "line 37");
            amount(se, "f3_4[0]", 14000, "line 41 = 8,500 + 5,500");
        }
    }

    @Test
    void scheduleERefusesUnsupportedPartIPaths() throws Exception {
        Map<String, String> loss = partI();
        loss.put("/scheduleEWritableExpenses", dollar("20000.00"));
        refuses(loss, SCHEDULE_E_LOSS_KNOCKOUT);

        Map<String, String> depreciation = partI();
        depreciation.put("/scheduleEHasDepreciation", bool(true));
        refuses(depreciation, SCHEDULE_E_DEPRECIATION_KNOCKOUT);

        Map<String, String> personalUse = partI();
        personalUse.put("/scheduleEHasPersonalUse", bool(true));
        refuses(personalUse, SCHEDULE_E_PERSONAL_USE_KNOCKOUT);

        Map<String, String> services = partI();
        services.put("/scheduleEProvidesSubstantialServices", bool(true));
        refuses(services, SCHEDULE_E_SUBSTANTIAL_SERVICES_KNOCKOUT);
    }

    /**
     * Six Form 1065 K-1s and three estates. Line 28 shows rows A-D and line 33 shows rows A-B. Rows E-F and row C
     * are on one continuation page. The main-page totals are the sum of every row. 2026 draft Instructions for
     * Schedule E, PDF p. 10. 26 U.S.C. 702(a), 652(a), 662(a).
     *
     * <p>Golden values, whole dollars. Part I net $8,500. Box 1: $100 + $200 + $300 + $400 + $500 + $600 = $2,100 on
     * lines 29a, 30, and 32. Box 6: $1,000 + $2,000 + $3,000 = $6,000 on lines 34a, 35, and 37. Line 41 and Schedule 1
     * line 5 are $8,500 + $2,100 + $6,000 = $16,600. A filled line 28 and line 33 (four K-1s and two estates) has no
     * continuation page, so this package is one page longer. A loss on row E still stops, and that stop is not the
     * row cap.
     */
    @Test
    void scheduleEContinuationSheetPrintsSixK1sAndThreeEstates() throws Exception {
        byte[] filled = generate(partnershipsAndEstates(4, 2));
        byte[] overflow = generate(partnershipsAndEstates(6, 3));
        try (PDDocument base = Loader.loadPDF(filled);
                PDDocument doc = Loader.loadPDF(overflow)) {
            assertEquals(0, continuationPages(base), "four K-1s and two estates stay on the form");
            assertEquals(base.getNumberOfPages() + 1, doc.getNumberOfPages(), "the PDF page count goes up by one");
            assertEquals(1, continuationPages(doc), "both parts share one continuation page");

            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            assertEquals("Alpha Partners", ScheduleSETy2026PdfSmokeTest.value(se, "f2_6[0]").trim());
            assertEquals("P", ScheduleSETy2026PdfSmokeTest.value(se, "f2_7[0]").trim());
            amount(se, "f2_22[0]", 100, "row A column (k)");
            assertEquals("Bravo Partners", ScheduleSETy2026PdfSmokeTest.value(se, "f2_9[0]").trim());
            amount(se, "f2_27[0]", 200, "row B column (k)");
            assertEquals("Charlie Partners", ScheduleSETy2026PdfSmokeTest.value(se, "f2_12[0]").trim());
            amount(se, "f2_32[0]", 300, "row C column (k)");
            assertEquals("Delta Partners", ScheduleSETy2026PdfSmokeTest.value(se, "f2_15[0]").trim());
            amount(se, "f2_37[0]", 400, "row D column (k)");
            blank(se, "f2_8[0]", "row A EIN");
            amount(se, "f2_42[0]", 2100, "line 29a column (k) is the sum of all six rows");
            amount(se, "f2_48[0]", 2100, "line 30");
            blank(se, "f2_49[0]", "line 31");
            amount(se, "f2_50[0]", 2100, "line 32");

            assertEquals("Harbor Trust", ScheduleSETy2026PdfSmokeTest.value(se, "f2_51[0]").trim());
            amount(se, "f2_58[0]", 1000, "row A column (f)");
            blank(se, "f2_56[0]", "row A column (d)");
            assertEquals("Inlet Trust", ScheduleSETy2026PdfSmokeTest.value(se, "f2_53[0]").trim());
            amount(se, "f2_62[0]", 2000, "row B column (f)");
            amount(se, "f2_64[0]", 0, "line 34a column (d)");
            amount(se, "f2_66[0]", 6000, "line 34a column (f) is the sum of all three rows");
            amount(se, "f2_71[0]", 6000, "line 35");
            blank(se, "f2_72[0]", "line 36");
            amount(se, "f2_73[0]", 6000, "line 37");
            amount(se, "f2_5[0]", 8500, "line 26");
            amount(se, "f3_4[0]", 16600, "line 41 = 8,500 + 2,100 + 6,000");
            String formText = String.join("\n", se.values());
            assertFalse(formText.contains("Echo Partners"), "row E stays off line 28");
            assertFalse(formText.contains("Foxtrot Partners"), "row F stays off line 28");
            assertFalse(formText.contains("Jetty Trust"), "row C stays off line 33");

            String cont = continuationText(doc);
            assertTrue(cont.contains(Irs1040SePdfForm.PART_II_HEADER));
            assertTrue(cont.contains(Irs1040SePdfForm.PART_III_HEADER));
            assertTrue(cont.contains("Name(s) shown on return"));
            assertTrue(cont.contains("Exampleton"));
            assertTrue(cont.contains("900-00-0001"), "SSN");
            assertTrue(cont.contains("E") && cont.contains("Echo Partners") && cont.contains("500.00"));
            assertTrue(cont.contains("F") && cont.contains("Foxtrot Partners") && cont.contains("600.00"));
            assertTrue(cont.contains("C") && cont.contains("Jetty Trust") && cont.contains("3000.00"));
            assertTrue(cont.contains("P"), "column (b)");
            assertFalse(cont.contains("Alpha Partners"));
            assertFalse(cont.contains("Delta Partners"));
            assertFalse(cont.contains("Harbor Trust"));
            assertFalse(cont.contains("Inlet Trust"));

            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 16600, "Schedule 1 line 5 = line 41");
        }

        Map<String, String> lossOnRowE = partnershipsAndEstates(5, 0);
        lossOnRowE.put("/scheduleEK1s/#e1000000-0000-4000-8000-000000000005/box1", dollar("-1.00"));
        // The per-row loss is /flowKnockoutScheduleEPartIILoss (Count of every /scheduleEK1s/*/isLoss).
        // Print refusal reports the umbrella /flowKnockoutScheduleEPartII, which includes that loss. The row cap
        // is a different path and is not the reason this return stops.
        refuses(lossOnRowE, SCHEDULE_E_PART_II_KNOCKOUT);
    }

    /**
     * Twenty partnerships and ten estates are the printed caps. Rows E-T and C-J are the continuation. Row T is
     * Partner 20 and row J is Trust 10. 2026 draft Instructions for Schedule E, PDF p. 10.
     */
    @Test
    void scheduleEContinuationSheetPrintsTwentyK1sAndTenEstatesOnOnePage() throws Exception {
        byte[] pdf = assertDoesNotThrow(
                () -> generate(partnershipsAndEstates(20, 10)),
                "Schedule E continuation does not fit on one page");
        try (PDDocument doc = Loader.loadPDF(pdf)) {
            assertEquals(1, continuationPages(doc), "the cap shares one continuation page");
            String cont = continuationText(doc);
            assertTrue(continuationLineContains(cont, "Partner 20", "T"), cont);
            assertTrue(continuationLineContains(cont, "Trust 10", "J"), cont);
        }
    }

    /** Twenty-one partnerships stop. Eleven estates and no partnership stop on the Part III cap. */
    @Test
    void scheduleERefusesTwentyOnePartnerships() throws Exception {
        refuses(partnershipsAndEstates(21, 0), SCHEDULE_E_PART_II_MORE_THAN_TWENTY_KNOCKOUT);
    }

    @Test
    void scheduleERefusesElevenEstates() throws Exception {
        refuses(partnershipsAndEstates(0, 11), SCHEDULE_E_PART_III_MORE_THAN_TEN_KNOCKOUT);
    }

    static boolean continuationLineContains(String text, String name, String letter) {
        for (String line : text.split("\\R")) {
            if (line.contains(name) && line.contains(letter)) {
                return true;
            }
        }
        return false;
    }

    static int continuationPages(PDDocument doc) throws Exception {
        int n = 0;
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            String text = pageText(doc, i);
            if (text.contains(Irs1040SePdfForm.PART_II_HEADER) || text.contains(Irs1040SePdfForm.PART_III_HEADER)) {
                n++;
            }
        }
        return n;
    }

    static String continuationText(PDDocument doc) throws Exception {
        String found = "";
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            String text = pageText(doc, i);
            if (text.contains(Irs1040SePdfForm.PART_II_HEADER) || text.contains(Irs1040SePdfForm.PART_III_HEADER)) {
                found = found + text;
            }
        }
        return found;
    }

    static String pageText(PDDocument doc, int page) throws Exception {
        PDFTextStripper stripper = new PDFTextStripper();
        stripper.setStartPage(page + 1);
        stripper.setEndPage(page + 1);
        return stripper.getText(doc);
    }

    @Test
    void scheduleERefusesAnUnansweredPartIIIAndOutOfScopeAmounts() throws Exception {
        Map<String, String> estate = partI();
        partIIGate(estate);
        estate.put("/scheduleEHasPartIIIIncome", bool(true));
        refuses(estate, SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> box8Loss = partIAndPartIII();
        box8Loss.put("/scheduleEEstates/#" + ESTATE + "/box8", dollar("-100.00"));
        refuses(box8Loss, SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> remic = partI();
        remic.put("/scheduleEHasPartIVIncome", bool(true));
        refuses(remic, SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> box7Loss = floridaBox7("4000.00");
        box7Loss.put("/scheduleEEstates/#" + ESTATE + "/box7", dollar("-1.00"));
        refuses(box7Loss, SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> carryover = floridaBox7("4000.00");
        carryover.put("/scheduleEEstates/#" + ESTATE + "/hasPriorYearUnallowedPassiveLoss", bool(true));
        refuses(carryover, SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> blankBox7 = floridaBox7("0.00");
        blankBox7.remove("/scheduleEEstates/#" + ESTATE + "/box7");
        refuses(blankBox7, SCHEDULE_E_PART_II_KNOCKOUT);
    }

    /**
     * Florida single filer, no Schedule E Part I. Schedule K-1 (Form 1041) box 7 of $4,000 is line 33 column (d),
     * line 37, Schedule 1 line 5, and Form 8960 line 4a. Wages are $210,000, so MAGI is over the $200,000 single
     * threshold. 26 U.S.C. 469(c)(2); 26 U.S.C. 1411(b); 26 U.S.C. 1411(c)(1)(A)(i). A zero box 7 prints column (d)
     * blank. A PA-40 with the same box 7 refuses the print. PA-40 IN (2025) p. 19, LINE 7. 72 P.S. §7303(a)(8).
     */
    @Test
    void scheduleEPartIIIBox7PrintsColumnDAndForm8960Line4a() throws Exception {
        byte[] bytes = generate(floridaBox7("4000.00"));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            assertEquals(
                    "Harbor Trust",
                    ScheduleSETy2026PdfSmokeTest.value(se, "f2_51[0]").trim());
            amount(se, "f2_56[0]", 4000, "line 33A column (d)");
            blank(se, "f2_58[0]", "line 33A column (f)");
            amount(se, "f2_64[0]", 4000, "line 34a column (d)");
            amount(se, "f2_71[0]", 4000, "line 35");
            amount(se, "f2_73[0]", 4000, "line 37");
            amount(se, "f3_4[0]", 4000, "line 41");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 4000, "Schedule 1 line 5");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            amount(f8960, "f1_6[0]", 4000, "Form 8960 line 4a");
        }

        byte[] zeroBytes = generate(floridaBox7("0.00"));
        try (PDDocument doc = Loader.loadPDF(zeroBytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            blank(se, "f2_56[0]", "line 33A column (d) is blank at zero");
            blank(se, "f2_73[0]", "line 37 is blank at zero");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            blank(s1, "f1_09[0]", "Schedule 1 line 5 is blank at zero");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            blank(f8960, "f1_6[0]", "Form 8960 line 4a is blank at zero");
        }

        Map<String, String> pa = floridaBox7("4000.00");
        pa.put("/filerResidenceAndIncomeState", enumValue("pa", "/scopedStateOptions"));
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(pa));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(
                e.getBody().getProperties().get("blockingFacts").toString().contains("/flowKnockoutPaK11041Box7"),
                e.getBody().toString());
    }

    /**
     * Florida single filer, no Schedule E Part I. Schedule K-1 (Form 1041) box 8 of $5,000 is line 33 column (d),
     * line 37, line 41, Schedule 1 line 5, and Form 8960 line 4a. Wages are $210,000, so MAGI is $215,000. Form 8960
     * line 17 is min($5,000, $215,000 − $200,000) × 3.8% = $190. 2026 draft Schedule K-1 (Form 1041), page 2: "8. Other
     * rental income" is reported on "Schedule E, line 33, column (d) or (f)". 26 U.S.C. 469(c)(2); 26 U.S.C. 469(c)(4);
     * 26 U.S.C. 1411(a)(1); 26 U.S.C. 1411(b); 26 U.S.C. 1411(c)(1)(A)(i). Box 7 of $1,000 plus box 8 of $2,500 is
     * column (d) $3,500. A box 8 loss of $100 refuses the print. 2025 Instructions for Form 8582, PDF p. 1, Who Must
     * File.
     */
    @Test
    void scheduleEPartIIIBox8PrintsColumnDAndForm8960Line4a() throws Exception {
        Map<String, String> fiveThousand = floridaBox7("0.00");
        fiveThousand.put("/scheduleEEstates/#" + ESTATE + "/box8", dollar("5000.00"));
        byte[] bytes = generate(fiveThousand);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f2_56[0]", 5000, "line 33A column (d)");
            blank(se, "f2_58[0]", "line 33A column (f)");
            amount(se, "f2_64[0]", 5000, "line 34a column (d)");
            amount(se, "f2_71[0]", 5000, "line 35");
            amount(se, "f2_73[0]", 5000, "line 37");
            amount(se, "f3_4[0]", 5000, "line 41");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 5000, "Schedule 1 line 5");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            amount(f8960, "f1_6[0]", 5000, "Form 8960 line 4a");
            amount(f8960, "f1_27[0]", 190, "Form 8960 line 17");
        }

        Map<String, String> both = floridaBox7("1000.00");
        both.put("/scheduleEEstates/#" + ESTATE + "/box8", dollar("2500.00"));
        byte[] bothBytes = generate(both);
        try (PDDocument doc = Loader.loadPDF(bothBytes)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f2_56[0]", 3500, "line 33A column (d) is box 7 plus box 8");
            amount(se, "f2_73[0]", 3500, "line 37");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            amount(f8960, "f1_6[0]", 3500, "Form 8960 line 4a");
        }

        Map<String, String> loss = floridaBox7("0.00");
        loss.put("/scheduleEEstates/#" + ESTATE + "/box8", dollar("-100.00"));
        refuses(loss, SCHEDULE_E_PART_II_KNOCKOUT);
    }

    /**
     * No Schedule E Part I. Wages $210,000 keep MAGI over the single $200,000 threshold without Part I rents, so
     * Form 8960 is not the unsupported-income stop. Box 7 is the only Schedule E amount.
     */
    static Map<String, String> floridaBox7(String box7) {
        Map<String, String> m = new HashMap<>();
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("210000.00"));
        m.put("/formW2s/#" + W2 + "/writableMedicareWages", dollar("210000.00"));
        m.put("/formW2s/#" + W2 + "/writableMedicareWithholding", dollar("3045.00"));
        m.put("/form8949Transactions", EMPTY_COLLECTION);
        m.put("/soldCapitalAssets", bool(false));
        standardDeduction(m);
        m.put("/hadScheduleEIncome", bool(false));
        partIIGate(m);
        m.put("/scheduleEHasPartIIIIncome", bool(true));
        m.put("/scheduleEEstatesIsDone", bool(true));
        m.put("/scheduleEK1s", EMPTY_COLLECTION);
        m.put("/scheduleEEstates", collection(ESTATE));
        estate(m, ESTATE, "Harbor Trust", "0.00");
        m.put("/scheduleEEstates/#" + ESTATE + "/box7", dollar(box7));
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        return syntheticFiler(m);
    }

    /**
     * Florida single filer, no Schedule E Part I. Schedule K-1 (Form 1041) box 5 of $1,000 is line 33 column (f),
     * line 37, Schedule 1 line 5, and Form 8960 line 4a. Box 5 of $1,000 plus material-participation box 6 of $5,000
     * is column (f) $6,000 and Schedule 1 line 5 $6,000, and Form 8960 line 4a stays $1,000. 2026 draft Schedule K-1
     * (Form 1041), page 2. 26 U.S.C. 469(e)(1)(A); 26 U.S.C. 1411(c)(1)(A); 26 U.S.C. 1411(c)(2). A negative box 5
     * refuses the print. A PA-40 with nonzero box 5 refuses the print through /flowKnockoutPaUnsupportedItems, and
     * PA-40 line 7 stays $0. 72 P.S. §7303(a)(8).
     */
    @Test
    void scheduleEPartIIIBox5PrintsColumnFAndForm8960Line4a() throws Exception {
        byte[] alone = generate(floridaEstate("1000.00", "0.00"));
        try (PDDocument doc = Loader.loadPDF(alone)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            blank(se, "f2_56[0]", "line 33A column (d)");
            amount(se, "f2_58[0]", 1000, "line 33A column (f)");
            amount(se, "f2_66[0]", 1000, "line 34a column (f)");
            amount(se, "f2_71[0]", 1000, "line 35");
            amount(se, "f2_73[0]", 1000, "line 37");
            amount(se, "f3_4[0]", 1000, "line 41");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 1000, "Schedule 1 line 5");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            amount(f8960, "f1_6[0]", 1000, "Form 8960 line 4a");
        }

        byte[] both = generate(floridaEstate("1000.00", "5000.00"));
        try (PDDocument doc = Loader.loadPDF(both)) {
            Map<String, String> se = fieldsOnPages(doc, SE_FOOTER);
            amount(se, "f2_58[0]", 6000, "line 33A column (f) is box 5 plus box 6");
            amount(se, "f2_73[0]", 6000, "line 37");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "f1_09[0]", 6000, "Schedule 1 line 5");
            Map<String, String> f8960 = fieldsOnPages(doc, "Form 8960 (2026)");
            amount(f8960, "f1_6[0]", 1000, "Form 8960 line 4a includes box 5 only");
        }

        refuses(floridaEstate("-1.00", "0.00"), SCHEDULE_E_PART_II_KNOCKOUT);

        Map<String, String> pa = floridaEstate("1000.00", "0.00");
        pa.put("/filerResidenceAndIncomeState", enumValue("pa", "/scopedStateOptions"));
        pa.put("/paHasUnsupportedItems", bool(false));
        pa.put("/paHasEstimatedInstallmentPayments", bool(false));
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(pa));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(
                e.getBody().getProperties().get("blockingFacts").toString().contains("/flowKnockoutPaUnsupportedItems"),
                e.getBody().toString());
    }

    /** Box 5 and box 6 on the Florida wages scenario used for Form 8960. Box 7 stays zero. */
    static Map<String, String> floridaEstate(String box5, String box6) {
        Map<String, String> m = floridaBox7("0.00");
        m.put("/scheduleEEstates/#" + ESTATE + "/box5", dollar(box5));
        m.put("/scheduleEEstates/#" + ESTATE + "/box6", dollar(box6));
        return m;
    }

    @Test
    void scheduleBPrintsLine7aYesWithQuestion2AndCountries() throws Exception {
        Map<String, String> fbarYes = partI();
        fbarYes.put("/hasForeignAccounts", bool(true));
        fbarYes.put("/requiredToFileFinCENForm114", bool(true));
        fbarYes.put("/foreignAccountCountryLine1", string("France"));
        fbarYes.put("/foreignAccountCountryLine2", string("Japan"));
        fbarYes.put("/foreignAccountCountriesFitOnLine7b", bool(true));
        fbarYes.put("/requiredToFileForm8938", bool(false));
        byte[] yesBytes = generate(fbarYes);
        try (PDDocument doc = Loader.loadPDF(yesBytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertTrue(checked(sb, "c1_1[0]"), "7a Yes");
            assertFalse(checked(sb, "c1_1[1]"), "7a No");
            assertTrue(checked(sb, "c1_2[0]"), "7a question 2 Yes");
            assertFalse(checked(sb, "c1_2[1]"), "7a question 2 No");
            assertEquals(
                    "France", ScheduleSETy2026PdfSmokeTest.value(sb, "f1_65[0]").trim());
            assertEquals(
                    "Japan", ScheduleSETy2026PdfSmokeTest.value(sb, "f1_66[0]").trim());
            assertFalse(checked(sb, "c1_3[0]"), "line 8 Yes");
            assertTrue(checked(sb, "c1_3[1]"), "line 8 No");
        }

        Map<String, String> fbarNo = partI();
        fbarNo.put("/hasForeignAccounts", bool(true));
        fbarNo.put("/requiredToFileFinCENForm114", bool(false));
        fbarNo.put("/requiredToFileForm8938", bool(false));
        byte[] noBytes = generate(fbarNo);
        try (PDDocument doc = Loader.loadPDF(noBytes)) {
            Map<String, String> sb = fieldsOnPages(doc, SB_FOOTER);
            assertTrue(checked(sb, "c1_1[0]"), "7a Yes");
            assertFalse(checked(sb, "c1_2[0]"), "7a question 2 Yes");
            assertTrue(checked(sb, "c1_2[1]"), "7a question 2 No");
            blank(sb, "f1_65[0]", "7b blank when FBAR is not required");
            blank(sb, "f1_66[0]", "7b line 2 blank when FBAR is not required");
            assertTrue(checked(sb, "c1_3[1]"), "line 8 No");
        }
    }

    @Test
    void scheduleBRefusesPartIIIStopsAndAnInterestSubtraction() throws Exception {
        Map<String, String> unansweredQ2 = partI();
        unansweredQ2.put("/hasForeignAccounts", bool(true));
        refuses(unansweredQ2, SCHEDULE_B_PART_III_PRINT_REFUSE);

        Map<String, String> countriesOpen = partI();
        countriesOpen.put("/hasForeignAccounts", bool(true));
        countriesOpen.put("/requiredToFileFinCENForm114", bool(true));
        countriesOpen.put("/foreignAccountCountryLine1", string("France"));
        refuses(countriesOpen, SCHEDULE_B_PART_III_PRINT_REFUSE);

        Map<String, String> countriesDoNotFit = partI();
        countriesDoNotFit.put("/hasForeignAccounts", bool(true));
        countriesDoNotFit.put("/requiredToFileFinCENForm114", bool(true));
        countriesDoNotFit.put("/foreignAccountCountryLine1", string("France"));
        countriesDoNotFit.put("/foreignAccountCountriesFitOnLine7b", bool(false));
        refuses(countriesDoNotFit, SCHEDULE_B_PART_III_PRINT_REFUSE);

        Map<String, String> form8938 = partI();
        form8938.put("/hasForeignAccounts", bool(true));
        form8938.put("/requiredToFileFinCENForm114", bool(false));
        form8938.put("/requiredToFileForm8938", bool(true));
        refuses(form8938, SCHEDULE_B_PART_III_PRINT_REFUSE);

        Map<String, String> line8 = partI();
        line8.put("/isForeignTrustsGrantor", bool(true));
        refuses(line8, SCHEDULE_B_PART_III_PRINT_REFUSE);

        // A supported nominee amount prints. An accrued amount larger than box 1, a nominee amount larger than
        // box 1, and savings bond interest previously reported larger than box 3 still refuse. A supported amount
        // prints in scheduleBPrintsSavingsBondInterestPreviouslyReportedAndReducesLine2b.
        Map<String, String> accrued = partI();
        accrued.put("/interestReports", collection(INT));
        String accruedPath = "/interestReports/#" + INT + "/";
        accrued.put(accruedPath + "payer", string("Synthetic Savings Bank"));
        accrued.put(accruedPath + "filer", collectionItem(W2));
        accrued.put(accruedPath + "has1099", bool(true));
        accrued.put(accruedPath + "writable1099Amount", dollar("100.00"));
        accrued.put(accruedPath + "receivedAsNominee", bool(false));
        accrued.put(accruedPath + "paidAccruedInterest", bool(true));
        accrued.put(accruedPath + "writableAccruedInterest", dollar("150.00"));
        accrued.put(accruedPath + "hasSeenLastAvailableScreen", bool(true));
        refuses(accrued, INTEREST_SUBTRACTION_KNOCKOUT);

        Map<String, String> overBox1 = partI();
        overBox1.put("/interestReports", collection(INT));
        String overPath = "/interestReports/#" + INT + "/";
        overBox1.put(overPath + "payer", string("Synthetic Savings Bank"));
        overBox1.put(overPath + "filer", collectionItem(W2));
        overBox1.put(overPath + "has1099", bool(true));
        overBox1.put(overPath + "writable1099Amount", dollar("100.00"));
        overBox1.put(overPath + "receivedAsNominee", bool(true));
        overBox1.put(overPath + "writableNomineeInterest", dollar("101.00"));
        overBox1.put(overPath + "hasSeenLastAvailableScreen", bool(true));
        refuses(overBox1, INTEREST_SUBTRACTION_KNOCKOUT);

        Map<String, String> overBox3 = partI();
        overBox3.put("/interestReports", collection(INT));
        String bondPath = "/interestReports/#" + INT + "/";
        overBox3.put(bondPath + "payer", string("Treasury Direct"));
        overBox3.put(bondPath + "filer", collectionItem(W2));
        overBox3.put(bondPath + "has1099", bool(true));
        overBox3.put(bondPath + "writable1099Amount", dollar("0.00"));
        overBox3.put(bondPath + "writableInterestOnGovernmentBonds", dollar("1000.00"));
        overBox3.put(bondPath + "receivedAsNominee", bool(false));
        overBox3.put(bondPath + "paidAccruedInterest", bool(false));
        overBox3.put(bondPath + "savingsBondInterestPreviouslyReported", bool(true));
        overBox3.put(bondPath + "writableSavingsBondInterestPreviouslyReported", dollar("1600.00"));
        overBox3.put(bondPath + "hasSeenLastAvailableScreen", bool(true));
        overBox3.put("/excludesInterestOnEducationSavingsBonds", bool(false));
        refuses(overBox3, INTEREST_SUBTRACTION_KNOCKOUT);
    }

    /** Box 3 with the savings-bond, nominee, and accrued questions answered, and Form 8815 left to the caller. */
    static Map<String, String> box3Form(String box3) {
        Map<String, String> m = partI();
        m.put("/interestReports", collection(INT));
        String p = "/interestReports/#" + INT + "/";
        m.put(p + "payer", string("Treasury Direct"));
        m.put(p + "filer", collectionItem(W2));
        m.put(p + "has1099", bool(true));
        m.put(p + "writable1099Amount", dollar("1000.00"));
        m.put(p + "writableInterestOnGovernmentBonds", dollar(box3));
        m.put(p + "receivedAsNominee", bool(false));
        m.put(p + "paidAccruedInterest", bool(false));
        m.put(p + "savingsBondInterestPreviouslyReported", bool(false));
        m.put(p + "hasSeenLastAvailableScreen", bool(true));
        return m;
    }

    /** The same form: box 3 and previously reported savings-bond interest, Form 8815 not claimed. */
    static Map<String, String> previouslyReported(String box3, String previouslyReported) {
        Map<String, String> m = box3Form(box3);
        String p = "/interestReports/#" + INT + "/";
        m.put(p + "savingsBondInterestPreviouslyReported", bool(true));
        m.put(p + "writableSavingsBondInterestPreviouslyReported", dollar(previouslyReported));
        m.put("/excludesInterestOnEducationSavingsBonds", bool(false));
        return m;
    }

    @Test
    void scheduleBRefusesWhenPreviouslyReportedSavingsBondInterestIsEditedBelowBox3() throws Exception {
        Map<String, String> form = previouslyReported("500.00", "400.00");
        assertDoesNotThrow(() -> generate(form));
        form.put("/interestReports/#" + INT + "/writableInterestOnGovernmentBonds", dollar("300.00"));
        refuses(form, INTEREST_SUBTRACTION_KNOCKOUT);
    }

    @Test
    void scheduleBRefusesMixedNomineeOrAccruedInterestOnThatForm() throws Exception {
        String p = "/interestReports/#" + INT + "/";
        Map<String, String> nominee = previouslyReported("500.00", "400.00");
        nominee.put(p + "receivedAsNominee", bool(true));
        nominee.put(p + "writableNomineeInterest", dollar("100.00"));
        refuses(nominee, INTEREST_SUBTRACTION_KNOCKOUT);

        Map<String, String> accrued = previouslyReported("500.00", "400.00");
        accrued.put(p + "paidAccruedInterest", bool(true));
        accrued.put(p + "writableAccruedInterest", dollar("100.00"));
        refuses(accrued, INTEREST_SUBTRACTION_KNOCKOUT);
    }

    @Test
    void scheduleBRefusesForm8815YesAndAnUnansweredAnswer() throws Exception {
        assertDoesNotThrow(() -> generate(box3Form("0.00")));

        Map<String, String> yes = box3Form("500.00");
        yes.put("/excludesInterestOnEducationSavingsBonds", bool(true));
        refuses(yes, FORM_8815_KNOCKOUT);

        refuses(box3Form("500.00"), FORM_8815_KNOCKOUT);
    }

    /** Every mapped field exists on the draft and its tooltip still names the line the map intends. */
    @Test
    void mappedFieldTooltipsNameTheIntendedLines() throws Exception {
        assertTooltips(
                "pdf/2026/IRS1040SB/en/configuration.yml",
                SB_TEMPLATE,
                Map.ofEntries(
                        Map.entry("f1_31[0]", "2. Add the amounts on line 1"),
                        Map.entry("f1_33[0]", "4. Subtract line 3 from line 2"),
                        Map.entry("f1_64[0]", "6. Add the amounts on line 5"),
                        Map.entry("c1_1[0]", "Foreign Accounts"),
                        Map.entry("c1_1[1]", "7a. No"),
                        Map.entry("c1_2[0]", "Form 114"),
                        Map.entry("c1_2[1]", "7a. No"),
                        Map.entry("f1_65[0]", "foreign country"),
                        Map.entry("f1_66[0]", "7b. Line 2"),
                        Map.entry("c1_3[0]", "foreign trust"),
                        Map.entry("c1_3[1]", "8. No")));
        assertTooltips(
                "pdf/2026/IRS1040SE/en/configuration.yml",
                SE_TEMPLATE,
                Map.ofEntries(
                        Map.entry("f1_28[0]", "3. Rents received"),
                        Map.entry("f1_31[0]", "4. Royalties received"),
                        Map.entry("f1_83[0]", "19. Other"),
                        Map.entry("f1_86[0]", "20. Total expenses"),
                        Map.entry("f1_89[0]", "21. Subtract line 20"),
                        Map.entry("f1_95[0]", "23a."),
                        Map.entry("f1_96[0]", "23b."),
                        Map.entry("f1_99[0]", "23e."),
                        Map.entry("f2_3[0]", "24. Income"),
                        Map.entry("f2_5[0]", "26. Total rental"),
                        Map.entry("c2_1[1]", "27. No"),
                        Map.entry("f2_6[0]", "Column: (a) Name"),
                        Map.entry("f2_7[0]", "Enter P for partnership"),
                        Map.entry("f2_22[0]", "(k) Nonpassive income"),
                        Map.entry("f2_42[0]", "29a. (k)"),
                        Map.entry("f2_48[0]", "30. Add columns"),
                        Map.entry("f2_50[0]", "32. Total partnership"),
                        Map.entry("f2_51[0]", "33."),
                        Map.entry("f2_58[0]", "(f) Other income"),
                        Map.entry("f2_64[0]", "34a. (d)"),
                        Map.entry("f2_66[0]", "34a. (f)"),
                        Map.entry("f2_71[0]", "35. Add columns"),
                        Map.entry("f2_72[0]", "36. Add columns"),
                        Map.entry("f2_73[0]", "37. Total estate"),
                        Map.entry("f3_4[0]", "41. Total income")));
    }

    static void assertTooltips(String configPath, String template, Map<String, String> expected) throws Exception {
        String config = new String(new ClassPathResource(configPath).getContentAsByteArray(), StandardCharsets.UTF_8);
        assertFalse(config.contains("pdf/2024/"), configPath);
        try (PDDocument doc = Loader.loadPDF(new ClassPathResource(template).getContentAsByteArray())) {
            var form = doc.getDocumentCatalog().getAcroForm();
            Map<String, PDField> byShort = new LinkedHashMap<>();
            for (PDField field : form.getFieldTree()) {
                String name = field.getFullyQualifiedName();
                int dot = name.lastIndexOf('.');
                byShort.put(dot < 0 ? name : name.substring(dot + 1), field);
            }
            int mapped = 0;
            for (String line : config.split("\n")) {
                var m = java.util.regex.Pattern.compile("^\\s+(\\S+):\\s*/").matcher(line);
                if (!m.find()) {
                    continue;
                }
                mapped++;
                String name = m.group(1);
                PDField field = byShort.get(name);
                assertNotNull(field, name + " exists on " + template);
                String tooltip = field.getAlternateFieldName();
                assertNotNull(tooltip, name + " tooltip");
                assertFalse(tooltip.isBlank(), name + " tooltip");
                if (expected.containsKey(name)) {
                    String normalized = tooltip.replaceAll("\\s+", " ");
                    assertTrue(
                            normalized.contains(expected.get(name)),
                            name + " tooltip names the line: expected \"" + expected.get(name) + "\" in \"" + normalized
                                    + "\"");
                }
            }
            assertEquals(
                    expected.size(),
                    expected.keySet().stream()
                            .filter(k -> config.contains(k + ":"))
                            .count());
            assertTrue(mapped >= expected.size(), template + " mapped fields");
        }
    }
}
