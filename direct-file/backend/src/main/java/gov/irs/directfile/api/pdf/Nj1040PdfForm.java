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
 * #93 slice 11: 2025 Form NJ-1040 used as the interim template for tax year 2026. The published form is fillable
 * digit by digit. Whole-line fields were added over the lines this return fills. Amounts include ".00" for cents.
 * The preprinted year still says 2025.
 */
class Nj1040PdfForm extends PdfForm {
    static final String PREFIX = "~nj";

    Nj1040PdfForm(final String templateName) {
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
                return money(amount.bigDecimal());
            }
        }
        return super.evaluateToken(token, fieldValue, pdfFieldName, facts, language, collectionItemId);
    }

    /** Whole dollars with two zero cents and no grouping. The instructions say to enter 00 after the decimal. */
    static String money(final BigDecimal amount) {
        final DecimalFormat format = new DecimalFormat("0.00", DecimalFormatSymbols.getInstance(Locale.US));
        format.setRoundingMode(RoundingMode.HALF_UP);
        return format.format(amount);
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        final String status = enumValue(facts, "/filingStatus");
        final boolean joint = "marriedFilingJointly".equals(status);
        final String first = text(facts, "/primaryFiler/firstName");
        final String last = text(facts, "/primaryFiler/lastName");
        String name = (first + " " + last).trim();
        if (joint) {
            final String spouseFirst = text(facts, "/secondaryFiler/firstName");
            final String spouseLast = text(facts, "/secondaryFiler/lastName");
            name = (name + " & " + (spouseFirst + " " + spouseLast).trim()).trim();
        }
        facts.put(PREFIX + "Name", name.toUpperCase(Locale.US));
        facts.put(PREFIX + "Status", "single".equals(status) ? "Choice1" : joint ? "Choice2" : "");
        facts.put(PREFIX + "Count", joint ? "2" : "1");
        final boolean digital = Boolean.TRUE.equals(facts.getOptional("/receivedDigitalAssets").orElse(null))
                || Boolean.TRUE.equals(facts.getOptional("/disposedDigitalAssets").orElse(null));
        final boolean digitalAnswered = facts.getOptional("/receivedDigitalAssets").isPresent()
                && facts.getOptional("/disposedDigitalAssets").isPresent();
        facts.put(PREFIX + "Digital", !digitalAnswered ? "" : digital ? "0" : "1");
        final String code = text(facts, "/njCountyCode");
        for (int i = 0; i < 4; i++) {
            facts.put(PREFIX + "C" + (i + 1), code.length() == 4 ? code.substring(i, i + 1) : "");
        }
        final Optional<Object> address = facts.getOptional("/address");
        if (address.isPresent() && address.get() instanceof gov.irs.factgraph.types.Address a) {
            facts.put(PREFIX + "City", nullToEmpty(a.city()).toUpperCase(Locale.US));
            facts.put(PREFIX + "State", nullToEmpty(a.stateOrProvence()).toUpperCase(Locale.US));
            facts.put(PREFIX + "Zip", nullToEmpty(a.postalCode()));
        } else {
            facts.put(PREFIX + "City", "");
            facts.put(PREFIX + "State", "");
            facts.put(PREFIX + "Zip", "");
        }
        return true;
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
