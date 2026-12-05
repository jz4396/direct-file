package gov.irs.directfile.api.pdf;

import java.util.HashMap;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.junit.jupiter.api.Test;

import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

/**
 * #93 slice 14: 2025 Form OR-40 as the interim tax year 2026 template. Single full-year Oregon resident under 65,
 * one W-2, box 1 $80,000, Oregon withholding $6,000. Federal tax $8,770 is capped at $8,750. Line 19 is $68,350.
 * Line 20 is $678 + 8.75% × $56,950 = $5,661. The exemption credit is $260. Net tax $5,401. Refund $599.
 * The preprinted form still says 2025.
 */
class Or40Ty2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported() {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("or", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Salem\",\"postalCode\":\"97301\",\"stateOrProvence\":\"OR\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("80000.00"));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar("80000.00"));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("6000.00"));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/orResidencyStatus", enumValue("fullYear", "/orResidencyOptions"));
        m.put("/orHasAdditionsOrSubtractions", bool(false));
        m.put("/orItemizes", bool(false));
        m.put("/orHasCredits", bool(false));
        m.put("/orHasOtherPayments", bool(false));
        m.put("/orSeverelyDisabled", bool(false));
        m.put("/orMfsSpouseItemizes", bool(false));
        m.put("/soldCapitalAssets", bool(false));
        m.put("/receivedDigitalAssets", bool(false));
        m.put("/disposedDigitalAssets", bool(false));
        m.put("/filers/#" + W2 + "/canBeClaimed", bool(false));
        return m;
    }

    @Test
    void supportedReturnPrintsTheHandCheckedLines() throws Exception {
        byte[] bytes = generate(supported());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals(Or40PdfForm.STATUS_SINGLE, form.getField("or-40_p1_33").getValueAsString());
            assertEquals("Fakey", form.getField("or-40-p1-11").getValueAsString());
            assertEquals("T", form.getField("or-40-p1-12").getValueAsString());
            assertEquals("McTestface", form.getField("or-40-p1-13").getValueAsString());
            assertEquals("McTestface", form.getField("or-40-p1-14").getValueAsString());
            assertEquals("555555555", form.getField("or-40-p1-15").getValueAsString());
            assertEquals("100 Synthetic Ln", form.getField("or-40-p1-27").getValueAsString());
            assertEquals("Salem", form.getField("or-40-p1-28").getValueAsString());
            assertEquals("OR", form.getField("or-40-p1-29").getValueAsString());
            assertEquals("97301", form.getField("or-40-p1-30a").getValueAsString());
            assertEquals("Yes", form.getField("or-40-p2-2").getValueAsString());
            assertNotEquals("Yes", form.getField("or-40-p2-4").getValueAsString());
            assertEquals("1", form.getField("or-40-p2-1").getValueAsString());
            assertEquals("0", form.getField("or-40-p2-5").getValueAsString());
            assertEquals("0", form.getField("or-40-p2-32").getValueAsString());
            assertEquals("0", form.getField("or-40-p2-33").getValueAsString());
            assertEquals("1", form.getField("or-40-p2-34").getValueAsString());
            assertEquals("80000", form.getField("or-40-p3-1").getValueAsString());
            assertEquals("0", form.getField("or-40-p3-2").getValueAsString());
            assertEquals("80000", form.getField("or-40-p3-3").getValueAsString());
            assertEquals("8750", form.getField("or-40-p3-4").getValueAsString());
            assertEquals("0", form.getField("or-40-p3-5").getValueAsString());
            assertEquals("0", form.getField("or-40-p3-6").getValueAsString());
            assertEquals("0", form.getField("or-40-p3-7").getValueAsString());
            assertEquals("8750", form.getField("or-40-p3-8").getValueAsString());
            assertEquals("71250", form.getField("or-40-p3-9").getValueAsString());
            assertEquals("0", form.getField("or-40-p3-10").getValueAsString());
            assertEquals("2900", form.getField("or-40-p3-11").getValueAsString());
            assertNotEquals("Yes", form.getField("or-40-p3-12").getValueAsString());
            assertNotEquals("Yes", form.getField("or-40-p3-13").getValueAsString());
            assertEquals("2900", form.getField("or-40-p3-16").getValueAsString());
            assertEquals("68350", form.getField("or-40-p3-17").getValueAsString());
            assertEquals("5661", form.getField("or-40-p4-1").getValueAsString());
            assertEquals("0", form.getField("or-40-p4-4").getValueAsString());
            assertEquals("0", form.getField("or-40-p4-6").getValueAsString());
            assertEquals("5661", form.getField("or-40-p4-7").getValueAsString());
            assertEquals("260", form.getField("or-40-p4-8").getValueAsString());
            assertEquals("0", form.getField("or-40-p4-9").getValueAsString());
            assertEquals("0", form.getField("or-40-p4-10").getValueAsString());
            assertEquals("260", form.getField("or-40-p4-11").getValueAsString());
            assertEquals("5401", form.getField("or-40-p4-12").getValueAsString());
            assertEquals("0", form.getField("or-40-p4-13").getValueAsString());
            assertEquals("5401", form.getField("or-40-p4-14").getValueAsString());
            assertEquals("0", form.getField("or-40-p5-1").getValueAsString());
            assertEquals("6000", form.getField("or-40-p5-2").getValueAsString());
            assertEquals("0", form.getField("or-40-p5-3").getValueAsString());
            assertEquals("6000", form.getField("or-40-p5-9").getValueAsString());
            assertEquals("599", form.getField("or-40-p5-10").getValueAsString());
            assertEquals("0", form.getField("or-40-p5-11").getValueAsString());
            assertEquals("0", form.getField("or-40-p5-13").getValueAsString());
            assertEquals("0", form.getField("or-40-p6-1a").getValueAsString());
            assertEquals("0", form.getField("or-40-p6-1b").getValueAsString());
            assertEquals("599", form.getField("or-40-p6-2").getValueAsString());
            assertEquals("0", form.getField("or-40-p6-9").getValueAsString());
            assertEquals("599", form.getField("or-40-p6-10").getValueAsString());
        }
    }
}
