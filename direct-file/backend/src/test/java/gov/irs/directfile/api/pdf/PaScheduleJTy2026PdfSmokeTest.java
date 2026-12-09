package gov.irs.directfile.api.pdf;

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

import gov.irs.factgraph.Graph;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;

import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.EMPTY_COLLECTION;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.PA40_PAGE1;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.PA40_PAGE2;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.blank;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.fieldsOnPages;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.is;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.flToPaScenario;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.paResident;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.collection;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generatePublicPrint;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * PA-40 Schedule J (PA-40 J (EX) 04-25, SHA-256 bfc56cad90c2eb3040ca42728805c4f81ae25049b9adfd463b20b516195681c7)
 * through the real PdfService. A full-year single resident with W-2 wages of $50,000 and a Schedule K-1 (Form 1041)
 * box 1 of $1,200 plus box 2a of $800, and no PA-41 Schedule RK-1, prints Schedule J column (c) and line 3 of $2,000.
 * PA-40 line 7 is $2,000, line 9 is $52,000, and line 12 prints $1,596 (the $1,596.40 fact, half-up). Those amounts
 * stay off lines 2 and 3 and off PA Schedule B. An RK-1 uses line 1 of that schedule instead.
 *
 * <p>2025 PA-40 J, PDF p. 3, column (c) and line 3. PA-40 IN (2025) p. 4 and p. 19, LINE 7. 72 P.S. §7303(a)(8). Column
 * (c) also adds the net positive groups of boxes 3 and 4a, box 5, box 6, and boxes 7 and 8. A part-year return, a
 * joint return, a partnership K-1, a revocable or grantor trust, and an unanswered RK-1 question still refuse the
 * print. TODO: re-cite when the 2026 PA-40 J is posted. The 2026 URL returned 404 on Dec. 9, 2026.
 */
class PaScheduleJTy2026PdfSmokeTest {
    static final String PAGE = "2502910058";
    static final String ESTATE = "c8f2d3b1-2222-4333-8444-555566667777";
    static final String ESTATE_B = "c8f2d3b1-2222-4333-8444-555566667778";
    static final String PARTNER = "b7e1c2a0-1111-4222-8333-444455556666";
    static final String FILER = PaPit40ScheduleSpTy2026PdfSmokeTest.W2;

    static final String NAME = "Name (if filing jointly, use name shown first on the PA-40)";
    static final String SSN = "Enter the Social Security number shown first on the PA-40";
    static final String ROW_NAME = "1i. - Enter the name of the estate or trust";
    static final String ROW_WHO = "1i. T/S/J";
    static final String ROW_RK1 = "1i. RK-1/NRK-1";
    static final String ROW_AMOUNT = "1i. (c) Income Amount Line 1";
    static final String LINE2 =
            "2. - Enter the estate or trust income reported on PA Schedules RK-1 or NRK-1 to partnerships and PA S corporations";
    static final String LINE3 =
            "3. - Add the amounts in Column (c) for Lines 1 and 2 and enter the result here and on Line 7 of your PA-40";
    static final String PA_LINE2 = "2. Interest Income";
    static final String PA_LINE3 = "3. Dividend  and Capital Gains Distributions Income";
    static final String PA_LINE7 = "7. Estate or Trust income";
    static final String PA_LINE9 = "9. Total PA Taxable Income";
    static final String PA_LINE12 = "12. PA Tax Liability. Multiply Line 11 by 3.07%";

    /** Single, full-year PA, W-2 $50,000, K-1 box 1 $1,200 and box 2a $800, no RK-1. */
    static Map<String, String> noRk1() {
        Map<String, String> m = base();
        m.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(false));
        return m;
    }

    @Test
    void fullYearSingleWithoutAnRk1PrintsScheduleJAndLine7() throws Exception {
        Map<String, String> facts = noRk1();
        Graph graph = graph(facts);
        // Federal lines keep the K-1. PA lines 2 and 3, and PA Schedule B, do not.
        assertEquals("1200.00", graph.get("/interestIncome").get().toString());
        assertEquals("800.00", graph.get("/ordinaryDividends").get().toString());
        assertEquals("0.00", graph.get("/paLine2").get().toString());
        assertEquals("0.00", graph.get("/paLine3").get().toString());
        assertEquals(Boolean.FALSE, graph.get("/paScheduleBSupported").get());
        assertEquals("2000.00", graph.get("/scheduleEEstates/#" + ESTATE + "/paScheduleJColumnC").get().toString());
        assertEquals("2000.00", graph.get("/paScheduleJLine3").get().toString());
        assertEquals(Boolean.TRUE, graph.get("/paScheduleJSupported").get());
        assertEquals("50000.00", graph.get("/paLine1a").get().toString());
        assertEquals("2000.00", graph.get("/paLine7").get().toString());
        assertEquals("52000.00", graph.get("/paLine9").get().toString());
        // 52,000 × 0.0307 = 1,596.40. The form prints whole dollars, half-up: 1,596.
        assertEquals("1596.40", graph.get("/paLine12").get().toString());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaUnsupportedIncome").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaUnsupportedItems").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaK11041CapitalGain").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaK11041Box7").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));

        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> j = fieldsOnPages(doc, PAGE);
            assertFalse(j.isEmpty(), "PA-40 J page printed");
            assertTrue(field(j, NAME).contains("FAKEY"), "name");
            assertTrue(field(j, NAME).contains("MCTESTFACE"), "last name");
            is(j, SSN, "555555555", "SSN");
            assertTrue(field(j, ROW_NAME).contains("HARBOR"), "estate name");
            // PDFBox reports a one-item choice as [T]. The selected export is T (taxpayer).
            is(j, ROW_WHO, "[T]", "taxpayer");
            is(j, ROW_RK1, "Off", "no RK-1");
            is(j, ROW_AMOUNT, "2,000.00", "column (c)");
            blank(j, LINE2, "line 2");
            is(j, LINE3, "2,000.00", "line 3");
            blank(j, "1ii. (c) Income Amount Line 2", "no second row");

            Map<String, String> pa = fieldsOnPages(doc, PA40_PAGE1);
            blank(pa, PA_LINE2, "PA-40 line 2");
            blank(pa, PA_LINE3, "PA-40 line 3");
            is(pa, PA_LINE7, "2,000.00", "PA-40 line 7");
            is(pa, PA_LINE9, "52,000.00", "PA-40 line 9");
            Map<String, String> p2 = fieldsOnPages(doc, PA40_PAGE2);
            is(p2, PA_LINE12, "1,596.00", "line 12, 1,596.40 rounded half-up");
            assertFalse(new PDFTextStripper().getText(doc).contains("Instructions for PA-40 Schedule J"),
                    "instructions pages are not in the package");
            assertFalse(new PDFTextStripper().getText(doc).contains("2501510057"), "PA Schedule B is not printed");
        }
    }

    @Test
    void anRk1UsesLine1InsteadOfTheFederalBoxes() throws Exception {
        Map<String, String> facts = base();
        facts.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(true));
        facts.put("/scheduleEEstates/#" + ESTATE + "/paRk1Line1", dollar("2500.00"));
        Graph graph = graph(facts);
        // The federal return is unchanged. Column (c) is the RK-1, not box 1 plus box 2a.
        assertEquals("1200.00", graph.get("/interestIncome").get().toString());
        assertEquals("800.00", graph.get("/ordinaryDividends").get().toString());
        assertEquals("0.00", graph.get("/paLine2").get().toString());
        assertEquals("0.00", graph.get("/paLine3").get().toString());
        assertEquals(Boolean.FALSE, graph.get("/paScheduleBSupported").get());
        assertEquals("2500.00", graph.get("/scheduleEEstates/#" + ESTATE + "/paScheduleJColumnC").get().toString());
        assertEquals("2500.00", graph.get("/paLine7").get().toString());
        assertEquals("52500.00", graph.get("/paLine9").get().toString());
        // 52,500 × 0.0307 = 1,611.75, which prints as 1,612.
        assertEquals("1611.75", graph.get("/paLine12").get().toString());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));

        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> j = fieldsOnPages(doc, PAGE);
            is(j, ROW_WHO, "[T]", "taxpayer");
            is(j, ROW_RK1, "Yes", "RK-1 checkbox");
            is(j, ROW_AMOUNT, "2,500.00", "column (c) is RK-1 line 1");
            is(j, LINE3, "2,500.00", "line 3");
            Map<String, String> pa = fieldsOnPages(doc, PA40_PAGE1);
            blank(pa, PA_LINE2, "PA-40 line 2");
            blank(pa, PA_LINE3, "PA-40 line 3");
            is(pa, PA_LINE7, "2,500.00", "PA-40 line 7");
            is(pa, PA_LINE9, "52,500.00", "PA-40 line 9");
            is(fieldsOnPages(doc, PA40_PAGE2), PA_LINE12, "1,612.00", "line 12, 1,611.75 rounded half-up");
        }
    }

    @Test
    void anUnansweredRk1QuestionRefusesThePrint() throws Exception {
        Map<String, String> facts = base();
        Graph graph = graph(facts);
        assertFalse(graph.get("/paScheduleJInScope").complete(), "Schedule J is not in scope yet");
        assertFalse(graph.get("/flowKnockoutPaUnsupportedIncome").complete(), "the knockout stays incomplete");
        assertFalse(graph.get("/paLine7").complete(), "line 7 is not a silent zero");
        assertRefused(facts, "/flowKnockoutPaUnsupportedIncome");
    }

    @Test
    void boxes3And4aPrintOnScheduleJAndNotOnLine5() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box3", dollar("3000.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("7000.00"));
        assertColumnC(facts, "10000.00", "60000.00", "1842.00");
        Graph graph = graph(facts);
        assertEquals("3000.00", graph.get("/scheduleDLine5").get().toString());
        assertEquals("7000.00", graph.get("/scheduleDLine12").get().toString());
        assertEquals("0.00", graph.get("/paLine5").get().toString());
        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            is(fieldsOnPages(doc, PAGE), ROW_AMOUNT, "10,000.00", "column (c)");
            is(fieldsOnPages(doc, PA40_PAGE1), PA_LINE7, "10,000.00", "line 7");
            is(fieldsOnPages(doc, PA40_PAGE2), PA_LINE12, "1,842.00", "line 12");
        }
    }

    @Test
    void aLossInBox3ReducesBox4aAndANetLossDoesNotReduceBox1() throws Exception {
        Map<String, String> net = zeros();
        net.put("/scheduleEEstates/#" + ESTATE + "/box3", dollar("-2000.00"));
        net.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("7000.00"));
        assertColumnC(net, "5000.00", "55000.00", "1688.50");

        Map<String, String> box1 = zeros();
        box1.put("/scheduleEEstates/#" + ESTATE + "/box1", dollar("1200.00"));
        box1.put("/scheduleEEstates/#" + ESTATE + "/box3", dollar("4000.00"));
        box1.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("-9000.00"));
        assertColumnC(box1, "1200.00", "51200.00", "1571.84");
    }

    @Test
    void aLossOnlyTrustPrintsNoScheduleAndDoesNotStop() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("-6000.00"));
        Graph graph = graph(facts);
        assertEquals(Boolean.TRUE, graph.get("/paScheduleJInScope").get());
        assertEquals(Boolean.FALSE, graph.get("/paScheduleJSupported").get());
        assertEquals("0.00", graph.get("/paLine7").get().toString());
        assertEquals("50000.00", graph.get("/paLine9").get().toString());
        assertEquals("1535.00", graph.get("/paLine12").get().toString());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));
        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            assertFalse(new PDFTextStripper().getText(doc).contains(PAGE), "Schedule J is not printed");
            blank(fieldsOnPages(doc, PA40_PAGE1), PA_LINE7, "line 7 is blank at zero");
        }
    }

    @Test
    void boxes5Through8AreColumnCAndStayOnTheFederalReturn() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box5", dollar("600.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box6", dollar("1500.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box7", dollar("2000.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box8", dollar("500.00"));
        assertColumnC(facts, "4600.00", "54600.00", "1676.22");
        Graph graph = graph(facts);
        assertEquals("600.00", graph.get("/scheduleEEstates/#" + ESTATE + "/box5ColumnF").get().toString());
        assertEquals("2000.00", graph.get("/scheduleEPartIIIBox7ColumnD").get().toString());
        assertEquals("0.00", graph.get("/paLine6").get().toString());
    }

    @Test
    void anRk1ReplacesBoxes3Through8ForPennsylvaniaOnly() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("9000.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(true));
        facts.put("/scheduleEEstates/#" + ESTATE + "/paRk1Line1", dollar("4000.00"));
        assertColumnC(facts, "4000.00", "54000.00", "1657.80");
        assertEquals("9000.00", graph(facts).get("/scheduleDLine12").get().toString());
    }

    @Test
    void box3AndBox4aRoundOnce() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box3", dollar("100.40"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("200.30"));
        Graph graph = graph(facts);
        assertEquals("300.70", graph.get("/scheduleEEstates/#" + ESTATE + "/paScheduleJFederalBoxes").get().toString());
        assertEquals("301.00", graph.get("/paLine7").get().toString());
        assertEquals("50301.00", graph.get("/paLine9").get().toString());
        // 50,301 × 0.0307 = 1,544.2407. The form prints 1,544.
        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            is(fieldsOnPages(doc, PAGE), ROW_AMOUNT, "301.00", "column (c) rounded once");
        }
    }

    @Test
    void twoTrustsAreNotNetted() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates", collection(ESTATE, ESTATE_B));
        addEstate(facts, ESTATE_B, "Cedar Trust");
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("2000.00"));
        facts.put("/scheduleEEstates/#" + ESTATE_B + "/box4a", dollar("-6000.00"));
        Graph graph = graph(facts);
        assertEquals("2000.00", graph.get("/scheduleEEstates/#" + ESTATE + "/paScheduleJColumnC").get().toString());
        assertEquals("0.00", graph.get("/scheduleEEstates/#" + ESTATE_B + "/paScheduleJColumnC").get().toString());
        assertEquals("2000.00", graph.get("/paLine7").get().toString());
        assertEquals("52000.00", graph.get("/paLine9").get().toString());
        assertEquals("1596.40", graph.get("/paLine12").get().toString());
        byte[] bytes = generatePublicPrint(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> j = fieldsOnPages(doc, PAGE);
            is(j, ROW_AMOUNT, "2,000.00", "the gain trust");
            blank(j, "1ii. (c) Income Amount Line 2", "the loss trust is not a row");
            is(j, LINE3, "2,000.00", "line 3");
        }
    }

    @Test
    void netOfBox3AndBox4aIsColumnC() throws Exception {
        Map<String, String> facts = zeros();
        facts.put("/scheduleEEstates/#" + ESTATE + "/box3", dollar("-2000.00"));
        facts.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("10000.00"));
        assertColumnC(facts, "8000.00", "58000.00", "1780.60");
        Graph graph = graph(facts);
        assertEquals("-2000.00", graph.get("/scheduleDLine5").get().toString());
        assertEquals("10000.00", graph.get("/scheduleDLine12").get().toString());
        assertEquals("0.00", graph.get("/paLine5").get().toString());
    }

    @Test
    void partYearJointPartnershipNegativeBox7BlankRk1AndGrantorStillStop() throws Exception {
        Map<String, String> partYear = flToPaScenario();
        estate(partYear, "0.00", "0.00");
        partYear.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("5000.00"));
        partYear.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(false));
        Graph moved = graph(partYear);
        assertEquals(Boolean.FALSE, moved.get("/paScheduleJInScope").get());
        assertEquals(Boolean.TRUE, moved.get("/flowKnockoutPaK11041CapitalGain").get());
        assertEquals("0.00", moved.get("/paLine7").get().toString());
        assertRefused(partYear, "/flowKnockoutPaK11041CapitalGain");

        Map<String, String> joint = zeros();
        joint.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("5000.00"));
        joint.put("/filingStatus", enumValue("marriedFilingJointly", "/filingStatusOptions"));
        Graph mfj = graph(joint);
        assertEquals(Boolean.FALSE, mfj.get("/paScheduleJInScope").get());
        assertEquals(Boolean.TRUE, mfj.get("/flowKnockoutPaUnsupportedIncome").get());
        assertRefused(joint, "/flowKnockoutPaUnsupportedIncome");

        Map<String, String> partner = zeros();
        partner.put("/scheduleEEstates/#" + ESTATE + "/box4a", dollar("5000.00"));
        partner.put("/scheduleEK1s", collection(PARTNER));
        Graph both = graph(partner);
        assertEquals(Boolean.FALSE, both.get("/paScheduleJInScope").get());
        assertEquals(Boolean.TRUE, both.get("/flowKnockoutPaK11041CapitalGain").get());
        assertRefused(partner, "/flowKnockoutPaK11041CapitalGain");

        Map<String, String> loss = zeros();
        loss.put("/scheduleEEstates/#" + ESTATE + "/box7", dollar("-500.00"));
        Graph negative = graph(loss);
        assertEquals(Boolean.TRUE, negative.get("/flowKnockoutScheduleEPartIIIBox7").get());
        assertEquals(Boolean.FALSE, negative.get("/flowKnockoutPaK11041Box7").get());
        assertEquals(Boolean.TRUE, negative.get("/paScheduleJInScope").get());
        assertRefused(loss, "/flowKnockoutScheduleEPartII");

        Map<String, String> blankLine = zeros();
        blankLine.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(true));
        Graph unanswered = graph(blankLine);
        assertFalse(unanswered.get("/paLine7").complete(), "a blank RK-1 line 1 is not zero");
        assertRefused(blankLine, "/flowKnockoutPaUnsupportedIncome");

        Map<String, String> grantor = base();
        grantor.put("/scheduleEEstates/#" + ESTATE + "/paRevocableOrGrantorTrust", bool(true));
        Graph trust = graph(grantor);
        assertEquals(Boolean.FALSE, trust.get("/scheduleEEstates/#" + ESTATE + "/paAskRk1").get());
        assertEquals(Boolean.FALSE, trust.get("/paScheduleJInScope").get());
        assertEquals(Boolean.TRUE, trust.get("/flowKnockoutPaUnsupportedIncome").get());
        assertEquals(Boolean.FALSE, trust.get("/flowKnockoutPaK11041CapitalGain").get());
        assertEquals("0.00", trust.get("/paLine7").get().toString());
        assertRefused(grantor, "/flowKnockoutPaUnsupportedIncome");
    }

    /** Every mapped field's tooltip (AcroForm /TU) names the line the field map puts there. */
    @Test
    void mappedFieldTooltipsNameTheIntendedLines() throws Exception {
        Map<String, String> expected = new LinkedHashMap<>();
        expected.put(NAME, "Name (if filing jointly");
        expected.put(SSN, "Social Security number shown first");
        expected.put(ROW_NAME, "name of the estate or trust");
        expected.put(ROW_WHO, "primary taxpayer");
        expected.put(ROW_RK1, "PA Schedule RK-1");
        expected.put(ROW_AMOUNT, "positive amounts only");
        expected.put(LINE3, "Line 7 of your PA-40");

        try (PDDocument doc = Loader.loadPDF(
                new ClassPathResource("pdf/2026/PA40J/en/2025_pa-40j.pdf").getContentAsByteArray())) {
            var form = doc.getDocumentCatalog().getAcroForm();
            for (var e : expected.entrySet()) {
                PDField field = form.getField(e.getKey());
                assertTrue(field != null, "mapped field exists: " + e.getKey());
                String tooltip = field.getAlternateFieldName() == null
                        ? ""
                        : field.getAlternateFieldName().replaceAll("\\s+", " ");
                assertTrue(
                        tooltip.contains(e.getValue()),
                        e.getKey() + " tooltip names the line: expected \"" + e.getValue() + "\" in \"" + tooltip
                                + "\"");
            }
        }
    }

    private static Map<String, String> base() {
        Map<String, String> m = paResident();
        m.put("/formW2s/#" + FILER + "/writableWages", dollar("50000.00"));
        m.put("/formW2s/#" + FILER + "/writableStateWithholding", dollar("0.00"));
        m.put("/form8949Transactions", EMPTY_COLLECTION);
        m.put("/paSchoolDistrictCode", string("22275"));
        estate(m, "1200.00", "800.00");
        return m;
    }

    private static void estate(Map<String, String> m, String box1, String box2a) {
        m.put("/hadScheduleEIncome", bool(false));
        m.put("/scheduleEHasPartIIIncome", bool(true));
        m.put("/scheduleEPartIILine27", bool(false));
        m.put("/scheduleEHasPartIIIIncome", bool(true));
        m.put("/scheduleEHasPartIVIncome", bool(false));
        m.put("/scheduleEK1sIsDone", bool(true));
        m.put("/scheduleEK1s", EMPTY_COLLECTION);
        m.put("/scheduleEEstatesIsDone", bool(true));
        m.put("/scheduleEEstates", collection(ESTATE));
        String p = "/scheduleEEstates/#" + ESTATE + "/";
        m.put(p + "entityName", string("Harbor Trust"));
        m.put(p + "isForeignBeneficiary", bool(false));
        m.put(p + "isForeignTrust", bool(false));
        m.put(p + "inconsistentTreatment", bool(false));
        m.put(p + "box1", dollar(box1));
        m.put(p + "box2a", dollar(box2a));
        m.put(p + "box2b", dollar("0.00"));
        m.put(p + "box3", dollar("0.00"));
        m.put(p + "box4a", dollar("0.00"));
        m.put(p + "box5", dollar("0.00"));
        m.put(p + "box6", dollar("0.00"));
        m.put(p + "box7", dollar("0.00"));
        m.put(p + "box8", dollar("0.00"));
        m.put(p + "materiallyParticipates", bool(true));
        m.put(p + "box12CodeA", dollar("0.00"));
        m.put(p + "hasBox12CodesBThroughI", bool(false));
        m.put(p + "hasBox12CodeJ", bool(false));
        m.put(p + "hasOtherK1Amount", bool(false));
        m.put(p + "hasBox14CodeI", bool(false));
        m.put(p + "basisLimitApplies", bool(false));
        m.put(p + "anyAmountNotAtRisk", bool(false));
        m.put(p + "passiveDeductionOrLoss", bool(false));
        m.put(p + "hasPriorYearUnallowedPassiveLoss", bool(false));
        m.put(p + "paRevocableOrGrantorTrust", bool(false));
    }

    /** Same estate with every income box at zero and no RK-1. */
    private static Map<String, String> zeros() {
        Map<String, String> m = base();
        m.put("/scheduleEEstates/#" + ESTATE + "/box1", dollar("0.00"));
        m.put("/scheduleEEstates/#" + ESTATE + "/box2a", dollar("0.00"));
        m.put("/scheduleEEstates/#" + ESTATE + "/paReceivedRk1", bool(false));
        return m;
    }

    private static void addEstate(Map<String, String> m, String id, String name) {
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
        m.put(p + "box6", dollar("0.00"));
        m.put(p + "box7", dollar("0.00"));
        m.put(p + "box8", dollar("0.00"));
        m.put(p + "materiallyParticipates", bool(true));
        m.put(p + "box12CodeA", dollar("0.00"));
        m.put(p + "hasBox12CodesBThroughI", bool(false));
        m.put(p + "hasBox12CodeJ", bool(false));
        m.put(p + "hasOtherK1Amount", bool(false));
        m.put(p + "hasBox14CodeI", bool(false));
        m.put(p + "basisLimitApplies", bool(false));
        m.put(p + "anyAmountNotAtRisk", bool(false));
        m.put(p + "passiveDeductionOrLoss", bool(false));
        m.put(p + "hasPriorYearUnallowedPassiveLoss", bool(false));
        m.put(p + "paRevocableOrGrantorTrust", bool(false));
        m.put(p + "paReceivedRk1", bool(false));
    }

    private static void assertColumnC(Map<String, String> facts, String columnC, String line9, String tax)
            throws Exception {
        Graph graph = graph(facts);
        assertEquals(columnC, graph.get("/paLine7").get().toString());
        assertEquals(line9, graph.get("/paLine9").get().toString());
        assertEquals(tax, graph.get("/paLine12").get().toString());
        assertEquals("0.00", graph.get("/paLine2").get().toString());
        assertEquals("0.00", graph.get("/paLine3").get().toString());
        assertEquals("0.00", graph.get("/paLine5").get().toString());
        assertEquals("0.00", graph.get("/paLine6").get().toString());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaUnsupportedIncome").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaK11041CapitalGain").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));
    }

    private static Graph graph(Map<String, String> extra) throws Exception {
        return CreditFormsTy2026PdfSmokeTest.factGraphService().getGraph(PrintRefusingKnockoutsTest.smoke(extra));
    }

    private static String field(Map<String, String> fields, String name) {
        return PaPit40ScheduleSpTy2026PdfSmokeTest.field(fields, name);
    }

    private static void assertRefused(Map<String, String> facts, String path) {
        SubmissionBlockingFactsResponseStatusException e =
                assertThrows(SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(facts));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        @SuppressWarnings("unchecked")
        List<String> blocking = (List<String>) e.getBody().getProperties().get("blockingFacts");
        assertTrue(blocking.contains(path), "refused by " + path + ": " + blocking);
    }
}
