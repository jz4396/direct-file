package gov.irs.directfile.api.pdf;

import java.io.InputStream;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDCheckBox;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.core.env.PropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import gov.irs.directfile.api.config.PdfServiceProperties;
import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.api.io.IOLocationService;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.taxreturn.models.TaxReturn;
import gov.irs.directfile.models.FactTypeWithItem;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #41: end-to-end "Download PDF" smoke test. Drives the real PdfService (real fact dictionary, real PdfTemplate list,
 * real application.yaml PDF configuration) with a synthetic return: fake filer "Fakey McTestface", placeholder TIN
 * 555-55-5555 (the fact graph rejects an all-zero area, so the repo's standard fake TIN is used).
 *
 * Worked numbers (Form 8949 instr. (2025) p.11, col (h) = (d) - (e); Schedule D instr. (2025) p.10 lines 7/15,
 * line 16 = 7 + 15; Form 1040 line 7 = Schedule D line 16 when it is a gain, Schedule D instr. p.14):
 *   Box A short-term: 10,000 - 6,000 = 4,000  -> Sch D line 1b/7 = 4,000
 *   Box D long-term : 15,000 - 10,000 = 5,000 -> Sch D line 8b/15 = 5,000
 *   Sch D line 16 = 9,000 = Form 1040 line 7.
 * Set -Dpdf.smoke.out=/some/dir to keep the generated PDF for rendering.
 */
class ScheduleDForm8949PdfSmokeTest {

    @Test
    void downloadPdfContainsScheduleDAnd8949WithExpectedTotals() throws Exception {
        byte[] bytes = render(facts -> {}, "schedule-d-8949-smoke.pdf");

        try (PDDocument doc = Loader.loadPDF(bytes)) {
            List<String> values = new ArrayList<>();
            Map<String, String> byName = new java.util.HashMap<>();
            for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
                byName.put(f.getFullyQualifiedName(), f.getValueAsString());
                values.add(f.getFullyQualifiedName() + "=" + f.getValueAsString());
            }
            // Form 8949: one form per transaction; col (h) totals 4,000 (Part I) and 5,000 (Part II).
            assertEquals(1, count(byName, "Table_Line1_Part1[0].Row1[0].f1_10[0]", "4000"), values::toString);
            assertEquals(1, count(byName, "Table_Line1_Part2[0].Row1[0].f2_10[0]", "5000"), values::toString);
            assertEquals(1, count(byName, "Table_Line1_Part1[0].Row1[0].f1_06[0]", "10000"), values::toString);
            assertEquals(1, count(byName, "Table_Line1_Part2[0].Row1[0].f2_06[0]", "15000"), values::toString);
            // #48: columns (b)/(c) dates print as MM/DD/YYYY (Form 8949 (2025) headings "(Mo., day, yr.)").
            assertEquals("02/02/2026", value(byName, "Table_Line1_Part1[0].Row1[0].f1_04[0]"), values::toString);
            assertEquals("05/05/2026", value(byName, "Table_Line1_Part1[0].Row1[0].f1_05[0]"), values::toString);
            assertEquals("03/03/2023", value(byName, "Table_Line1_Part2[0].Row1[0].f2_04[0]"), values::toString);
            assertEquals("06/06/2026", value(byName, "Table_Line1_Part2[0].Row1[0].f2_05[0]"), values::toString);
            // #40: line 2 totals per form, column (h) (Form 8949 (2025) line 2).
            assertEquals(1, count(byName, "Page1[0].f1_95[0]", "4000"), "8949 Part I line 2 (h)");
            assertEquals(1, count(byName, "Page2[0].f2_95[0]", "5000"), "8949 Part II line 2 (h)");
            // Schedule D lines 7 / 15 / 16.
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "4000"), "Sch D line 7");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "5000"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "9000"), "Sch D line 16");
            // #35 follow-up: Sch D lines 1b/8b columns (d) and (e) carry the Form 8949 line 2 totals; (g) is $0
            // (blank).
            assertEquals("10000", digits(byName, "Row1b[0].f1_7[0]"), "Sch D line 1b (d)");
            assertEquals("6000", digits(byName, "Row1b[0].f1_8[0]"), "Sch D line 1b (e)");
            assertEquals("", digits(byName, "Row1b[0].f1_9[0]"), "Sch D line 1b (g)");
            assertEquals("15000", digits(byName, "Row8b[0].f1_27[0]"), "Sch D line 8b (d)");
            assertEquals("10000", digits(byName, "Row8b[0].f1_28[0]"), "Sch D line 8b (e)");
            // Lines 15 and 16 are both gains: line 17 Yes, line 20 Yes (QDCG worksheet), line 22 not answered.
            assertEquals(List.of("17 Yes", "20 Yes"), scheduleDBoxes(doc), values::toString);
            // Form 1040 line 7a (#65: 2026 draft layout, field f1_70).
            assertEquals(1, count(byName, "Page1[0].f1_70[0]", "9000"), "1040 line 7a");
            assertTrue(doc.getNumberOfPages() >= 6, "1040 (2) + Sch D (2) + 8949 x2 (4)");
            // #35: no irs.gov draft cover sheet survives in the merged return (skipLeadingPages on Sch D and 8949).
            String text = new PDFTextStripper().getText(doc);
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "draft cover dropped");
            assertTrue(text.contains("Schedule D (Form 1040) 2026"), "2026 Schedule D draft printed");
            assertTrue(text.contains("Form 8949 (2026)"), "2026 Form 8949 draft printed");
        }
    }

    /**
     * Form 8949 instr. (2025) p. 6, Column (b). The Box A row is VARIOUS and stays Part I (column (b) VARIOUS, column
     * (c) 05/05/2026, gain 4,000). The Box D row is INHERITED. Its sale date 2026-06-06 is two months after 2026-04-06,
     * and the holding-period answer is short-term. 26 U.S.C. 1223(9) still puts it on Part II (column (b) INHERITED,
     * column (c) 06/06/2026, gain 5,000). Schedule D lines 7, 15, and 16 stay 4,000, 5,000, and 9,000.
     */
    @Test
    void variousAndInheritedPrintInColumnB() throws Exception {
        String st = "/form8949Transactions/#a1111111-1111-4111-8111-111111111111/";
        String lt = "/form8949Transactions/#a2222222-2222-4222-8222-222222222222/";
        byte[] bytes = render(
                facts -> {
                    enumFact(facts, st + "dateAcquiredKind", "various", "/form8949DateAcquiredKindOptions");
                    enumFact(facts, lt + "dateAcquiredKind", "inherited", "/form8949DateAcquiredKindOptions");
                    enumFact(facts, lt + "holdingPeriod", "shortTerm", "/form8949HoldingPeriodOptions");
                },
                "schedule-d-8949-various-inherited.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertEquals("VARIOUS", value(byName, "Table_Line1_Part1[0].Row1[0].f1_04[0]"), byName::toString);
            assertEquals("05/05/2026", value(byName, "Table_Line1_Part1[0].Row1[0].f1_05[0]"), byName::toString);
            assertEquals("INHERITED", value(byName, "Table_Line1_Part2[0].Row1[0].f2_04[0]"), byName::toString);
            assertEquals("06/06/2026", value(byName, "Table_Line1_Part2[0].Row1[0].f2_05[0]"), byName::toString);
            assertEquals(1, count(byName, "Table_Line1_Part1[0].Row1[0].f1_10[0]", "4000"), "8949 Part I (h)");
            assertEquals(1, count(byName, "Table_Line1_Part2[0].Row1[0].f2_10[0]", "5000"), "8949 Part II (h)");
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "4000"), "Sch D line 7");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "5000"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "9000"), "Sch D line 16");
        }
    }

    /**
     * #35 follow-up, loss path. The Box D sale becomes 2,000 - 10,000 + 500 (column (g)) = (7,500), so Sch D line 8b is
     * (d) 2,000, (e) 10,000, (g) 500, (h) (7,500); line 15 = (7,500); line 16 = 4,000 - 7,500 = (3,500); line 21 =
     * smaller of the loss or $3,000 (IRC 1211(b)(1)) = 3,000. Line 16 is a loss, so lines 17-20 are skipped and line 22
     * is answered: no qualified dividends, so No.
     */
    @Test
    void lossReturnPrintsColumnGAndLine22No() throws Exception {
        String tx = "/form8949Transactions/#a2222222-2222-4222-8222-222222222222/";
        byte[] bytes = render(
                facts -> {
                    ((ObjectNode) facts.get(tx + "proceeds")).put("item", "2000");
                    facts.putObject(tx + "writableAdjustment")
                            .put("$type", "gov.irs.factgraph.persisters.DollarWrapper")
                            .put("item", "500");
                    facts.putObject(tx + "adjustmentCode")
                            .put("$type", "gov.irs.factgraph.persisters.StringWrapper")
                            .put("item", "B");
                },
                "schedule-d-8949-loss-smoke.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = new java.util.HashMap<>();
            for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
                byName.put(f.getFullyQualifiedName(), f.getValueAsString());
            }
            assertEquals("2000", digits(byName, "Row8b[0].f1_27[0]"), "Sch D line 8b (d)");
            assertEquals("10000", digits(byName, "Row8b[0].f1_28[0]"), "Sch D line 8b (e)");
            assertEquals("500", digits(byName, "Row8b[0].f1_29[0]"), "Sch D line 8b (g)");
            assertEquals("7500", digits(byName, "Row8b[0].f1_30[0]"), "Sch D line 8b (h)");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "3500"), "Sch D line 16");
            assertEquals(1, count(byName, "Page2[0].f2_4[0]", "3000"), "Sch D line 21");
            assertEquals(List.of("22 No"), scheduleDBoxes(doc), byName::toString);
        }
    }

    /**
     * Cents on both rows: proceeds 10.40 and basis 0.60 on the Box A row (Part I) and on the Box D row (Part II). Each
     * row's columns (d), (e) and (g) are rounded once to whole dollars (Form 1040 instr. (2025), "Rounding Off to Whole
     * Dollars": drop amounts under 50 cents, increase 50 to 99 cents to the next dollar), so (d) 10 and (e) 1, and
     * column (h) is figured from those amounts: 10 - 1 + 0 = 9 (IRC 1001(a)). Form 8949 line 2 and Schedule D lines 1b
     * and 8b add the same rounded row amounts, so (d) - (e) + (g) = (h) on every line: lines 7 and 15 are 9 and line 16
     * is 18.
     */
    @Test
    void centsAreRoundedPerRowSoEachLineAddsUp() throws Exception {
        byte[] bytes = render(
                facts -> {
                    for (String id :
                            List.of("a1111111-1111-4111-8111-111111111111", "a2222222-2222-4222-8222-222222222222")) {
                        String tx = "/form8949Transactions/#" + id + "/";
                        ((ObjectNode) facts.get(tx + "proceeds")).put("item", "10.40");
                        ((ObjectNode) facts.get(tx + "costBasis")).put("item", "0.60");
                    }
                },
                "schedule-d-8949-cents-smoke.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = new java.util.HashMap<>();
            for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
                byName.put(f.getFullyQualifiedName(), f.getValueAsString());
            }
            // Form 8949 Part I row and line 2: (d) 10, (e) 1, (g) blank, (h) 9.
            assertEquals("10", digits(byName, "Table_Line1_Part1[0].Row1[0].f1_06[0]"), "8949 Part I row (d)");
            assertEquals("1", digits(byName, "Table_Line1_Part1[0].Row1[0].f1_07[0]"), "8949 Part I row (e)");
            assertEquals("", digits(byName, "Table_Line1_Part1[0].Row1[0].f1_09[0]"), "8949 Part I row (g)");
            assertEquals("9", digits(byName, "Table_Line1_Part1[0].Row1[0].f1_10[0]"), "8949 Part I row (h)");
            assertEquals(1, count(byName, "Page1[0].f1_91[0]", "10"), byName::toString);
            assertEquals(1, count(byName, "Page1[0].f1_92[0]", "1"), byName::toString);
            assertEquals(1, count(byName, "Page1[0].f1_95[0]", "9"), byName::toString);
            // Form 8949 Part II row and line 2: (d) 10, (e) 1, (g) blank, (h) 9.
            assertEquals("10", digits(byName, "Table_Line1_Part2[0].Row1[0].f2_06[0]"), "8949 Part II row (d)");
            assertEquals("1", digits(byName, "Table_Line1_Part2[0].Row1[0].f2_07[0]"), "8949 Part II row (e)");
            assertEquals("", digits(byName, "Table_Line1_Part2[0].Row1[0].f2_09[0]"), "8949 Part II row (g)");
            assertEquals("9", digits(byName, "Table_Line1_Part2[0].Row1[0].f2_10[0]"), "8949 Part II row (h)");
            assertEquals(1, count(byName, "Page2[0].f2_91[0]", "10"), byName::toString);
            assertEquals(1, count(byName, "Page2[0].f2_92[0]", "1"), byName::toString);
            assertEquals(1, count(byName, "Page2[0].f2_95[0]", "9"), byName::toString);
            // Schedule D line 1b (Part I) and line 8b (Part II): (d) 10 - (e) 1 + (g) 0 = (h) 9.
            assertEquals("10", digits(byName, "Row1b[0].f1_7[0]"), "Sch D line 1b (d)");
            assertEquals("1", digits(byName, "Row1b[0].f1_8[0]"), "Sch D line 1b (e)");
            assertEquals("", digits(byName, "Row1b[0].f1_9[0]"), "Sch D line 1b (g)");
            assertEquals("9", digits(byName, "Row1b[0].f1_10[0]"), "Sch D line 1b (h)");
            assertEquals("10", digits(byName, "Row8b[0].f1_27[0]"), "Sch D line 8b (d)");
            assertEquals("1", digits(byName, "Row8b[0].f1_28[0]"), "Sch D line 8b (e)");
            assertEquals("", digits(byName, "Row8b[0].f1_29[0]"), "Sch D line 8b (g)");
            assertEquals("9", digits(byName, "Row8b[0].f1_30[0]"), "Sch D line 8b (h)");
            // Lines 7, 15 and 16.
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "9"), "Sch D line 7");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "9"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "18"), "Sch D line 16");
        }
    }

    /**
     * Form 8949 code Q (Form 8949 instr. (2025) p. 8: "You sold or exchanged QSB stock and can exclude part of the
     * gain"). Section 1202 gain is 28-percent rate gain (IRC 1(h)(4)(A)(ii), 1(h)(7)) on Schedule D line 18, which
     * needs the Schedule D Tax Worksheet this tool does not compute. The English print path refuses the package and
     * names only the knockout path. Spanish is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C.
     * 6011(a)). Neither response includes the adjustment amount. The same row with code B still prints in English
     * (see the loss test).
     */
    @Test
    void codeQReturnIsRefusedByThePrintPath() throws Exception {
        String tx = "/form8949Transactions/#a2222222-2222-4222-8222-222222222222/";
        PdfService pdfService = pdfService();
        for (String code : List.of("Q", "bq")) {
            TaxReturn taxReturn = taxReturn(facts -> {
                facts.putObject(tx + "writableAdjustment")
                        .put("$type", "gov.irs.factgraph.persisters.DollarWrapper")
                        .put("item", "-2500");
                facts.putObject(tx + "adjustmentCode")
                        .put("$type", "gov.irs.factgraph.persisters.StringWrapper")
                        .put("item", code);
            });
            SubmissionBlockingFactsResponseStatusException e = assertThrows(
                    SubmissionBlockingFactsResponseStatusException.class,
                    () -> pdfService.getTaxReturn("en", taxReturn, false),
                    code);
            assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
            assertEquals(
                    List.of("/flowKnockoutForm8949CodeQ"),
                    e.getBody().getProperties().get("blockingFacts"));
            assertFalse(e.getMessage().contains("-2500"), e.getMessage());
            SubmissionBlockingFactsResponseStatusException es =
                    Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn);
            assertFalse(es.getMessage().contains("-2500"), es.getMessage());
        }
    }

    /**
     * Schedule K-1 (Form 1041) box 3 only. 2026 draft K-1, PDF p. 3, and 2026 draft Schedule D, PDF p. 2, line 5.
     * No Form 8949 rows, so line 7 equals line 5.
     */
    @Test
    void box3OnlyPrintsScheduleDLine5() throws Exception {
        byte[] bytes = render(facts -> k1Estate(facts, "1200", "0", false, null), "schedule-d-k1-box3.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertEquals("1200", digits(byName, "Page1[0].f1_20[0]"), "Sch D line 5");
            assertEquals("0", digits(byName, "Page1[0].f1_40[0]"), "Sch D line 12");
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "1200"), "Sch D line 7");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "1200"), "Sch D line 16");
            assertEquals(1, count(byName, "Page1[0].f1_70[0]", "1200"), "1040 line 7a");
        }
    }

    /** Box 4a only. 2026 draft Schedule D, PDF p. 2, line 12. Line 15 and line 16 are that long-term gain. */
    @Test
    void box4aOnlyPrintsScheduleDLine12() throws Exception {
        byte[] bytes = render(facts -> k1Estate(facts, "0", "3400", false, null), "schedule-d-k1-box4a.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertEquals("0", digits(byName, "Page1[0].f1_20[0]"), "Sch D line 5");
            assertEquals("3400", digits(byName, "Page1[0].f1_40[0]"), "Sch D line 12");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "3400"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "3400"), "Sch D line 16");
        }
    }

    /** Box 3 and box 4a. Line 16 is the sum. 2026 draft Schedule D, PDF p. 3, line 16. */
    @Test
    void box3AndBox4aPrintOnScheduleD() throws Exception {
        byte[] bytes = render(facts -> k1Estate(facts, "1200", "3400", false, "fl"), "schedule-d-k1-both.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertEquals("1200", digits(byName, "Page1[0].f1_20[0]"), "Sch D line 5");
            assertEquals("3400", digits(byName, "Page1[0].f1_40[0]"), "Sch D line 12");
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "1200"), "Sch D line 7");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "3400"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "4600"), "Sch D line 16");
        }
    }

    /** A box 3 loss stays on line 5. 26 U.S.C. 1211(b) does not reduce the loss below $3,000 here. */
    @Test
    void box3LossPrintsOnScheduleDLine5() throws Exception {
        byte[] bytes = render(facts -> k1Estate(facts, "-2000", "0", false, "fl"), "schedule-d-k1-loss.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertTrue(value(byName, "Page1[0].f1_20[0]").contains("-"), byName::toString);
            assertEquals("2000", digits(byName, "Page1[0].f1_20[0]"), "Sch D line 5");
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "2000"), "Sch D line 7");
            assertEquals(1, count(byName, "Page2[0].f2_4[0]", "2000"), "Sch D line 21");
        }
    }

    /**
     * Box 4b or 4c is still /scheduleEEstates/star/hasOtherK1Amount. The print is refused through
     * /flowKnockoutScheduleEPartII. 2026 draft K-1, PDF p. 3, boxes 4b and 4c.
     */
    @Test
    void box4bOr4cRefusesThePrint() throws Exception {
        PdfService pdfService = pdfService();
        TaxReturn taxReturn = taxReturn(facts -> k1Estate(facts, "1200", "3400", true, "fl"));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class, () -> pdfService.getTaxReturn("en", taxReturn, false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(blockingFacts(e).contains("/flowKnockoutScheduleEPartII"), e.getBody().toString());
    }

    /**
     * A full-year PA-40 with box 3 or box 4a stops. PA-40 IN (2025) p. 19, LINE 7, and PA Schedule J. A Florida
     * filer with the same amounts prints (the both-boxes test).
     */
    @Test
    void pennsylvaniaFullYearResidentWithBox3Or4aRefusesThePrint() throws Exception {
        PdfService pdfService = pdfService();
        TaxReturn taxReturn = taxReturn(facts -> k1Estate(facts, "1200", "0", false, "pa"));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class, () -> pdfService.getTaxReturn("en", taxReturn, false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(blockingFacts(e).contains("/flowKnockoutPaK11041CapitalGain"), e.getBody().toString());
    }

    /**
     * Form 1065 box 8 and box 9a. Partner's Instructions (2025), PDF p. 15. No Form 8949 rows, so line 7 equals
     * line 5 and line 15 equals line 12. Line 16 is the sum.
     */
    @Test
    void form1065Boxes8And9aPrintOnScheduleD() throws Exception {
        byte[] bytes =
                render(facts -> k1PartII(facts, "P", "1000", "5000", false, false, "fl"), "schedule-d-k1-1065.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, String> byName = fields(doc);
            assertEquals("1000", digits(byName, "Page1[0].f1_20[0]"), "Sch D line 5");
            assertEquals("5000", digits(byName, "Page1[0].f1_40[0]"), "Sch D line 12");
            assertEquals(1, count(byName, "Page1[0].f1_22[0]", "1000"), "Sch D line 7");
            assertEquals(1, count(byName, "Page1[0].f1_43[0]", "5000"), "Sch D line 15");
            assertEquals(1, count(byName, "Page2[0].f2_1[0]", "6000"), "Sch D line 16");
        }
    }

    /** A negative box 8 is a loss. Forms 7203, 6198, and 8582 are not computed, so the print is refused. */
    @Test
    void form1065CapitalLossRefusesThePrint() throws Exception {
        PdfService pdfService = pdfService();
        TaxReturn taxReturn = taxReturn(facts -> k1PartII(facts, "P", "-1000", "0", false, false, "fl"));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn, false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(blockingFacts(e).contains("/flowKnockoutScheduleEPartII"), e.getBody().toString());
    }

    /**
     * Form 1065 boxes 9b and 9c stay on /scheduleEK1s/star/hasOtherK1Amount. The print is refused through
     * /flowKnockoutScheduleEPartII. Partner's Instructions (2025), PDF p. 16.
     */
    @Test
    void form1065Boxes9bAnd9cRefuseThePrint() throws Exception {
        PdfService pdfService = pdfService();
        TaxReturn taxReturn = taxReturn(facts -> k1PartII(facts, "P", "1000", "5000", true, false, "fl"));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn, false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(blockingFacts(e).contains("/flowKnockoutScheduleEPartII"), e.getBody().toString());
    }

    /**
     * A full-year PA-40 with box 8 or box 9a stops. PA-40 IN (2025) p. 17, LINE 5, and the PA RK-1. A Florida
     * filer with the same amounts prints (the Form 1065 test).
     */
    @Test
    void pennsylvaniaFullYearResidentWithForm1065CapitalGainRefusesThePrint() throws Exception {
        PdfService pdfService = pdfService();
        TaxReturn taxReturn = taxReturn(facts -> k1PartII(facts, "P", "1000", "5000", false, false, "pa"));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn, false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertTrue(
                blockingFacts(e).contains("/flowKnockoutPaK1PartIICapitalGain"), e.getBody().toString());
    }

    /** Renders the synthetic return through the real PdfService after applying edit to its facts. */
    private static byte[] render(Consumer<ObjectNode> edit, String fileName) throws Exception {
        byte[] bytes;
        try (InputStream in = pdfService().getTaxReturn("en", taxReturn(edit), false)) {
            bytes = in.readAllBytes();
        }
        String out = System.getProperty("pdf.smoke.out");
        if (out != null) {
            Files.write(Path.of(out, fileName), bytes);
        }
        return bytes;
    }

    /** The real PdfService over the real fact dictionary and application.yaml PDF configuration. */
    private static PdfService pdfService() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        GenericApplicationContext ctx = new GenericApplicationContext();
        ctx.refresh();
        FactGraphService factGraphService = new FactGraphService(mapper, ctx);
        ReflectionTestUtils.setField(factGraphService, "loadAtStartup", true);
        ReflectionTestUtils.setField(factGraphService, "factDictionaryXmlPattern", "classpath:/tax/*.xml");
        Method init = FactGraphService.class.getDeclaredMethod("init");
        init.setAccessible(true);
        init.invoke(factGraphService);

        StandardEnvironment env = new StandardEnvironment();
        for (PropertySource<?> ps :
                new YamlPropertySourceLoader().load("app", new ClassPathResource("application.yaml"))) {
            env.getPropertySources().addLast(ps);
        }
        PdfServiceProperties props = Binder.get(env)
                .bind("direct-file.pdfs", PdfServiceProperties.class)
                .get();
        return new PdfService(props, new IOLocationService(null), factGraphService);
    }

    /** The synthetic return after applying edit to its facts. */
    private static TaxReturn taxReturn(Consumer<ObjectNode> edit) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root =
                mapper.readTree(new ClassPathResource("pdf-smoke/schedule-d-8949-synthetic.json").getInputStream());
        ObjectNode factsNode = (ObjectNode) root.get("facts");
        edit.accept(factsNode);
        Map<String, FactTypeWithItem> facts =
                mapper.convertValue(factsNode, new TypeReference<Map<String, FactTypeWithItem>>() {});
        TaxReturn taxReturn = new TaxReturn();
        taxReturn.setTaxYear(2026); // PDF template config key; #35: Sch D / 8949 now use the 2026 drafts under pdf/2026
        taxReturn.setFactsWithoutDirtyingEntity(facts);
        return taxReturn;
    }

    /** Checked Schedule D Part III boxes, read from the Schedule D page that carries line 17. */
    private static List<String> scheduleDBoxes(PDDocument doc) {
        String[][] boxes = {
            {"c2_1[0]", "17 Yes"},
            {"c2_1[1]", "17 No"},
            {"c2_2[0]", "20 Yes"},
            {"c2_2[1]", "20 No"},
            {"c2_3[0]", "22 Yes"},
            {"c2_3[1]", "22 No"}
        };
        List<String> checked = new ArrayList<>();
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            String tip = f.getAlternateFieldName() == null ? "" : f.getAlternateFieldName();
            for (String[] box : boxes) {
                if (f.getFullyQualifiedName().endsWith("Page2[0]." + box[0])
                        && tip.startsWith(box[1].substring(0, 2) + ". ")
                        && f instanceof PDCheckBox cb
                        && cb.isChecked()) {
                    checked.add(box[1]);
                }
            }
        }
        return checked;
    }

    /** Whole-dollar digits of the non-blank value of the field whose name ends with the suffix, or "" when blank. */
    private static String digits(Map<String, String> byName, String suffix) {
        return value(byName, suffix).replaceAll("\\.00$", "").replaceAll("[^0-9]", "");
    }

    /** The non-blank value of the field whose name ends with the suffix (merge may rename/prefix). */
    private static String value(Map<String, String> byName, String suffix) {
        for (var e : byName.entrySet()) {
            if (e.getKey().endsWith(suffix)
                    && e.getValue() != null
                    && !e.getValue().isEmpty()) {
                return e.getValue();
            }
        }
        return "";
    }

    /**
     * One supported Schedule K-1 (Form 1041) and no Form 8949 rows. residence is pa, fl, or null to leave the
     * synthetic return's residence unset.
     */
    private static void k1Estate(ObjectNode facts, String box3, String box4a, boolean otherAmount, String residence) {
        ((ObjectNode) facts.get("/form8949Transactions").get("item")).putArray("items");
        bool(facts, "/hadScheduleEIncome", false);
        bool(facts, "/scheduleEHasPartIIIncome", true);
        bool(facts, "/scheduleEPartIILine27", false);
        bool(facts, "/scheduleEHasPartIIIIncome", true);
        bool(facts, "/scheduleEHasPartIVIncome", false);
        bool(facts, "/scheduleEK1sIsDone", true);
        bool(facts, "/scheduleEEstatesIsDone", true);
        ObjectNode k1s = facts.putObject("/scheduleEK1s");
        k1s.put("$type", "gov.irs.factgraph.persisters.CollectionWrapper");
        k1s.putObject("item").putArray("items");
        String id = "c8f2d3b1-2222-4333-8444-555566667777";
        ObjectNode estates = facts.putObject("/scheduleEEstates");
        estates.put("$type", "gov.irs.factgraph.persisters.CollectionWrapper");
        estates.putObject("item").putArray("items").add(id);
        String p = "/scheduleEEstates/#" + id + "/";
        string(facts, p + "entityName", "Harbor Trust");
        bool(facts, p + "isForeignBeneficiary", false);
        bool(facts, p + "isForeignTrust", false);
        bool(facts, p + "inconsistentTreatment", false);
        dollar(facts, p + "box1", "0.00");
        dollar(facts, p + "box2a", "0.00");
        dollar(facts, p + "box2b", "0.00");
        dollar(facts, p + "box3", box3);
        dollar(facts, p + "box4a", box4a);
        dollar(facts, p + "box5", "0.00");
        dollar(facts, p + "box6", "0.00");
        dollar(facts, p + "box7", "0.00");
        dollar(facts, p + "box8", "0.00");
        bool(facts, p + "materiallyParticipates", true);
        dollar(facts, p + "box12CodeA", "0.00");
        bool(facts, p + "hasBox12CodesBThroughI", false);
        bool(facts, p + "hasBox12CodeJ", false);
        bool(facts, p + "hasOtherK1Amount", otherAmount);
        bool(facts, p + "hasBox14CodeI", false);
        bool(facts, p + "basisLimitApplies", false);
        bool(facts, p + "anyAmountNotAtRisk", false);
        bool(facts, p + "passiveDeductionOrLoss", false);
        bool(facts, p + "hasPriorYearUnallowedPassiveLoss", false);
        if (residence != null) {
            ObjectNode item = facts.putObject("/filerResidenceAndIncomeState")
                    .put("$type", "gov.irs.factgraph.persisters.EnumWrapper")
                    .putObject("item");
            item.putArray("value").add(residence);
            item.put("enumOptionsPath", "/scopedStateOptions");
        }
    }

    /**
     * One supported Schedule K-1 (Form 1065 or Form 1120-S) and no Form 8949 rows. type is P or S. residence is pa,
     * fl, or null. A loss, otherAmount (boxes 9b/9c or 8b/8c), and foreign-source long-term capital gain refuse
     * the print.
     */
    private static void k1PartII(
            ObjectNode facts,
            String type,
            String shortTerm,
            String longTerm,
            boolean otherAmount,
            boolean foreign,
            String residence) {
        ((ObjectNode) facts.get("/form8949Transactions").get("item")).putArray("items");
        bool(facts, "/hadScheduleEIncome", false);
        bool(facts, "/scheduleEHasPartIIIncome", true);
        bool(facts, "/scheduleEPartIILine27", false);
        bool(facts, "/scheduleEHasPartIIIIncome", false);
        bool(facts, "/scheduleEHasPartIVIncome", false);
        bool(facts, "/scheduleEK1sIsDone", true);
        String id = "b7e1c2a0-1111-4222-8333-444455556666";
        ObjectNode k1s = facts.putObject("/scheduleEK1s");
        k1s.put("$type", "gov.irs.factgraph.persisters.CollectionWrapper");
        k1s.putObject("item").putArray("items").add(id);
        String p = "/scheduleEK1s/#" + id + "/";
        string(facts, p + "entityName", "P".equals(type) ? "Northwind Partners" : "Northwind Inc");
        enumFact(facts, p + "entityType", type, "/scheduleEK1EntityTypeOptions");
        bool(facts, p + "isForeignPartnership", false);
        bool(facts, p + "isPubliclyTradedPartnership", false);
        bool(facts, p + "isTradingBusiness", false);
        dollar(facts, p + "box1", "0.00");
        bool(facts, p + "materiallyParticipates", true);
        dollar(facts, p + "box14CodeA", "0.00");
        bool(facts, p + "box14CodeAWasReduced", false);
        bool(facts, p + "box14CodeAIsFarm", false);
        bool(facts, p + "box14CodeANotLimitedPartnerAmount", false);
        dollar(facts, p + "form1065Box4a", "0.00");
        dollar(facts, p + "form1065Box4b", "0.00");
        dollar(facts, p + "form1065Box4c", "0.00");
        bool(facts, p + "hasQbiStatement", false);
        bool(facts, p + "hasOtherK1Amount", otherAmount);
        bool(facts, p + "basisComputationRequired", false);
        bool(facts, p + "anyAmountNotAtRisk", false);
        dollar(facts, p + "form1065Box5", "0.00");
        dollar(facts, p + "form1065Box6a", "0.00");
        dollar(facts, p + "form1065Box6b", "0.00");
        dollar(facts, p + "form1120sBox4", "0.00");
        dollar(facts, p + "form1120sBox5a", "0.00");
        dollar(facts, p + "form1120sBox5b", "0.00");
        bool(facts, p + "dividendIncludesPtep", false);
        bool(facts, p + "box5IncludesCleanRenewableEnergyBondInterest", false);
        dollar(facts, p + "form1065Box8", "P".equals(type) ? shortTerm : "0.00");
        dollar(facts, p + "form1065Box9a", "P".equals(type) ? longTerm : "0.00");
        dollar(facts, p + "form1120sBox7", "S".equals(type) ? shortTerm : "0.00");
        dollar(facts, p + "form1120sBox8a", "S".equals(type) ? longTerm : "0.00");
        bool(facts, p + "longTermCapitalGainIsForeignSource", foreign);
        if (residence != null) {
            ObjectNode item = facts.putObject("/filerResidenceAndIncomeState")
                    .put("$type", "gov.irs.factgraph.persisters.EnumWrapper")
                    .putObject("item");
            item.putArray("value").add(residence);
            item.put("enumOptionsPath", "/scopedStateOptions");
        }
    }

    private static void enumFact(ObjectNode facts, String path, String value, String optionsPath) {
        ObjectNode item = facts.putObject(path)
                .put("$type", "gov.irs.factgraph.persisters.EnumWrapper")
                .putObject("item");
        item.putArray("value").add(value);
        item.put("enumOptionsPath", optionsPath);
    }

    private static void bool(ObjectNode facts, String path, boolean value) {
        ObjectNode node = facts.has(path) ? (ObjectNode) facts.get(path) : facts.putObject(path);
        node.put("$type", "gov.irs.factgraph.persisters.BooleanWrapper");
        node.put("item", value);
    }

    private static void dollar(ObjectNode facts, String path, String value) {
        ObjectNode node = facts.has(path) ? (ObjectNode) facts.get(path) : facts.putObject(path);
        node.put("$type", "gov.irs.factgraph.persisters.DollarWrapper");
        node.put("item", value);
    }

    private static void string(ObjectNode facts, String path, String value) {
        ObjectNode node = facts.has(path) ? (ObjectNode) facts.get(path) : facts.putObject(path);
        node.put("$type", "gov.irs.factgraph.persisters.StringWrapper");
        node.put("item", value);
    }

    private static Map<String, String> fields(PDDocument doc) {
        Map<String, String> byName = new java.util.HashMap<>();
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            byName.put(f.getFullyQualifiedName(), f.getValueAsString());
        }
        return byName;
    }

    @SuppressWarnings("unchecked")
    private static List<String> blockingFacts(SubmissionBlockingFactsResponseStatusException e) {
        return (List<String>) e.getBody().getProperties().get("blockingFacts");
    }

    /** Count fields whose name ends with the suffix (merge may rename/prefix) and whose value, digits only, matches. */
    private static int count(Map<String, String> byName, String suffix, String expectedDigits) {
        int n = 0;
        for (var e : byName.entrySet()) {
            String v = e.getValue() == null ? "" : e.getValue().replaceAll("[^0-9]", "");
            if (e.getKey().endsWith(suffix) && (v.equals(expectedDigits) || v.equals(expectedDigits + "00"))) {
                n++;
            }
        }
        return n;
    }
}
