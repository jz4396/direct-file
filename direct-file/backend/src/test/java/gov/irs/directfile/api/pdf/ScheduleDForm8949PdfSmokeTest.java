package gov.irs.directfile.api.pdf;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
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
import org.yaml.snakeyaml.Yaml;

import gov.irs.directfile.api.config.PdfServiceProperties;
import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.api.io.IOLocationService;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.taxreturn.models.TaxReturn;
import gov.irs.directfile.models.FactTypeWithItem;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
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
            // Lines 18 and 19 are blank (no 1099-DIV box 2d or 2b). Line 21 is blank on a gain.
            assertEquals(List.of("17 Yes", "20 Yes"), scheduleDBoxes(doc), values::toString);
            assertEquals("", value(byName, "Page2[0].f2_2[0]"), "Sch D line 18 blank");
            assertEquals("", value(byName, "Page2[0].f2_3[0]"), "Sch D line 19 blank");
            assertEquals("", value(byName, "Page2[0].f2_4[0]"), "Sch D line 21 blank on a gain");
            assertDigitalAssetQuestion(doc, false);
            assertQofNo(doc);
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
            assertQofNo(doc);
        }
    }

    /**
     * Field-map audit against the committed 2026 drafts (irs.gov/pub/irs-dft, Created 4/1/26). Tooltips are the line
     * captions. Boxes G–L are the digital-asset boxes (Schedule D instr. (2025) p. D-1). Schedule D lines 1b, 2, 3,
     * 8b, 9, and 10 pair A/G, B/H, C/I, D/J, E/K, and F/L. Line 18 is the 28% Rate Gain Worksheet. Line 19 is the
     * Unrecaptured Section 1250 Gain Worksheet. Line 20 No is the Schedule D Tax Worksheet. Form 1040's digital-asset
     * Yes box is /hasDigitalAssets. The qualified opportunity fund question checks No (c1_1[1], on-value 2) and leaves
     * Yes (c1_1[0], on-value 1) unchecked. Form 8949 line 2 column (f) stays unmapped.
     */
    @Test
    void draftAcroFormTooltipsMatchDigitalAssetAndRateGainFields() throws Exception {
        Map<String, String> scheduleD = loadFormMap(SD_CONFIG);
        Map<String, String> form8949 = loadFormMap(F8949_CONFIG);
        Map<String, String> form1040 = loadFormMap(F1040_CONFIG);
        assertTrue(
                scheduleD.get("topmostSubform[0].Page1[0].c1_1[0]").contains("/scheduleDQualifiedOpportunityFundYes"),
                "QOF Yes");
        assertTrue(
                scheduleD.get("topmostSubform[0].Page1[0].c1_1[1]").contains("/scheduleDQualifiedOpportunityFundNo"),
                "QOF No");
        assertFalse(form8949.containsKey("topmostSubform[0].Page1[0].f1_93[0]"), "line 2 column (f) is not totaled");
        assertFalse(form8949.containsKey("topmostSubform[0].Page2[0].f2_93[0]"), "line 2 column (f) is not totaled");
        try (PDDocument sd = Loader.loadPDF(new File(SD_PDF));
                PDDocument f8949 = Loader.loadPDF(new File(F8949_PDF));
                PDDocument f1040 = Loader.loadPDF(new File(F1040_PDF))) {
            assertMapped(
                    sd, scheduleD, "Page1[0].c1_1[0]", "/scheduleDQualifiedOpportunityFundYes", "qualified opportunity fund");
            assertMapped(sd, scheduleD, "Page1[0].c1_1[1]", "/scheduleDQualifiedOpportunityFundNo", "No.");
            PDCheckBox qofYes =
                    (PDCheckBox) sd.getDocumentCatalog().getAcroForm().getField("topmostSubform[0].Page1[0].c1_1[0]");
            PDCheckBox qofNo =
                    (PDCheckBox) sd.getDocumentCatalog().getAcroForm().getField("topmostSubform[0].Page1[0].c1_1[1]");
            assertEquals(List.of("1"), List.copyOf(qofYes.getOnValues()), "QOF Yes on-value");
            assertEquals("1", qofYes.getOnValue(), "QOF Yes on-value");
            assertEquals(List.of("2"), List.copyOf(qofNo.getOnValues()), "QOF No on-value");
            assertEquals("2", qofNo.getOnValue(), "QOF No on-value");
            assertTrue(PrintRefusingKnockouts.FACT_PATHS.contains("/flowKnockoutForm8949CodeQ"), "code Q still refuses the print");
            assertTrue(
                    PrintRefusingKnockouts.FACT_PATHS.contains("/flowKnockoutCollectibles28RateGainNetting"),
                    "28% rate gain netting still refuses the print");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row1b[0].f1_7[0]", "/scheduleDLine1bProceeds", "Box A or Box G");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row1b[0].f1_8[0]", "/scheduleDLine1bCostBasis", "Box A or Box G");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row1b[0].f1_9[0]", "/scheduleDLine1bAdjustment", "Box A or Box G");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row1b[0].f1_10[0]", "/scheduleDLine1b", "Box A or Box G");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row2[0].f1_11[0]", "/scheduleDLine2Proceeds", "Box B or Box H");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row2[0].f1_14[0]", "/scheduleDLine2", "Box B or Box H");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row3[0].f1_15[0]", "/scheduleDLine3Proceeds", "Box C or Box I");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartI[0].Row3[0].f1_18[0]", "/scheduleDLine3", "Box C or Box I");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row8b[0].f1_27[0]", "/scheduleDLine8bProceeds", "Box D or Box J");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row8b[0].f1_30[0]", "/scheduleDLine8b", "Box D or Box J");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row9[0].f1_31[0]", "/scheduleDLine9Proceeds", "Box E or Box K");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row9[0].f1_34[0]", "/scheduleDLine9", "Box E or Box K");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row10[0].f1_35[0]", "/scheduleDLine10Proceeds", "Box F or Box L");
            assertMapped(sd, scheduleD, "Page1[0].Table_PartII[0].Row10[0].f1_38[0]", "/scheduleDLine10", "Box F or Box L");
            assertMapped(sd, scheduleD, "Page2[0].f2_2[0]", "/scheduleDLine18", "28% Rate Gain");
            assertMapped(sd, scheduleD, "Page2[0].f2_3[0]", "/scheduleDLine19", "Unrecaptured Section 1250");
            assertMapped(sd, scheduleD, "Page2[0].c2_2[0]", "/scheduleDLine20Yes", "Qualified Dividends");
            assertMapped(sd, scheduleD, "Page2[0].c2_2[1]", "/scheduleDLine20No", "Schedule D Tax Worksheet");
            assertMapped(f8949, form8949, "Page1[0].c1_1[0]", "/form8949Transactions/*/printBoxA", "(A)");
            assertMapped(f8949, form8949, "Page1[0].c1_1[1]", "/form8949Transactions/*/printBoxB", "(B)");
            assertMapped(f8949, form8949, "Page1[0].c1_1[2]", "/form8949Transactions/*/printBoxC", "(C)");
            assertMapped(f8949, form8949, "Page1[0].c1_1[3]", "/form8949Transactions/*/printBoxG", "(G)");
            assertMapped(f8949, form8949, "Page1[0].c1_1[4]", "/form8949Transactions/*/printBoxH", "(H)");
            assertMapped(f8949, form8949, "Page1[0].c1_1[5]", "/form8949Transactions/*/printBoxI", "(I)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[0]", "/form8949Transactions/*/printBoxD", "(D)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[1]", "/form8949Transactions/*/printBoxE", "(E)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[2]", "/form8949Transactions/*/printBoxF", "(F)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[3]", "/form8949Transactions/*/printBoxJ", "(J)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[4]", "/form8949Transactions/*/printBoxK", "(K)");
            assertMapped(f8949, form8949, "Page2[0].c2_1[5]", "/form8949Transactions/*/printBoxL", "(L)");
            assertMapped(f1040, form1040, "Page1[0].c1_10[0]", "/hasDigitalAssets", "digital asset");
            assertMapped(f1040, form1040, "Page1[0].c1_10[1]", "/notDigitalAssets", "No");
        }
    }

    /**
     * One row in each digital-asset box. G/H/I are Part I and total to Schedule D lines 1b, 2, and 3. J/K/L are Part
     * II and total to lines 8b, 9, and 10. 2026 draft Form 8949 box captions; Schedule D lines say "Box A or Box G"
     * and the matching pairs. Box I includes a column (g) adjustment of 50 (code B), so line 3 is (d) 3,000 − (e) 300
     * + (g) 50 = (h) 2,750. Lines 7, 15, and 16 are 5,450, 13,500, and 18,950. Lines 15 and 16 are both gains, so
     * line 17 Yes and line 20 Yes. Form 1040's digital-asset question is Yes.
     */
    @Test
    void digitalAssetBoxesGThroughLPrintOnTheirOwnFormsAndScheduleDLines() throws Exception {
        byte[] bytes = render(facts -> replace8949(facts, digitalAssetRows()), "schedule-d-8949-digital-assets.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            List<Map<String, PDField>> forms = form8949s(acroGroups(doc));
            assertEquals(6, forms.size(), "one Form 8949 per box");
            Map<String, Map<String, PDField>> byDescription = new LinkedHashMap<>();
            for (Map<String, PDField> form : forms) {
                String description = firstNonBlank(cell(form, "Row1[0].f1_03[0]"), cell(form, "Row1[0].f2_03[0]"));
                byDescription.put(description, form);
            }
            assert8949Row(byDescription.get("0.5 BTC"), true, "G", "02/02/2026", "05/05/2026", "1000", "100", "", "900");
            assert8949Row(byDescription.get("1.0 ETH"), true, "H", "02/03/2026", "05/06/2026", "2000", "200", "", "1800");
            assert8949Row(byDescription.get("10 SOL"), true, "I", "02/04/2026", "05/07/2026", "3000", "300", "50", "2750");
            assert8949Row(byDescription.get("2.0 BTC"), false, "J", "03/03/2024", "06/06/2026", "4000", "400", "", "3600");
            assert8949Row(byDescription.get("3.0 ETH"), false, "K", "03/04/2024", "06/07/2026", "5000", "500", "", "4500");
            assert8949Row(byDescription.get("20 SOL"), false, "L", "03/05/2024", "06/08/2026", "6000", "600", "", "5400");

            Map<String, PDField> sd = scheduleD(acroGroups(doc));
            assertSdColumns(sd, "Row1b[0]", "1000", "100", "", "900", "Box A or Box G");
            assertSdColumns(sd, "Row2[0]", "2000", "200", "", "1800", "Box B or Box H");
            assertSdColumns(sd, "Row3[0]", "3000", "300", "50", "2750", "Box C or Box I");
            assertSdColumns(sd, "Row8b[0]", "4000", "400", "", "3600", "Box D or Box J");
            assertSdColumns(sd, "Row9[0]", "5000", "500", "", "4500", "Box E or Box K");
            assertSdColumns(sd, "Row10[0]", "6000", "600", "", "5400", "Box F or Box L");
            assertEquals("5450", whole(cell(sd, "Page1[0].f1_22[0]")), "line 7");
            assertEquals("13500", whole(cell(sd, "Page1[0].f1_43[0]")), "line 15");
            assertEquals("18950", whole(cell(sd, "Page2[0].f2_1[0]")), "line 16");
            assertEquals("", cell(sd, "Page2[0].f2_2[0]"), "line 18 blank");
            assertEquals("", cell(sd, "Page2[0].f2_3[0]"), "line 19 blank");
            assertEquals("", cell(sd, "Page2[0].f2_4[0]"), "line 21 blank");
            assertEquals(List.of("17 Yes", "20 Yes"), scheduleDBoxes(doc));
            assertEquals(1, count(fields(doc), "Page1[0].f1_70[0]", "18950"), "1040 line 7a");
            assertDigitalAssetQuestion(doc, true);
            assertQofNo(doc);
            assertTrue(doc.getNumberOfPages() >= 16, "1040 + Schedule D + six Form 8949 copies");
            String text = new PDFTextStripper().getText(doc);
            assertTrue(text.contains("Form 8949 (2026)"), "2026 Form 8949 draft printed");
            assertFalse(text.contains("The draft you are looking for begins on the next page"), "draft cover dropped");
        }
    }

    /**
     * Twelve Box G rows. Each Part holds 11 rows (2026 draft Form 8949, Row1 through Row11), so the twelfth row is a
     * second form with the same box checked. Form 8949 (2025) p. 1: "If you have more short-term transactions than
     * will fit on this page for one or more of the boxes, complete as many forms with the same box checked as you
     * need." Each row is (d) 10 − (e) 4 + (g) 1 = (h) 7. The first form's line 2 is 110, 44, 11, and 77. The
     * continuation is 10, 4, 1, and 7. Schedule D line 1b adds both pages: 120, 48, 12, and 84. Lines 2, 3, 8b, 9,
     * and 10 stay at zero in column (h). Line 15 is zero, so line 17 is No and line 22 is No.
     */
    @Test
    void twelveBoxGRowsPaginateAndTotalOnScheduleDLine1b() throws Exception {
        List<Row> rows = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            rows.add(new Row(
                    id(i), "G", "shortTerm", String.format("DA-%02d", i), "2026-01-15", "2026-06-15", "10", "4", "1"));
        }
        byte[] bytes = render(facts -> replace8949(facts, rows), "schedule-d-8949-box-g-pages.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            List<Map<String, PDField>> forms = form8949s(acroGroups(doc));
            assertEquals(2, forms.size(), "11 rows, then a continuation page");
            Map<String, PDField> full = null;
            Map<String, PDField> rest = null;
            for (Map<String, PDField> form : forms) {
                String line2h = whole(cell(form, "Page1[0].f1_95[0]"));
                if ("77".equals(line2h)) {
                    full = form;
                } else if ("7".equals(line2h)) {
                    rest = form;
                }
            }
            assertNotNull(full, "11-row form");
            assertNotNull(rest, "continuation form");
            assertBoxGPage(full, 11, "DA-01", "DA-11");
            assertBoxGPage(rest, 1, "DA-12", "DA-12");

            Map<String, PDField> sd = scheduleD(acroGroups(doc));
            assertSdColumns(sd, "Row1b[0]", "120", "48", "12", "84", "Box A or Box G");
            assertEquals("", cell(sd, "Row2[0].f1_11[0]"), "line 2 (d) blank");
            assertEquals("0", whole(cell(sd, "Row2[0].f1_14[0]")), "line 2 (h)");
            assertEquals("0", whole(cell(sd, "Row3[0].f1_18[0]")), "line 3 (h)");
            assertEquals("0", whole(cell(sd, "Row8b[0].f1_30[0]")), "line 8b (h)");
            assertEquals("0", whole(cell(sd, "Row9[0].f1_34[0]")), "line 9 (h)");
            assertEquals("0", whole(cell(sd, "Row10[0].f1_38[0]")), "line 10 (h)");
            assertEquals("84", whole(cell(sd, "Page1[0].f1_22[0]")), "line 7");
            assertEquals("0", whole(cell(sd, "Page1[0].f1_43[0]")), "line 15");
            assertEquals("84", whole(cell(sd, "Page2[0].f2_1[0]")), "line 16");
            assertEquals("", cell(sd, "Page2[0].f2_2[0]"), "line 18 blank");
            assertEquals("", cell(sd, "Page2[0].f2_3[0]"), "line 19 blank");
            assertEquals("", cell(sd, "Page2[0].f2_4[0]"), "line 21 blank");
            assertEquals(List.of("17 No", "22 No"), scheduleDBoxes(doc));
            assertQofNo(doc);
            assertEquals(1, count(fields(doc), "Page1[0].f1_70[0]", "84"), "1040 line 7a");
            assertDigitalAssetQuestion(doc, true);
            assertTrue(doc.getNumberOfPages() >= 8, "1040 + Schedule D + two Form 8949 copies");
            assertFalse(
                    new PDFTextStripper().getText(doc).contains("The draft you are looking for begins on the next page"),
                    "draft cover dropped on the continuation too");
        }
    }

    /**
     * Schedule D lines 18, 19, and 20. The base return already has gains on lines 15 and 16 (line 17 Yes). Form
     * 1099-DIV box 2a is 8,000, of which box 2d is 800 (28% rate gain, line 18) and box 2b is 1,500 (unrecaptured
     * section 1250 gain, line 19). Box 2b and box 2d are already inside box 2a, so line 13 is 8,000, line 15 is
     * 13,000, and line 16 is 17,000. Line 20 No is checked and lines 21 and 22 are not filled. 2025 Instructions for
     * Schedule D, 28% Rate Gain Worksheet line 4 and line 7; 2026 draft Unrecaptured Section 1250 Gain Worksheet
     * line 18. 26 U.S.C. 1(h)(1)(E), 1(h)(1)(F), 1(h)(4), 1(h)(5), 1(h)(6).
     */
    @Test
    void scheduleDLines18And19PrintAndLine20NoUsesTheTaxWorksheet() throws Exception {
        byte[] bytes = render(ScheduleDForm8949PdfSmokeTest::addRateGainDividends, "schedule-d-8949-lines-18-19.pdf");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            Map<String, PDField> sd = scheduleD(acroGroups(doc));
            assertEquals("8000", whole(cell(sd, "Page1[0].f1_41[0]")), "line 13 box 2a");
            assertSdColumns(sd, "Row1b[0]", "10000", "6000", "", "4000", "Box A or Box G");
            assertSdColumns(sd, "Row8b[0]", "15000", "10000", "", "5000", "Box D or Box J");
            assertEquals("4000", whole(cell(sd, "Page1[0].f1_22[0]")), "line 7");
            assertEquals("13000", whole(cell(sd, "Page1[0].f1_43[0]")), "line 15");
            assertEquals("17000", whole(cell(sd, "Page2[0].f2_1[0]")), "line 16");
            PDField line18 = field(sd, "Page2[0].f2_2[0]");
            PDField line19 = field(sd, "Page2[0].f2_3[0]");
            assertTrue(tooltip(line18).contains("28% Rate Gain"), tooltip(line18));
            assertTrue(tooltip(line19).contains("Unrecaptured Section 1250"), tooltip(line19));
            assertEquals("800", whole(line18.getValueAsString()), "line 18 is box 2d");
            assertEquals("1500", whole(line19.getValueAsString()), "line 19 is box 2b");
            PDField line20No = field(sd, "Page2[0].c2_2[1]");
            PDField line20Yes = field(sd, "Page2[0].c2_2[0]");
            assertTrue(line20No instanceof PDCheckBox && ((PDCheckBox) line20No).isChecked(), "line 20 No");
            assertTrue(tooltip(line20No).contains("Schedule D Tax Worksheet"), tooltip(line20No));
            assertFalse(((PDCheckBox) line20Yes).isChecked(), "line 20 Yes clear");
            assertEquals(List.of("17 Yes", "20 No"), scheduleDBoxes(doc));
            assertEquals("", cell(sd, "Page2[0].f2_4[0]"), "line 21 not completed");
            assertEquals(1, count(fields(doc), "Page1[0].f1_70[0]", "17000"), "1040 line 7a");
            assertDigitalAssetQuestion(doc, false);
            assertQofNo(doc);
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
            assertQofNo(doc);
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
            assertQofNo(doc);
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
            assertQofNo(doc);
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
            assertQofNo(doc);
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
            assertQofNo(doc);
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
            assertQofNo(doc);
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
     * A full-year PA-40 that has not answered the Schedule J questions leaves
     * /flowKnockoutPaK11041CapitalGain incomplete, so the print is refused. An in-scope return reports the boxes
     * on Schedule J. PaScheduleJTy2026PdfSmokeTest covers that path. A Florida filer prints (the both-boxes test).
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
            assertQofNo(doc);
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

    private static final String PDF_ROOT = "src/main/resources/pdf/2026/";
    private static final String SD_PDF = PDF_ROOT + "IRS1040SD/en/f1040sd--dft.pdf";
    private static final String SD_CONFIG = PDF_ROOT + "IRS1040SD/en/configuration.yml";
    private static final String F8949_PDF = PDF_ROOT + "IRS8949/en/f8949--dft.pdf";
    private static final String F8949_CONFIG = PDF_ROOT + "IRS8949/en/configuration.yml";
    private static final String F1040_PDF = PDF_ROOT + "IRS1040/en/f1040--dft.pdf";
    private static final String F1040_CONFIG = PDF_ROOT + "IRS1040/en/configuration.yml";
    private static final String PART_I_BOXES = "ABCGHI";
    private static final String PART_II_BOXES = "DEFJKL";
    private static final String PRIMARY = "959c03d1-af4a-447f-96aa-d19397048a44";
    private static final String DIVIDEND = "d1111111-1111-4111-8111-111111111111";

    private record Row(
            String id,
            String box,
            String holding,
            String description,
            String acquired,
            String sold,
            String proceeds,
            String basis,
            String adjustment) {}

    private static String id(int n) {
        return String.format("c1111111-1111-4111-8111-%012d", n);
    }

    private static List<Row> digitalAssetRows() {
        return List.of(
                new Row(id(1), "G", "shortTerm", "0.5 BTC", "2026-02-02", "2026-05-05", "1000", "100", ""),
                new Row(id(2), "H", "shortTerm", "1.0 ETH", "2026-02-03", "2026-05-06", "2000", "200", ""),
                new Row(id(3), "I", "shortTerm", "10 SOL", "2026-02-04", "2026-05-07", "3000", "300", "50"),
                new Row(id(4), "J", "longTerm", "2.0 BTC", "2024-03-03", "2026-06-06", "4000", "400", ""),
                new Row(id(5), "K", "longTerm", "3.0 ETH", "2024-03-04", "2026-06-07", "5000", "500", ""),
                new Row(id(6), "L", "longTerm", "20 SOL", "2024-03-05", "2026-06-08", "6000", "600", ""));
    }

    private static void replace8949(ObjectNode facts, List<Row> rows) {
        var items = ((ObjectNode) facts.get("/form8949Transactions").get("item")).putArray("items");
        for (Row row : rows) {
            items.add(row.id());
            String p = "/form8949Transactions/#" + row.id() + "/";
            string(facts, p + "description", row.description());
            day(facts, p + "dateAcquired", row.acquired());
            day(facts, p + "dateSold", row.sold());
            dollar(facts, p + "proceeds", row.proceeds());
            dollar(facts, p + "costBasis", row.basis());
            if (!row.adjustment().isEmpty()) {
                dollar(facts, p + "writableAdjustment", row.adjustment());
                string(facts, p + "adjustmentCode", "B");
            }
            enumFact(facts, p + "box", row.box(), "/form8949BoxOptions");
            enumFact(facts, p + "holdingPeriod", row.holding(), "/form8949HoldingPeriodOptions");
            bool(facts, p + "hasSeenLastAvailableScreen", true);
        }
        bool(facts, "/receivedDigitalAssets", false);
        bool(facts, "/disposedDigitalAssets", true);
    }

    private static void addRateGainDividends(ObjectNode facts) {
        setCollection(facts, "/dividendReports", DIVIDEND);
        String p = "/dividendReports/#" + DIVIDEND + "/";
        collectionItem(facts, p + "filer", PRIMARY);
        string(facts, p + "payer", "Harbor Index Fund");
        dollar(facts, p + "ordinaryDividends", "0.00");
        dollar(facts, p + "writableCapitalGainDistributions", "8000");
        dollar(facts, p + "writableUnrecapturedSection1250Gain", "1500");
        dollar(facts, p + "writableCollectibles28RateGain", "800");
        bool(facts, p + "hasUnsupportedBoxes", false);
        bool(facts, p + "receivedAsNominee", false);
        bool(facts, p + "fatcaFilingRequirement", false);
        bool(facts, p + "hasSeenLastAvailableScreen", true);
        bool(facts, "/dividendReportsIsDone", true);
        bool(facts, "/soldCollectibles", false);
        bool(facts, "/hasUnrecapturedSection1250Gain", false);
    }

    private static void setCollection(ObjectNode facts, String path, String... ids) {
        ObjectNode col = facts.putObject(path);
        col.put("$type", "gov.irs.factgraph.persisters.CollectionWrapper");
        var items = col.putObject("item").putArray("items");
        for (String itemId : ids) {
            items.add(itemId);
        }
    }

    private static void collectionItem(ObjectNode facts, String path, String itemId) {
        facts.putObject(path)
                .put("$type", "gov.irs.factgraph.persisters.CollectionItemWrapper")
                .putObject("item")
                .put("id", itemId);
    }

    private static void day(ObjectNode facts, String path, String iso) {
        facts.putObject(path)
                .put("$type", "gov.irs.factgraph.persisters.DayWrapper")
                .putObject("item")
                .put("date", iso);
    }

    /**
     * One merged copy is one AcroForm root. The first template keeps {@code topmostSubform[0]}; later copies are
     * renamed {@code dummyFieldNameN} and the page fields hang directly off that root.
     */
    private static Map<String, Map<String, PDField>> acroGroups(PDDocument doc) {
        Map<String, Map<String, PDField>> groups = new LinkedHashMap<>();
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            String name = f.getFullyQualifiedName();
            int page = name.indexOf(".Page");
            if (page < 0) {
                continue;
            }
            String rest = name.substring(page + 1);
            groups.computeIfAbsent(name.substring(0, page), k -> new LinkedHashMap<>()).put(rest, f);
        }
        return groups;
    }

    private static List<Map<String, PDField>> form8949s(Map<String, Map<String, PDField>> groups) {
        List<Map<String, PDField>> out = new ArrayList<>();
        for (Map<String, PDField> group : groups.values()) {
            PDField boxA = fieldOrNull(group, "Page1[0].c1_1[0]");
            if (boxA != null && tooltip(boxA).contains("(A)")) {
                out.add(group);
            }
        }
        return out;
    }

    private static Map<String, PDField> scheduleD(Map<String, Map<String, PDField>> groups) {
        for (Map<String, PDField> group : groups.values()) {
            PDField line18 = fieldOrNull(group, "Page2[0].f2_2[0]");
            if (line18 != null && tooltip(line18).contains("28% Rate Gain")) {
                return group;
            }
        }
        throw new AssertionError("Schedule D missing");
    }

    private static void assertOnlyBox(Map<String, PDField> form, String box) {
        int partI = PART_I_BOXES.indexOf(box);
        int partII = PART_II_BOXES.indexOf(box);
        assertTrue(partI >= 0 || partII >= 0, box);
        for (int i = 0; i < 6; i++) {
            assertEquals(i == partI, checked(form, "Page1[0].c1_1[" + i + "]"), "Part I " + PART_I_BOXES.charAt(i));
            assertEquals(
                    i == partII, checked(form, "Page2[0].c2_1[" + i + "]"), "Part II " + PART_II_BOXES.charAt(i));
        }
        String suffix = partI >= 0 ? "Page1[0].c1_1[" + partI + "]" : "Page2[0].c2_1[" + partII + "]";
        assertTrue(tooltip(field(form, suffix)).contains("(" + box + ")"), tooltip(field(form, suffix)));
    }

    private static void assert8949Row(
            Map<String, PDField> form,
            boolean shortTerm,
            String box,
            String acquired,
            String sold,
            String proceeds,
            String basis,
            String adjustment,
            String gain) {
        assertNotNull(form, box);
        assertOnlyBox(form, box);
        String part = shortTerm ? "1" : "2";
        String table = shortTerm ? "Table_Line1_Part1[0]" : "Table_Line1_Part2[0]";
        String otherTable = shortTerm ? "Table_Line1_Part2[0]" : "Table_Line1_Part1[0]";
        String otherPart = shortTerm ? "2" : "1";
        assertEquals(acquired, cell(form, table + ".Row1[0].f" + part + "_04[0]"), box + " acquired");
        assertEquals(sold, cell(form, table + ".Row1[0].f" + part + "_05[0]"), box + " sold");
        assertEquals(proceeds, whole(cell(form, table + ".Row1[0].f" + part + "_06[0]")), box + " (d)");
        assertEquals(basis, whole(cell(form, table + ".Row1[0].f" + part + "_07[0]")), box + " (e)");
        assertEquals(adjustment, whole(cell(form, table + ".Row1[0].f" + part + "_09[0]")), box + " (g)");
        assertEquals(gain, whole(cell(form, table + ".Row1[0].f" + part + "_10[0]")), box + " (h)");
        String code = cell(form, table + ".Row1[0].f" + part + "_08[0]");
        assertEquals(adjustment.isEmpty() ? "" : "B", code, box + " code");
        String page = shortTerm ? "Page1[0].f1_9" : "Page2[0].f2_9";
        assertEquals(proceeds, whole(cell(form, page + "1[0]")), box + " line 2 (d)");
        assertEquals(basis, whole(cell(form, page + "2[0]")), box + " line 2 (e)");
        assertEquals("", cell(form, page + "3[0]"), box + " line 2 (f)");
        assertEquals(adjustment.isEmpty() ? "0" : adjustment, whole(cell(form, page + "4[0]")), box + " line 2 (g)");
        assertEquals(gain, whole(cell(form, page + "5[0]")), box + " line 2 (h)");
        String otherLine2 = shortTerm ? "Page2[0].f2_95[0]" : "Page1[0].f1_95[0]";
        assertEquals("", cell(form, otherLine2), box + " other part line 2");
        assertEquals(
                "", cell(form, otherTable + ".Row1[0].f" + otherPart + "_03[0]"), box + " other part stays blank");
        String row2 = Irs8949PdfForm.rowFieldName(
                "topmostSubform[0]." + (shortTerm ? "Page1[0]." : "Page2[0].") + table + ".Row1[0].f" + part
                        + "_03[0]",
                2);
        assertEquals("", cell(form, row2.substring(row2.indexOf("Row"))), box + " no second row");
        String name = shortTerm ? "Page1[0].f1_01[0]" : "Page2[0].f2_01[0]";
        assertTrue(cell(form, name).contains("Fakey"), cell(form, name));
    }

    private static void assertBoxGPage(Map<String, PDField> form, int rows, String first, String last) {
        assertOnlyBox(form, "G");
        assertEquals(first, cell(form, "Row1[0].f1_03[0]"));
        assertEquals("01/15/2026", cell(form, "Row1[0].f1_04[0]"));
        assertEquals("06/15/2026", cell(form, "Row1[0].f1_05[0]"));
        assertTrue(cell(form, "Page1[0].f1_01[0]").contains("Fakey"), cell(form, "Page1[0].f1_01[0]"));
        assertEquals("", cell(form, "Page2[0].f2_95[0]"), "Part II line 2 blank");
        assertEquals("", cell(form, "Page1[0].f1_93[0]"), "line 2 column (f) has no total");
        int filled = 0;
        for (int r = 1; r <= Irs8949PdfForm.ROWS_PER_PART; r++) {
            String desc = rowCell(form, r, "f1_03[0]");
            if (desc.isEmpty()) {
                assertEquals("", rowCell(form, r, "f1_10[0]"), "blank row " + r);
                continue;
            }
            filled++;
            assertEquals("10", whole(rowCell(form, r, "f1_06[0]")), desc + " (d)");
            assertEquals("4", whole(rowCell(form, r, "f1_07[0]")), desc + " (e)");
            assertEquals("B", rowCell(form, r, "f1_08[0]"), desc + " code");
            assertEquals("1", whole(rowCell(form, r, "f1_09[0]")), desc + " (g)");
            assertEquals("7", whole(rowCell(form, r, "f1_10[0]")), desc + " (h)");
        }
        assertEquals(rows, filled);
        assertEquals(last, rowCell(form, rows, "f1_03[0]"));
        assertEquals(String.valueOf(rows * 10), whole(cell(form, "Page1[0].f1_91[0]")), "line 2 (d)");
        assertEquals(String.valueOf(rows * 4), whole(cell(form, "Page1[0].f1_92[0]")), "line 2 (e)");
        assertEquals(String.valueOf(rows), whole(cell(form, "Page1[0].f1_94[0]")), "line 2 (g)");
        assertEquals(String.valueOf(rows * 7), whole(cell(form, "Page1[0].f1_95[0]")), "line 2 (h)");
    }

    private static String rowCell(Map<String, PDField> form, int row, String col) {
        String name = Irs8949PdfForm.rowFieldName(
                "topmostSubform[0].Page1[0].Table_Line1_Part1[0].Row1[0]." + col, row);
        return cell(form, name.substring(name.indexOf("Row")));
    }

    private static void assertSdColumns(
            Map<String, PDField> sd, String row, String d, String e, String g, String gain, String tip) {
        PDField gainField = null;
        for (var entry : sd.entrySet()) {
            if (entry.getKey().contains(row)
                    && tooltip(entry.getValue()).contains(tip)
                    && tooltip(entry.getValue()).contains("Gain or (loss)")) {
                gainField = entry.getValue();
                break;
            }
        }
        assertNotNull(gainField, row + " " + tip);
        assertEquals(gain, whole(gainField.getValueAsString()), row + " (h)");
        String name = gainField.getFullyQualifiedName();
        int n = Integer.parseInt(name.replaceAll(".*f1_(\\d+)\\[0\\]$", "$1"));
        assertEquals(d, whole(sibling(sd, name, n - 3)), row + " (d)");
        assertEquals(e, whole(sibling(sd, name, n - 2)), row + " (e)");
        assertEquals(g, whole(sibling(sd, name, n - 1)), row + " (g)");
    }

    private static String sibling(Map<String, PDField> form, String gainName, int number) {
        String wanted = gainName.replaceAll("f1_\\d+\\[0\\]$", "f1_" + number + "[0]");
        String suffix = wanted.substring(wanted.indexOf("Row"));
        for (var entry : form.entrySet()) {
            if (entry.getKey().endsWith(suffix)) {
                String value = entry.getValue().getValueAsString();
                return value == null ? "" : value;
            }
        }
        throw new AssertionError("missing " + suffix);
    }

    private static void assertDigitalAssetQuestion(PDDocument doc, boolean yes) {
        PDField yesField = null;
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            if (f.getFullyQualifiedName().endsWith("Page1[0].c1_10[0]") && tooltip(f).contains("digital asset")) {
                yesField = f;
                break;
            }
        }
        assertNotNull(yesField, "digital asset Yes");
        assertEquals(yes, yesField instanceof PDCheckBox cb && cb.isChecked(), "digital asset Yes");
        String noName = yesField.getFullyQualifiedName().replace("c1_10[0]", "c1_10[1]");
        PDField noField = doc.getDocumentCatalog().getAcroForm().getField(noName);
        assertNotNull(noField, noName);
        assertEquals(!yes, noField instanceof PDCheckBox cb && cb.isChecked(), "digital asset No");
    }

    /**
     * 2026 draft Schedule D form page 1. Yes is {@code c1_1[0]} with on-value {@code 1}. No is {@code c1_1[1]} with
     * on-value {@code 2}. A printable return checks No and leaves Yes off.
     */
    private static void assertQofNo(PDDocument doc) throws java.io.IOException {
        PDField yes = null;
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            if (tooltip(f).toLowerCase().contains("qualified opportunity fund")) {
                yes = f;
                break;
            }
        }
        assertNotNull(yes, "QOF question");
        assertTrue(yes instanceof PDCheckBox, "QOF Yes is a checkbox");
        PDCheckBox yesBox = (PDCheckBox) yes;
        assertEquals("1", yesBox.getOnValue(), "QOF Yes on-value");
        assertFalse(yesBox.isChecked(), "QOF Yes");
        assertEquals("Off", yesBox.getValueAsString(), "QOF Yes export");
        PDField no = doc.getDocumentCatalog()
                .getAcroForm()
                .getField(yes.getFullyQualifiedName().replace("c1_1[0]", "c1_1[1]"));
        assertNotNull(no, "QOF No");
        assertTrue(no instanceof PDCheckBox, "QOF No is a checkbox");
        PDCheckBox noBox = (PDCheckBox) no;
        assertEquals("2", noBox.getOnValue(), "QOF No on-value");
        assertTrue(noBox.isChecked(), "QOF No");
        assertEquals("2", noBox.getValueAsString(), "QOF No export");
    }

    private static boolean checked(Map<String, PDField> form, String suffix) {
        PDField f = field(form, suffix);
        return f instanceof PDCheckBox cb && cb.isChecked();
    }

    private static String cell(Map<String, PDField> form, String suffix) {
        String value = field(form, suffix).getValueAsString();
        return value == null ? "" : value;
    }

    private static PDField field(Map<String, PDField> form, String suffix) {
        PDField found = fieldOrNull(form, suffix);
        assertNotNull(found, "missing " + suffix);
        return found;
    }

    private static PDField fieldOrNull(Map<String, PDField> form, String suffix) {
        PDField found = null;
        for (var entry : form.entrySet()) {
            if (entry.getKey().endsWith(suffix)) {
                if (found != null) {
                    throw new AssertionError("two fields end with " + suffix);
                }
                found = entry.getValue();
            }
        }
        return found;
    }

    private static String whole(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        return raw.replaceAll("\\.00$", "").replaceAll("[^0-9]", "");
    }

    private static String firstNonBlank(String a, String b) {
        return a == null || a.isBlank() ? b : a;
    }

    private static String tooltip(PDField f) {
        String tip = f.getAlternateFieldName();
        return tip == null ? "" : tip.replaceAll("\\s+", " ");
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> loadFormMap(String configPath) throws Exception {
        Map<String, String> fields = new LinkedHashMap<>();
        try (InputStream in = new FileInputStream(configPath)) {
            Map<String, Object> yaml = new Yaml().load(in);
            flattenForm("", (Map<?, ?>) yaml.get("form"), fields);
        }
        return fields;
    }

    private static void flattenForm(String prefix, Map<?, ?> node, Map<String, String> out) {
        node.forEach((k, v) -> {
            String name = prefix.isEmpty() ? k.toString() : prefix + "." + k;
            if (v instanceof Map<?, ?> child) {
                flattenForm(name, child, out);
            } else {
                out.put(name, String.valueOf(v));
            }
        });
    }

    private static void assertMapped(PDDocument doc, Map<String, String> map, String fieldName, String fact, String tip) {
        String full = "topmostSubform[0]." + fieldName;
        assertTrue(map.containsKey(full) && map.get(full).contains(fact), full + " maps " + map.get(full));
        PDField pdfField = doc.getDocumentCatalog().getAcroForm().getField(full);
        assertNotNull(pdfField, full);
        assertTrue(tooltip(pdfField).contains(tip), full + " tooltip " + tooltip(pdfField));
    }
}
