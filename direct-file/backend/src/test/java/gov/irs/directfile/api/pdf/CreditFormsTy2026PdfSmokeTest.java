package gov.irs.directfile.api.pdf;

import java.io.InputStream;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Predicate;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSBase;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotation;
import org.apache.pdfbox.pdmodel.interactive.annotation.PDAnnotationWidget;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.apache.pdfbox.pdmodel.interactive.form.PDTerminalField;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.core.env.PropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.util.ReflectionTestUtils;
import org.yaml.snakeyaml.Yaml;

import gov.irs.directfile.api.config.PdfServiceProperties;
import gov.irs.directfile.api.io.IOLocationService;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.taxreturn.models.TaxReturn;
import gov.irs.directfile.models.FactTypeWithItem;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * #120: 2026 draft Schedule 8812 (https://www.irs.gov/pub/irs-dft/f1040s8--dft.pdf), Form 2441
 * (https://www.irs.gov/pub/irs-dft/f2441--dft.pdf), Form 8880 (https://www.irs.gov/pub/irs-dft/f8880--dft.pdf) and
 * Form 8889 (https://www.irs.gov/pub/irs-dft/f8889--dft.pdf) end-to-end through the real PdfService, fact dictionary
 * and application.yaml. Draft-based field maps: re-verify when the final forms are released.
 *
 * <p>Golden returns are the synthetic scenarios under src/test/resources/scenarios. Every TIN in them is rewritten to a
 * test-only 9xx area number before the return is built, so no printed SSN, ITIN or EIN can be a real one. Facts that
 * those scenarios predate (TY2026 interview questions with an obvious "none" answer) are added as empty / false.
 *
 * <p>These scenarios prove PDF printing only. A 9xx number is never an SSN in the fact graph ({@code Tin.isSSN} is
 * false for every area starting with 9), so a 9xx filer is an ITIN holder and a child declared {@code tinType = ssn}
 * with a 9xx number makes {@code /familyAndHouseholdHasInvalidTIN} (submission-blocking) true. The Child Tax Credit
 * needs both SSNs: 26 U.S.C. 24(h)(7) (https://www.law.cornell.edu/uscode/text/26/24), as amended by P.L. 119-21,
 * allows no credit for a qualifying child "unless the taxpayer includes on the return of tax for the taxable year—
 * (i) the taxpayer's social security number ..., and (ii) the social security number of such qualifying child." So
 * the CTC scenario ({@link #scenarioFactsWithCtcSsns}) gives the primary filer and each dependent declared ssn a
 * group-00 test SSN instead of a 9xx number; the SSA never assigns group 00
 * (https://www.ssa.gov/employer/randomization.html). Other scenarios keep 9xx numbers throughout.
 */
class CreditFormsTy2026PdfSmokeTest {
    static final String DRAFT_MARK = "OMB USE ONLY DRAFT";
    static final String COVER_SHEET = "The draft you are looking for begins on the next page";

    /** Submission-blocking: a dependent's TIN does not match its declared type. */
    static final String INVALID_TIN = "/familyAndHouseholdHasInvalidTIN";

    private static FactGraphService factGraphService;

    static synchronized FactGraphService factGraphService() throws Exception {
        if (factGraphService != null) {
            return factGraphService;
        }
        ObjectMapper mapper = new ObjectMapper();
        GenericApplicationContext ctx = new GenericApplicationContext();
        ctx.refresh();
        FactGraphService fgs = new FactGraphService(mapper, ctx);
        ReflectionTestUtils.setField(fgs, "loadAtStartup", true);
        ReflectionTestUtils.setField(fgs, "factDictionaryXmlPattern", "classpath:/tax/*.xml");
        Method init = FactGraphService.class.getDeclaredMethod("init");
        init.setAccessible(true);
        init.invoke(fgs);
        factGraphService = fgs;
        return fgs;
    }

    /** Whether a boolean fact of the scenario's graph is true. */
    static boolean factIsTrue(String scenario, String path) throws Exception {
        var r = factGraphService().getGraph(scenarioFacts(scenario)).get(path);
        return r.hasValue() && Boolean.TRUE.equals(r.get());
    }

    /** Group-00 test SSN for the primary filer in the CTC scenario. */
    static final String CTC_FILER_SSN = "444-00-4444";

    /** Group-00 test SSNs for the dependents declared ssn in the CTC scenario, in the scenario file's order. */
    static final List<String> CTC_CHILD_SSNS = List.of("444-00-1111", "444-00-2222", "444-00-3333");

    /**
     * {@link #scenarioFacts}, then the primary filer gets {@link #CTC_FILER_SSN} and each dependent declared
     * {@code tinType = ssn} gets the next of {@link #CTC_CHILD_SSNS}, so 26 U.S.C. 24(h)(7) is met. Every other number
     * (care providers, employers) stays 9xx.
     */
    static Map<String, FactTypeWithItem> scenarioFactsWithCtcSsns(String scenario) throws Exception {
        Map<String, FactTypeWithItem> facts = scenarioFacts(scenario);
        ObjectMapper mapper = new ObjectMapper();
        Map<String, FactTypeWithItem> overrides = new LinkedHashMap<>();
        int child = 0;
        for (String k : new ArrayList<>(facts.keySet())) {
            if (k.startsWith("/filers/#")
                    && k.endsWith("/isPrimaryFiler")
                    && facts.get(k).item().asBoolean(false)) {
                overrides.put(k.substring(0, k.length() - "/isPrimaryFiler".length()) + "/tin", tinFact(CTC_FILER_SSN));
            }
            if (k.startsWith("/familyAndHousehold/#")
                    && k.endsWith("/tinType")
                    && mapper.writeValueAsString(facts.get(k)).contains("\"ssn\"")) {
                overrides.put(
                        k.substring(0, k.length() - "/tinType".length()) + "/tin",
                        tinFact(CTC_CHILD_SSNS.get(child++)));
            }
        }
        facts.putAll(overrides);
        return facts;
    }

    static FactTypeWithItem tinFact(String dashed) throws Exception {
        String[] p = dashed.split("-");
        return new ObjectMapper()
                .readValue(
                        "{\"$type\":\"gov.irs.factgraph.persisters.TinWrapper\",\"item\":{\"area\":\"" + p[0]
                                + "\",\"group\":\"" + p[1] + "\",\"serial\":\"" + p[2] + "\"}}",
                        FactTypeWithItem.class);
    }

    /**
     * 26 U.S.C. 24(h)(7): /filerSsnRequirementForCtcMet is complete and true, and no dependent has an invalid TIN
     * (/familyAndHouseholdHasInvalidTIN complete and false).
     */
    static void assertCtcSsnRequirementMet(Map<String, FactTypeWithItem> facts) throws Exception {
        var graph = factGraphService().getGraph(facts);
        var met = graph.get("/filerSsnRequirementForCtcMet");
        assertTrue(met.complete() && Boolean.TRUE.equals(met.get()), "/filerSsnRequirementForCtcMet");
        var invalid = graph.get(INVALID_TIN);
        assertTrue(invalid.complete() && Boolean.FALSE.equals(invalid.get()), INVALID_TIN);
    }

    static byte[] generateScenario(String scenario) throws Exception {
        return generate(scenario, scenarioFacts(scenario));
    }

    /**
     * The saver scenario's federal facts, filed from Florida instead of Massachusetts.
     *
     * <p>The scenario is a full-year Massachusetts resident with one W-2 of $24,469, no rent, and
     * Social Security and Medicare tax under the $2,000 line 11a cap. Form 1 line 21 is under $24,000
     * after the $4,400 single exemption, so the return stops: the tax table, No Tax Status, and the
     * Limited Income Credit are not calculated. 2025 Form 1 instructions, line 22 ("If line 21 is less
     * than $24,000, find the proper tax by using the tax tables"); M.G.L. c. 62, § 3B(b)(1)(A)
     * ($4,400); M.G.L. c. 62, § 4(b) (5 percent). Raising the wages enough to clear that threshold
     * would leave the Form 8880 20 percent band (Notice 2025-67: single limits $24,250 and $26,250).
     *
     * <p>Florida levies no personal income tax, so this federal return has no state form. Fla. Const.
     * art. VII, § 5(a). Box 17 is $0. A Florida W-2 with state income tax withheld stops the return.
     */
    static Map<String, FactTypeWithItem> saverAsFloridaResident(Map<String, FactTypeWithItem> facts)
            throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        facts.put(
                "/filerResidenceAndIncomeState",
                mapper.readValue(
                        PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue("fl", "/scopedStateOptions"),
                        FactTypeWithItem.class));
        for (String k : new ArrayList<>(facts.keySet())) {
            if (k.startsWith("/formW2s/#") && k.endsWith("/writableStateWithholding")) {
                facts.put(k, mapper.readValue(ScheduleATy2026PdfSmokeTest.dollar("0.00"), FactTypeWithItem.class));
            }
        }
        return facts;
    }

    /** The real PdfService over application.yaml's direct-file.pdfs settings. */
    static PdfService pdfService(FactGraphService fgs) throws Exception {
        StandardEnvironment env = new StandardEnvironment();
        for (PropertySource<?> ps :
                new YamlPropertySourceLoader().load("app", new ClassPathResource("application.yaml"))) {
            env.getPropertySources().addLast(ps);
        }
        PdfServiceProperties props = Binder.get(env)
                .bind("direct-file.pdfs", PdfServiceProperties.class)
                .get();
        PdfService pdfService = new PdfService(props, new IOLocationService(null), fgs);
        return pdfService;
    }

    static byte[] generate(String scenario, Map<String, FactTypeWithItem> typed) throws Exception {
        FactGraphService fgs = factGraphService();
        PdfService pdfService = pdfService(fgs);

        TaxReturn taxReturn = new TaxReturn();
        taxReturn.setTaxYear(2026);
        taxReturn.setFactsWithoutDirtyingEntity(typed);
        byte[] bytes;
        // An ACTC return prints Schedule 3-A (#239). printForFieldMaps still fills a return refused only by Form 8995.
        bytes = PrintRefusingKnockoutsTest.printForFieldMaps(pdfService, taxReturn, fgs.getGraph(typed));
        String out = System.getProperty("pdf.smoke.out");
        if (out != null) {
            Files.write(Path.of(out, "credit-forms-ty2026-" + scenario.replace(".json", ".pdf")), bytes);
        }
        return bytes;
    }

    /**
     * Facts of a scenario under src/test/resources/scenarios, with every TIN moved to a test-only 9xx area and the
     * TY2026 interview facts the scenario predates filled in as none / false.
     */
    static Map<String, FactTypeWithItem> scenarioFacts(String scenario) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root = mapper.readTree(new ClassPathResource("scenarios/" + scenario).getInputStream());
        ObjectNode facts = (ObjectNode) root.get("facts");
        Map<String, String> defaults = new LinkedHashMap<>();
        for (String c : new String[] {
            "/form1099Miscs",
            "/offeredFormW2s",
            "/offeredInterestReports",
            "/scheduleCBusinesses",
            "/form8949Transactions"
        }) {
            defaults.put(c, "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        }
        defaults.put("/soldCapitalAssets", ScheduleATy2026PdfSmokeTest.bool(false));
        defaults.put("/scheduleAWantsToItemize", ScheduleATy2026PdfSmokeTest.bool(false));
        defaults.put(
                "/primaryFilerSsnEmploymentValidity",
                "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"neither\"],"
                        + "\"enumOptionsPath\":\"/primaryFilerSsnEmploymentValidityOptions\"}}");
        for (Iterator<Map.Entry<String, JsonNode>> it = facts.fields(); it.hasNext(); ) {
            Map.Entry<String, JsonNode> e = it.next();
            if (e.getKey().startsWith("/formW2s/#") && e.getKey().endsWith("/filer")) {
                String w2 = e.getKey().substring(0, e.getKey().length() - "/filer".length());
                defaults.put(w2 + "/writableCombatPay", ScheduleATy2026PdfSmokeTest.dollar("0.00"));
                defaults.put(w2 + "/writableDependentCareBenefits", ScheduleATy2026PdfSmokeTest.dollar("0.00"));
            }
            if (e.getValue().path("$type").asText().endsWith("TinWrapper")) {
                ObjectNode tin = (ObjectNode) e.getValue().get("item");
                tin.put("area", "9" + tin.get("area").asText().substring(1));
            }
        }
        for (var d : defaults.entrySet()) {
            if (!facts.has(d.getKey())) {
                facts.set(d.getKey(), mapper.readTree(d.getValue()));
            }
        }
        return mapper.convertValue(facts, new TypeReference<Map<String, FactTypeWithItem>>() {});
    }

    static List<String> pageTexts(PDDocument doc) throws Exception {
        List<String> texts = new ArrayList<>();
        PDFTextStripper stripper = new PDFTextStripper();
        for (int i = 0; i < doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i + 1);
            stripper.setEndPage(i + 1);
            texts.add(stripper.getText(doc).replaceAll("\\s+", " "));
        }
        return texts;
    }

    static List<Integer> pages(List<String> texts, Predicate<String> isFormPage) {
        List<Integer> found = new ArrayList<>();
        for (int i = 0; i < texts.size(); i++) {
            if (isFormPage.test(texts.get(i))) {
                found.add(i);
            }
        }
        return found;
    }

    /** Field values on the given pages only (fully qualified name -> value), so other forms cannot collide. */
    static Map<String, String> fieldsOn(PDDocument doc, List<Integer> pageIndexes) {
        Set<COSBase> widgets = new HashSet<>();
        for (int i : pageIndexes) {
            for (PDAnnotation a : getAnnotations(doc, i)) {
                if (a instanceof PDAnnotationWidget) {
                    widgets.add(a.getCOSObject());
                }
            }
        }
        Map<String, String> byName = new HashMap<>();
        for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            if (f instanceof PDTerminalField t) {
                for (PDAnnotationWidget w : t.getWidgets()) {
                    if (widgets.contains(w.getCOSObject())) {
                        byName.put(f.getFullyQualifiedName(), f.getValueAsString());
                    }
                }
            }
        }
        return byName;
    }

    private static List<PDAnnotation> getAnnotations(PDDocument doc, int page) {
        try {
            return doc.getPage(page).getAnnotations();
        } catch (java.io.IOException e) {
            throw new IllegalStateException(e);
        }
    }

    static String field(Map<String, String> f, String suffix) {
        String found = null;
        for (var e : f.entrySet()) {
            if (e.getKey().endsWith(suffix)) {
                assertTrue(found == null, "field suffix is unique on the form: " + suffix);
                found = e.getValue() == null ? "" : e.getValue();
            }
        }
        assertTrue(found != null, "field present on the form: " + suffix);
        return found;
    }

    static long amt(Map<String, String> f, String suffix) {
        return ScheduleATy2026PdfSmokeTest.cents(field(f, suffix));
    }

    /** Every printed SSN-shaped number is a test-only 9xx or group-00 number (the SSA assigns neither as an SSN). */
    static void assertOnlyTestTins(Map<String, String> f) {
        for (var e : f.entrySet()) {
            String v = e.getValue() == null ? "" : e.getValue();
            if (v.matches("\\d{3}-\\d{2}-\\d{4}")) {
                assertTrue(
                        v.startsWith("9") || v.substring(4, 6).equals("00"),
                        "test-only 9xx or group-00 TIN printed in " + e.getKey() + ": " + v);
            }
        }
    }

    static boolean is2441(String t) {
        return t.contains(DRAFT_MARK)
                && t.contains("Form 2441")
                && (t.contains("Child and Dependent Care Expenses") || t.contains("Form 2441 (2026) Page 2"));
    }

    static boolean is8812(String t) {
        return t.contains(DRAFT_MARK) && (t.contains("SCHEDULE 8812") || t.contains("Schedule 8812 (Form 1040) 2026"));
    }

    static boolean is8880(String t) {
        return t.contains(DRAFT_MARK)
                && t.contains("Form 8880")
                && (t.contains("Credit for Qualified Retirement Savings Contributions")
                        || t.contains("Form 8880 (2026)"));
    }

    static boolean is8889(String t) {
        return t.contains(DRAFT_MARK) && t.contains("8889") && t.contains("Health Savings Accounts");
    }

    @Test
    void childCareAndChildTaxCreditReturnPrints2026Form2441AndSchedule8812() throws Exception {
        // hoh-cdcc.json: head of household, $50,000 W-2 wages, two qualifying children under 13 (ages 10 and 7 at the
        // end of 2026), one care provider paid $2,000 for the younger child, no dependent care benefits.
        // The filer and both children have group-00 test SSNs, so 26 U.S.C. 24(h)(7) is met (see the class comment).
        // hoh-cdcc.json lives in New York. Dependents are outside IT-201, so this federal package is that return
        // filed from Connecticut, which has an income tax and no computed return.
        Map<String, FactTypeWithItem> facts =
                Ty2026PdfPackageTest.filedFromConnecticut(scenarioFactsWithCtcSsns("hoh-cdcc.json"));
        // Form 2441 and Schedule 8812 only: the filer is in a two-year EIC disallowance period
        // (26 U.S.C. 32(k)(1)(B)(ii)), so no Schedule EIC. A qualifying-child EIC that is not a shared qualifying
        // child prints Schedule EIC (#17).
        Ty2026PdfPackageTest.noEitc(facts);
        var eitcQualified = factGraphService().getGraph(facts).get("/eitcQualified");
        assertTrue(
                eitcQualified.complete() && Boolean.FALSE.equals(eitcQualified.get()),
                "/eitcQualified (EIC disallowance period), so no Schedule EIC");
        assertCtcSsnRequirementMet(facts);
        assertFalse(
                factGraphService()
                        .submissionBlockingFactPaths(factGraphService().getGraph(facts))
                        .contains(INVALID_TIN),
                "sign/submit gate doesn't name " + INVALID_TIN);
        try (PDDocument doc = Loader.loadPDF(generate("hoh-cdcc.json", facts))) {
            List<String> texts = pageTexts(doc);
            assertFalse(String.join(" ", texts).contains(COVER_SHEET), "draft cover sheets dropped");

            List<Integer> p2441 = pages(texts, CreditFormsTy2026PdfSmokeTest::is2441);
            assertEquals(2, p2441.size(), "Form 2441 prints its two form pages (cover sheet dropped)");
            Map<String, String> f = fieldsOn(doc, p2441);
            assertOnlyTestTins(f);
            assertTrue(field(f, "Page1[0].f1_1[0]").contains("Testerface"), "name line");
            assertEquals(CTC_FILER_SSN, field(f, "Page1[0].f1_2[0]"), "SSN (group-00 test SSN)");
            // Part I, 2026 layout: one column per provider.
            assertEquals("Mrs Doubtfire", field(f, "Row1a[0].Provider1[0].f1_3[0]"), "1a provider 1 name");
            assertFalse(field(f, "Row1b[0].Provider1[0].f1_6[0]").isBlank(), "1b provider 1 address");
            assertEquals("903-00-1101", field(f, "Row1c[0].f1_9[0]"), "1c provider 1 identifying number");
            assertEquals("Off", field(f, "Row1d[0].Provider1[0].c1_4[0]"), "1d provider 1 household employee: not Yes");
            assertEquals("2", field(f, "Row1d[0].Provider1[0].c1_4[1]"), "1d provider 1 household employee: No");
            assertEquals(200000, amt(f, "Row1e[0].f1_12[0]"), "1e provider 1 amount paid");
            assertEquals("", field(f, "Row1a[0].Provider2[0].f1_4[0]"), "no provider 2");
            // Line 2
            assertEquals("Uno", field(f, "Table_Line2[0].Row1[0].f1_15[0]"), "2(a) first name, person 1");
            String person1Ssn = field(f, "Table_Line2[0].Row1[0].f1_17[0]");
            assertTrue(CTC_CHILD_SSNS.contains(person1Ssn), "2(b) SSN, person 1 (group-00 test SSN): " + person1Ssn);
            assertEquals("Duo", field(f, "Table_Line2[0].Row2[0].f1_19[0]"), "2(a) first name, person 2");
            assertEquals(200000, amt(f, "Table_Line2[0].Row2[0].f1_22[0]"), "2(d) expenses, person 2");
            // Lines 3-11
            assertEquals(200000, amt(f, "Page1[0].f1_27[0]"), "3 = column (d) total");
            assertEquals(5000000, amt(f, "Page1[0].f1_28[0]"), "4 earned income");
            assertEquals(5000000, amt(f, "Page1[0].f1_29[0]"), "5 = line 4 (not MFJ)");
            assertEquals(200000, amt(f, "Page1[0].f1_30[0]"), "6 = smallest of 3, 4, 5");
            assertEquals(5000000, amt(f, "Page1[0].f1_31[0]"), "7 = Form 1040 line 11a");
            // §21(a)(2) as amended by P.L. 119-21: 50% less 1 point per $2,000 over $15,000, not below 35%.
            assertEquals("35", field(f, "Page1[0].f1_32[0]"), "8 decimal .35 at $50,000 AGI");
            assertEquals(70000, amt(f, "Page1[0].f1_33[0]"), "9a = 6 x .35");
            assertEquals(70000, amt(f, "Page1[0].f1_35[0]"), "9c = 9a + 9b");
            long line10 = amt(f, "Page1[0].f1_36[0]");
            assertTrue(line10 > 70000, "10 credit limit worksheet exceeds 9c");
            assertEquals(70000, amt(f, "Page1[0].f1_37[0]"), "11 = smaller of 9c or 10");

            Map<String, String> sch3 =
                    fieldsOn(doc, pages(texts, t -> t.contains(DRAFT_MARK) && t.contains("SCHEDULE 3 (Form 1040)")));
            assertEquals(70000, amt(sch3, "f1_04[0]"), "Schedule 3 line 2 = Form 2441 line 11");

            List<Integer> p8812 = pages(texts, CreditFormsTy2026PdfSmokeTest::is8812);
            assertEquals(2, p8812.size(), "Schedule 8812 prints two pages (this draft has no cover sheet)");
            Map<String, String> s = fieldsOn(doc, p8812);
            assertOnlyTestTins(s);
            assertEquals(CTC_FILER_SSN, field(s, "Page1[0].f1_2[0]"), "SSN");
            assertEquals(5000000, amt(s, "Page1[0].f1_3[0]"), "1 = Form 1040 line 11b");
            assertEquals(5000000, amt(s, "Page1[0].f1_8[0]"), "3");
            assertEquals("2", field(s, "Page1[0].f1_9[0]"), "4 qualifying children");
            // Rev. Proc. 2025-32 §4.05 p. 14: "the maximum amount of the credit allowed under § 24(a) is $2,200".
            assertEquals(440000, amt(s, "Page1[0].f1_10[0]"), "5 = line 4 x $2,200");
            assertEquals(440000, amt(s, "Page1[0].f1_13[0]"), "8 = 5 + 7");
            assertEquals(20000000, amt(s, "Page1[0].f1_14[0]"), "9 $200,000 (not MFJ)");
            assertEquals(440000, amt(s, "Page1[0].f1_17[0]"), "12 = 8 - 11");
            assertEquals("2", field(s, "Page1[0].c1_1[1]"), "12 Yes: line 8 is more than line 11");
            long line14 = amt(s, "Page1[0].f1_19[0]");
            assertEquals(amt(s, "Page1[0].f1_18[0]"), line14, "14 = smaller of 12 or 13");
            assertEquals(line10 - 70000, line14, "13 Credit Limit Worksheet A = tax less the Form 2441 credit");
            // Page 2: line 15 is "Reserved for future use" (f2_1), so every later field moved up by one.
            assertEquals("", field(s, "Page2[0].f2_1[0]"), "15 reserved, blank");
            long line16a = amt(s, "Page2[0].f2_2[0]");
            assertEquals(440000 - line14, line16a, "16a = 12 - 14");
            assertEquals("2", field(s, "Page2[0].f2_3[0]"), "16b children");
            // Rev. Proc. 2025-32 §4.05 p. 14: refundable "§ 24(d)(1)(A) ... is $1,700".
            assertEquals(340000, amt(s, "Page2[0].f2_4[0]"), "16b x $1,700");
            assertEquals(Math.min(line16a, 340000), amt(s, "Page2[0].f2_5[0]"), "17 = smaller of 16a or 16b");
            assertEquals(5000000, amt(s, "Page2[0].f2_6[0]"), "18a earned income");
            assertEquals("2", field(s, "Page2[0].c2_1[1]"), "19 Yes: 18a is more than $2,500");
            assertEquals(4750000, amt(s, "Page2[0].f2_8[0]"), "19 = 18a - $2,500");
            assertEquals(712500, amt(s, "Page2[0].f2_9[0]"), "20 = 15% of 19");
            assertEquals("1", field(s, "Page2[0].c2_2[0]"), "20 No: line 16b is less than $5,100");
            assertEquals("", field(s, "Page2[0].f2_10[0]"), "21 blank (Part II-B skipped)");
            assertEquals(Math.min(line16a, 340000), amt(s, "Page2[0].f2_16[0]"), "27 = smaller of 17 or 20");

            Map<String, String> f1040 = fieldsOn(doc, List.of(0, 1));
            assertEquals(line14, amt(f1040, "Page2[0].f2_12[0]"), "Form 1040 line 19 = Schedule 8812 line 14");
            assertEquals(
                    amt(s, "Page2[0].f2_16[0]"), amt(f1040, "Page2[0].f2_27[0]"), "Form 1040 line 28 = 8812 line 27");
        }
    }

    /**
     * Negative case for the filer SSN requirement of 26 U.S.C. 24(h)(7)(A)(i): the hoh-cdcc.json children keep their
     * group-00 test SSNs and pass the child tests, but the filer has an ITIN (900-70-0001: area 9xx, group in the
     * 70-88 ITIN range of IRS Publication 4757, the range Tin.isITIN checks). /filerSsnRequirementForCtcMet is false, so no child is eligibleCtc and each falls to the
     * credit for other dependents, $500 per dependent under 24(h)(4)(A). An ITIN filer gets no earned income credit
     * either (26 U.S.C. 32(c)(1)(E) and 32(m)), so no Schedule EIC prints.
     */
    @Test
    void itinFilerWithQualifyingChildrenGetsOdcOnly() throws Exception {
        Map<String, FactTypeWithItem> facts =
                Ty2026PdfPackageTest.filedFromConnecticut(scenarioFactsWithCtcSsns("hoh-cdcc.json"));
        String primary = null;
        for (String k : facts.keySet()) {
            if (k.startsWith("/filers/#")
                    && k.endsWith("/isPrimaryFiler")
                    && facts.get(k).item().asBoolean(false)) {
                primary = k.substring(0, k.length() - "/isPrimaryFiler".length());
            }
        }
        assertTrue(primary != null, "primary filer");
        facts.put(primary + "/tin", tinFact("900-70-0001"));

        var graph = factGraphService().getGraph(facts);
        var met = graph.get("/filerSsnRequirementForCtcMet");
        assertTrue(
                met.complete() && Boolean.FALSE.equals(met.get()), "/filerSsnRequirementForCtcMet complete and false");
        var invalid = graph.get(INVALID_TIN);
        assertTrue(invalid.complete() && Boolean.FALSE.equals(invalid.get()), INVALID_TIN + " (children have SSNs)");
        var unresolved = graph.get("/flowKnockoutCtcFilerSsnUnresolved");
        assertTrue(
                unresolved.complete() && Boolean.FALSE.equals(unresolved.get()),
                "/flowKnockoutCtcFilerSsnUnresolved complete and false: an ITIN is decided, not unresolved");
        int children = 0;
        for (String k : facts.keySet()) {
            if (k.startsWith("/familyAndHousehold/#") && k.endsWith("/tinType")) {
                String child = k.substring(0, k.length() - "/tinType".length());
                children++;
                var meets = graph.get(child + "/meetsChildCtcTests");
                assertTrue(meets.complete() && Boolean.TRUE.equals(meets.get()), child + " meetsChildCtcTests");
                var ctc = graph.get(child + "/eligibleCtc");
                assertTrue(
                        ctc.complete() && Boolean.FALSE.equals(ctc.get()), child + " eligibleCtc complete and false");
                var odc = graph.get(child + "/eligibleOdc");
                assertTrue(odc.complete() && Boolean.TRUE.equals(odc.get()), child + " eligibleOdc");
            }
        }
        assertEquals(2, children, "two children");
        var eic = graph.get("/pdfIncludeScheduleEic");
        assertTrue(eic.complete() && Boolean.FALSE.equals(eic.get()), "/pdfIncludeScheduleEic complete and false");

        try (PDDocument doc = Loader.loadPDF(generate("hoh-cdcc-itin-filer.json", facts))) {
            List<String> texts = pageTexts(doc);
            assertFalse(
                    String.join(" ", texts).contains("Qualifying Child Information"), "no Schedule EIC in the package");
            List<Integer> p8812 = pages(texts, CreditFormsTy2026PdfSmokeTest::is8812);
            assertEquals(2, p8812.size(), "Schedule 8812 prints (ODC)");
            Map<String, String> s = fieldsOn(doc, p8812);
            assertOnlyTestTins(s);
            assertEquals("900-70-0001", field(s, "Page1[0].f1_2[0]"), "filer ITIN");
            assertTrue(Set.of("", "0").contains(field(s, "Page1[0].f1_9[0]")), "4 no CTC children");
            assertEquals("", field(s, "Page1[0].f1_10[0]"), "5 no CTC (zero prints blank)");
            assertEquals("2", field(s, "Page1[0].Line6ReadOrder[0].f1_11[0]"), "6 ODC dependents");
            assertEquals(2 * 50000, amt(s, "Page1[0].f1_12[0]"), "7 = line 6 x $500 (24(h)(4)(A))");
            assertEquals(2 * 50000, amt(s, "Page1[0].f1_13[0]"), "8 = 5 + 7");
            assertEquals("", field(s, "Page2[0].f2_4[0]"), "16b no refundable CTC");
            assertEquals("", field(s, "Page2[0].f2_16[0]"), "27 no additional CTC");
        }
    }

    @Test
    void moreThanThreeCareProvidersAndQualifyingPersonsFillProviderColumnsAndStatements() throws Exception {
        // Printing only, not a fileable return: the children are declared tinType = ssn with 9xx numbers (#182), so
        // sign and submit refuse it.
        assertTrue(
                factIsTrue("hoh-cdcc-multiple-careproviders.json", INVALID_TIN),
                INVALID_TIN + " (9xx children declared ssn)");
        // hoh-cdcc-multiple-careproviders.json: four care providers and five qualifying persons, dependent care
        // benefits (Part III).
        // The scenario lives in California. Dependents and care benefits are outside Form 540, so this federal
        // package is that return filed from Connecticut.
        try (PDDocument doc = Loader.loadPDF(generate(
                "hoh-cdcc-multiple-careproviders.json",
                Ty2026PdfPackageTest.filedFromConnecticut(
                        scenarioFacts("hoh-cdcc-multiple-careproviders.json"))))) {
            List<String> texts = pageTexts(doc);
            List<Integer> p2441 = pages(texts, CreditFormsTy2026PdfSmokeTest::is2441);
            assertEquals(2, p2441.size(), "Form 2441 pages");
            Map<String, String> f = fieldsOn(doc, p2441);
            assertOnlyTestTins(f);
            assertEquals("1", field(f, "PartI[0].c1_3[0]"), "Part I: more than three care providers box");
            assertEquals("Loyal Non-profit", field(f, "Row1a[0].Provider1[0].f1_3[0]"), "1a provider 1");
            assertEquals("Mama Goose", field(f, "Row1a[0].Provider2[0].f1_4[0]"), "1a provider 2");
            assertFalse(field(f, "Row1a[0].Provider3[0].f1_5[0]").isBlank(), "1a provider 3");
            assertFalse(field(f, "Row1b[0].Provider2[0].f1_7[0]").isBlank(), "1b provider 2 address");
            assertEquals("Tax-Exempt", field(f, "Row1c[0].f1_9[0]"), "1c provider 1 (tax-exempt organization)");
            assertEquals("2", field(f, "Row1d[0].Provider2[0].c1_5[1]"), "1d provider 2: No");
            assertEquals("2", field(f, "Row1d[0].Provider3[0].c1_6[1]"), "1d provider 3: No");
            assertEquals(50100, amt(f, "Row1e[0].f1_12[0]"), "1e provider 1");
            assertEquals(20100, amt(f, "Row1e[0].f1_13[0]"), "1e provider 2");
            assertEquals("1", field(f, "Page1[0].c1_7[0]"), "line 2: more than three qualifying persons box");
            assertEquals("1", field(f, "Table_Line2[0].Row2[0].c1_9[0]"), "2(c) over 12 and disabled, person 2");
            // Part III (page 2): line 3 comes from line 31 when Part III is completed.
            assertEquals(amt(f, "Page2[0].f2_20[0]"), amt(f, "Page1[0].f1_27[0]"), "3 = line 31");
            assertEquals(600000, amt(f, "Page2[0].f2_16[0]"), "27 $6,000 (two or more qualifying persons)");
            assertEquals(amt(f, "Page2[0].f2_1[0]") + amt(f, "Page2[0].f2_2[0]"), amt(f, "Page2[0].f2_4[0]"), "15");
            // #124 SWAP: repo-built statements use the 2026 draft Form 2441 headings, not the prior year.
            String all = String.join(" ", texts);
            assertTrue(all.contains("Form 2441 Additional Qualifying Persons"), "qualifying persons statement");
            assertTrue(all.contains("Form 2441 Additional Care Providers"), "care providers statement");
            assertTrue(all.contains("Form 2441 Due Diligence Statement"), "due diligence statement");
            String statements = texts.stream()
                    .filter(t -> t.contains("Form 2441 Additional") || t.contains("Form 2441 Due Diligence"))
                    .reduce("", (a, b) -> a + " " + b);
            assertTrue(
                    statements.contains(
                            "Qualified expenses you incurred and paid in 2026 for the person listed in column (a)"),
                    "line 2 column (d) heading");
            assertTrue(
                    statements.contains("Was the care provider your household employee in 2026?"),
                    "line 1d heading");
            assertTrue(statements.contains("Identifying number (SSN or EIN)"), "line 1c heading");
            assertFalse(statements.contains("2024"), "statement pages do not print 2024: " + statements);
            assertFalse(statements.contains("paid in 2024"));
            assertFalse(statements.contains("household employee in 2024"));
            List<Integer> qpPages = pages(texts, t -> t.contains("Form 2441 Additional Qualifying Persons"));
            Map<String, String> qp = fieldsOn(doc, qpPages);
            assertEquals(
                    "NonD", field(qp, "a Qualifying persons first nameRow1"), "first person past the three on the form");
            assertEquals(
                    "2000.00",
                    field(
                            qp,
                            "d Qualified expenses you incurred and paid in 2026 for the person listed in column aRow1"),
                    "column (d) expenses");
            List<Integer> carePages = pages(texts, t -> t.contains("Form 2441 Additional Care Providers"));
            Map<String, String> care = fieldsOn(doc, carePages);
            assertEquals("Loyal Non-profit", field(care, "1 a Care providers nameRow1"), "provider 1");
            assertEquals(
                    "No",
                    field(care, "d Was the care provider your household employee in 2026Row1"),
                    "1d");
            List<Integer> duePages = pages(texts, t -> t.contains("Form 2441 Due Diligence Statement"));
            assertEquals(
                    "Mama Goose",
                    field(fieldsOn(doc, duePages), "Care providers nameRow1"),
                    "due diligence provider");
            assertFalse(all.contains(COVER_SHEET), "draft cover sheets dropped");
        }
    }

    @Test
    void saversCreditReturnPrints2026Form8880OnOnePage() throws Exception {
        // single-simple-savers-credit.json: single, $24,469 W-2 wages with $4,000 elective deferrals (box 12 AA).
        // Filed from Florida so Form 1's tax-table stop does not apply. See saverAsFloridaResident.
        try (PDDocument doc = Loader.loadPDF(generate(
                "single-simple-savers-credit.json",
                saverAsFloridaResident(scenarioFacts("single-simple-savers-credit.json"))))) {
            List<String> texts = pageTexts(doc);
            assertFalse(String.join(" ", texts).contains(COVER_SHEET), "draft cover sheet dropped");
            List<Integer> p8880 = pages(texts, CreditFormsTy2026PdfSmokeTest::is8880);
            assertEquals(1, p8880.size(), "Form 8880 page 1 only (cover sheet and instructions page dropped)");
            assertFalse(
                    String.join(" ", texts).contains("Form 8880 (2026) Page 2"),
                    "page 2 (instructions, worksheet) dropped");
            Map<String, String> f = fieldsOn(doc, p8880);
            assertOnlyTestTins(f);
            assertEquals("900-00-1032", field(f, "Page1[0].f1_2[0]"), "SSN (rewritten to 9xx)");
            assertEquals(400000, amt(f, "BodyRow2[0].f1_5[0]"), "2 elective deferrals, you");
            assertEquals(400000, amt(f, "BodyRow3[0].f1_7[0]"), "3 = 1 + 2");
            assertEquals(400000, amt(f, "BodyRow5[0].f1_11[0]"), "5 = 3 - 4");
            assertEquals(200000, amt(f, "BodyRow6[0].f1_13[0]"), "6 smaller of 5 or $2,000");
            assertEquals(200000, amt(f, "Page1[0].f1_15[0]"), "7 = 6a + 6b");
            assertEquals(2446900, amt(f, "Page1[0].f1_16[0]"), "8 = Form 1040 line 11a");
            // Notice 2025-67 p. 4: single 50% limit $24,250, 20% limit $26,250 (/saversCreditAgiLimitFor*).
            assertEquals("2", field(f, "Page1[0].f1_17[0]"), "9 decimal .2 for $24,250.01-$26,250");
            assertEquals(40000, amt(f, "Page1[0].f1_18[0]"), "10 = 7 x .2");
            assertTrue(amt(f, "Page1[0].f1_19[0]") >= 40000, "11 credit limit");
            assertEquals(40000, amt(f, "Page1[0].f1_20[0]"), "12 = smaller of 10 or 11");
            Map<String, String> sch3 =
                    fieldsOn(doc, pages(texts, t -> t.contains(DRAFT_MARK) && t.contains("SCHEDULE 3 (Form 1040)")));
            assertEquals(40000, amt(sch3, "f1_06[0]"), "Schedule 3 line 4 = Form 8880 line 12");
        }
    }

    @Test
    void hsaReturnPrints2026Form8889() throws Exception {
        // hsa-single-filer-contributions-only.json: single, self-only HDHP all year, $770 own contributions and $260
        // employer contributions (W-2 box 12 W).
        try (PDDocument doc = Loader.loadPDF(generateScenario("hsa-single-filer-contributions-only.json"))) {
            List<String> texts = pageTexts(doc);
            assertFalse(String.join(" ", texts).contains(COVER_SHEET), "draft cover sheet dropped");
            List<Integer> p8889 = pages(texts, CreditFormsTy2026PdfSmokeTest::is8889);
            assertEquals(1, p8889.size(), "Form 8889 is one page (cover sheet dropped)");
            Map<String, String> f = fieldsOn(doc, p8889);
            assertOnlyTestTins(f);
            assertEquals("900-00-1032", field(f, "Page1[0].f1_2[0]"), "SSN (rewritten to 9xx)");
            assertEquals("1", field(f, "Page1[0].c1_1[0]"), "1 self-only coverage");
            assertEquals(77000, amt(f, "Page1[0].f1_3[0]"), "2 own contributions");
            // Rev. Proc. 2025-19 §2.01 p. 2: self-only limit for 2026 "is $4,400".
            assertEquals(440000, amt(f, "Page1[0].f1_4[0]"), "3 self-only limit $4,400");
            assertEquals(440000, amt(f, "Page1[0].f1_9[0]"), "8 = 6 + 7");
            assertEquals(26000, amt(f, "Page1[0].f1_10[0]"), "9 employer contributions");
            assertEquals(26000, amt(f, "Page1[0].f1_12[0]"), "11 = 9 + 10");
            assertEquals(414000, amt(f, "Page1[0].f1_13[0]"), "12 = 8 - 11");
            assertEquals(77000, amt(f, "Page1[0].f1_14[0]"), "13 HSA deduction = smaller of 2 or 12");
            assertEquals("", field(f, "Page1[0].f1_20[0]"), "17b blank (unqualified distributions stop the return)");
            assertEquals("", field(f, "Page1[0].f1_24[0]"), "21 blank (testing-period income stops the return)");
            Map<String, String> sch1 = fieldsOn(
                    doc, pages(texts, t -> t.contains(DRAFT_MARK) && t.contains("Schedule 1 (Form 1040) 2026 Page 2")));
            assertEquals(77000, amt(sch1, "Page2[0].f2_03[0]"), "Schedule 1 line 13 = Form 8889 line 13");
        }
    }

    /**
     * #84. A Schedule C loss reduces Form 2441 earned income before the $0 floor. 2026 draft Instructions for Form
     * 2441 (https://www.irs.gov/pub/irs-dft/i2441--dft.pdf, SHA-256 prefix 7fdecfe193df4355), PDF p. 5, lines 4 and 5:
     * "Caution: You must reduce your earned income by any loss from self-employment." Item 4 includes nontaxable
     * combat pay only when elected. PDF p. 7, lines 18 and 19, use that same earned income and do not include
     * dependent care benefits shown on line 12. 2026 draft Form 2441 (SHA-256 prefix 67eca7567ce5ff06), line 6:
     * "If zero or less, enter -0-". 26 U.S.C. 21(d)(1)(B), 21(e)(1), and 32(c)(2).
     */
    @Test
    void scheduleCLossWithDependentCareBenefitsOrElectedCombatPayPrintsForm2441() throws Exception {
        // hoh-cdcc.json wages are $50,000 and line 4 is $50,000. A $4,000 Schedule C loss makes line 4 $46,000.
        Map<String, FactTypeWithItem> lossOnly = hohCdcc();
        scheduleC(lossOnly, "1000.00", "5000.00");
        assertFalse(boolFact(lossOnly, "/flowKnockoutScheduleCEarnedIncomeCredits"), "a loss alone does not stop");
        try (PDDocument doc = Loader.loadPDF(generate("hoh-cdcc-sch-c-loss.json", lossOnly))) {
            Map<String, String> f = form2441(doc);
            assertEquals(4600000, amt(f, "Page1[0].f1_28[0]"), "4 = 50,000 wages − 4,000 Schedule C loss");
            assertEquals(4600000, amt(f, "Page1[0].f1_29[0]"), "5 = line 4 (not MFJ)");
        }

        // Wages $2,000, Schedule C −$5,000, elected combat pay $6,000, box 10 $1,000.
        // Line 4 and line 18 are max(0, 2,000 − 5,000 + 6,000) = $3,000. Adding combat pay after the floor
        // would print $6,000. Line 18 does not include the $1,000 of benefits.
        Map<String, FactTypeWithItem> combat = hohCdcc();
        scheduleC(combat, "0.00", "5000.00");
        w2(combat, "/writableWages", "2000.00");
        w2(combat, "/writableCombatPay", "6000.00");
        w2(combat, "/writableDependentCareBenefits", "1000.00");
        // Unearned interest keeps a tax liability, so the combat-pay election is asked. Wages plus the
        // loss alone are below the head-of-household standard deduction.
        interest(combat, "40000.00");
        put(combat, "/cdccCombatPayElection", enumChoice("usePrimaryCombatPay"));
        put(combat, "/cdccCombatPayElectionForBenefits", enumChoice("usePrimaryCombatPay"));
        put(combat, "/writableCdccTotalQualifiedDependentCareExpenses", ScheduleATy2026PdfSmokeTest.dollar("4000.00"));
        put(combat, "/writablePrimaryFilerDependentCarePlanMaximum", ScheduleATy2026PdfSmokeTest.dollar("7500.00"));
        put(combat, "/writableHasCdccForfeitedCredits", ScheduleATy2026PdfSmokeTest.bool(false));
        assertFalse(boolFact(combat, "/flowKnockoutScheduleCEarnedIncomeCredits"), "elected combat pay does not stop");
        try (PDDocument doc = Loader.loadPDF(generate("hoh-cdcc-sch-c-combat.json", combat))) {
            Map<String, String> f = form2441(doc);
            assertEquals(300000, amt(f, "Page1[0].f1_28[0]"), "4 floors wages + elected combat pay + the loss");
            assertEquals(200000, amt(f, "Page1[0].f1_30[0]"), "6 = the $2,000 of expenses, below line 4");
            assertEquals(100000, amt(f, "Page2[0].f2_1[0]"), "12 box 10");
            assertEquals(300000, amt(f, "Page2[0].f2_7[0]"), "18 floors wages + elected combat pay + the loss");
            assertEquals(300000, amt(f, "Page2[0].f2_8[0]"), "19 = line 18 (not MFJ)");
        }

        // Wages $20,000, Schedule C −$5,000, box 10 $1,000. Line 18 is $15,000 and does not include the $1,000.
        // The $1,000 is excluded, so line 26 is $0 and line 4 stays $15,000. Interest keeps the exclusion complete.
        Map<String, FactTypeWithItem> benefits = hohCdcc();
        scheduleC(benefits, "0.00", "5000.00");
        w2(benefits, "/writableWages", "20000.00");
        w2(benefits, "/writableDependentCareBenefits", "1000.00");
        interest(benefits, "40000.00");
        put(benefits, "/writableCdccTotalQualifiedDependentCareExpenses", ScheduleATy2026PdfSmokeTest.dollar("4000.00"));
        put(benefits, "/writablePrimaryFilerDependentCarePlanMaximum", ScheduleATy2026PdfSmokeTest.dollar("7500.00"));
        put(benefits, "/writableHasCdccForfeitedCredits", ScheduleATy2026PdfSmokeTest.bool(false));
        assertFalse(
                boolFact(benefits, "/flowKnockoutScheduleCEarnedIncomeCredits"), "box 10 benefits do not stop");
        try (PDDocument doc = Loader.loadPDF(generate("hoh-cdcc-sch-c-benefits.json", benefits))) {
            Map<String, String> f = form2441(doc);
            assertEquals(1500000, amt(f, "Page1[0].f1_28[0]"), "4 = 20,000 − 5,000");
            assertEquals(100000, amt(f, "Page2[0].f2_1[0]"), "12 box 10");
            assertEquals(1500000, amt(f, "Page2[0].f2_7[0]"), "18 excludes line 12 benefits");
            assertEquals(1500000, amt(f, "Page2[0].f2_8[0]"), "19 = line 18 (not MFJ)");
            assertEquals(0, amt(f, "Page2[0].f2_15[0]"), "26 taxable benefits are $0");
        }

        // The same loss with a Form 2441 line 13 carryover still stops. Line 9b (Worksheet A) is a separate stop.
        Map<String, FactTypeWithItem> carryover = hohCdcc();
        scheduleC(carryover, "1000.00", "5000.00");
        put(carryover, "/hasCdccCarryoverAmountFromPriorTaxYear", ScheduleATy2026PdfSmokeTest.bool(true));
        put(carryover, "/writableCdccCarryoverAmountFromPriorTaxYear", ScheduleATy2026PdfSmokeTest.dollar("500.00"));
        assertTrue(boolFact(carryover, "/hasReportedCarryOverAmountFromPriorTaxYear"), "line 13 carryover");
        assertTrue(boolFact(carryover, "/flowKnockoutScheduleCEarnedIncomeCredits"), "line 13 carryover still stops");
    }

    private static Map<String, FactTypeWithItem> hohCdcc() throws Exception {
        return Ty2026PdfPackageTest.filedFromConnecticut(scenarioFactsWithCtcSsns("hoh-cdcc.json"));
    }

    private static final String HOH_FILER = "304ae232-4e05-4a26-8394-b583ef1c55aa";
    private static final String HOH_W2 = "8c559aec-9f61-444c-8a4c-e07d522ddf4a";
    private static final String HOH_BIZ = "b2441000-0000-4000-8000-000000000084";

    /** One primary-owned Schedule C on the single-expense path. Net is gross receipts minus expenses. */
    private static void scheduleC(Map<String, FactTypeWithItem> facts, String gross, String expenses) throws Exception {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("/hadSelfEmploymentIncome", ScheduleATy2026PdfSmokeTest.bool(true));
        m.put("/wantsQbiDeduction", ScheduleATy2026PdfSmokeTest.bool(false));
        m.put("/scheduleCBusinesses", ScheduleATy2026PdfSmokeTest.collection(HOH_BIZ));
        String b = "/scheduleCBusinesses/#" + HOH_BIZ + "/";
        m.put(b + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(HOH_FILER));
        m.put(b + "businessName", ScheduleATy2026PdfSmokeTest.string("Sample Services"));
        m.put(b + "writableGrossReceipts", ScheduleATy2026PdfSmokeTest.dollar(gross));
        m.put(b + "writableTotalExpenses", ScheduleATy2026PdfSmokeTest.dollar(expenses));
        ScheduleSETy2026PdfSmokeTest.qbiAnswers(m, HOH_BIZ);
        m.put(b + "materiallyParticipates", ScheduleATy2026PdfSmokeTest.bool(true));
        m.put(b + "allInvestmentAtRisk", ScheduleATy2026PdfSmokeTest.bool(true));
        m.put("/scheduleCBusinessesIsDone", ScheduleATy2026PdfSmokeTest.bool(true));
        overlay(facts, m);
    }

    private static void w2(Map<String, FactTypeWithItem> facts, String field, String dollars) throws Exception {
        put(facts, "/formW2s/#" + HOH_W2 + field, ScheduleATy2026PdfSmokeTest.dollar(dollars));
    }

    private static final String HOH_INT = "b2441000-0000-4000-8000-000000000085";

    /** Taxable interest that is not earned income, so Form 2441 lines 4 and 18 do not include it. */
    private static void interest(Map<String, FactTypeWithItem> facts, String dollars) throws Exception {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("/interestReports", ScheduleATy2026PdfSmokeTest.collection(HOH_INT));
        String p = "/interestReports/#" + HOH_INT + "/";
        m.put(p + "payer", ScheduleATy2026PdfSmokeTest.string("Example Savings Bank"));
        m.put(p + "filer", Form8959Form8960Ty2026PdfSmokeTest.collectionItem(HOH_FILER));
        m.put(p + "has1099", ScheduleATy2026PdfSmokeTest.bool(true));
        m.put(p + "writable1099Amount", ScheduleATy2026PdfSmokeTest.dollar(dollars));
        m.put(p + "writableInterestOnGovernmentBonds", ScheduleATy2026PdfSmokeTest.dollar("0.00"));
        m.put(p + "receivedAsNominee", ScheduleATy2026PdfSmokeTest.bool(false));
        m.put(p + "hasSeenLastAvailableScreen", ScheduleATy2026PdfSmokeTest.bool(true));
        m.put("/interestReportsIsDone", ScheduleATy2026PdfSmokeTest.bool(true));
        overlay(facts, m);
    }

    private static String enumChoice(String value) {
        return PaPit40ScheduleSpTy2026PdfSmokeTest.enumValue(value, "/combatPayOptions");
    }

    private static void put(Map<String, FactTypeWithItem> facts, String path, String json) throws Exception {
        facts.put(path, new ObjectMapper().readValue(json, FactTypeWithItem.class));
    }

    private static void overlay(Map<String, FactTypeWithItem> facts, Map<String, String> extra) throws Exception {
        for (var e : extra.entrySet()) {
            put(facts, e.getKey(), e.getValue());
        }
    }

    private static boolean boolFact(Map<String, FactTypeWithItem> facts, String path) throws Exception {
        var r = factGraphService().getGraph(facts).get(path);
        assertTrue(r.complete(), path + " complete");
        return Boolean.TRUE.equals(r.get());
    }

    private static Map<String, String> form2441(PDDocument doc) throws Exception {
        List<String> texts = pageTexts(doc);
        List<Integer> pages = pages(texts, CreditFormsTy2026PdfSmokeTest::is2441);
        assertEquals(2, pages.size(), "Form 2441 prints both pages");
        return fieldsOn(doc, pages);
    }

    /** Every field named in the four 2026 configurations exists in the committed draft it points at. */
    @Test
    void everyMappedFieldExistsInTheCommittedDraft() throws Exception {
        Map<String, String> drafts = Map.of(
                "IRS1040S8812", "f1040s8--dft.pdf",
                "IRS2441", "f2441--dft.pdf",
                "IRS8880", "f8880--dft.pdf",
                "IRS8889", "f8889--dft.pdf");
        for (var d : drafts.entrySet()) {
            String dir = "pdf/2026/" + d.getKey() + "/en/";
            Map<String, Object> config;
            try (InputStream in = new ClassPathResource(dir + "configuration.yml").getInputStream()) {
                config = new Yaml().load(in);
            }
            List<String> mapped = new ArrayList<>();
            collect("", (Map<?, ?>) config.get("form"), mapped);
            assertFalse(mapped.isEmpty(), d.getKey() + " maps fields");
            Set<String> inPdf = new HashSet<>();
            try (PDDocument doc = Loader.loadPDF(
                    new ClassPathResource(dir + d.getValue()).getInputStream().readAllBytes())) {
                for (PDField f : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
                    inPdf.add(f.getFullyQualifiedName());
                }
            }
            for (String name : mapped) {
                assertTrue(inPdf.contains(name), d.getKey() + " field exists in the draft: " + name);
            }
        }
    }

    private static void collect(String prefix, Map<?, ?> node, List<String> out) {
        for (var e : node.entrySet()) {
            String name = prefix.isEmpty() ? e.getKey().toString() : prefix + "." + e.getKey();
            if (e.getValue() instanceof Map<?, ?> m) {
                collect(name, m, out);
            } else {
                out.add(name);
            }
        }
    }
}
