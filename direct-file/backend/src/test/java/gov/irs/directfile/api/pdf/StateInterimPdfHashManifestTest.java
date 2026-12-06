package gov.irs.directfile.api.pdf;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

/**
 * #123: pdf/2026/state-interim-pdf-sha256.txt pins the SHA-256 of each state form committed as an interim tax year 2026
 * template (the latest published year, kept in the file name), as downloaded from the state's site. Recompute every hash
 * against the committed file so a template cannot change without the manifest and its year-based field map being
 * reviewed again.
 */
class StateInterimPdfHashManifestTest {

    static final String PA_DOR = "https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/";
    static final String IDOR = "https://tax.illinois.gov/";
    static final String NCDOR = "https://www.ncdor.gov/";
    static final String ADOR = "https://azdor.gov/";
    static final String MDOR = "https://www.mass.gov/";
    static final String IDAHO = "https://tax.idaho.gov/";
    static final String KDOR = "https://ksrevenue.gov/";
    static final String NMTRD = "https://realfile.tax.newmexico.gov/";
    static final String WIDOR = "https://www.revenue.wi.gov/";
    static final String NJTREASURY = "https://www.nj.gov/";
    static final String NYTAX = "https://www.tax.ny.gov/";
    static final String MRS = "https://www.maine.gov/revenue/";
    static final String OREGON = "https://www.oregon.gov/";
    static final String LDR = "https://dam.ldr.la.gov/";
    static final String FTB = "https://www.ftb.ca.gov/";

    @Test
    void committedStateInterimPdfsMatchPinnedSha256() throws Exception {
        int checked = 0;
        try (BufferedReader r = new BufferedReader(new InputStreamReader(
                new ClassPathResource("pdf/2026/state-interim-pdf-sha256.txt").getInputStream(),
                StandardCharsets.UTF_8))) {
            String row;
            while ((row = r.readLine()) != null) {
                if (row.isBlank() || row.startsWith("#")) {
                    continue;
                }
                String[] cols = row.trim().split("\\s+");
                assertTrue(cols.length >= 3, "manifest row has <sha256> <path> <url>: " + row);
                if (cols[2].startsWith(PA_DOR)) {
                    if (cols[1].matches(".*/\\d{4}_[^/]+")) {
                        String year = cols[1].replaceAll(".*/(\\d{4})_[^/]*$", "$1");
                        assertTrue(
                                cols[2].contains("/" + year + "/" + year + "_"),
                                "file name keeps the source year: " + row);
                    } else {
                        assertEquals(
                                "PA40C/en/pa-40c.pdf",
                                cols[1],
                                "only the undated PA-40 C (EX) 03-26 file omits a year stamp");
                        assertTrue(cols[2].endsWith("/pa-40c.pdf"), "PA-40 C source URL: " + row);
                    }
                } else if (cols[2].startsWith(IDOR)) {
                    assertTrue(
                            cols[1].matches("IL(1040|WIT)/en/2025_.*\\.pdf"),
                            "Illinois interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(NCDOR)) {
                    assertTrue(
                            cols[1].matches("NCD400/en/2025_.*\\.pdf"),
                            "North Carolina interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(ADOR)) {
                    assertTrue(
                            cols[1].matches("AZ140/en/2025_.*\\.pdf"),
                            "Arizona interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(MDOR)) {
                    assertTrue(
                            cols[1].matches("MA(1|HC)/en/2025_.*\\.pdf"),
                            "Massachusetts interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(IDAHO)) {
                    assertTrue(
                            cols[1].matches("ID40/en/2025_.*\\.pdf"),
                            "Idaho interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(KDOR)) {
                    assertTrue(
                            cols[1].matches("KS40/en/2025_.*\\.pdf"),
                            "Kansas interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(NMTRD)) {
                    assertTrue(
                            cols[1].matches("NMPIT1/en/2025_.*\\.pdf"),
                            "New Mexico interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(WIDOR)) {
                    assertTrue(
                            cols[1].matches("WI1/en/2025_.*\\.pdf"),
                            "Wisconsin interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(NJTREASURY)) {
                    assertTrue(
                            cols[1].matches("NJ1/en/2025_.*\\.pdf"),
                            "New Jersey interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(NYTAX)) {
                    assertTrue(
                            cols[1].matches("NYIT(201|2)/en/2025_.*\\.pdf"),
                            "New York interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(MRS)) {
                    assertTrue(
                            cols[1].matches("ME1040ME/en/2025_.*\\.pdf"),
                            "Maine interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(OREGON)) {
                    assertTrue(
                            cols[1].matches("OR40/en/2025_.*\\.pdf"),
                            "Oregon interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(LDR)) {
                    assertTrue(
                            cols[1].matches("IT540/en/2025_.*\\.pdf"),
                            "Louisiana interim template keeps 2025 in the file name: " + row);
                } else if (cols[2].startsWith(FTB)) {
                    assertTrue(
                            cols[1].matches("CA540/en/2025_.*\\.pdf"),
                            "California interim template keeps 2025 in the file name: " + row);
                } else {
                    fail("source is the PA, Illinois, North Carolina, Arizona, Massachusetts, Idaho, Kansas, New Mexico, Wisconsin, New Jersey, New York, Maine, Oregon, Louisiana, or California department of revenue: "
                            + row);
                }
                MessageDigest sha = MessageDigest.getInstance("SHA-256");
                try (InputStream in = new ClassPathResource("pdf/2026/" + cols[1]).getInputStream()) {
                    sha.update(in.readAllBytes());
                }
                assertEquals(cols[0], HexFormat.of().formatHex(sha.digest()), cols[1]);
                checked++;
            }
        }
        assertTrue(checked >= 2, "manifest lists the PA-40 and Schedule SP templates");
    }
}
