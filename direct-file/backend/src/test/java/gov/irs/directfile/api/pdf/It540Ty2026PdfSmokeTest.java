package gov.irs.directfile.api.pdf;

import java.util.HashMap;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import gov.irs.directfile.api.errors.SubmissionBlockingFactsResponseStatusException;

import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generateIgnoring;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generatePublicPrint;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * #93 slice 15: 2025 Form IT-540 as the interim tax year 2026 template. Single full-year Louisiana resident, one
 * W-2, box 1 $60,000, box 17 $1,500. Line 8 is the 2026 standard deduction $12,838. Line 10 is $47,162. Line 11 is
 * $47,162 times .03, rounded half up, $1,415. Line 27 is $1,500. Overpayment $85. The preprinted form still says
 * 2025 and still prints $12,500 on line 8.
 */
class It540Ty2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported() {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("la", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Baton Rouge\",\"postalCode\":\"70802\",\"stateOrProvence\":\"LA\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("1500.00"));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/laResidencyStatus", enumValue("fullYear", "/laResidencyOptions"));
        m.put("/laHasScheduleEExemption", bool(false));
        m.put("/laHasLines14Or15", bool(false));
        m.put("/laHasSchedulesCfji", bool(false));
        m.put("/laHasUseTax", bool(false));
        m.put("/laHasVehicleFee", bool(false));
        m.put("/laHasEstimatedOrExtension", bool(false));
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
        byte[] bytes = generate(supported());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals("1", form.getField("FILSTA").getValueAsString());
            assertEquals("Fakey", form.getField("PRMFN").getValueAsString());
            assertEquals("T", form.getField("PRMMN").getValueAsString());
            assertEquals("McTestface", form.getField("PRMLN").getValueAsString());
            assertEquals("McTe", form.getField("LSTNAM").getValueAsString());
            assertEquals("555555555", form.getField("PRMSSN").getValueAsString());
            assertEquals("100 Synthetic Ln", form.getField("STADDR").getValueAsString());
            assertEquals("Baton Rouge", form.getField("CITY").getValueAsString());
            assertEquals("LA", form.getField("STATE").getValueAsString());
            assertEquals("70802", form.getField("ZIPCD").getValueAsString());
            assertEquals("4445550100", form.getField("PHNNUM").getValueAsString());
            assertEquals("no", form.getField("22A_USE_NO").getValueAsString());
            assertEquals("no", form.getField("22B_USE_NO").getValueAsString());
            assertEquals("60000", form.getField("FEDAGI").getValueAsString());
            assertEquals("12838", form.getField("LASTDED").getValueAsString());
            assertEquals("47162", form.getField("LATXBL").getValueAsString());
            assertEquals("1415", form.getField("LATAX").getValueAsString());
            assertEquals("1415", form.getField("TLNRP1CRS").getValueAsString());
            assertEquals("0", form.getField("LAEIC").getValueAsString());
            assertEquals("0", form.getField("INSCRDREDUCED").getValueAsString());
            assertEquals("0", form.getField("ORP2CRS").getValueAsString());
            assertEquals("1415", form.getField("TLRFP2CRS").getValueAsString());
            assertEquals("0", form.getField("OPARP2C").getValueAsString());
            assertEquals("1415", form.getField("INUSTX").getValueAsString());
            assertEquals("1500", form.getField("TAXWTH").getValueAsString());
            assertEquals("85", form.getField("OPYMNT").getValueAsString());
            assertEquals("85", form.getField("REFUND").getValueAsString());
            assertEquals("0", form.getField("TAXDUE").getValueAsString());
        }
    }

    /**
     * Pin (c): single, W-2 $9,000, federal earned income credit $664, line 10 is 0, line 16 is 33. Wages are under
     * the federal filing threshold, so the public package refuses. The field-map fill, ignoring that one stop, checks
     * that line 17 (INSCRDREDUCED) stays 0 and line 18 (ORP2CRS) is the credit.
     */
    @Test
    void earnedIncomeCreditMapsLine18() throws Exception {
        Map<String, String> facts = supported();
        facts.put("/formW2s/#" + W2 + "/writableWages", dollar("9000.00"));
        facts.put("/formW2s/#" + W2 + "/writableStateWages", dollar("9000.00"));
        facts.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("0.00"));
        ResponseStatusException refused = assertThrows(
                SubmissionBlockingFactsResponseStatusException.class, () -> generatePublicPrint(facts));
        assertEquals(
                java.util.List.of("/flowKnockoutLaNotRequiredToFile"),
                refused.getBody().getProperties().get("blockingFacts"));
        byte[] bytes = generateIgnoring(facts, "/flowKnockoutLaNotRequiredToFile");
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals("0", form.getField("LATXBL").getValueAsString());
            assertEquals("33", form.getField("LAEIC").getValueAsString());
            assertEquals("0", form.getField("INSCRDREDUCED").getValueAsString());
            assertEquals("33", form.getField("ORP2CRS").getValueAsString());
            assertEquals("0", form.getField("TLRFP2CRS").getValueAsString());
            assertEquals("33", form.getField("OPARP2C").getValueAsString());
            assertEquals("33", form.getField("OPORP2C").getValueAsString());
            assertEquals("33", form.getField("OPYMNT").getValueAsString());
            assertEquals("33", form.getField("REFUND").getValueAsString());
        }
    }
}
