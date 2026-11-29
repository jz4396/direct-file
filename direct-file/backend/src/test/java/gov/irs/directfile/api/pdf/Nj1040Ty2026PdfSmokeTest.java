package gov.irs.directfile.api.pdf;

import java.util.HashMap;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.junit.jupiter.api.Test;

import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * #93 slice 11: 2025 NJ-1040 as the interim tax year 2026 template. Single full-year New Jersey resident, one W-2,
 * box 16 $60,000, box 17 $1,900. Line 42 is $59,000. The tax-table midpoint is $59,025: 5.525% × $59,025 − $1,492.50
 * = $1,768.63125, which rounds once, half up, to $1,769. Refund $131. The preprinted form still says 2025.
 */
class Nj1040Ty2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";

    static String tin(String area, String group, String serial) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.TinWrapper\",\"item\":{\"area\":\"" + area + "\",\"group\":\""
                + group + "\",\"serial\":\"" + serial + "\"}}";
    }

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported() {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("nj", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Ridgewood\",\"postalCode\":\"07450\",\"stateOrProvence\":\"NJ\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("1900.00"));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/filers/#" + W2 + "/tin", tin("444", "00", "0001"));
        m.put("/soldCapitalAssets", bool(false));
        m.put("/receivedDigitalAssets", bool(false));
        m.put("/disposedDigitalAssets", bool(false));
        m.put("/eitcQcOfAnother", bool(false));
        m.put("/eitcHadImproperClaims", bool(false));
        m.put("/njResidencyStatus", enumValue("fullYear", "/njResidencyOptions"));
        m.put("/njHasCivilUnion", bool(false));
        m.put("/njIsVeteranOrDisabled", bool(false));
        m.put("/njHasDeductions", bool(false));
        m.put("/njHasPropertyTax", bool(false));
        m.put("/njLackedCoverage", bool(false));
        m.put("/njHasUseTax", bool(false));
        m.put("/njHasUnmodeledCredits", bool(false));
        m.put("/njHasTaxPaidOtherState", bool(false));
        m.put("/njCountyCode", string("0252"));
        m.put("/filers/#" + W2 + "/canBeClaimed", bool(false));
        return m;
    }

    @Test
    void supportedReturnPrintsTheHandCheckedLines() throws Exception {
        byte[] bytes = generate(supported());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals("Choice1", form.getField("Group1").getValueAsString());
            assertEquals("1", form.getField("Groupda").getValueAsString());
            assertEquals("1", form.getField("Domestic").getValueAsString());
            assertEquals("1000.00", form.getField("x  1000").getValueAsString());
            assertEquals("0", form.getField("CM4").getValueAsString());
            assertEquals("2", form.getField("CM3").getValueAsString());
            assertEquals("5", form.getField("CM2").getValueAsString());
            assertEquals("2", form.getField("CM1").getValueAsString());
            assertEquals("60000.00", form.getField("njL15").getValueAsString());
            assertEquals("59000.00", form.getField("njL42").getValueAsString());
            assertEquals("1769.00", form.getField("njL43").getValueAsString());
            assertEquals("0.00", form.getField("njL51").getValueAsString());
            assertEquals("1900.00", form.getField("njL55").getValueAsString());
            assertEquals("0.00", form.getField("njL79").getValueAsString());
            assertEquals("131.00", form.getField("njL80").getValueAsString());
            assertEquals("RIDGEWOOD", form.getField("CountyMunicipality Code See Table page 50").getValueAsString());
            assertEquals("NJ", form.getField("State").getValueAsString());
            assertEquals("07450", form.getField("ZIP Code").getValueAsString());
        }
    }
}
