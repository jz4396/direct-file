package gov.irs.directfile.api.pdf;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;

import gov.irs.directfile.api.config.PdfServiceProperties;
import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.api.io.IOLocationService;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.loaders.service.SubmissionBlockingFactsTest;
import gov.irs.directfile.api.taxreturn.models.TaxReturn;
import gov.irs.directfile.models.FactTypeWithItem;

import static gov.irs.directfile.api.pdf.PaPit40ScheduleSpTy2026PdfSmokeTest.tin;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static org.junit.jupiter.api.Assertions.*;

/**
 * The printed package is the return, so a knockout that stops filing also stops the PDF. A return that claims the
 * earned income credit with a qualifying child needs Schedule EIC with each child's name, age and TIN (26 U.S.C.
 * 32(c)(3)(D)(i)). That return prints ({@link ScheduleEicTy2026PdfSmokeTest}, #17) unless a child is another person's
 * qualifying child. The 26 U.S.C. 152(c)(4) tie-breaker is not computed (2025 Instructions for Form 1040, p. 44,
 * "Qualifying child of more than one person"; 2026 Schedule EIC draft, page 2). Schedule 3-A is pinned (#239) and
 * prints with an ACTC (Form 1040 line 28, 26 U.S.C. 24(d)). A TY2026 Spanish print is refused when the resolved
 * template is outside {@code pdf/2026/} and that form has a 2026 English template (26 U.S.C. 6011(a)); language is
 * not a fact.
 */
class PdfKnockoutRefusalTest {
    static final ObjectMapper MAPPER = new ObjectMapper();
    static final String SCHEDULE_EIC_KNOCKOUT = "/flowKnockoutScheduleEicWithoutTy2026Template";
    /** Head of household, two qualifying children, $50,000 of W-2 wages, child care expenses. */
    static final String FAMILY = "hoh-cdcc.json";
    /** Group 00 is never assigned by the SSA, so these are valid-format test SSNs that no person has. */
    static final String FILER_SSN = tin("444", "00", "4444");

    static FactGraphService factGraphService;
    static PdfService pdfService;

    @BeforeAll
    static void init() throws Exception {
        factGraphService = CreditFormsTy2026PdfSmokeTest.factGraphService();
        StandardEnvironment env = new StandardEnvironment();
        for (PropertySource<?> ps :
                new YamlPropertySourceLoader().load("app", new ClassPathResource("application.yaml"))) {
            env.getPropertySources().addLast(ps);
        }
        PdfServiceProperties props = Binder.get(env)
                .bind("direct-file.pdfs", PdfServiceProperties.class)
                .get();
        pdfService = new PdfService(props, new IOLocationService(null), factGraphService);
    }

    /** The family scenario with group-00 test SSNs for the filer, the W-2 and each child, so the EIC applies. */
    static Map<String, FactTypeWithItem> familyWithSsns() throws Exception {
        Map<String, FactTypeWithItem> facts = CreditFormsTy2026PdfSmokeTest.scenarioFacts(FAMILY);
        Map<String, String> m = new HashMap<>();
        int child = 0;
        for (String k : new ArrayList<>(facts.keySet())) {
            if (k.startsWith("/filers/#") && k.endsWith("/tin")) {
                m.put(k, FILER_SSN);
            }
            if (k.startsWith("/formW2s/#") && k.endsWith("/filer")) {
                m.put(k.substring(0, k.length() - "/filer".length()) + "/tin", FILER_SSN);
            }
            if (k.startsWith("/familyAndHousehold/#") && k.endsWith("/tin")) {
                child++;
                m.put(k, tin("444", "00", String.valueOf(child).repeat(4)));
            }
        }
        assertEquals(2, child, FAMILY + " has two dependents");
        for (var e : m.entrySet()) {
            facts.put(e.getKey(), MAPPER.readValue(e.getValue(), FactTypeWithItem.class));
        }
        // hoh-cdcc.json lives in New York. These checks are the federal return, filed from Connecticut so the
        // unanswered Form 540 stops do not refuse it. Connecticut has an income tax and no computed return.
        return Ty2026PdfPackageTest.filedFromConnecticut(facts);
    }

    static TaxReturn taxReturn(Map<String, FactTypeWithItem> facts) {
        TaxReturn taxReturn = new TaxReturn();
        taxReturn.setTaxYear(2026);
        taxReturn.setFactsWithoutDirtyingEntity(facts);
        return taxReturn;
    }

    static void assertKnockout(Map<String, FactTypeWithItem> facts, boolean expected) throws Exception {
        var r = factGraphService.getGraph(facts).get(SCHEDULE_EIC_KNOCKOUT);
        assertTrue(r.complete(), SCHEDULE_EIC_KNOCKOUT + " is complete");
        assertEquals(expected, r.get(), SCHEDULE_EIC_KNOCKOUT);
    }

    static void assertBuilds(Map<String, FactTypeWithItem> facts) throws Exception {
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            assertTrue(doc.getNumberOfPages() > 0, "en package has pages");
        }
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    static final String UNO = "/familyAndHousehold/#60c874b4-bb7b-4c82-8550-5555b2b585f8/";

    /**
     * #17: head of household, two qualifying children who are not another person's qualifying child, nonzero EIC.
     * Schedule EIC prints with each child's name. 26 U.S.C. 32(c)(3)(D)(i). 2026 Schedule EIC draft, page 1:
     * "Complete and attach to Form 1040 or 1040-SR only if you have a qualifying child."
     */
    @Test
    void eicWithQualifyingChildPrintsScheduleEic() throws Exception {
        Map<String, FactTypeWithItem> facts = familyWithSsns();
        var graph = factGraphService.getGraph(facts);
        var eic = graph.get("/earnedIncomeCredit");
        assertTrue(eic.complete() && ((Number) eic.get()).doubleValue() > 0, "EIC is claimed: " + eic);
        assertTrue(Boolean.TRUE.equals(graph.get("/pdfIncludeScheduleEic").get()), "Schedule EIC prints");
        assertEquals(Boolean.FALSE, graph.get(UNO + "isQualifyingChildOfAnother").get());
        assertKnockout(facts, false);
        assertEquals(Boolean.FALSE, graph.get("/flowIsKnockedOut").get(), "/flowIsKnockedOut");
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));

        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            assertTrue(doc.getNumberOfPages() > 0, "en package has pages");
            String text = new PDFTextStripper().getText(doc);
            assertTrue(text.contains("SCHEDULE EIC"), "Schedule EIC is in the package");
            assertTrue(text.contains("Qualifying Child Information"), "Schedule EIC form page");
            // The merger renames colliding fields, and widget values are not in the content stream.
            // The child's name is the field on the Schedule EIC page (26 U.S.C. 32(c)(3)(D)(i)).
            PDFTextStripper onePage = new PDFTextStripper();
            int eicPage = -1;
            for (int i = 0; i < doc.getNumberOfPages(); i++) {
                onePage.setStartPage(i + 1);
                onePage.setEndPage(i + 1);
                if (onePage.getText(doc).contains("Qualifying Child Information")) {
                    assertEquals(-1, eicPage, "one Schedule EIC page");
                    eicPage = i;
                }
            }
            assertTrue(eicPage >= 0, "Schedule EIC page");
            Map<String, String> fields = Ty2026PdfPackageTest.widgetValues(doc, Set.of(eicPage));
            String child1 = "";
            for (var e : fields.entrySet()) {
                if (e.getKey().endsWith("f1_03[0]")) {
                    child1 = e.getValue();
                }
            }
            assertEquals("Uno E testerface", child1, fields.toString());
        }
        // Spanish is refused on the template (26 U.S.C. 6011(a)).
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    /**
     * #17: the same return stops when a qualifying child is another person's qualifying child. 26 U.S.C. 152(c)(4).
     * 2025 Instructions for Form 1040, p. 44, "Qualifying child of more than one person." 2026 Schedule EIC draft,
     * page 2: special rules apply, and this tool does not apply them.
     */
    @Test
    void qualifyingChildOfAnotherPersonIsRefused() throws Exception {
        Map<String, FactTypeWithItem> facts = familyWithSsns();
        facts.put(UNO + "writableCouldBeQualifyingChildOfAnother", ScheduleEicTy2026PdfSmokeTest.bool(true));
        var graph = factGraphService.getGraph(facts);
        assertEquals(Boolean.TRUE, graph.get(UNO + "isQualifyingChildOfAnother").get(), "shared qualifying child");
        assertEquals(Boolean.TRUE, graph.get(UNO + "eitcQualifyingChild").get(), "still an EIC qualifying child");
        assertTrue(Boolean.TRUE.equals(graph.get("/pdfIncludeScheduleEic").get()), "Schedule EIC would print");
        assertKnockout(facts, true);
        assertEquals(Boolean.TRUE, graph.get("/flowIsKnockedOut").get(), "/flowIsKnockedOut");

        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn(facts), false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(List.of(SCHEDULE_EIC_KNOCKOUT), e.getBody().getProperties().get("blockingFacts"));
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    /**
     * #89: the English print refuses with exactly {@code knockout}; with that one entry left out of the refusal check
     * the same English return prints, so taking it out of FACT_PATHS would print without the form. Spanish is refused
     * because the TY2026 template for that language is outside {@code pdf/2026/} (26 U.S.C. 6011(a)).
     */
    static void assertRefusedOnlyBy(Map<String, FactTypeWithItem> facts, String knockout) throws Exception {
        assertRefusedOnlyBy(facts, List.of(knockout));
    }

    /** {@link #assertRefusedOnlyBy(Map, String)} for a return refused by exactly {@code knockouts}. */
    static void assertRefusedOnlyBy(Map<String, FactTypeWithItem> facts, List<String> knockouts) throws Exception {
        assertTrue(
                Boolean.TRUE.equals(factGraphService
                        .getGraph(facts)
                        .get("/flowIsKnockedOut")
                        .get()),
                "/flowIsKnockedOut");
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !knockouts.contains(p))
                .toList();
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn(facts), false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(knockouts, e.getBody().getProperties().get("blockingFacts"));
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            assertTrue(doc.getNumberOfPages() > 0, "en would print without " + knockouts);
        }
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    /**
     * Instructions for Schedule C (2025), PDF p. 2: "Use Schedule C (Form 1040) to report income or (loss) from a
     * business you operated or a profession you practiced as a sole proprietor." Schedule C prints (#239). #17: the
     * same return prints Form 8995 (2026 draft). #87: that fact still blocks sign and submit because there is no MeF
     * mapping (Instructions for Form 1040 (2025) draft, PDF p. 35, "Attach whichever form you use (Form 8995 or
     * 8995-A) to your return."). Spanish is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C.
     * 6011(a)).
     */
    @Test
    void scheduleCBusinessPrintsForm8995AndStillBlocksSubmission() throws Exception {
        Map<String, FactTypeWithItem> facts = PrintRefusingKnockoutsTest.scheduleCOnly();
        var graph = factGraphService.getGraph(facts);
        assertEquals(Boolean.TRUE, graph.get("/form8995Required").get());
        assertEquals(Boolean.TRUE, graph.get(PrintRefusingKnockoutsTest.FORM_8995_KNOCKOUT).get());
        assertEquals(Boolean.TRUE, graph.get("/flowIsKnockedOut").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            String text = new org.apache.pdfbox.text.PDFTextStripper().getText(doc);
            assertTrue(text.contains("Form 8995"), "en prints Form 8995");
            assertFalse(
                    text.contains("The draft you are looking for begins on the next page"), "cover sheet dropped");
        }
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    /**
     * 2026 draft Form 1040, lines 32a-32c: "If you entered an amount on line 27a, 28, 29, or 30, attach Sch. 3-A".
     * An ACTC (line 28, 26 U.S.C. 24(d)) with no EIC prints Schedule 3-A in English (#239). Spanish is refused because
     * the TY2026 template is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void additionalChildTaxCreditWithoutEicPrints() throws Exception {
        Map<String, FactTypeWithItem> facts = PrintRefusingKnockoutsTest.schedule3AOnly();
        var graph = factGraphService.getGraph(facts);
        assertEquals(Boolean.TRUE, graph.get("/pdfIncludeSchedule3A").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));
        assertBuilds(facts);
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            String text = new org.apache.pdfbox.text.PDFTextStripper().getText(doc);
            assertTrue(text.contains("Schedule 3-A (Form 1040) 2026"), "en prints Schedule 3-A");
        }
    }

    @Test
    void familyWithoutEicStillBuilds() throws Exception {
        // The scenario's own 9xx TINs: an ITIN filer gets no EIC (26 U.S.C. 32(c)(1)(E), (m)).
        Map<String, FactTypeWithItem> facts = Ty2026PdfPackageTest.filedFromConnecticut(
                CreditFormsTy2026PdfSmokeTest.scenarioFacts(FAMILY));
        assertKnockout(facts, false);
        assertBuilds(facts);
    }

    /**
     * Form 2210 (2026) draft, p. 1: "If box B, C, or D applies, you must figure your penalty and file Form 2210." A
     * Part II box answered yes refuses the English package through the real print path; with every answer no the
     * English package builds. Spanish is refused either way (26 U.S.C. 6011(a)).
     */
    @Test
    void form2210PartIIYesIsRefusedByThePrintPath() throws Exception {
        // The scenario lives in New York and has interest and unemployment, which IT-201 does not compute.
        // This print check is that return filed from Connecticut.
        Map<String, FactTypeWithItem> facts = Ty2026PdfPackageTest.filedFromConnecticut(
                CreditFormsTy2026PdfSmokeTest.scenarioFacts(PrintRefusingKnockoutsTest.FORM_2210_SCENARIO));
        assertBuilds(facts);
        facts.put(
                "/form2210WaiverRequested",
                MAPPER.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}",
                        FactTypeWithItem.class));
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn(facts), false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(
                List.of(PrintRefusingKnockoutsTest.FORM_2210_KNOCKOUT),
                e.getBody().getProperties().get("blockingFacts"));
    }

    /**
     * #85. Schedule E Part IV (REMIC residual interest) is not computed. 2026 draft Instructions for Schedule E, PDF
     * p. 14: "If you are the holder of a residual interest in a REMIC, use Part IV to report your total share of the
     * REMIC's taxable income or loss." 26 U.S.C. 860C. A yes makes /flowKnockoutScheduleEPartIV true, which makes
     * /flowKnockoutScheduleEPartII true. Line 39 stays incomplete so the REMIC amount is not entered as zero. With
     * that path left out of the check, the English return prints, so the path is what stops the English package.
     * Spanish is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void scheduleK1WithoutPartIIncomeIsRefused() throws Exception {
        Map<String, FactTypeWithItem> facts = new HashMap<>(SubmissionBlockingFactsTest.golden());
        FactTypeWithItem yes = MAPPER.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}", FactTypeWithItem.class);
        FactTypeWithItem no = MAPPER.readValue(
                "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":false}", FactTypeWithItem.class);
        facts.put("/scheduleEHasPartIIIncome", yes);
        facts.put("/scheduleEHasPartIIIIncome", no);
        facts.put("/scheduleEHasPartIVIncome", yes);
        var graph = factGraphService.getGraph(facts);
        assertEquals(
                0,
                new java.math.BigDecimal(graph.get("/scheduleENetIncome").get().toString()).signum());
        assertEquals(
                0,
                new java.math.BigDecimal(
                                graph.get("/scheduleEPartIIILine37").get().toString())
                        .signum());
        assertFalse(graph.get("/scheduleEPartIVLine39").complete(), "line 39 is not a silent zero");
        assertEquals(
                0,
                new java.math.BigDecimal(
                                graph.get("/primaryFilerSeNetProfit").get().toString())
                        .signum());
        assertRefusedOnlyBy(facts, PrintRefusingKnockoutsTest.SCHEDULE_E_PART_II_KNOCKOUT);
    }

    /**
     * #238: leaving /scheduleEHasPartIIIncome unanswered is not a complete false, so the English print refuses with
     * only /flowKnockoutScheduleEPartII. An answered no still builds in English (the golden end-to-end scenario
     * below). Spanish is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void unansweredScheduleK1QuestionIsRefused() throws Exception {
        Map<String, FactTypeWithItem> facts = new HashMap<>(SubmissionBlockingFactsTest.golden());
        facts.remove("/scheduleEHasPartIIIncome");
        var graph = factGraphService.getGraph(facts);
        assertFalse(graph.get(PrintRefusingKnockoutsTest.SCHEDULE_E_PART_II_KNOCKOUT)
                .complete());
        assertEquals(
                0,
                new java.math.BigDecimal(graph.get("/scheduleENetIncome").get().toString()).signum());
        assertEquals(
                0,
                new java.math.BigDecimal(
                                graph.get("/primaryFilerSeNetProfit").get().toString())
                        .signum());
        List<String> only = List.of(PrintRefusingKnockoutsTest.SCHEDULE_E_PART_II_KNOCKOUT);
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !only.contains(p))
                .toList();
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn(facts), false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(only, e.getBody().getProperties().get("blockingFacts"));
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            assertTrue(doc.getNumberOfPages() > 0, "en would print without " + only);
        }
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    @Test
    void goldenReturnStillBuilds() throws Exception {
        Map<String, FactTypeWithItem> facts = SubmissionBlockingFactsTest.golden();
        assertKnockout(facts, false);
        assertBuilds(facts);
    }

    /**
     * PA-40 line 1b needs PA Schedule UE (PA-40 IN (2025) p. 27, 72 P.S. §7303(a)(1)). A yes refuses the English
     * package through /flowKnockoutPaUnreimbursedEmployeeExpenses only. Spanish is refused because the TY2026 template
     * is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void paScheduleUeYesIsRefusedByThePrintPath() throws Exception {
        Map<String, String> extra = new HashMap<>(PaPit40ScheduleSpTy2026PdfSmokeTest.goldenScenario());
        extra.put("/paHasUnreimbursedEmployeeExpenses", ScheduleATy2026PdfSmokeTest.bool(true));
        assertRefusedOnlyBy(PrintRefusingKnockoutsTest.smoke(extra), PrintRefusingKnockoutsTest.PA_UE_KNOCKOUT);
    }

    /**
     * The fixture's Form 8949 sales are a PA Schedule D filing (PA-40 IN (2025) p. 17; PA Schedule D (2025), WHO MUST
     * COMPLETE, including a loss). The English package refuses with only /flowKnockoutPaScheduleD.
     */
    @Test
    void paScheduleDSaleIsRefusedByThePrintPath() throws Exception {
        assertRefusedOnlyBy(
                PrintRefusingKnockoutsTest.smoke(PaPit40ScheduleSpTy2026PdfSmokeTest.paResident()),
                PrintRefusingKnockoutsTest.PA_SCHEDULE_D_KNOCKOUT);
    }

    /**
     * PA-40 line 22 is the Schedule G-L credit (PA-40 IN (2025) p. 23). Yes to /paHasUnsupportedItems refuses the
     * English package with only that stop, so line 22 is not printed blank.
     */
    @Test
    void paScheduleGlYesIsRefusedByThePrintPath() throws Exception {
        Map<String, String> extra = new HashMap<>(PaPit40ScheduleSpTy2026PdfSmokeTest.goldenScenario());
        extra.put("/paHasUnsupportedItems", ScheduleATy2026PdfSmokeTest.bool(true));
        assertRefusedOnlyBy(
                PrintRefusingKnockoutsTest.smoke(extra), PrintRefusingKnockoutsTest.PA_UNSUPPORTED_ITEMS_KNOCKOUT);
    }

    /**
     * An unanswered line 1b question is not a complete false. The English print refuses because
     * /flowKnockoutPaUnreimbursedEmployeeExpenses is incomplete. /flowIsKnockedOut stays incomplete with it. Spanish
     * is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void unansweredPaScheduleUeQuestionIsRefused() throws Exception {
        Map<String, FactTypeWithItem> facts =
                PrintRefusingKnockoutsTest.smoke(PaPit40ScheduleSpTy2026PdfSmokeTest.goldenScenario());
        facts.remove("/paHasUnreimbursedEmployeeExpenses");
        var graph = factGraphService.getGraph(facts);
        assertFalse(graph.get(PrintRefusingKnockoutsTest.PA_UE_KNOCKOUT).complete());
        assertFalse(graph.get("/flowIsKnockedOut").complete());
        List<String> only = List.of(PrintRefusingKnockoutsTest.PA_UE_KNOCKOUT);
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !only.contains(p))
                .toList();
        SubmissionBlockingFactsResponseStatusException e = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class,
                () -> pdfService.getTaxReturn("en", taxReturn(facts), false));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
        assertEquals(only, e.getBody().getProperties().get("blockingFacts"));
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            assertTrue(doc.getNumberOfPages() > 0, "en would print without " + only);
        }
        Ty2026SpanishTemplateRefusalTest.assertSpanishPrintRefused(pdfService, taxReturn(facts));
    }

    /**
     * #89. Form 6251 (2026) draft, PDF p. 2 (form p. 1), line 2i: "Exercise of incentive stock options (excess of AMT
     * income over regular tax income)"; line 3: "Other adjustments, including income-based related adjustments"; line
     * 4: "Combine lines 1b through 3." A yes leaves lines 2c-2t, 3 and 8 blank (26 U.S.C. 55(b)(2), 56, 57). The
     * English print refuses on /flowKnockoutAmtPreferenceItems. Without that entry the same return would print Form
     * 6251 with those lines blank, not $0. Spanish is refused because the TY2026 template is outside pdf/2026/
     * (26 U.S.C. 6011(a)).
     */
    @Test
    void amtPreferenceItemsYesRefusesAPartial6251() throws Exception {
        Map<String, FactTypeWithItem> facts =
                PrintRefusingKnockoutsTest.smoke(Form6251Ty2026PdfSmokeTest.amtScenario());
        facts.put(
                "/hasAmtPreferenceItems",
                MAPPER.readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.BooleanWrapper\",\"item\":true}",
                        FactTypeWithItem.class));
        assertRefusedOnlyBy(facts, PrintRefusingKnockoutsTest.AMT_PREFERENCE_KNOCKOUT);
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !p.equals(PrintRefusingKnockoutsTest.AMT_PREFERENCE_KNOCKOUT))
                .toList();
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            Map<String, String> f = Form6251Ty2026PdfSmokeTest.form6251Fields(doc);
            assertFalse(f.isEmpty(), "without the stop, Form 6251 would print");
            for (String suffix : List.of(
                    "Page1[0].f1_13[0]", // 2i
                    "Page1[0].f1_25[0]", // 3
                    "Page1[0].f1_30[0]", // 8
                    "Page2[0].f2_3[0]")) { // 14
                assertEquals("", Form6251Ty2026PdfSmokeTest.field(f, suffix), suffix + " blank, not $0");
            }
            assertTrue(Form6251Ty2026PdfSmokeTest.line(f, "f1_26[0]") > 0, "line 4 would still print");
        }
    }

    /**
     * #89. Form 6251 (2026) draft, PDF p. 2 (form p. 1), line 4: "(If married filing separately and line 4 is more
     * than $640,200, see instructions.)" 26 U.S.C. 55(d)(2) last sentence increases AMTI for a married individual
     * filing a separate return once the exemption is fully phased out. That add-back is not computed. The English
     * print refuses on /flowKnockoutAmtMfsAddBack; without that entry the same return would print Form 6251. Spanish
     * is refused because the TY2026 template is outside pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void mfsAmtiOverAddBackThresholdRefusesThePrint() throws Exception {
        Map<String, FactTypeWithItem> supported =
                PrintRefusingKnockoutsTest.smoke(Form6251Ty2026PdfSmokeTest.amtScenario());
        Map<String, FactTypeWithItem> facts = PrintRefusingKnockoutsTest.mfsAboveAddBack(supported);
        var graph = factGraphService.getGraph(facts);
        assertTrue(
                new java.math.BigDecimal(graph.get("/form6251Line4").get().toString())
                                .compareTo(new java.math.BigDecimal("640200"))
                        > 0,
                "line 4");
        assertRefusedOnlyBy(facts, PrintRefusingKnockoutsTest.AMT_MFS_ADD_BACK_KNOCKOUT);
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !p.equals(PrintRefusingKnockoutsTest.AMT_MFS_ADD_BACK_KNOCKOUT))
                .toList();
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            Map<String, String> f = Form6251Ty2026PdfSmokeTest.form6251Fields(doc);
            assertFalse(f.isEmpty(), "without the stop, Form 6251 would print");
            assertTrue(Form6251Ty2026PdfSmokeTest.line(f, "f1_26[0]") > 64020000, "line 4 in cents, over $640,200");
        }
    }

    /**
     * #89. Instructions for Form 6251 (2025), p. 1, "Who Must File", item 1: attach Form 6251 when line 7 is greater
     * than line 10 (/form6251Required). Form 6251 (2026) draft, PDF p. 2 (form p. 1), line 2c: "Investment interest
     * expense (difference between regular tax and AMT)."; line 4: "Combine lines 1b through 3." An unanswered
     * /hasAmtPreferenceItems is not a complete false on the yes stop, so without
     * /flowKnockoutAmtPreferenceItemsUnanswered the English package would print Form 6251 with lines 2c-3 blank and
     * line 4 combining only lines 1b and 2a. The English print refuses on that stop. A complete false still prints
     * (the supported golden end-to-end scenario). Spanish is refused because the TY2026 template is outside
     * pdf/2026/ (26 U.S.C. 6011(a)).
     */
    @Test
    void unansweredAmtPreferenceItemsWhen6251IsRequiredRefusesThePrint() throws Exception {
        Map<String, FactTypeWithItem> facts =
                PrintRefusingKnockoutsTest.smoke(Form6251Ty2026PdfSmokeTest.amtScenario());
        facts.remove("/hasAmtPreferenceItems");
        var graph = factGraphService.getGraph(facts);
        assertEquals(Boolean.TRUE, graph.get("/form6251Required").get());
        assertFalse(graph.get("/hasAmtPreferenceItems").complete());
        assertEquals(
                Boolean.FALSE,
                graph.get(PrintRefusingKnockoutsTest.AMT_PREFERENCE_KNOCKOUT).get(),
                "unanswered is not the yes stop");
        assertEquals(
                Boolean.TRUE,
                graph.get(PrintRefusingKnockoutsTest.AMT_PREFERENCE_UNANSWERED_KNOCKOUT)
                        .get());
        assertRefusedOnlyBy(facts, PrintRefusingKnockoutsTest.AMT_PREFERENCE_UNANSWERED_KNOCKOUT);
        List<String> without = PrintRefusingKnockouts.FACT_PATHS.stream()
                .filter(p -> !p.equals(PrintRefusingKnockoutsTest.AMT_PREFERENCE_UNANSWERED_KNOCKOUT))
                .toList();
        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false, without);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            Map<String, String> f = Form6251Ty2026PdfSmokeTest.form6251Fields(doc);
            assertFalse(f.isEmpty(), "without the stop, Form 6251 would print");
            for (String suffix : List.of(
                    "Page1[0].f1_7[0]", // 2c
                    "Page1[0].f1_13[0]", // 2i
                    "Page1[0].f1_25[0]", // 3
                    "Page1[0].f1_30[0]", // 8
                    "Page2[0].f2_3[0]")) { // 14
                assertEquals("", Form6251Ty2026PdfSmokeTest.field(f, suffix), suffix + " blank, not $0");
            }
            assertTrue(Form6251Ty2026PdfSmokeTest.line(f, "f1_26[0]") > 0, "line 4 would still print");
        }
    }

    /**
     * Form 1099-DIV box 2a is PA Schedule B line 10 and is included in PA-40 line 3. PA-40 IN (2025) p. 15, p. 32, and
     * p. 33, line 10. PA Schedule B (2025) form line 12: "Add Lines 6, 7, 8, 9c, 10, and 11. Enter on Line 3 of your
     * PA-40." Golden H has ordinary dividends of $1,800. Box 2a of $10 makes line 3 $1,810 and leaves line 5 at $0
     * (p. 32: "Do not report capital gains distributions on PA Schedule D."). Instructions PDF p. 3, WHO MUST COMPLETE:
     * a line 10 amount requires the schedule. Golden H is a full-year single resident, so /paScheduleBSupported prints
     * the taxpayer schedule and /flowKnockoutPaScheduleB is false.
     */
    @Test
    void capitalGainDistributionsArePa40Line3AndScheduleBPrints() throws Exception {
        JsonNode root = MAPPER.readTree(
                new ClassPathResource("submission-blocking/golden-profileH-complete.json").getInputStream());
        Map<String, FactTypeWithItem> facts =
                MAPPER.convertValue(root.get("facts"), new TypeReference<Map<String, FactTypeWithItem>>() {});
        facts.put(
                "/dividendReports/#13500000-0000-4000-8000-000000001102/writableCapitalGainDistributions",
                MAPPER.readValue(dollar("10.00"), FactTypeWithItem.class));
        var graph = factGraphService.getGraph(facts);
        assertEquals("1800.00", graph.get("/ordinaryDividends").get().toString());
        assertEquals("10.00", graph.get("/totalCapitalGainDistributions").get().toString());
        assertEquals("10.00", graph.get("/paScheduleBTaxpayerLine10").get().toString());
        assertEquals("1810.00", graph.get("/paScheduleBTaxpayerLine12").get().toString());
        assertEquals("1810.00", graph.get("/paLine3").get().toString());
        assertEquals("0.00", graph.get("/paLine5").get().toString());
        assertEquals(Boolean.TRUE, graph.get("/paScheduleBSupported").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaDividends").get());
        assertEquals(Boolean.FALSE, graph.get("/flowKnockoutPaScheduleB").get());
        assertEquals(List.of(), PrintRefusingKnockouts.refusingPaths(graph));

        try (InputStream in = pdfService.getTaxReturn("en", taxReturn(facts), false);
                PDDocument doc = Loader.loadPDF(in.readAllBytes())) {
            String text = new org.apache.pdfbox.text.PDFTextStripper().getText(doc);
            assertTrue(text.contains("PA SCHEDULE B"), "PA Schedule B is printed");
            Map<String, String> b = PaPit40ScheduleSpTy2026PdfSmokeTest.fieldsOnPages(doc, "2501510057");
            PaPit40ScheduleSpTy2026PdfSmokeTest.is(
                    b,
                    "10. Enter the amount of any capital gains distributions - See the instructions",
                    "10.00",
                    "Schedule B line 10");
            PaPit40ScheduleSpTy2026PdfSmokeTest.is(
                    b,
                    "12. Add the amounts on Lines 6, 7, 8, 9c, 10 and 11 and enter the result here and include on Line 3 of your PA-40",
                    "1,810.00",
                    "Schedule B line 12");
            Map<String, String> p1 = PaPit40ScheduleSpTy2026PdfSmokeTest.fieldsOnPages(
                    doc, PaPit40ScheduleSpTy2026PdfSmokeTest.PA40_PAGE1);
            PaPit40ScheduleSpTy2026PdfSmokeTest.is(
                    p1,
                    "3. Dividend  and Capital Gains Distributions Income",
                    "1,810.00",
                    "PA-40 line 3 includes Schedule B line 10");
        }
    }

    @Test
    void printRefusingKnockoutsAreSubmissionBlockingFacts() throws Exception {
        assertTrue(PrintRefusingKnockouts.FACT_PATHS.stream()
                .allMatch(p -> factGraphService.getDigest().getSubmissionBlockingFacts().stream()
                        .anyMatch(f -> f.path().equals(p))));
    }
}
