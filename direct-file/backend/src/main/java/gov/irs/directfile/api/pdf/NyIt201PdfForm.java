package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 12: 2025 Form IT-201 used as the interim template for tax year 2026. The published form is already
 * fillable, so the committed file is the untouched download. Amounts are whole dollars. The preprinted year still
 * says 2025. Lines 47 through 58 stay blank.
 */
class NyIt201PdfForm extends PdfForm {
    static final String PREFIX = "~ny";
    /** The vendor radio's on-value uses U+6060 where an apostrophe belongs. PDFBox matches that export value. */
    static final String STATUS_SINGLE = "1 Single";
    static final String STATUS_JOINT =
            "2 Married Filing Joint Return (enter spouse\u6060s social security number above)";

    NyIt201PdfForm(final String templateName) {
        super(templateName);
    }

    @Override
    protected Object evaluateToken(
            final String token,
            final String fieldValue,
            final String pdfFieldName,
            final FactEvaluationResult facts,
            final PdfLanguages language,
            final UUID collectionItemId) {
        String path = token.trim();
        if (collectionItemId != null) {
            path = path.replace("*", "#" + collectionItemId);
        }
        if (factPathRegEx.matcher(path).matches()) {
            final Optional<Object> opt = facts.getOptional(path);
            if (opt.isPresent() && opt.get() instanceof scala.math.BigDecimal amount) {
                return wholeDollars(amount.bigDecimal());
            }
        }
        return super.evaluateToken(token, fieldValue, pdfFieldName, facts, language, collectionItemId);
    }

    /** Whole dollars, half up, no grouping. ".00" is preprinted on the form. */
    static String wholeDollars(final BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP).toPlainString();
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        final String status = enumValue(facts, "/filingStatus");
        final boolean joint = "marriedFilingJointly".equals(status);
        facts.put(PREFIX + "Status", "single".equals(status) ? STATUS_SINGLE : joint ? STATUS_JOINT : "");
        facts.put(PREFIX + "No", "no");
        facts.put(PREFIX + "Standard", "Standard");
        final boolean foreign = Boolean.TRUE.equals(facts.getOptional("/nyHasForeignAccount").orElse(null));
        facts.put(PREFIX + "Foreign", foreign ? "yes" : "no");
        facts.put(PREFIX + "Mi", initial(text(facts, "/primaryFiler/writableMiddleInitial")));
        putAddress(facts, "/address", "");
        if (joint) {
            facts.put(PREFIX + "SpouseMi", initial(text(facts, "/secondaryFiler/writableMiddleInitial")));
        } else {
            facts.put(PREFIX + "SpouseMi", "");
        }
        return true;
    }

    private static void putAddress(final FactEvaluationResult facts, final String path, final String prefix) {
        final Optional<Object> address = facts.getOptional(path);
        if (address.isPresent() && address.get() instanceof gov.irs.factgraph.types.Address a) {
            facts.put(PREFIX + prefix + "Street", nullToEmpty(a.streetAddress()));
            facts.put(PREFIX + prefix + "Apt", nullToEmpty(a.streetAddressLine2()));
            facts.put(PREFIX + prefix + "City", nullToEmpty(a.city()));
            facts.put(PREFIX + prefix + "State", nullToEmpty(a.stateOrProvence()));
            facts.put(PREFIX + prefix + "Zip", nullToEmpty(a.postalCode()));
        } else {
            facts.put(PREFIX + prefix + "Street", "");
            facts.put(PREFIX + prefix + "Apt", "");
            facts.put(PREFIX + prefix + "City", "");
            facts.put(PREFIX + prefix + "State", "");
            facts.put(PREFIX + prefix + "Zip", "");
        }
    }

    private static String initial(final String value) {
        String trimmed = value.trim();
        return trimmed.isEmpty() ? "" : trimmed.substring(0, 1);
    }

    private static String text(final FactEvaluationResult facts, final String path) {
        return facts.getOptional(path).map(v -> v.toString().trim()).orElse("");
    }

    private static String nullToEmpty(final String value) {
        return value == null ? "" : value;
    }

    private static String enumValue(final FactEvaluationResult facts, final String path) {
        final Optional<Object> opt = facts.getOptional(path);
        if (opt.isPresent()
                && opt.get() instanceof gov.irs.factgraph.types.Enum e
                && e.value().isDefined()) {
            return e.value().get();
        }
        return "";
    }
}
