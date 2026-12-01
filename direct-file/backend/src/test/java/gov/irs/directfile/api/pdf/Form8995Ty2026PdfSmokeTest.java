package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import gov.irs.factgraph.Graph;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;

import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.collectionItem;
import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.fieldsOnPages;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.EMPTY_COLLECTION;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.day;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.tin;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.collection;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generatePublicPrint;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.BIZ;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.W2;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.amount;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.blank;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.selfEmployed;
import static gov.irs.directfile.api.pdf.ScheduleSETy2026PdfSmokeTest.value;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #17: 2026 draft Form 8995 (https://www.irs.gov/pub/irs-dft/f8995--dft.pdf, Created 5/1/26, SHA-256
 * d698390e2990de21b8df9ccb485f9309b817707d4871581118337bf7c1b14fd8) through the real PdfService. The cover sheet is
 * dropped. Column (c) is Schedule C net profit or loss minus that row's share of the deductible part of
 * self-employment tax, and the rows sum to line 2. Lines 18 and 19 print the absolute value inside the preprinted
 * parentheses. Sign and submit stay blocked: there is no MeF mapping.
 *
 * <p>Golden end-to-end scenarios (synthetic data; made-up name, test-only 900-area number), Florida, single, no
 * W-2 wages, standard deduction. Line 14 caps the deduction: Schedule C gross receipts $60,000 and expenses
 * $10,000. Loss year: gross receipts $1,000 and expenses $6,000, so line 16 is blank and line 18 carries $5,000.
 */
class Form8995Ty2026PdfSmokeTest {
    static final String FOOTER = "Form 8995 (2026)";
    static final String ROW_I = "Table[0].Row1i[0].";
    static final String ROW_II = "Table[0].Row1ii[0].";

    /** One Schedule C business, wages $0, Florida, so the public print is not a PA-40. */
    static Map<String, String> florida(String gross, String expenses) {
        Map<String, String> m = selfEmployed("0.00", "0.00", gross);
        m.put("/scheduleCBusinesses/#" + BIZ + "/writableTotalExpenses", dollar(expenses));
        m.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        return m;
    }

    static String dollars(Graph graph, String path) {
        var r = graph.get(path);
        assertTrue(r.complete(), path + " complete, was " + r);
        return new BigDecimal(r.get().toString()).setScale(2).toPlainString();
    }

    static void submissionStillBlocked(Graph graph) {
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph), "Form 8995 prints");
        assertEquals(Boolean.TRUE, graph.get("/form8995Required").get());
        assertEquals(Boolean.TRUE, graph.get("/flowKnockoutForm8995WithoutTy2026Template").get());
        assertEquals(Boolean.TRUE, graph.get("/flowIsKnockedOut").get(), "no MeF mapping");
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaScheduleC").get());
    }

    /**
     * Line 14 caps line 17. Worked figures, whole dollars: net profit $50,000; deductible SE tax $3,533; line 2
     * $46,467; line 5 round(20% x 46,467) = $9,293; line 11 $46,467 − $16,100 = $30,367; line 14 round(20% x
     * 30,367) = $6,073. One business, so column (c) equals line 2. 26 U.S.C. 199A(a), (b)(2)(A).
     */
    @Test
    void line14CapsTheDeductionAndColumnCEqualsLine2() throws Exception {
        Map<String, String> facts = florida("60000.00", "10000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("46467.00", dollars(graph, "/form8995Line2"));
        assertEquals("9293.00", dollars(graph, "/form8995Line5"));
        assertEquals("9293.00", dollars(graph, "/form8995Line10"));
        assertEquals("30367.00", dollars(graph, "/form8995Line11"));
        assertEquals("6073.00", dollars(graph, "/form8995Line14"));
        assertEquals("6073.00", dollars(graph, "/form8995Line15"));
        assertEquals("400.00", dollars(graph, "/form8995Line16"));
        assertEquals("6073.00", dollars(graph, "/form8995Line17"));
        assertEquals(dollars(graph, "/form8995Line2"), dollars(graph, "/form8995Line1iQbi"));
        assertFalse(graph.get("/form8995Line1iiName").complete(), "no second business");
        assertEquals("0.00", dollars(graph, "/form8995Line18Pdf"));
        assertEquals("0.00", dollars(graph, "/form8995Line19Pdf"));
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertFalse(f.isEmpty(), "Form 8995 printed");
            assertTrue(value(f, "Page1[0].f1_1[0]").toUpperCase().contains("EXAMPLETON"), "name");
            assertEquals("900000001", value(f, "Page1[0].f1_2[0]").replaceAll("\\D", ""), "TIN");
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Synthetic Consulting"), "1(i)(a)");
            assertEquals("900000001", value(f, ROW_I + "f1_4[0]").replaceAll("\\D", ""), "1(i)(b)");
            amount(f, ROW_I + "f1_5[0]", 46467, "1(i)(c)");
            blank(f, ROW_II + "f1_6[0]", "1(ii)(a)");
            blank(f, ROW_II + "f1_7[0]", "1(ii)(b)");
            blank(f, ROW_II + "f1_8[0]", "1(ii)(c)");
            blank(f, "Table[0].Row1iii[0].f1_9[0]", "1(iii)");
            blank(f, "Table[0].Row1iv[0].f1_12[0]", "1(iv)");
            blank(f, "Table[0].Row1v[0].f1_15[0]", "1(v)");
            amount(f, "Page1[0].f1_18[0]", 46467, "2");
            blank(f, "Page1[0].f1_19[0]", "3");
            amount(f, "Page1[0].f1_20[0]", 46467, "4");
            amount(f, "Page1[0].f1_21[0]", 9293, "5");
            blank(f, "Page1[0].f1_22[0]", "6");
            blank(f, "Page1[0].f1_23[0]", "7");
            amount(f, "Page1[0].f1_24[0]", 0, "8");
            blank(f, "Page1[0].f1_25[0]", "9");
            amount(f, "Page1[0].f1_26[0]", 9293, "10");
            amount(f, "Page1[0].f1_27[0]", 30367, "11");
            blank(f, "Page1[0].f1_28[0]", "12");
            amount(f, "Page1[0].f1_29[0]", 30367, "13");
            amount(f, "Page1[0].f1_30[0]", 6073, "14");
            amount(f, "Page1[0].f1_31[0]", 6073, "15");
            amount(f, "Page1[0].f1_32[0]", 400, "16");
            amount(f, "Page1[0].f1_33[0]", 6073, "17");
            amount(f, "Page1[0].f1_34[0]", 0, "18");
            assertFalse(value(f, "Page1[0].f1_34[0]").startsWith("-"), "18 absolute");
            amount(f, "Page1[0].f1_35[0]", 0, "19");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page2[0].f2_05[0]", 6073, "Form 1040 line 13b");
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
    }

    /**
     * The same line 14 income limitation, on the line-item Schedule C path (advertising $10,000; the single expense
     * total is not stored; no inventory) with $9,800 of estimated tax payments on Form 1040 line 26. Whole dollars,
     * rounded half up: line 31 $50,000; Schedule SE line 4a $46,175; line 12 $7,065; line 13 $3,533; Form 8995 line 2
     * $46,467; line 5 $9,293; line 11 $30,367; line 14 $6,073; line 17 $6,073; Form 1040 line 13b $6,073; line 13a
     * $0. The public print is not refused. 26 U.S.C. 162, 1402(a)(12), 1401, 164(f), 199A(a). Rev. Proc. 2025-32
     * §4.01 Table 3 and §4.14.
     */
    @Test
    void lineItemScheduleCPrintsForm8995WhenLine14LimitsTheDeduction() throws Exception {
        Map<String, String> facts = florida("60000.00", "0.00");
        String b = "/scheduleCBusinesses/#" + BIZ + "/";
        facts.remove(b + "writableTotalExpenses");
        facts.put(b + "writableReturnsAndAllowances", dollar("0.00"));
        facts.put(b + "writableOtherIncome", dollar("0.00"));
        facts.put(b + "hasDeductibleExpenses", bool(true));
        facts.put(
                b + "expenseLinesChosen",
                "{\"$type\":\"gov.irs.factgraph.persisters.MultEnumWrapper\",\"item\":{\"enumOptionsPath\":\"/scheduleCExpenseLineOptions\",\"values\":[\"advertising\"]}}");
        facts.put(b + "writableAdvertising", dollar("10000.00"));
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
            facts.put(b + stop, bool(false));
        }
        facts.put("/paidEstimatedTaxesOrFromLastYear", bool(true));
        facts.put("/paidEstimatedTaxesOrFromLastYearUnderDifferentName", bool(false));
        facts.put(
                "/paidEstimatedTaxesWithFormerSpouse",
                enumValue("neither", "/paidEstimatedTaxesWithFormerSpouseOptions"));
        facts.put("/estimatedTaxPaymentWritable", dollar("9800.00"));
        facts.put("/form2210WaiverRequested", bool(false));
        facts.put("/form2210AnnualizedIncome", bool(false));
        facts.put("/form2210WithholdingOnActualDates", bool(false));
        facts.put("/form2210FiledJointReturnPriorYear", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals(
                Boolean.FALSE, graph.get(b + "usesLegacyExpenseBucket").get(), "line items, not the expense total");
        assertEquals("10000.00", dollars(graph, b + "line28"));
        assertEquals("50000.00", dollars(graph, "/scheduleCNetProfitOrLoss"));
        assertEquals("46175.00", dollars(graph, "/primaryFilerSeNetEarnings"));
        assertEquals("7065.00", dollars(graph, "/selfEmploymentTax"));
        assertEquals("3533.00", dollars(graph, "/deductibleSelfEmploymentTax"));
        assertEquals("50000.00", dollars(graph, "/schedule1Line3"));
        assertEquals("3533.00", dollars(graph, "/schedule1Line15"));
        assertEquals("7065.00", dollars(graph, "/schedule2Line4"));
        assertEquals("46467.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("46467.00", dollars(graph, "/form8995Line2"));
        assertEquals("9293.00", dollars(graph, "/form8995Line5"));
        assertEquals("9293.00", dollars(graph, "/form8995Line10"));
        assertEquals("30367.00", dollars(graph, "/form8995Line11"));
        assertEquals("6073.00", dollars(graph, "/form8995Line14"));
        assertEquals("6073.00", dollars(graph, "/form8995Line15"));
        assertEquals("400.00", dollars(graph, "/form8995Line16"));
        assertEquals("6073.00", dollars(graph, "/form8995Line17"));
        assertEquals("0.00", dollars(graph, "/schedule1ALine44"));
        assertEquals("6073.00", dollars(graph, "/qualifiedBusinessIncomeDeduction"));
        assertEquals("24294.00", dollars(graph, "/taxableIncome"));
        assertEquals("2665.00", dollars(graph, "/tentativeTaxFromTaxableIncome"));
        assertEquals("9800.00", dollars(graph, "/estimatedAndFromLastYear"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutForm2210").get());
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertFalse(f.isEmpty(), "Form 8995 printed");
            amount(f, ROW_I + "f1_5[0]", 46467, "1(i)(c)");
            amount(f, "Page1[0].f1_18[0]", 46467, "2");
            amount(f, "Page1[0].f1_21[0]", 9293, "5");
            amount(f, "Page1[0].f1_27[0]", 30367, "11");
            amount(f, "Page1[0].f1_30[0]", 6073, "14");
            amount(f, "Page1[0].f1_31[0]", 6073, "15");
            amount(f, "Page1[0].f1_32[0]", 400, "16");
            amount(f, "Page1[0].f1_33[0]", 6073, "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            blank(f1040, "Page2[0].f2_04[0]", "Form 1040 line 13a");
            amount(f1040, "Page2[0].f2_05[0]", 6073, "Form 1040 line 13b");
            Map<String, String> se = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(se, "Page1[0].f1_7[0]", 46175, "Schedule SE line 4a");
            amount(se, "Page1[0].f1_21[0]", 7065, "Schedule SE line 12");
            Map<String, String> s1 = fieldsOnPages(doc, "Schedule 1 (Form 1040) 2026");
            amount(s1, "Page1[0].f1_07[0]", 50000, "Schedule 1 line 3");
            amount(s1, "Page2[0].f2_05[0]", 3533, "Schedule 1 line 15");
            Map<String, String> s2 = fieldsOnPages(doc, "Schedule 2 (Form 1040) 2026");
            amount(s2, "Page1[0].f1_15[0]", 7065, "Schedule 2 line 4");
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
    }

    /**
     * Two positive businesses. The larger net is the plug. Round(3,533 x 20,000 / 50,000) = 1,413, so column (c) is
     * 30,000 − 2,120 = 27,880 and 20,000 − 1,413 = 18,587, which sum to line 2. 26 U.S.C. 6102(a).
     */
    @Test
    void twoPositiveBusinessesSplitTheDeductibleSelfEmploymentTax() throws Exception {
        Map<String, String> facts = florida("30000.00", "0.00");
        String biz2 = "b0000000-5e00-4000-8000-000000000002";
        facts.put("/scheduleCBusinesses", collection(BIZ, biz2));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/filer", collectionItem(W2));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/businessName", string("Second Consulting"));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/writableGrossReceipts", dollar("20000.00"));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/writableTotalExpenses", dollar("0.00"));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(facts, biz2);
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("46467.00", dollars(graph, "/form8995Line2"));
        assertEquals("27880.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("18587.00", dollars(graph, "/form8995Line1iiQbi"));
        submissionStillBlocked(graph);
    }

    /**
     * A loss year still prints Form 8995. Line 16 does not say "enter -0-", so $0 is blank. Line 18 carries the
     * loss forward inside preprinted parentheses (26 U.S.C. 199A(c)(2)). Form 1040 line 13b stays blank.
     */
    @Test
    void lossYearLeavesLine16BlankAndPrintsLine18Carryforward() throws Exception {
        Map<String, String> facts = florida("1000.00", "6000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("-5000.00", dollars(graph, "/form8995Line2"));
        assertEquals("-5000.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("0.00", dollars(graph, "/form8995Line4"));
        assertEquals("0.00", dollars(graph, "/form8995Line16"));
        assertEquals("0.00", dollars(graph, "/form8995Line17"));
        assertEquals("-5000.00", dollars(graph, "/form8995Line18"));
        assertEquals("5000.00", dollars(graph, "/form8995Line18Pdf"));
        assertEquals("0.00", dollars(graph, "/form8995Line19Pdf"));
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            String columnC = value(f, ROW_I + "f1_5[0]");
            assertTrue(columnC.startsWith("-"), "1(i)(c) is a loss: " + columnC);
            amount(f, ROW_I + "f1_5[0]", 5000, "1(i)(c)");
            String line2 = value(f, "Page1[0].f1_18[0]");
            assertTrue(line2.startsWith("-"), "line 2 is a loss: " + line2);
            amount(f, "Page1[0].f1_18[0]", 5000, "2");
            amount(f, "Page1[0].f1_20[0]", 0, "4");
            blank(f, "Page1[0].f1_32[0]", "16");
            blank(f, "Page1[0].f1_33[0]", "17");
            amount(f, "Page1[0].f1_34[0]", 5000, "18");
            assertFalse(value(f, "Page1[0].f1_34[0]").startsWith("-"), "18 absolute");
            amount(f, "Page1[0].f1_35[0]", 0, "19");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            blank(f1040, "Page2[0].f2_05[0]", "Form 1040 line 13b");
        }
    }

    /**
     * Lines 1(i) through 1(v) are the only rows. 2026 Instructions for Form 8995 draft, PDF p. 5, line 2: a return
     * with more than five trades or businesses must attach a statement. This package does not, so six businesses
     * refuse the print. Five still print.
     */
    @Test
    void moreThanFiveBusinessesRefusesThePrint() throws Exception {
        Map<String, String> five = businesses(5);
        Graph fiveGraph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(five));
        assertEquals(Boolean.FALSE, fiveGraph.get("/flowKnockoutForm8995MoreThanFiveBusinesses").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(fiveGraph), "five businesses still print");

        Map<String, String> six = businesses(6);
        Graph sixGraph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(six));
        assertEquals(Boolean.TRUE, sixGraph.get("/flowKnockoutForm8995MoreThanFiveBusinesses").get());
        assertEquals(Boolean.TRUE, sixGraph.get("/flowIsKnockedOut").get());
        assertEquals(
                List.of("/flowKnockoutForm8995MoreThanFiveBusinesses"),
                PrintRefusingKnockouts.refusingPaths(sixGraph));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(six));
        assertEquals(
                List.of("/flowKnockoutForm8995MoreThanFiveBusinesses"),
                e.getBody().getProperties().get("blockingFacts"));
    }

    /**
     * Treas. Reg. 1.199A-3(b)(1)(vi): each trade is reduced by the deductible part of self-employment tax
     * attributable to that trade. The spouse's net profit is $350, under the $400 net-earnings threshold
     * (26 U.S.C. 1402(b)(2)), so that filer's deductible self-employment tax is $0 and column (c) stays $350.
     * Pooling both filers' deductible tax would reduce that row.
     */
    @Test
    void marriedFilingJointlySplitsDeductibleSelfEmploymentTaxPerFiler() throws Exception {
        Map<String, String> facts = florida("60000.00", "10000.00");
        String spouse = "859c03d1-af4a-447f-96aa-d19397048a48";
        String biz2 = "b0000000-5e00-4000-8000-000000000002";
        facts.put("/filingStatus", enumValue("marriedFilingJointly", "/filingStatusOptions"));
        facts.put("/maritalStatus", enumValue("married", "/maritalStatusOptions"));
        String s = "/filers/#" + spouse + "/";
        facts.put(s + "firstName", string("Blair"));
        facts.put(s + "writableMiddleInitial", string("R"));
        facts.put(s + "lastName", string("Exampleton"));
        facts.put(s + "tin", tin("900", "00", "0002"));
        facts.put(s + "dateOfBirth", day("1987-06-06"));
        facts.put(s + "isUsCitizenFullYear", bool(true));
        facts.put(s + "isBlind", bool(false));
        facts.put(s + "isDisabled", bool(false));
        facts.put(s + "isStudent", bool(false));
        facts.put(s + "occupation", string("writer"));
        facts.put(s + "canBeClaimed", bool(false));
        facts.put("/MFJRequiredToFile", bool(true));
        facts.put("/MFJDependentsFilingForCredits", bool(false));
        facts.put("/scheduleCBusinesses", collection(BIZ, biz2));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/filer", collectionItem(spouse));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/businessName", string("Spouse Consulting"));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/writableGrossReceipts", dollar("350.00"));
        facts.put("/scheduleCBusinesses/#" + biz2 + "/writableTotalExpenses", dollar("0.00"));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(facts, biz2);
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("3533.00", dollars(graph, "/primaryFilerDeductibleSelfEmploymentTax"));
        assertEquals("0.00", dollars(graph, "/secondaryFilerDeductibleSelfEmploymentTax"));
        assertEquals("46467.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("350.00", dollars(graph, "/form8995Line1iiQbi"));
        assertEquals("46817.00", dollars(graph, "/form8995Line2"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleCSpouseBusiness").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph), "spouse Schedule C still prints");

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            amount(f, ROW_I + "f1_5[0]", 46467, "1(i)(c) primary");
            amount(f, ROW_II + "f1_8[0]", 350, "1(ii)(c) spouse, no SE tax");
            amount(f, "Page1[0].f1_18[0]", 46817, "2");
        }
    }

    /**
     * Box 5 only, no Schedule C. Ordinary dividends $2,000 are also the qualified REIT amount. Line 9 is $400
     * (26 U.S.C. 199A(b)(1)(B)). The single standard deduction $16,100 exceeds AGI $2,000, so line 11 is $0 and
     * line 17 is $0 (26 U.S.C. 199A(a)). 2026 Instructions for Form 8995 draft, PDF p. 5.
     */
    @Test
    void qualifiedReitDividendsPrintOnLines6And9AndTheIncomeLimitIsZero() throws Exception {
        Map<String, String> facts = florida("0.00", "0.00");
        facts.put("/hadSelfEmploymentIncome", bool(false));
        facts.put("/scheduleCBusinesses", EMPTY_COLLECTION);
        facts.put("/scheduleCBusinessesIsDone", bool(true));
        reitDividend(facts, "2000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals(Boolean.FALSE, graph.get("/form8995HasQbi").get());
        assertEquals("2000.00", dollars(graph, "/ordinaryDividends"));
        assertEquals("2000.00", dollars(graph, "/agi"));
        assertEquals("2000.00", dollars(graph, "/form8995Line6"));
        assertEquals("2000.00", dollars(graph, "/form8995Line8"));
        assertEquals("400.00", dollars(graph, "/form8995Line9"));
        assertEquals("0.00", dollars(graph, "/form8995Line11"));
        assertEquals("0.00", dollars(graph, "/form8995Line14"));
        assertEquals("0.00", dollars(graph, "/form8995Line17"));
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            amount(f, "Page1[0].f1_22[0]", 2000, "6");
            blank(f, "Page1[0].f1_23[0]", "7");
            amount(f, "Page1[0].f1_24[0]", 2000, "8");
            amount(f, "Page1[0].f1_25[0]", 400, "9");
            blank(f, "Page1[0].f1_33[0]", "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            blank(f1040, "Page2[0].f2_05[0]", "Form 1040 line 13b");
        }
    }

    /**
     * Schedule C gross receipts $60,000 and expenses $10,000, plus box 5 $2,000. Line 9 is $400. Line 11 is $32,367
     * and line 14 is round(20% × 32,367) = $6,473, which caps line 17 (26 U.S.C. 199A(a), (b)(1)(B)).
     */
    @Test
    void scheduleCPlusQualifiedReitDividendsPrintsTheReitComponent() throws Exception {
        Map<String, String> facts = florida("60000.00", "10000.00");
        reitDividend(facts, "2000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("46467.00", dollars(graph, "/form8995Line2"));
        assertEquals("9293.00", dollars(graph, "/form8995Line5"));
        assertEquals("2000.00", dollars(graph, "/form8995Line6"));
        assertEquals("400.00", dollars(graph, "/form8995Line9"));
        assertEquals("9693.00", dollars(graph, "/form8995Line10"));
        assertEquals("32367.00", dollars(graph, "/form8995Line11"));
        assertEquals("6473.00", dollars(graph, "/form8995Line14"));
        assertEquals("6473.00", dollars(graph, "/form8995Line17"));
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            amount(f, "Page1[0].f1_22[0]", 2000, "6");
            amount(f, "Page1[0].f1_24[0]", 2000, "8");
            amount(f, "Page1[0].f1_25[0]", 400, "9");
            amount(f, "Page1[0].f1_33[0]", 6473, "17");
        }
    }

    /** One 1099-DIV whose box 1a and box 5 are the same qualified REIT amount. The 45-day answer is yes. */
    static void reitDividend(Map<String, String> facts, String amount) {
        String div = "d8995000-0000-4000-8000-000000000001";
        facts.put("/dividendReports", collection(div));
        facts.put("/dividendReports/#" + div + "/filer", collectionItem(W2));
        facts.put("/dividendReports/#" + div + "/payer", string("Synthetic REIT Fund"));
        facts.put("/dividendReports/#" + div + "/ordinaryDividends", dollar(amount));
        facts.put("/dividendReports/#" + div + "/writableSection199ADividends", dollar(amount));
        facts.put("/dividendReports/#" + div + "/section199ADividendsHoldingPeriodMet", bool(true));
        facts.put("/dividendReports/#" + div + "/hasUnsupportedBoxes", bool(false));
        facts.put("/dividendReports/#" + div + "/receivedAsNominee", bool(false));
        facts.put("/dividendReports/#" + div + "/hasSeenLastAvailableScreen", bool(true));
        facts.put("/dividendReportsIsDone", bool(true));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
    }

    /** count simple primary-filer Schedule C businesses, each with $1,000 of gross receipts and no expenses. */
    static Map<String, String> businesses(int count) {
        Map<String, String> facts = florida("1000.00", "0.00");
        String[] ids = new String[count];
        for (int i = 0; i < count; i++) {
            ids[i] = String.format("b0000000-5e00-4000-8000-00000000000%d", i + 1);
        }
        facts.put("/scheduleCBusinesses", collection(ids));
        for (int i = 0; i < count; i++) {
            String id = ids[i];
            facts.put("/scheduleCBusinesses/#" + id + "/filer", collectionItem(W2));
            facts.put("/scheduleCBusinesses/#" + id + "/businessName", string("Consulting " + (i + 1)));
            facts.put("/scheduleCBusinesses/#" + id + "/writableGrossReceipts", dollar("1000.00"));
            facts.put("/scheduleCBusinesses/#" + id + "/writableTotalExpenses", dollar("0.00"));
            ScheduleSETy2026PdfSmokeTest.qbiAnswers(facts, id);
        }
        return facts;
    }

    /**
     * Section 162 rental on Form 8995 line 1. Wages $50,000 plus rents $18,000 and expenses $6,000. Column (b) stays
     * blank. 26 U.S.C. 199A(c)(1), 1402(a)(1). Rev. Proc. 2025-32 §4.14 standard deduction $16,100. Line 11 is
     * $45,900. Line 5 is $2,400. Line 14 is $9,180. Line 17 is $2,400.
     */
    @Test
    void scheduleESection162RentalPrintsOnLine1WithTinBlank() throws Exception {
        String prop = "e0000000-5e00-4000-8000-000000000001";
        Map<String, String> facts = ScheduleBAndETy2026PdfSmokeTest.partI();
        facts.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        facts.put("/scheduleERentalIsTradeOrBusiness", bool(true));
        facts.put("/scheduleEWritableRents", dollar("18000.00"));
        facts.put("/scheduleEWritableRoyalties", dollar("0.00"));
        facts.put("/scheduleEWritableExpenses", dollar("6000.00"));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
        facts.put("/qbiIsCooperativePatron", bool(false));
        facts.put("/scheduleEProperties", collection(prop));
        facts.put("/scheduleEPropertiesIsDone", bool(true));
        String p = "/scheduleEProperties/#" + prop + "/";
        facts.put(p + "propertyName", string("Oak Street Rental"));
        facts.put(p + "writableRents", dollar("18000.00"));
        facts.put(p + "writableRoyalties", dollar("0.00"));
        facts.put(p + "writableExpenses", dollar("6000.00"));
        facts.put(p + "materiallyParticipates", bool(true));
        facts.put(p + "reliesOnRp201938SafeHarbor", bool(false));
        facts.put(p + "isAggregated", bool(false));
        facts.put(p + "hasSuspendedPassiveLoss", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("12000.00", dollars(graph, "/form8995Line2"));
        assertEquals("12000.00", dollars(graph, "/form8995Line1iQbi"));
        assertTrue(graph.get("/form8995Line1iTin").complete(), "column (b) is the filer's SSN");
        assertEquals("2400.00", dollars(graph, "/form8995Line5"));
        assertEquals("45900.00", dollars(graph, "/form8995Line11"));
        assertEquals("9180.00", dollars(graph, "/form8995Line14"));
        assertEquals("2400.00", dollars(graph, "/form8995Line15"));
        assertEquals("400.00", dollars(graph, "/form8995Line16"));
        assertEquals("2400.00", dollars(graph, "/form8995Line17"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleETradeOrBusinessQbi").get());
        submissionStillBlocked(graph);
        for (String stop : new String[] {
            "reliesOnRp201938SafeHarbor", "isAggregated", "hasSuspendedPassiveLoss"
        }) {
            Map<String, String> stopped = new java.util.HashMap<>(facts);
            stopped.put(p + stop, bool(true));
            Graph stoppedGraph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                    .getGraph(PrintRefusingKnockoutsTest.smoke(stopped));
            assertEquals(Boolean.TRUE, stoppedGraph.get("/flowKnockoutScheduleETradeOrBusinessQbi").get(), stop);
            if (stop.equals("isAggregated")) {
                assertFalse(stoppedGraph.get("/form8995Line1iTin").complete(), "aggregated line 1(b) blank");
            } else {
                assertTrue(stoppedGraph.get("/form8995Line1iTin").complete(), stop);
            }
        }
        Map<String, String> rentsOver = new java.util.HashMap<>(facts);
        rentsOver.put("/scheduleEWritableRents", dollar("10000.00"));
        Graph rentsOverGraph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(rentsOver));
        assertEquals(Boolean.TRUE, rentsOverGraph.get("/flowKnockoutScheduleETradeOrBusinessQbi").get(), "rents");

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Oak Street Rental"), "1(i)(a)");
            assertEquals("900000001", value(f, ROW_I + "f1_4[0]").replaceAll("\\D", ""), "1(i)(b)");
            amount(f, ROW_I + "f1_5[0]", 12000, "1(i)(c)");
            amount(f, "Page1[0].f1_18[0]", 12000, "2");
            amount(f, "Page1[0].f1_33[0]", 2400, "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page2[0].f2_05[0]", 2400, "Form 1040 line 13b");
        }
    }

    /**
     * Single, Florida, W-2 $60,000, withholding $12,000. One S corporation, material participation, box 1 $40,000,
     * box 17 code V QBI $40,000. Schedule E line 28 column (k), line 32, and line 41 are $40,000. No Schedule SE.
     * Form 8995 line 1 is $40,000, line 5 is $8,000, line 11 is $83,900, line 15 and line 17 are $8,000. Taxable
     * income $75,900. Tax $11,416. Overpayment $584. 26 U.S.C. 199A(a), (b)(2), (c)(1). Submission stays blocked.
     */
    @Test
    void form1120SBox17CodeVPrintsOnForm8995Line1() throws Exception {
        String id = ScheduleBAndETy2026PdfSmokeTest.K1;
        String w2 = ScheduleBAndETy2026PdfSmokeTest.W2;
        Map<String, String> facts = ScheduleBAndETy2026PdfSmokeTest.partI();
        facts.put("/formW2s/#" + w2 + "/writableWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableFederalWithholding", dollar("12000.00"));
        facts.put("/hadScheduleEIncome", bool(false));
        facts.put("/scheduleEWritableRents", dollar("0.00"));
        facts.put("/scheduleEWritableRoyalties", dollar("0.00"));
        facts.put("/scheduleEWritableExpenses", dollar("0.00"));
        facts.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        facts.put("/hadSelfEmploymentIncome", bool(false));
        ScheduleBAndETy2026PdfSmokeTest.partIIGate(facts);
        facts.put("/scheduleEK1s", collection(id));
        ScheduleBAndETy2026PdfSmokeTest.k1(facts, id, "Northwind Inc", "S", "40000.00");
        String p = "/scheduleEK1s/#" + id + "/";
        facts.put(p + "hasQbiStatement", bool(true));
        facts.put(p + "employerIdentificationNumber", ScheduleCTy2026PdfSmokeTest.ein("12", "3456789"));
        facts.put(p + "form1120SBox17VQbi", dollar("40000.00"));
        facts.put(p + "form1120SBox17VMoreThanOneTrade", bool(false));
        facts.put(p + "form1120SBox17VAggregationElection", bool(false));
        facts.put(p + "form1120SBox17VQualifiedReitDividends", dollar("0.00"));
        facts.put(p + "form1120SBox17VQualifiedPtpIncome", dollar("0.00"));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
        facts.put("/qbiIsCooperativePatron", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("40000.00", dollars(graph, "/scheduleEPartIILine28AColumnK"));
        assertEquals("40000.00", dollars(graph, "/scheduleEPartIILine32"));
        assertEquals("40000.00", dollars(graph, "/scheduleELine41"));
        assertEquals(Boolean.FALSE, graph.get("/primaryFilerSeTaxApplies").get());
        assertEquals("100000.00", dollars(graph, "/agi"));
        assertEquals("16100.00", dollars(graph, "/standardDeduction"));
        assertEquals("Northwind Inc", graph.get("/form8995Line1iName").get().toString());
        assertEquals("12-3456789", graph.get("/form8995Line1iTin").get().toString());
        assertEquals("40000.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("40000.00", dollars(graph, "/form8995Line2"));
        assertEquals("8000.00", dollars(graph, "/form8995Line5"));
        assertEquals("83900.00", dollars(graph, "/form8995Line11"));
        assertEquals("0.00", dollars(graph, "/form8995Line12"));
        assertEquals("16780.00", dollars(graph, "/form8995Line14"));
        assertEquals("8000.00", dollars(graph, "/form8995Line15"));
        assertEquals("400.00", dollars(graph, "/form8995Line16"));
        assertEquals("8000.00", dollars(graph, "/form8995Line17"));
        assertEquals("75900.00", dollars(graph, "/taxableIncome"));
        assertEquals("11416.00", dollars(graph, "/totalTax"));
        assertEquals("584.00", dollars(graph, "/overpayment"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleEPartIIQbiCode").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutQbiAboveThreshold").get());
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains(ScheduleSETy2026PdfSmokeTest.SE_FOOTER), "no Schedule SE");
            Map<String, String> se = fieldsOnPages(doc, ScheduleBAndETy2026PdfSmokeTest.SE_FOOTER);
            assertTrue(value(se, "f2_6[0]").contains("Northwind Inc"), "line 28 name");
            assertEquals("S", value(se, "f2_7[0]").trim(), "line 28 column (b)");
            assertEquals("123456789", value(se, "f2_8[0]").replaceAll("\\D", ""), "line 28 column (d)");
            amount(se, "f2_22[0]", 40000, "line 28 column (k)");
            amount(se, "f2_42[0]", 40000, "line 29a column (k)");
            amount(se, "f2_50[0]", 40000, "line 32");
            amount(se, "f3_4[0]", 40000, "line 41");
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Northwind Inc"), "1(i)(a)");
            assertEquals("123456789", value(f, ROW_I + "f1_4[0]").replaceAll("\\D", ""), "1(i)(b)");
            amount(f, ROW_I + "f1_5[0]", 40000, "1(i)(c)");
            amount(f, "Page1[0].f1_18[0]", 40000, "2");
            amount(f, "Page1[0].f1_21[0]", 8000, "5");
            amount(f, "Page1[0].f1_27[0]", 83900, "11");
            amount(f, "Page1[0].f1_30[0]", 16780, "14");
            amount(f, "Page1[0].f1_31[0]", 8000, "15");
            amount(f, "Page1[0].f1_33[0]", 8000, "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page2[0].f2_05[0]", 8000, "Form 1040 line 13b");
        }
    }

    /**
     * Single, Florida, W-2 $60,000, withholding $12,000. One general partnership, material participation, box 1
     * $40,000, box 4a $0, box 14 code A $40,000, box 20 code Z QBI $40,000. Schedule SE line 4a is $36,940, line 12
     * is $5,652, and line 13 is $2,826. Form 8995 line 1(c) is $37,174. Line 5 and line 15 are $7,435. Taxable income
     * $73,639. Tax $10,910. Total tax $16,562. Balance due $4,562. 26 U.S.C. 199A(c)(1). Treas. Reg.
     * 1.199A-3(b)(1)(vi). Submission stays blocked.
     */
    @Test
    void form1065Box20CodeZPrintsOnForm8995Line1() throws Exception {
        String id = ScheduleBAndETy2026PdfSmokeTest.K1;
        String w2 = ScheduleBAndETy2026PdfSmokeTest.W2;
        Map<String, String> facts = ScheduleBAndETy2026PdfSmokeTest.partI();
        facts.put("/formW2s/#" + w2 + "/writableWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableFederalWithholding", dollar("12000.00"));
        facts.put("/hadScheduleEIncome", bool(false));
        facts.put("/scheduleEWritableRents", dollar("0.00"));
        facts.put("/scheduleEWritableRoyalties", dollar("0.00"));
        facts.put("/scheduleEWritableExpenses", dollar("0.00"));
        facts.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        facts.put("/hadSelfEmploymentIncome", bool(false));
        facts.put("/hadFarmSelfEmploymentIncome", bool(false));
        facts.put("/hadChurchEmployeeIncome", bool(false));
        facts.put("/hadSecondaryFilerChurchEmployeeIncome", bool(false));
        facts.put("/usesSeOptionalMethod", bool(false));
        facts.put("/hasMinisterOrSeExemption", bool(false));
        facts.put("/hasNotarySeExclusion", bool(false));
        facts.put("/hadForm8919Wages", bool(false));
        ScheduleBAndETy2026PdfSmokeTest.partIIGate(facts);
        facts.put("/scheduleEK1s", collection(id));
        ScheduleBAndETy2026PdfSmokeTest.k1(facts, id, "Northwind Partners", "P", "40000.00");
        String p = "/scheduleEK1s/#" + id + "/";
        facts.put(p + "box14CodeA", dollar("40000.00"));
        facts.put(p + "hasQbiStatement", bool(true));
        facts.put(p + "employerIdentificationNumber", ScheduleCTy2026PdfSmokeTest.ein("12", "3456789"));
        facts.put(p + "form1065Box20ZQbi", dollar("40000.00"));
        facts.put(p + "form1065Box20ZMoreThanOneTrade", bool(false));
        facts.put(p + "form1065Box20ZAggregationElection", bool(false));
        facts.put(p + "form1065Box20ZQualifiedReitDividends", dollar("0.00"));
        facts.put(p + "form1065Box20ZQualifiedPtpIncome", dollar("0.00"));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
        facts.put("/qbiIsCooperativePatron", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("40000.00", dollars(graph, "/scheduleEPartIILine28AColumnK"));
        assertEquals("40000.00", dollars(graph, "/scheduleEPartIILine32"));
        assertEquals("40000.00", dollars(graph, "/scheduleELine41"));
        assertEquals("36940.00", dollars(graph, "/primaryFilerSeReportedLine4a"));
        assertEquals("4581.00", dollars(graph, "/primaryFilerSeSocialSecurityTax"));
        assertEquals("1071.00", dollars(graph, "/primaryFilerSeMedicareTax"));
        assertEquals("5652.00", dollars(graph, "/primaryFilerSelfEmploymentTax"));
        assertEquals("2826.00", dollars(graph, "/primaryFilerDeductibleSelfEmploymentTax"));
        assertEquals("97174.00", dollars(graph, "/agi"));
        assertEquals("37174.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("37174.00", dollars(graph, "/form8995Line2"));
        assertEquals("7435.00", dollars(graph, "/form8995Line5"));
        assertEquals("81074.00", dollars(graph, "/form8995Line11"));
        assertEquals("16215.00", dollars(graph, "/form8995Line14"));
        assertEquals("7435.00", dollars(graph, "/form8995Line15"));
        assertEquals("7435.00", dollars(graph, "/form8995Line17"));
        assertEquals("73639.00", dollars(graph, "/taxableIncome"));
        assertEquals("10910.00", dollars(graph, "/taxOnTaxableIncomeRegularRates"));
        assertEquals("16562.00", dollars(graph, "/totalTax"));
        assertEquals("4562.00", dollars(graph, "/balanceDue"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleEPartIIQbiCode").get());
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> se = fieldsOnPages(doc, ScheduleBAndETy2026PdfSmokeTest.SE_FOOTER);
            assertTrue(value(se, "f2_6[0]").contains("Northwind Partners"), "line 28 name");
            assertEquals("P", value(se, "f2_7[0]").trim(), "line 28 column (b)");
            assertEquals("123456789", value(se, "f2_8[0]").replaceAll("\\D", ""), "line 28 column (d)");
            amount(se, "f2_22[0]", 40000, "line 28 column (k)");
            amount(se, "f2_50[0]", 40000, "line 32");
            amount(se, "f3_4[0]", 40000, "line 41");
            Map<String, String> sse = fieldsOnPages(doc, ScheduleSETy2026PdfSmokeTest.SE_FOOTER);
            amount(sse, "Page1[0].f1_7[0]", 36940, "Schedule SE line 4a");
            amount(sse, "Page1[0].f1_19[0]", 4581, "Schedule SE line 10");
            amount(sse, "Page1[0].f1_20[0]", 1071, "Schedule SE line 11");
            amount(sse, "Page1[0].f1_21[0]", 5652, "Schedule SE line 12");
            amount(sse, "Page1[0].f1_22[0]", 2826, "Schedule SE line 13");
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Northwind Partners"), "1(i)(a)");
            assertEquals("123456789", value(f, ROW_I + "f1_4[0]").replaceAll("\\D", ""), "1(i)(b)");
            amount(f, ROW_I + "f1_5[0]", 37174, "1(i)(c)");
            amount(f, "Page1[0].f1_18[0]", 37174, "2");
            amount(f, "Page1[0].f1_21[0]", 7435, "5");
            amount(f, "Page1[0].f1_27[0]", 81074, "11");
            amount(f, "Page1[0].f1_30[0]", 16215, "14");
            amount(f, "Page1[0].f1_31[0]", 7435, "15");
            amount(f, "Page1[0].f1_33[0]", 7435, "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page2[0].f2_05[0]", 7435, "Form 1040 line 13b");
        }
    }

    /**
     * An S corporation box 17 code V row prints before a partnership box 20 code Z row. The S corporation amount is
     * not reduced. The partnership amount is box 1 minus that partner's Schedule SE line 13.
     */
    @Test
    void form8995PrintsCodeVBeforeCodeZ() throws Exception {
        String sCorp = ScheduleBAndETy2026PdfSmokeTest.K1;
        String partnership = "b7e1c2a0-1111-4222-8333-444455556667";
        String w2 = ScheduleBAndETy2026PdfSmokeTest.W2;
        Map<String, String> facts = ScheduleBAndETy2026PdfSmokeTest.partI();
        facts.put("/formW2s/#" + w2 + "/writableWages", dollar("50000.00"));
        facts.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("50000.00"));
        facts.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("50000.00"));
        facts.put("/hadScheduleEIncome", bool(false));
        facts.put("/scheduleEWritableRents", dollar("0.00"));
        facts.put("/scheduleEWritableRoyalties", dollar("0.00"));
        facts.put("/scheduleEWritableExpenses", dollar("0.00"));
        facts.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        facts.put("/hadSelfEmploymentIncome", bool(false));
        facts.put("/hadFarmSelfEmploymentIncome", bool(false));
        facts.put("/hadChurchEmployeeIncome", bool(false));
        facts.put("/usesSeOptionalMethod", bool(false));
        facts.put("/hasMinisterOrSeExemption", bool(false));
        facts.put("/hasNotarySeExclusion", bool(false));
        facts.put("/hadForm8919Wages", bool(false));
        ScheduleBAndETy2026PdfSmokeTest.partIIGate(facts);
        facts.put("/scheduleEK1s", collection(sCorp, partnership));
        ScheduleBAndETy2026PdfSmokeTest.k1(facts, sCorp, "Northwind Inc", "S", "20000.00");
        ScheduleBAndETy2026PdfSmokeTest.k1(facts, partnership, "Northwind Partners", "P", "14000.00");
        String s = "/scheduleEK1s/#" + sCorp + "/";
        facts.put(s + "hasQbiStatement", bool(true));
        facts.put(s + "employerIdentificationNumber", ScheduleCTy2026PdfSmokeTest.ein("98", "7654321"));
        facts.put(s + "form1120SBox17VQbi", dollar("20000.00"));
        facts.put(s + "form1120SBox17VMoreThanOneTrade", bool(false));
        facts.put(s + "form1120SBox17VAggregationElection", bool(false));
        facts.put(s + "form1120SBox17VQualifiedReitDividends", dollar("0.00"));
        facts.put(s + "form1120SBox17VQualifiedPtpIncome", dollar("0.00"));
        String p = "/scheduleEK1s/#" + partnership + "/";
        facts.put(p + "box14CodeA", dollar("14000.00"));
        facts.put(p + "hasQbiStatement", bool(true));
        facts.put(p + "employerIdentificationNumber", ScheduleCTy2026PdfSmokeTest.ein("12", "3456789"));
        facts.put(p + "form1065Box20ZQbi", dollar("14000.00"));
        facts.put(p + "form1065Box20ZMoreThanOneTrade", bool(false));
        facts.put(p + "form1065Box20ZAggregationElection", bool(false));
        facts.put(p + "form1065Box20ZQualifiedReitDividends", dollar("0.00"));
        facts.put(p + "form1065Box20ZQualifiedPtpIncome", dollar("0.00"));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
        facts.put("/qbiIsCooperativePatron", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("20000.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("13011.00", dollars(graph, "/form8995Line1iiQbi"));
        assertEquals("33011.00", dollars(graph, "/form8995Line2"));
        assertEquals("6602.00", dollars(graph, "/form8995Line5"));
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Northwind Inc"), "1(i)(a) S corporation");
            amount(f, ROW_I + "f1_5[0]", 20000, "1(i)(c)");
            assertTrue(value(f, ROW_II + "f1_6[0]").contains("Northwind Partners"), "1(ii)(a) partnership");
            amount(f, ROW_II + "f1_8[0]", 13011, "1(ii)(c)");
            amount(f, "Page1[0].f1_18[0]", 33011, "2");
            amount(f, "Page1[0].f1_21[0]", 6602, "5");
        }
    }

    /**
     * Single, Florida, W-2 $60,000. One estate, box 6 $30,000, box 14 code I QBI $30,000. Schedule E line 33 column
     * (f), line 37, and line 41 are $30,000. Column (b) stays blank. Form 8995 line 1(c) is $30,000, line 5 and line
     * 15 and line 17 are $6,000, line 16 is $0. Taxable income $67,900. Tax $9,656. No Schedule SE. 26 U.S.C. 199A(a),
     * (c)(1); 26 U.S.C. 1402(a). Submission stays blocked.
     */
    @Test
    void form1041Box14CodeIPrintsOnForm8995Line1() throws Exception {
        String id = ScheduleBAndETy2026PdfSmokeTest.ESTATE;
        String w2 = ScheduleBAndETy2026PdfSmokeTest.W2;
        Map<String, String> facts = ScheduleBAndETy2026PdfSmokeTest.partI();
        facts.put("/formW2s/#" + w2 + "/writableWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableOasdiWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableMedicareWages", dollar("60000.00"));
        facts.put("/formW2s/#" + w2 + "/writableFederalWithholding", dollar("12000.00"));
        facts.put("/hadScheduleEIncome", bool(false));
        facts.put("/scheduleEWritableRents", dollar("0.00"));
        facts.put("/scheduleEWritableRoyalties", dollar("0.00"));
        facts.put("/scheduleEWritableExpenses", dollar("0.00"));
        facts.put("/filerResidenceAndIncomeState", enumValue("fl", "/scopedStateOptions"));
        facts.put("/hadSelfEmploymentIncome", bool(false));
        ScheduleBAndETy2026PdfSmokeTest.partIIGate(facts);
        facts.put("/scheduleEHasPartIIIIncome", bool(true));
        facts.put("/scheduleEEstatesIsDone", bool(true));
        facts.put("/scheduleEK1s", EMPTY_COLLECTION);
        facts.put("/scheduleEEstates", collection(id));
        ScheduleBAndETy2026PdfSmokeTest.estate(facts, id, "Harbor Trust", "30000.00");
        String p = "/scheduleEEstates/#" + id + "/";
        facts.put(p + "hasBox14CodeI", bool(true));
        facts.put(p + "employerIdentificationNumber", ScheduleCTy2026PdfSmokeTest.ein("12", "3456789"));
        facts.put(p + "form1041Box14IQbi", dollar("30000.00"));
        facts.put(p + "form1041Box14IMoreThanOneTrade", bool(false));
        facts.put(p + "form1041Box14IAggregationElection", bool(false));
        facts.put(p + "form1041Box14IQualifiedReitDividends", dollar("0.00"));
        facts.put(p + "form1041Box14IQualifiedPtpIncome", dollar("0.00"));
        facts.put("/qbiHasPriorYearLossCarryforward", bool(false));
        facts.put("/qbiIsCooperativePatron", bool(false));

        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("30000.00", dollars(graph, "/scheduleEPartIIILine33AColumnF"));
        assertEquals("30000.00", dollars(graph, "/scheduleEPartIIILine37"));
        assertEquals("30000.00", dollars(graph, "/scheduleELine41"));
        assertEquals(Boolean.FALSE, graph.get("/primaryFilerSeTaxApplies").get());
        assertEquals("90000.00", dollars(graph, "/agi"));
        assertEquals("16100.00", dollars(graph, "/standardDeduction"));
        assertEquals("Harbor Trust", graph.get("/form8995Line1iName").get().toString());
        assertEquals("12-3456789", graph.get("/form8995Line1iTin").get().toString());
        assertEquals("30000.00", dollars(graph, "/form8995Line1iQbi"));
        assertEquals("30000.00", dollars(graph, "/form8995Line2"));
        assertEquals("6000.00", dollars(graph, "/form8995Line5"));
        assertEquals("73900.00", dollars(graph, "/form8995Line11"));
        assertEquals("14780.00", dollars(graph, "/form8995Line14"));
        assertEquals("6000.00", dollars(graph, "/form8995Line15"));
        assertEquals("0.00", dollars(graph, "/form8995Line16"));
        assertEquals("6000.00", dollars(graph, "/form8995Line17"));
        assertEquals("67900.00", dollars(graph, "/taxableIncome"));
        assertEquals("9656.00", dollars(graph, "/totalTax"));
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutQbiEstateMinimumDeduction").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutQbiMixedParticipation").get());
        submissionStillBlocked(graph);

        try (PDDocument doc = Loader.loadPDF(generatePublicPrint(facts))) {
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains(ScheduleSETy2026PdfSmokeTest.SE_FOOTER), "no Schedule SE");
            Map<String, String> se = fieldsOnPages(doc, ScheduleBAndETy2026PdfSmokeTest.SE_FOOTER);
            assertTrue(value(se, "f2_51[0]").contains("Harbor Trust"), "line 33A name");
            blank(se, "f2_52[0]", "line 33A column (b)");
            amount(se, "f2_58[0]", 30000, "line 33A column (f)");
            amount(se, "f3_4[0]", 30000, "line 41");
            Map<String, String> f = fieldsOnPages(doc, FOOTER);
            assertTrue(value(f, ROW_I + "f1_3[0]").contains("Harbor Trust"), "1(i)(a)");
            assertEquals("123456789", value(f, ROW_I + "f1_4[0]").replaceAll("\\D", ""), "1(i)(b)");
            amount(f, ROW_I + "f1_5[0]", 30000, "1(i)(c)");
            amount(f, "Page1[0].f1_18[0]", 30000, "2");
            amount(f, "Page1[0].f1_21[0]", 6000, "5");
            amount(f, "Page1[0].f1_27[0]", 73900, "11");
            amount(f, "Page1[0].f1_30[0]", 14780, "14");
            amount(f, "Page1[0].f1_31[0]", 6000, "15");
            amount(f, "Page1[0].f1_33[0]", 6000, "17");
            Map<String, String> f1040 = fieldsOnPages(doc, "Form 1040 (2026)");
            amount(f1040, "Page2[0].f2_05[0]", 6000, "Form 1040 line 13b");
        }
    }
}
