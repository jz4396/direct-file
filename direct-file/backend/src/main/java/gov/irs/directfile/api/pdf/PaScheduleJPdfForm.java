package gov.irs.directfile.api.pdf;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

/**
 * PA-40 Schedule J (PA-40 J (EX) 04-25; see pdf/2026/PA40J/en/configuration.yml).
 *
 * <p>{@link #computePseudoFacts} returns false unless /paScheduleJSupported is true, the return is not joint, and line
 * 3 is present and positive. One row is one estate or trust whose column (c) is greater than zero, up to the ten rows
 * on the form. A missing amount does not print as $0.
 *
 * <p>2025 PA-40 J, PDF p. 3, column (c) and line 3. PA-40 IN (2025) p. 19, LINE 7. 72 P.S. §7303(a)(8).
 */
class PaScheduleJPdfForm extends PaPdfForm {
    static final String PREFIX = "~paJ";

    /** Row prefixes on the form, in order. The amount field's line number is the index plus one. */
    private static final String[] ROWS = {
        "1i", "1ii", "1iii", "1iv", "1v", "1vi", "1vii", "1viii", "1ix", "1x"
    };

    PaScheduleJPdfForm(final String templateName) {
        super(templateName);
    }

    @Override
    protected boolean computePseudoFacts(
            final FactEvaluationResult facts, final UUID itemId, final PdfConfiguration pdfConfig) {
        // Full-year, not joint, column (c) total greater than zero.
        if (itemId != null || !isTrue(facts, "/paScheduleJSupported")) {
            return false;
        }
        // An unanswered filing status is not "single". A joint return has no spouse-versus-taxpayer flag on the
        // estate, so this path does not print it. 2025 PA-40 J, column T/S/J.
        final Optional<Object> joint = facts.getOptional("/isFilingStatusMFJ");
        if (joint.isEmpty() || Boolean.TRUE.equals(joint.get())) {
            return false;
        }
        final Optional<BigDecimal> line3 = dollars(facts, "/paScheduleJLine3");
        if (line3.isEmpty() || line3.get().signum() <= 0) {
            return false;
        }
        final String name = upper(facts, "/primaryFiler/fullName");
        final String ssnValue = ssn(facts, "/primaryFiler/tin");
        if (name.isEmpty() || ssnValue.isEmpty()) {
            return false;
        }

        final List<UUID> rows = new ArrayList<>();
        for (final UUID id : collection(facts, "/scheduleEEstates")) {
            final Optional<BigDecimal> amount = dollars(facts, item(id, "paScheduleJColumnC"));
            if (amount.isPresent() && amount.get().signum() > 0) {
                rows.add(id);
            }
        }
        // The form has ten rows. More than ten estates already stops the return. Do not print a partial schedule.
        if (rows.isEmpty() || rows.size() > ROWS.length) {
            return false;
        }

        // Header. PA-40 IN (2025) p. 5: UPPER CASE. SSN without dashes.
        facts.put(PREFIX + "Name", name);
        facts.put(PREFIX + "Ssn", ssnValue);

        for (int i = 0; i < rows.size(); i++) {
            final UUID id = rows.get(i);
            final String estateName = upper(facts, item(id, "entityName"));
            final Optional<BigDecimal> amount = dollars(facts, item(id, "paScheduleJColumnC"));
            if (estateName.isEmpty() || amount.isEmpty()) {
                return false;
            }
            final String row = PREFIX + "Row" + i;
            facts.put(row + "Name", estateName);
            facts.put(row + "Whose", "T");
            facts.put(row + "Amount", paAmount(amount.get()));
            if (isTrue(facts, item(id, "paReceivedRk1"))) {
                facts.put(row + "Rk1", "Yes");
            }
            final String fein = text(facts, item(id, "employerIdentificationNumber")).replace("-", "");
            if (!fein.isEmpty()) {
                facts.put(row + "Fein", fein);
            }
        }
        return true;
    }

    private static String item(final UUID id, final String fact) {
        return "/scheduleEEstates/#" + id + "/" + fact;
    }

    private static List<UUID> collection(final FactEvaluationResult facts, final String path) {
        final Optional<Object> opt = facts.getOptional(path);
        if (opt.isEmpty() || !(opt.get() instanceof List<?> list)) {
            return List.of();
        }
        final List<UUID> ids = new ArrayList<>();
        for (final Object item : list) {
            if (item instanceof UUID id) {
                ids.add(id);
            }
        }
        return ids;
    }
}
