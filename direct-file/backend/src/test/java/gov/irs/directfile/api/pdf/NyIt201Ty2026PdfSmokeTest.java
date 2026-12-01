package gov.irs.directfile.api.pdf;

import java.util.HashMap;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.bool;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.collection;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.dollar;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.generate;
import static gov.irs.directfile.api.pdf.ScheduleATy2026PdfSmokeTest.string;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * #93 slice 12: 2025 IT-201 and IT-2 as the interim tax year 2026 templates. Single full-year New York resident,
 * one W-2, box 1 $58,100, box 17 $2,600. Line 38 is $50,100. The tax-table midpoint is $50,125: $586 + 5.4% ×
 * $36,225 = $2,542.15, which rounds once, half up, to $2,542. Refund $58. Line 59 prints 0. The preprinted form
 * still says 2025. Box 15a on IT-2 is preprinted NY and has no field.
 */
class NyIt201Ty2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";
    static final String W2B = "859c03d1-af4a-447f-96aa-d19397048a48";
    static final String W2C = "759c03d1-af4a-447f-96aa-d19397048a49";

    static String filer(String id) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.CollectionItemWrapper\",\"item\":{\"id\":\"" + id + "\"}}";
    }

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported() {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("ny", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Albany\",\"postalCode\":\"12207\",\"stateOrProvence\":\"NY\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("58100.00"));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar("58100.00"));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("2600.00"));
        m.put("/formW2s/#" + W2 + "/employerName", string("Foo Bar Inc"));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/soldCapitalAssets", bool(false));
        m.put("/receivedDigitalAssets", bool(false));
        m.put("/disposedDigitalAssets", bool(false));
        m.put("/eitcQcOfAnother", bool(false));
        m.put("/eitcHadImproperClaims", bool(false));
        m.put("/nyResidencyStatus", enumValue("fullYear", "/nyResidencyOptions"));
        m.put("/nyNycResident", bool(false));
        m.put("/nyMaintainedYonkersQuarters", bool(false));
        m.put("/nyWorkedInYonkers", bool(false));
        m.put("/nyHasForeignAccount", bool(false));
        m.put("/nyItemizes", bool(false));
        m.put("/nyHasModifications", bool(false));
        m.put("/nyHasTaxPaidOtherState", bool(false));
        m.put("/nyHasCredits", bool(false));
        m.put("/nyHasUseTax", bool(false));
        m.put("/nyCountyOfResidence", string("Albany"));
        m.put("/nySchoolDistrictName", string("Albany"));
        m.put("/nySchoolDistrictCode", string("123"));
        m.put("/filers/#" + W2 + "/canBeClaimed", bool(false));
        return m;
    }

    @Test
    void supportedReturnPrintsTheHandCheckedLines() throws Exception {
        byte[] bytes = generate(supported());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            var form = doc.getDocumentCatalog().getAcroForm();
            assertEquals(NyIt201PdfForm.STATUS_SINGLE, form.getField("Filing_status").getValueAsString());
            assertEquals("no", form.getField("Itemized").getValueAsString());
            assertEquals("no", form.getField("Dependent").getValueAsString());
            assertEquals("no", form.getField("Foreign_account").getValueAsString());
            assertEquals("no", form.getField("yonkers_freeze_credit").getValueAsString());
            assertEquals("no", form.getField("D4").getValueAsString());
            assertEquals("no", form.getField("E1").getValueAsString());
            assertEquals("Standard", form.getField("34Deduction").getValueAsString());
            assertEquals("Albany", form.getField("NYS_county_residence").getValueAsString());
            assertEquals("Albany", form.getField("SD_name").getValueAsString());
            assertEquals("123", form.getField("SD_code").getValueAsString());
            assertEquals("58100", form.getField("Line1").getValueAsString());
            assertEquals("0", form.getField("Line18").getValueAsString());
            assertEquals("58100", form.getField("Line33").getValueAsString());
            assertEquals("8000", form.getField("Line34").getValueAsString());
            assertEquals("50100", form.getField("Line38").getValueAsString());
            assertEquals("2542", form.getField("Line39").getValueAsString());
            assertEquals("0", form.getField("Line40").getValueAsString());
            assertEquals("2542", form.getField("Line46").getValueAsString());
            assertEquals("", form.getField("Line47").getValueAsString());
            assertEquals("0", form.getField("Line59").getValueAsString());
            assertEquals("2600", form.getField("Line72").getValueAsString());
            assertEquals("58", form.getField("Line78").getValueAsString());
            assertEquals("0", form.getField("Line80").getValueAsString());
            assertEquals("58100", form.getField("Box_1").getValueAsString());
            assertEquals("58100", form.getField("Box_16a").getValueAsString());
            assertEquals("2600", form.getField("Box_17a").getValueAsString());
            assertEquals("", form.getField("2_Box_1").getValueAsString());
            assertEquals("Foo Bar Inc", form.getField("Box_c1").getValueAsString());
            // One IT-201 and one IT-2 (two W-2s would still be one IT-2; the back is the instruction page).
            assertEquals(1, pagesContaining(doc, "201001250094"));
            assertEquals(1, pagesContaining(doc, "Summary of W-2 Statements"));
            assertEquals(1, pagesContaining(doc, "IT-2 (2025) (back)"));
        }
    }

    static int pagesContaining(PDDocument doc, String text) throws Exception {
        int n = 0;
        PDFTextStripper stripper = new PDFTextStripper();
        for (int i = 1; i <= doc.getNumberOfPages(); i++) {
            stripper.setStartPage(i);
            stripper.setEndPage(i);
            if (stripper.getText(doc).contains(text)) n++;
        }
        return n;
    }

    @Test
    void threeW2sRepeatIt2() throws Exception {
        Map<String, String> facts = supported();
        facts.put("/formW2s/#" + W2 + "/writableWages", dollar("20000.00"));
        facts.put("/formW2s/#" + W2 + "/writableStateWages", dollar("20000.00"));
        facts.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("800.00"));
        facts.put("/formW2s/#" + W2B + "/filer", filer(W2));
        facts.put("/formW2s/#" + W2B + "/writableWages", dollar("20000.00"));
        facts.put("/formW2s/#" + W2B + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        facts.put("/formW2s/#" + W2B + "/writableStateWages", dollar("20000.00"));
        facts.put("/formW2s/#" + W2B + "/writableStateWithholding", dollar("800.00"));
        facts.put("/formW2s/#" + W2B + "/employerName", string("Second Job"));
        facts.put("/formW2s/#" + W2C + "/filer", filer(W2));
        facts.put("/formW2s/#" + W2C + "/writableWages", dollar("18100.00"));
        facts.put("/formW2s/#" + W2C + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        facts.put("/formW2s/#" + W2C + "/writableStateWages", dollar("18100.00"));
        facts.put("/formW2s/#" + W2C + "/writableStateWithholding", dollar("1000.00"));
        facts.put("/formW2s", collection(W2, W2B, W2C));
        byte[] bytes = generate(facts);
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            // One IT-201, and a second IT-2 because page 1 holds only two W-2s.
            assertEquals(1, pagesContaining(doc, "201001250094"));
            assertEquals(2, pagesContaining(doc, "Summary of W-2 Statements"));
            assertEquals(2, pagesContaining(doc, "IT-2 (2025) (back)"));
        }
    }
}
