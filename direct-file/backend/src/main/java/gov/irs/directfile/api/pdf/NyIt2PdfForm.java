package gov.irs.directfile.api.pdf;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.apache.pdfbox.pdmodel.PDDocument;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 12: 2025 Form IT-2 used as the interim template. Page 1 holds two W-2 records. A return with three or
 * more W-2s gets another copy of the form. Box 15a has no AcroForm field; the form preprints NY. Page 2 is the
 * instruction back and is kept with the official file.
 */
class NyIt2PdfForm extends PdfForm {
    static final String PREFIX = "~nyit2";

    NyIt2PdfForm(final String templateName) {
        super(templateName);
    }

    @Override
    public List<PDDocument> generateDocuments(
            final FactEvaluationResult facts,
            final byte[] pdfTemplateBytes,
            final PdfConfiguration pdfConfig,
            final PdfLanguages language)
            throws PdfCreationException {
        final List<PDDocument> results = new ArrayList<>();
        if (!facts.getBoolean("/stateReturnIsNy")) {
            return results;
        }
        @SuppressWarnings("unchecked")
        final List<UUID> ids = (List<UUID>) facts.getOptional("/formW2s").orElse(List.of());
        final int copies = Math.max(1, (ids.size() + 1) / 2);
        try {
            for (int copy = 0; copy < copies; copy++) {
                final UUID first = copy * 2 < ids.size() ? ids.get(copy * 2) : null;
                final UUID second = copy * 2 + 1 < ids.size() ? ids.get(copy * 2 + 1) : null;
                fillRecord(facts, first, PREFIX);
                fillRecord(facts, second, PREFIX + "b");
                // The caller closes the documents this method returns.
                @SuppressWarnings("PMD.CloseResource")
                final PDDocument document = loadTemplate(pdfTemplateBytes);
                populateFormFields(
                        document.getDocumentCatalog().getAcroForm(),
                        pdfConfig.getMapPdfFieldsToFactExpressions(),
                        facts,
                        language,
                        null,
                        fieldsToFitToWidth(pdfConfig));
                skipLeadingPages(document, pdfConfig);
                skipTrailingPages(document, pdfConfig);
                afterFieldsFilled(document, facts);
                results.add(document);
            }
        } catch (IOException e) {
            throw new PdfCreationException("Could not load PDF form template input stream", e);
        }
        return results;
    }

    private static void fillRecord(final FactEvaluationResult facts, final UUID id, final String prefix) {
        if (id == null) {
            for (String key : List.of(
                    "Ssn", "Ein", "Name", "Street", "City", "State", "Zip", "Wages", "Box10", "Box11", "StateWages",
                    "Withheld", "Statutory", "Retirement", "Sick")) {
                facts.put(prefix + key, "");
            }
            return;
        }
        final String base = "/formW2s/#" + id;
        facts.put(prefix + "Ssn", text(facts, base + "/tin"));
        facts.put(prefix + "Ein", text(facts, base + "/ein"));
        facts.put(prefix + "Name", text(facts, base + "/employerName"));
        final Optional<Object> address = facts.getOptional(base + "/employerAddress");
        if (address.isPresent() && address.get() instanceof gov.irs.factgraph.types.Address a) {
            final String line2 = a.streetAddressLine2() == null ? "" : a.streetAddressLine2();
            final String street = (nullToEmpty(a.streetAddress()) + (line2.isEmpty() ? "" : " " + line2)).trim();
            facts.put(prefix + "Street", street);
            facts.put(prefix + "City", nullToEmpty(a.city()));
            facts.put(prefix + "State", nullToEmpty(a.stateOrProvence()));
            facts.put(prefix + "Zip", nullToEmpty(a.postalCode()));
        } else {
            facts.put(prefix + "Street", "");
            facts.put(prefix + "City", "");
            facts.put(prefix + "State", "");
            facts.put(prefix + "Zip", "");
        }
        facts.put(prefix + "Wages", whole(facts, base + "/writableWages"));
        facts.put(prefix + "Box10", whole(facts, base + "/dependentCareBenefits"));
        facts.put(prefix + "Box11", whole(facts, base + "/nonQualifiedPlans"));
        facts.put(prefix + "StateWages", whole(facts, base + "/writableStateWages"));
        facts.put(prefix + "Withheld", whole(facts, base + "/writableStateWithholding"));
        facts.put(prefix + "Statutory", yes(facts, base + "/statutoryEmployee"));
        facts.put(prefix + "Retirement", yes(facts, base + "/retirementPlan"));
        facts.put(prefix + "Sick", yes(facts, base + "/thirdPartySickPay"));
        // Box 15a is preprinted "NY" and has no AcroForm field.
    }

    private static String whole(final FactEvaluationResult facts, final String path) {
        final Optional<Object> opt = facts.getOptional(path);
        if (opt.isPresent() && opt.get() instanceof scala.math.BigDecimal amount) {
            return amount.bigDecimal().setScale(0, RoundingMode.HALF_UP).toPlainString();
        }
        return "";
    }

    private static String yes(final FactEvaluationResult facts, final String path) {
        return Boolean.TRUE.equals(facts.getOptional(path).orElse(null)) ? "Yes" : "";
    }

    private static String text(final FactEvaluationResult facts, final String path) {
        return facts.getOptional(path).map(Object::toString).orElse("").trim();
    }

    private static String nullToEmpty(final String value) {
        return value == null ? "" : value;
    }
}
