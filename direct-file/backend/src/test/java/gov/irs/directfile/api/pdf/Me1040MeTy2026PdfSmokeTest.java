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
 * #93 slice 13: 2025 Form 1040ME as the interim tax year 2026 template. Single full-year Maine resident under 65,
 * one W-2, box 1 $60,000, box 17 $2,000. Maine AGI $60,000, standard deduction $15,700, exemption $5,300, taxable
 * income $39,000. Line 20 is $1,589 + 6.75% × $11,600 = $2,372. Balance due $372. The preprinted form still says
 * 2025.
 */
class Me1040MeTy2026PdfSmokeTest {
    static final String W2 = "959c03d1-af4a-447f-96aa-d19397048a44";

    static String enumValue(String value, String optionsPath) {
        return "{\"$type\":\"gov.irs.factgraph.persisters.EnumWrapper\",\"item\":{\"value\":[\"" + value
                + "\"],\"enumOptionsPath\":\"" + optionsPath + "\"}}";
    }

    static Map<String, String> supported() {
        Map<String, String> m = new HashMap<>();
        m.put("/filerResidenceAndIncomeState", enumValue("me", "/scopedStateOptions"));
        m.put(
                "/address",
                "{\"$type\":\"gov.irs.factgraph.persisters.AddressWrapper\",\"item\":{\"streetAddress\":\"100 Synthetic"
                        + " Ln\",\"city\":\"Augusta\",\"postalCode\":\"04330\",\"stateOrProvence\":\"ME\"}}");
        m.put("/formW2s/#" + W2 + "/writableWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableState", enumValue("sameState", "/incomeFormStateOptions"));
        m.put("/formW2s/#" + W2 + "/writableStateWages", dollar("60000.00"));
        m.put("/formW2s/#" + W2 + "/writableStateWithholding", dollar("2000.00"));
        m.put(
                "/form8949Transactions",
                "{\"$type\":\"gov.irs.factgraph.persisters.CollectionWrapper\",\"item\":{\"items\":[]}}");
        m.put("/scheduleAWantsToItemize", bool(false));
        m.put("/meResidencyStatus", enumValue("fullYear", "/meResidencyOptions"));
        m.put("/meHasSchedule1AOr1S", bool(false));
        m.put("/meItemizes", bool(false));
        m.put("/meHasCredits", bool(false));
        m.put("/meHasUseTax", bool(false));
        m.put("/meHasOtherPayments", bool(false));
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
            assertEquals(Me1040MePdfForm.STATUS_SINGLE, form.getField("radStatus").getValueAsString());
            assertEquals(Me1040MePdfForm.RESIDENT, form.getField("Residency status").getValueAsString());
            assertEquals(Me1040MePdfForm.STANDARD, form.getField("Type of filing").getValueAsString());
            assertEquals("Fakey", form.getField("Form 1040ME Your First Name").getValueAsString());
            assertEquals("T", form.getField("Form 1040ME Middle Initial").getValueAsString());
            assertEquals("McTestface", form.getField("Form 1040ME Last name").getValueAsString());
            assertEquals("100 Synthetic Ln", form.getField("Form 1040ME Current mailing address").getValueAsString());
            assertEquals("Augusta", form.getField("Form 1040ME City or town").getValueAsString());
            assertEquals("ME", form.getField("Form 1040ME State").getValueAsString());
            assertEquals("04330", form.getField("Form 1040ME Zip code").getValueAsString());
            assertEquals("555555555", form.getField("Form 1040ME Your social security number").getValueAsString());
            assertNotEquals("Yes", form.getField("65 or over").getValueAsString());
            assertNotEquals("Yes", form.getField("Blind").getValueAsString());
            assertNotEquals("Yes", form.getField("Line 17a").getValueAsString());
            assertEquals("1", form.getField("1040ME Total number of exemptions").getValueAsString());
            assertEquals("0", form.getField("1040ME Total qualifying children and dependents").getValueAsString());
            assertEquals("60000", form.getField("1040ME Federal adjusted gross income").getValueAsString());
            assertEquals("0", form.getField("1040ME Income modifications additions").getValueAsString());
            assertEquals("0", form.getField("1040ME Income modifications subtractions").getValueAsString());
            assertEquals("60000", form.getField("1040ME Maine adjusted gross income").getValueAsString());
            assertEquals("15700", form.getField("1040ME Deduction").getValueAsString());
            assertEquals("5300", form.getField("1040ME Exemption").getValueAsString());
            assertEquals("39000", form.getField("1040ME Taxable income").getValueAsString());
            assertEquals("2372", form.getField("1040ME Income tax").getValueAsString());
            assertEquals("0", form.getField("1040ME Tax credit recapture").getValueAsString());
            assertEquals("0", form.getField("1040ME Nonresident credit").getValueAsString());
            assertEquals("2372", form.getField("1040ME Total tax").getValueAsString());
            assertEquals("0", form.getField("1040ME Tax credits").getValueAsString());
            assertEquals("2372", form.getField("1040ME Net tax").getValueAsString());
            assertEquals("2000", form.getField("1040ME Tax payments").getValueAsString());
            assertEquals(
                    "0",
                    form.getField(
                                    "1040ME 2019 estimated payments and 2018 carry forwards, and real estate withholding payments")
                            .getValueAsString());
            assertEquals("0", form.getField("1040ME Refunable tax credit").getValueAsString());
            assertEquals("0", form.getField("1040ME Property tax fairness credit").getValueAsString());
            assertEquals("0", form.getField("1040ME Sales tax fairness credit").getValueAsString());
            assertEquals("2000", form.getField("1040ME Total").getValueAsString());
            assertEquals("0", form.getField("1040ME If amended return, enter overpayment").getValueAsString());
            assertEquals("2000", form.getField("1040ME Line 25f minus line 26").getValueAsString());
            assertEquals("0", form.getField("1040ME Income tax overpaid").getValueAsString());
            assertEquals("372", form.getField("1040ME Income tax underpaid").getValueAsString());
            assertEquals("0", form.getField("1040ME Use tax (sales tax)").getValueAsString());
            assertEquals("0", form.getField("1040ME Sales tax on casual rentals of living quarters").getValueAsString());
            assertEquals("0", form.getField("1040ME Charitable contributions and park passes").getValueAsString());
            assertEquals("0", form.getField("1040ME Underpayment of Estimated Tax").getValueAsString());
            assertEquals("0", form.getField("Net overpayment").getValueAsString());
            assertEquals("0", form.getField("1040ME Amount to be credited to 2019 estimated tax").getValueAsString());
            assertEquals("0", form.getField("1040ME Refund").getValueAsString());
            assertEquals("372", form.getField("Total amount due").getValueAsString());
        }
    }
}
