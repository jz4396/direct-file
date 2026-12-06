package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * #93 slice 16: 2025 FTB Form 540 used as the interim template for tax year 2026. The form is fillable. Amounts are
 * tax year 2026. Whole dollars, no commas. Zero is printed as {@code 0}. The preprinted exemption and standard
 * deduction dollars still say 2025. Line 19 of $100,000 or less checks the tax-table box. More than $100,000 checks
 * the tax-rate-schedule box. Filing status is the radio whose export values are the labels printed on the form.
 */
class Form540PdfForm extends PdfForm {
    static final String PREFIX = "~ca540";
    static final String STATUS_SINGLE = "1 . Single.";
    static final String STATUS_JOINT =
            "2 . Married/R D P filing jointly (even if only one spouse / R D P had income). See instructions.";
    static final String STATUS_SEPARATE = "3 . Married or R D P filing separately.";
    static final String STATUS_HOH = "4 . Head of household (with qualifying person). See instructions.";
    static final String STATUS_QSS = "5 . Qualifying surviving spouse or R D P .";
    static final BigDecimal TABLE_LIMIT = new BigDecimal("100000");

    Form540PdfForm(final String templateName) {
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

    /** Whole dollars, half up, no grouping. Form 540 amount boxes do not use commas. */
    static String wholeDollars(final BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP).toPlainString();
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        facts.put(PREFIX + "First", text(facts, "/primaryFiler/firstName"));
        facts.put(PREFIX + "Middle", initial(facts, "/primaryFiler/writableMiddleInitial"));
        final String last = text(facts, "/primaryFiler/lastName");
        facts.put(PREFIX + "Last", last);
        final String first = text(facts, "/primaryFiler/firstName");
        facts.put(PREFIX + "Name", (first + " " + last).trim());
        final String status = enumValue(facts, "/filingStatus");
        facts.put(PREFIX + "Status", filingStatusExport(status));
        facts.put(PREFIX + "NoUseTax", "No use tax is owed.");

        final BigDecimal taxable = dollars(facts, "/caLine19");
        final boolean table = taxable.compareTo(TABLE_LIMIT) <= 0;
        facts.put(PREFIX + "TaxTable", table);
        facts.put(PREFIX + "TaxSchedule", !table);
        facts.put(PREFIX + "Health", flag(facts, "/caFullYearHealthCoverage"));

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
            facts.put(PREFIX + "Apt", nullToEmpty(a.streetAddressLine2()));
            facts.put(PREFIX + "City", nullToEmpty(a.city()));
            facts.put(PREFIX + "State", nullToEmpty(a.stateOrProvence()));
            final String zip = nullToEmpty(a.postalCode()).replaceAll("[^0-9]", "");
            facts.put(PREFIX + "Zip", zip.length() > 5 ? zip.substring(0, 5) : zip);
        } else {
            for (String box : new String[] {"Street", "Apt", "City", "State", "Zip"}) {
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

    /** Export values of the 2025 Form 540 filing-status radio. */
    static String filingStatusExport(final String status) {
        return switch (status) {
            case "single" -> STATUS_SINGLE;
            case "marriedFilingJointly" -> STATUS_JOINT;
            case "marriedFilingSeparately" -> STATUS_SEPARATE;
            case "headOfHousehold" -> STATUS_HOH;
            case "qualifyingSurvivingSpouse" -> STATUS_QSS;
            default -> "";
        };
    }

    private static BigDecimal dollars(final FactEvaluationResult facts, final String path) {
        final Optional<Object> opt = facts.getOptional(path);
        if (opt.isPresent() && opt.get() instanceof scala.math.BigDecimal amount) {
            return amount.bigDecimal();
        }
        return BigDecimal.ZERO;
    }

    private static boolean flag(final FactEvaluationResult facts, final String path) {
        return Boolean.TRUE.equals(facts.getOptional(path).orElse(null));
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
