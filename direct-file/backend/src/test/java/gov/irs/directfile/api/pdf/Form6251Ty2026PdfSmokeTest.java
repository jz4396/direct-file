package gov.irs.directfile.api.pdf;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSBase;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotation;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotationWidget;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.pdmodel.interactive.form.PDTerminalField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import gov.irs.factgraph.Graph;

import static gov.irs.directfile.api.pdf.Form8959Form8960Ty2026PdfSmokeTest.collectionItem;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.EMPTY_COLLECTION;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.day;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue;
import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.tin;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.cents;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.collection;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #122(a): 2026 draft Form 6251 (https://www.irs.gov/pub/irs-dft/f6251--dft.pdf) end-to-end through the real
 * PdfService, fact dictionary and application.yaml. Draft-based field map: re-verify when the final form is released.
 *
 * <p>Golden scenario (synthetic data, same filer as the Schedule D smoke fixture): single, $100,000 W-2 wages and one
 * $1,000,000 long-term gain (Form 8949 box D), standard deduction. Worked figures (Form 6251 (2026) draft; same numbers
 * as form6251.test.ts "single, $100,000 wages + $1,000,000 LTCG"):
 *
 * <pre>
 *   1a 16,100 (std deduction)    1b 1,083,900    2a 16,100    4 AMTI 1,100,000
 *   5  0 (phased out above $680,200)      6 1,100,000
 *   Part III: 12 1,100,000  13 1,000,000  15 1,000,000  16 1,000,000  17 100,000  18 26,000 (26%)
 *             19 49,450  20 83,900  21 0  22 1,000,000  23 0  24 1,000,000  25 545,500  26 0  27 83,900
 *             28 83,900  29 461,600  30 461,600  31 69,240  32 461,600  33 538,400  34 107,680
 *             38 202,920  39 303,110 (28% x 1,100,000 - 4,890)  40 202,920
 *   7 202,920   9 202,920   10 190,096 (regular tax)   11 AMT 12,824 (= Schedule 2 line 2)
 * </pre>
 */
class Form6251Ty2026PdfSmokeTest {
    static final String LT = "a2222222-2222-4222-8222-222222222222";
    static final String FORM_6251_TITLE = "Alternative Minimum Tax";

    static Map<String, String> amtScenario() {
        Map<String, String> m = new HashMap<>();
        m.put("/formW2s/#959c03d1-af4a-447f-96aa-d19397048a44/writableWages", dollar("100000.00"));
        m.put("/soldCapitalAssets", bool(true));
        m.put("/soldCollectibles", bool(false));
        m.put("/hasUnrecapturedSection1250Gain", bool(false));
        m.put("/hasAmtPreferenceItems", bool(false));
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/form8949Transactions", collection(LT));
        m.put("/form8949Transactions/#" + LT + "/proceeds", dollar("1001000.00"));
        m.put("/form8949Transactions/#" + LT + "/costBasis", dollar("1000.00"));
        return m;
    }

    /** Field values of the Form 6251 pages only (fully qualified name -> value), so other forms cannot collide. */
    static Map<String, String> form6251Fields(PDDocument doc) throws Exception {
        Set<COSBase> widgetsOn6251 = new HashSet<>();
        PDFTextStripper stripper = new PDFTextStripper();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            String text = stripper.getText(doc);
            if (text.contains("Form 6251") && (text.contains(FORM_6251_TITLE) || text.contains("Part III"))) {
                PDPage page = doc.getPage(i);
                for (PDAnnotation a : page.getAnnotations()) {
                    if (a instanceof PDAnnotationWidget) {
                        widgetsOn6251.add(a.getCOSObject());
                    }
                }
            }
        }
        Map<String, String> byName = new HashMap<>();
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            if (f instanceof PDTerminalField t) {
                for (PDAnnotationWidget w : t.getWidgets()) {
                    if (widgetsOn6251.contains(w.getCOSObject())) {
                        byName.put(f.getFullyQualifiedName(), f.getValueAsString());
                    }
                }
            }
        }
        return byName;
    }

    static String field(Map<String, String> f, String suffix) {
        String found = null;
        for (var e : f.entrySet()) {
            if (e.getKey().endsWith(suffix)) {
                assertTrue(found == null, "field suffix is unique on Form 6251: " + suffix);
                found = e.getValue() == null ? "" : e.getValue();
            }
        }
        assertTrue(found != null, "Form 6251 field present: " + suffix);
        return found;
    }

    static long line(Map<String, String> f, String fieldName) {
        String page = fieldName.startsWith("f1_") ? "Page1[0]." : "Page2[0].";
        return cents(field(f, page + fieldName));
    }

    @Test
    void amtReturnPrints6251PartIAndPartIIIAndTiesToSchedule2() throws Exception {
        byte[] bytes = generate(amtScenario());
        String out = System.getProperty("pdf.smoke.out");
        if (out != null) {
            Files.write(Path.of(out, "form6251-ty2026-smoke.pdf"), bytes);
        }
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> f = form6251Fields(doc);
            assertFalse(f.isEmpty(), "Form 6251 is included when AMT > 0 (i6251 (2025) p. 1, Who Must File, item 1)");
            assertTrue(field(f, "Page1[0].f1_1[0]").contains("McTestface"), "name line");
            assertEquals("555-55-5555", field(f, "Page1[0].f1_2[0]"), "SSN");

            // Part I
            assertEquals(1610000, line(f, "f1_3[0]"), "1a = Form 1040 line 14 - Schedule 1-A line 43");
            assertEquals(108390000, line(f, "f1_4[0]"), "1b = Form 1040 line 11b - line 1a");
            assertEquals(1610000, line(f, "f1_5[0]"), "2a = Form 1040 line 12e (no Schedule A)");
            assertEquals(110000000, line(f, "f1_26[0]"), "4 AMTI = 1b + 2a");
            // $0 amounts print blank unless the form says to enter -0- (those facts carry ExportZero).
            assertEquals("", field(f, "Page1[0].f1_27[0]"), "5 exemption fully phased out: $0, blank");
            assertEquals(110000000, line(f, "f1_28[0]"), "6 = 4 - 5");
            assertEquals(20292000, line(f, "f1_29[0]"), "7 = Part III line 40");
            assertEquals(20292000, line(f, "f1_31[0]"), "9 = 7 - 8");
            assertEquals(19009600, line(f, "f1_32[0]"), "10 regular tax (Form 1040 line 16)");
            assertEquals(1282400, line(f, "f1_33[0]"), "11 AMT = 9 - 10");

            // Part III
            assertEquals(110000000, line(f, "f2_1[0]"), "12 = line 6");
            assertEquals(100000000, line(f, "f2_2[0]"), "13 = QDCG worksheet line 4");
            assertEquals(100000000, line(f, "f2_4[0]"), "15 = line 13");
            assertEquals(100000000, line(f, "f2_5[0]"), "16 = smaller of 12 or 15");
            assertEquals(10000000, line(f, "f2_6[0]"), "17 = 12 - 16");
            assertEquals(2600000, line(f, "f2_7[0]"), "18 = 26% of 17");
            assertEquals(4945000, line(f, "f2_8[0]"), "19 single zero-rate amount $49,450");
            assertEquals(8390000, line(f, "f2_9[0]"), "20 = QDCG worksheet line 5");
            assertEquals("0.00", field(f, "Page2[0].f2_10[0]"), "21 = 19 - 20; \"If zero or less, enter -0-\"");
            assertEquals(100000000, line(f, "f2_11[0]"), "22 = smaller of 12 or 13");
            assertEquals("", field(f, "Page2[0].f2_12[0]"), "23 = smaller of 21 or 22: $0, blank");
            assertEquals(100000000, line(f, "f2_13[0]"), "24 = 22 - 23");
            assertEquals(54550000, line(f, "f2_14[0]"), "25 single 15%-rate amount $545,500");
            assertEquals("0.00", field(f, "Page2[0].f2_15[0]"), "26 = line 21");
            assertEquals(8390000, line(f, "f2_16[0]"), "27 = QDCG worksheet line 5");
            assertEquals(8390000, line(f, "f2_17[0]"), "28 = 26 + 27");
            assertEquals(46160000, line(f, "f2_18[0]"), "29 = 25 - 28");
            assertEquals(46160000, line(f, "f2_19[0]"), "30 = smaller of 24 or 29");
            assertEquals(6924000, line(f, "f2_20[0]"), "31 = 15% of 30");
            assertEquals(46160000, line(f, "f2_21[0]"), "32 = 23 + 30");
            assertEquals(53840000, line(f, "f2_22[0]"), "33 = 22 - 32 (lines 32 and 12 differ)");
            assertEquals(10768000, line(f, "f2_23[0]"), "34 = 20% of 33");
            assertEquals(20292000, line(f, "f2_27[0]"), "38 = 18 + 31 + 34 + 37");
            assertEquals(30311000, line(f, "f2_28[0]"), "39 = 28% of 12 - $4,890");
            assertEquals(20292000, line(f, "f2_29[0]"), "40 = smaller of 38 or 39");

            // Lines that stay blank (each nonzero case is a submission-blocking stop, or the form says to skip).
            assertEquals("", field(f, "Page1[0].f1_6[0]"), "2b blank");
            assertEquals("", field(f, "Page1[0].f1_11[0]"), "2g $0 prints blank");
            assertEquals("", field(f, "Page1[0].f1_13[0]"), "2i blank");
            assertEquals("", field(f, "Page1[0].f1_25[0]"), "3 blank");
            assertEquals("", field(f, "Page1[0].f1_30[0]"), "8 blank");
            assertEquals("", field(f, "Page2[0].f2_3[0]"), "14 blank");
            assertEquals("", field(f, "Page2[0].f2_24[0]"), "35 blank (line 14 is zero or blank)");
            assertEquals("", field(f, "Page2[0].f2_26[0]"), "37 blank");
            assertNoCents(f);

            // Draft cover sheet dropped; Form 6251 is two pages.
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
    }

    /**
     * Every amount on the printed Form 6251 is in whole dollars, as on the rest of the return (#178): blank, or a
     * number whose fractional part is .00. Other fields (name, SSN) have no decimal point.
     */
    static void assertNoCents(Map<String, String> f) {
        assertTrue(f.keySet().stream().anyMatch(k -> k.contains("Page1[0]")), "Form 6251 page 1 fields read");
        assertTrue(f.keySet().stream().anyMatch(k -> k.contains("Page2[0]")), "Form 6251 page 2 fields read");
        for (var e : f.entrySet()) {
            String v = e.getValue() == null ? "" : e.getValue().trim();
            if (v.contains(".")) {
                assertTrue(v.matches("-?[0-9,]+\\.00"), "whole dollars on Form 6251: " + e.getKey() + " = " + v);
            }
        }
    }

    /** $100,010 wages: Part III lines 18, 31 and 39 have cents before rounding; line 31 is exactly x.50 (#178). */
    static Map<String, String> centsScenario() {
        Map<String, String> m = new HashMap<>(amtScenario());
        m.put("/formW2s/#959c03d1-af4a-447f-96aa-d19397048a44/writableWages", dollar("100010.00"));
        return Ty2026PdfPackageTest.syntheticFiler(m);
    }

    /**
     * #178: Part III prints whole dollars. Same return as the golden scenario above with $100,010 wages (synthetic data,
     * the package test's synthetic filer). Hand computation, Form 6251 (2026) draft. Each amount entered on a line is
     * rounded to the nearest dollar, half a dollar up: IRC 6102(a)(2); 26 CFR 301.6102-1(a); Form 1040 instr. (2025)
     * p. 23, "If you do round to whole dollars, you must round all amounts. To round, drop amounts under 50 cents and
     * increase amounts from 50 to 99 cents to the next dollar."
     *
     * <pre>
     *   1a 16,100   1b 1,083,910   2a 16,100   4 AMTI 1,100,010   5 0   6 1,100,010
     *   12 1,100,010  13 1,000,000  15 1,000,000  16 1,000,000  17 100,010
     *   18 26% x 100,010 = 26,002.60 -> 26,003
     *   19 49,450  20 83,910 (QDCG worksheet line 5)  21 0  22 1,000,000  23 0  24 1,000,000  25 545,500  26 0
     *   27 83,910  28 83,910  29 461,590  30 461,590
     *   31 15% x 461,590 = 69,238.50 -> 69,239 (half a dollar rounds up)
     *   32 461,590  33 538,410
     *   34 20% x 538,410 = 107,682
     *   38 26,003 + 69,239 + 107,682 = 202,924
     *   39 28% x 1,100,010 - 4,890 = 303,112.80 -> 303,113
     *   40 = 7 = 9 = 202,924
     *   10 regular tax: QDCG worksheet line 25 = 69,238.50 + 107,682 + 13,176 (Tax Table, $83,900-$83,950 row)
     *      = 190,096.50 -> 190,097
     *   11 AMT 202,924 - 190,097 = 12,827
     * </pre>
     *
     * Before #178, lines 18, 31 and 39 printed 26002.60, 69238.50 and 303112.80, and line 40 was the unrounded
     * 202,923.10, so line 7 was 202,923 and the AMT 12,826: $1 less, and line 38 did not equal the sum of the printed
     * lines 18, 31 and 34.
     */
    @Test
    void partIIIPrintsWholeDollars() throws Exception {
        byte[] bytes = generate(centsScenario());
        String out = System.getProperty("pdf.smoke.out");
        if (out != null) {
            Files.write(Path.of(out, "form6251-ty2026-whole-dollars.pdf"), bytes);
        }
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> f = form6251Fields(doc);
            assertFalse(f.isEmpty(), "Form 6251 is included when AMT > 0");
            assertTrue(field(f, "Page1[0].f1_1[0]").contains(Ty2026PdfPackageTest.LAST_NAME), "name line");
            assertEquals(Ty2026PdfPackageTest.SSN_DASHED, field(f, "Page1[0].f1_2[0]"), "test-only TIN");
            assertNoCents(f);

            assertEquals(108391000, line(f, "f1_4[0]"), "1b");
            assertEquals(110001000, line(f, "f1_26[0]"), "4 AMTI");
            assertEquals(110001000, line(f, "f1_28[0]"), "6");
            assertEquals(110001000, line(f, "f2_1[0]"), "12 = line 6");
            assertEquals(10001000, line(f, "f2_6[0]"), "17 = 12 - 16");
            assertEquals(2600300, line(f, "f2_7[0]"), "18 = 26% of 17 = 26,002.60, rounded");
            assertEquals(8391000, line(f, "f2_9[0]"), "20 = QDCG worksheet line 5");
            assertEquals(46159000, line(f, "f2_19[0]"), "30 = smaller of 24 or 29");
            assertEquals("69239.00", field(f, "Page2[0].f2_20[0]"), "31 = 15% of 30 = 69,238.50, rounded up");
            assertEquals(53841000, line(f, "f2_22[0]"), "33 = 22 - 32");
            assertEquals(10768200, line(f, "f2_23[0]"), "34 = 20% of 33");
            assertEquals(2600300 + 6923900 + 10768200, line(f, "f2_27[0]"), "38 = 18 + 31 + 34 as printed");
            assertEquals(30311300, line(f, "f2_28[0]"), "39 = 28% of 12 - $4,890 = 303,112.80, rounded");
            assertEquals(20292400, line(f, "f2_29[0]"), "40 = smaller of 38 or 39");
            assertEquals(20292400, line(f, "f1_29[0]"), "7 = line 40");
            assertEquals(20292400, line(f, "f1_31[0]"), "9 = 7 - 8");
            assertEquals(19009700, line(f, "f1_32[0]"), "10 regular tax");
            assertEquals(1282700, line(f, "f1_33[0]"), "11 AMT = 9 - 10");
        }
    }

    @Test
    void noAmtMeansNo6251() throws Exception {
        // Fixture as-is: single, $50,000 wages, $9,000 capital gain. AMTI is below the $90,100 exemption, so AMT is $0
        // and Who Must File item 1 is false.
        byte[] bytes = generate(Map.of(
                "/hasAmtPreferenceItems",
                bool(false),
                "/soldCapitalAssets",
                bool(true),
                "/scheduleAWantsToItemize",
                bool(false)));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            assertTrue(form6251Fields(doc).isEmpty(), "Form 6251 not included when AMT is $0");
        }
    }

    @Test
    void partIIIStaysBlankWhenLine7DoesNotRequireIt() throws Exception {
        Irs6251PdfForm form = new Irs6251PdfForm("IRS6251");
        gov.irs.directfile.models.FactEvaluationResult facts = new gov.irs.directfile.models.FactEvaluationResult();
        facts.put("/form6251UsesPartIII", false);
        facts.put("/form6251Line12", "300000.00");
        facts.put("/form6251Line21", "49450.00");
        form.computePseudoFacts(facts, null, null);
        for (int n : Irs6251PdfForm.PART_III_LINES) {
            assertEquals(
                    "", facts.getOptional("~form6251PartIIILine" + n).orElse("").toString(), "line " + n);
        }
        assertEquals("", facts.getOptional("~form6251PartIIILine26").orElse("").toString(), "line 26");
    }

    @Test
    void lines33And34SkippedWhenLine32EqualsLine12() throws Exception {
        Irs6251PdfForm form = new Irs6251PdfForm("IRS6251");
        gov.irs.directfile.models.FactEvaluationResult facts = new gov.irs.directfile.models.FactEvaluationResult();
        facts.put("/form6251UsesPartIII", true);
        facts.put("/form6251Line12", "300000.00");
        facts.put("/form6251Line21", "1000.00");
        facts.put("/form6251Line32", "300000.00");
        facts.put("/form6251Line33", "0.00");
        facts.put("/form6251Line34", "0.00");
        form.computePseudoFacts(facts, null, null);
        assertEquals(
                "300000.00", facts.getOptional("~form6251PartIIILine12").get().toString());
        assertEquals(
                "1000.00", facts.getOptional("~form6251PartIIILine26").get().toString(), "26 = line 21");
        assertEquals("", facts.getOptional("~form6251PartIIILine33").orElse("").toString(), "33 skipped");
        assertEquals("", facts.getOptional("~form6251PartIIILine34").orElse("").toString(), "34 skipped");
    }

    /**
     * Each mapped amount field's tooltip on the 2026 draft names the line the field map fills. Lines that are a stop
     * (2b-2f, 2h, 2i, 2k-2t, 3, 8) stay unmapped, so they cannot print $0. Lines 2g and 2j are mapped. Lines 14 and
     * 35-37 are mapped for Form 1099-DIV box 2b and stay blank when line 14 is zero.
     */
    @Test
    void mappedFieldTooltipsNameTheComputedLinesAndUnsupportedLinesStayUnmapped() throws Exception {
        Map<String, String> expected = new LinkedHashMap<>();
        expected.put("f1_1[0]", "Name(s) shown on Form 1040");
        expected.put("f1_2[0]", "Your social security number");
        expected.put("f1_3[0]", "1a. Subtract Schedule 1-A");
        expected.put("f1_4[0]", "1b. Subtract line 1a");
        expected.put("f1_5[0]", "2a. If filing Schedule A");
        expected.put("f1_11[0]", "2g. Interest from specified private activity bonds");
        expected.put("f1_14[0]", "2j. Estates and trusts");
        expected.put("f1_26[0]", "4. Alternative minimum taxable income");
        expected.put("f1_27[0]", "5. Exemption");
        expected.put("f1_28[0]", "6. Subtract line 5 from line 4");
        expected.put("f1_29[0]", "7. If you are filing Form 2555");
        expected.put("f1_31[0]", "9. Tentative minimum tax");
        expected.put("f1_32[0]", "10. Add Form 1040");
        expected.put("f1_33[0]", "11. A M T");
        expected.put("f2_1[0]", "12. Enter the amount from Form 6251, line 6");
        expected.put("f2_2[0]", "13. Enter the amount from line 4");
        expected.put("f2_3[0]", "14. Enter the amount from Schedule D");
        expected.put("f2_4[0]", "15. If you did not complete a Schedule D Tax Worksheet");
        expected.put("f2_5[0]", "16. Enter the smaller of line 12 or line 15");
        expected.put("f2_6[0]", "17. Subtract line 16 from line 12");
        expected.put("f2_7[0]", "18. If line 17 is $244,500 or less");
        expected.put("f2_8[0]", "19. Enter:");
        expected.put("f2_9[0]", "20. Enter the amount from line 5");
        expected.put("f2_10[0]", "21. Subtract line 20 from line 19");
        expected.put("f2_11[0]", "22. Enter the smaller of line 12 or line 13");
        expected.put("f2_12[0]", "23. Enter the smaller of line 21 or line 22");
        expected.put("f2_13[0]", "24. Subtract line 23 from line 22");
        expected.put("f2_14[0]", "25. Enter:");
        expected.put("f2_15[0]", "26. Enter the amount from line 21");
        expected.put("f2_16[0]", "27. Enter the amount from line 5");
        expected.put("f2_17[0]", "28. Add line 26 and line 27");
        expected.put("f2_18[0]", "29. Subtract line 28 from line 25");
        expected.put("f2_19[0]", "30. Enter the smaller of line 24 or line 29");
        expected.put("f2_20[0]", "31. Multiply line 30 by 15%");
        expected.put("f2_21[0]", "32. Add lines 23 and 30");
        expected.put("f2_22[0]", "33. Subtract line 32 from line 22");
        expected.put("f2_23[0]", "34. Multiply line 33 by 20%");
        expected.put("f2_24[0]", "35. Add lines 17, 32, and 33");
        expected.put("f2_25[0]", "36. Subtract line 35 from line 12");
        expected.put("f2_26[0]", "37. Multiply line 36 by 25%");
        expected.put("f2_27[0]", "38. Add lines 18, 31, 34, and 37");
        expected.put("f2_28[0]", "39. If line 12 is $244,500 or less");
        expected.put("f2_29[0]", "40. Enter the smaller of line 38 or line 39");

        List<String> unmapped = List.of(
                "f1_6[0]",
                "f1_7[0]",
                "f1_8[0]",
                "f1_9[0]",
                "f1_10[0]",
                "f1_12[0]",
                "f1_13[0]",
                "f1_15[0]",
                "f1_16[0]",
                "f1_17[0]",
                "f1_18[0]",
                "f1_19[0]",
                "f1_20[0]",
                "f1_21[0]",
                "f1_22[0]",
                "f1_23[0]",
                "f1_24[0]",
                "f1_25[0]",
                "f1_30[0]");

        String config = new String(
                new ClassPathResource("pdf/2026/IRS6251/en/configuration.yml").getContentAsByteArray(),
                StandardCharsets.UTF_8);
        try (PDDocument doc =
                Loader.loadPDF(new ClassPathResource("pdf/2026/IRS6251/en/f6251--dft.pdf").getContentAsByteArray())) {
            var form = doc.getDocumentCatalog().getAcroForm();
            int mapped = 0;
            Matcher matcher = Pattern.compile("^\\s+(f[12]_\\d+\\[0\\]):\\s").matcher("");
            for (String line : config.split("\n")) {
                matcher.reset(line);
                if (!matcher.find()) {
                    continue;
                }
                mapped++;
                String name = matcher.group(1);
                assertTrue(expected.containsKey(name), "tooltip expectation for mapped field " + name);
                assertFalse(unmapped.contains(name), name + " is a stop and must stay unmapped");
                PDField field =
                        form.getField("topmostSubform[0].Page" + (name.startsWith("f1_") ? "1" : "2") + "[0]." + name);
                assertNotNull(field, name + " exists in the draft");
                String tooltip = field.getAlternateFieldName().replaceAll("\\s+", " ");
                assertTrue(
                        tooltip.contains(expected.get(name)),
                        name + " tooltip names the line: expected \"" + expected.get(name) + "\" in \"" + tooltip
                                + "\"");
            }
            assertEquals(expected.size(), mapped, "every computed line is mapped");
            for (String name : unmapped) {
                assertFalse(config.contains(name + ":"), name + " is not a field-map key");
            }
        }
    }

    /**
     * MFJ, $200,000 wages, standard deduction $32,200, no capital gain. 1099-INT box 8 $40,000 / box 9 $30,000 and
     * 1099-DIV box 12 $20,000 / box 13 $20,000. Form 1040 line 2a is $60,000. Form 6251 line 2g is $50,000 (26 U.S.C.
     * 57(a)(5)). Taxable income $167,800; regular tax $26,340. AMTI $250,000; line 6 $109,800; tentative minimum tax
     * $28,548; AMT $2,208. Who Must File item 1 attaches Form 6251. The same wages with line 2g $10,000 leave AMT at $0
     * and the form is not attached.
     */
    @Test
    void line2gMovesAmtAboveZeroAndPrintsOnForm6251() throws Exception {
        Map<String, String> facts = pabInterest("30000.00", "20000.00", "40000.00", "20000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("60000.00", graph.get("/taxExemptInterest").get().toString(), "line 2a");
        assertEquals("50000.00", graph.get("/form6251Line2g").get().toString(), "line 2g");
        assertEquals("250000.00", graph.get("/form6251Line4").get().toString(), "line 4");
        assertEquals("109800.00", graph.get("/form6251Line6").get().toString(), "line 6");
        assertEquals("28548.00", graph.get("/form6251Line7").get().toString(), "line 7");
        assertEquals("26340.00", graph.get("/form6251Line10").get().toString(), "line 10");
        assertEquals("2208.00", graph.get("/amt").get().toString(), "line 11");
        assertEquals(Boolean.TRUE, graph.get("/form6251Required").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutHasBonds").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutAmtPreferenceItems").get());
        assertEquals(Boolean.FALSE, graph.get("/flowIsKnockedOut").get());

        try (PDDocument doc = Loader.loadPDF(generate(facts))) {
            Map<String, String> f = form6251Fields(doc);
            assertFalse(f.isEmpty(), "Form 6251 is attached when line 7 is greater than line 10");
            assertEquals(5000000, line(f, "f1_11[0]"), "2g");
            assertEquals(25000000, line(f, "f1_26[0]"), "4");
            assertEquals(2854800, line(f, "f1_29[0]"), "7");
            assertEquals(2634000, line(f, "f1_32[0]"), "10");
            assertEquals(220800, line(f, "f1_33[0]"), "11");
        }
    }

    @Test
    void line2gWithNoAmtIsComputedAndForm6251IsNotAttached() throws Exception {
        Map<String, String> facts = pabInterest("10000.00", "0.00", "10000.00", "0.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("10000.00", graph.get("/form6251Line2g").get().toString());
        assertEquals("210000.00", graph.get("/form6251Line4").get().toString());
        assertEquals("18148.00", graph.get("/form6251Line7").get().toString());
        assertEquals("26340.00", graph.get("/form6251Line10").get().toString());
        assertEquals("0.00", graph.get("/amt").get().toString());
        assertEquals(Boolean.FALSE, graph.get("/form6251Required").get());
        try (PDDocument doc = Loader.loadPDF(generate(facts))) {
            assertTrue(form6251Fields(doc).isEmpty(), "Form 6251 is not attached when AMT is zero");
        }
    }

    /**
     * MFJ, $200,000 wages, standard deduction $32,200, no capital gain, box 6 $0. Schedule K-1 (Form 1041) box 12 code
     * A $50,000 is Form 6251 line 2j. Beneficiary's Instructions for Schedule K-1 (Form 1041) (2025) PDF p. 3. Form 6251
     * (2026) draft p. 1, line 2j. AMTI $250,000; line 6 $109,800; tentative minimum tax $28,548; regular tax $26,340;
     * AMT $2,208. 26 U.S.C. 55(b)(2). Who Must File item 1 attaches Form 6251. Codes B through I are answered no.
     */
    @Test
    void line2jCodeAMovesAmtAboveZeroAndPrintsOnForm6251() throws Exception {
        Map<String, String> facts = pabInterest("0.00", "0.00", "0.00", "0.00");
        estateBox12CodeA(facts, "50000.00");
        Graph graph = CreditFormsTy2026PdfSmokeTest.factGraphService()
                .getGraph(PrintRefusingKnockoutsTest.smoke(facts));
        assertEquals("0.00", graph.get("/form6251Line2g").get().toString(), "line 2g");
        assertEquals("50000.00", graph.get("/form6251Line2j").get().toString(), "line 2j");
        assertEquals("50000.00", graph.get("/scheduleEBox12CodeATotal").get().toString(), "code A before rounding");
        assertEquals("250000.00", graph.get("/form6251Line4").get().toString(), "line 4");
        assertEquals("109800.00", graph.get("/form6251Line6").get().toString(), "line 6");
        assertEquals("28548.00", graph.get("/form6251Line7").get().toString(), "line 7");
        assertEquals("26340.00", graph.get("/form6251Line10").get().toString(), "line 10");
        assertEquals("2208.00", graph.get("/amt").get().toString(), "line 11");
        assertEquals(Boolean.TRUE, graph.get("/form6251Required").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleEPartIIIBox12CodesBThroughI").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutScheduleEPartIII").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutAmtPreferenceItems").get());
        assertEquals(Boolean.FALSE, graph.get("/flowIsKnockedOut").get());

        try (PDDocument doc = Loader.loadPDF(generate(facts))) {
            Map<String, String> f = form6251Fields(doc);
            assertFalse(f.isEmpty(), "Form 6251 is attached when line 7 is greater than line 10");
            assertEquals(5000000, line(f, "f1_14[0]"), "2j");
            assertEquals(25000000, line(f, "f1_26[0]"), "4");
            assertEquals(2854800, line(f, "f1_29[0]"), "7");
            assertEquals(2634000, line(f, "f1_32[0]"), "10");
            assertEquals(220800, line(f, "f1_33[0]"), "11");
        }
    }

    /** Supported Part III estate, box 6 zero, box 12 code A as given, codes B through I no. */
    static void estateBox12CodeA(Map<String, String> m, String codeA) {
        String id = "c8f2d3b1-2222-4333-8444-555566667777";
        String p = "/scheduleEEstates/#" + id + "/";
        m.put("/hadScheduleEIncome", bool(false));
        m.put("/scheduleEHasPartIIIncome", bool(true));
        m.put("/scheduleEPartIILine27", bool(false));
        m.put("/scheduleEHasPartIIIIncome", bool(true));
        m.put("/scheduleEHasPartIVIncome", bool(false));
        m.put("/scheduleEK1s", EMPTY_COLLECTION);
        m.put("/scheduleEK1sIsDone", bool(true));
        m.put("/scheduleEEstatesIsDone", bool(true));
        m.put("/scheduleEEstates", collection(id));
        m.put(p + "entityName", string("Harbor Trust"));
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
        m.put(p + "box12CodeA", dollar(codeA));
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
     * @param box9 1099-INT box 9
     * @param box13 1099-DIV box 13
     */
    static Map<String, String> pabInterest(String box9, String box13, String box8, String box12) {
        String primary = "959c03d1-af4a-447f-96aa-d19397048a44";
        String spouse = "859c03d1-af4a-447f-96aa-d19397048a48";
        String interest = "86c00000-0000-4000-8000-000000000021";
        String dividend = "86c00000-0000-4000-8000-000000000022";
        Map<String, String> m = new HashMap<>();
        m.put("/formW2s/#" + primary + "/writableWages", dollar("200000.00"));
        m.put("/filingStatus", enumValue("marriedFilingJointly", "/filingStatusOptions"));
        m.put("/maritalStatus", enumValue("married", "/maritalStatusOptions"));
        m.put("/livedTogetherAllYearWithSpouse", bool(true));
        m.put("/hasAmtPreferenceItems", bool(false));
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/soldCapitalAssets", bool(false));
        // The shared fixture's Form 8949 rows are $9,000 of gain. Clear them so this return is wages only.
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        String s = "/filers/#" + spouse + "/";
        m.put(s + "firstName", string("Blair"));
        m.put(s + "writableMiddleInitial", string("R"));
        m.put(s + "lastName", string("Exampleton"));
        m.put(s + "tin", tin("900", "00", "0002"));
        m.put(s + "dateOfBirth", day("1987-06-06"));
        m.put(s + "isUsCitizenFullYear", bool(true));
        m.put(s + "isBlind", bool(false));
        m.put(s + "isDisabled", bool(false));
        m.put(s + "isStudent", bool(false));
        m.put(s + "occupation", string("writer"));
        m.put(s + "canBeClaimed", bool(false));
        m.put("/interestReports", collection(interest));
        m.put("/interestReportsIsDone", bool(true));
        m.put("/interestReports/#" + interest + "/has1099", bool(true));
        m.put("/interestReports/#" + interest + "/filer", collectionItem(primary));
        m.put("/interestReports/#" + interest + "/payer", string("City Water Authority"));
        m.put("/interestReports/#" + interest + "/writable1099Amount", dollar("0.00"));
        m.put("/interestReports/#" + interest + "/writableTaxExemptInterest", dollar(box8));
        m.put("/interestReports/#" + interest + "/writableSpecifiedPrivateActivityBondInterest", dollar(box9));
        m.put("/interestReports/#" + interest + "/hasSeenLastAvailableScreen", bool(true));
        m.put("/dividendReports", collection(dividend));
        m.put("/dividendReportsIsDone", bool(true));
        m.put("/dividendReports/#" + dividend + "/filer", collectionItem(primary));
        m.put("/dividendReports/#" + dividend + "/payer", string("National Muni Fund"));
        m.put("/dividendReports/#" + dividend + "/ordinaryDividends", dollar("0.00"));
        m.put("/dividendReports/#" + dividend + "/writableExemptInterestDividends", dollar(box12));
        m.put("/dividendReports/#" + dividend + "/writableSpecifiedPrivateActivityBondInterestDividends", dollar(box13));
        m.put("/dividendReports/#" + dividend + "/hasUnsupportedBoxes", bool(false));
        m.put("/dividendReports/#" + dividend + "/receivedAsNominee", bool(false));
        m.put("/dividendReports/#" + dividend + "/hasSeenLastAvailableScreen", bool(true));
        return m;
    }
}
