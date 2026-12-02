package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 13: 2025 Form 1040ME used as the interim template for tax year 2026. The published form is already
 * fillable, so the committed file is the untouched download. Amounts are whole dollars with no commas. The preprinted
 * year still says 2025, and line 18 still prints the prior exemption multiplier. The head-of-household oval's export
 * value is {@code Qualifying widow(er)}; that is the fourth oval on the form.
 */
class Me1040MePdfForm extends PdfForm {
    static final String PREFIX = "~me";
    static final String STATUS_SINGLE = "Single";
    static final String STATUS_JOINT = "Married filing jointly";
    /** The published field spells "separately" this way. */
    static final String STATUS_SEPARATE = "Married filing seperately";
    /** Fourth oval, printed as Head of household. The export value is mislabeled. */
    static final String STATUS_HOH = "Qualifying widow(er)";
    static final String STATUS_QSS = "Qualifying surviving spouse";
    static final String RESIDENT = "Resident";
    static final String STANDARD = "Standard";
    private static final BigDecimal ONE_EXEMPTION = new BigDecimal("5300");
    private static final BigDecimal TWO_EXEMPTIONS = new BigDecimal("10600");

    Me1040MePdfForm(final String templateName) {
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

    /** Whole dollars, half up, no grouping. The form says not to enter decimals. */
    static String wholeDollars(final BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP).toPlainString();
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        final String status = enumValue(facts, "/filingStatus");
        final boolean joint = "marriedFilingJointly".equals(status);
        facts.put(PREFIX + "Status", statusExport(status));
        facts.put(PREFIX + "Residency", "fullYear".equals(enumValue(facts, "/meResidencyStatus")) ? RESIDENT : "");
        facts.put(PREFIX + "Standard", STANDARD);
        facts.put(PREFIX + "Line17a", Boolean.FALSE);
        facts.put(PREFIX + "Age65", flag(facts, "/primaryFiler/age65OrOlder"));
        facts.put(PREFIX + "Blind", flag(facts, "/primaryFiler/isBlind"));
        facts.put(PREFIX + "SpouseAge65", joint && flag(facts, "/secondaryFiler/age65OrOlder"));
        facts.put(PREFIX + "SpouseBlind", joint && flag(facts, "/secondaryFiler/isBlind"));
        facts.put(PREFIX + "ExemptionCount", exemptionCount(facts));
        facts.put(PREFIX + "DependentCount", "0");
        facts.put(PREFIX + "Mi", initial(text(facts, "/primaryFiler/writableMiddleInitial")));
        facts.put(
                PREFIX + "NameLine",
                (text(facts, "/primaryFiler/firstName") + " " + text(facts, "/primaryFiler/lastName")).trim());
        putAddress(facts);
        facts.put(PREFIX + "SpouseMi", joint ? initial(text(facts, "/secondaryFiler/writableMiddleInitial")) : "");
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

    /** Line 13 is the filer exemption count. Line 18 is $0, $5,300, or $10,600. */
    private static String exemptionCount(final FactEvaluationResult facts) {
        final Optional<Object> line = facts.getOptional("/meLine18");
        if (line.isPresent() && line.get() instanceof scala.math.BigDecimal amount) {
            final BigDecimal dollars = amount.bigDecimal().setScale(0, RoundingMode.HALF_UP);
            if (dollars.compareTo(TWO_EXEMPTIONS) == 0) {
                return "2";
            }
            if (dollars.compareTo(ONE_EXEMPTION) == 0) {
                return "1";
            }
        }
        return "0";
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
