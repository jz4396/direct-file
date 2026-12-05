package gov.irs.directfile.api.pdf;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSBase;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotation;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotationWidget;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.pdmodel.interactive.form.PDTerminalField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import gov.irs.factgraph.Graph;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.models.FactTypeWithItem;

import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.fieldsOnPages;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generatePublicPrint;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.amount;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.blank;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.selfEmployed;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.value;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #239: 2026 Schedule C (https://www.irs.gov/pub/irs-pdf/f1040sc.pdf, SHA-256
 * cc44e7d1150e54d991835814c1191f60a32617730ca9e50e6f532b51293a86b4) through the real PdfService. The final has no
 * AcroForm /TU tooltips, so the field map is by field name.
 *
 * <p>Golden end-to-end scenario (synthetic data): single, one W-2 of $170,000 and one Schedule C business with
 * $30,000 of gross receipts and no expenses. 2026 Schedule C line 31: "If a profit, enter on both Schedule 1
 * (Form 1040), line 3, and on Schedule SE, line 2." Net earnings from self-employment: 26 U.S.C. 1402(a). Lines 2, 4,
 * 6 and 30 are blank, so lines 3, 5 and 7 equal line 1 and lines 29 and 31 equal line 7 minus line 28. No amount on
 * Form 1040 lines 27a, 28, 29 or 30, so Schedule 3-A is not printed.
 */
class ScheduleCTy2026PdfSmokeTest {
    static final String SC_FOOTER = "Schedule C (Form 1040) 2026";

    @Test
    void line31EqualsSchedule1Line3AndScheduleSeLine2() throws Exception {
        byte[] bytes = generate(selfEmployed("170000.00", "170000.00", "30000.00"));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            assertFalse(sc.isEmpty(), "Schedule C printed");
            assertTrue(value(sc, "Page1[0].f1_1[0]").toUpperCase().contains("EXAMPLETON"), "proprietor");
            assertEquals("900000001", value(sc, "Page1[0].f1_2[0]").replaceAll("\\D", ""), "SSN");
            assertTrue(value(sc, "Page1[0].f1_5[0]").contains("Synthetic Consulting"), "C business name");
            amount(sc, "Page1[0].f1_13[0]", 30000, "1 gross receipts");
            amount(sc, "Page1[0].f1_15[0]", 30000, "3 = 1 (line 2 blank)");
            amount(sc, "Page1[0].f1_17[0]", 30000, "5 = 3 (line 4 blank)");
            amount(sc, "Page1[0].f1_19[0]", 30000, "7 = 5 (line 6 blank)");
            blank(sc, "Page1[0].f1_46[0]", "28 expenses are $0");
            amount(sc, "Page1[0].f1_47[0]", 30000, "29");
            amount(sc, "Page1[0].f1_51[0]", 30000, "31");

            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 30000, "Schedule 1 line 3 = Schedule C line 31");
            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_5[0]", 30000, "Schedule SE line 2 = Schedule C line 31");

            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("Schedule 3-A (Form 1040) 2026"), "no lines 27a-30, so no Schedule 3-A");
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
            assertHeaderBlank(sc);
        }
    }

    /**
     * #89. Lines A–F stay blank when the filer has not answered them. 2026 draft Instructions for Schedule C, PDF
     * pp. 4–5. Cash is not assumed. An SSN is not written on line D.
     */
    @Test
    void headerLinesStayBlankWhenRequiredFactsAreMissing() throws Exception {
        byte[] bytes = generate(selfEmployed("170000.00", "170000.00", "30000.00"));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            assertHeaderBlank(sc);
            assertTrue(value(sc, "Page1[0].f1_5[0]").contains("Synthetic Consulting"), "C still prints");
            String page = scheduleCPage(doc);
            assertTrue(page.contains("Principal business or profession"), "line A caption");
            assertTrue(page.contains("Enter code from instructions"), "line B caption");
            assertTrue(page.contains("Employer ID number"), "line D caption");
            assertTrue(page.contains("Business address"), "line E caption");
            assertTrue(page.contains("Accounting method"), "line F caption");
            assertTrue(page.contains("started or acquired this business during 2026"), "line H caption");
            assertTrue(page.contains("require you to file Form(s) 1099"), "line I caption");
            assertTrue(page.contains("did you or will you file required Form(s) 1099"), "line J caption");
        }
    }

    /**
     * #89. Cash, an EIN, and a separate address print on lines A, B, D, E, and F. Line C is the business name.
     * 2026 draft Instructions for Schedule C, PDF p. 4 Lines A, B, and D, and PDF p. 5 Lines E and F.
     */
    @Test
    void headerLinesAFPrintCashEinAndSeparateAddress() throws Exception {
        Map<String, String> facts = selfEmployed("170000.00", "170000.00", "30000.00");
        header(facts, "Consulting", "Tax preparation", "541213", true, "12", "3456789", false, "cash");
        facts.put(biz() + "businessAddress", address("200 Market", "Suite 4", "Harrisburg", "PA", "17101"));

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            String lineA = value(sc, "Page1[0].f1_3[0]");
            assertTrue(lineA.contains("Consulting"), "A activity");
            assertTrue(lineA.contains("Tax preparation"), "A product");
            assertEquals("541213", value(sc, "Page1[0].f1_4[0]"), "B code");
            assertTrue(value(sc, "Page1[0].f1_5[0]").contains("Synthetic Consulting"), "C name");
            assertEquals("12-3456789", value(sc, "Page1[0].BoxD[0].f1_6[0]"), "D EIN");
            assertEquals("200 Market", value(sc, "Page1[0].f1_7[0]"), "E street");
            assertEquals("Suite 4", value(sc, "Page1[0].f1_8[0]"), "E apt");
            assertEquals("Harrisburg", value(sc, "Page1[0].f1_9[0]"), "E city");
            assertEquals("PA", value(sc, "Page1[0].f1_10[0]"), "E state");
            assertEquals("17101", value(sc, "Page1[0].f1_11[0]"), "E ZIP");
            assertTrue(checked(sc, "Page1[0].c1_1[0]"), "F cash");
            blank(sc, "Page1[0].c1_1[1]", "F accrual");
            blank(sc, "Page1[0].c1_1[2]", "F other");
            blank(sc, "Page1[0].f1_12[0]", "F specify");
        }
    }

    /**
     * At the return address, with no EIN, on the accrual method. Line D and line E stay blank. 2026 draft
     * Instructions for Schedule C, PDF p. 4, Line D, and PDF p. 5, Line E. 26 U.S.C. 446(c)(2).
     */
    @Test
    void headerAtHomeWithNoEinPrintsAccrualAndLeavesDAndEBlank() throws Exception {
        Map<String, String> facts = selfEmployed("170000.00", "170000.00", "30000.00");
        header(facts, "Consulting", "Tax preparation", "541213", false, null, null, true, "accrual");

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            assertEquals("541213", value(sc, "Page1[0].f1_4[0]"), "B");
            blank(sc, "Page1[0].BoxD[0].f1_6[0]", "D no EIN");
            blank(sc, "Page1[0].f1_7[0]", "E street");
            blank(sc, "Page1[0].f1_8[0]", "E apt");
            blank(sc, "Page1[0].f1_9[0]", "E city");
            blank(sc, "Page1[0].f1_10[0]", "E state");
            blank(sc, "Page1[0].f1_11[0]", "E ZIP");
            blank(sc, "Page1[0].c1_1[0]", "F cash");
            assertTrue(checked(sc, "Page1[0].c1_1[1]"), "F accrual");
            blank(sc, "Page1[0].c1_1[2]", "F other");
        }
    }

    /**
     * Lines H, I, and J print, and line 31 is unchanged. 2026 draft Instructions for Schedule C
     * (https://www.irs.gov/pub/irs-dft/i1040sc--dft.pdf, SHA-256
     * 27a6e185504f442c363b2d659a33cfc61613b669025cb2bd3de2ec81599009f9), PDF p. 6, Line H: "If you started or acquired
     * this business in 2026, check the box on line H. Also, check the box if you are reopening or restarting this
     * business after temporarily closing it, and you didn’t file a 2025 Schedule C for this business." PDF p. 6, Line
     * I: "If you made any payment in 2026 that would require you to file any Forms 1099, check the “Yes” box.
     * Otherwise, check the “No” box." "For 2026, the information reporting threshold for certain payments reported on
     * Forms 1099 increased from $600 to $2,000." 26 U.S.C. 6041(a), as amended by P.L. 119-21. 2026 Schedule C, PDF p.
     * 1, line J, SHA-256 cc44e7d1150e54d991835814c1191f60a32617730ca9e50e6f532b51293a86b4: "If “Yes,” did you or will
     * you file required Form(s) 1099?" When line I is No, line J is not printed. PA-40 C has no matching lines.
     * {@link PrintRefusingKnockouts#FACT_PATHS} is unchanged.
     */
    @Test
    void headerLinesHIJPrintForOneBusinessAndForTwo() throws Exception {
        assertTrue(
                PrintRefusingKnockouts.FACT_PATHS.stream()
                        .noneMatch(path -> path.contains("1099") || path.contains("lineH") || path.contains("Started")),
                "PrintRefusingKnockouts unchanged");

        Map<String, String> yes = selfEmployed("170000.00", "170000.00", "30000.00");
        header(yes, "Consulting", "Tax preparation", "541213", false, null, null, true, "cash");
        yes.put(biz() + "startedOrAcquiredThisYear", bool(true));
        yes.put(biz() + "madePaymentsRequiringForm1099", bool(true));
        yes.put(biz() + "willFileRequiredForms1099", bool(true));
        byte[] yesBytes = generate(yes);
        try (PDDocument doc = Loader.loadPDF(yesBytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            assertTrue(checked(sc, "Page1[0].c1_3[0]"), "H checked");
            assertTrue(checked(sc, "Page1[0].c1_4[0]"), "I Yes");
            blank(sc, "Page1[0].c1_4[1]", "I No");
            assertTrue(checked(sc, "Page1[0].c1_5[0]"), "J Yes");
            blank(sc, "Page1[0].c1_5[1]", "J No");
            blank(sc, "Page1[0].Line1_ReadOrder[0].c1_6[0]", "statutory employee stays blank");
            amount(sc, "Page1[0].f1_51[0]", 30000, "31 unchanged by H, I, and J");
        }

        Map<String, String> no = selfEmployed("170000.00", "170000.00", "30000.00");
        header(no, "Consulting", "Tax preparation", "541213", false, null, null, true, "cash");
        no.put(biz() + "startedOrAcquiredThisYear", bool(false));
        no.put(biz() + "madePaymentsRequiringForm1099", bool(false));
        byte[] noBytes = generate(no);
        try (PDDocument doc = Loader.loadPDF(noBytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            blank(sc, "Page1[0].c1_3[0]", "H no");
            blank(sc, "Page1[0].c1_4[0]", "I Yes");
            assertTrue(checked(sc, "Page1[0].c1_4[1]"), "I No");
            blank(sc, "Page1[0].c1_5[0]", "J Yes not printed");
            blank(sc, "Page1[0].c1_5[1]", "J No not printed");
            amount(sc, "Page1[0].f1_51[0]", 30000, "31 unchanged when I is No");
        }

        Map<String, String> two = selfEmployed("170000.00", "170000.00", "30000.00");
        header(two, "Consulting", "Tax preparation", "541213", false, null, null, true, "cash");
        two.put(biz() + "startedOrAcquiredThisYear", bool(true));
        two.put(biz() + "madePaymentsRequiringForm1099", bool(true));
        two.put(biz() + "willFileRequiredForms1099", bool(false));
        String secondId = "b0000000-5e00-4000-8000-000000000002";
        String second = "/scheduleCBusinesses/#" + secondId + "/";
        two.put(
                "/scheduleCBusinesses",
                ScheduleATy2026PdfSmokeTest.collection(ScheduleSETy2026PdfSmokeTest.BIZ, secondId));
        two.put(second + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(ScheduleSETy2026PdfSmokeTest.W2));
        two.put(second + "businessName", string("Second Consulting"));
        two.put(second + "writableGrossReceipts", dollar("1000.00"));
        two.put(second + "writableTotalExpenses", dollar("0.00"));
        two.put(second + "principalBusinessActivity", string("Consulting"));
        two.put(second + "principalProductOrService", string("Bookkeeping"));
        two.put(second + "principalBusinessCode", string("541219"));
        two.put(second + "hasEmployerIdNumber", bool(false));
        two.put(second + "businessConductedAtHome", bool(true));
        two.put(second + "accountingMethod", scheduleCEnum("accrual"));
        two.put(second + "startedOrAcquiredThisYear", bool(false));
        two.put(second + "madePaymentsRequiringForm1099", bool(false));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(two, secondId);

        byte[] twoBytes = generate(two);
        try (PDDocument doc = Loader.loadPDF(twoBytes)) {
            Map<String, String> first = scheduleCPageNamed(doc, "Synthetic Consulting");
            Map<String, String> other = scheduleCPageNamed(doc, "Second Consulting");
            assertTrue(checked(first, "Page1[0].c1_3[0]"), "first H");
            assertTrue(checked(first, "Page1[0].c1_4[0]"), "first I Yes");
            blank(first, "Page1[0].c1_5[0]", "first J Yes");
            assertTrue(checked(first, "Page1[0].c1_5[1]"), "first J No");
            amount(first, "Page1[0].f1_51[0]", 30000, "first line 31");
            blank(other, "Page1[0].c1_3[0]", "second H");
            blank(other, "Page1[0].c1_4[0]", "second I Yes");
            assertTrue(checked(other, "Page1[0].c1_4[1]"), "second I No");
            blank(other, "Page1[0].c1_5[0]", "second J not printed");
            blank(other, "Page1[0].c1_5[1]", "second J not printed");
            amount(other, "Page1[0].f1_51[0]", 1000, "second line 31");
        }
    }

    /**
     * Other stops the return instead of printing line F (3). 2026 draft Instructions for Schedule C, PDF p. 5, Line
     * F. 26 U.S.C. 446(c). No new print-refuse path was added.
     */
    @Test
    void headerOtherStopsInsteadOfPrinting() throws Exception {
        Map<String, String> other = selfEmployed("170000.00", "170000.00", "30000.00");
        header(other, "Consulting", "Tax preparation", "541213", false, null, null, true, "other");
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(other)).contains("/flowKnockoutScheduleCOutOfScope"),
                "other accounting method refuses the print");
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(other));
        assertTrue(
                e.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                        && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                "public print lists the Schedule C stop");
    }

    /**
     * Line-item path. Lines 2 and 6 are entered, line 4 is zero because there is no inventory, line 24b is half of
     * the meals (26 U.S.C. 274(n)), and one Part V line is line 27b and line 48. A stored single expense total is
     * ignored. 2026 draft Instructions for Schedule C, PDF pp. 7, 11, and 17.
     */
    @Test
    void itemizedLinesPrintAndAStoredExpenseTotalIsIgnored() throws Exception {
        var facts = selfEmployed("170000.00", "170000.00", "10000.00");
        String id = ScheduleSETy2026PdfSmokeTest.BIZ;
        String b = "/scheduleCBusinesses/#" + id + "/";
        facts.put(b + "writableReturnsAndAllowances", ScheduleATy2026PdfSmokeTest.dollar("500.00"));
        facts.put(b + "writableOtherIncome", ScheduleATy2026PdfSmokeTest.dollar("200.00"));
        facts.put(b + "writableTotalExpenses", ScheduleATy2026PdfSmokeTest.dollar("9999.00"));
        facts.put(b + "otherIncomeNeedsAnotherForm", ScheduleATy2026PdfSmokeTest.bool(false));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasMachineryOrEquipmentRent",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, ScheduleATy2026PdfSmokeTest.bool(false));
        }
        facts.put(b + "hasDeductibleExpenses", ScheduleATy2026PdfSmokeTest.bool(true));
        facts.put(
                b + "expenseLinesChosen",
                "{\"$type\":\"gov.irs.factgraph.persisters.MultEnumWrapper\",\"item\":{\"enumOptionsPath\":\"/scheduleCExpenseLineOptions\",\"values\":[\"advertising\",\"meals\",\"otherExpenses\"]}}");
        facts.put(b + "writableAdvertising", ScheduleATy2026PdfSmokeTest.dollar("100.00"));
        facts.put(b + "writableMeals", ScheduleATy2026PdfSmokeTest.dollar("200.00"));
        facts.put(b + "mealsAreStandardHalfLimit", ScheduleATy2026PdfSmokeTest.bool(true));
        facts.put(b + "partVIncludesNewAmortization", ScheduleATy2026PdfSmokeTest.bool(false));
        facts.put(b + "hasAnotherPartVExpense", ScheduleATy2026PdfSmokeTest.bool(false));
        facts.put(b + "partV1Description", ScheduleATy2026PdfSmokeTest.string("Bank fees"));
        facts.put(b + "partV1Amount", ScheduleATy2026PdfSmokeTest.dollar("40.00"));

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            amount(sc, "Page1[0].f1_13[0]", 10000, "1");
            amount(sc, "Page1[0].f1_14[0]", 500, "2");
            amount(sc, "Page1[0].f1_15[0]", 9500, "3");
            blank(sc, "Page1[0].f1_16[0]", "4 zero");
            amount(sc, "Page1[0].f1_17[0]", 9500, "5");
            amount(sc, "Page1[0].f1_18[0]", 200, "6");
            amount(sc, "Page1[0].f1_19[0]", 9700, "7");
            amount(sc, "Page1[0].Lines8-16c_ReadOrder[0].f1_20[0]", 100, "8");
            blank(sc, "Page1[0].Lines8-16c_ReadOrder[0].f1_21[0]", "9 vehicle stays blank");
            blank(sc, "Page1[0].f1_35[0]", "20a zero");
            amount(sc, "Page1[0].f1_41[0]", 100, "24b half of 200");
            amount(sc, "Page1[0].f1_45[0]", 40, "27b");
            amount(sc, "Page1[0].f1_46[0]", 240, "28");
            amount(sc, "Page1[0].f1_47[0]", 9460, "29");
            amount(sc, "Page1[0].f1_51[0]", 9460, "31");
            blank(sc, "Page1[0].c1_7[0]", "32a unchecked on a profit");
            blank(sc, "Page1[0].c1_7[1]", "32b unchecked on a profit");
            assertEquals("Bank fees", value(sc, "Page2[0].f2_15[0]").trim(), "Part V description");
            amount(sc, "Page2[0].f2_16[0]", 40, "Part V amount");
            blank(sc, "Page2[0].f2_17[0]", "second Part V description blank");
            amount(sc, "Page2[0].f2_33[0]", 40, "48");

            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 9460, "Schedule 1 line 3");
            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_5[0]", 9460, "Schedule SE line 2");
            blank(sc, "Page1[0].f1_50[0]", "30 blank when there is no home office");
        }
    }

    /**
     * Line 20a. 2026 draft Instructions for Schedule C, PDF p. 9: enter the business-use portion of machinery and
     * equipment rent. $3,000 is line 20a and line 28, and line 31 is $3,000 lower. Schedule SE line 2 is line 31.
     * 26 U.S.C. 162(a)(3). Line 20b stays blank. A zero amount prints blank and does not change line 31.
     */
    @Test
    void machineryEquipmentRentPrintsOnLine20aAndLowersLine31() throws Exception {
        var facts = selfEmployed("170000.00", "170000.00", "10000.00");
        String b = "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/";
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, bool(false));
        }
        facts.put(b + "hasMachineryOrEquipmentRent", bool(true));
        facts.put(b + "writableMachineryEquipmentRent", dollar("3000.00"));
        facts.put(b + "hasDeductibleExpenses", bool(false));

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            amount(sc, "Page1[0].f1_35[0]", 3000, "20a");
            blank(sc, "Page1[0].f1_36[0]", "20b unchanged");
            amount(sc, "Page1[0].f1_46[0]", 3000, "28");
            amount(sc, "Page1[0].f1_47[0]", 7000, "29");
            amount(sc, "Page1[0].f1_51[0]", 7000, "31 is $3,000 lower");
            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_5[0]", 7000, "Schedule SE line 2");
        }

        facts.put(b + "writableMachineryEquipmentRent", dollar("0.00"));
        byte[] zero = generate(facts);
        try (PDDocument doc = Loader.loadPDF(zero)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            blank(sc, "Page1[0].f1_35[0]", "20a zero prints blank");
            blank(sc, "Page1[0].f1_46[0]", "28 zero");
            amount(sc, "Page1[0].f1_51[0]", 10000, "31 not reduced");
        }
    }

    /**
     * A vehicle lease still stops the return. 2026 draft Instructions for Schedule C, PDF p. 9, Line 20a, and Pub. 463
     * chapter 4 (inclusion amount). Listed property: 26 U.S.C. 280F(c) and 280F(d)(4). A blank machinery amount, and
     * an unanswered machinery question, stay incomplete and refuse the print. No new print-refuse path was added.
     */
    @Test
    void vehicleLeaseStopsAndABlankEquipmentAmountStaysIncomplete() throws Exception {
        var leased = selfEmployed("170000.00", "170000.00", "10000.00");
        String b = biz();
        leased.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        leased.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasMachineryOrEquipmentRent",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            leased.put(b + stop, bool(false));
        }
        leased.put(b + "hasVehicleRentOrLease", bool(true));
        leased.put(b + "hasDeductibleExpenses", bool(false));
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(leased)).contains("/flowKnockoutScheduleCOutOfScope"),
                "a vehicle lease refuses the print");
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(leased));
        assertTrue(
                e.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                        && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                "public print lists the Schedule C stop");

        var blankAmount = selfEmployed("170000.00", "170000.00", "10000.00");
        blankAmount.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        blankAmount.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            blankAmount.put(b + stop, bool(false));
        }
        blankAmount.put(b + "hasMachineryOrEquipmentRent", bool(true));
        blankAmount.put(b + "hasDeductibleExpenses", bool(false));
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(blankAmount))
                        .contains("/flowKnockoutScheduleCOutOfScope"),
                "a blank line 20a amount refuses the print");

        blankAmount.remove(b + "hasMachineryOrEquipmentRent");
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(blankAmount))
                        .contains("/flowKnockoutScheduleCOutOfScope"),
                "an unanswered machinery question refuses the print");
    }

    /**
     * Simplified method. 2026 draft Instructions for Schedule C, PDF p. 14: $5 times allowable square feet, not more
     * than 300, and not more than worksheet line 1. Here line 29 is $10,000 and the business area is 100 square feet,
     * so line 30 is $500 and line 31 is $9,500. Line 30(b) is the area actually used.
     */
    @Test
    void simplifiedMethodPrintsLine30AndReducesLine31() throws Exception {
        var facts = selfEmployed("170000.00", "170000.00", "10000.00");
        String b = "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/";
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasMachineryOrEquipmentRent",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, bool(false));
        }
        facts.put(b + "hasHomeOffice", bool(true));
        facts.put(b + "homeOfficeUsesSimplifiedMethod", bool(true));
        facts.put(b + "simplifiedMethodSameAreaAllYear", bool(true));
        facts.put(b + "simplifiedMethodGrossIncomeIsLine29", bool(true));
        facts.put(b + "simplifiedMethodSpaceNotShared", bool(true));
        facts.put(b + "simplifiedMethodNotRentalUse", bool(true));
        facts.put(b + "simplifiedMethodNoPrior8829Carryover", bool(true));
        facts.put(b + "writableHomeTotalSquareFeet", dollar("1500.00"));
        facts.put(b + "writableBusinessUseSquareFeet", dollar("100.00"));
        facts.put(b + "hasDeductibleExpenses", bool(false));

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            amount(sc, "Page1[0].f1_19[0]", 10000, "7");
            blank(sc, "Page1[0].f1_46[0]", "28 zero");
            amount(sc, "Page1[0].f1_47[0]", 10000, "29");
            assertEquals("1500", value(sc, "Page1[0].Line30_ReadOrder[0].f1_48[0]").trim(), "30(a)");
            assertEquals("100", value(sc, "Page1[0].Line30_ReadOrder[0].f1_49[0]").trim(), "30(b)");
            amount(sc, "Page1[0].f1_50[0]", 500, "30");
            amount(sc, "Page1[0].f1_51[0]", 9500, "31");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 9500, "Schedule 1 line 3");
        }
    }

    /**
     * Two simplified-method businesses in one home. 2026 draft Instructions for Schedule C (i1040sc--dft.pdf, Oct 8,
     * 2026), Line 30, PDF p. 12. Hand check: A is line 29 $15,000, 200 sq ft, line 30 $1,000, line 31 $14,000. B is
     * line 29 $300, 100 sq ft, so $500 is limited to $300 and line 31 is $0. Schedule 1 line 3 is $14,000. The $5,000
     * and $2,700 are advertising, line 8, which is part of line 28.
     */
    @Test
    void twoSimplifiedBusinessesPrintEachLine30LimitedByThatLine29() throws Exception {
        String secondId = "b0000000-5e00-4000-8000-000000000002";
        var facts = twoSimplified(secondId, "20000.00", "5000.00", "200.00", "3000.00", "2700.00", "100.00");
        facts.put("/scheduleCPrimaryFilerSimplifiedHomeOfficesAreOneHome", bool(true));
        Graph graph = graphOf(facts);
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(graph).contains("/flowKnockoutScheduleCOutOfScope"),
                "200 plus 100 square feet in one home prints");
        assertEquals(Boolean.FALSE, graph.get("/scheduleCSimplifiedHomeOfficeSquareFeetOverCap").get());

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> a = scheduleCPageNamed(doc, "Business A");
            Map<String, String> b = scheduleCPageNamed(doc, "Business B");
            amount(a, "Page1[0].f1_47[0]", 15000, "A line 29");
            assertEquals("200", value(a, "Page1[0].Line30_ReadOrder[0].f1_49[0]").trim(), "A 30(b)");
            amount(a, "Page1[0].f1_50[0]", 1000, "A line 30");
            amount(a, "Page1[0].f1_51[0]", 14000, "A line 31");
            amount(b, "Page1[0].f1_47[0]", 300, "B line 29");
            assertEquals("100", value(b, "Page1[0].Line30_ReadOrder[0].f1_49[0]").trim(), "B 30(b)");
            amount(b, "Page1[0].f1_50[0]", 300, "B line 30");
            blank(b, "Page1[0].f1_51[0]", "B line 31 zero");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 14000, "Schedule 1 line 3");
        }
    }

    /**
     * Stops: 200 + 150 square feet, the simplified method together with Form 8829, more than one home, and a joint
     * return that does not confirm the spouses claim different portions of the home. PDF p. 12.
     */
    @Test
    void simplifiedHomeOfficeStopsRefuseThePrint() throws Exception {
        String secondId = "b0000000-5e00-4000-8000-000000000002";
        var over = twoSimplified(secondId, "20000.00", "0.00", "200.00", "3000.00", "0.00", "150.00");
        over.put("/scheduleCPrimaryFilerSimplifiedHomeOfficesAreOneHome", bool(true));
        assertRefuses(over, "350 square feet");

        var mixed = twoSimplified(secondId, "20000.00", "0.00", "100.00", "3000.00", "0.00", "100.00");
        String second = "/scheduleCBusinesses/#" + secondId + "/";
        mixed.put(second + "homeOfficeUsesSimplifiedMethod", bool(false));
        mixed.remove(second + "simplifiedMethodSameAreaAllYear");
        mixed.remove(second + "simplifiedMethodGrossIncomeIsLine29");
        mixed.remove(second + "simplifiedMethodSpaceNotShared");
        mixed.remove(second + "simplifiedMethodNotRentalUse");
        mixed.remove(second + "simplifiedMethodNoPrior8829Carryover");
        mixed.remove(second + "writableHomeTotalSquareFeet");
        mixed.remove(second + "writableBusinessUseSquareFeet");
        assertRefuses(mixed, "simplified method and Form 8829");

        var homes = twoSimplified(secondId, "8000.00", "0.00", "100.00", "4000.00", "0.00", "50.00");
        homes.put("/scheduleCPrimaryFilerSimplifiedHomeOfficesAreOneHome", bool(false));
        assertRefuses(homes, "more than one home");

        var shared = jointSimplified();
        shared.put("/scheduleCSpousesDoNotClaimSameHomeSpace", bool(false));
        assertRefuses(shared, "spouses claim the same portion");

        var separate = jointSimplified();
        separate.put("/scheduleCSpousesDoNotClaimSameHomeSpace", bool(true));
        Graph graph = graphOf(separate);
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(graph).contains("/flowKnockoutScheduleCOutOfScope"),
                "each spouse at 300 square feet prints");
        assertEquals("1500.00", graph.get(biz() + "line30").get().toString());
        byte[] bytes = generate(separate);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> primary = scheduleCPageNamed(doc, "Primary Consulting");
            Map<String, String> spouse = scheduleCPageNamed(doc, "Spouse Consulting");
            amount(primary, "Page1[0].f1_50[0]", 1500, "primary line 30");
            amount(spouse, "Page1[0].f1_50[0]", 1500, "spouse line 30");
        }
    }

    private static void assertRefuses(Map<String, String> facts, String label) throws Exception {
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(facts)).contains("/flowKnockoutScheduleCOutOfScope"),
                label + " refuses the print");
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> generatePublicPrint(facts),
                label + " blocks the public print");
        assertTrue(
                e.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                        && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                label + " lists the Schedule C stop");
    }

    /**
     * Simple Part III. 2026 Schedule C, PDF p. 2: line 36 is purchases less personal use, line 40 adds lines 35
     * through 39, and line 42 (line 40 minus line 41) is line 4. Hand worksheet: 1,000 + (5,000 − 200) + 300 + 400 +
     * 50 = 6,550; 6,550 − 1,500 = 5,050. Line 7 and line 31 are 14,950. Rev. Proc. 2025-32 §4.30 does not stop line 1
     * of $20,000. Form 8995 prints (#17). Submission stays blocked because there is no MeF mapping.
     */
    @Test
    void simplePartIIIPrintsLine4AndDoesNotUseTheInventoryStop() throws Exception {
        Map<String, String> facts = partIII("20000.00", "cost", false, true);
        Graph graph = graphOf(facts);
        assertEquals(
                List.of(),
                PrintRefusingKnockouts.refusingPaths(graph),
                "supported Part III is not /flowKnockoutScheduleCOutOfScope");
        assertEquals(Boolean.TRUE, graph.get("/flowKnockoutForm8995WithoutTy2026Template").get());
        assertEquals(Boolean.TRUE, graph.get("/flowIsKnockedOut").get());

        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            amount(sc, "Page1[0].f1_13[0]", 20000, "1");
            blank(sc, "Page1[0].f1_14[0]", "2 zero");
            amount(sc, "Page1[0].f1_15[0]", 20000, "3");
            amount(sc, "Page1[0].f1_16[0]", 5050, "4 from line 42");
            amount(sc, "Page1[0].f1_17[0]", 14950, "5");
            blank(sc, "Page1[0].f1_18[0]", "6 zero");
            amount(sc, "Page1[0].f1_19[0]", 14950, "7");
            blank(sc, "Page1[0].f1_46[0]", "28 zero");
            amount(sc, "Page1[0].f1_51[0]", 14950, "31");
            assertTrue(checked(sc, "Page2[0].c2_1[0]"), "33a Cost");
            blank(sc, "Page2[0].c2_2[0]", "33b");
            blank(sc, "Page2[0].c2_3[0]", "33c");
            blank(sc, "Page2[0].c2_4[0]", "34 Yes");
            assertTrue(checked(sc, "Page2[0].c2_4[1]"), "34 No");
            amount(sc, "Page2[0].f2_1[0]", 1000, "35");
            amount(sc, "Page2[0].f2_2[0]", 4800, "36");
            amount(sc, "Page2[0].f2_3[0]", 300, "37");
            amount(sc, "Page2[0].f2_4[0]", 400, "38");
            amount(sc, "Page2[0].f2_5[0]", 50, "39");
            amount(sc, "Page2[0].f2_6[0]", 6550, "40");
            amount(sc, "Page2[0].f2_7[0]", 1500, "41");
            amount(sc, "Page2[0].f2_8[0]", 5050, "42");

            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 14950, "Schedule 1 line 3");
            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_5[0]", 14950, "Schedule SE line 2");
        }
    }

    /**
     * Line 33c, line 34 yes, a 3-prior-year average greater than $32,000,000, a tax shelter, line 42 below zero, a yes
     * on the line 35 screener, the section 471(c) method while Part III is required, and Part III after a no to
     * inventory all refuse the print. An unanswered line 33 stays incomplete and refuses too. No new path was added
     * to {@link PrintRefusingKnockouts#FACT_PATHS}.
     */
    @Test
    void partIIIStopsRefuseThePrint() throws Exception {
        refusesPartIII(partIII("20000.00", "other", false, false));
        refusesPartIII(partIII("20000.00", "cost", true, true));
        Map<String, String> overAverage = partIII("20000.00", "cost", false, false);
        overAverage.put(biz() + "writablePriorThreeYearAverageGrossReceipts", dollar("32000001.00"));
        refusesPartIII(overAverage);
        Map<String, String> shelter = partIII("20000.00", "cost", false, false);
        shelter.put(biz() + "isTaxShelter", bool(true));
        refusesPartIII(shelter);
        Map<String, String> negative = partIII("20000.00", "cost", false, false);
        negative.put(biz() + "writableInventoryAtEnd", dollar("100.00"));
        refusesPartIII(negative);
        Map<String, String> mismatch = partIII("20000.00", "cost", false, false);
        mismatch.put(biz() + "openingInventoryDiffersFromPriorClosing", bool(true));
        refusesPartIII(mismatch);
        refusesPartIII(partIII("20000.00", "nonincidentalMaterialsAndSupplies", false, false));

        Map<String, String> afterNo = partIII("20000.00", "cost", false, false);
        String b = biz();
        afterNo.put(b + "hasInventoryOrCogs", bool(false));
        afterNo.put(b + "writableInventoryAtBeginning", dollar("1000.00"));
        refusesPartIII(afterNo);

        Map<String, String> unanswered = partIII("20000.00", "cost", false, false);
        unanswered.remove(biz() + "inventoryAccountingMethod");
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(unanswered)).contains("/flowKnockoutScheduleCOutOfScope"),
                "unanswered line 33 refuses the print");
    }

    private static void refusesPartIII(Map<String, String> facts) throws Exception {
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(facts)).contains("/flowKnockoutScheduleCOutOfScope"),
                "print-refuse fact");
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(facts));
        assertTrue(
                e.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                        && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                "public print lists the Schedule C stop");
    }

    /**
     * Cost or lower of cost or market, line 34 no, and the seven Part III amounts. {@code withWorksheet} uses the
     * hand-worksheet dollars; otherwise every Part III amount is zero.
     */
    private static Map<String, String> partIII(
            String receipts, String method, boolean valuationChanged, boolean withWorksheet) {
        Map<String, String> facts = selfEmployed("20000.00", "20000.00", receipts);
        String b = biz();
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        facts.put(b + "hasInventoryOrCogs", bool(true));
        for (String stop : new String[] {
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasMachineryOrEquipmentRent",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, bool(false));
        }
        facts.put(b + "hasDeductibleExpenses", bool(false));
        facts.put(
                b + "inventoryAccountingMethod",
                PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue(method, "/scheduleCInventoryMethodOptions"));
        facts.put(b + "inventoryValuationChanged", bool(valuationChanged));
        facts.put(b + "writablePriorThreeYearAverageGrossReceipts", dollar("0.00"));
        facts.put(b + "isTaxShelter", bool(false));
        facts.put(b + "openingInventoryDiffersFromPriorClosing", bool(false));
        facts.put(b + "writableInventoryAtBeginning", dollar(withWorksheet ? "1000.00" : "0.00"));
        facts.put(b + "writablePurchases", dollar(withWorksheet ? "5000.00" : "0.00"));
        facts.put(b + "writablePersonalUseWithdrawals", dollar(withWorksheet ? "200.00" : "0.00"));
        facts.put(b + "writableInventoryLabor", dollar(withWorksheet ? "300.00" : "0.00"));
        facts.put(b + "writableInventoryMaterials", dollar(withWorksheet ? "400.00" : "0.00"));
        facts.put(b + "writableInventoryOtherCosts", dollar(withWorksheet ? "50.00" : "0.00"));
        facts.put(b + "writableInventoryAtEnd", dollar(withWorksheet ? "1500.00" : "0.00"));
        return facts;
    }

    /**
     * Single expense total. 2026 draft Instructions for Form 461, PDF p. 2, Who Must File (ii): a loss of more than
     * $128,000 on Form 461, line 2 (Schedule 1 line 3). A loss of exactly $128,000 does not refuse the print.
     * $256,001 (single) and $512,001 (married filing jointly) do. 26 U.S.C. 461(l). Rev. Proc. 2025-32 §4.31, PDF
     * p. 23. No new print-refuse path was added.
     */
    @Test
    void singleExpenseTotalAboveTheForm461LineLimitRefusesPublicPrint() throws Exception {
        Map<String, String> atLimit = legacyLoss("170000.00", "128000.00", null);
        Graph allowed = graphOf(atLimit);
        assertEquals("128000.00", allowed.get("/form461SingleLineLossLimit").get().toString());
        assertEquals("256000.00", allowed.get("/excessBusinessLossThreshold").get().toString());
        assertEquals("-128000.00", allowed.get("/scheduleCNetProfitOrLoss").get().toString());
        assertEquals(Boolean.FALSE, allowed.get("/scheduleCNeedsForm461").get());
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(allowed).contains("/flowKnockoutScheduleCOutOfScope"),
                "a loss of exactly $128,000 is not more than the Form 461 line 2 amount");
        generatePublicPrint(atLimit);

        assertForm461Refused(legacyLoss("170000.00", "128001.00", null));
        assertForm461Refused(legacyLoss("170000.00", "256001.00", null));

        Map<String, String> joint = legacyLoss("170000.00", "512001.00", "marriedFilingJointly");
        Graph mfj = graphOf(joint);
        assertEquals("512000.00", mfj.get("/excessBusinessLossThreshold").get().toString());
        assertEquals(Boolean.TRUE, mfj.get("/scheduleCNeedsForm461").get());
        assertForm461Refused(joint);
    }

    private static Map<String, String> legacyLoss(String wages, String expenses, String filingStatus) {
        Map<String, String> facts = selfEmployed(wages, wages, "0.00");
        facts.put(biz() + "writableTotalExpenses", dollar(expenses));
        if (filingStatus != null) {
            facts.put("/filingStatus", enumValue(filingStatus, "/filingStatusOptions"));
        }
        return facts;
    }

    private static void assertForm461Refused(Map<String, String> facts) throws Exception {
        assertTrue(
                PrintRefusingKnockouts.refusingPaths(graphOf(facts)).contains("/flowKnockoutScheduleCOutOfScope"),
                "Form 461 Who Must File stops public print");
        SubmissionBlockingFactsResponseStatusException refused =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(facts));
        assertTrue(
                refused.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                        && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                "public print lists the Schedule C stop");
    }

    /**
     * One vehicle, standard mileage. Notice 2026-10 §3 and IR-2026-29. 6,000 miles at 72.5 cents plus 4,000 miles at
     * 76 cents plus $210 is $7,600. Line 31 is $32,400. No W-2 wages, so Schedule SE line 4a is $29,921, line 12 is
     * $4,578, and Schedule 1 line 15 is $2,289. Part IV lines 43-47b print.
     */
    @Test
    void standardMileagePrintsLine9PartIVAndScheduleSE() throws Exception {
        var facts = selfEmployed("0.00", "0.00", "40000.00");
        String b = biz();
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasMachineryOrEquipmentRent",
            "hasHomeOffice",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, bool(false));
        }
        facts.put(b + "hasDeductibleExpenses", bool(false));
        standardMileage(facts, b);
        assertFalse(
                PrintRefusingKnockouts.refusingPaths(graphOf(facts)).contains("/flowKnockoutScheduleCOutOfScope"),
                "standard mileage does not refuse the print");

        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> sc = fieldsOnPages(doc, SC_FOOTER);
            amount(sc, "Page1[0].Lines8-16c_ReadOrder[0].f1_21[0]", 7600, "9");
            amount(sc, "Page1[0].f1_46[0]", 7600, "28");
            amount(sc, "Page1[0].f1_47[0]", 32400, "29");
            amount(sc, "Page1[0].f1_51[0]", 32400, "31");
            assertEquals("3", value(sc, "Page2[0].f2_9[0]"), "43 month");
            assertEquals("15", value(sc, "Page2[0].f2_10[0]"), "43 day");
            assertEquals("2024", value(sc, "Page2[0].f2_11[0]"), "43 year");
            assertEquals("10000", value(sc, "Page2[0].f2_12[0]"), "44a");
            assertEquals("120", value(sc, "Page2[0].f2_13[0]"), "44b");
            assertEquals("80", value(sc, "Page2[0].f2_14[0]"), "44c");
            assertTrue(checked(sc, "Page2[0].c2_5[1]"), "45 No");
            assertFalse(checked(sc, "Page2[0].c2_5[0]"), "45 Yes");
            assertTrue(checked(sc, "Page2[0].c2_6[0]"), "46 Yes");
            assertTrue(checked(sc, "Page2[0].c2_7[0]"), "47a Yes");
            assertTrue(checked(sc, "Page2[0].c2_8[0]"), "47b Yes");

            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_5[0]", 32400, "SE line 2");
            amount(se, "Page1[0].f1_7[0]", 29921, "SE line 4a");
            amount(se, "Page1[0].f1_19[0]", 3710, "SE line 10");
            amount(se, "Page1[0].f1_20[0]", 868, "SE line 11");
            amount(se, "Page1[0].f1_21[0]", 4578, "SE line 12");
            amount(se, "Page1[0].f1_22[0]", 2289, "SE line 13");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 32400, "Schedule 1 line 3");
            amount(s1, "Page2[0].f2_05[0]", 2289, "Schedule 1 line 15");
        }
    }

    /**
     * Each line 9 stop refuses submission and the public print. A later mileage amount does not turn the stop off.
     * Actual expenses, more than one vehicle, five or more at once, a prior MACRS or section 179 or bonus or actual
     * method, vehicle loan interest, Form 4562 otherwise required, and Part IV line 47a no. Rev. Proc. 2019-46 §4.05.
     * 2026 draft Instructions for Schedule C, PDF p. 7.
     */
    @Test
    void standardMileageStopsRefuseSubmissionAndPrint() throws Exception {
        String[][] stops = {
            {"hasVehicleLoanInterest", "vehicle loan interest"},
            {"usesStandardMileageRate", "actual expenses"},
            {"hasMoreThanOneVehicle", "more than one vehicle"},
            {"usesFiveOrMoreVehiclesSimultaneously", "five or more vehicles"},
            {"vehiclePriorActualMacrs179OrBonus", "prior depreciation method"},
            {"vehicleRequiresForm4562", "Form 4562 otherwise required"},
            {"vehicleHasEvidence", "line 47a no"}
        };
        for (String[] stop : stops) {
            var facts = selfEmployed("0.00", "0.00", "40000.00");
            String b = biz();
            facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
            facts.put(b + "writableOtherIncome", dollar("0.00"));
            for (String off : new String[] {
                "hasInventoryOrCogs",
                "hasDepreciationOrSection179",
                "hasDepletion",
                "hasVehicleRentOrLease",
                "hasMachineryOrEquipmentRent",
                "hasHomeOffice",
                "hasEnergyEfficientBuildingsDeduction"
            }) {
                facts.put(b + off, bool(false));
            }
            facts.put(b + "hasDeductibleExpenses", bool(false));
            standardMileage(facts, b);
            boolean stoppingYes = !stop[0].equals("usesStandardMileageRate") && !stop[0].equals("vehicleHasEvidence");
            facts.put(b + stop[0], bool(stoppingYes));
            assertTrue(
                    PrintRefusingKnockouts.refusingPaths(graphOf(facts)).contains("/flowKnockoutScheduleCOutOfScope"),
                    stop[1] + " refuses the print");
            SubmissionBlockingFactsResponseStatusException e = assertThrows(
                    SubmissionBlockingFactsResponseStatusException.class,
                    () -> generatePublicPrint(facts),
                    stop[1] + " blocks the public print");
            assertTrue(
                    e.getBody().getProperties().get("blockingFacts") instanceof List<?> blocking
                            && blocking.contains("/flowKnockoutScheduleCOutOfScope"),
                    stop[1] + " lists the Schedule C stop");
        }
    }

    private static void standardMileage(Map<String, String> facts, String b) {
        facts.put(b + "hasCarTruckOrVehicleLoan", bool(true));
        facts.put(b + "hasVehicleLoanInterest", bool(false));
        facts.put(b + "usesStandardMileageRate", bool(true));
        facts.put(b + "hasMoreThanOneVehicle", bool(false));
        facts.put(b + "usesFiveOrMoreVehiclesSimultaneously", bool(false));
        facts.put(b + "vehiclePriorActualMacrs179OrBonus", bool(false));
        facts.put(b + "vehicleRequiresForm4562", bool(false));
        facts.put(b + "writableBusinessMilesJanJun", dollar("6000.00"));
        facts.put(b + "writableBusinessMilesJulDec", dollar("4000.00"));
        facts.put(b + "writableBusinessParkingAndTolls", dollar("210.00"));
        facts.put(
                b + "vehiclePlacedInService",
                "{\"$type\":\"gov.irs.factgraph.persisters.DayWrapper\",\"item\":{\"date\":\"2024-03-15\"}}");
        facts.put(b + "writableCommutingMiles", dollar("120.00"));
        facts.put(b + "writableOtherMiles", dollar("80.00"));
        facts.put(b + "vehicleAvailableForPersonalUseOffDuty", bool(false));
        facts.put(b + "hasAnotherVehicleForPersonalUse", bool(true));
        facts.put(b + "vehicleHasEvidence", bool(true));
        facts.put(b + "vehicleEvidenceIsWritten", bool(true));
    }

    private static String biz() {
        return "/scheduleCBusinesses/#" + ScheduleSETy2026PdfSmokeTest.BIZ + "/";
    }

    /** Both businesses are the primary filer's. Advertising of zero leaves the expense lines off. */
    private static Map<String, String> twoSimplified(
            String secondId, String grossA, String adA, String sqA, String grossB, String adB, String sqB) {
        var facts = selfEmployed("170000.00", "170000.00", grossA);
        String first = biz();
        facts.put(first + "businessName", string("Business A"));
        simplifiedOffice(facts, first, sqA, adA);
        String second = "/scheduleCBusinesses/#" + secondId + "/";
        facts.put(
                "/scheduleCBusinesses",
                ScheduleATy2026PdfSmokeTest.collection(ScheduleSETy2026PdfSmokeTest.BIZ, secondId));
        facts.put(second + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(ScheduleSETy2026PdfSmokeTest.W2));
        facts.put(second + "businessName", string("Business B"));
        facts.put(second + "writableGrossReceipts", dollar(grossB));
        facts.put(second + "writableTotalExpenses", dollar("0.00"));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(facts, secondId);
        simplifiedOffice(facts, second, sqB, adB);
        return facts;
    }

    /** Each spouse has one simplified-method business of 300 square feet and line 29 of $20,000 or $10,000. */
    private static Map<String, String> jointSimplified() {
        var facts = ScheduleSETy2026PdfSmokeTest.spouseOwnedScheduleC();
        String spouseBiz = biz();
        facts.put(spouseBiz + "businessName", string("Spouse Consulting"));
        simplifiedOffice(facts, spouseBiz, "300.00", "0.00");
        String secondId = "b0000000-5e00-4000-8000-000000000002";
        String primary = "/scheduleCBusinesses/#" + secondId + "/";
        facts.put(
                "/scheduleCBusinesses",
                ScheduleATy2026PdfSmokeTest.collection(ScheduleSETy2026PdfSmokeTest.BIZ, secondId));
        facts.put(primary + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(ScheduleSETy2026PdfSmokeTest.W2));
        facts.put(primary + "businessName", string("Primary Consulting"));
        facts.put(primary + "writableGrossReceipts", dollar("10000.00"));
        facts.put(primary + "writableTotalExpenses", dollar("0.00"));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(facts, secondId);
        simplifiedOffice(facts, primary, "300.00", "0.00");
        return facts;
    }

    private static void simplifiedOffice(Map<String, String> facts, String b, String squareFeet, String advertising) {
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        for (String stop : new String[] {
            "hasInventoryOrCogs",
            "hasCarTruckOrVehicleLoan",
            "hasDepreciationOrSection179",
            "hasDepletion",
            "hasVehicleRentOrLease",
            "hasMachineryOrEquipmentRent",
            "hasEnergyEfficientBuildingsDeduction"
        }) {
            facts.put(b + stop, bool(false));
        }
        facts.put(b + "hasHomeOffice", bool(true));
        facts.put(b + "homeOfficeUsesSimplifiedMethod", bool(true));
        facts.put(b + "simplifiedMethodSameAreaAllYear", bool(true));
        facts.put(b + "simplifiedMethodGrossIncomeIsLine29", bool(true));
        facts.put(b + "simplifiedMethodSpaceNotShared", bool(true));
        facts.put(b + "simplifiedMethodNotRentalUse", bool(true));
        facts.put(b + "simplifiedMethodNoPrior8829Carryover", bool(true));
        facts.put(b + "writableHomeTotalSquareFeet", dollar("2000.00"));
        facts.put(b + "writableBusinessUseSquareFeet", dollar(squareFeet));
        if ("0.00".equals(advertising)) {
            facts.put(b + "hasDeductibleExpenses", bool(false));
        } else {
            facts.put(b + "hasDeductibleExpenses", bool(true));
            facts.put(
                    b + "expenseLinesChosen",
                    "{\"$type\":\"gov.irs.factgraph.persisters.MultEnumWrapper\",\"item\":{\"enumOptionsPath\":\"/scheduleCExpenseLineOptions\",\"values\":[\"advertising\"]}}");
            facts.put(b + "writableAdvertising", dollar(advertising));
        }
    }

    private static Graph graphOf(Map<String, String> extra) throws Exception {
        Map<String, FactTypeWithItem> facts =
                PrintRefusingKnockoutsTest.scheduleCReturn("20000.00", "20000.00", "0.00");
        ObjectMapper mapper = new ObjectMapper();
        for (var e : extra.entrySet()) {
            facts.put(e.getKey(), mapper.readValue(e.getValue(), FactTypeWithItem.class));
        }
        return CreditFormsTy2026PdfSmokeTest.factGraphService().getGraph(facts);
    }

    /**
     * The final has no /TU tooltips. Part III lines 33-42 are the field names in configuration.yml, and PDF page 2
     * carries the printed captions those names fill.
     */
    @Test
    void partIIIFieldsAreNamedOnTheFinalAndThePageTextNamesTheLines() throws Exception {
        try (PDDocument doc =
                Loader.loadPDF(new ClassPathResource("pdf/2026/IRS1040SC/en/f1040sc.pdf").getContentAsByteArray())) {
            assertEquals(2, doc.getNumberOfPages(), "final has no draft cover sheet");
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "no draft cover");
            assertFalse(text.contains("DRAFT—NOT FOR FILING"), "no draft watermark");
            PDFTextStripper page2 = new PDFTextStripper();
            page2.setStartPage(2);
            page2.setEndPage(2);
            String partIII = page2.getText(doc);
            assertTrue(partIII.contains("Part III"), "PDF p. 2 is Part III");
            assertTrue(partIII.contains("Cost of Goods Sold"), "Part III caption");
            assertTrue(partIII.contains("Inventory at beginning of year"), "line 35 caption");
            assertTrue(partIII.contains("Purchases less cost of items withdrawn for personal use"), "line 36 caption");
            assertTrue(partIII.contains("Add lines 35 through 39"), "line 40 caption");
            assertTrue(partIII.contains("Subtract line 41 from line 40"), "line 42 caption");
            for (String name : List.of(
                    "topmostSubform[0].Page2[0].c2_1[0]",
                    "topmostSubform[0].Page2[0].c2_2[0]",
                    "topmostSubform[0].Page2[0].c2_3[0]",
                    "topmostSubform[0].Page2[0].c2_4[0]",
                    "topmostSubform[0].Page2[0].c2_4[1]",
                    "topmostSubform[0].Page2[0].f2_1[0]",
                    "topmostSubform[0].Page2[0].f2_2[0]",
                    "topmostSubform[0].Page2[0].f2_3[0]",
                    "topmostSubform[0].Page2[0].f2_4[0]",
                    "topmostSubform[0].Page2[0].f2_5[0]",
                    "topmostSubform[0].Page2[0].f2_6[0]",
                    "topmostSubform[0].Page2[0].f2_7[0]",
                    "topmostSubform[0].Page2[0].f2_8[0]")) {
                PDField field = doc.getDocumentCatalog().getAcroForm().getField(name);
                assertNotNull(field, name);
                assertTrue(
                        field.getAlternateFieldName() == null
                                || field.getAlternateFieldName().isBlank(),
                        name + " has no /TU tooltip");
            }
        }
    }

    /**
     * Two spouse-owned Schedule Cs on one joint return. Primary W-2 $50,000. Spouse business A net $32,000 and
     * business B net $8,000. 2026 draft Instructions for Schedule C, PDF p. 4: "complete a separate Schedule C
     * for each". One spouse Schedule SE. 2026 draft Instructions for Schedule SE, PDF p. 3: "combined net
     * earnings from all of your businesses." Line 3 is $40,000, line 4a is $36,940, line 10 is $4,581, line 11
     * is $1,071, line 12 is $5,652, and line 13 is $2,826. Form 8995 lists each business. Treas. Reg.
     * 1.199A-3(b)(1)(vi): business A $29,739, business B $7,435, line 2 $37,174. Line 5 follows the existing
     * half-up round of 37,174 × 20% = 7,434.80, which is $7,435. AGI is $87,174. Taxable income before the QBI
     * deduction is $54,974.
     */
    @Test
    void twoSpouseScheduleCsPrintOneScheduleSeAndSeparateForm8995Rows() throws Exception {
        byte[] bytes = generate(twoSpouseScheduleCs());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> a = scheduleCPageNamed(doc, "Business A");
            Map<String, String> b = scheduleCPageNamed(doc, "Business B");
            for (Map<String, String> sc : List.of(a, b)) {
                assertTrue(value(sc, "Page1[0].f1_1[0]").toUpperCase().contains("BLAIR"), "spouse proprietor");
                assertEquals("900000002", value(sc, "Page1[0].f1_2[0]").replaceAll("\\D", ""), "spouse SSN");
            }
            amount(a, "Page1[0].f1_51[0]", 32000, "A line 31");
            amount(b, "Page1[0].f1_51[0]", 8000, "B line 31");

            List<String> proprietors = scheduleSeProprietors(doc);
            assertEquals(1, proprietors.size(), "one spouse Schedule SE");
            assertTrue(proprietors.get(0).toUpperCase().contains("BLAIR"), proprietors.toString());
            assertFalse(proprietors.get(0).toUpperCase().contains("AVERY"), proprietors.toString());
            Map<String, String> se = scheduleSePageNamed(doc, "BLAIR");
            amount(se, "Page1[0].f1_5[0]", 40000, "2");
            amount(se, "Page1[0].f1_6[0]", 40000, "3");
            amount(se, "Page1[0].f1_7[0]", 36940, "4a");
            blank(se, "Page1[0].f1_14[0]", "8a (spouse has no W-2)");
            amount(se, "Page1[0].f1_19[0]", 4581, "10");
            amount(se, "Page1[0].f1_20[0]", 1071, "11");
            amount(se, "Page1[0].f1_21[0]", 5652, "12");
            amount(se, "Page1[0].f1_22[0]", 2826, "13");

            Map<String, String> f8995 = fieldsOnPages(doc, "Form 8995 (2026)");
            assertEquals("Business A", value(f8995, "Table[0].Row1i[0].f1_3[0]").trim(), "line 1(i) name");
            amount(f8995, "Table[0].Row1i[0].f1_5[0]", 29739, "line 1(i)(c)");
            assertEquals("Business B", value(f8995, "Table[0].Row1ii[0].f1_6[0]").trim(), "line 1(ii) name");
            amount(f8995, "Table[0].Row1ii[0].f1_8[0]", 7435, "line 1(ii)(c)");
            amount(f8995, "Page1[0].f1_18[0]", 37174, "line 2");
            amount(f8995, "Page1[0].f1_21[0]", 7435, "line 5 = round(7,434.80)");
            amount(f8995, "Page1[0].f1_27[0]", 54974, "line 11");

            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page1[0].f1_75[0]", 87174, "AGI");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 40000, "Schedule 1 line 3");
            amount(s1, "Page2[0].f2_05[0]", 2826, "Schedule 1 line 15");
        }
    }

    private static Map<String, String> twoSpouseScheduleCs() {
        String spouse = "859c03d1-af4a-447f-96aa-d19397048a48";
        String second = "b0000000-5e00-4000-8000-000000000002";
        String first = ScheduleSETy2026PdfSmokeTest.BIZ;
        String w2 = ScheduleSETy2026PdfSmokeTest.W2;
        Map<String, String> m = ScheduleSETy2026PdfSmokeTest.spouseOwnedScheduleC();
        m.put("/formW2s/#" + w2 + "/writableWages", dollar("50000.00"));
        m.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("50000.00"));
        m.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("50000.00"));
        m.put("/scheduleCBusinesses", ScheduleATy2026PdfSmokeTest.collection(first, second));
        m.put("/scheduleCBusinesses/#" + first + "/businessName", string("Business A"));
        m.put("/scheduleCBusinesses/#" + first + "/writableGrossReceipts", dollar("32000.00"));
        m.put("/scheduleCBusinesses/#" + first + "/writableTotalExpenses", dollar("0.00"));
        m.put(
                "/scheduleCBusinesses/#" + first + "/filer",
                Form8959Form8960Ty2026PdfSmokeTest.collectionItem(spouse));
        String b = "/scheduleCBusinesses/#" + second + "/";
        m.put(b + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(spouse));
        m.put(b + "businessName", string("Business B"));
        m.put(b + "writableGrossReceipts", dollar("8000.00"));
        m.put(b + "writableTotalExpenses", dollar("0.00"));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(m, second);
        return m;
    }

    /**
     * Qualified joint venture, 26 U.S.C. 761(f). 2026 Instructions for Schedule C draft, PDF p. 2: each spouse
     * files a separate Schedule C. MFJ, both W-2s $0, each share line 1 $30,000, line 28 $10,000, line 31
     * $20,000. Each Schedule SE line 4a is $18,470 and line 12 is $2,826 (18,470 × 0.153 = $2,825.91 before the
     * module's per-line rounding). Schedule 1 line 3 is $40,000 and line 15 is $2,826. Schedule 2 line 4 is
     * $5,652, the same whole-dollar result as one owner with $40,000 of net profit. The same dollars print when
     * the election is no.
     */
    @Test
    void qualifiedJointVenturePrintsEachSpousesScheduleCAndScheduleSE() throws Exception {
        Map<String, String> qualified = qualifiedJointVenture(true);
        try (PDDocument doc = Loader.loadPDF(generate(qualified))) {
            assertQualifiedJointVentureDollars(doc);
        }
        Map<String, String> withoutElection = qualifiedJointVenture(false);
        try (PDDocument doc = Loader.loadPDF(generate(withoutElection))) {
            assertQualifiedJointVentureDollars(doc);
        }
    }

    private static Map<String, String> qualifiedJointVenture(boolean election) {
        String spouse = "859c03d1-af4a-447f-96aa-d19397048a48";
        String spouseBiz = "b0000000-5e00-4000-8000-000000000002";
        String primary = ScheduleSETy2026PdfSmokeTest.BIZ;
        String w2 = ScheduleSETy2026PdfSmokeTest.W2;
        Map<String, String> m = ScheduleSETy2026PdfSmokeTest.spouseOwnedScheduleC();
        m.put("/formW2s/#" + w2 + "/writableWages", dollar("0.00"));
        m.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("0.00"));
        m.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("0.00"));
        m.put("/formW2s/#" + w2 + "/writableFederalWithholding", dollar("0.00"));
        m.put("/scheduleCBusinesses", ScheduleATy2026PdfSmokeTest.collection(primary, spouseBiz));
        putShare(m, primary, w2, "Primary Share", true);
        putShare(m, spouseBiz, spouse, "Spouse Share", false);
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(m, spouseBiz);
        m.put("/scheduleCIsQualifiedJointVenture", bool(election));
        if (election) {
            m.put("/scheduleCQjvSpousesAreOnlyOwners", bool(true));
            m.put("/scheduleCQjvHeldThroughLlc", bool(false));
        }
        return m;
    }

    private static void putShare(Map<String, String> facts, String id, String filer, String name, boolean started) {
        String b = "/scheduleCBusinesses/#" + id + "/";
        facts.put(b + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(filer));
        facts.put(b + "businessName", string(name));
        facts.put(b + "writableGrossReceipts", dollar("30000.00"));
        facts.put(b + "writableTotalExpenses", dollar("10000.00"));
        facts.put(b + "accountingMethod", scheduleCEnum("cash"));
        facts.put(b + "startedOrAcquiredThisYear", bool(started));
        facts.put(b + "materiallyParticipates", bool(true));
    }

    private static void assertQualifiedJointVentureDollars(PDDocument doc) throws Exception {
        Map<String, String> primary = scheduleCPageNamed(doc, "Primary Share");
        Map<String, String> spouse = scheduleCPageNamed(doc, "Spouse Share");
        assertTrue(value(primary, "Page1[0].f1_1[0]").toUpperCase().contains("AVERY"), "primary proprietor");
        assertTrue(value(spouse, "Page1[0].f1_1[0]").toUpperCase().contains("BLAIR"), "spouse proprietor");
        for (Map<String, String> sc : List.of(primary, spouse)) {
            amount(sc, "Page1[0].f1_13[0]", 30000, "line 1");
            amount(sc, "Page1[0].f1_46[0]", 10000, "line 28");
            amount(sc, "Page1[0].f1_51[0]", 20000, "line 31");
            assertTrue(checked(sc, "Page1[0].c1_1[0]"), "F cash");
            assertTrue(checked(sc, "Page1[0].c1_2[0]"), "G yes");
        }
        assertTrue(checked(primary, "Page1[0].c1_3[0]"), "primary H");
        blank(spouse, "Page1[0].c1_3[0]", "spouse H");

        Map<String, String> primarySe = scheduleSePageNamed(doc, "AVERY");
        Map<String, String> spouseSe = scheduleSePageNamed(doc, "BLAIR");
        for (Map<String, String> se : List.of(primarySe, spouseSe)) {
            amount(se, "Page1[0].f1_7[0]", 18470, "4a");
            amount(se, "Page1[0].f1_19[0]", 2290, "10");
            amount(se, "Page1[0].f1_20[0]", 536, "11");
            amount(se, "Page1[0].f1_21[0]", 2826, "12");
            amount(se, "Page1[0].f1_22[0]", 1413, "13");
        }
        Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
        amount(s1, "Page1[0].f1_07[0]", 40000, "Schedule 1 line 3");
        amount(s1, "Page2[0].f2_05[0]", 2826, "Schedule 1 line 15");
        Map<String, String> s2 = fieldsOnPages(doc, "Schedule 2 (Form 1040) 2026");
        amount(s2, "Page1[0].f1_15[0]", 5652, "Schedule 2 line 4");
    }

    /** One Schedule SE page whose name field contains {@code name}. A second copy's fields may be renamed. */
    private static Map<String, String> scheduleSePageNamed(PDDocument doc, String name) throws Exception {
        PDFTextStripper stripper = new PDFTextStripper();
        var form = doc.getDocumentCatalog().getAcroForm();
        Map<String, String> found = null;
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            if (!stripper.getText(doc).contains(ScheduleSETy2026PdfSmokeTest.SE_FOOTER)) {
                continue;
            }
            Set<COSBase> widgets = new HashSet<>();
            for (PDAnnotation annotation : doc.getPage(i).getAnnotations()) {
                if (annotation instanceof PDAnnotationWidget widget) {
                    widgets.add(widget.getCOSObject());
                }
            }
            Map<String, String> values = new HashMap<>();
            for (PDField field : form.getFieldTree()) {
                if (field instanceof PDTerminalField terminal) {
                    for (PDAnnotationWidget widget : terminal.getWidgets()) {
                        if (widgets.contains(widget.getCOSObject())) {
                            String value = field.getValueAsString();
                            values.put(field.getFullyQualifiedName(), value == null ? "" : value.trim());
                        }
                    }
                }
            }
            String proprietor = null;
            for (var entry : values.entrySet()) {
                if (entry.getKey().endsWith("f1_1[0]")) {
                    proprietor = entry.getValue();
                }
            }
            if (proprietor == null || !proprietor.toUpperCase().contains(name)) {
                continue;
            }
            assertTrue(found == null, "one Schedule SE page contains " + name);
            Map<String, String> normalized = new HashMap<>();
            for (var entry : values.entrySet()) {
                int at = entry.getKey().lastIndexOf("Page1[0]");
                normalized.put(at >= 0 ? entry.getKey().substring(at) : entry.getKey(), entry.getValue());
            }
            found = normalized;
        }
        assertNotNull(found, "a Schedule SE page contains " + name);
        return found;
    }

    /** Proprietor names on Schedule SE pages that have a name field. One entry per Schedule SE. */
    private static List<String> scheduleSeProprietors(PDDocument doc) throws Exception {
        PDFTextStripper stripper = new PDFTextStripper();
        var form = doc.getDocumentCatalog().getAcroForm();
        List<String> names = new java.util.ArrayList<>();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            if (!stripper.getText(doc).contains(ScheduleSETy2026PdfSmokeTest.SE_FOOTER)) {
                continue;
            }
            Set<COSBase> widgets = new HashSet<>();
            for (PDAnnotation annotation : doc.getPage(i).getAnnotations()) {
                if (annotation instanceof PDAnnotationWidget widget) {
                    widgets.add(widget.getCOSObject());
                }
            }
            String proprietor = null;
            for (PDField field : form.getFieldTree()) {
                if (field instanceof PDTerminalField terminal) {
                    for (PDAnnotationWidget widget : terminal.getWidgets()) {
                        if (widgets.contains(widget.getCOSObject())
                                && field.getFullyQualifiedName().endsWith("f1_1[0]")) {
                            proprietor = field.getValueAsString();
                        }
                    }
                }
            }
            if (proprietor != null && !proprietor.isBlank()) {
                names.add(proprietor.trim());
            }
        }
        return names;
    }

    private static boolean checked(Map<String, String> fields, String suffix) {
        String v = value(fields, suffix);
        return !v.isEmpty() && !"Off".equals(v);
    }

    private static void assertHeaderBlank(Map<String, String> sc) {
        blank(sc, "Page1[0].f1_3[0]", "A");
        blank(sc, "Page1[0].f1_4[0]", "B");
        blank(sc, "Page1[0].BoxD[0].f1_6[0]", "D");
        blank(sc, "Page1[0].f1_7[0]", "E street");
        blank(sc, "Page1[0].f1_8[0]", "E apt");
        blank(sc, "Page1[0].f1_9[0]", "E city");
        blank(sc, "Page1[0].f1_10[0]", "E state");
        blank(sc, "Page1[0].f1_11[0]", "E ZIP");
        blank(sc, "Page1[0].c1_1[0]", "F cash");
        blank(sc, "Page1[0].c1_1[1]", "F accrual");
        blank(sc, "Page1[0].c1_1[2]", "F other");
        blank(sc, "Page1[0].f1_12[0]", "F specify");
        blank(sc, "Page1[0].c1_3[0]", "H");
        blank(sc, "Page1[0].c1_4[0]", "I Yes");
        blank(sc, "Page1[0].c1_4[1]", "I No");
        blank(sc, "Page1[0].c1_5[0]", "J Yes");
        blank(sc, "Page1[0].c1_5[1]", "J No");
    }

    /** One Schedule C page whose business name contains {@code businessName}. A second copy's fields may be renamed. */
    private static Map<String, String> scheduleCPageNamed(PDDocument doc, String businessName) throws Exception {
        PDFTextStripper stripper = new PDFTextStripper();
        var form = doc.getDocumentCatalog().getAcroForm();
        Map<String, String> found = null;
        StringBuilder seen = new StringBuilder();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            if (!stripper.getText(doc).contains(SC_FOOTER)) {
                continue;
            }
            Set<COSBase> widgets = new HashSet<>();
            for (PDAnnotation annotation : doc.getPage(i).getAnnotations()) {
                if (annotation instanceof PDAnnotationWidget widget) {
                    widgets.add(widget.getCOSObject());
                }
            }
            Map<String, String> values = new HashMap<>();
            for (PDField field : form.getFieldTree()) {
                if (field instanceof PDTerminalField terminal) {
                    for (PDAnnotationWidget widget : terminal.getWidgets()) {
                        if (widgets.contains(widget.getCOSObject())) {
                            String value = field.getValueAsString();
                            values.put(field.getFullyQualifiedName(), value == null ? "" : value.trim());
                        }
                    }
                }
            }
            // A second copy's root field is renamed (PDFBox legacy merge), so match the partial name.
            // Page 2 of Schedule C has the same footer and no business-name field.
            String name = null;
            for (var entry : values.entrySet()) {
                if (entry.getKey().endsWith("f1_5[0]")) {
                    name = entry.getValue();
                }
            }
            seen.append("page ")
                    .append(i + 1)
                    .append(" name=")
                    .append(name)
                    .append(" keys=")
                    .append(values.keySet())
                    .append('\n');
            if (name == null || !name.contains(businessName)) {
                continue;
            }
            assertTrue(found == null, "one Schedule C page contains " + businessName);
            Map<String, String> normalized = new HashMap<>();
            for (var entry : values.entrySet()) {
                int at = entry.getKey().lastIndexOf("Page1[0]");
                if (at < 0) {
                    at = entry.getKey().lastIndexOf("Page2[0]");
                }
                normalized.put(at >= 0 ? entry.getKey().substring(at) : entry.getKey(), entry.getValue());
            }
            found = normalized;
        }
        assertNotNull(found, "a Schedule C page contains " + businessName + "\n" + seen);
        return found;
    }

    private static String scheduleCPage(PDDocument doc) throws Exception {
        PDFTextStripper stripper = new PDFTextStripper();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            String page = stripper.getText(doc);
            if (page.contains(SC_FOOTER)) {
                return page;
            }
        }
        throw new AssertionError("Schedule C page missing");
    }

    static void header(
            Map<String, String> facts,
            String activity,
            String product,
            String code,
            boolean hasEin,
            String einPrefix,
            String einSerial,
            boolean atHome,
            String method) {
        String b = biz();
        facts.put(b + "principalBusinessActivity", string(activity));
        facts.put(b + "principalProductOrService", string(product));
        facts.put(b + "principalBusinessCode", string(code));
        facts.put(b + "hasEmployerIdNumber", bool(hasEin));
        if (hasEin) {
            facts.put(b + "employerIdNumber", ein(einPrefix, einSerial));
        }
        facts.put(b + "businessConductedAtHome", bool(atHome));
        facts.put(b + "accountingMethod", scheduleCEnum(method));
    }

    static String scheduleCEnum(String value) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"/scheduleCAccountingMethodOptions\"}}";
    }

    static String ein(String prefix, String serial) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EinWrapper\",\"item\":{\"prefix\":\"" + prefix
                + "\",\"serial\":\"" + serial + "\"}}";
    }

    static String address(String street, String line2, String city, String state, String zip) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"" + street
                + "\",\"streetAddressLine2\":\"" + line2 + "\",\"city\":\"" + city + "\",\"postalCode\":\"" + zip
                + "\",\"stateOrProvence\":\"" + state + "\"}}";
    }
}
