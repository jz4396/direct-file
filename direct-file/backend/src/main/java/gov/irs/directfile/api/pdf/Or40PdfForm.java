package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 14: 2025 Form OR-40 used as the interim template for tax year 2026. The published form is already
 * fillable, so the committed file is the untouched download. Amounts are whole dollars with no commas. The preprinted
 * year still says 2025, and the preprinted standard deduction and exemption credit still show the 2025 figures.
 * Filing status is the radio {@code or-40_p1_33}. Choice1 through Choice5 are single, joint, separate, head of
 * household, and qualifying surviving spouse.
 */
class Or40PdfForm extends PdfForm {
    static final String PREFIX = "~or";
    static final String STATUS_SINGLE = "Choice1";
    static final String STATUS_JOINT = "Choice2";
    static final String STATUS_SEPARATE = "Choice3";
    static final String STATUS_HOH = "Choice4";
    static final String STATUS_QSS = "Choice5";

    Or40PdfForm(final String templateName) {
        super(templateName);
        this.shouldRemoveTinDashes = true;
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

    /** Whole dollars, half up, no grouping. */
    static String wholeDollars(final BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP).toPlainString();
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        final String status = enumValue(facts, "/filingStatus");
        final boolean joint = "marriedFilingJointly".equals(status);
        facts.put(PREFIX + "Status", statusExport(status));
        facts.put(PREFIX + "Mi", initial(text(facts, "/primaryFiler/writableMiddleInitial")));
        facts.put(PREFIX + "SpouseMi", joint ? initial(text(facts, "/secondaryFiler/writableMiddleInitial")) : "");
        facts.put(PREFIX + "YouCount", count(facts, "/orExemptionYourself"));
        facts.put(PREFIX + "SpouseCount", count(facts, "/orExemptionSpouse"));
        facts.put(PREFIX + "DepCount", "0");
        facts.put(PREFIX + "DisabledDepCount", "0");
        facts.put(PREFIX + "TotalCount", count(facts, "/orExemptionTotal"));
        facts.put(PREFIX + "YouRegular", "1".equals(count(facts, "/orExemptionYourself")));
        facts.put(PREFIX + "YouClaimed", flag(facts, "/primaryFiler/canBeClaimed"));
        facts.put(PREFIX + "SpouseRegular", "1".equals(count(facts, "/orExemptionSpouse")));
        facts.put(PREFIX + "SpouseClaimed", joint && flag(facts, "/secondaryFiler/canBeClaimed"));
        facts.put(PREFIX + "Age65", flag(facts, "/primaryFiler/age65OrOlder"));
        facts.put(PREFIX + "Blind", flag(facts, "/primaryFiler/isBlind"));
        facts.put(PREFIX + "SpouseAge65", joint && flag(facts, "/secondaryFiler/age65OrOlder"));
        facts.put(PREFIX + "SpouseBlind", joint && flag(facts, "/secondaryFiler/isBlind"));
        putAddress(facts);
        return true;
    }

    private static String statusExport(final String status) {
        return switch (status) {
            case "single" -> STATUS_SINGLE;
            case "marriedFilingJointly" -> STATUS_JOINT;
            case "marriedFilingSeparately" -> STATUS_SEPARATE;
            case "headOfHousehold" -> STATUS_HOH;
            case "qualifiedSurvivingSpouse" -> STATUS_QSS;
            default -> "";
        };
    }

    private static String count(final FactEvaluationResult facts, final String path) {
        final Optional<Object> opt = facts.getOptional(path);
        if (opt.isEmpty()) {
            return "0";
        }
        final Object value = opt.get();
        if (value instanceof Number number) {
            return Integer.toString(number.intValue());
        }
        final String text = value.toString().trim();
        return text.isEmpty() ? "0" : text;
    }

    private static void putAddress(final FactEvaluationResult facts) {
        final Optional<Object> address = facts.getOptional("/address");
        if (address.isPresent() && address.get() instanceof gov.irs.factgraph.types.Address a) {
            facts.put(PREFIX + "Street", nullToEmpty(a.streetAddress()));
            facts.put(PREFIX + "City", nullToEmpty(a.city()));
            facts.put(PREFIX + "State", nullToEmpty(a.stateOrProvence()));
            facts.put(PREFIX + "Zip", nullToEmpty(a.postalCode()));
        } else {
            facts.put(PREFIX + "Street", "");
            facts.put(PREFIX + "City", "");
            facts.put(PREFIX + "State", "");
            facts.put(PREFIX + "Zip", "");
        }
    }

    private static boolean flag(final FactEvaluationResult facts, final String path) {
        return Boolean.TRUE.equals(facts.getOptional(path).orElse(null));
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
