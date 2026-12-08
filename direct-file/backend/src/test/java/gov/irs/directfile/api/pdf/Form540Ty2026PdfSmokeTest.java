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
 * #93 slice 16: 2025 Form 540 as the interim tax year 2026 template. Single full-year California resident, one W-2,
 * box 1 $85,000, box 16 $85,000, box 17 $4,000. Line 18 is the 2026 standard deduction $5,900. Line 19 is $79,100.
 * Line 31 is the tax table at the band midpoint, $3,674. Line 32 is the exemption credit $158. Lines 33, 35, 48, and
 * 64 are $3,516. Line 115 is the refund $484. The preprinted form still says 2025.
 */
class Form540Ty2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported(String wages, String withheld) {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("ca", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Sacramento\",\"postalCode\":\"95814\",\"stateOrProvence\":\"CA\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar(wages));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar(wages));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar(withheld));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/caResidencyStatus", enumValue("fullYear", "/caResidencyOptions"));
        m.put("/caHasScheduleCaAdjustments", bool(false));
        m.put("/caItemizes", bool(false));
        m.put("/caRentedPrincipalResidence", bool(false));
        m.put("/caFilingStatusDiffersFromFederal", bool(false));
        m.put("/caHasUseTax", bool(false));
        m.put("/caFullYearHealthCoverage", bool(true));
        m.put("/eitcQcOfAnother", bool(false));
        m.put("/eitcHadImproperClaims", bool(false));
        m.put("/soldCapitalAssets", bool(false));
        m.put("/receivedDigitalAssets", bool(false));
        m.put("/disposedDigitalAssets", bool(false));
        m.put("/filers/#" + W2 + "/canBeClaimed", bool(false));
        return m;
    }

    @Test
    void supportedReturnPrintsTheHandCheckedLines() throws Exception {
        byte[] bytes = generate(supported("85000.00", "4000.00"));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals(Form540PdfForm.STATUS_SINGLE, form.getField("540_form_1036 RB").getValueAsString());
            assertEquals("Fakey", form.getField("540_form_1003").getValueAsString());
            assertEquals("T", form.getField("540_form_1004").getValueAsString());
            assertEquals("McTestface", form.getField("540_form_1005").getValueAsString());
            assertEquals("555555555", form.getField("540_form_1007").getValueAsString());
            assertEquals("Fakey McTestface", form.getField("540_form_2001").getValueAsString());
            assertEquals("100 Synthetic Ln", form.getField("540_form_1015").getValueAsString());
            assertEquals("Sacramento", form.getField("540_form_1018").getValueAsString());
            assertEquals("CA", form.getField("540_form_1019").getValueAsString());
            assertEquals("95814", form.getField("540_form_1020").getValueAsString());
            assertEquals("4445550100", form.getField("540_form_6003").getValueAsString());
            assertEquals("85000", form.getField("540_form_2018").getValueAsString());
            assertEquals("85000", form.getField("540_form_2019").getValueAsString());
            assertEquals("0", form.getField("540_form_2020").getValueAsString());
            assertEquals("85000", form.getField("540_form_2023").getValueAsString());
            assertEquals("5900", form.getField("540_form_2024").getValueAsString());
            assertEquals("79100", form.getField("540_form_2025").getValueAsString());
            assertEquals("Yes", form.getField("540_form_2026 CB").getValueAsString());
            assertNotEquals("Yes", form.getField("540_form_2027 CB").getValueAsString());
            assertEquals("3674", form.getField("540_form_2030").getValueAsString());
            assertEquals("1", form.getField("540_form_1041").getValueAsString());
            assertEquals("158", form.getField("540_form_1042").getValueAsString());
            assertEquals("158", form.getField("540_form_2017").getValueAsString());
            assertEquals("158", form.getField("540_form_2031").getValueAsString());
            assertEquals("3516", form.getField("540_form_2032").getValueAsString());
            assertEquals("3516", form.getField("540_form_2036").getValueAsString());
            assertEquals("3516", form.getField("540_form_3006").getValueAsString());
            assertEquals("3516", form.getField("540_form_3010").getValueAsString());
            assertEquals("4000", form.getField("540_form_3011").getValueAsString());
            assertEquals("0", form.getField("540_form_3019").getValueAsString());
            assertEquals("No use tax is owed.", form.getField("540_form_3020 RB").getValueAsString());
            assertEquals("Yes", form.getField("540_form_3021 CB").getValueAsString());
            assertEquals("0", form.getField("540_form_3022").getValueAsString());
            assertEquals("484", form.getField("540_form_5007").getValueAsString());
            assertEquals("0", form.getField("540_form_5002").getValueAsString());
        }
    }

    /** Taxable income $100,580 uses the rate schedule. The cent-then-dollar round is $5,672. */
    @Test
    void scheduleCaseChecksTheRateScheduleBox() throws Exception {
        byte[] bytes = generate(supported("106480.00", "6000.00"));
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals("100580", form.getField("540_form_2025").getValueAsString());
            assertNotEquals("Yes", form.getField("540_form_2026 CB").getValueAsString());
            assertEquals("Yes", form.getField("540_form_2027 CB").getValueAsString());
            assertEquals("5672", form.getField("540_form_2030").getValueAsString());
            assertEquals("5514", form.getField("540_form_3010").getValueAsString());
            assertEquals("486", form.getField("540_form_5007").getValueAsString());
        }
    }
}
