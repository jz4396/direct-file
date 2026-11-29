package gov.irs.directfile.api.pdf;

import java.io.InputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.interactive.form.PDField;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.http.HttpStatus;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;
import gov.irs.directfile.api.loaders.service.FactGraphService;
import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;
import gov.irs.directfile.models.FactTypeWithItem;
import gov.irs.factgraph.Graph;
import gov.irs.factgraph.monads.Result;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Every PA and FL golden prints from its own facts, and every direct dollar line equals that fact
 * rounded half-up to whole dollars (#135). A mismatch names the profile, form, field, fact, printed
 * value and computed value. No field is skipped.
 */
class GoldenPaFlPrintTy2026Test {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final Pattern INDEXED =
            Pattern.compile("^(?<collection>.+)/\\[(?<index>\\d+)\\](?<suffix>/.*)$");
    private static final Pattern PARENS = Pattern.compile("^\\((.+)\\)$");
    private static final DateTimeFormatter MONTH_DAY = DateTimeFormatter.ofPattern("MM/dd", Locale.US);
    private static final Set<String> HEADLINES = Set.of("/agi", "/totalTax", "/overpayment", "/balanceDue");
    private static final List<String> PA_LINES = List.of("4", "5", "6");

    private static FactGraphService factGraphService;
    private static List<FormBytes> forms;
    private static Set<String> stateTemplates;
    private static int printPathCount;
    private static final List<String> fieldCounts = new ArrayList<>();

    @BeforeAll
    static void loadTemplates() throws Exception {
        factGraphService = CreditFormsTy2026PdfSmokeTest.factGraphService();
        var configured = new gov.irs.directfile.api.pdf.load.ConfiguredPdfLookup(
                new gov.irs.directfile.api.io.IOLocationService(null), pdfProperties().getConfiguredPdfs());
        forms = new ArrayList<>();
        Set<String> paths = new LinkedHashSet<>();
        List<String> names = new ArrayList<>();
        for (PdfTemplate template : PdfTemplate.templateList) {
            String name = template.getTemplateName();
            names.add(name);
            var blank = configured.getBlankPdfStream("2026", name, "en");
            PdfConfiguration config = blank.getConfig();
            byte[] bytes;
            try (InputStream in = blank.getBlankPDF()) {
                bytes = in.readAllBytes();
            }
            forms.add(new FormBytes(template, name, config, bytes));
            for (String path : config.getFactPathsForPdf()) {
                if (!FactEvaluationResult.isPseudoPath(path)) {
                    paths.add(FactEvaluationResult.collectionIndexToWildcard(path));
                }
            }
        }
        printPathCount = paths.size();
        int stateAt = names.indexOf("PA40");
        assertTrue(stateAt >= 0, "PA40 is in the template list");
        stateTemplates = new LinkedHashSet<>(names.subList(stateAt, names.size()));
    }

    @AfterAll
    static void reportCounts() {
        System.out.println("FACT_PATHS=" + PrintRefusingKnockouts.FACT_PATHS.size());
        System.out.println("publicPrintPaths=" + printPathCount);
        for (String line : fieldCounts) {
            System.out.println(line);
        }
    }

    static Stream<Arguments> profiles() throws Exception {
        JsonNode root;
        try (InputStream in = GoldenPaFlPrintTy2026Test.class.getClassLoader()
                .getResourceAsStream("golden-print/manifest.json")) {
            root = MAPPER.readTree(in);
        }
        List<Arguments> rows = new ArrayList<>();
        for (JsonNode row : root) {
            rows.add(Arguments.of(
                    row.get("profile").asText(),
                    row.get("residence").asText(),
                    row.get("facts").asText(),
                    row.path("expect").asText(""),
                    row.path("knockout").asText("")));
        }
        return rows.stream();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("profiles")
    void printsEveryDollarFromItsFact(
            String profile, String residence, String factsResource, String expect, String knockout) throws Exception {
        assertEquals(166, PrintRefusingKnockouts.FACT_PATHS.size(), "FACT_PATHS");
        Map<String, FactTypeWithItem> persisted;
        try (InputStream in = Thread.currentThread().getContextClassLoader().getResourceAsStream(factsResource)) {
            JsonNode root = MAPPER.readTree(in);
            persisted = MAPPER.convertValue(root.get("facts"), new TypeReference<>() {});
        }
        Graph graph = factGraphService.getGraph(persisted);
        if ("refused".equals(expect)) {
            SubmissionBlockingFactsResponseStatusException blocked = assertThrows(
                    SubmissionBlockingFactsResponseStatusException.class,
                    () -> ScheduleATy2026PdfSmokeTest.generatePublicPrintOf(factsResource),
                    profile);
            assertEquals(HttpStatus.BAD_REQUEST, blocked.getStatusCode(), profile);
            assertTrue(
                    blocked.getReason() != null && blocked.getReason().contains(knockout),
                    profile + " " + blocked.getReason());
            Result<Object> knockoutResult;
            try {
                knockoutResult = graph.get(knockout);
            } catch (RuntimeException e) {
                knockoutResult = null;
            }
            boolean completeFalse = knockoutResult != null
                    && knockoutResult.complete()
                    && Boolean.FALSE.equals(knockoutResult.get());
            if ("profileOFlQdcgK1".equals(profile)) {
                // Part II is yes and the K-1 list is empty, so this fact stays incomplete. Incomplete refuses too.
                assertTrue(!completeFalse, profile + " " + knockout + " is complete false: " + knockoutResult);
            } else {
                assertTrue(
                        knockoutResult != null
                                && knockoutResult.complete()
                                && Boolean.TRUE.equals(knockoutResult.get()),
                        profile + " " + knockout + " is " + knockoutResult);
            }
            fieldCounts.add(profile + " refused=" + knockout);
            return;
        }
        List<String> mismatches = new ArrayList<>();
        List<String> refused = PrintRefusingKnockouts.refusingPaths(graph);
        if (!refused.isEmpty()) {
            mismatches.add(profile + " refuses to print " + refused);
        }

        Integer publicPages = null;
        try {
            byte[] combined = ScheduleATy2026PdfSmokeTest.generatePublicPrintOf(factsResource);
            try (PDDocument doc = Loader.loadPDF(combined)) {
                publicPages = doc.getNumberOfPages();
            }
        } catch (Exception e) {
            mismatches.add(profile + " refuses to print: " + e.getMessage());
        }

        Set<String> paths = new LinkedHashSet<>();
        for (FormBytes form : forms) {
            for (String path : form.config.getFactPathsForPdf()) {
                if (!FactEvaluationResult.isPseudoPath(path)) {
                    paths.add(FactEvaluationResult.collectionIndexToWildcard(path));
                }
            }
        }
        FactEvaluationResult facts = factGraphService.extractFacts(paths, graph);
        int pages = 0;
        int checked = 0;
        for (FormBytes form : forms) {
            List<PDDocument> docs = form.template.generateDocuments(facts, form.bytes, form.config, PdfLanguages.EN);
            try {
                for (PDDocument doc : docs) {
                    pages += doc.getNumberOfPages();
                }
                boolean state = stateTemplates.contains(form.name);
                if ("fl".equals(residence) && state && !docs.isEmpty()) {
                    mismatches.add(mismatch(profile, form.name, "(package)", "", "", "state form in an FL package"));
                }
                checked += checkForm(profile, residence, form, facts, graph, docs, mismatches);
            } finally {
                for (PDDocument doc : docs) {
                    doc.close();
                }
            }
        }
        if (publicPages != null && pages != publicPages) {
            mismatches.add(profile + " public print has " + publicPages + " pages and the forms sum to " + pages);
        }
        if ("fl".equals(residence) && isTrue(graph, "/stateReturnComputed")) {
            mismatches.add(profile + " /stateReturnComputed is true");
        }
        fieldCounts.add(profile + " fieldsChecked=" + checked + " pages=" + publicPages);
        assertTrue(mismatches.isEmpty(), String.join("\n", mismatches));
    }

    private static int checkForm(
            String profile,
            String residence,
            FormBytes form,
            FactEvaluationResult facts,
            Graph graph,
            List<PDDocument> docs,
            List<String> mismatches) {
        if (!(form.template instanceof PdfForm)) {
            return 0;
        }
        int checked = 0;
        if (form.template instanceof Irs8949PdfForm) {
            checked += check8949(profile, form, facts, graph, docs, mismatches);
        } else if (form.config.getIncludeForEachCollectionFactPath() != null) {
            List<UUID> kept = keptItems(form, facts, graph);
            if (kept.size() != docs.size()) {
                mismatches.add(profile + " " + form.name + " produced " + docs.size()
                        + " documents for " + kept.size() + " included items");
            }
            int n = Math.min(kept.size(), docs.size());
            for (int i = 0; i < n; i++) {
                checked += checkDocument(profile, form, docs.get(i), kept.get(i), facts, graph, mismatches);
            }
        } else if (!docs.isEmpty()) {
            checked += checkDocument(profile, form, docs.get(0), null, facts, graph, mismatches);
        }
        if (!docs.isEmpty() && hasDirectDollar(form, facts, graph) && checked == 0) {
            mismatches.add(profile + " " + form.name + " is included and has a direct dollar mapping but checked no field");
        }
        if ("PA40".equals(form.name) && !docs.isEmpty()) {
            checkPa40(profile, residence, form, docs.get(0), graph, mismatches);
        }
        if ("IRS1040".equals(form.name) && !docs.isEmpty()) {
            checkHeadlines(profile, form, docs.get(0), graph, mismatches);
        }
        return checked;
    }

    /** includeForEach items PdfForm keeps: computePseudoFacts returns true, in collection order. */
    private static List<UUID> keptItems(FormBytes form, FactEvaluationResult facts, Graph graph) {
        List<UUID> ids = collectionIds(facts, graph, form.config.getIncludeForEachCollectionFactPath());
        List<UUID> kept = new ArrayList<>();
        PdfForm pdfForm = (PdfForm) form.template;
        for (UUID id : ids) {
            if (pdfForm.computePseudoFacts(facts, id, form.config)) {
                kept.add(id);
            }
        }
        return kept;
    }

    private static int check8949(
            String profile,
            FormBytes form,
            FactEvaluationResult facts,
            Graph graph,
            List<PDDocument> docs,
            List<String> mismatches) {
        List<UUID> ids = collectionIds(facts, graph, form.config.getIncludeForEachCollectionFactPath());
        List<Irs8949PdfForm.Page> pages = Irs8949PdfForm.pack(ids, id -> boxOf(facts, id));
        if (pages.size() != docs.size()) {
            mismatches.add(profile + " IRS8949 produced " + docs.size() + " documents for " + pages.size() + " pages");
        }
        int checked = 0;
        int n = Math.min(pages.size(), docs.size());
        for (int p = 0; p < n; p++) {
            List<UUID> pageIds = pages.get(p).ids();
            PDDocument doc = docs.get(p);
            for (Map.Entry<String, String> field : form.config.getMapPdfFieldsToFactExpressions().entrySet()) {
                if (Irs8949PdfForm.rowFieldName(field.getKey(), 1) == null) {
                    checked += checkOne(
                            profile, form.name, field.getKey(), field.getValue(), pageIds.get(0), doc, facts, graph, mismatches);
                } else {
                    for (int r = 0; r < pageIds.size(); r++) {
                        String name = Irs8949PdfForm.rowFieldName(field.getKey(), r + 1);
                        checked += checkOne(
                                profile, form.name, name, field.getValue(), pageIds.get(r), doc, facts, graph, mismatches);
                    }
                }
            }
        }
        return checked;
    }

    private static String boxOf(FactEvaluationResult facts, UUID id) {
        for (String box : Irs8949PdfForm.BOXES) {
            if (facts.getBoolean("/form8949Transactions/#" + id + "/printBox" + box)) {
                return box;
            }
        }
        return null;
    }

    private static int checkDocument(
            String profile,
            FormBytes form,
            PDDocument doc,
            UUID itemId,
            FactEvaluationResult facts,
            Graph graph,
            List<String> mismatches) {
        int checked = 0;
        for (Map.Entry<String, String> field : form.config.getMapPdfFieldsToFactExpressions().entrySet()) {
            checked += checkOne(profile, form.name, field.getKey(), field.getValue(), itemId, doc, facts, graph, mismatches);
        }
        return checked;
    }

    private static int checkOne(
            String profile,
            String form,
            String field,
            String expression,
            UUID itemId,
            PDDocument doc,
            FactEvaluationResult facts,
            Graph graph,
            List<String> mismatches) {
        if (!isDirectFactPath(expression)) {
            return 0;
        }
        String path = resolve(expression.trim(), itemId, facts, graph);
        // Only a resolved Dollar is in the line oracle. An indexed name or checkbox is not.
        if (path.indexOf('*') >= 0 || path.indexOf('[') >= 0) {
            return 0;
        }
        Optional<BigDecimal> amount = dollar(graph, path);
        if (amount.isEmpty()) {
            return 0;
        }
        BigDecimal rounded = amount.get().setScale(0, RoundingMode.HALF_UP);
        String printed = fieldValue(doc, field);
        compareDollar(profile, form, field, path, printed, rounded, mismatches);
        return 1;
    }

    private static void compareDollar(
            String profile,
            String form,
            String field,
            String path,
            String printed,
            BigDecimal rounded,
            List<String> mismatches) {
        String raw = printed == null ? "" : printed.trim();
        if (rounded.signum() == 0 && (raw.isEmpty() || raw.equals("Off") || isZero(raw))) {
            return;
        }
        if (raw.isEmpty() || raw.equals("Off")) {
            mismatches.add(mismatch(profile, form, field, path, raw, rounded.toPlainString()));
            return;
        }
        BigDecimal parsed;
        try {
            parsed = normalize(raw);
        } catch (NumberFormatException e) {
            mismatches.add(mismatch(profile, form, field, path, raw, rounded.toPlainString()));
            return;
        }
        if (parsed.compareTo(rounded) != 0) {
            mismatches.add(mismatch(profile, form, field, path, raw, rounded.toPlainString()));
        }
    }

    private static void checkHeadlines(String profile, FormBytes form, PDDocument doc, Graph graph, List<String> mismatches) {
        for (Map.Entry<String, String> field : form.config.getMapPdfFieldsToFactExpressions().entrySet()) {
            if (!HEADLINES.contains(field.getValue())) {
                continue;
            }
            Optional<BigDecimal> amount = dollar(graph, field.getValue());
            if (amount.isEmpty()) {
                mismatches.add(mismatch(profile, "IRS1040", field.getKey(), field.getValue(), "", "headline incomplete"));
                continue;
            }
            BigDecimal rounded = amount.get().setScale(0, RoundingMode.HALF_UP);
            compareDollar(profile, "IRS1040 headline", field.getKey(), field.getValue(), fieldValue(doc, field.getKey()), rounded, mismatches);
        }
    }

    private static void checkPa40(
            String profile, String residence, FormBytes form, PDDocument doc, Graph graph, List<String> mismatches) {
        boolean married = isTrue(graph, "/isMarried");
        boolean joint = isTrue(graph, "/isFilingStatusMFJ");
        String status = married ? (joint ? "2" : "3") : "1";
        expectField(profile, form, doc, "~pa40FilingStatus", "/isMarried", status, mismatches);
        boolean partYear = "paPartYear".equals(residence);
        expectField(profile, form, doc, "~pa40Residency", "/stateReturnIsPaPartYear", partYear ? "3" : "1", mismatches);
        // No fact stores the residency window. Pa40PdfForm derives it from the move date and MovedOut.
        String[] window = partYearWindow(graph, partYear);
        expectField(profile, form, doc, "~pa40PartYearFrom", "/paPartYearMoveDate", window[0], mismatches);
        expectField(profile, form, doc, "~pa40PartYearTo", "/paPartYearMoveDate", window[1], mismatches);
        for (String line : PA_LINES) {
            checkPaAmount(profile, form, doc, graph, "~pa40Line" + line, "/paLine" + line, "~pa40Line" + line + "Loss", mismatches);
        }
        checkPaAmount(profile, form, doc, graph, "~pa40Line15", "/paLine15", null, mismatches);
        checkPaAmount(profile, form, doc, graph, "~pa40Line18", "/paLine18", null, mismatches);
        String spouse = fieldByExpression(form, doc, "~pa40SpouseSsn");
        if (married) {
            String tin = digits(text(graph, "/secondaryFiler/tin"));
            if (!digits(spouse).equals(tin) || tin.isEmpty()) {
                mismatches.add(mismatch(profile, "PA40", "~pa40SpouseSsn", "/secondaryFiler/tin", spouse, tin));
            }
        } else if (!spouse.isEmpty() && !spouse.equals("Off")) {
            mismatches.add(mismatch(profile, "PA40", "~pa40SpouseSsn", "/isMarried", spouse, ""));
        }
    }

    private static void checkPaAmount(
            String profile,
            FormBytes form,
            PDDocument doc,
            Graph graph,
            String pseudo,
            String fact,
            String lossPseudo,
            List<String> mismatches) {
        Optional<BigDecimal> amount = dollar(graph, fact);
        String printed = fieldByExpression(form, doc, pseudo);
        if (amount.isEmpty()) {
            if (!printed.isEmpty()) {
                mismatches.add(mismatch(profile, "PA40", pseudo, fact, printed, ""));
            }
            return;
        }
        BigDecimal rounded = amount.get().setScale(0, RoundingMode.HALF_UP);
        BigDecimal shown = rounded.abs();
        if (shown.signum() == 0) {
            if (!(printed.isEmpty() || isZero(printed))) {
                mismatches.add(mismatch(profile, "PA40", pseudo, fact, printed, "0"));
            }
        } else {
            try {
                if (printed.isEmpty() || normalize(printed).compareTo(shown) != 0) {
                    mismatches.add(mismatch(profile, "PA40", pseudo, fact, printed, shown.toPlainString()));
                }
            } catch (NumberFormatException e) {
                mismatches.add(mismatch(profile, "PA40", pseudo, fact, printed, shown.toPlainString()));
            }
        }
        if (lossPseudo != null) {
            boolean loss = rounded.signum() < 0;
            String oval = fieldByExpression(form, doc, lossPseudo);
            boolean checked = !oval.isEmpty() && !oval.equals("Off");
            if (checked != loss) {
                mismatches.add(mismatch(profile, "PA40", lossPseudo, fact, oval, loss ? "loss" : "not a loss"));
            }
        }
    }

    private static void expectField(
            String profile,
            FormBytes form,
            PDDocument doc,
            String pseudo,
            String fact,
            String expected,
            List<String> mismatches) {
        String printed = fieldByExpression(form, doc, pseudo);
        if (!printed.equals(expected)) {
            mismatches.add(mismatch(profile, "PA40", pseudo, fact, printed, expected));
        }
    }

    private static boolean hasDirectDollar(FormBytes form, FactEvaluationResult facts, Graph graph) {
        UUID sample = null;
        if (form.config.getIncludeForEachCollectionFactPath() != null) {
            List<UUID> ids = collectionIds(facts, graph, form.config.getIncludeForEachCollectionFactPath());
            if (!ids.isEmpty()) {
                sample = ids.get(0);
            }
        }
        for (String expression : form.config.getMapPdfFieldsToFactExpressions().values()) {
            if (!isDirectFactPath(expression)) {
                continue;
            }
            String path = resolve(expression.trim(), sample, facts, graph);
            if (path.indexOf('*') >= 0 || path.indexOf('[') >= 0) {
                continue;
            }
            if (dollar(graph, path).isPresent()) {
                return true;
            }
        }
        return false;
    }

    private static boolean isDirectFactPath(String expression) {
        if (expression == null) {
            return false;
        }
        String text = expression.trim();
        return text.startsWith("/") && text.indexOf(' ') < 0 && text.indexOf('~') < 0;
    }

    private static String resolve(String expression, UUID itemId, FactEvaluationResult facts, Graph graph) {
        String path = itemId == null ? expression : expression.replace("*", "#" + itemId);
        Matcher matcher = INDEXED.matcher(path);
        if (!matcher.matches()) {
            return path;
        }
        List<UUID> ids = collectionIds(facts, graph, matcher.group("collection"));
        int index = Integer.parseInt(matcher.group("index"));
        if (index < 0 || index >= ids.size()) {
            return path;
        }
        return matcher.group("collection") + "/#" + ids.get(index) + matcher.group("suffix");
    }

    @SuppressWarnings("unchecked")
    private static List<UUID> collectionIds(FactEvaluationResult facts, Graph graph, String collectionPath) {
        if (collectionPath == null) {
            return List.of();
        }
        Optional<Object> opt = facts.getOptional(collectionPath);
        if (opt.isPresent() && opt.get() instanceof List<?> list) {
            return (List<UUID>) list;
        }
        try {
            Result<Object> result = graph.get(collectionPath);
            if (result.complete() && result.get() instanceof gov.irs.factgraph.types.Collection collection) {
                return scala.jdk.CollectionConverters.SeqHasAsJava(collection.items().toSeq())
                        .asJava();
            }
        } catch (RuntimeException e) {
            return List.of();
        }
        return List.of();
    }

    private static Optional<BigDecimal> dollar(Graph graph, String path) {
        try {
            Result<Object> result = graph.get(path);
            if (!result.complete() || !(result.get() instanceof scala.math.BigDecimal amount)) {
                return Optional.empty();
            }
            return Optional.of(amount.bigDecimal());
        } catch (RuntimeException e) {
            return Optional.empty();
        }
    }

    private static boolean isTrue(Graph graph, String path) {
        try {
            Result<Object> result = graph.get(path);
            return result.complete() && Boolean.TRUE.equals(result.get());
        } catch (RuntimeException e) {
            return false;
        }
    }

    private static String text(Graph graph, String path) {
        try {
            Result<Object> result = graph.get(path);
            if (!result.complete() || result.get() == null) {
                return "";
            }
            return result.get().toString().trim();
        } catch (RuntimeException e) {
            return "";
        }
    }

    /**
     * Moved out of PA: 01/01 through the day before {@code /paPartYearMoveDate}. Moved in: that date through 12/31.
     * Full-year leaves both boxes blank.
     */
    private static String[] partYearWindow(Graph graph, boolean partYear) {
        if (!partYear) {
            return new String[] {"", ""};
        }
        try {
            Result<Object> result = graph.get("/paPartYearMoveDate");
            if (result.complete() && result.get() instanceof gov.irs.factgraph.types.Day value) {
                java.time.LocalDate move = value.getDate();
                if (isTrue(graph, "/paPartYearMovedOut")) {
                    return new String[] {"01/01", move.minusDays(1).format(MONTH_DAY)};
                }
                return new String[] {move.format(MONTH_DAY), "12/31"};
            }
        } catch (RuntimeException e) {
            return new String[] {"", ""};
        }
        return new String[] {"", ""};
    }

    private static String fieldByExpression(FormBytes form, PDDocument doc, String expression) {
        for (Map.Entry<String, String> field : form.config.getMapPdfFieldsToFactExpressions().entrySet()) {
            if (expression.equals(field.getValue().trim())) {
                return fieldValue(doc, field.getKey());
            }
        }
        return "";
    }

    private static String fieldValue(PDDocument doc, String name) {
        if (doc.getDocumentCatalog().getAcroForm() == null || name == null) {
            return "";
        }
        PDField exact = doc.getDocumentCatalog().getAcroForm().getField(name);
        if (exact != null) {
            String value = exact.getValueAsString();
            return value == null ? "" : value.trim();
        }
        String found = null;
        for (PDField field : doc.getDocumentCatalog().getAcroForm().getFieldTree()) {
            String qualified = field.getFullyQualifiedName();
            if (qualified.equals(name) || qualified.endsWith("." + name)) {
                found = field.getValueAsString();
            }
        }
        return found == null ? "" : found.trim();
    }

    private static BigDecimal normalize(String raw) {
        String text = raw.replace(",", "").replace("$", "").trim();
        Matcher paren = PARENS.matcher(text);
        if (paren.matches()) {
            text = "-" + paren.group(1);
        }
        return new BigDecimal(text);
    }

    private static boolean isZero(String raw) {
        try {
            return normalize(raw).compareTo(BigDecimal.ZERO) == 0;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    private static String digits(String value) {
        return value == null ? "" : value.replaceAll("[^0-9]", "");
    }

    private static String mismatch(String profile, String form, String field, String path, String printed, String computed) {
        return profile + " form=" + form + " field=" + field + " path=" + path + " printed=" + printed + " fact="
                + computed;
    }

    private static gov.irs.directfile.api.config.PdfServiceProperties pdfProperties() throws Exception {
        var env = new org.springframework.core.env.StandardEnvironment();
        for (org.springframework.core.env.PropertySource<?> source : new org.springframework.boot.env.YamlPropertySourceLoader()
                .load("app", new org.springframework.core.io.ClassPathResource("application.yaml"))) {
            env.getPropertySources().addLast(source);
        }
        return org.springframework.boot.context.properties.bind.Binder.get(env)
                .bind("direct-file.pdfs", gov.irs.directfile.api.config.PdfServiceProperties.class)
                .get();
    }

    private record FormBytes(PdfTemplate template, String name, PdfConfiguration config, byte[] bytes) {}
}
