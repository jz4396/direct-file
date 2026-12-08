// Form 8815 exclusion of interest on series EE and I U.S. savings bonds issued after 1989.
// Form 8815 (2026) https://www.irs.gov/pub/irs-pdf/f8815.pdf (SHA-256
// d4d100ec4c5e18b5ecb5f0b185965a18a158a4d2da64c377dd2c40d344964419) p. 1: line 14 goes on Schedule B line 3.
// Line 9: modified adjusted gross income of $116,800 or more ($182,650 or more if married filing jointly) stops
// the exclusion. Instructions for Form 8815 (2026) https://www.irs.gov/pub/irs-pdf/i8815.pdf (SHA-256
// c2b10b3f73bb74e8d7c49e1a4ae7e00676ba4ad8adccfad2bef08bb1114281a4) p. 1: any filing status except married filing
// separately. 2026 Instructions for Schedule B (Form 1040) https://www.irs.gov/pub/irs-pdf/i1040sb.pdf (SHA-256
// cb1efb3dd0da7c6ec7eaab7a8f59730c323a692ff96dba679fe94515facc73c0) PDF p. 2, Line 3.
// 26 U.S.C. 135(a) and 135(d)(3) (https://www.law.cornell.edu/uscode/text/26/135).
import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { createBooleanWrapper, createCollectionWrapper, createDollarWrapper } from '../persistenceWrappers.js';
import { setupFactGraph } from '../setupFactGraph.js';
import { baseFilerData, mfsFilerData, mfjFilerData, singleFilerData } from '../testData.js';

type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const get = (fg: Fg, p: string) => fg.get(p as ConcretePath);
const ASK = `/askForm8815`;
const KO = `/flowKnockoutForm8815`;
const ANSWER = `/excludesInterestOnEducationSavingsBonds`;
const id = `88150000-0000-4000-8000-000000000001`;

const build = (status: Record<string, unknown>, box3: string, answer?: boolean) =>
  setupFactGraph({
    ...baseFilerData,
    ...status,
    '/interestReports': createCollectionWrapper([id]),
    [`/interestReports/#${id}/has1099`]: createBooleanWrapper(true),
    [`/interestReports/#${id}/writable1099Amount`]: createDollarWrapper(`1000`),
    [`/interestReports/#${id}/writableInterestOnGovernmentBonds`]: createDollarWrapper(box3),
    ...(answer === undefined ? {} : { [ANSWER]: createBooleanWrapper(answer) }),
  }).factGraph;

const completeFalse = (g: Fg, path: string) => {
  const result = get(g, path);
  expect(result.complete, path).toBe(true);
  expect(result.get, path).toBe(false);
};

describe(`Form 8815 education savings bond exclusion (#86)`, () => {
  it(`asks when box 3 is more than zero and the filer is not married filing separately`, ({ task }) => {
    task.meta.testedFactPaths = [`/hasInterestOnGovernmentBonds`, ASK];
    const single = build(singleFilerData, `500`);
    expect(get(single, `/hasInterestOnGovernmentBonds`).get).toBe(true);
    expect(get(single, ASK).get).toBe(true);
    const joint = build(mfjFilerData, `1`);
    expect(get(joint, ASK).get).toBe(true);
  });

  it(`is not asked when box 3 is zero, and a stored Yes does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [ASK, KO];
    const none = build(singleFilerData, `0`);
    completeFalse(none, `/hasInterestOnGovernmentBonds`);
    completeFalse(none, ASK);
    completeFalse(none, KO);
    const stale = build(singleFilerData, `0`, true);
    completeFalse(stale, ASK);
    completeFalse(stale, KO);
  });

  it(`Yes stops the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowIsKnockedOut`];
    const g = build(singleFilerData, `500`, true);
    expect(get(g, ASK).get).toBe(true);
    expect(get(g, KO).complete).toBe(true);
    expect(get(g, KO).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`an unanswered question stays incomplete`, ({ task }) => {
    task.meta.testedFactPaths = [ASK, KO, `/flowIsKnockedOut`];
    const g = build(singleFilerData, `500`);
    expect(get(g, ASK).get).toBe(true);
    expect(get(g, ANSWER).complete).toBe(false);
    expect(get(g, KO).complete).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(false);
  });

  it(`No does not stop the return`, ({ task }) => {
    task.meta.testedFactPaths = [KO, `/flowIsKnockedOut`];
    const g = build(singleFilerData, `500`, false);
    completeFalse(g, KO);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
  });

  it(`married filing separately is not asked, and a stored Yes is false`, ({ task }) => {
    task.meta.testedFactPaths = [ASK, KO];
    const unanswered = build(mfsFilerData, `500`);
    expect(get(unanswered, `/hasInterestOnGovernmentBonds`).get).toBe(true);
    completeFalse(unanswered, ASK);
    completeFalse(unanswered, KO);
    const staleYes = build(mfsFilerData, `500`, true);
    completeFalse(staleYes, ASK);
    completeFalse(staleYes, KO);
  });
});
