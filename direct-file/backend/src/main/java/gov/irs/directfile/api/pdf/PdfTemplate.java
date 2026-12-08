package gov.irs.directfile.api.pdf;

import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;

import gov.irs.directfile.api.pdf.load.PdfConfiguration;
import gov.irs.directfile.models.FactEvaluationResult;

@Slf4j
abstract class PdfTemplate {
    protected static final String newLine = System.getProperty("line.separator");
    protected static final Pattern factPathRegEx = Pattern.compile("[/~]\\S+");
    protected String templateName;
    protected boolean shouldRemoveTinDashes;
    protected boolean shouldRoundCurrency;
    private static NumberFormat currencyRounder = null;

    // Order by Attachment Sequence Number (ASN) in upper right of IRS forms.
    protected static List<PdfTemplate> templateList = List.of(
            new Irs1040PdfForm("IRS1040"),
            new PdfTable("DEPENDENTS_STATEMENT"),

            // ASN 01
            new PdfForm("IRS1040S1"),

            // ASN 1A (#66: 2026 Schedule 1-A)
            new PdfForm("IRS1040S1A"),

            // ASN 02
            new PdfForm("IRS1040S2"),

            // ASN 03
            new PdfForm("IRS1040S3"),

            // ASN 3A (#239: 2026 draft Schedule 3-A)
            new PdfForm("IRS1040S3A"),

            // ASN 07 (#67: 2026 draft Schedule A)
            new PdfForm("IRS1040SA"),

            // ASN 08
            new Irs1040SbPdfForm(),

            // ASN 09 (#239: 2026 draft Schedule C)
            new PdfForm("IRS1040SC"),

            // ASN 12
            new PdfForm("IRS1040SD"),

            // ASN 12A
            new Irs8949PdfForm("IRS8949"),

            // ASN 13 (#17: 2026 draft Schedule E). Overflow past line 28 rows A-D and line 33 rows A-B
            // is one continuation page. 2026 draft Instructions for Schedule E, PDF p. 10.
            new Irs1040SePdfForm("IRS1040SE"),

            // ASN 16 (#89 / #124: 2026 Schedule R final)
            new PdfForm("SCHEDULE_R"),

            // ASN 17 (#89: 2026 draft Schedule SE). Stamps the line 3 "Exempt—Notary" dotted entry.
            new Irs1040SsePdfForm("IRS1040SSE"),
            // The spouse's own Schedule SE, same draft. 26 U.S.C. 1402(b)(1). 2026 Instructions for Schedule SE,
            // p. 2 (SHA-256 prefix 7054fa6c86d89301): each spouse files a separate Schedule SE.
            new Irs1040SsePdfForm(
                    "IRS1040SSESPOUSE",
                    "/scheduleCSecondaryFilerNotaryNetProfit",
                    "/secondaryFilerNonfarmOptionalMethodApplies"),

            // ASN 21. #124 SWAP: the three statements are repo-built with the 2026 draft Form 2441 headings.
            new Irs2441PdfForm("IRS2441"),
            new PdfTable("CDCC_QUALIFYING_PERSON_STATEMENT"),
            new PdfTable("CDCC_CAREGIVERS_STATEMENT"),
            new Irs2441DueDiligencePdfTable("IRS2441_DUE_DILIGENCE_STATEMENT"),

            // ASN 32 (#122: 2026 draft Form 6251)
            new Irs6251PdfForm("IRS6251"),

            // ASN 43
            new IrsScheduleEicPdfForm("IRS1040EIC"),

            // (in TY23, Form 8862 was here with ASN 43A)

            // ASN 47
            new PdfForm("IRS1040S8812"),

            // ASN 52
            new PdfForm("IRS8889"),

            // ASN 54
            new PdfForm("IRS8880"),

            // ASN 55 (#17: 2026 draft Form 8995)
            new PdfForm("IRS8995"),

            // ASN 71 (2026 draft Form 8959)
            new PdfForm("IRS8959"),

            // ASN 72 (2026 draft Form 8960)
            new PdfForm("IRS8960"),

            // ASN 73 (#88: 2026 draft Form 8962)
            new PdfForm("IRS8962"),

            // ASN 77
            new Irs9000PdfForm("FORM9000"),

            // ASN 77A
            new IrsScheduleLepPdfForm("SCHEDULE_LEP"),

            // ASN 862
            new Irs8862PdfForm("IRS8862"),
            new PdfTable("CTC_DEPENDENTS_STATEMENT"),
            new PdfTable("ODC_DEPENDENTS_STATEMENT"),

            // no ASN
            new IrsW2PdfForm("IRSW2"),

            // no ASN
            new PdfForm("DF1099R"),

            // State returns follow the federal forms (#123): PA-40, PA-40 Schedule B, Schedule C, then Schedule SP.
            new Pa40PdfForm("PA40"),
            new PaScheduleBPdfForm("PA40B"),
            new PaScheduleCPdfForm("PA40C"),
            new PaScheduleSpPdfForm("PA40SP"),
            // #93 slice 3: IL-1040 and Schedule IL-WIT. No local return.
            new Il1040PdfForm("IL1040"),
            new IlWitPdfForm("ILWIT"),
            // #93 slice 4: Form D-400. No local return. 2025 web-fill is the interim template.
            new NcD400PdfForm("NCD400"),
            // #93 slice 5: Form 140. No local return. 2025 ADOR form is the interim template.
            new Az140PdfForm("AZ140"),
            // #93 slice 6: Form 1 and Schedule HC. No local return. 2025 DOR forms are the interim templates.
            new Ma1PdfForm("MA1"),
            new MaHcPdfForm("MAHC"),
            // #93 slice 7: Form 40. No local return. 2025 Form 40 is the interim template.
            new Id40PdfForm("ID40"),
            // #93 slice 8: Form K-40. No local return. 2025 Form K-40 is the interim template.
            new Ks40PdfForm("KS40"),
            // #93 slice 9: PIT-1. No local return. 2025 PIT-1 is the interim template.
            new NmPit1PdfForm("NMPIT1"),
            // #93 slice 10: Form 1. No local return. 2025 Form 1 is the interim template.
            new WiForm1PdfForm("WI1"),
            // #93 slice 11: NJ-1040. No local return. 2025 NJ-1040 is the interim template.
            new Nj1040PdfForm("NJ1"),
            // #93 slice 12: IT-201. No local return. 2025 IT-201 is the interim template.
            // IT-2 repeats: one copy for each pair of W-2s.
            new NyIt201PdfForm("NYIT201"),
            new NyIt2PdfForm("NYIT2"),
            // #93 slice 13: Form 1040ME. No local return. 2025 Form 1040ME is the interim template.
            new Me1040MePdfForm("ME1040ME"),
            // #93 slice 14: Form OR-40. No local return. 2025 Form OR-40 is the interim template.
            new Or40PdfForm("OR40"),
            // #93 slice 15: Form IT-540. No local return. 2025 Form IT-540 is the interim template.
            new It540PdfForm("IT540"),
            // #93 slice 16: Form 540. 2025 Form 540 is the interim template.
            new Form540PdfForm("CA540"));

    protected PdfTemplate(
            final String templateName, final boolean shouldRemoveTinDashes, final boolean shouldRoundCurrency) {
        this.templateName = templateName;
        this.shouldRemoveTinDashes = shouldRemoveTinDashes;
        this.shouldRoundCurrency = shouldRoundCurrency;
    }

    protected String getTemplateName() {
        return this.templateName;
    }

    protected abstract List<PDDocument> generateDocuments(
            final FactEvaluationResult facts,
            final byte[] pdfTemplateBytes,
            final PdfConfiguration pdfConfig,
            final PdfLanguages language)
            throws PdfCreationException;

    protected Object determineFieldValue(
            final String pdfFieldName,
            final String factExpression,
            final FactEvaluationResult facts,
            final PdfLanguages language,
            final UUID collectionItemId) {
        // A fact expression is a sequence of tokens. A token can be a fact path, `space`, or `newLine`.
        // Token values are concatenated from left to right.
        final String[] tokens = factExpression.split("\\s+");
        StringBuilder fieldValue = new StringBuilder("");

        // When there is one token, handle it directly. Value could be String or Boolean.
        if (tokens.length == 1) {
            return evaluateToken(tokens[0], fieldValue.toString(), pdfFieldName, facts, language, collectionItemId);
        }

        // When there are multiple tokens, concatenate values from left to right.
        // All values should be String; it doesn't really make sense to concatenate a Boolean.
        for (final String token : tokens) {
            final Object tokenValue =
                    evaluateToken(token, fieldValue.toString(), pdfFieldName, facts, language, collectionItemId);
            if (tokenValue.getClass() == Boolean.class) {
                log.warn(
                        "Ignoring Boolean in compound fact expression for template {} field {}",
                        this.templateName,
                        pdfFieldName);
                continue;
            }
            fieldValue.append(tokenValue.toString());
        }

        return fieldValue.toString().trim();
    }

    protected Object evaluateToken(
            final String token,
            final String fieldValue,
            final String pdfFieldName,
            final FactEvaluationResult facts,
            final PdfLanguages language,
            final UUID collectionItemId) {

        // This function must return a non-null object, Boolean or String.
        // If nothing else, return:
        final String blank = "";

        if ("space".equals(token)) {
            return " ";
        }

        if ("newLine".equals(token)) {
            // Avoid sequential newLines due to previous blank token(s).
            if (!fieldValue.endsWith(newLine)) return newLine;
            return blank;
        }

        if (!factPathRegEx.matcher(token.trim()).matches()) {
            log.warn(
                    "Unknown token {} in fact expression for template {} field {}",
                    token,
                    this.templateName,
                    pdfFieldName);
            return blank;
        }

        String factPath = token.trim();

        // When in the context of a collection item, inject the ID into the path.
        if (collectionItemId != null) {
            factPath = factPath.replace("*", "#" + collectionItemId.toString());
        }

        final Optional<Object> opt = facts.getOptional(factPath);
        if (!opt.isPresent()) return blank;
        final Object tokenValue = opt.get();
        final Object tokenClass = tokenValue.getClass();

        if (tokenClass == Boolean.class) {
            return tokenValue;
        }

        final String tokenValueAsString = tokenValue.toString().trim();

        if (textValueClasses.contains(tokenClass)) {
            return tokenValueAsString;
        }

        if (tokenClass == gov.irs.factgraph.types.UsPhoneNumber.class) {
            if (tokenValueAsString.startsWith("+1")) {
                return tokenValueAsString.substring(2);
            }
            return tokenValueAsString;
        }

        if (tokenClass == gov.irs.factgraph.types.Tin.class) {
            if (this.shouldRemoveTinDashes) {
                return tokenValueAsString.replace("-", "");
            }
            return tokenValueAsString;
        }

        if (tokenClass == scala.math.BigDecimal.class) {
            if (this.shouldRoundCurrency) {
                return roundCurrency(tokenValue.toString());
            }
            return tokenValue.toString();
        }

        if (tokenClass == gov.irs.factgraph.types.Day.class) {
            // #48: Day facts print as MM/DD/YYYY. Form 8949 (2025) columns (b) "Date acquired" and (c) "Date sold or
            // disposed of" are headed "(Mo., day, yr.)"; Form 8949 instr. (2025) p. 6, Column (b)/(c).
            return ((gov.irs.factgraph.types.Day) tokenValue).getDate().format(dayFormatter);
        }

        if (tokenClass != gov.irs.factgraph.types.Enum.class) {
            log.warn("Unexpected class type {}", tokenClass);
            return blank;
        }

        final gov.irs.factgraph.types.Enum enumObject = (gov.irs.factgraph.types.Enum) tokenValue;
        if (enumObject.value().isEmpty()) {
            return blank;
        }

        final String enumValue = enumObject.value().get();
        final String optionsType = enumObject.enumOptionsPath();

        if ("/scopedStateOptions".equals(optionsType)) {
            return enumValue.toUpperCase();
        }

        if ("/relationshipOptions".equals(optionsType)) {
            return language.translateRelationship(enumValue);
        }

        return enumValue;
    }

    // Assumes arg can be parsed as a Double which will be rounded and formatted
    protected String roundCurrency(String amount) {
        try {
            final String r = getCurrencyRounder().format(Double.parseDouble(amount));
            return r;
        } catch (NumberFormatException numberFormatException) {
            return amount;
        }
    }

    public static NumberFormat getCurrencyRounder() {
        if (currencyRounder == null) {
            currencyRounder = NumberFormat.getInstance(Locale.US);
            currencyRounder.setMaximumFractionDigits(0);
            currencyRounder.setRoundingMode(RoundingMode.HALF_EVEN);
        }
        return currencyRounder;
    }

    protected static final java.time.format.DateTimeFormatter dayFormatter =
            java.time.format.DateTimeFormatter.ofPattern("MM/dd/yyyy");

    protected static final Set<Class<?>> textValueClasses = Set.of(
            String.class,
            Integer.class,
            gov.irs.factgraph.types.Ein.class,
            gov.irs.factgraph.types.Address.class,
            gov.irs.factgraph.types.EmailAddress.class,
            gov.irs.factgraph.types.Pin.class,
            gov.irs.factgraph.types.IpPin.class);
}
