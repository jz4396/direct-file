package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 15: 2025 LDR Form IT-540-WEB-BC used as the interim template for tax year 2026. The form is fillable.
 * Amounts are tax year 2026. Whole dollars, no commas. Zero is printed as {@code 0}. Filing status is the number the
 * form prints in FILSTA: 1 single, 2 married filing jointly, 4 head of household, 5 qualified surviving spouse.
 */
class It540PdfForm extends PdfForm {
    static final String PREFIX = "~it540";

    It540PdfForm(final String templateName) {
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

    /** Whole dollars with no grouping. IT-540 amount boxes do not use commas. */
    static String wholeDollars(final BigDecimal amount) {
        final DecimalFormat format = new DecimalFormat("0", DecimalFormatSymbols.getInstance(Locale.US));
        format.setRoundingMode(RoundingMode.HALF_UP);
        return format.format(amount);
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        facts.put(PREFIX + "First", text(facts, "/primaryFiler/firstName"));
        facts.put(PREFIX + "Middle", initial(facts, "/primaryFiler/writableMiddleInitial"));
        final String last = text(facts, "/primaryFiler/lastName");
        facts.put(PREFIX + "Last", last);
        facts.put(PREFIX + "Last4", last.length() <= 4 ? last : last.substring(0, 4));
        facts.put(PREFIX + "Status", filingStatusNumber(enumValue(facts, "/filingStatus")));
        facts.put(PREFIX + "UseNo", "no");

        final String status = enumValue(facts, "/filingStatus");
        final boolean joint = "marriedFilingJointly".equals(status);
        if (joint) {
            facts.put(PREFIX + "SpouseFirst", text(facts, "/secondaryFiler/firstName"));
            facts.put(PREFIX + "SpouseMiddle", initial(facts, "/secondaryFiler/writableMiddleInitial"));
            facts.put(PREFIX + "SpouseLast", text(facts, "/secondaryFiler/lastName"));
            facts.put(PREFIX + "SpouseSsn", text(facts, "/secondaryFiler/tin").replace("-", ""));
        } else {
            for (String box : new String[] {"SpouseFirst", "SpouseMiddle", "SpouseLast", "SpouseSsn"}) {
                facts.put(PREFIX + box, "");
            }
        }

        final Optional<Object> address = facts.getOptional("/address");
        if (address.isPresent() && address.get() instanceof gov.irs.factgraph.types.Address a) {
            facts.put(PREFIX + "Street", nullToEmpty(a.streetAddress()));
            facts.put(PREFIX + "City", nullToEmpty(a.city()));
            facts.put(PREFIX + "State", nullToEmpty(a.stateOrProvence()));
            final String zip = nullToEmpty(a.postalCode()).replaceAll("[^0-9]", "");
            facts.put(PREFIX + "Zip", zip.length() > 5 ? zip.substring(0, 5) : zip);
        } else {
            for (String box : new String[] {"Street", "City", "State", "Zip"}) {
                facts.put(PREFIX + box, "");
            }
        }

        final Optional<Object> phone = facts.getOptional("/phone");
        if (phone.isPresent() && phone.get() instanceof gov.irs.factgraph.types.UsPhoneNumber p) {
            facts.put(PREFIX + "Phone", p.areaCode() + p.officeCode() + p.lineNumber());
        } else {
            facts.put(PREFIX + "Phone", "");
        }
        return true;
    }

    /** Numbers printed in the 2025 IT-540 filing-status box. */
    static String filingStatusNumber(final String status) {
        return switch (status) {
            case "single" -> "1";
            case "marriedFilingJointly" -> "2";
            case "marriedFilingSeparately" -> "3";
            case "headOfHousehold" -> "4";
            case "qualifiedSurvivingSpouse" -> "5";
            default -> "";
        };
    }

    private static String text(final FactEvaluationResult facts, final String path) {
        return facts.getOptional(path).map(v -> v.toString().trim()).orElse("");
    }

    private static String initial(final FactEvaluationResult facts, final String path) {
        final String value = text(facts, path);
        return value.isEmpty() ? "" : value.substring(0, 1);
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
