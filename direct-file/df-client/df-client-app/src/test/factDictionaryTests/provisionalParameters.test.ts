import { describe, it, expect } from 'vitest';
import {
  loadTaxYearConfig,
  loadTaxYearRegistry,
  SourceAuthority,
  TaxYearConfig,
} from '../../fact-dictionary/yearConfig/yearConfig.js';
import {
  provisionalChecklistLines,
  provisionalChecklistText,
  provisionalFindings,
} from '../../fact-dictionary/yearConfig/provisional.js';

/**
 * TY2026 parameters cited only through a draft or a prior-year form stay flagged until a final
 * form is pinned. Statute and Rev. Proc. cites alone count as final. An irs.gov draft lives under
 * /pub/irs-dft/ and has a 64-hex sha256. An irs.gov prior-year source lives under /pub/irs-pdf/.
 * An irs.gov final pdf lives under /pub/irs-pdf/, /pub/irs-drop/, or /pub/irs-irbs/ and has a 64-hex sha256.
 * Mirrors Ty2026ProvisionalParametersTest.
 */
const config = loadTaxYearConfig(loadTaxYearRegistry().currentTaxYear);
const clone = (c: TaxYearConfig): TaxYearConfig => JSON.parse(JSON.stringify(c));

const SHA256_HEX = /^[0-9a-fA-F]{64}$/;

/** irs.gov includes subdomains. The shipped sources use www.irs.gov. */
function isIrsHost(host: string): boolean {
  const lower = host.toLowerCase();
  return lower === `irs.gov` || lower.endsWith(`.irs.gov`);
}

/** Publication-path failures for irs.gov draft, priorYear, and final pdf sources, in source order. */
function irsSourceUrlFindings(yearConfig: TaxYearConfig): string[] {
  const findings: string[] = [];
  for (const [id, source] of Object.entries(yearConfig.sources)) {
    const finalPdf = source.kind === `final` && source.medium === `pdf`;
    if (source.kind !== `draft` && source.kind !== `priorYear` && !finalPdf) {
      continue;
    }
    let url: URL;
    try {
      url = new URL(source.url);
    } catch {
      continue;
    }
    if (!isIrsHost(url.hostname)) {
      continue;
    }
    if (source.kind === `draft`) {
      if (!url.pathname.startsWith(`/pub/irs-dft/`)) {
        findings.push(`${id}: draft irs.gov source is not under /pub/irs-dft/`);
      }
      if (!SHA256_HEX.test(source.sha256 ?? ``)) {
        findings.push(`${id}: draft irs.gov source needs a 64-hex sha256`);
      }
    } else if (source.kind === `priorYear`) {
      if (!url.pathname.startsWith(`/pub/irs-pdf/`)) {
        findings.push(`${id}: priorYear irs.gov source is not under /pub/irs-pdf/`);
      }
    } else if (finalPdf) {
      if (
        !url.pathname.startsWith(`/pub/irs-pdf/`) &&
        !url.pathname.startsWith(`/pub/irs-drop/`) &&
        !url.pathname.startsWith(`/pub/irs-irbs/`)
      ) {
        findings.push(`${id}: final irs.gov pdf source is not under /pub/irs-pdf/, /pub/irs-drop/, or /pub/irs-irbs/`);
      }
      if (!SHA256_HEX.test(source.sha256 ?? ``)) {
        findings.push(`${id}: final irs.gov pdf source needs a 64-hex sha256`);
      }
    }
  }
  return findings;
}

const fact = (c: TaxYearConfig, path: string) => {
  const parameter = c.parameters.find((p) => p.fact === path);
  if (!parameter) {
    throw new Error(`missing ${path}`);
  }
  return parameter;
};

const MISSING = `/form6251RateOffset: every form or instruction cite is draft or priorYear, but provisional is missing`;
const STALE = `/statusBasedDisabilityIncome: provisional is stale; a form or instruction cite is final`;
const NO_KIND = `f6251-dft: source has no kind`;

describe(`provisional TY2026 parameters`, () => {
  it(`prints the re-pin checklist and accepts the shipped flags`, () => {
    const text = provisionalChecklistText(config);
    // The checklist is the re-pin sweep's list; it has to show up in the test output.
    // eslint-disable-next-line no-console
    console.log(text);
    expect(provisionalFindings(config)).toEqual([]);
    const lines = provisionalChecklistLines(config);
    const flagged = [
      ...config.parameters.filter((p) => p.provisional),
      ...config.pendingReview.filter((p) => p.provisional),
    ];
    expect(lines).toHaveLength(flagged.length);
    for (const path of [
      `/ksTaxTableLimit`,
      `/idFoodTaxCreditPerFiler`,
      `/maTaxTableThreshold`,
      `/ilExemptionAgiLimit`,
      `/azTaxRate`,
      `/ncStandardDeductionHoh`,
      `/form6251RateOffset`,
      // i1040gi-dft is on this parameter. /MFSFilingThresholdAmount is pendingReview, below.
      `/socialSecurityBenefitsWkshtLine10`,
      // The spec's examples did not name i8960-dft. The guard requires the flag.
      `/netInvestmentIncomeThresholdForMfs`,
    ]) {
      expect(
        lines.some((line) => line.startsWith(`- ${path} (`)),
        path
      ).toBe(true);
    }
    expect(lines.some((line) => line.startsWith(`- /MFSFilingThresholdAmount pendingReview`))).toBe(true);
    // Final Schedule SE plus the final SSA notice: not provisional.
    expect(lines.some((line) => line.includes(`/seOptionalMethodMaximumIncome`))).toBe(false);
    expect(lines.some((line) => line.includes(`/statusBasedDisabilityIncome`))).toBe(false);
    expect(fact(config, `/maxCtcAmount`).provisional).toBeUndefined();
  });

  it(`fails when every form cite is interim and provisional is missing`, () => {
    const edited = clone(config);
    delete fact(edited, `/form6251RateOffset`).provisional;
    expect(provisionalFindings(edited)).toEqual([MISSING]);
  });

  it(`fails when provisional remains on a final form cite`, () => {
    const edited = clone(config);
    fact(edited, `/statusBasedDisabilityIncome`).provisional = {
      reason: `stale`,
      repinFrom: `nowhere`,
      tracking: `#91`,
    };
    expect(provisionalFindings(edited)).toEqual([STALE]);
  });

  it(`fails when a source has no kind`, () => {
    const edited = clone(config);
    delete (edited.sources[`f6251-dft`] as { kind?: SourceAuthority }).kind;
    expect(provisionalFindings(edited)).toEqual([NO_KIND]);

    const legacy = clone(config);
    legacy.sources[`rp-2025-32`].kind = `pdf` as SourceAuthority;
    expect(provisionalFindings(legacy)).toEqual([`rp-2025-32: source has no kind`]);
  });

  it(`fails when provisional is missing reason, repinFrom, or tracking`, () => {
    const edited = clone(config);
    fact(edited, `/form6251RateOffset`).provisional = { reason: ``, repinFrom: ``, tracking: `` };
    expect(provisionalFindings(edited)).toEqual([
      `/form6251RateOffset: provisional needs reason, repinFrom, and tracking`,
    ]);
  });

  it(`accepts irs.gov draft, priorYear, and final pdf publication urls on the shipped file`, () => {
    expect(irsSourceUrlFindings(config)).toEqual([]);
  });

  it(`fails when a draft irs.gov source is under /pub/irs-pdf/`, () => {
    const edited = clone(config);
    edited.sources[`f6251-dft`].url = `https://www.irs.gov/pub/irs-pdf/f6251.pdf`;
    expect(irsSourceUrlFindings(edited)).toEqual([`f6251-dft: draft irs.gov source is not under /pub/irs-dft/`]);
  });

  it(`fails when a draft irs.gov source has no sha256`, () => {
    const edited = clone(config);
    delete edited.sources[`f6251-dft`].sha256;
    expect(irsSourceUrlFindings(edited)).toEqual([`f6251-dft: draft irs.gov source needs a 64-hex sha256`]);
  });

  it(`fails when a priorYear irs.gov source is under /pub/irs-dft/`, () => {
    const edited = clone(config);
    const source = edited.sources[`f6251-dft`];
    source.kind = `priorYear`;
    source.url = `https://www.irs.gov/pub/irs-dft/f6251--dft.pdf`;
    expect(irsSourceUrlFindings(edited)).toEqual([`f6251-dft: priorYear irs.gov source is not under /pub/irs-pdf/`]);
  });

  it(`fails when a final irs.gov pdf is under /pub/irs-dft/`, () => {
    const edited = clone(config);
    edited.sources[`f1040sr`].url = `https://www.irs.gov/pub/irs-dft/f1040sr--dft.pdf`;
    expect(irsSourceUrlFindings(edited)).toEqual([
      `f1040sr: final irs.gov pdf source is not under /pub/irs-pdf/, /pub/irs-drop/, or /pub/irs-irbs/`,
    ]);
  });

  it(`fails when a final irs.gov pdf has no sha256`, () => {
    const edited = clone(config);
    delete edited.sources[`f1040sr`].sha256;
    expect(irsSourceUrlFindings(edited)).toEqual([`f1040sr: final irs.gov pdf source needs a 64-hex sha256`]);
  });
});
