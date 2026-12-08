// Golden end-to-end scenarios (synthetic data), #135: profiles 5 and 7, profile A (dividends + NIIT), profile B
// (Florida only), profile C (PA to FL part-year resident with AMT and NIIT), profile D (head of household, 65 or
// older, itemizing, with a qualifying child), profile E (PA to FL part-year resident with AMT and dividends),
// profile F (full-year Pennsylvania resident, head of household, with AMT and Schedule C), profile G (married
// filing jointly, Florida, two qualifying children: Schedule 8812, Form 2441 and the EITC), profile H
// (full-year Pennsylvania resident, Schedule E Part I residential rental, and dividends), profile I
// (married filing jointly, Florida, wages, standard deduction, AMTI inside the exemption phaseout),
// profile J (full-year Florida resident, single: W-2, Form 1099-DIV boxes 1a, 1b, and 2a, and Schedule E
// Part I rental income), and profile K (Florida full-year single, one Schedule C, Form 8995 with the line 14
// income limitation), and profile L (Florida full-year single: W-2, Schedule C, and Form 1099-INT boxes 8 and 9,
// with the box 9 amount on Form 6251 line 2g producing alternative minimum tax), and profile M
// (Golden M: full-year Pennsylvania resident, W-2 wages $60,000 with box 17 PA withholding $1,842,
// and one Schedule C, so PA-40 and PA-40 C both print on the public path), and profile N
// (Golden N: full-year Pennsylvania resident, single, W-2 wages $600,000, Form 6251 exemption phaseout, and
// Form 8959), and profile O
// (Golden O: full-year Florida resident, single, W-2 wages $150,000, Form 1099-DIV boxes 1a, 1b, 2a, 2f, and 6,
// and Schedule K-1 (Form 1041) boxes 3 and 4a, through Schedule D and the qualified dividends and capital gain
// tax worksheet in the 24% bracket, with an AMT check), and profile P
// (Golden P: full-year Alaska resident, single, W-2 wages $55,000 and the $1,200 Alaska Permanent Fund Dividend
// on Schedule 1 line 8g, with no state return), and profile Q
// (Golden Q: full-year Pennsylvania resident, married filing jointly, two qualifying children, Form 8812, no
// Form 2441), and profile R
// (Golden R: full-year Florida resident, head of household, one qualifying child age 10, Schedule A with the
// SALT cap and the 0.5% charitable floor, and Form 6251 line 2g private activity bond interest so AMT is owed),
// and profile S
// (Golden S: full-year Florida resident, married filing jointly, both under 65, no dependents, standard deduction,
// two W-2s, and Form 1099-DIV boxes 12 and 13 so Form 6251 line 2a and line 2g produce alternative minimum tax,
// with Form 8959 on the combined Medicare wages), and profile T
// (Golden T: full-year Florida resident, married filing jointly, both under 65, no dependents, standard deduction,
// one primary W-2, a spouse-owned Schedule C and Schedule SE, Form 1099-DIV box 2d through the Schedule D Tax
// Worksheet, the section 199A deduction, and estimated tax payments), and profile U
// (Golden U: full-year Florida resident, single, under 65, no dependents, standard deduction, Form 1099-DIV
// boxes 1a, 1b, 2a, 12, and 13, Form 6251 Part III, and Form 8960), and profile V
// (Golden V: single filer who moves from Pennsylvania to Florida on July 1, wages only, PA-40 part-year oval P),
// and profile W
// (Golden W: full-year Arizona resident, married filing jointly, both under 65, no dependents, two W-2s, Form 140),
// and profile X
// (Golden X: full-year Pennsylvania resident, married filing jointly, both under 65, no dependents, two W-2s, Form
// 8959 at the joint threshold with no employer withholding, and an AMT check that does not apply), and profile Y
// (Golden Y: full-year Florida resident, married filing separately, under 65, no dependents, standard deduction,
// one W-2, and Form 1099-INT boxes 8 and 9 so Form 6251 line 2g produces alternative minimum tax, with Form 8959
// at the $125,000 married-filing-separately threshold), and profile Z
// (Golden Z: full-year Pennsylvania resident, married filing separately, under 65, no dependents, standard deduction,
// one W-2 and Form 1099-DIV boxes 1a and 1b, so the MFS AMT exemption phases out and Form 6251 Part III produces
// alternative minimum tax, with Form 8960 and Form 8959 at the married-filing-separately thresholds), and profile AA
// (Golden AA: full-year Pennsylvania resident, married filing jointly, under 65, no dependents, standard deduction,
// two W-2s and Form 1099-DIV boxes 1a and 1b, so the joint AMT exemption phases out and Form 6251 Part III produces
// alternative minimum tax, with Form 8960 and Form 8959, including Part V withholding, at the joint thresholds), and
// profile AB
// (Golden AB: full-year Pennsylvania resident, head of household, one qualifying child under 17, standard deduction,
// one W-2 and Form 1099-DIV boxes 1a and 1b equal, so the unmarried AMT exemption phases out and Form 6251 Part III
// produces alternative minimum tax, with Form 8960 at the $200,000 threshold and a fully phased-out child tax credit), and
// profile AC
// (Golden AC: full-year Pennsylvania resident, married filing jointly, under 65, no dependents, standard deduction,
// two W-2s each at or under $200,000, Form 1099-INT box 1, and Form 1099-DIV boxes 1a and 1b, so the joint AMT
// exemption phases out and Form 6251 Part III produces alternative minimum tax, with Form 8960 and Form 8959 at the
// joint thresholds and no employer 0.9% withholding), and profile AD
// (Golden AD: full-year Florida resident, single, under 65, no dependents, standard deduction, one W-2 of $650,000
// and Form 1099-INT of $2,000, so the unmarried AMT exemption phases out, Form 8959 is $4,050, and Form 8960 is $76,
// with no state return), and profile AE
// (Golden AE: full-year Florida resident, single, under 65, no dependents, standard deduction, one W-2 of $180,000
// and Schedule K-1 (Form 1041) box 1 $5,000 plus box 12 code A $40,000, so Form 6251 line 2j produces alternative
// minimum tax of $1,940, with no Form 8959, no Form 8960, and no state return), and profile AF
// (Golden AF: single filer who moves from Florida to Pennsylvania on April 1, wages only, PA-40 part-year oval P,
// school code 22275), and profile AG
// (Golden AG: full-year Florida resident, single, Schedule A real estate tax at the $40,400 cap, Form 1099-INT
// boxes 8 and 9, Form 6251 line 2a and line 2g, alternative minimum tax of $5,144).
// The fixtures are in goldenProfiles.ts.
// Every expected figure below was worked by hand from the cited source, line by line.
//
// Sources (page = PDF page):
// [RP] Rev. Proc. 2025-32, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
//      (SHA-256 e9ada115fb43a4af5ea326ca91edd40ab0bf29b9be01d2c13d7b8fa96214635b)
//      p. 11 §4.01 Table 3 (unmarried): "Over $12,400 but not over $50,400 $1,240 plus 12% of the excess over
//      $12,400"; "Over $50,400 but not over $105,700 $5,800 plus 22% of the excess over $50,400"; "Over $201,775 but
//      not over $256,225 $41,024 plus 32% of the excess over $201,775"; "Over $256,225 but not over $640,600 $58,448
//      plus 35% of the excess over $256,225"; "Over $640,600 $192,979.25 plus 37% of the excess over $640,600".
//      p. 10 §4.01 Table 1 (joint): "Over $100,800 but not over $211,400 $11,600 plus 22% of the excess over
//      $100,800". p. 11 Table 3 (unmarried) and pp. 11-12 Table 4 (married filing separately) both: "Over $105,700
//      but not over $201,775 $17,966 plus 24% of the excess over $105,700".
//      p. 13 §4.03: "All Other Individuals $49,450 $545,500" (maximum zero rate / 15% rate amounts); "Married
//      Individuals Filing Joint Returns and Surviving Spouse $98,900 $613,700"; "Married Individuals Filing Separate
//      Returns $49,450 $306,850".
//      p. 16 §4.10: "Unmarried Individuals (other than Surviving Spouses) $90,100"; "the excess taxable income above
//      which the 28 percent tax rate applies is: ... All Other Taxpayers $244,500".
//      p. 17 §4.10: "Unmarried Individuals (other than Surviving Spouses) $500,000 $680,200" (threshold, complete
//      phaseout).
//      p. 16 §4.10: AMT exemption "Joint Returns or Surviving Spouses $140,200"; "Unmarried Individuals (other than
//      Surviving Spouses) $90,100" (married filing separately: half the joint amount, $70,100).
//      p. 18 §4.14(1): "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100";
//      "Married Individuals Filing Joint Returns and Surviving Spouses $32,200".
// [GI] Form 1040 instructions (2025), https://www.irs.gov/pub/irs-pdf/i1040gi.pdf
//      (SHA-256 482e9c487c608f1bbeaceef35bc3c0933e8b35443cfff447e4279d590468364a)
//      p. 36: "If your taxable income is less than $100,000, you must use the Tax Table, later in these
//      instructions, to figure your tax." p. 69 Tax Table: row "3,000 3,050" single "303", i.e. the tax on the row
//      midpoint (10% x $3,025 = $302.50), rounded. p. 38 Qualified Dividends and Capital Gain Tax Worksheet, lines
//      1-25 (the 2025 dollar amounts on lines 6 and 13 are replaced by the [RP] p. 13 amounts).
// [6251] Form 6251 (2026) draft, https://www.irs.gov/pub/irs-dft/f6251--dft.pdf
//      (SHA-256 a547fc9d629e1f04bdc30e088214c716667b88cb1b45447c580c0ae33095b5cc) p. 2 lines 1-11, p. 3 Part III:
//      line 18 "If line 17 is $244,500 or less ... multiply line 17 by 26% (0.26). Otherwise, multiply line 17 by
//      28% (0.28) and subtract $4,890"; line 39 the same on line 12; line 40 "Enter the smaller of line 38 or
//      line 39 here and on line 7".
// [55] IRC §55(b)(1)(A), https://www.law.cornell.edu/uscode/text/26/55: "26 percent of so much of the taxable excess
//      as does not exceed $175,000, plus (ii) 28 percent of so much of the taxable excess as exceeds $175,000"
//      ($175,000 adjusted to $244,500 by [RP] p. 16).
// [3101] IRC §3101(b), https://www.law.cornell.edu/uscode/text/26/3101: (b)(1) "a tax equal to 1.45 percent of the
//      wages"; (b)(2) "a tax equal to 0.9 percent of wages ... which are in excess of— ... (C) in any other case,
//      $200,000."
// [3102] IRC §3102(f)(1), https://www.law.cornell.edu/uscode/text/26/3102: "In the case of any tax imposed by
//      section 3101(b)(2), subsection (a) shall only apply to the extent to which the taxpayer receives wages from
//      the employer in excess of $200,000, and the employer may disregard the amount of wages received by such
//      taxpayer's spouse." So each W-2's box 6 is 1.45% of its box 5 plus 0.9% of that employer's box 5 over
//      $200,000, whatever the filing status; Form 8959 Part V credits the 0.9% part (line 24, 1040 line 25c).
// [1411] IRC §1411, https://www.law.cornell.edu/uscode/text/26/1411: (a)(1) "a tax equal to 3.8 percent of the lesser
//      of— (A) net investment income for such taxable year, or (B) the excess (if any) of— (i) the modified adjusted
//      gross income for such taxable year, over (ii) the threshold amount"; (b)(1) "in the case of a taxpayer making a
//      joint return under section 6013 or a surviving spouse (as defined in section 2(a)), $250,000"; (b)(2) "in the
//      case of a married taxpayer (as defined in section 7703) filing a separate return, ½ of the dollar amount
//      determined under paragraph (1)"; (b)(3) "in any other case, $200,000"; (c)(1)(A)(i) net investment income
//      includes "gross income from interest, dividends, annuities, royalties, and rents". §1411 has no inflation
//      adjustment. Instructions for Form 8960 (2026) draft, https://www.irs.gov/pub/irs-dft/i8960--dft.pdf
//      (SHA-256 e0af7d344185a3dc0d50975261ab7cb3e7e0777d12c00cb2a91a83c61220cf40) p. 3: "Married filing jointly or
//      Qualifying surviving spouse is $250,000. • Married filing separately is $125,000. • Single or Head of
//      household is $200,000."
// [FL] Fla. Const. art. VII, §5(a), https://www.flsenate.gov/Laws/Constitution: "No tax upon estates or
//      inheritances or upon the income of natural persons who are residents or citizens of the state shall be levied
//      by the state, or under its authority, in excess of the aggregate of amounts which may be allowed to be
//      credited upon or deducted from any similar tax levied by the United States or any state."
//      The PA-40 template is printed only when /stateReturnPaFiled (pdf/2026/PA40/en/configuration.yml includeWhen).
// [PA] PA-40 IN (2025), https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/documents/formsandpublications/formsforindividuals/pit/documents/2025/2025_pa-40in.pdf
//      (SHA-256 e8996504a4302a65055e697ba6301a3e41a411a4802645a5fc5f653f7538c172; the 2026 booklet is not yet
//      published). p. 6 (P) Part-Year Resident: "PA law taxes part-year residents on all income from all sources
//      while a PA resident, and all income (loss) earned, received, and realized from PA sources when not a resident
//      of Pennsylvania." p. 10: "Box 16 of your Form W-2 usually shows your PA-taxable compensation if the W-2
//      includes PA withholding in Box 17." p. 14 LINE 2: "Report all PA-taxable interest income received or
//      credited during the year." p. 20 LINE 9: "Add only the positive income amounts from Lines 1c through 8."
//      p. 21 LINE 11: "Subtract Line 10 from Line 9." LINE 12: "Multiply Line 11 by 3.07 percent (0.0307)."
//      LINE 13: "Enter your total PA tax withheld from Box 17 of your federal Form(s) W2." p. 23 LINE 24: "Add Lines
//      13, 18, 21, 22, and 23." p. 24 LINE 29: "Subtract Line 12 (and subtract Lines 25 and 27, if you entered amounts
//      on these lines) from Line 24, and enter the difference here." p. 32 PA Schedule B: PA-40 line 3 is
//      federal line 3b only without Schedule B adjustments; line 4 is "dividend income for a part-year resident
//      taxpayer during the period the taxpayer was a nonresident". p. 43: "As a nonresident, you do not pay PA
//      income tax on ordinary interest, ordinary dividends, and any gain you realize on the sale, exchange, or
//      disposition of intangible personal property, such as stocks and bonds."
// [SD] Schedule D (Form 1040) (2026) draft, https://www.irs.gov/pub/irs-dft/f1040sd--dft.pdf
//      (SHA-256 0df9af0711964b3198ea04bb0037b29d6afa85578a671553daed46251630b5f1) p. 2: line 15 "Net long-term
//      capital gain or (loss). Combine lines 8a through 14 in column (h)."; line 16 "Combine lines 7 and 15 and enter
//      the result"; line 17 "Are lines 15 and 16 both gains?"; line 20 "Are lines 18 and 19 both zero or blank and you
//      are not filing Form 4952?"
// [8960] Form 8960 (2026) draft, https://www.irs.gov/pub/irs-dft/f8960--dft.pdf
//      (SHA-256 2306f4f334a8b3b1ed73fd5045dec86eed194902923462bf485431c756f66982) p. 2: line 5a "Net gain or loss
//      from disposition of property"; line 8 "Total investment income"; line 12 "Net investment income"; line 15
//      "Subtract line 14 from line 13"; line 16 "Enter the smaller of line 12 or line 15"; line 17 "Multiply line 16
//      by 3.8% (0.038)." IRC §1411(c)(1)(A)(iii): "net gain (to the extent taken into account in computing taxable
//      income) attributable to the disposition of property".
// [55d] IRC §55(d), https://www.law.cornell.edu/uscode/text/26/55, as amended by Pub. L. 119-21 §70107 (taxable years
//      beginning after December 31, 2025): (d)(4)(A)(ii)(IV) substitutes "50 percent" for "25 percent" in the (d)(2)
//      exemption phaseout. [RP] p. 17 complete phaseout $680,200 = $500,000 + 2 x $90,100.
// [TRC] Tax Reform Code of 1971 §302 (72 P.S. §7302),
//      https://codes.findlaw.com/pa/title-72-ps-taxation-and-fiscal-affairs/pa-st-sect-72-7302/: (a) "a tax upon each
//      dollar of income received by that resident during that resident's taxable year at the rate of three and seven
//      hundredths per cent"; (b) a nonresident is taxed on "each of the classes of income hereinafter enumerated in
//      section 303 from sources within this Commonwealth".
// [PA43] [PA] p. 43, Compensation: "As a nonresident, you pay PA income tax on compensation for services you perform
//      in Pennsylvania. Your PA employer should report and withhold PA tax from the exact amount of your PA-taxable
//      compensation. If your employer does not report, or incorrectly reports, your PA-taxable compensation, you must
//      use PA Schedule NRH to apportion your compensation and any allowable employee business expenses." Also [PA]
//      p. 7: spouses "must file separate returns if: ... 2. Your taxable years begin on different dates for
//      part-year residents"; the spouse's residency isn't collected, so a joint part-year return stops. p. 17 LINE 5:
//      "Report your total net gains (losses) on PA Schedule D."
// [SSA] https://www.ssa.gov/employer/randomizationfaqs.html: "SSN randomization will not assign group number 00 or
//      serial number 0000. SSNs containing group number 00 or serial number 0000 will continue to be invalid."
// [EITC] Rev. Proc. 2025-32 p. 15 §4.06(1): "Completed Phaseout Amount (All other filing statuses)" with no qualifying
//      children "$19,540". IRC §32(m), https://www.law.cornell.edu/uscode/text/26/32: "a taxpayer identification
//      number means a social security number issued to an individual by the Social Security Administration". The
//      fixture SSNs other than profiles C, D, F, G, Q, R, S, T, U, V, W, X, Y, Z, AA, AB, AC, AD, AE, AF, and AG are in the 900 area, which SSA never issues; the app reads them
//      as neither an SSN nor (with these group numbers) an ITIN, so EITC is $0 on those profiles. Profile H uses
//      900-46-1009 (group 46, outside the ITIN ranges). Profile J uses 900-49-1012 (group 49, outside the ITIN
//      ranges; an ITIN group is 50-65, 70-88, 90-92, or 94-99). Profile M uses 900-40-1014 (group 40, outside
//      the ITIN ranges). Profile N uses 900-36-1015 (group 36, outside the ITIN ranges). Profile O uses
//      900-35-1016 (group 35, outside the ITIN ranges). Profile P uses 900-33-1017 (group 33, outside the ITIN
//      ranges). Profiles C and D use
//      444-00-4444 (group 00, never issued [SSA]), which the app reads as an SSN. Profile F uses 444-00-1007 and the
//      child uses 444-00-1008, also group 00. Profile G uses 444-00-2001 through 444-00-2004, also group 00.
//      Profile Q uses 444-00-2005 through 444-00-2008, also group 00. Profile R uses 444-00-2009 and 444-00-2010,
//      also group 00: the cite names 9xx SSNs, and Tin.isSSN is false for a 9xx area, which would zero the child
//      tax credit under IRC §24(h)(7). Profile S uses 444-00-2011 and 444-00-2012, also group 00: the cite names
//      9xx SSNs, and Tin.isSSN is false for a 9xx area. Profile S has no child. Profile T uses 444-00-2013 and 444-00-2014, also group 00. Profile T has no child. Profile U uses
//      444-00-2015, also group 00. Profile U has no child. Profile V uses 444-00-2016, also group 00. The cite
//      names that SSN. Profile V has no child. Profile W uses 444-00-2017 and 444-00-2018, also group 00,
//      the next pair after Golden V. Profile W has no child. Profile X uses 444-00-2019 and 444-00-2020, also
//      group 00, the next pair after Golden W. The cite names those SSNs. Profile X has no child. Profile Y uses
//      444-00-2021 and 444-00-2022, also group 00, the next pair after Golden X. The cite names those SSNs. Profile Y
//      has no child. Profile Z uses 444-00-2023 and 444-00-2024, also group 00, the next pair after Golden Y. The
//      cite names those SSNs. Profile Z has no child. Profile AA uses 444-00-2025 and 444-00-2026, also group 00,
//      the next pair after Golden Z. The cite names those SSNs. Profile AA has no child. Profile AB uses 444-00-2027
//      and 444-00-2028, also group 00, the next pair after Golden AA. The cite names those SSNs. The child is under
//      17. Profile AC uses 444-00-2029 and 444-00-2030, also group 00, the next pair after Golden AB. Profile AC has
//      no child. Profile AD uses 444-00-2031, also group 00, the next serial after Golden AC. Profile AD has no child.
//      Profile AE uses 444-00-2032, also group 00, the next serial after Golden AD. Profile AE has no child.
//      Profile AF uses 444-00-2033, also group 00, the next serial after Golden AE. Profile AF has no child.
//      Profile AG uses 444-00-2034, also group 00, the next serial after Golden AF. Profile AG has no child.
//      Every childless profile's AGI is above $19,540, so EITC is $0 on each. Profile D's AGI is above the
//      one-child "Completed Phaseout Amount (All other filing statuses)" of "$51,593" ([RP] p. 15 §4.06(1)), and
//      profile F's AGI is above that amount too, so EITC is $0 on both. Profile G is under the two-child joint
//      completed phaseout and its EITC is computed in that block. Profile AB's AGI is above that one-child amount
//      too, so EITC is $0. Profiles D, F, G, Q, and R have a child and a child tax credit. Profile AB has a child and
//      the credit is fully phased out, so the generic $0 assertions still apply. The rest have no child, so their CTC
//      is $0. Profile F's child tax credit is reduced by the §24(b) phaseout. Profile R's is $2,200, computed in
//      that block.
// [AK] AS 43.20.012(a)(1)–(2): "The tax imposed by this chapter does not apply to (1) an individual; (2) a fiduciary"
//      (https://www.akleg.gov/basis/statutes.asp?media=print&secStart=43.20.012&secEnd=43.20.012). The individual tax
//      was repealed by ch. 2 SSSLA 1980. The Permanent Fund Dividend stays federal income only (Schedule 1 line 8g).
//      There's no state return. Full-year Alaska follows the Florida no-state-return path (/stateReturnIsAk). A W-2
//      box 17 above $0 stops the return (/flowKnockoutAlaskaStateWithholding).
// [PFD] Alaska Department of Revenue press release 26-004 (Sept. 18, 2026),
//      https://dor.alaska.gov/docs/default-source/press-releases/2026-004-dor-announces-2026-pfd-amount.pdf: "Alaskans
//      will begin receiving their 2026 Alaska Permanent Fund Dividend (PFD) of $1,000.00, with an additional $200.00
//      energy relief payment." /alaskaPfdAmount is that $1,200 (constants3.xml). 2026 draft Schedule 1
//      (https://www.irs.gov/pub/irs-dft/f1040s1--dft.pdf), form page 1, line 8g: "Alaska Permanent Fund dividends";
//      line 9: "Total other income. Add lines 8a through 8z"; line 10: "Combine lines 1 through 7 and 9. Enter here
//      and on Form 1040, 1040-SR, or 1040-NR, line 8."
// [AZ] Arizona Form 140, azPit cites. 2025 Form 140 instructions are the interim tax year 2026 template. Line 46:
//      "Multiply line 45 by 2.5% (.025) and enter the result." A.R.S. 43-1011 levies the tax. A.R.S. 43-1041(A) and
//      (H) adjust the standard deduction the same way as the federal basic standard deduction ([RP] §4.14). Line 12
//      is federal AGI. Line 42 equals line 12 when additions, subtractions, and exemptions are zero. Line 43 is the
//      standard deduction. Line 45 is line 42 minus line 43. Line 53 is Arizona income tax withheld. Credits on
//      lines 49, 50, and 51 are zero on this return, so the refund is line 53 minus line 46.
import { describe, it, expect } from 'vitest';
import { ConcretePath } from '@irs/js-factgraph-scala';
import { setupFactGraph } from '../setupFactGraph.js';
import { submissionBlockingFacts } from '../../fact-dictionary/generated/submissionBlockingFacts.js';
import fs from 'fs';
import path from 'path';
import { createFlowConfig } from '../../flow/flowConfig.js';
import flowNodes from '../../flow/flow.js';
import makeGivenFacts from '../functionalFlowTests/functionalFlowUtils.js';
import { mfjFilerData, mfsFilerData, primaryFilerId } from '../testData.js';
import {
  createAddressWrapper,
  createBooleanWrapper,
  createDayWrapper,
  createDollarWrapper,
  createEnumWrapper,
  createStringWrapper,
} from '../persistenceWrappers.js';
import {
  GOLDEN_SSN_ALLOWLIST,
  goldenProfiles,
  isGoldenTestTin,
  profileADividendsNiit,
  profileADividendsNiitMfj,
  profileADividendsNiitMfs,
  profileBFloridaOnly,
  profileBFloridaStateWithholding,
  profile5AmtAnd8959,
  profile7PaFullYear,
  profile7PaToFlPartYear,
  profileCFlW2,
  profileCPaToFlAmtNiit,
  profileCPaW2,
  profileCRows,
  profileCSaleId,
  profileDChildId,
  profileDHohItemizerChild,
  profileEDividendId,
  profileEPaToFlAmtDividends,
  profileESaleId,
  profileFBusinessId,
  profileFChildId,
  profileFPaAmtScheduleC,
  profileGChild1Id,
  profileGChild2Id,
  profileGMfjTwoChildren,
  profileGPrimaryW2,
  profileGSpouseW2,
  profileGWithW2s,
  profileHDividendId,
  profileHPaRentalDividends,
  profileIMfjAmtPhaseout,
  profileJDividendId,
  profileJFlDividendsRental,
  profileKBusinessId,
  profileKFlSingleScheduleC,
  profileLBusinessId,
  profileLFlSinglePabInterest,
  profileLInterestId,
  profileLW2,
  profileMBusinessId,
  profileMPaScheduleC,
  profileMW2,
  profileNPaSingleAmt8959,
  profileNW2,
  profileODividendId,
  profileOEstateId,
  profileOFlQdcgK1,
  profileOW2,
  profilePAkSinglePfd,
  profilePPfdId,
  profilePW2,
  profileQChild1Id,
  profileQChild2Id,
  profileQPaMfjTwoChildren,
  profileQW2,
  profileRChildId,
  profileRFlHohItemizerAmt,
  profileRInterestId,
  profileRW2,
  profileSDividendId,
  profileSFlMfjStandardAmt,
  profileSPrimaryW2,
  profileSSpouseW2,
  profileTBusinessId,
  profileTDividendId,
  profileTFlMfjSpouseScheduleC,
  profileTW2,
  profileUDividendId,
  profileUFlSingleAmtPartIii,
  profileUW2,
  profileVFlW2,
  profileVPaToFlWages,
  profileVPaW2,
  profileWAzMfjW2,
  profileWPrimaryW2,
  profileWSpouseW2,
  profileXPaMfj8959,
  profileXPrimaryW2,
  profileXSpouseW2,
  profileYFlMfsPabAmt,
  profileYInterestId,
  profileYW2,
  profileZDividendId,
  profileZPaMfsAmtPhaseout,
  profileZW2,
  profileAADividendId,
  profileAAPaMfjAmtPhaseout,
  profileAAPrimaryW2,
  profileAASpouseW2,
  profileABChildId,
  profileABDividendId,
  profileABPaHohAmtNiit,
  profileABW2,
  profileACDividendId,
  profileACInterestId,
  profileACPaMfjAmtPartIii,
  profileACPrimaryW2,
  profileACSpouseW2,
  profileADFlSingleAmtNiit,
  profileADInterestId,
  profileADW2,
  profileAEEstateId,
  profileAEFlSingleK1Amt,
  profileAEW2,
  profileAFFlToPaWages,
  profileAFFlW2,
  profileAFPaW2,
  profileAGFlSingleItemizerAmt,
  profileAGInterestId,
  profileAGW2,
  form8949Sale,
} from './goldenProfiles.js';

type Fg = ReturnType<typeof setupFactGraph>[`factGraph`];
const graph = (facts: Record<string, unknown>) => setupFactGraph(facts as never).factGraph;
const get = (g: Fg, p: string) => g.get(p as ConcretePath);
const expectDollars = (g: Fg, expected: Record<string, string>) => {
  for (const [path, value] of Object.entries(expected)) {
    const r = get(g, path);
    expect(r.complete, path).toBe(true);
    expect(r.get.toString(), path).toBe(value);
  }
};
// No submission-blocking fact is true for these returns. /flowIncomplete is left out: it tracks whether each
// interview section was marked done, which these fact-level fixtures don't model.
const expectNotStopped = (g: Fg) => {
  for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
    const r = get(g, path);
    expect(r.complete && r.get === true, path).toBe(false);
  }
};

describe(`golden end-to-end scenario (synthetic data): fixtures`, () => {
  it(`every SSN is in the 900-999 test range or on the allowlist of upstream fixture SSNs`, () => {
    for (const [name, facts] of Object.entries(goldenProfiles)) {
      const tins = Object.entries(facts).filter(([path]) => path.endsWith(`/tin`));
      expect(tins.length, name).toBeGreaterThan(0);
      for (const [path, wrapper] of tins) {
        const { area, group, serial } = (wrapper as { item: { area: string; group: string; serial: string } }).item;
        expect(isGoldenTestTin(`${area}-${group}-${serial}`), `${name} ${path} ${area}-${group}-${serial}`).toBe(true);
      }
    }
  });
  it(`each allowlisted SSN has group 00 (never issued by SSA [SSA]) and a nonzero serial`, () => {
    for (const tin of GOLDEN_SSN_ALLOWLIST) {
      const [area, group, serial] = tin.split(`-`);
      expect(area, tin).toMatch(/^\d{3}$/);
      expect(group, tin).toBe(`00`);
      expect(serial, tin).toMatch(/^\d{4}$/);
      expect(serial, tin).not.toBe(`0000`);
    }
    expect(isGoldenTestTin(`123-45-6789`)).toBe(false);
    expect(isGoldenTestTin(`111-11-1111`)).toBe(false);
  });
  it(`every W-2 box 6 is 1.45% of box 5 plus the employer's 0.9% on box 5 over $200,000 [3102]`, () => {
    let checked = 0;
    for (const [name, facts] of Object.entries(goldenProfiles)) {
      const entries = facts as Record<string, { item?: unknown }>;
      for (const [p, wrapper] of Object.entries(entries)) {
        if (!p.endsWith(`/writableMedicareWages`)) continue;
        const box5 = Number((wrapper.item as string | number).toString());
        const box6Wrapper = entries[p.replace(`/writableMedicareWages`, `/writableMedicareWithholding`)];
        expect(box6Wrapper, `${name} ${p}`).toBeDefined();
        const box6 = Number((box6Wrapper.item as string | number).toString());
        // Rounded to the dollar, or to the cent (profile D's box 6 is $1,812.50).
        const exact = 0.0145 * box5 + 0.009 * Math.max(0, box5 - 200000);
        expect([Math.round(exact), Math.round(100 * exact) / 100], `${name} ${p}`).toContain(box6);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
  it(`the 900-area TINs are neither an SSN nor an ITIN to the app; only profile G gets EITC, and only profiles D, F, G, Q, and R get CTC`, () => {
    for (const [name, facts] of Object.entries(goldenProfiles)) {
      const g = graph(facts);
      const groupZero =
        name.startsWith(`profileC`) ||
        name.startsWith(`profileD`) ||
        name.startsWith(`profileF`) ||
        name.startsWith(`profileG`) ||
        name.startsWith(`profileQ`) ||
        name.startsWith(`profileR`) ||
        name.startsWith(`profileS`) ||
        name.startsWith(`profileT`) ||
        name.startsWith(`profileU`) ||
        name.startsWith(`profileV`) ||
        name.startsWith(`profileW`) ||
        name.startsWith(`profileX`) ||
        name.startsWith(`profileY`) ||
        name.startsWith(`profileZ`) ||
        name.startsWith(`profileAA`) ||
        name.startsWith(`profileAB`) ||
        name.startsWith(`profileAC`) ||
        name.startsWith(`profileADFl`) ||
        name.startsWith(`profileAEFl`) ||
        name.startsWith(`profileAF`) ||
        name.startsWith(`profileAG`);
      const hasChild =
        name.startsWith(`profileD`) ||
        name.startsWith(`profileF`) ||
        name.startsWith(`profileG`) ||
        name.startsWith(`profileQ`) ||
        name.startsWith(`profileR`);
      expect(get(g, `/primaryFiler/tin/isSSN`).get, name).toBe(groupZero);
      expect(get(g, `/primaryFiler/tin/isITIN`).get, name).toBe(false);
      if (name.startsWith(`profileG`)) {
        expect(get(g, `/earnedIncomeCredit`).get.toString(), name).not.toBe(`0.00`);
        continue; // profile G checks the child tax credit, Form 2441 and the EITC in its own block
      }
      expect(get(g, `/earnedIncomeCredit`).get.toString(), name).toBe(`0.00`);
      if (hasChild) continue; // profiles D and F check the child tax credit and EITC in their own blocks below
      expect(get(g, `/eitcQualified`).get, name).toBe(false);
      expect(get(g, `/totalCtc`).get.toString(), name).toBe(`0.00`);
      expect(get(g, `/nonRefundableCredits`).get.toString(), name).toBe(`0.00`);
    }
  });
});

describe(`golden end-to-end scenario (synthetic data): profile 5, Form 6251 AMT and Form 8959`, () => {
  // Single; W-2 box 1 and box 5 $250,000, box 2 $70,000, box 6 $4,075; Form 1099-DIV box 1a = box 1b $1,000,000.
  // Form 1040: line 1a 250,000; line 3a 1,000,000; line 3b 1,000,000; line 9 and line 11 (AGI) 1,250,000.
  //   line 12 standard deduction 16,100 [RP p. 18]; line 15 taxable income 1,233,900.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 1,233,900  2) 1,000,000  3) 0  4) 1,000,000  5) 233,900  6) 49,450
  //   [RP p. 13]  7) 49,450  8) 49,450  9) 0  10) 1,000,000  11) 0  12) 1,000,000  13) 545,500 [RP p. 13]
  //   14) 545,500  15) 233,900  16) 311,600  17) 311,600  18) 15% = 46,740  19) 311,600  20) 688,400
  //   21) 20% = 137,680  22) tax on 233,900 [RP p. 11]: 41,024 + 32% x 32,125 = 51,304  23) 235,724
  //   24) tax on 1,233,900: 192,979.25 + 37% x 593,300 = 412,500.25  25) smaller = 235,724.
  // Form 6251 [6251]: line 1a/2a standard deduction 16,100 added back; line 4 AMTI 1,250,000.
  //   line 5: 1,250,000 is over the $680,200 complete phaseout [RP p. 17], exemption 0; line 6 1,250,000.
  //   Part III: 12) 1,250,000  13) 1,000,000  17) 250,000  18) 28% x 250,000 - 4,890 = 65,110 [55]
  //   19) 49,450  20) 233,900  21) 0  22) 1,000,000  23) 0  24) 1,000,000  25) 545,500  28) 233,900  29) 311,600
  //   30) 311,600  31) 15% = 46,740  32) 311,600  33) 688,400  34) 20% = 137,680  38) 249,530
  //   39) 28% x 1,250,000 - 4,890 = 345,110  40) 249,530 = line 7 = line 9.
  //   line 10 regular tax 235,724; line 11 AMT 249,530 - 235,724 = 13,806 (Schedule 2 line 2).
  // Form 8959 [3101]: line 1 Medicare wages 250,000; threshold 200,000; line 6 50,000; line 7 0.9% = 450.
  //   Part V: line 19 box 6 4,075; line 20 250,000; line 21 1.45% = 3,625; line 22 450; line 24 450 (1040 line 25c).
  // Form 8960 [1411]: line 2 dividends 1,000,000 = line 8 = line 12; line 13 MAGI 1,250,000; line 14 200,000;
  //   line 15 1,050,000; line 16 1,000,000; line 17 3.8% = 38,000.
  // Form 1040: line 17 13,806; line 23 other taxes 38,000 + 450 = 38,450; line 24 total tax
  //   235,724 + 13,806 + 38,450 = 287,980; line 33 payments 70,000 + 450 = 70,450; amount owed 217,530.
  const g = graph(profile5AmtAnd8959);
  it(`Form 1040 income, deduction and line 16 tax`, () => {
    expectDollars(g, {
      '/wages': `250000.00`,
      '/ordinaryDividends': `1000000.00`,
      '/qualifiedDividends': `1000000.00`,
      '/totalIncome': `1250000.00`,
      '/agi': `1250000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `1233900.00`,
      '/tentativeTaxFromTaxableIncome': `235724.00`,
    });
  });
  it(`Form 6251 AMT`, () => {
    expectDollars(g, {
      '/form6251Line2a': `16100.00`,
      '/form6251Line4': `1250000.00`,
      '/form6251Line5': `0.00`,
      '/form6251Line6': `1250000.00`,
      '/form6251Line17': `250000.00`,
      '/form6251Line18': `65110.00`,
      '/form6251Line20': `233900.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line31': `46740.00`,
      '/form6251Line34': `137680.00`,
      '/form6251Line38': `249530.00`,
      '/form6251Line39': `345110.00`,
      '/form6251Line40': `249530.00`,
      '/form6251Line7': `249530.00`,
      '/form6251Line9': `249530.00`,
      '/form6251Line10': `235724.00`,
      '/amt': `13806.00`,
      '/schedule2Line2': `13806.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(true);
  });
  it(`Form 8959 Additional Medicare Tax`, () => {
    expectDollars(g, {
      '/form8959Line1': `250000.00`,
      '/form8959Line6': `50000.00`,
      '/form8959Line7': `450.00`,
      '/line17bAdditionalMedicareTax': `450.00`,
      '/form8959Line19': `4075.00`,
      '/form8959Line21': `3625.00`,
      '/form8959Line22': `450.00`,
      '/form8959Line24': `450.00`,
    });
    expect(get(g, `/requiresForm8959`).get).toBe(true);
  });
  it(`Form 8960 net investment income tax`, () => {
    expectDollars(g, {
      '/form8960Line2': `1000000.00`,
      '/form8960Line8': `1000000.00`,
      '/form8960Line12': `1000000.00`,
      '/form8960Line13': `1250000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `1050000.00`,
      '/form8960Line16': `1000000.00`,
      '/form8960Line17': `38000.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `38000.00`,
    });
  });
  it(`Form 1040 total tax, payments and amount owed`, () => {
    expectDollars(g, {
      '/totalAdditionalTaxesOwed': `13806.00`,
      '/line21OfSchedule2': `38450.00`,
      '/totalTax': `287980.00`,
      '/otherFormWithholding': `450.00`,
      '/totalWithholding': `70450.00`,
      '/totalPayments': `70450.00`,
      '/balanceDue': `217530.00`,
    });
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
  });
  it(`Florida resident: no state return; nothing stops the return`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile 7, PA full-year resident`, () => {
  // Single; W-2 box 1 $62,000, box 2 $5,000, box 16 (PA) $65,000, box 17 $2,100; 1099-INT box 1 $800.
  // Form 1040: line 1a 62,000; line 2b 800; AGI 62,800; standard deduction 16,100 [RP p. 18]; taxable income 46,700.
  //   line 16: Tax Table [GI p. 36, p. 69], row 46,700-46,750, midpoint 46,725 with [RP p. 11]:
  //   1,240 + 12% x 34,325 = 5,359. Total tax 5,359; withholding 5,000; owed 359.
  // PA-40 [PA]: line 1a = box 16 65,000; line 1c 65,000; line 2 800; line 9 65,800; line 11 65,800;
  //   line 12 3.07% = 2,020.06; line 13 2,100; line 24 2,100; line 29 overpayment 2,100 - 2,020.06 = 79.94.
  const g = graph(profile7PaFullYear);
  it(`Form 1040`, () => {
    expectDollars(g, {
      '/totalIncome': `62800.00`,
      '/agi': `62800.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `46700.00`,
      '/tentativeTaxFromTaxableIncome': `5359.00`,
      '/amt': `0.00`,
      '/form8959Line7': `0.00`,
      '/totalTax': `5359.00`,
      '/totalPayments': `5000.00`,
      '/balanceDue': `359.00`,
    });
  });
  it(`PA-40`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expectDollars(g, {
      '/paLine1a': `65000.00`,
      '/paLine1c': `65000.00`,
      '/paLine2': `800.00`,
      '/paLine9': `65800.00`,
      '/paLine11': `65800.00`,
      '/paLine12': `2020.06`,
      '/paLine13': `2100.00`,
      '/paLine24': `2100.00`,
      '/paLine26': `0.00`,
      '/paLine29': `79.94`,
      '/stateRefund': `79.94`,
    });
    expect(get(g, `/paSchoolCode`).get.toString()).toBe(`22275`);
  });
  it(`nothing stops the return`, () => {
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile 7, PA to FL part-year resident`, () => {
  // Single; moved from PA to FL on July 1, 2026. W-2 #1 (PA job, before the move): box 1 and box 16 $30,000,
  // box 2 $2,500, box 17 $1,000. W-2 #2 (FL job, after the move): box 1 $40,000, box 2 $3,500, no PA wages, $0
  // earned while a PA resident.
  // Form 1040: wages 70,000 = AGI; standard deduction 16,100 [RP p. 18]; taxable income 53,900.
  //   line 16: Tax Table [GI p. 36, p. 69], row 53,900-53,950, midpoint 53,925 with [RP p. 11]:
  //   5,800 + 22% x 3,525 = 6,575.50, rounded 6,576. Withholding 6,000; owed 576.
  // PA-40 [PA p. 6]: income while a PA resident, plus PA-source income after the move (none: the FL wages are for
  //   work outside PA). line 1a 30,000; line 9 and line 11 30,000; line 12 3.07% = 921.00; line 13 1,000;
  //   line 29 overpayment 79.00.
  const g = graph(profile7PaToFlPartYear);
  it(`Form 1040`, () => {
    expectDollars(g, {
      '/wages': `70000.00`,
      '/agi': `70000.00`,
      '/taxableIncome': `53900.00`,
      '/tentativeTaxFromTaxableIncome': `6576.00`,
      '/totalTax': `6576.00`,
      '/totalPayments': `6000.00`,
      '/balanceDue': `576.00`,
    });
  });
  it(`PA-40 part-year`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(true);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(true);
    expectDollars(g, {
      '/paLine1a': `30000.00`,
      '/paLine9': `30000.00`,
      '/paLine11': `30000.00`,
      '/paLine12': `921.00`,
      '/paLine13': `1000.00`,
      '/paLine24': `1000.00`,
      '/paLine26': `0.00`,
      '/paLine29': `79.00`,
      '/stateRefund': `79.00`,
    });
  });
  it(`nothing stops the return`, () => {
    expect(get(g, `/flowKnockoutPaPartYear`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expectNotStopped(g);
  });
});

const pdfIncludeWhen = (form: string) => {
  const file = path.resolve(
    __dirname,
    `../../../../../backend/src/main/resources/pdf/2026/${form}/en/configuration.yml`
  );
  const m = /^includeWhen:\s*(\S+)/m.exec(fs.readFileSync(file, `utf8`));
  return m ? m[1] : undefined;
};

describe(`golden end-to-end scenario (synthetic data): profile A, dividends and NIIT`, () => {
  // Single Florida resident; W-2 box 1 and box 5 $210,000, box 2 $40,000, box 6 $3,135 [3102]; 1099-DIV box 1a $20,000,
  // box 1b $15,000.
  // Form 1040: line 1a 210,000; line 3a 15,000; line 3b 20,000; line 9 and line 11 (AGI) 230,000; line 12 standard
  //   deduction 16,100 [RP p. 18]; line 15 taxable income 213,900. Schedule B Part II: dividends over $1,500.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 213,900  2) 15,000  3) 0  4) 15,000  5) 198,900  6) 49,450 [RP p. 13]
  //   7) 49,450  8) 49,450  9) 0  10) 15,000  11) 0  12) 15,000  13) 545,500 [RP p. 13]  14) 213,900  15) 198,900
  //   16) 15,000  17) 15,000  18) 15% = 2,250  19) 15,000  20) 0  21) 0
  //   22) tax on 198,900 [RP p. 11]: 17,966 + 24% x 93,200 = 40,334  23) 42,584
  //   24) tax on 213,900: 41,024 + 32% x 12,125 = 44,904  25) smaller = 42,584.
  // Form 6251 [6251]: line 4 AMTI 213,900 + 16,100 = 230,000; line 5 exemption 90,100 [RP p. 16] (AMTI under the
  //   $500,000 phaseout threshold [RP p. 17]); line 6 139,900. Part III: 17) 139,900 - 15,000 = 124,900
  //   18) 26% = 32,474 (124,900 <= 244,500 [RP p. 16])  30) 15,000  31) 15% = 2,250  34) 0  38) 34,724
  //   39) 26% x 139,900 = 36,374  40) 34,724 = line 7 = line 9; line 10 regular tax 42,584; line 11 AMT 0.
  // Form 8959 [3101]: line 1 210,000; threshold 200,000; line 6 10,000; line 7 0.9% = 90. Part V: line 19 3,135;
  //   line 21 1.45% x 210,000 = 3,045; line 22 90; line 24 90 (1040 line 25c) [3102].
  // Form 8960 [1411]: line 2 dividends 20,000 = line 8 = line 12; line 13 MAGI 230,000; line 14 200,000; line 15
  //   30,000; line 16 smaller of line 12 or 15 = 20,000; line 17 3.8% = 760 (Schedule 2 line 12).
  // Form 1040: Schedule 2 line 21 760 + 90 = 850; line 24 total tax 42,584 + 850 = 43,434; line 33 payments
  //   40,000 + 90 = 40,090; amount owed 3,344.
  const g = graph(profileADividendsNiit);
  it(`Form 1040 income, deduction and line 16 tax`, () => {
    expectDollars(g, {
      '/wages': `210000.00`,
      '/ordinaryDividends': `20000.00`,
      '/qualifiedDividends': `15000.00`,
      '/totalIncome': `230000.00`,
      '/agi': `230000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `213900.00`,
      '/tentativeTaxFromTaxableIncome': `42584.00`,
    });
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
  });
  it(`Form 6251: no AMT`, () => {
    expectDollars(g, {
      '/form6251Line4': `230000.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `139900.00`,
      '/form6251Line17': `124900.00`,
      '/form6251Line18': `32474.00`,
      '/form6251Line31': `2250.00`,
      '/form6251Line38': `34724.00`,
      '/form6251Line39': `36374.00`,
      '/form6251Line40': `34724.00`,
      '/form6251Line10': `42584.00`,
      '/amt': `0.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(false);
  });
  it(`Form 8959 Additional Medicare Tax`, () => {
    expectDollars(g, {
      '/form8959Line1': `210000.00`,
      '/form8959Line6': `10000.00`,
      '/form8959Line7': `90.00`,
      '/form8959Line19': `3135.00`,
      '/form8959Line21': `3045.00`,
      '/form8959Line22': `90.00`,
      '/form8959Line24': `90.00`,
    });
    expect(get(g, `/requiresForm8959`).get).toBe(true);
  });
  it(`Form 8960 net investment income tax`, () => {
    expectDollars(g, {
      '/form8960Line2': `20000.00`,
      '/form8960Line8': `20000.00`,
      '/form8960Line12': `20000.00`,
      '/form8960Line13': `230000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `30000.00`,
      '/form8960Line16': `20000.00`,
      '/form8960Line17': `760.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `760.00`,
    });
    expect(get(g, `/requiresForm8960`).get).toBe(true);
  });
  it(`Form 1040 total tax, payments and amount owed`, () => {
    expectDollars(g, {
      '/line21OfSchedule2': `850.00`,
      '/totalTax': `43434.00`,
      '/otherFormWithholding': `90.00`,
      '/totalPayments': `40090.00`,
      '/balanceDue': `3344.00`,
    });
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
  });
  it(`nothing stops the return`, () => {
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expectNotStopped(g);
  });

  it(`boundary: married filing jointly with the same income, MAGI under $250,000: no NIIT, no Form 8960`, () => {
    // Standard deduction 32,200 [RP p. 18]; taxable income 197,800. QDCG [GI p. 38]: 5) 182,800  6) 98,900
    //   [RP p. 13]  9) 0  13) 613,700  17) 15,000  18) 2,250  22) tax on 182,800 [RP p. 10]: 11,600 + 22% x 82,000
    //   = 29,640  23) 31,890  24) tax on 197,800: 11,600 + 22% x 97,000 = 32,940  25) 31,890.
    // Form 8960: line 13 230,000, line 14 250,000 [1411 (b)(1)]: line 15 0, line 17 0. Form 8959: threshold
    //   $250,000 on a joint return [3101 (b)(2)(A)], line 7 0, but the employer withheld 0.9% on its wages over
    //   $200,000 [3102] whatever the filing status: line 24 90. Total tax 31,890; payments 40,090; refund 8,200.
    const m = graph(profileADividendsNiitMfj);
    expectDollars(m, {
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `197800.00`,
      '/tentativeTaxFromTaxableIncome': `31890.00`,
      '/form8960Line13': `230000.00`,
      '/form8960Line14': `250000.00`,
      '/form8960Line15': `0.00`,
      '/form8960Line17': `0.00`,
      '/form8959Line7': `0.00`,
      '/form8959Line24': `90.00`,
      '/totalTax': `31890.00`,
      '/totalPayments': `40090.00`,
      '/overpayment': `8200.00`,
    });
    expect(get(m, `/requiresForm8960`).get).toBe(false);
    expectNotStopped(m);
  });

  it(`boundary: married filing separately at MAGI $125,001: line 15 $1, 3.8% = $0.04 rounds to $0`, () => {
    // W-2 $124,001, 1099-DIV box 1a = 1b $1,000. Standard deduction 16,100 [RP p. 18]; taxable income 108,901.
    // QDCG [GI p. 38]: 5) 107,901  6) 49,450 [RP p. 13]  9) 0  13) 306,850  17) 1,000  18) 150  22) tax on 107,901
    //   (Table 4) 17,966 + 24% x 2,201 = 18,494.24  23) 18,644.24  24) tax on 108,901: 18,734.24  25) 18,644.24,
    //   18,644 in whole dollars.
    // Form 8960: line 13 125,001; line 14 125,000 [1411 (b)(2)]; line 15 1; line 16 1; line 17 0.038, which rounds
    //   to 0. Form 8960 is still required (MAGI over the threshold).
    const m = graph(profileADividendsNiitMfs);
    expectDollars(m, {
      '/agi': `125001.00`,
      '/taxableIncome': `108901.00`,
      '/tentativeTaxFromTaxableIncome': `18644.00`,
      '/form8960Line13': `125001.00`,
      '/form8960Line14': `125000.00`,
      '/form8960Line15': `1.00`,
      '/form8960Line16': `1.00`,
      '/form8960Line17': `0.00`,
      '/totalTax': `18644.00`,
    });
    expect(get(m, `/requiresForm8960`).get).toBe(true);
    expectNotStopped(m);
  });

  it(`boundary: head of household uses the $200,000 threshold`, () => {
    // [1411 (b)(3)] "in any other case"; i8960 (2026) draft p. 3 "Single or Head of household is $200,000".
    const h = graph({
      ...profileADividendsNiit,
      '/filingStatus': createEnumWrapper(`headOfHousehold`, `/filingStatusOptions`),
    });
    expectDollars(h, { '/form8960Line14': `200000.00` });
  });
});

describe(`golden end-to-end scenario (synthetic data): profile B, Florida only`, () => {
  // Single Florida resident; W-2 box 1 $48,000, box 2 $4,000, no box 16/17; 1099-INT box 1 $600; 1099-DIV box 1a
  // $900, box 1b $400.
  // Form 1040: line 1a 48,000; line 2b 600; line 3a 400; line 3b 900; AGI 49,500; standard deduction 16,100
  //   [RP p. 18]; taxable income 33,400. Neither interest nor dividends is over $1,500: no Schedule B.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 33,400  2) 400  4) 400  5) 33,000  6) 49,450 [RP p. 13]  7) 33,400
  //   8) 33,000  9) 400 (taxed at 0%)  10) 400  11) 400  12) 0  18) 0  21) 0  22) tax on 33,000 by the Tax Table
  //   method [GI p. 36]: row 33,000-33,050, midpoint 33,025: 1,240 + 12% x 20,625 = 3,715  23) 3,715
  //   24) tax on 33,400: row 33,400-33,450, midpoint 33,425: 1,240 + 12% x 21,025 = 3,763  25) 3,715.
  // Total tax 3,715; withholding 4,000; refund 285. No AMT (AMTI 49,500 under the 90,100 exemption [RP p. 16]),
  //   no Form 8959 or 8960.
  // State [FL]: no Florida return; /stateReturnComputed false, and the state amounts stay undefined, not $0.
  const g = graph(profileBFloridaOnly);
  it(`Form 1040`, () => {
    expectDollars(g, {
      '/wages': `48000.00`,
      '/interestIncome': `600.00`,
      '/ordinaryDividends': `900.00`,
      '/qualifiedDividends': `400.00`,
      '/agi': `49500.00`,
      '/taxableIncome': `33400.00`,
      '/tentativeTaxFromTaxableIncome': `3715.00`,
      '/amt': `0.00`,
      '/form8959Line7': `0.00`,
      '/form8960Line17': `0.00`,
      '/totalTax': `3715.00`,
      '/totalPayments': `4000.00`,
      '/overpayment': `285.00`,
    });
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
  });
  it(`no state return: nothing computed, amounts undefined rather than $0, no PA-40 printed`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
    for (const form of [`PA40`, `PA40SP`]) {
      const when = pdfIncludeWhen(form);
      expect(when, form).toBeDefined();
      expect(get(g, when as string).get, `${form} includeWhen ${when}`).toBe(false);
    }
  });
  it(`shows the no-Florida-return note`, ({ task }) => {
    const givenFacts = makeGivenFacts(createFlowConfig(flowNodes));
    expect(
      givenFacts(g).atPath(
        `/flow/you-and-your-family/about-you/about-you-state-income-1099-misc-pfd`,
        primaryFilerId,
        task
      )
    ).toRouteNextTo(`/flow/you-and-your-family/about-you/state-breather-fl`);
  });
  it(`nothing stops the return`, () => {
    expect(get(g, `/flowKnockoutFloridaStateWithholding`).get).toBe(false);
    expectNotStopped(g);
  });
  it(`negative row: state tax withheld in W-2 box 17 stops the return`, () => {
    const n = graph(profileBFloridaStateWithholding);
    expect(get(n, `/flowKnockoutFloridaStateWithholding`).get).toBe(true);
    expect(submissionBlockingFacts).toContain(`/flowKnockoutFloridaStateWithholding`);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile C, PA to FL part-year resident with AMT and NIIT`, () => {
  // Single; moved from Pennsylvania to Florida on July 1, 2026 (the first day in Florida); SSN 444-00-4444 (group 00
  //   [SSA]).
  // W-2 #1 (PA job): box 1, box 5 and box 16 $150,000, box 2 $30,000, box 6 $2,175 (1.45% only [3102]), box 17 $4,700.
  // W-2 #2 (FL job): box 1 and box 5 $100,000, box 2 $20,000, box 6 $1,450 (1.45% only [3102]), no box 16/17, $0
  //   earned while a PA resident.
  // Form 8949 box D: acquired 2020-03-02, sold 2026-09-15 (FL period), proceeds $450,000, basis $100,000, gain
  //   $350,000. No 1099-INT or 1099-DIV.
  // Form 1040: line 1a 250,000; Schedule D [SD] lines 15 and 16 350,000, lines 18 and 19 0, so line 20 is Yes and
  //   line 16 tax uses the QDCG worksheet; line 7a 350,000; line 9 and line 11 (AGI) 600,000; line 12 standard
  //   deduction 16,100 [RP p. 18]; line 15 taxable income 583,900.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 583,900  2) 0  3) 350,000  4) 350,000  5) 233,900  6) 49,450 [RP p. 13]
  //   7) 49,450  8) 49,450  9) 0  10) 350,000  11) 0  12) 350,000  13) 545,500 [RP p. 13]  14) 545,500  15) 233,900
  //   16) 311,600  17) 311,600  18) 15% = 46,740  19) 311,600  20) 38,400  21) 20% = 7,680
  //   22) tax on 233,900 [RP p. 11]: 41,024 + 32% x 32,125 = 51,304  23) 105,724
  //   24) tax on 583,900 [RP p. 11]: 58,448 + 35% x 327,675 = 173,134.25  25) smaller = 105,724.
  // Form 6251 [6251]: line 2a 16,100 added back; line 4 AMTI 600,000; line 5: exemption 90,100 [RP p. 16] less 50% x
  //   (600,000 - 500,000 [RP p. 17]) = 50,000 [55d], so 40,100; line 6 559,900. Part III: 12) 559,900  13) 350,000
  //   17) 209,900  18) 26% x 209,900 = 54,574 (209,900 <= 244,500 [RP p. 16])  19) 49,450  20) 233,900  21) 0
  //   22) 350,000  23) 0  24) 350,000  25) 545,500  27) 233,900  28) 233,900  29) 311,600  30) 311,600
  //   31) 15% = 46,740  32) 311,600  33) 38,400  34) 20% = 7,680  38) 54,574 + 46,740 + 7,680 = 108,994
  //   39) 28% x 559,900 - 4,890 = 151,882 [55]  40) 108,994 = line 7 = line 9; line 10 regular tax 105,724;
  //   line 11 AMT 108,994 - 105,724 = 3,270.
  //   Control (not run; the rate is in the dictionary): with the pre-2026 25% phaseout, line 5 = 90,100 - 25,000 =
  //   65,100, line 17 184,900, line 18 48,074, line 38 102,494 < 105,724, so AMT would be 0. AMT > 0 here shows the
  //   50% rate [55d] is applied.
  // Form 8959 [3101]: line 1 150,000 + 100,000 = 250,000; threshold 200,000; line 6 50,000; line 7 0.9% = 450.
  //   Part V: line 19 2,175 + 1,450 = 3,625; line 21 1.45% x 250,000 = 3,625; line 22 0; line 24 0. Neither employer
  //   paid over $200,000, so neither withheld the 0.9% [3102].
  // Form 8960 [8960] [1411]: line 5a 350,000 (§1411(c)(1)(A)(iii) net gain) = line 8 = line 12; line 13 MAGI 600,000;
  //   line 14 200,000; line 15 400,000; line 16 350,000; line 17 3.8% = 13,300.
  // Form 1040: line 17 3,270; Schedule 2 line 21 13,300 + 450 = 13,750; line 24 total tax 105,724 + 3,270 + 13,750 =
  //   122,744; line 33 payments 30,000 + 20,000 = 50,000; amount owed 72,744.
  // PA-40 [PA] [TRC]: oval (P) part-year resident [PA p. 6]. Line 1a = PA W-2 box 16 150,000 + FL W-2 PA-period share 0
  //   [PA p. 10]. Line 5 0: the sale is in the FL period and a nonresident is not taxed on gains from intangible
  //   property [PA p. 43]. Lines 9 and 11 150,000 (no standard deduction). Line 12 3.07% x 150,000 = 4,605.00.
  //   Line 13 and line 24 4,700. Line 29 overpayment 95.00. No PA Schedule D (no PA-period sale). FL: no return [FL].
  const g = graph(profileCPaToFlAmtNiit);
  it(`Form 1040 income, Schedule D, deduction and line 16 tax (QDCG worksheet)`, () => {
    expectDollars(g, {
      '/wages': `250000.00`,
      '/scheduleDLine15': `350000.00`,
      '/scheduleDLine16': `350000.00`,
      '/capitalGainsOrLossesFor1040': `350000.00`,
      '/totalIncome': `600000.00`,
      '/agi': `600000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `583900.00`,
      '/qdcgLine1': `583900.00`,
      '/qdcgLine2': `0.00`,
      '/qdcgLine3': `350000.00`,
      '/qdcgLine4': `350000.00`,
      '/qdcgLine5': `233900.00`,
      '/qdcgLine6': `49450.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine13': `545500.00`,
      '/qdcgLine16': `311600.00`,
      '/qdcgLine17': `311600.00`,
      '/qdcgLine18': `46740.00`,
      '/qdcgLine20': `38400.00`,
      '/qdcgLine21': `7680.00`,
      '/qdcgLine22': `51304.00`,
      '/qdcgLine23': `105724.00`,
      '/qdcgLine24': `173134.00`,
      '/qdcgLine25': `105724.00`,
      '/tentativeTaxFromTaxableIncome': `105724.00`,
    });
    // Line 20 Yes needs lines 18 and 19 to be zero: the 28% and unrecaptured §1250 inputs are complete and false.
    for (const p of [`/flowKnockoutCollectibles`, `/flowKnockoutUnrecaptured1250Gain`]) {
      expect(get(g, p).complete, p).toBe(true);
      expect(get(g, p).get, p).toBe(false);
    }
  });
  it(`Form 6251 AMT inside the exemption phaseout (50% rate)`, () => {
    expectDollars(g, {
      '/form6251Line2a': `16100.00`,
      '/form6251Line4': `600000.00`,
      '/form6251Line5': `40100.00`,
      '/form6251Line6': `559900.00`,
      '/form6251Line12': `559900.00`,
      '/form6251Line13': `350000.00`,
      '/form6251Line17': `209900.00`,
      '/form6251Line18': `54574.00`,
      '/form6251Line19': `49450.00`,
      '/form6251Line20': `233900.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `350000.00`,
      '/form6251Line24': `350000.00`,
      '/form6251Line25': `545500.00`,
      '/form6251Line27': `233900.00`,
      '/form6251Line28': `233900.00`,
      '/form6251Line29': `311600.00`,
      '/form6251Line30': `311600.00`,
      '/form6251Line31': `46740.00`,
      '/form6251Line32': `311600.00`,
      '/form6251Line33': `38400.00`,
      '/form6251Line34': `7680.00`,
      '/form6251Line38': `108994.00`,
      '/form6251Line39': `151882.00`,
      '/form6251Line40': `108994.00`,
      '/form6251Line7': `108994.00`,
      '/form6251Line9': `108994.00`,
      '/form6251Line10': `105724.00`,
      '/amt': `3270.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(true);
  });
  it(`Form 8959 Additional Medicare Tax, with no 0.9% withheld by either employer`, () => {
    expectDollars(g, {
      '/form8959Line1': `250000.00`,
      '/form8959Line6': `50000.00`,
      '/form8959Line7': `450.00`,
      '/form8959Line19': `3625.00`,
      '/form8959Line21': `3625.00`,
      '/form8959Line22': `0.00`,
      '/form8959Line24': `0.00`,
    });
  });
  it(`Form 8960 net investment income tax on the gain`, () => {
    expectDollars(g, {
      '/form8960Line5a': `350000.00`,
      '/form8960Line8': `350000.00`,
      '/form8960Line12': `350000.00`,
      '/form8960Line13': `600000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `400000.00`,
      '/form8960Line16': `350000.00`,
      '/form8960Line17': `13300.00`,
    });
    expect(get(g, `/requiresForm8960`).get).toBe(true);
  });
  it(`Form 1040 total tax, payments and amount owed`, () => {
    expectDollars(g, {
      '/totalAdditionalTaxesOwed': `3270.00`,
      '/line21OfSchedule2': `13750.00`,
      '/totalTax': `122744.00`,
      '/totalWithholding': `50000.00`,
      '/totalPayments': `50000.00`,
      '/balanceDue': `72744.00`,
    });
  });
  it(`PA-40 part-year return leaves out the FL-period gain`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(true);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(true);
    expect(get(g, `/form8949Transactions/#${profileCSaleId}/paSoldWhilePaResident` as string).get).toBe(false);
    expectDollars(g, {
      '/paLine1a': `150000.00`,
      '/paLine5': `0.00`,
      '/paLine9': `150000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `150000.00`,
      '/paLine12': `4605.00`,
      '/paLine13': `4700.00`,
      '/paLine24': `4700.00`,
      '/paLine29': `95.00`,
      '/stateRefund': `95.00`,
    });
  });
  it(`files: every PA, AMT and state knockout is complete and false, and nothing blocks submission`, () => {
    for (const p of PROFILE_C_KNOCKOUTS) {
      expect(get(g, p).complete, p).toBe(true);
      expect(get(g, p).get, p).toBe(false);
    }
    expectNotStopped(g);
  });

  it(`row C-hi: proceeds $1,100,000 (gain $1,000,000), over the AMT complete phaseout`, () => {
    // AGI 1,250,000; taxable income 1,233,900. QDCG [GI p. 38]: 5) 233,900  18) 15% x 311,600 = 46,740
    //   20) 1,000,000 - 311,600 = 688,400  21) 20% = 137,680  22) 51,304 (as above)  23) 235,724; 24) tax on
    //   1,233,900: 192,979.25 + 37% x 593,300 = 412,500.25; line 16 235,724.
    // Form 6251: line 4 1,250,000 is over the $680,200 complete phaseout [RP p. 17], line 5 0, line 6 1,250,000;
    //   17) 250,000  18) 28% x 250,000 - 4,890 = 65,110  38) 65,110 + 46,740 + 137,680 = 249,530  39) 28% x 1,250,000
    //   - 4,890 = 345,110  40) 249,530; AMT 249,530 - 235,724 = 13,806.
    // Form 8960: line 12 1,000,000; line 15 1,250,000 - 200,000 = 1,050,000; line 16 1,000,000; line 17 38,000.
    // Total tax 235,724 + 13,806 + 38,000 + 450 = 287,980; payments 50,000; owed 237,980. PA-40 unchanged.
    const h = graph({
      ...profileCPaToFlAmtNiit,
      ...form8949Sale(profileCSaleId, `2020-03-02`, `2026-09-15`, 1100000, 100000),
    });
    expectDollars(h, {
      '/agi': `1250000.00`,
      '/tentativeTaxFromTaxableIncome': `235724.00`,
      '/form6251Line5': `0.00`,
      '/form6251Line40': `249530.00`,
      '/amt': `13806.00`,
      '/form8959Line7': `450.00`,
      '/form8960Line17': `38000.00`,
      '/totalTax': `287980.00`,
      '/balanceDue': `237980.00`,
      '/paLine12': `4605.00`,
      '/paLine29': `95.00`,
    });
    expectNotStopped(h);
  });
});

// Every knockout a PA to FL part-year return with a sale and AMT can reach (each has <BlockSubmissionOnTrue />).
const PROFILE_C_KNOCKOUTS = [
  `/flowKnockoutPaPartYear`,
  `/flowKnockoutPaScheduleA`,
  `/flowKnockoutPaScheduleB`,
  `/flowKnockoutPaScheduleD`,
  `/flowKnockoutPaDividends`,
  `/flowKnockoutPaNonresidentPaSourcePay`,
  `/flowKnockoutAmtMfsAddBack`,
  `/flowKnockoutAmtPreferenceItems`,
  `/flowKnockoutStateReturn`,
];

describe(`golden end-to-end scenario (synthetic data): profile D, head of household, 65+, itemizing, one child`, () => {
  // Head of household, Florida resident [FL]; filer born 1960-03-15 (66 on December 31, 2026), SSN 444-00-4444;
  //   daughter born 2010-05-01 (16 at year end), SSN 444-00-0333, lived in the home 12 months; both group 00 [SSA].
  // W-2: box 1, box 3 and box 5 $125,000, box 2 $14,000, box 4 $7,750 (6.2%, IRC §3101(a)), box 6 $1,812.50 (1.45%
  //   only; under $200,000 [3102]), no box 12. 1099-INT box 1 $1,000.
  // Schedule A inputs: real estate tax $41,500, personal property tax $500, mortgage interest (Form 1098) $15,000,
  //   cash gifts $3,000. No state income tax (Florida), no medical expenses.
  // Form 1040: line 1a/1z 125,000; line 2b 1,000; line 9 126,000; line 11a/11b (AGI) 126,000.
  // Schedule 1-A, senior deduction, IRC §151(d)(5)(C) (https://www.law.cornell.edu/uscode/text/26/151): (i) "a
  //   deduction in an amount equal to $6,000 for each qualified individual"; (iii)(I) "the $6,000 amount in clause (i)
  //   shall be reduced (but not below zero) by 6 percent of so much of the taxpayer's modified adjusted gross income
  //   as exceeds $75,000 ($150,000 in the case of a joint return)". 2026 Schedule 1-A
  //   (https://www.irs.gov/pub/irs-pdf/f1040s1a.pdf,
  //   SHA-256 d9fa8bcd087b92d10cad7be644b7369e18ecd719d9524f5b0849d2a9a2840b54):
  //   line 37 "Enter the amount from line 3" (MAGI 126,000); line 38 "Enter $75,000 ($150,000 if married filing
  //   jointly)"; line 39 51,000; line 40 "Multiply line 39 by 6% (0.06)" = 3,060; line 41 "Subtract line 40 from
  //   $6,000" = 2,940; line 42a "If you have a valid social security number (see instructions) and were born before
  //   January 2, 1962" = 2,940; lines 43 and 44 2,940; line 44 "Enter here and on Form 1040 ... line 13a".
  // Schedule A (2026 draft, https://www.irs.gov/pub/irs-dft/f1040sa--dft.pdf, SHA-256
  //   d49acff9afc2faa178b7bf1f70d826d03c2c6def43700880f8ae5bb8bb5a0ffa): line 5a 0; 5b 41,500; 5c 500; 5d
  //   42,000; 5e "Enter the smaller of line 5d or $40,400 ($20,200 if married filing separately)" = 40,400 (AGI is
  //   under the $505,000 phase-down threshold); IRC §164(b)(7)(A)(ii)
  //   (https://www.law.cornell.edu/uscode/text/26/164):
  //   "in the case of any taxable year beginning in calendar year 2026, $40,400"; line 7 "Add lines 5e and 6" =
  //   40,400. Lines 8a, 8e, 10: 15,000.
  //   Line 11 3,000; IRC §170(b)(1)(I) (https://www.law.cornell.edu/uscode/text/26/170): "only to the extent that the
  //   aggregate of such contributions exceeds 0.5 percent of the taxpayer's contribution base": 0.5% x 126,000 = 630,
  //   so lines 13 and 15 are 2,370. Line 18 = 40,400 + 15,000 + 2,370 = 57,770 -> Form 1040 line 12e. The standard
  //   deduction would be $24,150 [RP p. 18 §4.14(1) "Heads of Households (§ 1(j)(2)(B)) $24,150"] plus $2,050 [RP
  //   p. 18 §4.14(3) "increased to $2,050 if the individual is also unmarried and not a surviving spouse"] = 26,200,
  //   less than 57,770, so the filer itemizes.
  // Form 1040: line 14 57,770 + 2,940 = 60,710; line 15 126,000 - 60,710 = 65,290.
  // Line 16: Tax Table [GI p. 36]; row "65,250 65,300" ([GI] p. 75), midpoint 65,275 with [RP] p. 10 §4.01 Table 2
  //   (Heads of Households): "Over $17,700 but not over $67,450 $1,770 plus 12% of the excess over $17,700":
  //   1,770 + 12% x 47,575 = 7,479.
  // Form 6251 [6251]: line 1a "Subtract Schedule 1-A (Form 1040), line 43, from Form 1040 ... line 14" = 60,710 -
  //   2,940 = 57,770; line 1b "Subtract line 1a from Form 1040 ... line 11b" = 68,230; line 2a "If filing Schedule A
  //   (Form 1040), enter the taxes from Schedule A, line 7" = 40,400; line 4 108,630; line 5 exemption 90,100 [RP p. 16
  //   §4.10 "Unmarried Individuals (other than Surviving Spouses) $90,100"] (AMTI under the $500,000 threshold [RP
  //   p. 17]); line 6 18,530; line 7 26% x 18,530 = 4,817.80 -> 4,818 (18,530 <= 244,500); line 9 4,818; line 10
  //   regular tax 7,479; line 11 AMT 0.
  // Schedule 8812: one qualifying child under 17 with an SSN, [RP] p. 14 §4.05(1): "the maximum amount of the credit
  //   allowed under § 24(a) is $2,200"; IRC §24(h)(3) (https://www.law.cornell.edu/uscode/text/26/24): "the
  //   threshold amount shall be $400,000 in the case of a joint return ($200,000 in any other case)"; AGI is under
  //   $200,000, so 2,200 -> Form 1040 line 19.
  // Form 1040: line 22 7,479 - 2,200 = 5,279; line 24a 5,279 (no Schedule 2 taxes); line 25a 14,000; line 33 14,000;
  //   line 34 and line 35a overpayment 8,721.
  // EIC 0 (AGI over $51,593 [EITC]). Form 8959 is not required: box 5 125,000 is under the $200,000 threshold [3101].
  //   Form 8960 is not required: MAGI 126,000 is under the $200,000 head-of-household threshold [1411].
  // The filer is 65 or older; the package prints the 2026 Form 1040, which anyone may file (Instructions for Form 1040
  //   (2025) [GI] p. 12, "Everyone can file Form 1040."). These rows check the computed values only.
  const g = graph(profileDHohItemizerChild);
  it(`Form 1040 income and Schedule 1-A senior deduction`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`headOfHousehold`);
    expectDollars(g, {
      '/wages': `125000.00`,
      '/interestIncome': `1000.00`,
      '/totalIncome': `126000.00`,
      '/agi': `126000.00`,
      '/schedule1ALine38': `75000.00`,
      '/schedule1ALine39': `51000.00`,
      '/schedule1ALine40': `3060.00`,
      '/schedule1ALine41': `2940.00`,
      '/schedule1ALine42a': `2940.00`,
      '/schedule1ALine43': `2940.00`,
      '/schedule1ALine44': `2940.00`,
    });
  });
  it(`Schedule A: SALT cap, mortgage interest and the 0.5% charitable floor`, () => {
    expectDollars(g, {
      '/scheduleAStateLocalIncomeOrSalesTax': `0.00`,
      '/scheduleARealEstateTaxes': `41500.00`,
      '/scheduleAPersonalPropertyTaxes': `500.00`,
      '/scheduleALine5d': `42000.00`,
      '/scheduleALine5e': `40400.00`,
      '/scheduleAMortgageInterest': `15000.00`,
      '/scheduleACashGifts': `3000.00`,
      '/scheduleALine13': `2370.00`,
      '/scheduleALine18': `57770.00`,
      '/standardOrItemizedDeductions': `57770.00`,
    });
  });
  it(`Form 1040 deductions, taxable income and line 16 tax (Tax Table)`, () => {
    expectDollars(g, {
      '/totalDeductions': `60710.00`,
      '/taxableIncome': `65290.00`,
      '/tentativeTaxFromTaxableIncome': `7479.00`,
    });
  });
  it(`Form 6251: no AMT`, () => {
    expectDollars(g, {
      '/form6251Line1a': `57770.00`,
      '/form6251Line1b': `68230.00`,
      '/form6251Line2a': `40400.00`,
      '/form6251Line4': `108630.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `18530.00`,
      '/form6251Line7': `4818.00`,
      '/form6251Line10': `7479.00`,
      '/amt': `0.00`,
    });
  });
  it(`child tax credit, total tax, payments and refund; no EIC, Form 8959 or Form 8960`, () => {
    expect(get(g, `/familyAndHousehold/#${profileDChildId}/tin/isSSN` as string).get).toBe(true);
    expectDollars(g, {
      '/totalCtc': `2200.00`,
      '/totalCtcAndOdc': `2200.00`,
      '/taxLessNonRefundableCredits': `5279.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `5279.00`,
      '/formW2Withholding': `14000.00`,
      '/totalPayments': `14000.00`,
      '/overpayment': `8721.00`,
      '/earnedIncomeCredit': `0.00`,
    });
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
  });
  it(`Florida resident: no state return; nothing stops the return`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile E, PA to FL part-year with AMT and dividends`, () => {
  // Single; moved from Pennsylvania to Florida on July 1, 2026; SSN 900-45-1006 (900 area, group 45, outside the ITIN
  //   ranges). Same wages and FL-period sale as profile C, plus Form 1099-DIV box 1a = box 1b $2,000, all received
  //   while a PA resident (/paPartYearResidentDividends $2,000, so PA Schedule B line 4 is $0).
  // W-2 #1 (PA): box 1, box 5 and box 16 $150,000, box 2 $30,000, box 6 $2,175 [3102], box 17 $4,700.
  // W-2 #2 (FL): box 1 and box 5 $100,000, box 2 $20,000, box 6 $1,450 [3102], $0 earned while a PA resident.
  // Form 8949 box D: acquired 2020-03-02, sold 2026-09-15 (FL period), proceeds $450,000, basis $100,000, gain
  //   $350,000 [SD].
  // Form 1040: line 1a 250,000; line 3a 2,000; line 3b 2,000 (Schedule B Part II: ordinary dividends over $1,500);
  //   Schedule D lines 15 and 16 350,000, lines 18 and 19 0; line 7a 350,000; line 9 and line 11 (AGI) 602,000;
  //   line 12 standard deduction 16,100 [RP p. 18]; line 15 taxable income 585,900.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 585,900  2) 2,000  3) 350,000  4) 352,000  5) 233,900  6) 49,450 [RP p. 13]
  //   7) 49,450  8) 49,450  9) 0  10) 352,000  11) 0  12) 352,000  13) 545,500 [RP p. 13]  14) 545,500  15) 233,900
  //   16) 311,600  17) 311,600  18) 15% = 46,740  19) 311,600  20) 40,400  21) 20% = 8,080
  //   22) tax on 233,900 [RP p. 11]: 41,024 + 32% x 32,125 = 51,304  23) 106,124
  //   24) tax on 585,900 [RP p. 11]: 58,448 + 35% x 329,675 = 173,834.25, entered 173,834 [GI p. 23]
  //   25) smaller = 106,124.
  // Form 6251 [6251] [55d]: line 2a 16,100; line 4 AMTI 602,000; line 5: 90,100 [RP p. 16] less 50% x (602,000 -
  //   500,000 [RP p. 17]) = 51,000, so 39,100; line 6 562,900. Part III: 12) 562,900  13) 352,000 (QDCG line 4)
  //   17) 210,900  18) 26% x 210,900 = 54,834 (210,900 <= 244,500 [RP p. 16])  19) 49,450  20) 233,900  21) 0
  //   22) 352,000  24) 352,000  25) 545,500  27) 233,900  28) 233,900  29) 311,600  30) 311,600
  //   31) 15% = 46,740  33) 40,400  34) 20% = 8,080  38) 54,834 + 46,740 + 8,080 = 109,654
  //   39) 28% x 562,900 - 4,890 = 152,722 [55]  40) 109,654; line 10 regular tax 106,124;
  //   line 11 AMT 109,654 - 106,124 = 3,530.
  // Form 8959 [3101]: line 1 250,000; line 6 50,000; line 7 450. Part V: line 19 3,625; line 21 3,625;
  //   line 24 0 [3102].
  // Form 8960 [8960] [1411]: line 2 dividends 2,000; line 5a gain 350,000; line 8 and line 12 352,000; line 13 MAGI
  //   602,000; line 14 200,000; line 15 402,000; line 16 352,000; line 17 3.8% = 13,376.
  // Form 1040: line 17 3,530; Schedule 2 line 21 13,376 + 450 = 13,826; line 24 total tax 106,124 + 3,530 + 13,826 =
  //   123,480; line 33 payments 50,000; amount owed 73,480.
  // PA-40 [PA] [TRC]: oval (P). Line 1a 150,000 [PA p. 10]. Line 3 2,000: all ordinary dividends were received while a
  //   PA resident, so Schedule B line 4 is $0 and Schedule B is not required (2025 PA-40 Schedule B, WHO MUST COMPLETE,
  //   only when lines 2-11 have an amount). Line 5 0: the sale is in the FL
  //   period [PA p. 43]. Lines 9 and 11 152,000. Line 12 3.07% x 152,000 = 4,666.40. Line 13 and line 24 4,700.
  //   Line 29 overpayment 33.60. School code 99999 (did not live in PA on Dec. 31). FL: no return [FL].
  const g = graph(profileEPaToFlAmtDividends);
  it(`Form 1040 income, Schedule B, Schedule D and line 16 tax (QDCG worksheet)`, () => {
    expectDollars(g, {
      '/wages': `250000.00`,
      '/ordinaryDividends': `2000.00`,
      '/qualifiedDividends': `2000.00`,
      '/scheduleDLine15': `350000.00`,
      '/scheduleDLine16': `350000.00`,
      '/totalIncome': `602000.00`,
      '/agi': `602000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `585900.00`,
      '/qdcgLine1': `585900.00`,
      '/qdcgLine2': `2000.00`,
      '/qdcgLine3': `350000.00`,
      '/qdcgLine4': `352000.00`,
      '/qdcgLine5': `233900.00`,
      '/qdcgLine18': `46740.00`,
      '/qdcgLine20': `40400.00`,
      '/qdcgLine21': `8080.00`,
      '/qdcgLine22': `51304.00`,
      '/qdcgLine23': `106124.00`,
      '/qdcgLine24': `173834.00`,
      '/qdcgLine25': `106124.00`,
      '/tentativeTaxFromTaxableIncome': `106124.00`,
    });
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/dividendReports/#${profileEDividendId}/payer` as string).get).toBe(`Example Dividend Fund`);
  });
  it(`Form 6251 AMT inside the exemption phaseout, with the dividends in Part III`, () => {
    expectDollars(g, {
      '/form6251Line2a': `16100.00`,
      '/form6251Line4': `602000.00`,
      '/form6251Line5': `39100.00`,
      '/form6251Line6': `562900.00`,
      '/form6251Line12': `562900.00`,
      '/form6251Line13': `352000.00`,
      '/form6251Line17': `210900.00`,
      '/form6251Line18': `54834.00`,
      '/form6251Line31': `46740.00`,
      '/form6251Line33': `40400.00`,
      '/form6251Line34': `8080.00`,
      '/form6251Line38': `109654.00`,
      '/form6251Line39': `152722.00`,
      '/form6251Line40': `109654.00`,
      '/form6251Line10': `106124.00`,
      '/amt': `3530.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, `/form8949Transactions/#${profileESaleId}/paSoldWhilePaResident` as string).get).toBe(false);
  });
  it(`Form 8959 and Form 8960`, () => {
    expectDollars(g, {
      '/form8959Line1': `250000.00`,
      '/form8959Line6': `50000.00`,
      '/form8959Line7': `450.00`,
      '/form8959Line24': `0.00`,
      '/form8960Line2': `2000.00`,
      '/form8960Line5a': `350000.00`,
      '/form8960Line8': `352000.00`,
      '/form8960Line12': `352000.00`,
      '/form8960Line13': `602000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `402000.00`,
      '/form8960Line16': `352000.00`,
      '/form8960Line17': `13376.00`,
    });
    expect(get(g, `/requiresForm8960`).get).toBe(true);
  });
  it(`Form 1040 total tax, payments and amount owed`, () => {
    expectDollars(g, {
      '/totalAdditionalTaxesOwed': `3530.00`,
      '/line21OfSchedule2': `13826.00`,
      '/totalTax': `123480.00`,
      '/totalPayments': `50000.00`,
      '/balanceDue': `73480.00`,
    });
  });
  it(`PA-40 taxes the PA-period dividends and leaves out the FL-period gain`, () => {
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(true);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(true);
    expect(get(g, `/paPartYearHasDividends`).get).toBe(true);
    expect(get(g, `/paSchoolCode`).get.toString()).toBe(`99999`);
    expectDollars(g, {
      '/paLine1a': `150000.00`,
      '/paLine3': `2000.00`,
      '/paPartYearNonresidentDividends': `0.00`,
      '/paLine5': `0.00`,
      '/paLine9': `152000.00`,
      '/paLine11': `152000.00`,
      '/paLine12': `4666.40`,
      '/paLine13': `4700.00`,
      '/paLine24': `4700.00`,
      '/paLine29': `33.60`,
      '/stateRefund': `33.60`,
    });
    for (const form of [`PA40`]) {
      const when = pdfIncludeWhen(form);
      expect(get(g, when as string).get, `${form} includeWhen`).toBe(true);
    }
  });
  it(`nothing stops the return`, () => {
    for (const p of [
      `/flowKnockoutPaScheduleB`,
      `/flowKnockoutPaDividends`,
      `/flowKnockoutPaScheduleD`,
      `/flowKnockoutPaPartYear`,
      `/flowKnockoutStateReturn`,
    ]) {
      expect(get(g, p).complete, p).toBe(true);
      expect(get(g, p).get, p).toBe(false);
    }
    expectNotStopped(g);
  });
  it(`flow: the part-year dividend question is on the path, and a nonresident portion stops the return`, ({ task }) => {
    const givenFacts = makeGivenFacts(createFlowConfig(flowNodes));
    const at = `/flow/your-taxes/amount/pa-unsupported-items`;
    expect(givenFacts(g).atPath(at, null, task)).toRouteNextTo(`/flow/your-taxes/amount/pa-part-year-dividends`);
    const partial = graph({
      ...profileEPaToFlAmtDividends,
      '/paPartYearResidentDividends': createDollarWrapper(`1000`),
    });
    expect(get(partial, `/paLine3`).get.toString()).toBe(`1000.00`);
    expect(get(partial, `/paPartYearNonresidentDividends`).get.toString()).toBe(`1000.00`);
    expect(get(partial, `/flowKnockoutPaScheduleB`).get).toBe(true);
    expect(get(partial, `/flowKnockoutPaDividends`).get).toBe(true);
    expect(get(partial, `/flowIsKnockedOut`).get).toBe(true);
    // Unanswered allocation: PA-40 line 3 stays incomplete (not $0). The Schedule B and dividend stops stay
    // incomplete, so submission and print fail closed.
    const withoutAllocation = { ...profileEPaToFlAmtDividends };
    delete withoutAllocation[`/paPartYearResidentDividends`];
    const bare = graph(withoutAllocation);
    expect(get(bare, `/paLine3`).complete).toBe(false);
    expect(get(bare, `/paLine9`).complete).toBe(false);
    expect(get(bare, `/flowKnockoutPaScheduleB`).complete).toBe(false);
    expect(get(bare, `/flowKnockoutPaDividends`).complete).toBe(false);
    expect(get(bare, `/flowIsKnockedOut`).complete).toBe(false);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile C negative rows (each stops the return)`, () => {
  const stops = (facts: Record<string, unknown>, knockout: string, viaStateReturn = true) => {
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(knockout);
    expect(get(n, knockout).complete, knockout).toBe(true);
    expect(get(n, knockout).get, knockout).toBe(true);
    if (viaStateReturn) expect(get(n, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
    return n;
  };
  const sale = (sold: string) => form8949Sale(profileCSaleId, `2020-03-02`, sold, 450000, 100000);

  it(`a sale dated before the move (PA period) needs PA Schedule D [PA43]`, () => {
    const n = stops({ ...profileCPaToFlAmtNiit, ...sale(`2026-06-30`) }, `/flowKnockoutPaScheduleD`);
    expect(get(n, `/form8949Transactions/#${profileCSaleId}/paSoldWhilePaResident` as string).get).toBe(true);
  });
  it(`boundary: PA to FL, a sale on the move date is in the FL period (no PA knockout)`, () => {
    const n = graph({ ...profileCPaToFlAmtNiit, ...sale(`2026-07-01`) });
    expect(get(n, `/form8949Transactions/#${profileCSaleId}/paSoldWhilePaResident` as string).get).toBe(false);
    expectDollars(n, { '/paLine5': `0.00`, '/paLine12': `4605.00` });
    for (const p of PROFILE_C_KNOCKOUTS) expect(get(n, p).get, p).toBe(false);
    expectNotStopped(n);
  });
  it(`boundary: FL to PA, a sale on the move date is in the PA period (PA Schedule D)`, () => {
    const n = stops(
      {
        ...profileCPaToFlAmtNiit,
        '/address': createAddressWrapper(`123 Example St`, `Harrisburg`, `17101`, `PA`),
        '/paPartYearMove': createEnumWrapper(`flToPa`, `/paPartYearMoveOptions`),
        '/paSchoolDistrictCode': createStringWrapper(`22275`),
        ...sale(`2026-07-01`),
      },
      `/flowKnockoutPaScheduleD`
    );
    expect(get(n, `/form8949Transactions/#${profileCSaleId}/paSoldWhilePaResident` as string).get).toBe(true);
  });
  it(`any 1099-INT on a part-year return needs PA Schedule A`, () => {
    stops(
      {
        ...profileCPaToFlAmtNiit,
        ...profileCRows.interest(`13500000-0000-4000-8000-000000000c11`, `Example Bank`, 100),
      },
      `/flowKnockoutPaScheduleA`
    );
  });
  it(`1099-DIV dividends received while not a PA resident need PA Schedule B line 4`, () => {
    // $40 of $100 received while a PA resident: the $60 nonresident portion is PA Schedule B line 4 [PA p. 32, p. 43].
    const n = stops(
      {
        ...profileCPaToFlAmtNiit,
        ...profileCRows.qualifiedDividends(`13500000-0000-4000-8000-000000000c12`, `Example Fund`, 100, 100),
        '/paHasExemptObligationDividends': createBooleanWrapper(false),
        '/paPartYearResidentDividends': createDollarWrapper(`40`),
      },
      `/flowKnockoutPaScheduleB`
    );
    expect(get(n, `/flowKnockoutPaDividends`).get).toBe(true);
    expect(get(n, `/paPartYearNonresidentDividends`).get.toString()).toBe(`60.00`);
  });
  it(`a joint part-year return [PA p. 7]`, () => {
    stops(
      {
        ...profileCPaToFlAmtNiit,
        ...mfjFilerData,
        ...profileCRows.spouse(),
        [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1979-09-12`),
      },
      `/flowKnockoutPaPartYear`
    );
  });
  it(`a FL W-2 with state tax withheld in box 17 [FL]`, () => {
    stops(
      { ...profileCPaToFlAmtNiit, ...profileCRows.w2s(profileCPaW2, { ...profileCFlW2, box16: 100000, box17: 100 }) },
      `/flowKnockoutPaPartYear`
    );
  });
  it(`yes to PA-source pay while living in FL needs PA Schedule NRH [PA43]`, () => {
    stops(
      { ...profileCPaToFlAmtNiit, '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(true) },
      `/flowKnockoutPaNonresidentPaSourcePay`
    );
  });
  it(`the PA-source pay question is complete and false when it doesn't apply`, () => {
    // Full-year PA resident, Florida only, and a part-year return that answered no.
    for (const [name, facts] of Object.entries({ profile7PaFullYear, profile5AmtAnd8959, profile7PaToFlPartYear })) {
      const r = get(graph(facts), `/flowKnockoutPaNonresidentPaSourcePay`);
      expect(r.complete, name).toBe(true);
      expect(r.get, name).toBe(false);
    }
  });
  const mfs = (gain: number) => ({
    ...profileCPaToFlAmtNiit,
    ...mfsFilerData,
    ...profileCRows.spouse(),
    '/MFSLivingSpouseFilingReturn': createBooleanWrapper(true),
    '/MFSSpouseFilingReturn': createBooleanWrapper(true),
    '/MFSSpouseHasNRTIN': createBooleanWrapper(false),
    '/spouseItemizes': createBooleanWrapper(false),
    '/MFSSpouse65OrOlder': createBooleanWrapper(false),
    '/MFSSpouseHasGrossIncome': createBooleanWrapper(false),
    [`/filers/#${primaryFilerId}/dateOfBirth`]: createDayWrapper(`1979-09-12`),
    ...form8949Sale(profileCSaleId, `2020-03-02`, `2026-09-15`, 100000 + gain, 100000),
  });
  it(`married filing separately with AMTI over $640,200 (§55(d)(2) add-back not supported) [RP p. 17]`, () => {
    // AMTI = wages 250,000 + gain 400,000 = 650,000 > 640,200.
    const n = stops(mfs(400000), `/flowKnockoutAmtMfsAddBack`, false);
    expectDollars(n, { '/form6251Line4': `650000.00` });
  });
  it(`boundary: married filing separately with AMTI of exactly $640,200 does not stop on the add-back`, () => {
    const n = graph(mfs(390200));
    expectDollars(n, { '/form6251Line4': `640200.00` });
    expect(get(n, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(n, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
  });
  it(`AMT adjustments or preference items (ISOs, private activity bond interest, AMT basis)`, () => {
    stops(
      { ...profileCPaToFlAmtNiit, '/hasAmtPreferenceItems': createBooleanWrapper(true) },
      `/flowKnockoutAmtPreferenceItems`,
      false
    );
  });

  it(`flow: yes to the PA-source pay question routes to its knockout screen`, ({ task }) => {
    const givenFacts = makeGivenFacts(createFlowConfig(flowNodes));
    const at = `/flow/your-taxes/amount/pa-part-year-nonresident-pa-pay`;
    const yes = graph({ ...profileCPaToFlAmtNiit, '/paPartYearHasNonresidentPaSourcePay': createBooleanWrapper(true) });
    expect(givenFacts(yes).atPath(at, null, task)).toRouteNextTo(`${at}-knockout`);
    expect(givenFacts(graph(profileCPaToFlAmtNiit)).atPath(at, null, task)).not.toRouteNextTo(`${at}-knockout`);
  });
});

// Stops this profile asserts. Each one is <BlockSubmissionOnTrue />. Full-year Schedule C is on PA-40 line 4; Form
// 8995 PDF prints (#17); submission still stops because there is no MeF mapping. No PA Schedule C PDF is produced.
const PROFILE_F_STOPPED = [
  `/flowKnockoutForm8995WithoutTy2026Template`,
  `/flowKnockoutForm8960Unsupported`,
  // PA-40 IN (2025) p. 17: must use PA Schedule C; this slice has no PA Schedule C PDF.
  `/flowKnockoutPaScheduleC`,
  `/flowKnockoutStateReturn`,
  `/flowIsKnockedOut`,
];

describe(`golden end-to-end scenario (synthetic data): profile F, full-year PA, AMT, and Schedule C`, () => {
  // Head of household, full-year Pennsylvania resident [PA] [TRC]; filer born 1985-04-12 (under 65), SSN 444-00-1007;
  //   child born 2014-06-01 (12 at year end), SSN 444-00-1008, lived in the home 12 months; both group 00 [SSA].
  //   School code 22275 (Harrisburg). No interest, no dividends, no sales.
  // W-2: box 1 and box 5 and box 16 $190,000, box 3 $184,500, box 2 $40,000, box 4 $11,439 (6.2% x 184,500,
  //   IRC §3101(a), https://www.law.cornell.edu/uscode/text/26/3101), box 6 $2,755 (1.45% only [3102]), box 17 $6,000.
  // Schedule C (single expense total; line-item questions not started, so /flowKnockoutScheduleCOutOfScope is
  //   complete false): Example Consulting, gross receipts $64,858, expenses $12,000, line 31 net profit $52,858.
  //   26 U.S.C. 61, 162 (https://www.law.cornell.edu/uscode/text/26/162).
  // Schedule SE: NESE = round(52,858 x 0.9235) = 48,814 (26 U.S.C. 1402(a)(12),
  //   https://www.law.cornell.edu/uscode/text/26/1402). OASDI wage base $184,500 is already used by box 3, so the
  //   12.4% OASDI part is $0 (26 U.S.C. 1402(b)(1); the 2026 base is $184,500, 90 FR 49050). HI = round(48,814 x
  //   0.029) = 1,416 (26 U.S.C. 1401(b)(1),
  //   https://www.law.cornell.edu/uscode/text/26/1401). Deductible half = round(1,416 x 0.5) = 708 (26 U.S.C. 164(f),
  //   Schedule 1 line 15). The questions for lines 1a, 1b, 4b, Part II, 5a, 5b, checkbox A, and 8c are answered no,
  //   so /flowKnockoutScheduleSEOutOfScope is complete false (26 U.S.C. 1402(a), 1402(c)(1), 1402(e), 1402(g),
  //   1402(j), 1402(l)).
  // Form 1040: line 1a 190,000; Schedule 1 line 3 52,858; line 8 52,858; line 9 242,858; line 10 708; line 11 AGI
  //   242,150.
  // Schedule A: real estate tax $40,400. Line 5e is the smaller of line 5d or $40,400 (AGI is under the $505,000
  //   phase-down). IRC §164(b)(7)(A)(ii) (https://www.law.cornell.edu/uscode/text/26/164): "in the case of any
  //   taxable year beginning in calendar year 2026, $40,400". No mortgage interest, no gifts, so line 18 is 40,400.
  //   The head-of-household standard deduction is $24,150 [RP p. 18 §4.14(1) "Heads of Households (§ 1(j)(2)(B))
  //   $24,150"], so the filer itemizes. No senior deduction (born after January 1, 1962).
  // Form 8995 (computed; the PDF prints, #17; submission still stops because there is no MeF mapping): line 2 = 52,858 - 708 =
  //   52,150; line 5 = round(20% x 52,150) = 10,430 (26 U.S.C. 199A(a),
  //   https://www.law.cornell.edu/uscode/text/26/199A). Line 11, taxable income before the deduction, = 242,150 -
  //   40,400 = 201,750, which is the head-of-household threshold. Rev. Proc. 2025-32 §3.26, PDF pp. 21-22:
  //   "All Other Returns $201,750". At the threshold, not over it, so Form 8995-A does not apply. Line 14 =
  //   round(20% x 201,750) = 40,350. Line 16 minimum $400 does not bind (active QBI is at least $1,000, 199A(i)).
  //   Line 17 = 10,430 -> Form 1040 line 13b.
  // Form 1040: line 14 40,400 + 10,430 = 50,830; line 15 191,320.
  // Line 16, over $100,000 so the Tax Computation Worksheet [GI p. 36], [RP] p. 10 §4.01 Table 2 (Heads of
  //   Households): "Over $105,700 but not over $201,750 $16,155 plus 24% of the excess over $105,700":
  //   16,155 + 24% x 85,620 = 36,703.80, entered 36,704.
  // Form 6251 [6251] [55] [55d]: line 1a 50,830 (no Schedule 1-A line 43); line 1b 191,320; line 2a 40,400 (Schedule A
  //   line 5e; the QBI deduction is not an AMT preference and is not added back); line 4 AMTI 231,720, under the
  //   $500,000 phaseout [RP p. 17], so line 5 exemption 90,100 [RP p. 16 "Unmarried Individuals (other than Surviving
  //   Spouses) $90,100", which is also the head-of-household amount]; line 6 141,620; line 7 26% x 141,620 =
  //   36,821.20, entered 36,821 (141,620 is not over $244,500 [RP p. 16]); line 10 regular tax 36,704; line 11 AMT
  //   117. No preference items, and the return is not married filing separately.
  // Form 8959 [3101]: Medicare wages 190,000 are under $200,000, so line 7 is 0. Part IV: line 13 NESE 48,814;
  //   line 16 = 200,000 - 190,000 = 10,000 (26 U.S.C. 1401(b)(2)(B)); line 17 38,814; line 18 round(38,814 x 0.009)
  //   = 349 (Schedule 2 line 11).
  // Form 8960 is computed and the return stops (/flowKnockoutForm8960Unsupported). MAGI 242,150 is over the $200,000
  //   head-of-household threshold [1411], and the return has both Schedule C and itemized deductions. Line 4b (the
  //   non-section 1411 trade-or-business adjustment) and the Part II itemized allocation are not modeled. A
  //   materially participating consulting business is generally not net investment income under §1411(c)(2). The
  //   engine still puts Schedule C net profit on line 4a and still adds line 17 to Schedule 2 line 6. Those dollars
  //   are what the graph computes; they are not a filed NIIT. Line 4a 52,858; line 8 and line 12 52,858; line 15
  //   242,150 - 200,000 = 42,150; line 16 42,150; line 17 round(42,150 x 0.038) = 1,602.
  // Schedule 2 line 21 = SE tax 1,416 + line 17 1,602 + additional Medicare 349 = 3,367. Line 2 (AMT) is Form 1040
  //   line 17, not line 21.
  // Child tax credit: one qualifying child under 17, maximum $2,200 [RP p. 14 §4.05(1)]. IRC §24(h)(3)
  //   (https://www.law.cornell.edu/uscode/text/26/24): "the threshold amount shall be $400,000 in the case of a joint
  //   return ($200,000 in any other case)". IRC §24(b): the credit "shall be reduced by $50 for each $1,000 (or
  //   fraction thereof)" of AGI over that threshold. Excess 42,150 rounds up to 43,000; 5% x 43,000 = 2,150; credit
  //   2,200 - 2,150 = 50. EIC is $0 [EITC].
  // Form 1040: line 18 36,704 + 117 = 36,821; line 19 50; line 22 36,771; line 23 3,367; line 24 total tax 40,138;
  //   line 25a 40,000; amount owed 138.
  // PA-40 as modeled [PA] [TRC]. Line 4 = federal Schedule C line 31 $52,858 (72 P.S. §7303(a)(2);
  //   https://codes.findlaw.com/pa/title-72-ps-taxation-and-fiscal-affairs/pa-st-sect-72-7303/; [PA] p. 17 LINE 4).
  //   No PA Schedule C PDF is produced; the federal Schedule C PDF is not the PA schedule. Line 1a = box 16
  //   190,000. Line 9 = 190,000 + 52,858 = 242,858. Line 12 3.07% x 242,858 = 7,455.74. Line 13 and line 24 6,000.
  //   Schedule SP: eligibility income is line 9, $242,858, which is over the 10% column for an unmarried claimant
  //   with one dependent child (base $6,500 + $9,500, plus $2,250 to the 10% column = $18,250). 72 P.S. §7304
  //   (https://codes.findlaw.com/pa/title-72-ps-taxation-and-fiscal-affairs/pa-st-sect-72-7304/). Line 21 is $0.
  //   Line 26 tax due 7,455.74 - 6,000 = 1,455.74. The return still stops: /flowKnockoutForm8995WithoutTy2026Template
  //   and /flowKnockoutForm8960Unsupported. /flowKnockoutPaUnsupportedIncome is false on this supported path.
  // Print: Form 8995 prints (#17). Form 8960 refuses the package. /flowKnockoutAmtPreferenceItems (answered no) and
  //   /flowKnockoutAmtMfsAddBack stay complete false.
  const g = graph(profileFPaAmtScheduleC);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_F_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`Schedule C single expense total and Schedule SE`, () => {
    expect(get(g, `/scheduleCBusinesses/#${profileFBusinessId}/businessName` as string).get).toBe(`Example Consulting`);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    expectDollars(g, {
      '/scheduleCNetProfitOrLoss': `52858.00`,
      '/schedule1Line3': `52858.00`,
      '/primaryFilerSeNetEarnings': `48814.00`,
      '/primaryFilerSeSocialSecurityTax': `0.00`,
      '/primaryFilerSeMedicareTax': `1416.00`,
      '/selfEmploymentTax': `1416.00`,
      '/deductibleSelfEmploymentTax': `708.00`,
      '/schedule1Line15': `708.00`,
    });
  });
  it(`Form 1040 income, Schedule A, and Form 8995 at the head-of-household threshold`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`headOfHousehold`);
    expect(get(g, `/form8995Required`).get).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).complete).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleCQbi`).get).toBe(false);
    expectDollars(g, {
      '/wages': `190000.00`,
      '/totalIncome': `242858.00`,
      '/adjustmentsToIncome': `708.00`,
      '/agi': `242150.00`,
      '/scheduleALine5e': `40400.00`,
      '/scheduleALine18': `40400.00`,
      '/standardOrItemizedDeductions': `40400.00`,
      '/form8995Line2': `52150.00`,
      '/form8995Line5': `10430.00`,
      '/form8995Line11': `201750.00`,
      '/form8995Line14': `40350.00`,
      '/form8995Line16': `400.00`,
      '/form8995Line17': `10430.00`,
      '/qualifiedBusinessIncomeDeduction': `10430.00`,
      '/totalDeductions': `50830.00`,
      '/taxableIncome': `191320.00`,
      '/tentativeTaxFromTaxableIncome': `36704.00`,
    });
  });
  it(`Form 6251 AMT under the exemption phaseout`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expectDollars(g, {
      '/form6251Line1a': `50830.00`,
      '/form6251Line1b': `191320.00`,
      '/form6251Line2a': `40400.00`,
      '/form6251Line4': `231720.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `141620.00`,
      '/form6251Line7': `36821.00`,
      '/form6251Line10': `36704.00`,
      '/amt': `117.00`,
      '/schedule2Line2': `117.00`,
    });
  });
  it(`Form 8959 on self-employment income, and Form 8960 dollars that are computed but not filed`, () => {
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expectDollars(g, {
      '/form8959Line1': `190000.00`,
      '/form8959Line7': `0.00`,
      '/form8959Line13': `48814.00`,
      '/form8959Line16': `10000.00`,
      '/form8959Line17': `38814.00`,
      '/form8959Line18': `349.00`,
      '/line11AdditionalMedicareTax': `349.00`,
      '/form8960Line4a': `52858.00`,
      '/form8960Line8': `52858.00`,
      '/form8960Line12': `52858.00`,
      '/form8960Line13': `242150.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `42150.00`,
      '/form8960Line16': `42150.00`,
      '/form8960Line17': `1602.00`,
      '/schedule2Line4': `1416.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `1602.00`,
      '/line21OfSchedule2': `3367.00`,
    });
  });
  it(`child tax credit after the phaseout, total tax, and the amount owed`, () => {
    expect(get(g, `/familyAndHousehold/#${profileFChildId}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expectDollars(g, {
      '/totalCtc': `50.00`,
      '/nonRefundableCredits': `50.00`,
      '/additionalCtc': `0.00`,
      '/earnedIncomeCredit': `0.00`,
      '/taxLessNonRefundableCredits': `36771.00`,
      '/totalTax': `40138.00`,
      '/formW2Withholding': `40000.00`,
      '/totalPayments': `40000.00`,
      '/balanceDue': `138.00`,
    });
    expect(get(g, `/eitcQualified`).get).toBe(false);
  });
  it(`PA-40 line 4 is federal Schedule C line 31; PA Schedule C + Form 8995 stop; Schedule SP does not qualify`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paLine4`).get.toString()).toBe(`52858.00`);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleC`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(get(g, `/paSpLine15`).get.toString()).toBe(`0/1`);
    expectDollars(g, {
      '/paLine1a': `190000.00`,
      '/paLine1c': `190000.00`,
      '/paLine4': `52858.00`,
      '/paLine9': `242858.00`,
      '/paLine11': `242858.00`,
      '/paLine12': `7455.74`,
      '/paLine13': `6000.00`,
      '/paSpLine11': `242858.00`,
      '/paLine21': `0.00`,
      '/paLine24': `6000.00`,
      '/paLine26': `1455.74`,
      '/paLine29': `0.00`,
    });
    for (const path of [
      `/flowKnockoutQbiPriorYearCarryforward`,
      `/flowKnockoutQbiCooperativePatron`,
      `/flowKnockoutQbiMixedParticipation`,
      `/flowKnockoutScheduleCSpouseBusiness`,
      `/flowKnockoutScheduleCEarnedIncomeCredits`,
      `/flowKnockoutPaUnsupportedIncome`,
      `/flowKnockoutPaScheduleA`,
      `/flowKnockoutPaScheduleB`,
      `/flowKnockoutPaScheduleD`,
      `/flowKnockoutPaDividends`,
      `/flowKnockoutPaPartYear`,
      `/flowKnockoutPaUnsupportedItems`,
      `/flowKnockoutPaNonresidentPaSourcePay`,
      `/flowKnockoutPaSpUnsupported`,
    ]) {
      expect(get(g, path).complete, path).toBe(true);
      expect(get(g, path).get, path).toBe(false);
    }
    expectStoppedOnly(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile F negative rows (each stops the return)`, () => {
  const stops = (facts: Record<string, unknown>, knockout: string) => {
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(knockout);
    expect(get(n, knockout).complete, knockout).toBe(true);
    expect(get(n, knockout).get, knockout).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
    return n;
  };

  it(`depreciation (Form 4562) stops on the Schedule C out-of-scope knockout`, () => {
    stops(
      {
        ...profileFPaAmtScheduleC,
        [`/scheduleCBusinesses/#${profileFBusinessId}/hasDepreciationOrSection179`]: createBooleanWrapper(true),
      },
      `/flowKnockoutScheduleCOutOfScope`
    );
  });
  it(`one dollar less of state and local tax puts line 11 over the Form 8995 threshold`, () => {
    // Itemized deduction 40,399. Taxable income before the QBI deduction = 242,150 - 40,399 = 201,751, over the
    // $201,750 head-of-household threshold, so Form 8995-A applies and is not computed.
    const n = stops(
      { ...profileFPaAmtScheduleC, '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`40399`) },
      `/flowKnockoutQbiAboveThreshold`
    );
    expectDollars(n, { '/form8995Line11': `201751.00`, '/agi': `242150.00` });
    expect(get(n, `/flowKnockoutScheduleCQbi`).get).toBe(true);
    expect(get(n, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(n, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
  });
  it(`AMT preference items stop the return and are not added into line 4`, () => {
    const n = stops(
      { ...profileFPaAmtScheduleC, '/hasAmtPreferenceItems': createBooleanWrapper(true) },
      `/flowKnockoutAmtPreferenceItems`
    );
    expectDollars(n, { '/form6251Line4': `231720.00`, '/amt': `117.00` });
    expect(get(n, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(n, `/paLine4`).get.toString()).toBe(`52858.00`);
  });
});

// Neither child is another person's qualifying child, so Schedule EIC does not stop the return (#17). The credit
// itself is computed. 26 U.S.C. 152(c)(4) still stops a shared qualifying child (scheduleEicKnockout.test.ts).
const PROFILE_G_STOPPED: string[] = [];

const GOLDEN_PROFILE_G = path.join(
  `..`,
  `..`,
  `backend`,
  `src`,
  `test`,
  `resources`,
  `submission-blocking`,
  `golden-profileG-complete.json`
);

describe(`golden end-to-end scenario (synthetic data): profile G, MFJ, two children, Schedule 8812, Form 2441, EITC`, () => {
  it(`golden-profileG-complete.json is the persisted profileGMfjTwoChildren return`, () => {
    const exported = JSON.parse(fs.readFileSync(GOLDEN_PROFILE_G, `utf8`)).facts;
    const persisted = JSON.parse(graph(profileGMfjTwoChildren).toJSON());
    expect(exported).toEqual(persisted);
  });

  // Married filing jointly, Florida resident [FL]. Harper Example, born 1985-06-12, SSN 444-00-2001. Reese Example,
  //   born 1986-11-03, SSN 444-00-2002. Robin Example, born 2018-04-12 (8 at year end), SSN 444-00-2003. Sky Example,
  //   born 2020-09-15 (6 at year end), SSN 444-00-2004. Each child lived in the home 12 months. Every SSN is group 00
  //   [SSA]. No interest, no dividends, no sales, standard deduction.
  // W-2 #1 (Harper): box 1, box 3 and box 5 $28,000, box 2 $500, box 4 $1,736 (6.2%, IRC §3101(a)), box 6 $406
  //   (1.45% only [3102]). W-2 #2 (Reese): the same. No box 10 dependent care benefits, no box 12, no box 17.
  // Form 2441 qualifying expenses $3,000 for each child ($6,000 together), paid to a care provider. No prior-year
  //   credit.
  // Form 1040: line 1a/1z and line 9 and line 11 (AGI) 56,000. Line 12 standard deduction 32,200 [RP p. 18 §4.14(1)
  //   "Married Individuals Filing Joint Returns and Surviving Spouses $32,200"]. Neither spouse is 65 or older or
  //   blind, so no additional amount. Line 15 taxable income 23,800.
  // Line 16, Tax Table [GI p. 36]. Row for 23,800 is the $50 row whose midpoint is 23,825 (the same midpoint rule as
  //   [GI] p. 69). [RP] p. 10 §4.01 Table 1: "Not over $24,800 — 10% of the taxable income." 10% x 23,825 = 2,382.50,
  //   which rounds to 2,383 (half up, as [GI] p. 69 rounds 10% x $3,025 = $302.50 to 303).
  // Form 2441, IRC §21 (https://www.law.cornell.edu/uscode/text/26/21). §21(b)(1)(A): a qualifying individual "has not
  //   attained age 13". §21(c): expenses "shall not exceed— (1) $3,000 if there is 1 qualifying individual ... or (2)
  //   $6,000 if there are 2 or more". §21(d)(1): the expenses taken into account "shall not exceed— (A) in the case of
  //   an individual who is not married ... such individual's earned income ... or (B) in the case of an individual who
  //   is married ... the lesser of such individual's earned income or the earned income of his spouse". Each spouse's
  //   earned income is $28,000, so line 6 is the $6,000 of expenses. §21(a)(2), as amended for 2026: "the term
  //   'applicable percentage' means 50 percent— (A) reduced (but not below 35 percent) by 1 percentage point for each
  //   $2,000 or fraction thereof by which the taxpayer's adjusted gross income ... exceeds $15,000". AGI $56,000 is
  //   $41,000 over $15,000, which is 21 points, so 50% − 21% = 29%, and the 35% floor applies. 2026 Form 2441 draft
  //   https://www.irs.gov/pub/irs-dft/f2441--dft.pdf (SHA-256 67eca7567ce5ff06e72d40a07db487f406da33139e664c0c0d9c67a4e31e9385),
  //   instructions What's New: the maximum percentage is 50%. Line 9a = round(35% x 6,000) = 2,100. Line 10, the
  //   credit limit worksheet, is Form 1040 line 18, 2,383 (no foreign tax credit). Line 11 = the smaller of 2,100 and
  //   2,383 = 2,100, which is Schedule 3 line 2 and part of line 8.
  // Schedule 8812, IRC §24 (https://www.law.cornell.edu/uscode/text/26/24). Two qualifying children under 17.
  //   [RP] p. 14 §4.05(1): "the maximum amount of the credit allowed under § 24(a) is $2,200." Line 5 = 2 x 2,200 =
  //   4,400. §24(h)(3): "the threshold amount shall be $400,000 in the case of a joint return ($200,000 in any other
  //   case)." AGI is under $400,000, so the §24(b) phaseout is 0 and line 12 is 4,400. Credit Limit Worksheet A,
  //   line 13 = line 18 minus the Schedule 3 credits that come ahead of the child tax credit = 2,383 − 2,100 = 283.
  //   Line 14 (Form 1040 line 19) = the smaller of 4,400 and 283 = 283. Line 16a remaining = 4,117.
  //   [RP] p. 14 §4.05(2): "the amount used in § 24(d)(1)(A) to determine the amount of the credit under § 24 that may
  //   be refundable is $1,700." Line 16b = 2 x 1,700 = 3,400, and the remaining potential additional credit is the
  //   smaller of 4,117 and 3,400 = 3,400. §24(h)(6) substitutes "$2,500" for "$3,000" in §24(d)(1)(B)(i). Earned
  //   income over that threshold is 56,000 − 2,500 = 53,500. §24(d)(1)(B)(i): "15 percent of so much of the taxpayer's
  //   earned income ... as exceeds" that amount: round(15% x 53,500) = 8,025. Two children, so the three-or-more
  //   worksheet does not apply. Additional child tax credit (line 27, Form 1040 line 28) = the smaller of 3,400 and
  //   8,025 = 3,400. 2026 Schedule 8812 draft https://www.irs.gov/pub/irs-dft/f1040s8--dft.pdf (SHA-256
  //   0638b2863bdaeadfd3fccee12a9145bf92a442d8de156584c5602cc7e3881422).
  // EITC, IRC §32 (https://www.law.cornell.edu/uscode/text/26/32). §32(b): two qualifying children, credit percentage
  //   40 percent, phaseout percentage 21.06 percent. [RP] p. 15 §4.06(1): earned income amount "Two $18,290";
  //   "Threshold Phaseout Amount (Married Filing Jointly) ... Two $31,160"; "Completed Phaseout Amount (Married Filing
  //   Jointly) ... Two $65,899". Maximum credit = round(40% x 18,290) = 7,316. §32(i) and [RP] p. 15 §4.06(2): the
  //   credit "is not allowed ... if the aggregate amount of certain investment income exceeds $12,200." Investment
  //   income is $0. The EIC table uses $50 rows and the credit at the midpoint (the same construction as the Tax
  //   Table). Earned income and AGI are both $56,000, so the row midpoint is $56,025. That is above $31,160 + $25, so
  //   the phaseout applies: 21.06% x (56,025 − 31,160) = 21.06% x 24,865 = 5,236.569. 7,316 − 5,236.569 = 2,079.431,
  //   which rounds to 2,079. The AGI column is the same amount, so line 27a is 2,079. 2026 Schedule EIC draft
  //   https://www.irs.gov/pub/irs-dft/f1040sei--dft.pdf (SHA-256
  //   fc9784fd1f64b2ea53e86d9a23a2b946f317c1bb92885e18f8a614252dcf7ef3): "Complete and attach to Form 1040 or 1040-SR
  //   only if you have a qualifying child." §32(c)(3)(D)(i) requires the child's name, age and TIN on the return.
  //   Neither child is another person's qualifying child, so Schedule EIC does not stop the return (#17). A shared
  //   qualifying child still stops on /flowKnockoutScheduleEicWithoutTy2026Template (26 U.S.C. 152(c)(4); 2025
  //   Instructions for Form 1040, p. 44). The dollars above are what the graph computes.
  // Form 1040: line 18 2,383; line 19 283; line 20 2,100; line 21 2,383; line 22 and line 24 0. Line 27a 2,079; line 28
  //   3,400; line 32a 5,479. Schedule 3-A (2026 draft, a filer who is a U.S. citizen and elects to receive the federal
  //   public benefit): line 2 5,479, line 5 0, line 6 5,479, line 8 amount 0, so Form 1040 line 32b is 0 and line 32c
  //   is 5,479. Line 25a 1,000; line 33 6,479; line 34 overpayment 6,479; amount owed 0.
  // Form 8959 is not required (Medicare wages $56,000 are under the $250,000 joint threshold [3101]). Form 8960 is not
  //   required (MAGI $56,000 is under the $250,000 joint threshold [1411]).
  const g = graph(profileGMfjTwoChildren);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_G_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`filing status, two qualifying children, and wages`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileGChild1Id}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileGChild2Id}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/ctcEligibleDependents`).get.toString()).toBe(`2`);
    expect(get(g, `/numEitcDependentsCollectionForCalculation`).get.toString()).toBe(`2`);
    expectDollars(g, {
      '/wages': `56000.00`,
      '/totalIncome': `56000.00`,
      '/agi': `56000.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `23800.00`,
      '/tentativeTaxFromTaxableIncome': `2383.00`,
    });
  });
  it(`Form 2441 child and dependent care credit at the 35% floor`, () => {
    expect(get(g, `/cdccQualified`).get).toBe(true);
    expect(get(g, `/knockoutCdccWorksheetA`).get).toBe(false);
    expect(get(g, `/cdccCareExpensesDecimalAmount`).get.toString()).toBe(`0.35`);
    expectDollars(g, {
      '/cdccQualifyingExpenses': `6000.00`,
      '/cdccLowerOfEarnedIncomeAndExpenses': `6000.00`,
      '/cdccTentativeExpenseAmount': `2100.00`,
      '/cdccCreditLimit': `2383.00`,
      '/cdccTotalCredit': `2100.00`,
      '/line8OfSchedule3': `2100.00`,
    });
  });
  it(`Schedule 8812 nonrefundable child tax credit and additional child tax credit`, () => {
    expectDollars(g, {
      '/totalPotentialCtc': `4400.00`,
      '/dependentCreditPhaseout': `0.00`,
      '/dependentCreditLessPhaseout': `4400.00`,
      '/sched8812CreditLimit': `283.00`,
      '/totalCtcAndOdc': `283.00`,
      '/totalCtc': `283.00`,
      '/totalOdc': `0.00`,
      '/remainingCtcAndOdc': `4117.00`,
      '/totalPotentialActc': `3400.00`,
      '/remainingPotentialActc': `3400.00`,
      '/regularMaximumActc': `8025.00`,
      '/additionalCtc': `3400.00`,
    });
  });
  it(`EITC for two children, in the phaseout`, () => {
    expect(get(g, `/eitcQualified`).get).toBe(true);
    expect(get(g, `/eitcRoundedAGI`).get.toString()).toBe(`56025.00`);
    expectDollars(g, {
      '/earnedIncomeCredit': `2079.00`,
    });
  });
  it(`Form 1040 credits, payments and refund; Schedule 3-A leaves the refund in place`, () => {
    expect(get(g, `/pdfIncludeSchedule3A`).get).toBe(true);
    expect(get(g, `/schedule3ALine8`).get.toString()).toBe(`0.00`);
    expectDollars(g, {
      '/nonRefundableCredits': `2383.00`,
      '/taxLessNonRefundableCredits': `0.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `0.00`,
      '/totalOtherPaymentsRefundableCredits': `5479.00`,
      '/schedule3ALine2': `5479.00`,
      '/schedule3ALine6': `5479.00`,
      '/schedule3AAmountForForm1040Line32b': `0.00`,
      '/form1040Line32c': `5479.00`,
      '/formW2Withholding': `1000.00`,
      '/totalPayments': `6479.00`,
      '/overpayment': `6479.00`,
      '/balanceDue': `0.00`,
    });
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
  });
  it(`Florida resident: no state return; Schedule EIC does not stop the return`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutFloridaStateWithholding`).get).toBe(false);
    expect(get(g, `/pdfIncludeScheduleEic`).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileGChild1Id}/isQualifyingChildOfAnother`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEicWithoutTy2026Template`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEicWithoutTy2026Template`).get).toBe(false);
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectStoppedOnly(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile G negative rows (each stops the return)`, () => {
  const stops = (facts: Record<string, unknown>, knockout: string) => {
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(knockout);
    expect(get(n, knockout).complete, knockout).toBe(true);
    expect(get(n, knockout).get, knockout).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
    return n;
  };

  it(`a Florida W-2 with state tax withheld in box 17 [FL]`, () => {
    const n = stops(
      {
        ...profileGMfjTwoChildren,
        ...profileGWithW2s({ ...profileGPrimaryW2, box16: 28000, box17: 100 }, profileGSpouseW2),
      },
      `/flowKnockoutFloridaStateWithholding`
    );
    expectDollars(n, {
      '/cdccTotalCredit': `2100.00`,
      '/totalCtc': `283.00`,
      '/additionalCtc': `3400.00`,
      '/earnedIncomeCredit': `2079.00`,
    });
    expect(get(n, `/flowKnockoutScheduleEicWithoutTy2026Template`).get).toBe(false);
  });
  it(`a household employee stops the return`, () => {
    const n = stops(
      { ...profileGMfjTwoChildren, '/flowKnockoutHouseholdEmployee': createBooleanWrapper(true) },
      `/flowIsKnockedOut`
    );
    expect(get(n, `/flowKnockoutHouseholdEmployee`).get).toBe(true);
    expectDollars(n, { '/cdccTotalCredit': `2100.00`, '/earnedIncomeCredit': `2079.00` });
  });
  it(`Form 2441 prior-year worksheet A stops the return and does not invent a prior-year credit`, () => {
    const n = stops(
      {
        ...profileGMfjTwoChildren,
        '/cdccHasCreditForPriorYearExpenses': createBooleanWrapper(true),
        '/cdccClaimedCreditForPriorYearExpenses': createBooleanWrapper(false),
      },
      `/flowIsKnockedOut`
    );
    expect(get(n, `/knockoutCdccWorksheetA`).get).toBe(true);
    expectDollars(n, { '/cdccCreditForPriorYearExpenses': `0.00`, '/cdccTotalCredit': `2100.00` });
  });
});

// Stops this profile asserts. Each one is <BlockSubmissionOnTrue />. Full-year Schedule E Part I is on PA-40 line 6
// (#276) once Part II–IV are answered no; /flowKnockoutPaUnsupportedIncome is false.
const PROFILE_H_STOPPED: string[] = [];

const GOLDEN_PROFILE_H = path.join(
  `..`,
  `..`,
  `backend`,
  `src`,
  `test`,
  `resources`,
  `submission-blocking`,
  `golden-profileH-complete.json`
);

describe(`golden end-to-end scenario (synthetic data): profile H, full-year PA, Schedule E rental, and dividends`, () => {
  it(`golden-profileH-complete.json is the persisted profileHPaRentalDividends return`, () => {
    const exported = JSON.parse(fs.readFileSync(GOLDEN_PROFILE_H, `utf8`)).facts;
    const persisted = JSON.parse(graph(profileHPaRentalDividends).toJSON());
    expect(exported).toEqual(persisted);
  });

  // Single, full-year Pennsylvania resident [PA] [TRC]; born 1988-03-15 (under 65, not blind), SSN 900-46-1009
  //   (900 area, group 46, outside the ITIN ranges). Address 123 Example St, Harrisburg, PA 17101. School code
  //   22275 (Harrisburg). Fixed identifiers. Standard deduction, the same choice as profile 7.
  // W-2: box 1, box 3, box 5, and box 16 $48,000; box 2 $5,200; box 4 $2,976 (6.2% x 48,000, IRC §3101(a),
  //   https://www.law.cornell.edu/uscode/text/26/3101; the 2026 OASDI wage base is $184,500); box 6 $696
  //   (1.45% only [3102]); box 17 $1,600.
  // Schedule E Part I, one residential rental, the supported totals (no per-property address is collected).
  //   Instructions for Schedule E (2026) draft, https://www.irs.gov/pub/irs-dft/i1040se--dft.pdf, printed p. 2
  //   (PDF p. 3): "Use Schedule E (Form 1040) to report income or loss from rental real estate, royalties,
  //   partnerships, S corporations, estates, trusts, and residual interests in REMICs."
  //   Line 3 rents $15,000; line 4 royalties $0; lines 5-17 and 19 expenses $3,000; line 18 depreciation $0
  //   (answered no, so Form 4562 is not required). 26 U.S.C. 61(a)(5),
  //   https://www.law.cornell.edu/uscode/text/26/61: gross income includes "Rents". 26 U.S.C. 212,
  //   https://www.law.cornell.edu/uscode/text/26/212: a deduction for ordinary and necessary expenses "for the
  //   production or collection of income" and "for the management, conservation, or maintenance of property held
  //   for the production of income".
  //   Line 21 = 15,000 + 0 - 3,000 = 12,000. No loss, so lines 22 and 25 are $0 and Form 8582 / Form 6198 do not
  //   apply (26 U.S.C. 469, 465, 461(l)). Line 26 = 12,000. Schedule E (2026) draft,
  //   https://www.irs.gov/pub/irs-dft/f1040se--dft.pdf, p. 1, line 26: "Total rental real estate and royalty
  //   income or (loss). ... Schedule 1 (Form 1040), line 5." Part II, Part III, and Part IV are answered no, so
  //   lines 32, 37, and 39 are $0. Line 41 = 12,000. Not a section 162 trade or business (26 U.S.C. 199A), no
  //   personal use (26 U.S.C. 280A), no substantial services. K-1s are out of scope.
  // Form 1099-DIV: payer Example Dividend Fund; box 1a $1,800; box 1b $1,200. Box 1b is not larger than box 1a.
  //   No box 2a, box 5, nominee, or other unsupported box. Holding period met. Ordinary dividends are over
  //   $1,500, so Schedule B is required. Instructions for Schedule B (Form 1040) (2025),
  //   https://www.irs.gov/pub/irs-pdf/i1040sb.pdf, p. 1: "You had over $1,500 of taxable interest or ordinary
  //   dividends." Part III is answered no (no foreign account, no foreign trust). No PA Schedule B line has an amount.
  // Form 1040: line 1a 48,000; line 2b 0; line 3a 1,200; line 3b 1,800; Schedule 1 line 5 and line 8 12,000;
  //   line 9 and line 11 (AGI) 61,800. No adjustments. Line 12 standard deduction 16,100 [RP p. 18 §4.14(1):
  //   "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100"]. Line 15
  //   taxable income 45,700. AGI is under the $200,000 single threshold [1411 (b)(3)], so Form 8960 line 17 is
  //   $0 and the Schedule E rents do not stop the federal return. No Form 8959 (Medicare wages under $200,000
  //   [3101]). AMTI 61,800 is under the $90,100 exemption [RP p. 16], so AMT is $0.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 45,700  2) 1,200  3) 0 (no Schedule D; /soldCapitalAssets is no)
  //   4) 1,200  5) 44,500  6) 49,450 [RP p. 13 §4.03: "All Other Individuals $49,450 $545,500"]  7) 45,700
  //   8) 44,500  9) 1,200 (taxed at 0%; taxable income is under the zero-rate amount)  10) 1,200  11) 1,200
  //   12) 0  13) 545,500  14) 45,700  15) 45,700  16) 0  17) 0  18) 0  19) 1,200  20) 0  21) 0
  //   22) tax on 44,500 by the Tax Table [GI p. 36: "If your taxable income is less than $100,000, you must use
  //   the Tax Table"]: row 44,500-44,550, midpoint 44,525, [RP p. 11 Table 3] 1,240 + 12% x (44,525 - 12,400) =
  //   1,240 + 12% x 32,125 = 5,095  23) 5,095
  //   24) tax on 45,700: row 45,700-45,750, midpoint 45,725: 1,240 + 12% x (45,725 - 12,400) = 1,240 + 12% x
  //   33,325 = 5,239  25) smaller = 5,095.
  // Total tax 5,095; withholding 5,200; overpayment 105. EITC is $0 [EITC]: the TIN is not an SSN, and AGI is
  //   over $19,540. No qualifying child, so the child tax credit is $0.
  // PA-40 as modeled [PA] [TRC]. Line 6 = federal Schedule E Part I net $12,000 (#276). [PA] p. 18, LINE 6:
  //   "You may use federal Schedule E, if using only Part I, and with the following adjustments". 72 P.S.
  //   §7303(a)(4) (https://codes.findlaw.com/pa/title-72-ps-taxation-and-fiscal-affairs/pa-st-sect-72-7303/).
  //   /flowKnockoutPaUnsupportedIncome is false. Line 1a = box 16 48,000 [PA p. 10]. Line 1b $0. Line 1c
  //   48,000. Line 2 $0. Line 3 = federal line 3b 1,800 [PA p. 15 / p. 32]. Lines 4, 5, 7, and 8 are $0. Line 9
  //   adds only the positive amounts [PA p. 20]: 48,000 + 1,800 + 12,000 = 61,800. Line 10 $0. Line 11 61,800.
  //   Line 12 3.07% x 61,800 = 1,897.26 [TRC] [PA p. 21]. Line 13 and line 24 1,600. Line 21 $0 (eligibility
  //   income 61,800 is over the tax-forgiveness table). Line 26 tax due 1,897.26 - 1,600 = 297.26.
  const g = graph(profileHPaRentalDividends);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_H_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`Schedule E Part I net rental income on Schedule 1 line 5`, () => {
    expect(get(g, `/hasScheduleEIncome`).get).toBe(true);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    for (const path of [
      `/flowKnockoutScheduleELoss`,
      `/flowKnockoutScheduleEDepreciation`,
      `/flowKnockoutScheduleEPersonalUse`,
      `/flowKnockoutScheduleESubstantialServices`,
      `/flowKnockoutScheduleETradeOrBusinessQbi`,
      `/flowKnockoutScheduleEEitc`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIV`,
    ]) {
      expect(get(g, path).complete, path).toBe(true);
      expect(get(g, path).get, path).toBe(false);
    }
    expectDollars(g, {
      '/scheduleERents': `15000.00`,
      '/scheduleERoyalties': `0.00`,
      '/scheduleEExpenses': `3000.00`,
      '/scheduleENetIncome': `12000.00`,
      '/scheduleEPartIILine32': `0.00`,
      '/scheduleEPartIIILine37': `0.00`,
      '/scheduleELine41': `12000.00`,
      '/schedule1Line5': `12000.00`,
    });
  });
  it(`Form 1040 income, standard deduction, and line 16 tax (QDCG worksheet)`, () => {
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).get).toBe(false);
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expectDollars(g, {
      '/wages': `48000.00`,
      '/interestIncome': `0.00`,
      '/ordinaryDividends': `1800.00`,
      '/qualifiedDividends': `1200.00`,
      '/otherIncome': `12000.00`,
      '/totalIncome': `61800.00`,
      '/adjustmentsToIncome': `0.00`,
      '/agi': `61800.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `45700.00`,
      '/qdcgLine1': `45700.00`,
      '/qdcgLine2': `1200.00`,
      '/qdcgLine3': `0.00`,
      '/qdcgLine4': `1200.00`,
      '/qdcgLine5': `44500.00`,
      '/qdcgLine6': `49450.00`,
      '/qdcgLine9': `1200.00`,
      '/qdcgLine10': `1200.00`,
      '/qdcgLine12': `0.00`,
      '/qdcgLine13': `545500.00`,
      '/qdcgLine18': `0.00`,
      '/qdcgLine21': `0.00`,
      '/qdcgLine22': `5095.00`,
      '/qdcgLine23': `5095.00`,
      '/qdcgLine24': `5239.00`,
      '/qdcgLine25': `5095.00`,
      '/tentativeTaxFromTaxableIncome': `5095.00`,
      '/amt': `0.00`,
      '/form6251Line4': `61800.00`,
      '/form8959Line7': `0.00`,
      '/form8960Line13': `61800.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line17': `0.00`,
      '/totalTax': `5095.00`,
      '/formW2Withholding': `5200.00`,
      '/totalPayments': `5200.00`,
      '/overpayment': `105.00`,
    });
  });
  it(`PA-40 line 6 is federal Schedule E Part I net; wages and dividends are still computed`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get.toString()).toBe(`22275`);
    expect(get(g, `/paLine6`).get.toString()).toBe(`12000.00`);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expectDollars(g, {
      '/paLine1a': `48000.00`,
      '/paLine1b': `0.00`,
      '/paLine1c': `48000.00`,
      '/paLine2': `0.00`,
      '/paLine3': `1800.00`,
      '/paLine4': `0.00`,
      '/paLine5': `0.00`,
      '/paLine6': `12000.00`,
      '/paLine9': `61800.00`,
      '/paLine11': `61800.00`,
      '/paLine12': `1897.26`,
      '/paLine13': `1600.00`,
      '/paLine21': `0.00`,
      '/paLine24': `1600.00`,
      '/paLine26': `297.26`,
      '/paLine29': `0.00`,
    });
    for (const path of [
      `/flowKnockoutPaUnsupportedIncome`,
      `/flowKnockoutPaScheduleA`,
      `/flowKnockoutPaScheduleB`,
      `/flowKnockoutPaScheduleD`,
      `/flowKnockoutPaDividends`,
      `/flowKnockoutPaPartYear`,
      `/flowKnockoutPaUnsupportedItems`,
      `/flowKnockoutPaNonresidentPaSourcePay`,
      `/flowKnockoutPaSpUnsupported`,
      `/flowKnockoutPaUnreimbursedEmployeeExpenses`,
    ]) {
      expect(get(g, path).complete, path).toBe(true);
      expect(get(g, path).get, path).toBe(false);
    }
    expectStoppedOnly(g);
    expectNotStopped(g);
  });
  it(`PA estimated installment payments of $400 are line 18`, () => {
    // PA-40 IN (2025) p. 21, LINE 15: "Enter your total 2025 estimated payments." 72 P.S. §7325
    // (https://codes.findlaw.com/pa/title-72-ps-taxation-and-fiscal-affairs/pa-st-sect-72-7325/) Declarations of
    // Estimated Tax. p. 22, LINE 18: "Add only Lines 14, 15, 16, and 17." Lines 14, 16, and 17 stay stopped, so
    // line 18 equals the $400 on line 15. Line 12 stays 1,897.26 and line 13 stays 1,600, so line 24 is 2,000,
    // line 26 is $0, and line 29 is 102.74.
    const n = graph({
      ...profileHPaRentalDividends,
      '/paHasEstimatedInstallmentPayments': createBooleanWrapper(true),
      '/paEstimatedInstallmentPayments': createDollarWrapper(`400`),
    });
    expect(get(n, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expectDollars(n, {
      '/paLine12': `1897.26`,
      '/paLine13': `1600.00`,
      '/paLine15': `400.00`,
      '/paLine18': `400.00`,
      '/paLine24': `2000.00`,
      '/paLine26': `0.00`,
      '/paLine29': `102.74`,
    });
    expectNotStopped(n);
  });
  it(`answering the rental no leaves line 6 at $0`, () => {
    // The same wages and dividends, with Schedule E Part I answered no. Line 6 is $0.
    const n = graph({ ...profileHPaRentalDividends, '/hadScheduleEIncome': createBooleanWrapper(false) });
    expect(get(n, `/hasScheduleEIncome`).get).toBe(false);
    expect(get(n, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(n, `/flowKnockoutStateReturn`).get).toBe(false);
    expectDollars(n, {
      '/scheduleENetIncome': `0.00`,
      '/agi': `49800.00`,
      '/paLine3': `1800.00`,
      '/paLine6': `0.00`,
      '/paLine9': `49800.00`,
      '/paLine12': `1528.86`,
      '/paLine29': `71.14`,
    });
    expectNotStopped(n);
  });
  it(`ordinary dividends of $2,501 do not require PA Schedule B`, () => {
    // PA-40 Schedule B (2025) instructions, PDF p. 3, WHO MUST COMPLETE: only when lines 2 through 11 have an amount.
    const n = graph({
      ...profileHPaRentalDividends,
      [`/dividendReports/#${profileHDividendId}/ordinaryDividends`]: createDollarWrapper(`2501`),
      [`/dividendReports/#${profileHDividendId}/writableQualifiedDividends`]: createDollarWrapper(`1200`),
    });
    expect(get(n, `/flowKnockoutPaScheduleB`).get).toBe(false);
    expect(get(n, `/flowKnockoutPaDividends`).get).toBe(false);
    expectDollars(n, { '/ordinaryDividends': `2501.00`, '/paLine3': `2501.00` });
    expectNotStopped(n);
  });
  it(`box 2a on this full-year single return prints PA Schedule B and is PA-40 line 3`, () => {
    // PA-40 IN (2025) p. 32 and p. 33, line 10. PA Schedule B (2025) form line 12 enters line 6 plus line 10 on
    // PA-40 line 3. /paScheduleBSupported prints the taxpayer schedule. Instructions PDF p. 3, WHO MUST COMPLETE.
    const n = graph({
      ...profileHPaRentalDividends,
      [`/dividendReports/#${profileHDividendId}/writableCapitalGainDistributions`]: createDollarWrapper(`10`),
    });
    expect(get(n, `/paScheduleBSupported`).get).toBe(true);
    expect(get(n, `/flowKnockoutPaScheduleB`).get).toBe(false);
    expect(get(n, `/flowKnockoutPaDividends`).get).toBe(false);
    expect(get(n, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expectDollars(n, {
      '/ordinaryDividends': `1800.00`,
      '/totalCapitalGainDistributions': `10.00`,
      '/paScheduleBTaxpayerLine1': `1800.00`,
      '/paScheduleBTaxpayerLine10': `10.00`,
      '/paScheduleBTaxpayerLine12': `1810.00`,
      '/paScheduleBLine10': `10.00`,
      '/paLine3': `1810.00`,
      '/paLine5': `0.00`,
      '/paLine6': `12000.00`,
    });
    expectNotStopped(n);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile H negative rows (each stops the return)`, () => {
  const stops = (facts: Record<string, unknown>, knockout: string) => {
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(knockout);
    expect(get(n, knockout).complete, knockout).toBe(true);
    expect(get(n, knockout).get, knockout).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
    return n;
  };

  it(`depreciation (Form 4562) stops on the Schedule E depreciation knockout`, () => {
    const n = stops(
      { ...profileHPaRentalDividends, '/scheduleEHasDepreciation': createBooleanWrapper(true) },
      `/flowKnockoutScheduleEDepreciation`
    );
    expect(get(n, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expectDollars(n, { '/scheduleENetIncome': `12000.00`, '/paLine6': `12000.00` });
  });
  it(`expenses above rents stop on the Schedule E loss knockout`, () => {
    // Rents 15,000 - expenses 20,000 = a 5,000 loss. 26 U.S.C. 469, 465, and 461(l) are not computed.
    const n = stops(
      { ...profileHPaRentalDividends, '/scheduleEWritableExpenses': createDollarWrapper(`20000`) },
      `/flowKnockoutScheduleELoss`
    );
    expectDollars(n, { '/scheduleENetIncome': `-5000.00`, '/paLine6': `-5000.00` });
  });
  it(`Form REV-459B stops the return`, () => {
    // PA-40 IN (2025) p. 21: "If you are including Form REV-459B, Consent to Transfer, Adjust or Correct PA
    // Estimated Personal Income Tax Account, fill in the oval on Line 15 of the PA-40." The oval stays unmapped.
    // A yes on /paHasUnsupportedItems is that stop. Entering line 15 payments does not clear it.
    const n = stops(
      {
        ...profileHPaRentalDividends,
        '/paHasUnsupportedItems': createBooleanWrapper(true),
        '/paHasEstimatedInstallmentPayments': createBooleanWrapper(true),
        '/paEstimatedInstallmentPayments': createDollarWrapper(`400`),
      },
      `/flowKnockoutPaUnsupportedItems`
    );
    expect(get(n, `/paLine15`).complete).toBe(true);
    expect(get(n, `/paLine15`).get.toString()).toBe(`400.00`);
    expect(get(n, `/paLine18`).get.toString()).toBe(`400.00`);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile I, MFJ, Florida, AMTI in the exemption phaseout`, () => {
  // Married filing jointly, Florida residents [FL]; both under 65 and not blind. Primary SSN 900-47-1010, spouse
  //   SSN 900-48-1011 (900 area, groups 47 and 48, outside the ITIN ranges). Address 123 Example St, Miami, FL
  //   33101. Spouse has no income forms. The filer does not itemize.
  // W-2 (primary): box 1 and box 5 $1,100,000, box 2 $300,000, box 6 $24,050. Box 6 is 1.45% x 1,100,000 = 15,950
  //   plus the employer's 0.9% on this employer's box 5 over $200,000, 0.9% x 900,000 = 8,100 [3101] [3102].
  //   No box 16 or 17. No interest, dividends, or sales.
  // Form 1040: line 1a 1,100,000; line 9 and line 11 (AGI) 1,100,000; line 12 standard deduction 32,200
  //   [RP p. 18 §4.14(1): "Married Individuals Filing Joint Returns and Surviving Spouses $32,200"]; line 15
  //   taxable income 1,067,800. Over $100,000, so the Tax Computation Worksheet [GI p. 36], [RP] p. 10 §4.01
  //   Table 1 (joint): "Over $768,700 $206,583.50 plus 37% of the excess over $768,700": 206,583.50 + 37% x
  //   299,100 = 206,583.50 + 110,667 = 317,250.50, entered 317,251 (half a dollar up).
  // Form 6251 [6251] [55] [55d]: line 1a 32,200 (no Schedule 1-A line 43); line 1b 1,067,800; line 2a 32,200
  //   (the standard deduction; IRC §56(b)(1)(E)). Line 4 AMTI 1,100,000, strictly between the joint threshold
  //   $1,000,000 and the complete phaseout $1,280,400 [RP p. 17 §4.10]. Line 5 exemption 140,200 [RP p. 16
  //   §4.10: "Joint Returns or Surviving Spouses $140,200"] less 50% x (1,100,000 - 1,000,000) = 50,000 [55d],
  //   so 90,200. Line 6 1,009,800. Line 6 is over the $244,500 28% breakpoint [RP p. 16 §4.10; IRC
  //   §55(b)(1)(A)], so line 7 is 28% x 1,009,800 - 4,890 = 282,744 - 4,890 = 277,854. The $4,890 offset is
  //   2% x $244,500 [6251 line 7]. No capital gain and no qualified dividends, so Part III is not used. Line 8
  //   is $0. Line 9 277,854. Line 10 regular tax 317,251. Line 11 AMT 0: the tentative minimum tax does not
  //   exceed the regular tax [55(a)]. Schedule 2 line 2 is line 11.
  // Form 8959 [3101]: line 1 Medicare wages 1,100,000; joint threshold 250,000 (§3101(b)(2)(A)); line 6 850,000;
  //   line 7 0.9% = 7,650 (Schedule 2 line 17b). Part V: line 19 box 6 24,050; line 21 1.45% x 1,100,000 =
  //   15,950; line 22 8,100; line 24 8,100 (1040 line 25c). No self-employment income.
  // Form 8960 [1411]: no interest, dividends, or gain, so net investment income is $0 and line 17 is $0. The
  //   filer does not itemize, so the Part II allocation stop does not apply.
  // Form 1040: line 16 317,251; line 17 0; line 18 317,251; line 22 317,251 (no credits; the TINs are not SSNs
  //   [EITC]); line 23 7,650; line 24 total tax 324,901; line 25a 300,000; line 25c 8,100; line 33 payments
  //   308,100; amount owed 16,801. FL: no return [FL].
  const g = graph(profileIMfjAmtPhaseout);

  it(`Form 1040 income, the standard deduction, and line 16 tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expectDollars(g, {
      '/wages': `1100000.00`,
      '/totalIncome': `1100000.00`,
      '/agi': `1100000.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `1067800.00`,
      '/tentativeTaxFromTaxableIncome': `317251.00`,
    });
  });
  it(`Form 6251 exemption inside the joint phaseout, lines 7 through 11, and Schedule 2 line 2`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get);
    // Strictly inside the band [RP p. 17 §4.10]: threshold $1,000,000, complete phaseout $1,280,400.
    expect(amti).toBeGreaterThan(1000000);
    expect(amti).toBeLessThan(1280400);
    // IRC §55(d)(1) exemption $140,200 [RP p. 16 §4.10], reduced under §55(d)(2) by 50% of the excess over the
    // threshold. §55(d)(4)(A)(ii)(IV) substitutes 50 percent for 25 percent [55d].
    const line5 = 140200 - 0.5 * (amti - 1000000);
    expect(get(g, `/form6251Line5`).get.toString()).toBe(line5.toFixed(2));
    expectDollars(g, {
      '/form6251ExemptionAmount': `140200.00`,
      '/form6251PhaseoutThreshold': `1000000.00`,
      '/form6251Line1b': `1067800.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line4': `1100000.00`,
      '/form6251ExemptionReduction': `50000.00`,
      '/form6251Line5': `90200.00`,
      '/form6251Line6': `1009800.00`,
      '/form6251Line7': `277854.00`,
      '/form6251Line9': `277854.00`,
      '/form6251Line10': `317251.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(false);
  });
  it(`Form 8959 Additional Medicare Tax on joint wages over $250,000`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expectDollars(g, {
      '/form8959Line1': `1100000.00`,
      '/form8959Threshold': `250000.00`,
      '/form8959Line6': `850000.00`,
      '/form8959Line7': `7650.00`,
      '/line17bAdditionalMedicareTax': `7650.00`,
      '/form8959Line19': `24050.00`,
      '/form8959Line21': `15950.00`,
      '/form8959Line22': `8100.00`,
      '/form8959Line24': `8100.00`,
      '/line21OfSchedule2': `7650.00`,
    });
  });
  it(`Form 1040 total tax, payments, and amount owed`, () => {
    expectDollars(g, {
      '/totalAdditionalTaxesOwed': `0.00`,
      '/totalTax': `324901.00`,
      '/formW2Withholding': `300000.00`,
      '/totalWithholding': `308100.00`,
      '/totalPayments': `308100.00`,
      '/balanceDue': `16801.00`,
    });
  });
  it(`Florida files no state return, and nothing stops the return`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/scheduleAWantsToItemize`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expectNotStopped(g);
  });
});

// The only submission-blocking facts this return sets true. Form 8995 prints (#17). Submission still stops because
// there is no MeF mapping (/flowKnockoutForm8995WithoutTy2026Template).
const PROFILE_K_STOPPED = [`/flowKnockoutForm8995WithoutTy2026Template`, `/flowIsKnockedOut`];

describe(`golden end-to-end scenario (synthetic data): profile K, Florida single, Schedule C, Form 8995 line 14 income limitation`, () => {
  // Single, Florida full-year resident [FL]; filer born 1983-09-04 (under 65), SSN 900-44-1013 (900 area, group 44,
  //   outside the ITIN ranges). No W-2, no interest, no dividends, no sales. Standard deduction.
  // Schedule C (line-item expenses; the single expense total is not stored): Example Consulting, line 1 gross
  //   receipts $60,000, no returns, no inventory (line 4 $0), no other income, line 7 $60,000, line 8 advertising
  //   $10,000, line 28 $10,000, line 31 net profit $50,000. 26 U.S.C. 61, 162
  //   (https://www.law.cornell.edu/uscode/text/26/162). 2026 Schedule C, line 31: "If a profit, enter on both
  //   Schedule 1 (Form 1040), line 3, and on Schedule SE, line 2."
  // Schedule SE, whole dollars, rounded half up at each line. Cents before that rounding, in parentheses.
  //   Line 4a = round(50,000 x 92.35%) = 46,175 (46,175.00). 26 U.S.C. 1402(a)(12). Wage base $184,500 is unused
  //   (no W-2 box 3), so line 9 is 184,500 and line 10 uses all of line 6. 2026 draft Instructions for Schedule SE,
  //   PDF p. 2, line 7 "$184,500" (90 FR 49047, p. 49050).
  //   Line 10 = round(46,175 x 12.4%) = round(5,725.70) = 5,726 (26 U.S.C. 1401(a)).
  //   Line 11 = round(46,175 x 2.9%) = round(1,339.075) = 1,339 (26 U.S.C. 1401(b)(1)).
  //   Line 12 = 5,726 + 1,339 = 7,065 (cents: 7,064.78). Schedule 2 line 4.
  //   Line 13 = round(7,065 x 50%) = round(3,532.50) = 3,533 (cents: 3,532.39). 26 U.S.C. 164(f). Schedule 1 line 15.
  //   The questions for lines 1a, 1b, 4b, Part II, 5a, 5b, checkbox A, and 8c are answered no, so
  //   /flowKnockoutScheduleSEOutOfScope is complete false.
  // Form 1040: Schedule 1 line 3 50,000; line 8 and line 9 50,000; line 10 3,533; line 11 AGI 46,467
  //   (cents: 50,000 - 3,532.39 = 46,467.61). Line 12e standard deduction 16,100. Rev. Proc. 2025-32 §4.14(1),
  //   PDF p. 18: "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100"
  //   (SHA-256 e9ada115fb43a4af5ea326ca91edd40ab0bf29b9be01d2c13d7b8fa96214635b). Born after January 1, 1962, so
  //   no additional amount for age and no Schedule 1-A enhanced senior deduction. Line 13a (Schedule 1-A line 44)
  //   is $0. Taxable income before the section 199A deduction = 46,467 - 16,100 = 30,367 (cents: 30,367.61).
  // Form 8995 (the PDF prints; submission still stops because there is no MeF mapping):
  //   Line 1(i)(c) and line 2 = 50,000 - 3,533 = 46,467 (cents: QBI 46,467.61). Treas. Reg. 1.199A-3(b)(1)(vi).
  //   Line 5 = round(20% x 46,467) = round(9,293.40) = 9,293 (cents: 9,293.52). 26 U.S.C. 199A(b)(2)(A).
  //   Lines 6 and 7 are $0 (no qualified REIT dividends, no carryforward). Line 8 and line 9 are $0. Line 10 = 9,293.
  //   Line 11 = 30,367. Line 12 net capital gain $0. Line 13 = 30,367.
  //   Line 14 = round(20% x 30,367) = round(6,073.40) = 6,073 (cents: 6,073.52). 26 U.S.C. 199A(a)(2).
  //   Line 15 = the smaller of line 10 and line 14 = 6,073. The income limitation binds.
  //   Line 16 minimum deduction $400 (26 U.S.C. 199A(i); active QBI is at least $1,000) is less than 6,073, so
  //   line 17 = 6,073. That is Form 1040 line 13b.
  //   Line 15 taxable income = 30,367 - 6,073 = 24,294 (cents: 24,294.09).
  // Line 16, under $100,000, so the Tax Table [GI p. 36]. The 24,250-24,300 row uses the midpoint $24,275.
  //   [RP] p. 11 §4.01 Table 3 (unmarried): "Over $12,400 but not over $50,400 $1,240 plus 12% of the excess over
  //   $12,400": 1,240 + 12% x (24,275 - 12,400) = 1,240 + 1,425 = 2,665.
  // Schedule 2 line 21 = line 4 self-employment tax 7,065. No AMT (AMTI is under the $90,100 exemption [RP p. 16
  //   §4.10]), no NIIT (AGI under $200,000 [1411]), no additional Medicare tax.
  // Form 1040 line 24 total tax = 2,665 + 7,065 = 9,730. Line 26 estimated tax payments 9,800. Line 33 9,800.
  //   Line 34 overpayment 70. 2026 draft Form 2210, p. 1, line 6: "Withholding taxes. Don't include estimated tax
  //   payments." Line 6 is $0, so line 4 and line 7 are 9,730. That is not under $1,000 (26 U.S.C. 6654(e)(1)), so
  //   Part II is asked. Every Part II box is no, so /flowKnockoutForm2210 is complete false. Instructions for Form
  //   2210 (2025) p. 1: the IRS figures any penalty and sends a bill.
  const g = graph(profileKFlSingleScheduleC);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_K_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`Schedule C line items, Schedule SE, Schedule 1, and Schedule 2`, () => {
    const biz = `/scheduleCBusinesses/#${profileKBusinessId}`;
    expect(get(g, `${biz}/businessName`).get).toBe(`Example Consulting`);
    expect(get(g, `${biz}/usesLegacyExpenseBucket`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    expectDollars(g, {
      [`${biz}/line1GrossReceipts`]: `60000.00`,
      [`${biz}/line4CostOfGoodsSold`]: `0.00`,
      [`${biz}/line7GrossIncome`]: `60000.00`,
      [`${biz}/line8Advertising`]: `10000.00`,
      [`${biz}/line28`]: `10000.00`,
      [`${biz}/netProfitOrLoss`]: `50000.00`,
      '/scheduleCNetProfitOrLoss': `50000.00`,
      '/schedule1Line3': `50000.00`,
      '/primaryFilerSeNetEarnings': `46175.00`,
      '/primaryFilerSeSocialSecurityTax': `5726.00`,
      '/primaryFilerSeMedicareTax': `1339.00`,
      '/selfEmploymentTax': `7065.00`,
      '/deductibleSelfEmploymentTax': `3533.00`,
      '/schedule1Line15': `3533.00`,
      '/schedule2Line4': `7065.00`,
    });
  });

  it(`Form 8995 lines 1 through 17, with line 14 smaller than line 10, and Form 1040 lines 13a and 13b`, () => {
    expect(get(g, `/form8995Required`).get).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).complete).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8995MoreThanFiveBusinesses`).get).toBe(false);
    expect(get(g, `/form8995Line1iName`).get).toBe(`Example Consulting`);
    expect(get(g, `/form8995Line1iiName`).complete).toBe(false);
    expectDollars(g, {
      '/agi': `46467.00`,
      '/standardDeduction': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/form8995Line1iQbi': `46467.00`,
      '/form8995Line2': `46467.00`,
      '/form8995Line3': `0.00`,
      '/form8995Line4': `46467.00`,
      '/form8995Line5': `9293.00`,
      '/form8995Line6': `0.00`,
      '/form8995Line7': `0.00`,
      '/form8995Line8': `0.00`,
      '/form8995Line9': `0.00`,
      '/form8995Line10': `9293.00`,
      '/form8995Line11': `30367.00`,
      '/form8995Line12': `0.00`,
      '/form8995Line13': `30367.00`,
      '/form8995Line14': `6073.00`,
      '/form8995Line15': `6073.00`,
      '/form8995Line16': `400.00`,
      '/form8995Line17': `6073.00`,
      '/qualifiedBusinessIncomeDeduction': `6073.00`,
      '/taxableIncome': `24294.00`,
      '/tentativeTaxFromTaxableIncome': `2665.00`,
    });
    expect(Number(get(g, `/form8995Line14`).get.toString())).toBeLessThan(
      Number(get(g, `/form8995Line10`).get.toString())
    );
  });

  it(`total tax, estimated payments, and the Form 2210 stop stays false`, () => {
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/form2210ShowIrsWillBillNote`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleC`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expectDollars(g, {
      '/totalTax': `9730.00`,
      '/estimatedAndFromLastYear': `9800.00`,
      '/totalPayments': `9800.00`,
      '/overpayment': `70.00`,
      '/balanceDue': `0.00`,
      '/form2210Line4': `9730.00`,
      '/form2210Line6': `0.00`,
      '/form2210Line7': `9730.00`,
      '/amt': `0.00`,
    });
    expectStoppedOnly(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile J, Florida, dividends, and Schedule E rental`, () => {
  // Single, full-year Florida resident [FL]; born 1991-04-22 (under 65, not blind), SSN 900-49-1012 (900 area,
  //   group 49, outside the ITIN ranges [EITC]). Address 123 Example St, Tampa, FL 33602. Standard deduction.
  // W-2: box 1 $70,000, box 2 $11,000. No box 16 or 17.
  // Form 1099-DIV, one payer (Example Mutual Fund): box 1a $4,000, box 1b $3,000, box 2a $1,000. Nothing else.
  //   Box 1b is not larger than box 1a. Holding period met. No box 2b, 2c, 2d, 5, nominee, or other unsupported
  //   box. No Form 8949 sale and no capital loss carryover, so Schedule D is not required.
  //   Form 1040 instr. (2025) [GI] p. 31, Line 7a, Exception 1: "You don't have to file Form 8949 or Schedule D if
  //   ... 1. You have no capital losses, and your only capital gains are capital gain distributions from Form(s)
  //   1099-DIV, box 2a ...; and 2. None of the Form(s) 1099-DIV ... have an amount in box 2b ... box 2c ... or
  //   box 2d." p. 33: "If Exception 1 applies, enter your total capital gain distributions (from box 2a of Form(s)
  //   1099-DIV) on line 7a and check the box on line 7b."
  // Schedule E Part I, one residential rental, the supported totals (no per-property address or fair-rental-day
  //   count is collected). The property was a residence rented all year: 365 fair-rental days, personal use no
  //   (26 U.S.C. 280A), depreciation no (Form 4562), substantial services no. Instructions for Schedule E (2026)
  //   draft, https://www.irs.gov/pub/irs-dft/i1040se--dft.pdf, printed p. 2 (PDF p. 3). Line 3 rents $18,000;
  //   line 4 royalties $0; expenses $6,000; line 18 depreciation $0. 26 U.S.C. 61(a)(5); 26 U.S.C. 212.
  //   Line 21 = 18,000 - 6,000 = 12,000. Net income, so lines 22 and 25 are $0 and Form 8582 does not apply
  //   (26 U.S.C. 469). Line 26 = 12,000. Parts II, III, and IV are answered no, so lines 32, 37, and 39 are $0.
  //   Line 41 = 12,000, Schedule 1 line 5. Not a section 162 trade or business (26 U.S.C. 199A(c), (d)(1)), so
  //   there is no qualified business income and Form 8995 is not filed.
  // Schedule B: ordinary dividends $4,000 are over $1,500, so Part II is required, with this one payer.
  //   Instructions for Schedule B (Form 1040) (2025), https://www.irs.gov/pub/irs-pdf/i1040sb.pdf, p. 1: "You had
  //   over $1,500 of taxable interest or ordinary dividends." Interest is $0, so Part I is not required on its
  //   own. Line 7a question 1 is No (no foreign account). Line 8 is No (no foreign trust).
  // Form 1040: line 1a 70,000; line 2b 0; line 3a 3,000; line 3b 4,000; line 7a 1,000 (line 7b checked);
  //   Schedule 1 line 5 12,000; line 8 12,000; line 9 and line 11 (AGI) 87,000. No adjustments. Line 12 standard
  //   deduction 16,100 [RP p. 18 §4.14(1): "Unmarried Individuals (other than Surviving Spouses and Heads of
  //   Households) ... $16,100"]. Line 13b qualified business income deduction $0. Line 15 taxable income 70,900.
  // Line 16, QDCG worksheet [GI p. 38]: 1) 70,900  2) 3,000  3) 1,000 (line 7a; Schedule D is not filed)
  //   4) 4,000  5) 66,900  6) 49,450 [RP p. 13 §4.03: "All Other Individuals $49,450 $545,500"]  7) 49,450
  //   8) 49,450  9) 0  10) 4,000  11) 0  12) 4,000  13) 545,500  14) 70,900  15) 66,900  16) 4,000  17) 4,000
  //   18) 15% = 600  19) 4,000  20) 0  21) 0
  //   22) tax on 66,900 by the Tax Table [GI p. 36]: row 66,900-66,950, midpoint 66,925. [RP p. 11 §4.01
  //   Table 3] "Over $50,400 but not over $105,700 $5,800 plus 22% of the excess over $50,400":
  //   5,800 + 22% × (66,925 − 50,400) = 5,800 + 22% × 16,525 = 5,800 + 3,635.50 = 9,435.50, half a dollar up,
  //   9,436  23) 9,436 + 600 = 10,036
  //   24) tax on 70,900: row 70,900-70,950, midpoint 70,925: 5,800 + 22% × (70,925 − 50,400) = 5,800 + 22% ×
  //   20,525 = 5,800 + 4,515.50 = 10,315.50, half a dollar up, 10,316  25) smaller = 10,036.
  // Form 6251 [6251] [RP p. 16 §4.10]: line 4 AMTI 87,000, under the unmarried exemption $90,100, so line 6 is
  //   $0 and line 11 AMT is $0. "Who Must File" item 1 (line 7 greater than line 10) is not met, so Form 6251
  //   is not attached. No preference items.
  // Form 8960 [1411 (b)(3)]: AGI 87,000 is under the $200,000 single threshold, so line 17 is $0 and Form 8960
  //   is not attached. The Schedule E rents are net investment income, but the threshold is not met.
  // Form 2210: line 4 is the $10,036 tax (at least $1,000) and line 6 is withholding $11,000, so line 7 is
  //   10,036 − 11,000 = −964, which is less than $1,000. Form 2210 (2026) draft p. 1, lines 4 and 7: "If less
  //   than $1,000, stop; you don't owe a penalty. Don't file Form 2210." 26 U.S.C. 6654(e)(1).
  // Total tax 10,036; withholding 11,000; refund 964. EITC is $0 [EITC]: the TIN is not an SSN, and AGI is over
  //   $19,540. No qualifying child, so the child tax credit is $0. No Florida return [FL].
  const g = graph(profileJFlDividendsRental);
  const pdfRoot = path.resolve(__dirname, `../../../../../backend/src/main/resources/pdf/2026`);

  it(`Schedule E Part I net rental income on Schedule 1 line 5, with no QBI and no Form 8582`, () => {
    expect(get(g, `/hasScheduleEIncome`).get).toBe(true);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    expect(get(g, `/scheduleERentalIsTradeOrBusiness`).get).toBe(false);
    expect(get(g, `/form8995HasQbi`).get).toBe(false);
    expect(get(g, `/form8995Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8995`) as string).get).toBe(false);
    for (const p of [
      `/flowKnockoutScheduleELoss`,
      `/flowKnockoutScheduleEDepreciation`,
      `/flowKnockoutScheduleEPersonalUse`,
      `/flowKnockoutScheduleESubstantialServices`,
      `/flowKnockoutScheduleETradeOrBusinessQbi`,
      `/flowKnockoutScheduleEPartII`,
      `/flowKnockoutScheduleEPartIV`,
    ]) {
      expect(get(g, p).complete, p).toBe(true);
      expect(get(g, p).get, p).toBe(false);
    }
    // Form 8582 is the passive-loss form. Net income does not file it, and the package has no Form 8582.
    expect(fs.readdirSync(pdfRoot).some((name) => name.includes(`8582`))).toBe(false);
    expectDollars(g, {
      '/scheduleERents': `18000.00`,
      '/scheduleERoyalties': `0.00`,
      '/scheduleEExpenses': `6000.00`,
      '/scheduleENetIncome': `12000.00`,
      '/scheduleEPartIILine32': `0.00`,
      '/scheduleEPartIIILine37': `0.00`,
      '/scheduleELine41': `12000.00`,
      '/schedule1Line5': `12000.00`,
      '/qualifiedBusinessIncomeDeduction': `0.00`,
    });
    expect(get(g, pdfIncludeWhen(`IRS1040SE`) as string).get).toBe(true);
  });

  it(`Form 1040 lines 3a, 3b, and 7a, and the QDCG worksheet in the 15% band`, () => {
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/capitalGainDistributionsWithoutScheduleD`).get).toBe(true);
    expect(get(g, `/capitalGainsScheduleDNotRequired`).get).toBe(true);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS1040SD`) as string).get).toBe(false);
    expectDollars(g, {
      '/wages': `70000.00`,
      '/interestIncome': `0.00`,
      '/qualifiedDividends': `3000.00`,
      '/ordinaryDividends': `4000.00`,
      '/totalCapitalGainDistributions': `1000.00`,
      '/capitalGainsOrLosses': `1000.00`,
      '/otherIncome': `12000.00`,
      '/totalIncome': `87000.00`,
      '/adjustmentsToIncome': `0.00`,
      '/agi': `87000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `70900.00`,
      '/qdcgLine1': `70900.00`,
      '/qdcgLine2': `3000.00`,
      '/qdcgLine3': `1000.00`,
      '/qdcgLine4': `4000.00`,
      '/qdcgLine5': `66900.00`,
      '/qdcgLine6': `49450.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine11': `0.00`,
      '/qdcgLine13': `545500.00`,
      '/qdcgLine17': `4000.00`,
      '/qdcgLine18': `600.00`,
      '/qdcgLine21': `0.00`,
      '/qdcgRoundedLine5': `66925.00`,
      '/qdcgLine22': `9436.00`,
      '/qdcgLine23': `10036.00`,
      '/roundedTaxableIncome': `70925.00`,
      '/qdcgLine24': `10316.00`,
      '/qdcgLine25': `10036.00`,
      '/tentativeTaxFromTaxableIncome': `10036.00`,
    });
    // Tax Table row midpoint, then Round (half a dollar up). [RP p. 11 §4.01 Table 3] on 66,925:
    // 5,800 + 22% × 16,525 = 9,435.50. On 70,925: 5,800 + 22% × 20,525 = 10,315.50.
    const line5Midpoint = Number(get(g, `/qdcgRoundedLine5`).get);
    const line5Cents = 5800 * 100 + (line5Midpoint - 50400) * 22;
    expect(line5Cents).toBe(943550);
    expect(line5Cents % 100).toBe(50);
    const line1Midpoint = Number(get(g, `/roundedTaxableIncome`).get);
    const line1Cents = 5800 * 100 + (line1Midpoint - 50400) * 22;
    expect(line1Cents).toBe(1031550);
    expect(line1Cents % 100).toBe(50);
  });

  it(`Schedule B Part II is required for one payer, and line 7a is No`, () => {
    const dividendIds = (profileJFlDividendsRental[`/dividendReports`] as { item: { items: string[] } }).item.items;
    const interestIds = (profileJFlDividendsRental[`/interestReports`] as { item: { items: string[] } }).item.items;
    expect(dividendIds).toEqual([profileJDividendId]);
    expect(interestIds).toEqual([]);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/hasForeignAccounts`).get).toBe(false);
    expect(get(g, `/doesNotHaveForeignAccounts`).get).toBe(true);
    expect(get(g, `/scheduleBLine7aQuestion2Yes`).get).toBe(false);
    expect(get(g, `/scheduleBLine7aQuestion2No`).get).toBe(false);
    expect(get(g, `/isForeignTrustsGrantor`).get).toBe(false);
    expect(get(g, `/hasForeignTrustsTransactions`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).get).toBe(false);
    expect(get(g, `/dividendReports/#${profileJDividendId}/payer`).get.toString()).toBe(`Example Mutual Fund`);
    expectDollars(g, {
      [`/dividendReports/#${profileJDividendId}/roundedOrdinaryDividends`]: `4000.00`,
      [`/dividendReports/#${profileJDividendId}/capitalGainDistributions`]: `1000.00`,
    });
    expect(get(g, pdfIncludeWhen(`IRS1040SB`) as string).get).toBe(true);
  });

  it(`Form 6251 AMT is $0 and the form is not attached; no NIIT and no Form 2210`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    expect(fs.readdirSync(pdfRoot).some((name) => name.includes(`2210`))).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get);
    const exemption = Number(get(g, `/form6251ExemptionAmount`).get);
    expect(amti).toBe(87000);
    expect(exemption).toBe(90100);
    expect(amti).toBeLessThan(exemption);
    expectDollars(g, {
      '/form6251Line4': `87000.00`,
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `0.00`,
      '/amt': `0.00`,
      '/form8960Line13': `87000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line17': `0.00`,
      '/form8959Line7': `0.00`,
      '/form2210Line4': `10036.00`,
      '/form2210Line6': `11000.00`,
      '/form2210Line7': `-964.00`,
      '/totalTax': `10036.00`,
      '/formW2Withholding': `11000.00`,
      '/totalPayments': `11000.00`,
      '/overpayment': `964.00`,
    });
  });

  it(`Florida files no state return, and nothing stops the return`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
    for (const form of [`PA40`, `PA40SP`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(false);
    }
    expectNotStopped(g);
  });
});

// The only submission-blocking facts this return sets true. Form 8995 prints. Submission still stops because
// there is no MeF mapping (/flowKnockoutForm8995WithoutTy2026Template).
const PROFILE_L_STOPPED = [`/flowKnockoutForm8995WithoutTy2026Template`, `/flowIsKnockedOut`];

describe(`golden end-to-end scenario (synthetic data): profile L, Florida single, W-2, Schedule C, Form 1099-INT boxes 8 and 9, Form 6251 line 2g`, () => {
  // Single, Florida full-year resident [FL]; filer born 1987-11-08 (under 65, born after January 1, 1962), SSN
  //   900-39-1014 (900 area, group 39, outside the ITIN ranges [EITC]). Address 123 Example St, Gainesville, FL
  //   32601. Standard deduction. No qualified dividends and no capital gain, so the QDCG worksheet and Form 6251
  //   Part III do not apply.
  // W-2: box 1 $150,000, box 2 $37,000, box 3 $150,000, box 4 $9,300, box 5 $150,000, box 6 $2,175. No box 16 or 17.
  //   Box 4 is 6.2% × 150,000 = 9,300 exactly. 26 U.S.C. 3101(a)
  //   (https://www.law.cornell.edu/uscode/text/26/3101). Box 6 is 1.45% × 150,000 = 2,175 exactly [3101 (b)(1)].
  //   This employer paid under $200,000, so box 6 has no 0.9% [3102 (f)(1)].
  // Schedule C (line-item expenses): Example Advisory, line 1 $40,000, line 4 $0, line 7 $40,000, line 8
  //   advertising $4,000, line 18 office expense $2,500, line 22 supplies $3,500, line 28 $10,000, line 31 net
  //   profit $30,000. 26 U.S.C. 61, 162 (https://www.law.cornell.edu/uscode/text/26/162). 2026 Schedule C, line 31:
  //   "If a profit, enter on both Schedule 1 (Form 1040), line 3, and on Schedule SE, line 2."
  // Form 1099-INT, one payer (Example City Bond): box 1 $0, box 8 $40,000, box 9 $40,000. Boxes 10-13 blank.
  //   Box 9 equals box 8, so it is included in box 8. Instructions for Form 6251 (2025),
  //   https://www.irs.gov/pub/irs-pdf/i6251.pdf p. 3, Line 2g: "Enter on line 2g interest income from 'specified
  //   private activity bonds' reduced (but not below zero) by any deduction that would have been allowable if the
  //   interest were includible in gross income for the regular tax. Each payer of this type of interest should send
  //   you a Form 1099-INT showing the amount of this interest in box 9." No such deduction is collected. 26 U.S.C.
  //   57(a)(5)(A) (https://www.law.cornell.edu/uscode/text/26/57): the preference is "interest on specified private
  //   activity bonds reduced by any deduction (not allowable in computing the regular tax) which would have been
  //   allowable if such interest were includible in gross income."
  //   Form 1040 line 2a is box 8. 26 U.S.C. 103(a) (https://www.law.cornell.edu/uscode/text/26/103): "gross income
  //   does not include interest on any State or local bond." [GI] p. 25, Line 2a: "your tax-exempt stated interest
  //   should be shown in box 8 of Form 1099-INT ... Enter the total on line 2a." Line 2a is not in total income.
  //   Taxable interest is $0, which is not over $1,500, so Schedule B is not required.
  // Schedule SE, whole dollars, rounded half up at each line. Cents before that rounding, in parentheses.
  //   Line 3 = 30,000. Line 4a = round(30,000 × 92.35%) = 27,705 (27,705.00). 26 U.S.C. 1402(a)(12).
  //   Line 8a = box 3 = 150,000. Wage base $184,500 (2026 draft Instructions for Schedule SE, PDF p. 2, line 7
  //   "$184,500"; 90 FR 49047, p. 49050). Line 9 = 184,500 − 150,000 = 34,500, which is more than line 6, so line 10
  //   uses all of line 6. 26 U.S.C. 1402(b)(1).
  //   Line 10 = round(27,705 × 12.4%) = round(3,435.42) = 3,435 (26 U.S.C. 1401(a)).
  //   Line 11 = round(27,705 × 2.9%) = round(803.445) = 803 (26 U.S.C. 1401(b)(1)).
  //   Line 12 = 3,435 + 803 = 4,238. Schedule 2 line 4.
  //   Line 13 = round(4,238 × 50%) = 2,119 (2,119.00). 26 U.S.C. 164(f). Schedule 1 line 15.
  // Form 1040: line 1a 150,000; line 2a 40,000; line 2b 0; Schedule 1 line 3 30,000; line 8 30,000; line 9 total
  //   income 180,000. Line 10 adjustments 2,119. Line 11 AGI 177,881.
  //   Line 12e standard deduction 16,100. [RP] p. 18 §4.14(1): "Unmarried Individuals (other than Surviving Spouses
  //   and Heads of Households) ... $16,100". No additional amount for age and no Schedule 1-A enhanced senior
  //   deduction. Line 13a is $0.
  // Form 8995 (the PDF prints; submission still stops because there is no MeF mapping):
  //   Line 1(i)(c) and line 2 = 30,000 − 2,119 = 27,881. Treas. Reg. 1.199A-3(b)(1)(vi).
  //   Line 5 = round(20% × 27,881) = round(5,576.20) = 5,576. 26 U.S.C. 199A(b)(2)(A).
  //   Lines 6 through 9 are $0. Line 10 = 5,576.
  //   Line 11 = 177,881 − 16,100 = 161,781. Line 12 net capital gain $0. Line 13 = 161,781.
  //   Line 14 = round(20% × 161,781) = round(32,356.20) = 32,356. 26 U.S.C. 199A(a)(2).
  //   Line 15 = the smaller of line 10 and line 14 = 5,576. The qualified business income component binds.
  //   AGI 177,881 is under the threshold for all other returns, $201,750. [RP] §3.26, PDF pp. 21-22: "For taxable
  //   years beginning in 2026, the threshold amounts under § 199A(e)(2) ... are: ... All Other Returns $201,750
  //   $276,750". Below that threshold, Form 8995 applies and the W-2 wage and UBIA limitation does not.
  //   Line 16 minimum $400 (26 U.S.C. 199A(i); active QBI is at least $1,000) is less than 5,576, so line 17 =
  //   5,576. That is Form 1040 line 13b.
  //   Line 15 taxable income = 161,781 − 5,576 = 156,205.
  // Line 16, $100,000 or more, so the Tax Computation Worksheet on the taxable income itself, not a Tax Table
  //   midpoint. [GI] p. 36: "If your taxable income is less than $100,000, you must use the Tax Table". [RP] p. 11
  //   §4.01 Table 3 (unmarried): "Over $105,700 but not over $201,775 $17,966 plus 24% of the excess over
  //   $105,700". Excess = 156,205 − 105,700 = 50,505. 24% × 50,505 = 12,121.20. Tax = 17,966 + 12,121.20 =
  //   30,087.20, which rounds to 30,087 (half a dollar up; 20 cents does not). [GI] p. 23.
  // Form 6251 [6251] [55] [55d]. Line 1a = line 14 = 16,100 + 5,576 = 21,676 (no Schedule 1-A line 43). Line 1b =
  //   AGI − line 1a = 177,881 − 21,676 = 156,205, the taxable income. Line 2a = the standard deduction 16,100
  //   (26 U.S.C. 56(b)(1)(E), https://www.law.cornell.edu/uscode/text/26/56; the section 199A deduction is not added
  //   back). Line 2g = box 9 = 40,000. Lines 2b-2f and 2h-3 are $0; /hasAmtPreferenceItems is no.
  //   Line 4 AMTI = 156,205 + 16,100 + 40,000 = 212,305. That is under the unmarried phaseout threshold $500,000
  //   [RP p. 17 §4.10], so line 5 is the full exemption $90,100 [RP p. 16 §4.10]. Line 6 = 212,305 − 90,100 =
  //   122,205, which is not over $244,500 [RP p. 16 §4.10], so Part III is not used and line 7 = round(26% ×
  //   122,205) = round(31,773.30) = 31,773. Line 8 is $0, so line 9 (tentative minimum tax) = 31,773. Line 10 is
  //   the regular tax 30,087. Line 11 AMT = 31,773 − 30,087 = 1,686. 26 U.S.C. 55(a). Schedule 2 line 2.
  //   "Who Must File" item 1 is met (line 7 greater than line 10), so Form 6251 is attached. i6251 (2025) p. 1.
  //   A box 9 of $33,000 (still not more than box 8) is the boundary row: line 2g 33,000, line 4 AMTI 205,305,
  //   line 6 115,205, line 7 round(26% × 115,205) = round(29,953.30) = 29,953, which is less than line 10, so
  //   line 11 is $0 and Form 6251 is not required.
  // Form 8959: Medicare wages 150,000 plus Schedule SE line 6 27,705 = 177,705, under the $200,000 single threshold
  //   [3101 (b)(2)(C)]. Box 6 equals 1.45% of box 5, so line 24 is $0. Form 8959 is not required.
  // Form 8960 [1411 (b)(3)]: AGI 177,881 is under $200,000, so line 17 is $0. Tax-exempt interest is not net
  //   investment income (26 U.S.C. 1411(c)(1)(A)(i) reaches interest included in gross income; 26 U.S.C. 103(a)
  //   excludes this interest). The Schedule C stop does not apply under the threshold.
  // Schedule 2: line 2 1,686; line 4 4,238. Total tax = 30,087 + 1,686 + 4,238 = 36,011. Withholding 37,000.
  //   Overpayment 989. Form 2210 line 4 is 36,011 and line 6 is 37,000, so line 7 is −989, which is less than
  //   $1,000. Form 2210 (2026) draft p. 1: "If less than $1,000, stop; you don't owe a penalty. Don't file Form
  //   2210." 26 U.S.C. 6654(e)(1). No Florida return [FL].
  const g = graph(profileLFlSinglePabInterest);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_L_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`Schedule C, Schedule SE, and Schedule 1, with the wage base still above net earnings`, () => {
    const biz = `/scheduleCBusinesses/#${profileLBusinessId}`;
    const w2 = `/formW2s/#${profileLW2.id}`;
    expect(get(g, `${biz}/businessName`).get).toBe(`Example Advisory`);
    expect(get(g, `${biz}/usesLegacyExpenseBucket`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    expectDollars(g, {
      [`${biz}/line1GrossReceipts`]: `40000.00`,
      [`${biz}/line4CostOfGoodsSold`]: `0.00`,
      [`${biz}/line7GrossIncome`]: `40000.00`,
      [`${biz}/line8Advertising`]: `4000.00`,
      [`${biz}/line18OfficeExpense`]: `2500.00`,
      [`${biz}/line22Supplies`]: `3500.00`,
      [`${biz}/line28`]: `10000.00`,
      [`${biz}/netProfitOrLoss`]: `30000.00`,
      '/scheduleCNetProfitOrLoss': `30000.00`,
      '/schedule1Line3': `30000.00`,
      '/primaryFilerOasdiWagesTotal': `150000.00`,
      '/primaryFilerSeRemainingSocialSecurityWageBase': `34500.00`,
      '/primaryFilerSeNetEarnings': `27705.00`,
      '/primaryFilerSeSocialSecurityTax': `3435.00`,
      '/primaryFilerSeMedicareTax': `803.00`,
      '/selfEmploymentTax': `4238.00`,
      '/deductibleSelfEmploymentTax': `2119.00`,
      '/schedule1Line15': `2119.00`,
      '/schedule2Line4': `4238.00`,
      [`${w2}/wages`]: `150000.00`,
      [`${w2}/federalWithholding`]: `37000.00`,
      [`${w2}/oasdiWages`]: `150000.00`,
      [`${w2}/oasdiWithholding`]: `9300.00`,
      [`${w2}/medicareWages`]: `150000.00`,
      [`${w2}/medicareWithholding`]: `2175.00`,
    });
    expect(Number(get(g, `/primaryFilerSeNetEarnings`).get.toString())).toBeLessThan(
      Number(get(g, `/primaryFilerSeRemainingSocialSecurityWageBase`).get.toString())
    );
  });

  it(`Form 1040 line 2a is box 8 and is excluded from total income; Form 8995 line 10 binds`, () => {
    const interestPath = `/interestReports/#${profileLInterestId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example City Bond`);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(false);
    expect(get(g, `/form8995Required`).get).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).complete).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/form8995Line1iName`).get).toBe(`Example Advisory`);
    expectDollars(g, {
      [`${interestPath}/taxExemptInterest`]: `40000.00`,
      [`${interestPath}/specifiedPrivateActivityBondInterest`]: `40000.00`,
      '/taxExemptInterest': `40000.00`,
      '/interestIncome': `0.00`,
      '/wages': `150000.00`,
      '/totalIncome': `180000.00`,
      '/adjustmentsToIncome': `2119.00`,
      '/agi': `177881.00`,
      '/standardDeduction': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/form8995Line2': `27881.00`,
      '/form8995Line5': `5576.00`,
      '/form8995Line10': `5576.00`,
      '/form8995Line11': `161781.00`,
      '/form8995Line12': `0.00`,
      '/form8995Line14': `32356.00`,
      '/form8995Line15': `5576.00`,
      '/form8995Line16': `400.00`,
      '/form8995Line17': `5576.00`,
      '/qualifiedBusinessIncomeDeduction': `5576.00`,
      '/taxableIncome': `156205.00`,
    });
    expect(Number(get(g, `/form8995Line10`).get.toString())).toBeLessThan(
      Number(get(g, `/form8995Line14`).get.toString())
    );
    // [RP p. 11 §4.01 Table 3] on 156,205: 17,966 + 24% × 50,505 = 30,087.20, which rounds to 30,087.
    const taxCents = 17966 * 100 + (156205 - 105700) * 24;
    expect(taxCents).toBe(3008720);
    expect(taxCents % 100).toBe(20);
    expect(get(g, `/tentativeTaxFromTaxableIncome`).get.toString()).toBe(`30087.00`);
  });

  it(`Form 6251 line 2g is box 9 and line 11 alternative minimum tax is $1,686`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    // 26% × 122,205 = 31,773.30, which rounds to 31,773. [6251] line 7; [55]; [RP p. 16 §4.10] breakpoint $244,500.
    const tmtCents = line6 * 26;
    expect(line6).toBe(122205);
    expect(tmtCents).toBe(3177330);
    expect(tmtCents % 100).toBe(30);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251Line1a': `21676.00`,
      '/form6251Line1b': `156205.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `40000.00`,
      '/form6251Line4': `212305.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `122205.00`,
      '/form6251Line7': `31773.00`,
      '/form6251Line9': `31773.00`,
      '/form6251Line10': `30087.00`,
      '/amt': `1686.00`,
      '/schedule2Line2': `1686.00`,
    });
    expect(get(g, `/form6251Line2g`).get.toString()).toBe(
      get(g, `/interestReports/#${profileLInterestId}/specifiedPrivateActivityBondInterest`).get.toString()
    );
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    expect(amti).toBe(
      Number(get(g, `/form6251Line1b`).get.toString()) +
        Number(get(g, `/form6251Line2a`).get.toString()) +
        Number(get(g, `/form6251Line2g`).get.toString())
    );
    expect(amti).toBeLessThan(500000);
    expect(Number(get(g, `/amt`).get.toString())).toBe(31773 - 30087);
  });

  it(`the same return with box 9 at $0 has no alternative minimum tax`, () => {
    const withoutBox9 = graph({
      ...profileLFlSinglePabInterest,
      [`/interestReports/#${profileLInterestId}/writableSpecifiedPrivateActivityBondInterest`]:
        createDollarWrapper(`0`),
    });
    // Line 4 = 156,205 + 16,100 = 172,305. Line 6 = 172,305 − 90,100 = 82,205. round(26% × 82,205) =
    // round(21,373.30) = 21,373, which is less than the regular tax 30,087, so line 11 is $0.
    const line6Cents = 82205 * 26;
    expect(line6Cents).toBe(2137330);
    expect(line6Cents % 100).toBe(30);
    expectDollars(withoutBox9, {
      '/taxExemptInterest': `40000.00`,
      '/taxableIncome': `156205.00`,
      '/tentativeTaxFromTaxableIncome': `30087.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `172305.00`,
      '/form6251Line6': `82205.00`,
      '/form6251Line7': `21373.00`,
      '/form6251Line10': `30087.00`,
      '/amt': `0.00`,
    });
    expect(get(withoutBox9, `/form6251Required`).get).toBe(false);
  });

  it(`box 9 of $33,000 is under the regular tax, so alternative minimum tax is $0`, () => {
    const boundary = graph({
      ...profileLFlSinglePabInterest,
      [`/interestReports/#${profileLInterestId}/writableSpecifiedPrivateActivityBondInterest`]:
        createDollarWrapper(`33000`),
    });
    // Box 9 is still not more than box 8 ($40,000). Line 2g = 33,000. Line 4 = 156,205 + 16,100 + 33,000 =
    // 205,305. Line 6 = 205,305 − 90,100 = 115,205. round(26% × 115,205) = round(29,953.30) = 29,953, which is
    // less than the regular tax 30,087, so line 11 is $0 and Form 6251 is not required. i6251 (2025) p. 1,
    // "Who Must File" item 1.
    const line6Cents = 115205 * 26;
    expect(line6Cents).toBe(2995330);
    expect(line6Cents % 100).toBe(30);
    expect(get(boundary, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(false);
    expectDollars(boundary, {
      '/taxExemptInterest': `40000.00`,
      '/taxableIncome': `156205.00`,
      '/tentativeTaxFromTaxableIncome': `30087.00`,
      '/form6251Line2g': `33000.00`,
      '/form6251Line4': `205305.00`,
      '/form6251Line6': `115205.00`,
      '/form6251Line7': `29953.00`,
      '/form6251Line10': `30087.00`,
      '/amt': `0.00`,
    });
    expect(get(boundary, `/form6251Required`).get).toBe(false);
    expect(Number(get(boundary, `/form6251Line7`).get.toString())).toBeLessThan(
      Number(get(boundary, `/form6251Line10`).get.toString())
    );
  });

  it(`box 9 larger than box 8 stops the return`, () => {
    const over = graph({
      ...profileLFlSinglePabInterest,
      [`/interestReports/#${profileLInterestId}/writableSpecifiedPrivateActivityBondInterest`]:
        createDollarWrapper(`40001`),
    });
    expect(get(over, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(true);
    expect(get(over, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(submissionBlockingFacts).toContain(`/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`);
    expect(get(over, `/flowIsKnockedOut`).get).toBe(true);
  });

  it(`total tax, withholding, no Form 8959 or 8960, and the Form 2210 stop stays false`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expectDollars(g, {
      '/form8959Line7': `0.00`,
      '/form8960Line17': `0.00`,
      '/totalTax': `36011.00`,
      '/formW2Withholding': `37000.00`,
      '/totalPayments': `37000.00`,
      '/overpayment': `989.00`,
      '/balanceDue': `0.00`,
      '/form2210Line4': `36011.00`,
      '/form2210Line6': `37000.00`,
      '/form2210Line7': `-989.00`,
    });
    expectStoppedOnly(g);
  });
});

// The only submission-blocking facts this return sets true. Form 8995 prints (#17). Submission still stops because
// there is no MeF mapping (/flowKnockoutForm8995WithoutTy2026Template). PA-40 and PA-40 C print: the business is
// full-year and line-item, so /flowKnockoutPaScheduleC is complete false.
const PROFILE_M_STOPPED = [`/flowKnockoutForm8995WithoutTy2026Template`, `/flowIsKnockedOut`];

const GOLDEN_PROFILE_M = path.join(
  `..`,
  `..`,
  `backend`,
  `src`,
  `test`,
  `resources`,
  `submission-blocking`,
  `golden-profileM-complete.json`
);

describe(`golden end-to-end scenario (synthetic data): profile M, Golden M, full-year PA, PA-40 and PA-40 C`, () => {
  it(`golden-profileM-complete.json is the persisted profileMPaScheduleC return`, () => {
    const exported = JSON.parse(fs.readFileSync(GOLDEN_PROFILE_M, `utf8`)).facts;
    const persisted = JSON.parse(graph(profileMPaScheduleC).toJSON());
    expect(exported).toEqual(persisted);
  });

  // Drew Example. Single, full-year Pennsylvania resident [PA] [TRC]; born 1987-02-11 (under 65, after January 1, 1962), SSN
  //   900-40-1014 (900 area, group 40, outside the ITIN ranges). Address 123 Example St, Harrisburg, PA 17101.
  //   School code 22275 (Harrisburg City, PA-40 IN (2025) pp. 46-47). One W-2, no interest, no dividends, no sales.
  //   Standard deduction. No federal estimated payments.
  // W-2: box 1 wages $60,000 (Form 1040 line 1a). The cite names no federal withholding, so box 2 is $0.
  //   Box 3 and box 5 are the same $60,000 wage. Box 4 is 6.2% × 60,000 = 3,720 (26 U.S.C. 3101(a)). Box 6 is
  //   1.45% × 60,000 = 870 (26 U.S.C. 3101(b)); no 0.9% because this employer paid under $200,000 (26 U.S.C.
  //   3102(f)(1)). Box 16 is the same $60,000 wage (PA-40 line 1a is box 16, [PA] p. 10). Box 17 PA withholding
  //   $1,842 (PA-40 line 13, [PA] p. 21).
  // Schedule C (line-item expenses; the single expense total is not stored): Example Consulting, line 1 gross
  //   receipts $30,000, no returns, no inventory (line 4 $0), no other income, line 7 $30,000, line 8 advertising
  //   $2,000, line 22 supplies $3,000, line 28 $5,000, line 31 net profit $25,000. 26 U.S.C. 61, 162
  //   (https://www.law.cornell.edu/uscode/text/26/162). 2026 Schedule C, line 31: "If a profit, enter on both
  //   Schedule 1 (Form 1040), line 3, and on Schedule SE, line 2."
  // Schedule SE, whole dollars, rounded half up at each line. Cents before that rounding, in parentheses.
  //   Line 4a = round(25,000 x 92.35%) = round(23,087.50) = 23,088. 26 U.S.C. 1402(a)(12).
  //   Line 8a = box 3 + box 7 = 60,000 (no tips). Wage base $184,500 (2026 draft Instructions for Schedule SE,
  //   PDF p. 2, line 7 "$184,500"; 90 FR 49047, p. 49050). Line 9 = 184,500 - 60,000 = 124,500, which is more than
  //   line 6, so line 10 uses all of line 6. 26 U.S.C. 1402(b)(1).
  //   Line 10 = round(23,088 x 12.4%) = round(2,862.912) = 2,863 (26 U.S.C. 1401(a)).
  //   Line 11 = round(23,088 x 2.9%) = round(669.552) = 670 (26 U.S.C. 1401(b)(1)).
  //   Line 12 = 2,863 + 670 = 3,533 (cents: 3,532.464). Schedule 2 line 4.
  //   Line 13 = round(3,533 x 50%) = round(1,766.50) = 1,767 (cents: 1,766.232). 26 U.S.C. 164(f). Schedule 1 line 15.
  //   The questions for lines 1a, 1b, 4b, Part II, 5a, 5b, checkbox A, and 8c are answered no, so
  //   /flowKnockoutScheduleSEOutOfScope is complete false.
  // Form 1040: line 1a 60,000. Schedule 1 line 3 25,000; line 8 25,000; line 9 85,000; line 10 1,767; line 11 AGI
  //   83,233 (60,000 + 25,000 - 1,767). Line 12e standard deduction 16,100. Rev. Proc. 2025-32 §4.14(1),
  //   PDF p. 18: "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100"
  //   (SHA-256 e9ada115fb43a4af5ea326ca91edd40ab0bf29b9be01d2c13d7b8fa96214635b). Born after January 1, 1962, so
  //   no additional amount for age and no Schedule 1-A enhanced senior deduction. Line 13a is $0. Taxable income
  //   before the section 199A deduction = 83,233 - 16,100 = 67,133.
  // Form 8995 (the PDF prints; submission still stops because there is no MeF mapping):
  //   Line 1(i)(c) and line 2 = 25,000 - 1,767 = 23,233. Treas. Reg. 1.199A-3(b)(1)(vi).
  //   Line 5 = round(20% x 23,233) = round(4,646.60) = 4,647. 26 U.S.C. 199A(b)(2)(A).
  //   Lines 6 through 9 are $0. Line 10 = 4,647. Line 11 = 67,133. Line 12 net capital gain $0. Line 13 = 67,133.
  //   Line 14 = round(20% x 67,133) = round(13,426.60) = 13,427. 26 U.S.C. 199A(a)(2).
  //   Line 15 = the smaller of line 10 and line 14 = 4,647. The income limitation does not bind.
  //   Line 16 minimum deduction $400 (26 U.S.C. 199A(i)) is less than 4,647, so line 17 = 4,647 (Form 1040 line 13b).
  //   Line 15 taxable income = 67,133 - 4,647 = 62,486.
  // Line 16, under $100,000, so the Tax Table [GI p. 36]. The 62,450-62,500 row uses the midpoint $62,475.
  //   [RP] p. 11 §4.01 Table 3 (unmarried): "Over $50,400 but not over $105,700 $5,800 plus 22% of the excess over
  //   $50,400": 5,800 + 22% x (62,475 - 50,400) = 5,800 + 2,656.50 = 8,456.50, half a dollar up, 8,457.
  // Schedule 2 line 21 = line 4 self-employment tax 3,533. No AMT (AMTI is under the $90,100 exemption [RP p. 16
  //   §4.10]), no NIIT (AGI under $200,000 [1411]), no additional Medicare tax (wages and net earnings are each
  //   under $200,000).
  // Form 1040 line 24 total tax = 8,457 + 3,533 = 11,990. Line 25 withholding $0. Line 26 estimated tax payments $0.
  //   Line 33 $0. Line 37 amount owed 11,990. Form 2210 line 6 is withholding only ($0), so line 7 is 11,990. Lines 4
  //   and 7 are both at least $1,000, so a penalty is possible. Every Part II box is no, so /flowKnockoutForm2210 is
  //   complete false and the IRS bills any penalty.
  // PA-40 [PA] [TRC]. Line 1a = box 16 $60,000 [PA p. 10]. Line 1b $0. Line 1c 60,000. Line 4 = PA-40 C line 39.
  //   There is no meals amount, so the meals add-back is $0 and line 39 equals federal line 31, $25,000.
  //   72 P.S. §7303(a)(2). PA-40 IN (2025) p. 17, LINE 4: "You must use PA Schedule C". PA-40 C (EX) 03-26 line 1a
  //   $30,000, line 6 advertising $2,000, line 28 supplies $3,000, line 38 $5,000, line 39 $25,000. Lines 2, 3, 5, 6,
  //   7, and 8 are $0. Line 9 adds only the positive amounts [PA p. 20]: 60,000 + 25,000 = 85,000. Line 10 $0.
  //   Line 11 85,000 [PA p. 21]. Line 12 = 85,000 x 3.07% = 2,609.50 exactly [PA p. 21, LINE 12; 72 P.S. §7302(a)].
  //   [PA] p. 4 rounds half-up to a whole dollar on the printed form; the fact stays 2,609.50 and the form prints
  //   2,610.00. Line 13 = box 17 $1,842. Line 15 $0 (/paHasEstimatedInstallmentPayments is no; PA-40 IN (2025) p. 21,
  //   LINE 15, Pennsylvania payments only). Schedule SP: eligibility income is line 9, $85,000. Table 1 (unmarried,
  //   no dependent child) 100% column is $6,500 and the 10% column is $6,500 + $2,250 = $8,750 [PA p. 39]. $85,000
  //   is above that column, so the decimal is 0 and line 21 is $0. 72 P.S. §7304. Schedule SP is not in the package.
  //   Line 24 = line 13, 1,842. Line 26 = 2,609.50 - 1,842 = 767.50 (prints 768.00). Line 29 $0.
  const g = graph(profileMPaScheduleC);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_M_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`Schedule C is receipts $30,000 minus advertising $2,000 and supplies $3,000`, () => {
    const biz = `/scheduleCBusinesses/#${profileMBusinessId}`;
    expect(get(g, `${biz}/businessName`).get).toBe(`Example Consulting`);
    expect(get(g, `${biz}/usesLegacyExpenseBucket`).get).toBe(false);
    expect(get(g, `/scheduleCHasLegacyExpenseBucket`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    const w2 = `/formW2s/#${profileMW2.id}`;
    expectDollars(g, {
      '/wages': `60000.00`,
      [`${w2}/oasdiWages`]: `60000.00`,
      [`${w2}/oasdiWithholding`]: `3720.00`,
      [`${w2}/medicareWages`]: `60000.00`,
      [`${w2}/medicareWithholding`]: `870.00`,
      '/scheduleSELine8a': `60000.00`,
      '/primaryFilerOasdiWagesTotal': `60000.00`,
      '/primaryFilerSeRemainingSocialSecurityWageBase': `124500.00`,
      [`${biz}/line1GrossReceipts`]: `30000.00`,
      [`${biz}/line7GrossIncome`]: `30000.00`,
      [`${biz}/line8Advertising`]: `2000.00`,
      [`${biz}/line22Supplies`]: `3000.00`,
      [`${biz}/line28`]: `5000.00`,
      [`${biz}/netProfitOrLoss`]: `25000.00`,
      [`${biz}/paMealsAddBack`]: `0.00`,
      [`${biz}/paTotalExpenses`]: `5000.00`,
      [`${biz}/paNetProfitOrLoss`]: `25000.00`,
      '/scheduleCNetProfitOrLoss': `25000.00`,
      '/schedule1Line3': `25000.00`,
      '/primaryFilerSeNetEarnings': `23088.00`,
      '/primaryFilerSeSocialSecurityTax': `2863.00`,
      '/primaryFilerSeMedicareTax': `670.00`,
      '/selfEmploymentTax': `3533.00`,
      '/deductibleSelfEmploymentTax': `1767.00`,
      '/schedule1Line15': `1767.00`,
      '/schedule2Line4': `3533.00`,
    });
    expect(Number(get(g, `/primaryFilerSeNetEarnings`).get.toString())).toBeLessThan(
      Number(get(g, `/primaryFilerSeRemainingSocialSecurityWageBase`).get.toString())
    );
  });

  it(`Form 8995 and Form 1040 follow the W-2 and the cited Schedule C`, () => {
    expect(get(g, `/form8995Required`).get).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expectDollars(g, {
      '/agi': `83233.00`,
      '/standardDeduction': `16100.00`,
      '/form8995Line2': `23233.00`,
      '/form8995Line5': `4647.00`,
      '/form8995Line10': `4647.00`,
      '/form8995Line11': `67133.00`,
      '/form8995Line14': `13427.00`,
      '/form8995Line15': `4647.00`,
      '/form8995Line17': `4647.00`,
      '/qualifiedBusinessIncomeDeduction': `4647.00`,
      '/taxableIncome': `62486.00`,
      '/tentativeTaxFromTaxableIncome': `8457.00`,
      '/totalTax': `11990.00`,
      '/formW2Withholding': `0.00`,
      '/estimatedAndFromLastYear': `0.00`,
      '/totalPayments': `0.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `11990.00`,
    });
    expect(Number(get(g, `/form8995Line10`).get.toString())).toBeLessThan(
      Number(get(g, `/form8995Line14`).get.toString())
    );
  });

  it(`PA-40 line 4 is PA-40 C line 39, and the public-path stops for that schedule stay false`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/flowKnockoutPaScheduleC`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleC`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/paSpLine15`).get.toString()).toBe(`0/1`);
    expect(get(g, pdfIncludeWhen(`PA40`) as string).get).toBe(true);
    expectDollars(g, {
      '/paLine1a': `60000.00`,
      '/paLine1c': `60000.00`,
      '/paLine4': `25000.00`,
      '/paLine9': `85000.00`,
      '/paLine11': `85000.00`,
      '/paLine12': `2609.50`,
      '/paLine13': `1842.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `1842.00`,
      '/paLine26': `767.50`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `2609.50`,
      '/stateAmountOwed': `767.50`,
      '/stateRefund': `0.00`,
    });
    expectStoppedOnly(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile M negative row (single expense total stops the return)`, () => {
  it(`a single expense total sets /flowKnockoutPaScheduleC, so PA-40 C is not on the public path`, () => {
    const id = profileMBusinessId;
    const facts: Record<string, unknown> = { ...profileMPaScheduleC };
    const keep = new Set([
      `/scheduleCBusinesses/#${id}/filer`,
      `/scheduleCBusinesses/#${id}/businessName`,
      `/scheduleCBusinesses/#${id}/materiallyParticipates`,
      `/scheduleCBusinesses/#${id}/writableGrossReceipts`,
    ]);
    for (const key of Object.keys(facts)) {
      if (key.startsWith(`/scheduleCBusinesses/#${id}/`) && !keep.has(key)) delete facts[key];
    }
    facts[`/scheduleCBusinesses/#${id}/writableTotalExpenses`] = createDollarWrapper(`5000`);
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(`/flowKnockoutPaScheduleC`);
    expect(get(n, `/scheduleCBusinesses/#${id}/usesLegacyExpenseBucket` as string).get).toBe(true);
    expect(get(n, `/flowKnockoutPaScheduleC`).complete).toBe(true);
    expect(get(n, `/flowKnockoutPaScheduleC`).get).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile N, Golden N, full-year PA, Form 6251 phaseout, Form 8959`, () => {
  // Finley Example. Single, full-year Pennsylvania resident [PA] [TRC]; born 1985-09-14 (under 65, after January 1,
  //   1962), SSN 900-36-1015 (900 area, group 36, outside the ITIN ranges). Address 123 Example St, Harrisburg, PA
  //   17101. School code 22275 (Harrisburg City, PA-40 IN (2025) pp. 46-47). One W-2. No interest, no dividends, no
  //   sales. Standard deduction. No federal estimated payments.
  // W-2: box 1 and box 5 $600,000. The cite names no federal withholding, so box 2 is $0. Box 3 is capped at
  //   $184,500. Box 4 is 6.2% × 184,500 = 11,439 (26 U.S.C. 3101(a)). Box 6 is 1.45% × 600,000 + 0.9% × 400,000 =
  //   8,700 + 3,600 = 12,300 [3101] [3102]. Box 16 is $600,000 (PA-40 line 1a, [PA] p. 10). Box 17 is 3.07% ×
  //   600,000 = 18,420 (PA-40 line 13, [PA] p. 21; [TRC] 72 P.S. §7302).
  // Form 1040: line 1a, line 9 and line 11 (AGI) 600,000. Line 12e standard deduction 16,100. Rev. Proc. 2025-32
  //   §4.14(1), PDF p. 18: "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100"
  //   (SHA-256 e9ada115fb43a4af5ea326ca91edd40ab0bf29b9be01d2c13d7b8fa96214635b). Born after January 1, 1962, so no
  //   additional amount for age and no Schedule 1-A enhanced senior deduction. Line 15 taxable income 583,900.
  //   Over $100,000, so the Tax Computation Worksheet [GI p. 36]. [RP] p. 11 §4.01 Table 3 (unmarried), PDF pp.
  //   10–12: "Over $256,225 but not over $640,600 $58,448 plus 35% of the excess over $256,225": 58,448 + 35% ×
  //   (583,900 − 256,225) = 58,448 + 35% × 327,675 = 58,448 + 114,686.25 = 173,134.25, which rounds to 173,134.
  // Form 6251 [6251] [55] [55d]: line 1a 16,100; line 1b 583,900; line 2a 16,100 (the standard deduction; IRC
  //   §56(b)(1)(E)). Line 4 AMTI 600,000 (taxable income + standard deduction). Line 5 exemption $90,100 − 50% ×
  //   ($600,000 − $500,000) = $40,100. Rev. Proc. 2025-32 §4.10, PDF pp. 16–17: unmarried exemption $90,100, 28%
  //   breakpoint $244,500, phaseout threshold $500,000. 26 U.S.C. §55(d)(1), (d)(3) as amended by P.L. 119-21 — 50%,
  //   not 25%. Line 6 559,900. No capital gain and no qualified dividends, so Part III is not used. Tentative minimum
  //   tax is 26% × $244,500 + 28% × ($559,900 − $244,500) = 63,570 + 88,312 = 151,882 (§55(b)(1)(A); Rev. Proc.
  //   2025-32 §4.10). The same figure is 28% × 559,900 − 4,890 = 151,882 [6251 line 7]. Line 9 151,882. Line 10
  //   regular tax 173,134. Line 11 AMT 0: 151,882 does not exceed 173,134. Schedule 2 line 2 is line 11.
  //   Instructions for Form 6251 (2025), https://www.irs.gov/pub/irs-pdf/i6251.pdf p. 1, Who Must File, item 1:
  //   attach the form when line 7 is greater than line 10. It is not, so /form6251Required is false and the public
  //   print does not include Form 6251. The cite's acceptance line asked for those pages; the engine follows Who
  //   Must File and is not overridden.
  // Form 8959 [3101]: Part I ($600,000 − $200,000) × 0.9% = $3,600. 26 U.S.C. §3101(b)(2); §1401(b)(2) threshold,
  //   statutory, not indexed. Line 1 600,000; threshold 200,000; line 6 400,000; line 7 and line 12 3,600 (Schedule 2
  //   line 17b). No self-employment income, so line 18 is $0. Part V: line 19 box 6 12,300; line 21 1.45% × 600,000
  //   = 8,700; line 22 and line 24 12,300 − 8,700 = 3,600, to Form 1040 line 25c.
  // Form 8960 [1411] [8960]: no interest, dividends, or gain, so line 8 and line 12 are $0 and line 17 is $0. MAGI
  //   $600,000 is over the $200,000 single threshold, so Who Must File attaches the form anyway. Instructions for
  //   Form 8960 (2026) draft, https://www.irs.gov/pub/irs-dft/i8960--dft.pdf
  //   (SHA-256 e0af7d344185a3dc0d50975261ab7cb3e7e0777d12c00cb2a91a83c61220cf40) p. 1: "Attach Form 8960 to your
  //   return if your modified adjusted gross income (MAGI) is greater than the applicable threshold amount." Line
  //   16 is the smaller of line 12 ($0) and line 15 ($400,000), so the 3.8% tax is $0 and Schedule 2 line 21 stays
  //   the Form 8959 amount.
  // Form 1040: line 16 173,134; line 17 0; line 18 173,134; line 22 173,134 (no credits; the TIN is not an SSN
  //   [EITC]); line 23 3,600; line 24 total tax 176,734; line 25a 0; line 25c 3,600; line 33 payments 3,600; amount
  //   owed 173,134. Form 2210 lines 4 and 7 are both at least $1,000, so a penalty is possible. Every Part II box is
  //   no, so /flowKnockoutForm2210 is complete false and the IRS bills any penalty.
  // PA-40 [PA] [TRC]. Residency oval (R). Line 1a = box 16 $600,000. Lines 1c, 9 and 11 $600,000 (no other class of
  //   income; no standard deduction, [PA] p. 9). Line 12 = 600,000 × 3.07% = 18,420.00 exactly [PA p. 21, LINE 12;
  //   72 P.S. §7302]. Line 13 = box 17 $18,420. Line 24 = 18,420. Line 26 $0. Line 29 $0. Schedule SP: eligibility
  //   income is line 9, $600,000, above Table 1's 10 percent column ($8,750 for an unmarried claimant with no
  //   dependent child, [PA] p. 39), so line 21 is $0 and Schedule SP is not in the package. 72 P.S. §7304.
  const g = graph(profileNPaSingleAmt8959);

  it(`Form 1040 income, the standard deduction, and line 16 tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(583900);
    // [RP] p. 11 §4.01 Table 3. 58,448 + 35% × 327,675 = 173,134.25, half a dollar not reached, so 173,134.
    const regularCents = 58448 * 100 + (taxable - 256225) * 35;
    expect(regularCents).toBe(17313425);
    expect(get(g, `/tentativeTaxFromTaxableIncome`).get.toString()).toBe(`173134.00`);
    expectDollars(g, {
      '/wages': `600000.00`,
      '/totalIncome': `600000.00`,
      '/agi': `600000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `583900.00`,
      '/tentativeTaxFromTaxableIncome': `173134.00`,
    });
  });

  it(`Form 6251 exemption phases to $40,100 and line 11 alternative minimum tax is $0`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    // Inside the band [RP p. 17 §4.10]: threshold $500,000, complete phaseout $680,200.
    expect(amti).toBe(600000);
    expect(amti).toBeGreaterThan(500000);
    expect(amti).toBeLessThan(680200);
    // IRC §55(d)(1) exemption $90,100 [RP p. 16 §4.10], reduced by 50% of the excess over $500,000. 26 U.S.C.
    // §55(d)(1), (d)(3) as amended by P.L. 119-21 — 50%, not 25% [55d].
    const line5 = 90100 - 0.5 * (amti - 500000);
    expect(line5).toBe(40100);
    const line6 = amti - line5;
    expect(line6).toBe(559900);
    // 26% × $244,500 + 28% × ($559,900 − $244,500) = 151,882. §55(b)(1)(A); [RP] §4.10.
    const tmtCents = 244500 * 26 + (line6 - 244500) * 28;
    expect(tmtCents).toBe(15188200);
    expect(get(g, `/form6251Line7`).get.toString()).toBe(`151882.00`);
    expect(get(g, `/form6251Line10`).get.toString()).toBe(`173134.00`);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251Line1b': `583900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line4': `600000.00`,
      '/form6251ExemptionReduction': `50000.00`,
      '/form6251Line5': `40100.00`,
      '/form6251Line6': `559900.00`,
      '/form6251Line7': `151882.00`,
      '/form6251Line9': `151882.00`,
      '/form6251Line10': `173134.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
    // Who Must File item 1 is line 7 greater than line 10. 151,882 is not greater than 173,134.
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
  });

  it(`Form 8959 Additional Medicare Tax is $3,600 and matches the extra 0.9% withheld`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8959`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form8959Line6`).get.toString());
    expect(line6).toBe(400000);
    // ($600,000 − $200,000) × 0.9% = $3,600. 26 U.S.C. §3101(b)(2); §1401(b)(2) threshold, not indexed.
    expect((line6 * 9) / 1000).toBe(3600);
    const box6 = Number(get(g, `/formW2s/#${profileNW2.id}/medicareWithholding`).get.toString());
    // 1.45% × $600,000 = $8,700. Box 6 $12,300 − $8,700 = $3,600, the extra 0.9%.
    const regularMedicareCents = (600000 * 145) / 100;
    expect(box6).toBe(12300);
    expect(regularMedicareCents).toBe(870000);
    expect(box6 * 100 - regularMedicareCents).toBe(360000);
    expectDollars(g, {
      '/form8959Line1': `600000.00`,
      '/form8959Threshold': `200000.00`,
      '/form8959Line6': `400000.00`,
      '/form8959Line7': `3600.00`,
      '/form8959Line12': `3600.00`,
      '/form8959Line18': `0.00`,
      '/line17bAdditionalMedicareTax': `3600.00`,
      '/form8959Line19': `12300.00`,
      '/form8959Line21': `8700.00`,
      '/form8959Line22': `3600.00`,
      '/form8959Line24': `3600.00`,
      '/line21OfSchedule2': `3600.00`,
      [`/formW2s/#${profileNW2.id}/oasdiWages`]: `184500.00`,
      [`/formW2s/#${profileNW2.id}/oasdiWithholding`]: `11439.00`,
      [`/formW2s/#${profileNW2.id}/medicareWages`]: `600000.00`,
      [`/formW2s/#${profileNW2.id}/medicareWithholding`]: `12300.00`,
    });
    // MAGI is over $200,000, so Who Must File attaches Form 8960 even though net investment income is $0 [8960] [1411].
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expectDollars(g, {
      '/form8960Line12': `0.00`,
      '/form8960Line13': `600000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `400000.00`,
      '/form8960Line16': `0.00`,
      '/form8960Line17': `0.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `0.00`,
    });
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
  });

  it(`Form 1040 total tax, payments, and amount owed`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expectDollars(g, {
      '/totalAdditionalTaxesOwed': `0.00`,
      '/totalTax': `176734.00`,
      '/formW2Withholding': `0.00`,
      '/otherFormWithholding': `3600.00`,
      '/totalWithholding': `3600.00`,
      '/estimatedAndFromLastYear': `0.00`,
      '/totalPayments': `3600.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `173134.00`,
    });
    expect(get(g, `/form2210AskPartII`).get).toBe(true);
    expect(get(g, `/form2210ShowIrsWillBillNote`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
  });

  it(`PA-40 line 12 is $18,420 and withholding covers it`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaPartYear`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaPartYear`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`PA40`) as string).get).toBe(true);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(600000);
    // 72 P.S. §7302; [PA] p. 21, LINE 12. 600,000 × 0.0307 = 18,420.00 exactly.
    expect((line11 * 307) / 10000).toBe(18420);
    expectDollars(g, {
      '/paLine1a': `600000.00`,
      '/paLine1c': `600000.00`,
      '/paLine9': `600000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `600000.00`,
      '/paLine12': `18420.00`,
      '/paLine13': `18420.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `18420.00`,
      '/paLine26': `0.00`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `18420.00`,
      '/stateAmountOwed': `0.00`,
      '/stateRefund': `0.00`,
    });
  });

  it(`golden-profileN-complete.json is the persisted profileNPaSingleAmt8959 return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileN-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile O, Golden O, Florida, QDCG worksheet, Schedule D`, () => {
  // Emery Example. Single, full-year Florida resident [FL]; born 1990-06-18 (under 65, after January 1, 1962),
  //   SSN 900-35-1016 (900 area, group 35, outside the ITIN ranges [EITC]). Address 123 Example St, Sarasota, FL
  //   34236. No dependents. Standard deduction. No interest. No Form 8949 sale (/soldCapitalAssets is no).
  // W-2: box 1 $150,000, box 2 $28,000, boxes 3 and 5 $150,000, no box 17. Box 4 is 6.2% × 150,000 = 9,300
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 150,000 = 2,175 [3101 (b)(1)]. This employer paid under $200,000, so
  //   box 6 has no 0.9% [3102 (f)(1)].
  // Form 1099-DIV, one payer (Example Dividend Fund): box 1a $5,000, box 1b $5,000, box 2a $3,000, box 2f $1,000,
  //   box 6 $200. Box 1b is not larger than box 1a. Holding period met. Box 2f is the section 897 portion of box 2a
  //   and is not added again (26 U.S.C. 897(a)). Box 6 is already in box 1a. Miscellaneous itemized deductions are
  //   disallowed, 26 U.S.C. 67(g), so box 6 is not a deduction. No box 2b, 2c, 2d, nominee, or other unsupported box.
  // Schedule K-1 (Form 1041), one domestic estate (Example Estate): box 3 −$2,000, box 4a $10,000, every other box
  //   $0. 2026 draft Schedule K-1 (Form 1041) reports box 3 on Schedule D line 5 and box 4a on Schedule D line 12
  //   [SD]. They are not Schedule E line 33. Part III is asked only after the Schedule K-1 question is yes, and a
  //   trust-only return finishes that list with no partnership or S corporation. Florida because a Pennsylvania
  //   return stops on these capital gains (/flowKnockoutPaK11041CapitalGain).
  // Schedule D [SD]: line 5 −2,000; line 7 −2,000 (lines 1a through 4 and the line 6 carryover are $0); line 12
  //   10,000; line 13 3,000 (box 2a; box 2f is not added); line 15 13,000; line 16 11,000. Lines 15 and 16 are both
  //   gains, so the QDCG worksheet applies and the Schedule D Tax Worksheet does not (lines 18 and 19 are $0).
  // Schedule B Part II is required because ordinary dividends are over $1,500. [GI] p. 26, Line 3b.
  // Form 1040: line 1a 150,000; line 3a 5,000; line 3b 5,000; line 7a 11,000; line 8 0 (Schedule 1 line 5 is $0);
  //   line 9 and line 11 (AGI) 166,000. No adjustments. Line 12 standard deduction 16,100 [RP p. 18 §4.14(1):
  //   "Unmarried Individuals (other than Surviving Spouses and Heads of Households) ... $16,100"]. Line 15 taxable
  //   income 149,900. Over $100,000, so the Tax Computation Worksheet [GI p. 36], not the Tax Table.
  // QDCG worksheet [GI p. 38]. §1(j)(5)(B) amounts: docs/tax/TY2026-PARAMETERS.md, Rev. Proc. 2025-32 §4.03 p. 13,
  //   unmarried $49,450 / $545,500.
  //   1) 149,900  2) 5,000  3) smaller of Schedule D line 15 and line 16 = 11,000  4) 16,000  5) 133,900
  //   6) 49,450  7) 49,450  8) 49,450, which is all ordinary, so the 0% amount on line 9 is 0
  //   10) 16,000  11) 0  12) 16,000  13) 545,500  14) 149,900  15) 133,900  16) 16,000  17) 16,000
  //   18) 16,000 × 15% = 2,400  19) 16,000  20) 0  21) 0
  //   22) tax on 133,900 [RP p. 11 §4.01 Table 3]: "Over $105,700 but not over $201,775 $17,966 plus 24% of the
  //   excess over $105,700": 17,966 + 24% × (133,900 − 105,700) = 17,966 + 24% × 28,200 = 17,966 + 6,768 = 24,734
  //   23) 24,734 + 2,400 = 27,134
  //   24) tax on 149,900: 17,966 + 24% × (149,900 − 105,700) = 17,966 + 24% × 44,200 = 17,966 + 10,608 = 28,574
  //   25) smaller = 27,134, which is Form 1040 line 16.
  // Form 6251 [6251] [55] [RP p. 16 §4.10]: line 1b 149,900; line 2a 16,100 (the standard deduction add-back);
  //   line 4 AMTI 166,000. Exemption $90,100. AMTI is under the $500,000 phaseout threshold [RP p. 17], so line 5
  //   stays 90,100 and line 6 is 75,900. Qualified dividends and gains on both Schedule D lines 15 and 16 make line
  //   7 use Part III. Line 12 is 75,900. Line 13 is worksheet line 4, 16,000. Line 17 is 59,900. Line 18 is
  //   26% × 59,900 = 15,574. Line 20 is worksheet line 5, 133,900, which is already over the $49,450 zero-rate
  //   amount, so line 21 and the 0% amount on line 23 are $0. Line 30 is 16,000. Line 31 is 16,000 × 15% = 2,400.
  //   Line 33 is $0, so line 34 is $0. Line 38 is 15,574 + 2,400 = 17,974. Line 39 is 26% × 75,900 = 19,734.
  //   Line 40, and line 7, is the smaller, 17,974. Line 10 is the regular tax, 27,134. Line 11 AMT is $0.
  //   Who Must File, item 1 (line 7 greater than line 10) is not met, so Form 6251 is not required.
  // Form 8960 [1411 (b)(3)]: MAGI 166,000 is under the $200,000 single threshold, so no Form 8960. Form 8959
  //   [3101 (b)(2)]: Medicare wages 150,000 are under $200,000, so no Form 8959.
  // Total tax 27,134; withholding 28,000; refund 866. Form 2210 line 7 is 27,134 − 28,000 = −866, under $1,000, so
  //   no penalty and Form 2210 is not filed. EITC is $0 [EITC]. No qualifying child, so the child tax credit is $0.
  //   No Florida return [FL].
  const g = graph(profileOFlQdcgK1);

  it(`Schedule D lines 5, 7, 12, 13, 15, and 16, and Schedule 1 line 5 stays $0`, () => {
    expect(get(g, `/requiresScheduleD`).get).toBe(true);
    expect(get(g, `/scheduleEHasEstateK1CapitalGain`).get).toBe(true);
    expect(get(g, `/scheduleEEstates/#${profileOEstateId}/isSupported`).get).toBe(true);
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaK11041CapitalGain`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/scheduleESectionIsComplete`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS1040SD`) as string).get).toBe(true);
    expectDollars(g, {
      '/scheduleDLine5': `-2000.00`,
      '/scheduleDLine7': `-2000.00`,
      '/scheduleDLine12': `10000.00`,
      '/scheduleDLine13': `3000.00`,
      '/scheduleDLine15': `13000.00`,
      '/scheduleDLine16': `11000.00`,
      '/capitalGainsOrLosses': `11000.00`,
      '/scheduleEPartIIILine37': `0.00`,
      '/scheduleELine41': `0.00`,
      '/schedule1Line5': `0.00`,
    });
  });

  it(`box 2f and box 6 stay off Schedule A and every deduction line`, () => {
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/flowKnockoutDividendAmountsInconsistent`).complete).toBe(true);
    expect(get(g, `/flowKnockoutDividendAmountsInconsistent`).get).toBe(false);
    expect(get(g, `/flowKnockoutDividendUnsupportedBoxes`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaDividendInvestmentExpenses`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaDividendInvestmentExpenses`).get).toBe(false);
    expectDollars(g, {
      [`/dividendReports/#${profileODividendId}/section897CapitalGain`]: `1000.00`,
      [`/dividendReports/#${profileODividendId}/investmentExpenses`]: `200.00`,
      [`/dividendReports/#${profileODividendId}/capitalGainDistributions`]: `3000.00`,
      [`/dividendReports/#${profileODividendId}/ordinaryDividends`]: `5000.00`,
      '/totalCapitalGainDistributions': `3000.00`,
      '/ordinaryDividends': `5000.00`,
      '/qualifiedDividends': `5000.00`,
      '/adjustmentsToIncome': `0.00`,
      '/qualifiedBusinessIncomeDeduction': `0.00`,
      '/schedule1Line5': `0.00`,
      '/otherIncome': `0.00`,
    });
    // The standard deduction is used. Box 6 is not an itemized deduction. 26 U.S.C. 67(g).
    expect(get(g, `/standardOrItemizedDeductions`).get.toString()).toBe(`16100.00`);
  });

  it(`Form 1040 income and the QDCG worksheet in the 24% bracket`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS1040SB`) as string).get).toBe(true);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(149900);
    // [RP] p. 11 §4.01 Table 3. 17,966 + 24% × 44,200 = 28,574 exactly, before the worksheet reduces it.
    const regularCents = 17966 * 100 + (taxable - 105700) * 24;
    expect(regularCents).toBe(2857400);
    const line5 = Number(get(g, `/qdcgLine5`).get.toString());
    expect(line5).toBe(133900);
    // 17,966 + 24% × 28,200 = 24,734 exactly.
    const line22Cents = 17966 * 100 + (line5 - 105700) * 24;
    expect(line22Cents).toBe(2473400);
    expectDollars(g, {
      '/wages': `150000.00`,
      '/qualifiedDividends': `5000.00`,
      '/ordinaryDividends': `5000.00`,
      '/capitalGainsOrLosses': `11000.00`,
      '/totalIncome': `166000.00`,
      '/agi': `166000.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `149900.00`,
      '/qdcgLine1': `149900.00`,
      '/qdcgLine2': `5000.00`,
      '/qdcgLine3': `11000.00`,
      '/qdcgLine4': `16000.00`,
      '/qdcgLine5': `133900.00`,
      '/qdcgLine6': `49450.00`,
      '/qdcgLine7': `49450.00`,
      '/qdcgLine8': `49450.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine13': `545500.00`,
      '/qdcgLine17': `16000.00`,
      '/qdcgLine18': `2400.00`,
      '/qdcgLine21': `0.00`,
      '/qdcgLine22': `24734.00`,
      '/qdcgLine23': `27134.00`,
      '/qdcgLine24': `28574.00`,
      '/qdcgLine25': `27134.00`,
      '/tentativeTaxFromTaxableIncome': `27134.00`,
    });
  });

  it(`Form 6251 AMT is $0 and the form is not attached; no NIIT and no Additional Medicare Tax`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    expect(amti).toBe(166000);
    expect(amti).toBeLessThan(500000);
    const exemption = Number(get(g, `/form6251ExemptionAmount`).get.toString());
    expect(exemption).toBe(90100);
    const line6 = amti - exemption;
    expect(line6).toBe(75900);
    // Part III line 18: 26% × (75,900 − 16,000) = 15,574. Line 31: 16,000 × 15% = 2,400. Line 38 = 17,974.
    // Line 39: 26% × 75,900 = 19,734. Line 7 is the smaller, 17,974, which does not exceed line 10.
    expect(line6 * 26).toBe(1973400);
    expect((line6 - 16000) * 26 + 16000 * 15).toBe(1797400);
    expectDollars(g, {
      '/form6251Line1b': `149900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2j': `0.00`,
      '/form6251Line4': `166000.00`,
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `75900.00`,
      '/form6251Line7': `17974.00`,
      '/form6251Line9': `17974.00`,
      '/form6251Line10': `27134.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(false);
    expectDollars(g, {
      '/form8960Line14': `200000.00`,
      '/form8960Line17': `0.00`,
      '/form8959Line7': `0.00`,
      [`/formW2s/#${profileOW2.id}/medicareWages`]: `150000.00`,
      [`/formW2s/#${profileOW2.id}/medicareWithholding`]: `2175.00`,
    });
  });

  it(`total tax is $27,134 and the refund is $866, with no Florida return`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expectDollars(g, {
      '/totalTax': `27134.00`,
      '/formW2Withholding': `28000.00`,
      '/totalWithholding': `28000.00`,
      '/totalPayments': `28000.00`,
      '/overpayment': `866.00`,
      '/balanceDue': `0.00`,
      '/form2210Line4': `27134.00`,
      '/form2210Line6': `28000.00`,
      '/form2210Line7': `-866.00`,
    });
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
    for (const form of [`PA40`, `PA40SP`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(false);
    }
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile P, Golden P, full-year AK, Schedule 1 line 8g`, () => {
  // Sloane Example. Single, full-year Alaska resident [AK]; born 1988-03-09 (under 65, after January 1, 1962, and 38
  //   at the end of 2026), SSN 900-33-1017 (900 area, group 33, outside the ITIN ranges [EITC]). Address 123 Example
  //   St, Anchorage, AK 99501. Not blind. No dependents. Standard deduction. No interest, no dividends, no capital
  //   gain, no Schedule C.
  // W-2: box 1 $55,000, box 2 $5,000, boxes 3 and 5 $55,000, boxes 16 and 17 blank. Box 4 is 6.2% × 55,000 = 3,410
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 55,000 = 797.50 [3101 (b)(1)]. This employer paid under $200,000, so
  //   box 6 has no 0.9% [3102 (f)(1)].
  // Form 1099-MISC, one form, box 3 $1,200, box 4 $0. Every Form 1099-MISC is an Alaska PFD
  //   (/form1099Miscs/*/isAlaskaPfd is derived true). $1,200 is the 2026 PFD: $1,000 plus a $200 energy relief
  //   payment [PFD]. /receivedAlaskaPfd is yes.
  // Schedule 1 [PFD]: line 8g (/alaskaPfdIncome) 1,200; line 9 (/schedule1TotalOtherIncome) 1,200; lines 1 through 7
  //   are $0, so line 10 (/otherIncome) 1,200. That is Form 1040 line 8.
  // Form 1040: line 1a 55,000; line 8 1,200; line 9 and line 11 (AGI) 56,200. No adjustments. Line 12 standard
  //   deduction 16,100 [RP p. 18 §4.14(1): "Unmarried Individuals (other than Surviving Spouses and Heads of
  //   Households) ... $16,100"]. Line 15 taxable income 40,100. Under $100,000, so the Tax Table [GI p. 36], not the
  //   Tax Computation Worksheet. Row 40,100–40,150, midpoint 40,125 [GI p. 69]. [RP] p. 11 §4.01 Table 3: "Over
  //   $12,400 but not over $50,400 $1,240 plus 12% of the excess over $12,400": 1,240 + 12% × (40,125 − 12,400) =
  //   1,240 + 12% × 27,725 = 1,240 + 3,327 = 4,567. Withholding 5,000. Refund 5,000 − 4,567 = 433.
  // EITC is $0 [EITC]: no qualifying child, and AGI $56,200 is over the $19,540 completed phaseout. The 900-area TIN
  //   is not an SSN either. NIIT is $0 [1411 (b)(3)]: MAGI $56,200 is under the $200,000 single threshold, so no
  //   Form 8960. Form 8959 [3101 (b)(2)]: Medicare wages $55,000 are under $200,000. AMT is $0 and Form 6251 is not
  //   required: AMTI is taxable income $40,100 plus the $16,100 standard-deduction add-back, $56,200, which is under
  //   the $90,100 exemption [RP p. 16 §4.10], so line 7 is not greater than line 10. No Schedule B (no interest or
  //   ordinary dividends over $1,500). No
  //   Schedule D. No Alaska return [AK]. Box 17 is blank, so /flowKnockoutAlaskaStateWithholding stays false.
  const g = graph(profilePAkSinglePfd);

  it(`golden-profileP-complete.json is the persisted profilePAkSinglePfd return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileP-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`Schedule 1 line 8g is $1,200 and line 10 is $1,200`, () => {
    expect(get(g, `/receivedAlaskaPfd`).get).toBe(true);
    expect(get(g, `/eligibleForApf`).get).toBe(true);
    expect(get(g, `/form1099Miscs/#${profilePPfdId}/isAlaskaPfd`).get).toBe(true);
    expect(get(g, `/form1099Miscs/#${profilePPfdId}/isComplete`).get).toBe(true);
    expect(get(g, `/isApfSectionComplete`).get).toBe(true);
    expect(get(g, `/hasAlaskaPfdIncome`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS1040S1`) as string).get).toBe(true);
    expect(get(g, `/alaskaPfdAmountDividendPortion`).get.toString()).toBe(`1000.00`);
    expect(get(g, `/alaskaPfdAmountEnergyReliefPaymentPortion`).get.toString()).toBe(`200.00`);
    expect(get(g, `/alaskaPfdAmount`).get.toString()).toBe(`1200.00`);
    expectDollars(g, {
      [`/form1099Miscs/#${profilePPfdId}/writableOtherIncome`]: `1200.00`,
      '/alaskaPfdIncome': `1200.00`,
      '/schedule1TotalOtherIncome': `1200.00`,
      '/unemploymentCompensation': `0.00`,
      '/schedule1Line3': `0.00`,
      '/schedule1Line5': `0.00`,
      '/otherIncome': `1200.00`,
      '/adjustmentsToIncome': `0.00`,
    });
  });

  it(`Form 1040 AGI is $56,200, taxable income is $40,100, and the Tax Table tax is $4,567`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/isBlind`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).complete).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).complete).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS1040SB`) as string).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS1040SD`) as string).get).toBe(false);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(false);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(40100);
    // [GI] p. 69: tax on the row midpoint. 40,100 is the start of row 40,100–40,150, midpoint 40,125.
    const midpoint = Math.floor(taxable / 50) * 50 + 25;
    expect(midpoint).toBe(40125);
    // [RP] p. 11 §4.01 Table 3. 1,240 + 12% × 27,725 = 4,567 exactly.
    const taxCents = 1240 * 100 + (midpoint - 12400) * 12;
    expect(taxCents).toBe(456700);
    expectDollars(g, {
      '/wages': `55000.00`,
      '/otherIncome': `1200.00`,
      '/totalIncome': `56200.00`,
      '/adjustmentsToIncome': `0.00`,
      '/agi': `56200.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `40100.00`,
      '/tentativeTaxFromTaxableIncome': `4567.00`,
    });
  });

  it(`EITC, NIIT, and AMT are $0, and Form 6251 is not required`, () => {
    expect(get(g, `/eitcQualified`).get).toBe(false);
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(false);
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    expect(amti).toBe(56200);
    expect(amti).toBeLessThan(90100);
    expectDollars(g, {
      '/earnedIncomeCredit': `0.00`,
      '/totalCtc': `0.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line17': `0.00`,
      '/form8959Line7': `0.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line4': `56200.00`,
      '/form6251ExemptionAmount': `90100.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
      [`/formW2s/#${profilePW2.id}/medicareWages`]: `55000.00`,
      // Writable box 6 is the exact 1.45%, $797.50. The derived box 6 rounds half up to a whole dollar.
      [`/formW2s/#${profilePW2.id}/medicareWithholding`]: `798.00`,
    });
  });

  it(`withholding is $5,000 and the refund is $433, with no Alaska return and no box 17 stop`, () => {
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTax': `4567.00`,
      '/formW2Withholding': `5000.00`,
      '/form1099MiscFederalIncomeTaxWithheld': `0.00`,
      '/totalWithholding': `5000.00`,
      '/totalPayments': `5000.00`,
      '/overpayment': `433.00`,
      '/balanceDue': `0.00`,
      '/appliedToNextYearEstimated': `0.00`,
      '/form2210Line4': `4567.00`,
      '/form2210Line6': `5000.00`,
      '/form2210Line7': `-433.00`,
    });
    expect(get(g, `/livedInAk`).get).toBe(true);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/stateReturnIsAk`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(false);
    expect(get(g, `/stateReturnIsPa`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutAlaskaStateWithholding`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAlaskaStateWithholding`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
    for (const form of [`PA40`, `IRS1040SB`, `IRS1040SD`, `IRS6251`, `IRS8960`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(false);
    }
    expect(get(g, pdfIncludeWhen(`IRS1040`) as string).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile Q, Golden Q, full-year PA, MFJ, two children, Form 8812`, () => {
  // Nolan Example, born 1984-05-20, and Remy Example, born 1986-08-14. Married filing jointly, both under 65, not
  //   blind. Full-year Pennsylvania [PA] [TRC]. Address 123 Example St, Harrisburg, PA 17101. School code 22275
  //   (Harrisburg City, PA-40 IN (2025) pp. 46-47). Standard deduction. No interest, no dividends, no sales, no
  //   Schedule C, no Form 2441.
  // Willa Example, born 2017-03-08 (9 at year end). Kit Example, born 2019-11-22 (7 at year end). Each lived in the
  //   home 12 months and is a qualifying child for the Child Tax Credit. SSNs are group 00 (444-00-2005 through
  //   444-00-2008) [SSA]. A 9xx area is not an SSN (Tin.isSSN), and IRC §24(h)(7) requires an SSN for a spouse and
  //   for each qualifying child. The same group-00 pattern is Golden G.
  // One W-2, Nolan only. Box 1, box 3, box 5, and box 16 $80,000. Box 2 $4,000. Box 4 is 6.2% × 80,000 = 4,960
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 80,000 = 1,160 [3101] [3102]. Box 17 is 3.07% × 80,000 = 2,456
  //   (PA-40 line 13, [PA] p. 21; [TRC] 72 P.S. §7302). Remy has no W-2. No other income.
  // Form 1040: line 1a, line 9, and line 11 (AGI) 80,000. Line 12e standard deduction 32,200. Rev. Proc. 2025-32
  //   §4.14(1), PDF p. 18: "Married Individuals Filing Joint Returns and Surviving Spouses ... $32,200". Neither
  //   spouse is 65 or older or blind, so no additional amount. Line 15 taxable income 47,800.
  // Line 16, Tax Table [GI p. 36]. The $47,800–$47,850 row's midpoint is $47,825. [RP] pp. 10–11 §4.01 Table 1
  //   (joint): "Over $24,800 but not over $100,800 $2,480 plus 12% of the excess over $24,800".
  //   2,480 + 12% × (47,825 − 24,800) = 2,480 + 12% × 23,025 = 2,480 + 2,763 = 5,243.
  // Schedule 8812, IRC §24. Two qualifying children under 17. [RP] p. 14 §4.05(1): "the maximum amount of the credit
  //   allowed under § 24(a) is $2,200." Line 5 = 2 × 2,200 = 4,400. §24(h)(3): the joint phaseout threshold is
  //   $400,000. AGI is under that, so the phaseout is 0 and line 12 is 4,400. No credit ahead of the child tax
  //   credit. Credit Limit Worksheet A line 13 is line 18, 5,243. Line 14 (Form 1040 line 19) is the smaller of
  //   4,400 and 5,243 = 4,400. Nothing remains for the additional child tax credit, so line 27 and Form 1040 line 28
  //   are 0.
  // Form 1040: line 22 = 5,243 − 4,400 = 843. Line 24 total tax 843. Line 25a 4,000. Line 33 payments 4,000. Line 34
  //   overpayment 3,157. No Schedule 3-A: the earned income credit and the additional child tax credit are both 0.
  // EITC, IRC §32. [RP] p. 15 §4.06: Completed Phaseout Amount (Married Filing Jointly), two children, $65,899.
  //   AGI $80,000 is over that amount, so the credit is $0. The children are still qualifying children; the credit
  //   is $0 because of the phaseout, and Schedule EIC is not attached.
  // Form 6251: AMT $0 (AMTI is wages, under the joint exemption). Form 8960: NIIT $0 (MAGI under the $250,000 joint
  //   threshold, 26 U.S.C. §1411(b)). No Schedule B, C, D, or E.
  // PA-40 [PA] [TRC]. Residency oval (R). Filing status (J). Line 1a = box 16 $80,000. Lines 2–8 $0. Lines 1c, 9,
  //   and 11 $80,000 (no standard deduction, [PA] p. 9). Line 12 = 80,000 × 3.07% = 2,456.00 exactly. Line 13 = box
  //   17 $2,456. Line 24 = 2,456. Lines 26 and 29 $0. Schedule SP: eligibility income is line 9, $80,000. Table 2
  //   (married) for two dependent children is $13,000 + 2 × $9,500 = $32,000 at 100%, and the 10% column is $2,250
  //   above that ([PA] p. 39). $80,000 is above it, so line 21 is $0 and Schedule SP is not in the package.
  //   72 P.S. §7304.
  const g = graph(profileQPaMfjTwoChildren);

  it(`Form 1040 income, the standard deduction, and line 16 tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileQChild1Id}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileQChild2Id}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/ctcEligibleDependents`).get.toString()).toBe(`2`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(47800);
    // [RP] pp. 10–11 §4.01 Table 1. Midpoint $47,825. 2,480 + 12% × 23,025 = 5,243 exactly.
    const taxCents = 2480 * 100 + (47825 - 24800) * 12;
    expect(taxCents).toBe(524300);
    expectDollars(g, {
      '/wages': `80000.00`,
      '/totalIncome': `80000.00`,
      '/agi': `80000.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `47800.00`,
      '/tentativeTaxFromTaxableIncome': `5243.00`,
    });
  });

  it(`Schedule 8812 child tax credit is $4,400 and there is no additional child tax credit`, () => {
    expect(get(g, `/pdfIncludeSchedule8812`).get).toBe(true);
    expect(get(g, `/shouldSubmitForm2441`).get).toBe(false);
    expectDollars(g, {
      '/totalPotentialCtc': `4400.00`,
      '/dependentCreditPhaseoutThreshold': `400000.00`,
      '/dependentCreditPhaseout': `0.00`,
      '/dependentCreditLessPhaseout': `4400.00`,
      '/sched8812CreditLimit': `5243.00`,
      '/totalCtcAndOdc': `4400.00`,
      '/totalCtc': `4400.00`,
      '/totalOdc': `0.00`,
      '/remainingCtcAndOdc': `0.00`,
      '/additionalCtc': `0.00`,
    });
  });

  it(`EITC is $0 because AGI is over the $65,899 MFJ two-child phaseout`, () => {
    expect(get(g, `/numEitcQualifyingChildren`).get.toString()).toBe(`2`);
    expect(get(g, `/eitcMfjLimitWithTwoChildren`).get.toString()).toBe(`65899.00`);
    expect(Number(get(g, `/agi`).get.toString())).toBeGreaterThan(65899);
    expectDollars(g, { '/earnedIncomeCredit': `0.00` });
    expect(get(g, `/pdfIncludeScheduleEic`).get).toBe(false);
    expect(get(g, `/pdfIncludeSchedule3A`).get).toBe(false);
  });

  it(`Form 1040 tax after the child tax credit, withholding, and refund`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/pdfIncludeScheduleE`).get).toBe(false);
    expectDollars(g, {
      '/amt': `0.00`,
      '/nonRefundableCredits': `4400.00`,
      '/taxLessNonRefundableCredits': `843.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `843.00`,
      '/formW2Withholding': `4000.00`,
      '/totalWithholding': `4000.00`,
      '/totalPayments': `4000.00`,
      '/overpayment': `3157.00`,
      '/balanceDue': `0.00`,
      [`/formW2s/#${profileQW2.id}/oasdiWages`]: `80000.00`,
      [`/formW2s/#${profileQW2.id}/oasdiWithholding`]: `4960.00`,
      [`/formW2s/#${profileQW2.id}/medicareWages`]: `80000.00`,
      [`/formW2s/#${profileQW2.id}/medicareWithholding`]: `1160.00`,
    });
  });

  it(`PA-40 tax is $2,456, withholding covers it, and Schedule SP does not apply`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`PA40`) as string).get).toBe(true);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(80000);
    // 72 P.S. §7302; [PA] p. 21, LINE 12. 80,000 × 0.0307 = 2,456.00 exactly.
    expect((line11 * 307) / 10000).toBe(2456);
    expectDollars(g, {
      '/paLine1a': `80000.00`,
      '/paLine1c': `80000.00`,
      '/paLine2': `0.00`,
      '/paLine3': `0.00`,
      '/paLine4': `0.00`,
      '/paLine5': `0.00`,
      '/paLine6': `0.00`,
      '/paLine7': `0.00`,
      '/paLine8': `0.00`,
      '/paLine9': `80000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `80000.00`,
      '/paLine12': `2456.00`,
      '/paLine13': `2456.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `2456.00`,
      '/paLine26': `0.00`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `2456.00`,
      '/stateAmountOwed': `0.00`,
      '/stateRefund': `0.00`,
    });
  });

  it(`golden-profileQ-complete.json is the persisted profileQPaMfjTwoChildren return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileQ-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile R, Golden R, Florida HOH itemizer, Form 6251 AMT`, () => {
  // Alex Example, born 1983-09-04 (under 65, not blind). Head of household, full-year Florida [FL]. Address 123
  //   Example St, Miami, FL 33101. Eden Example, born 2016-06-15 (10 at year end), lived in the home 12 months, a
  //   qualifying child. SSNs are group 00 (444-00-2009 and 444-00-2010) [SSA]. The cite names 9xx SSNs. A 9xx area is
  //   not an SSN (Tin.isSSN), and IRC §24(h)(7) requires an SSN for the taxpayer and the qualifying child. The same
  //   group-00 pattern is Golden G and Golden Q.
  // One W-2. Boxes 1, 3, and 5 $180,000 (under the OASDI wage base). Box 2 $31,000. Box 4 is 6.2% × 180,000 = 11,160
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 180,000 = 2,610 [3101] [3102]. No box 16 or 17. No other earned income.
  // Form 1099-INT, Example City Bond: box 1 $0, box 8 $60,000, box 9 $60,000. Box 9 is included in box 8.
  //   Form 1040 line 2a is box 8. 26 U.S.C. 103(a): tax-exempt interest is not gross income, so it is not in total
  //   income or AGI. Taxable interest is $0, which is not over $1,500, so Schedule B is not required. Instructions
  //   for Schedule B (2025) p. 1: "You had over $1,500 of taxable interest or ordinary dividends." Box 8 does not
  //   force Schedule B.
  // Form 1040: line 1a, line 9, and line 11 (AGI) 180,000. Line 2a 60,000. Line 2b 0.
  // Schedule A (2026 draft, https://www.irs.gov/pub/irs-dft/f1040sa--dft.pdf). The cite's "line 17" is this draft's
  //   line 18 (older forms called the total line 17; ScheduleATy2026PdfSmokeTest). Line 5a 0. Line 5b 9,000. Line 5c
  //   0. Line 5d 9,000. Line 5e is the smaller of line 5d and $40,400. IRC §164(b)(7) as amended by P.L. 119-21:
  //   "in the case of any taxable year beginning in calendar year 2026, $40,400". MAGI $180,000 is under the $505,000
  //   phase-down threshold, so there is no phase-down. Line 5e and line 7 are 9,000. Line 8a 15,000 (Form 1098;
  //   acquisition debt under $750,000, so /scheduleAHasUnsupportedItems is no). IRC §170(b)(1)(I): cash gifts are
  //   allowed only to the extent they exceed 0.5% of the contribution base. 0.5% × 180,000 = 900, so line 11 is
  //   5,000 and lines 13 and 15 are 5,000 − 900 = 4,100. Line 18 = 9,000 + 15,000 + 4,100 = 28,100. The head of
  //   household standard deduction is $24,150. Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Heads of Households
  //   (§ 1(j)(2)(B)) $24,150". 28,100 is more, so the filer itemizes. IRC §68's 2/37 overall limitation does not
  //   apply: line 11b minus lines 13a and 13b is $180,000, not more than $384,350 (Schedule A line 18 "No").
  // Form 1040: line 12e 28,100. Line 14 28,100 (no Schedule 1-A). Line 15 taxable income 151,900.
  // Line 16, Tax Computation Worksheet. Taxable income is $100,000 or more, so the tax is on 151,900 itself, not a
  //   Tax Table midpoint. [GI] p. 36. Rev. Proc. 2025-32 §4.01 Table 2 (heads of households): "Over $105,700 but not
  //   over $201,750 $16,155 plus 24% of the excess over $105,700". Excess = 151,900 − 105,700 = 46,200. 24% × 46,200
  //   = 11,088. Tax = 16,155 + 11,088 = 27,243.
  // Form 6251 [6251] [55]. The cite's "L1a $151,900" is the amount that enters AMTI. On the 2026 draft that amount
  //   is line 1b, not line 1a. Line 1a is Form 1040 line 14 minus Schedule 1-A line 43 = 28,100. Line 1b = AGI −
  //   line 1a = 180,000 − 28,100 = 151,900. Line 2a is Schedule A line 7, which is line 5e, $9,000 (line 6 is $0).
  //   Line 2g is box 9, $60,000. 26 U.S.C. 57(a)(5). Lines 2b-2f and 2h-3 are $0; /hasAmtPreferenceItems is no.
  //   Line 4 AMTI = 151,900 + 9,000 + 60,000 = 220,900. That is under the unmarried phaseout threshold $500,000
  //   [RP p. 17 §4.10], so line 5 is the full exemption $90,100 [RP p. 16 §4.10: "Unmarried Individuals (other than
  //   Surviving Spouses) $90,100"]. A head of household is that category. Line 6 = 220,900 − 90,100 = 130,800, which
  //   is not over $244,500 [RP p. 16 §4.10], so Part III is not used and line 7 = 26% × 130,800 = 34,008. Line 8 is
  //   $0, so line 9 is 34,008. Line 10 is the regular tax 27,243. Line 11 AMT = 34,008 − 27,243 = 6,765. That is
  //   Schedule 2 line 2, then line 3, then Form 1040 line 17. The cite's "Schedule 2 line 1/2" is this draft's line 2
  //   (line 1z is $0). Who Must File item 1 is met, so Form 6251 is attached.
  // Form 1040 line 18 = 27,243 + 6,765 = 34,008.
  // Schedule 8812, IRC §24. One qualifying child under 17. [RP] p. 14 §4.05(1): "the maximum amount of the credit
  //   allowed under § 24(a) is $2,200." §24(h)(3): the threshold is $200,000 other than a joint return. AGI is under
  //   that, so the phaseout is 0. Credit Limit Worksheet A line 1 is Form 1040 line 18 (/totalTentativeTax), 34,008,
  //   and no credit is ahead of the child tax credit, so the limit is 34,008. Line 14 and Form 1040 line 19 are
  //   2,200. Nothing remains for the additional child tax credit.
  // Form 1040: line 22 = 34,008 − 2,200 = 31,808. Line 24 total tax 31,808. No Additional Medicare Tax: box 5
  //   $180,000 is under $200,000 [3101]. No NIIT: AGI is under the $200,000 head-of-household threshold, and
  //   tax-exempt interest is not net investment income [1411]. Line 25a and line 33 are 31,000. Line 37 amount owed
  //   is 808. That is under $1,000, so Form 2210 is not filed. 26 U.S.C. 6654(e)(1). Form 2210 (2026) draft p. 1:
  //   line 4 or line 7 less than $1,000 means stop.
  // EITC is $0. AGI $180,000 is over the one-child completed phaseout of $51,593 [EITC]. No Florida return [FL].
  const g = graph(profileRFlHohItemizerAmt);

  it(`Form 1040 income leaves tax-exempt interest off AGI`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`headOfHousehold`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/familyAndHousehold/#${profileRChildId}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(false);
    const interestPath = `/interestReports/#${profileRInterestId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example City Bond`);
    expectDollars(g, {
      '/wages': `180000.00`,
      '/taxExemptInterest': `60000.00`,
      '/interestIncome': `0.00`,
      [`${interestPath}/taxExemptInterest`]: `60000.00`,
      [`${interestPath}/specifiedPrivateActivityBondInterest`]: `60000.00`,
      '/totalIncome': `180000.00`,
      '/agi': `180000.00`,
    });
  });

  it(`Schedule A: SALT under the cap, mortgage interest, and the 0.5% charitable floor`, () => {
    const agi = Number(get(g, `/agi`).get.toString());
    expect(agi).toBe(180000);
    // IRC §170(b)(1)(I). 0.5% × 180,000 = 900. Deduction = 5,000 − 900 = 4,100.
    const floor = Math.round(agi * 0.005);
    expect(floor).toBe(900);
    expect(5000 - floor).toBe(4100);
    expect(get(g, `/scheduleASaltLimit`).get.toString()).toBe(`40400.00`);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(true);
    expectDollars(g, {
      '/scheduleAStateLocalIncomeOrSalesTax': `0.00`,
      '/scheduleARealEstateTaxes': `9000.00`,
      '/scheduleAPersonalPropertyTaxes': `0.00`,
      '/scheduleALine5d': `9000.00`,
      '/scheduleALine5e': `9000.00`,
      '/scheduleAMortgageInterest': `15000.00`,
      '/scheduleACashGifts': `5000.00`,
      '/scheduleALine13': `4100.00`,
      '/scheduleALine18': `28100.00`,
      '/standardDeduction': `24150.00`,
      '/standardOrItemizedDeductions': `28100.00`,
    });
  });

  it(`taxable income is $151,900 and the Tax Computation Worksheet tax is $27,243`, () => {
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(151900);
    // [RP] §4.01 Table 2. 16,155 + 24% × (151,900 − 105,700) = 16,155 + 11,088 = 27,243 exactly.
    const taxCents = 16155 * 100 + (151900 - 105700) * 24;
    expect(taxCents).toBe(2724300);
    expectDollars(g, {
      '/totalDeductions': `28100.00`,
      '/taxableIncome': `151900.00`,
      '/tentativeTaxFromTaxableIncome': `27243.00`,
    });
  });

  it(`Form 6251 line 2g is box 9 and line 11 alternative minimum tax is $6,765`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    // 26% × 130,800 = 34,008 exactly. [6251] line 7; [55]; [RP p. 16] breakpoint $244,500.
    expect(line6).toBe(130800);
    expect(line6 * 26).toBe(3400800);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      // Cite "L1a $151,900" is draft line 1b. Line 1a is the $28,100 itemized deduction.
      '/form6251Line1a': `28100.00`,
      '/form6251Line1b': `151900.00`,
      '/form6251Line2a': `9000.00`,
      '/form6251Line2g': `60000.00`,
      '/form6251Line4': `220900.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `130800.00`,
      '/form6251Line7': `34008.00`,
      '/form6251Line9': `34008.00`,
      '/form6251Line10': `27243.00`,
      '/amt': `6765.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `6765.00`,
      '/totalAdditionalTaxesOwed': `6765.00`,
    });
  });

  it(`the child tax credit is $2,200 against line 18, and the amount owed is $808`, () => {
    expect(get(g, `/ctcEligibleDependents`).get.toString()).toBe(`1`);
    expect(get(g, `/pdfIncludeSchedule8812`).get).toBe(true);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    // /requiresSchedule1 is a Switch with only a true branch, so "no Schedule 1" is incomplete rather than false.
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expectDollars(g, {
      '/totalTentativeTax': `34008.00`,
      '/dependentCreditPhaseoutThreshold': `200000.00`,
      '/dependentCreditPhaseout': `0.00`,
      '/totalPotentialCtc': `2200.00`,
      '/sched8812CreditLimit': `34008.00`,
      '/totalCtc': `2200.00`,
      '/totalCtcAndOdc': `2200.00`,
      '/additionalCtc': `0.00`,
      '/nonRefundableCredits': `2200.00`,
      '/taxLessNonRefundableCredits': `31808.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `31808.00`,
      '/formW2Withholding': `31000.00`,
      '/totalWithholding': `31000.00`,
      '/totalPayments': `31000.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `808.00`,
      '/form2210Line4': `31808.00`,
      '/form2210Line6': `31000.00`,
      '/form2210Line7': `808.00`,
      [`/formW2s/#${profileRW2.id}/oasdiWages`]: `180000.00`,
      [`/formW2s/#${profileRW2.id}/oasdiWithholding`]: `11160.00`,
      [`/formW2s/#${profileRW2.id}/medicareWages`]: `180000.00`,
      [`/formW2s/#${profileRW2.id}/medicareWithholding`]: `2610.00`,
    });
  });

  it(`Florida resident: no state return, and the listed forms are the ones that print`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS1040SA`, `IRS6251`, `IRS1040S2`, `IRS1040S8812`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS1040SB`, `IRS1040S1`, `IRS1040SD`, `IRS8960`, `IRS8959`, `PA40`, `IRS1040EIC`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      // Schedule 1's includeWhen is incomplete when the return has no Schedule 1 income. That does not include it.
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileR-complete.json is the persisted profileRFlHohItemizerAmt return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileR-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile S, Golden S, Florida MFJ, standard deduction, Form 6251 and Form 8959`, () => {
  // Lane Example, born 1982-03-11, and Noor Example, born 1984-07-19. Married filing jointly, both under 65, not
  //   blind. No dependents. Full-year Florida [FL]. Address 123 Example St, Miami, FL 33101. Standard deduction.
  //   SSNs are group 00 (444-00-2011 and 444-00-2012) [SSA]. The cite names 9xx SSNs. A 9xx area is not an SSN
  //   (Tin.isSSN). The same group-00 pattern is Golden G and Golden Q. There is no child, so the child tax credit
  //   does not depend on the TIN.
  // Primary W-2, Example Gulf Payroll LLC. Boxes 1, 3, and 5 $300,000. Box 2 $72,000. Box 4 is 6.2% × 184,500 =
  //   11,439 (26 U.S.C. 3101(a); the wage base caps the tax). The cite still reports Social Security wages at
  //   $300,000. Box 6 is 1.45% × 300,000 = 4,350 plus 0.9% × (300,000 − 200,000) = 900, so 5,250 [3101] [3102].
  // Spouse W-2, Example Coast Payroll LLC. Boxes 1, 3, and 5 $150,000. Box 2 $30,000. Box 4 is 6.2% × 150,000 =
  //   9,300. Box 6 is 1.45% × 150,000 = 2,175. This employer paid under $200,000, so there is no 0.9% [3102].
  // Form 1099-DIV, Example Muni Fund, primary only. Box 12 $60,000 exempt-interest dividends. Box 13 $60,000
  //   specified private activity bond interest dividends, included in box 12. Every other dollar box is blank.
  //   Box 1a is stored as $0 because that writable has to be answered for the form to be complete; blank is $0 of
  //   ordinary dividends. 26 U.S.C. 852(b)(5)(B): an exempt-interest dividend is interest excludable under §103(a).
  //   Form 1040 line 2a is box 12. It is not in total income or AGI. Ordinary dividends are $0, which is not over
  //   $1,500, so Schedule B is not required.
  // Form 1040: line 1a 450,000. Line 2a 60,000. Line 9 and line 11 (AGI) 450,000. Line 12e standard deduction
  //   32,200. Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Married Individuals Filing Joint Returns and Surviving
  //   Spouses ... $32,200". Neither spouse is 65 or older or blind. Line 15 taxable income 417,800.
  // Line 16, Tax Computation Worksheet. Taxable income is $100,000 or more, so the tax is on 417,800 itself [GI]
  //   p. 36. Rev. Proc. 2025-32 §4.01 Table 1 (joint): over $403,550, "$82,048 plus 32% of the excess over
  //   $403,550". Excess = 417,800 − 403,550 = 14,250. 32% × 14,250 = 4,560. Tax = 82,048 + 4,560 = 86,608.
  // Form 6251 [6251] [55]. The cite's "line 1 $417,800" is the amount that enters AMTI. On the 2026 draft that
  //   amount is line 1b, not line 1a. Line 1a is Form 1040 line 14 minus Schedule 1-A line 43 = 32,200. Line 1b =
  //   AGI − line 1a = 450,000 − 32,200 = 417,800. Line 2a is the standard deduction, $32,200, because the filer
  //   does not file Schedule A. IRC §56(b)(1)(E). Line 2g is box 13, $60,000. 26 U.S.C. 57(a)(5). Lines 2b-2f and
  //   2h-3 are $0; /hasAmtPreferenceItems is no. Line 4 AMTI = 417,800 + 32,200 + 60,000 = 510,000. That is under
  //   the joint phaseout start $1,000,000 [RP p. 17 §4.10], so line 5 is the full exemption $140,200 [RP p. 16
  //   §4.10: "Joint Returns or Surviving Spouses $140,200"]. Line 6 = 510,000 − 140,200 = 369,800, which is over
  //   the $244,500 28% breakpoint [RP p. 16 §4.10], so line 7 = 28% × 369,800 − 4,890 = 103,544 − 4,890 = 98,654.
  //   There is no qualified dividend and no capital gain, so Part III is not used. Line 8 is $0, so line 9 is
  //   98,654. Line 10 is the regular tax 86,608. Line 11 AMT = 98,654 − 86,608 = 12,046. That is Schedule 2 line
  //   2, then line 3, then Form 1040 line 17. The cite's "Schedule 2 line 1" is this draft's line 2 (line 1z is
  //   $0). Who Must File item 1 is met, so Form 6251 is attached.
  // Form 8959 [3101]: line 1 Medicare wages 450,000. Joint threshold $250,000. Line 6 = 200,000. Line 7 = 0.9% ×
  //   200,000 = 1,800 (Schedule 2 line 17b, then line 21, then Form 1040 line 23). Part V: line 19 is box 6,
  //   5,250 + 2,175 = 7,425. Line 21 is 1.45% × 450,000 = 6,525. Line 22 and line 24 are 7,425 − 6,525 = 900
  //   (Form 1040 line 25c). No self-employment income.
  // Form 8960 [1411]: exempt-interest dividends are not net investment income. Line 12 and line 17 are $0. MAGI
  //   $450,000 is over the $250,000 joint threshold, so the form is attached. The filer does not itemize and has
  //   no Schedule C or Schedule E, so the Part II allocation stop does not apply.
  // Schedule A line 18 is $0. The standard deduction is $32,200, so itemizing is not the larger deduction and the
  //   return does not switch to it. IRC §63(e).
  // Form 1040: line 18 = 86,608 + 12,046 = 98,654. No credits. Line 22 = 98,654. Line 23 = 1,800. Line 24 total
  //   tax = 100,454. Line 25a = 72,000 + 30,000 = 102,000. Line 25c = 900. Line 33 = 102,900. Line 34 refund =
  //   2,446. The overpayment is over $0, so Form 2210 is not filed. No Florida return [FL].
  const g = graph(profileSFlMfjStandardAmt);

  it(`Form 1040 leaves exempt-interest dividends off AGI and taxes $417,800 at $86,608`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12`).get).toBe(false);
    const dividendPath = `/dividendReports/#${profileSDividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Muni Fund`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(417800);
    // [RP] §4.01 Table 1. 82,048 + 32% × (417,800 − 403,550) = 82,048 + 4,560 = 86,608 exactly.
    const taxCents = 82048 * 100 + (417800 - 403550) * 32;
    expect(taxCents).toBe(8660800);
    expectDollars(g, {
      '/wages': `450000.00`,
      '/taxExemptInterest': `60000.00`,
      '/interestIncome': `0.00`,
      '/ordinaryDividends': `0.00`,
      [`${dividendPath}/exemptInterestDividends`]: `60000.00`,
      [`${dividendPath}/specifiedPrivateActivityBondInterestDividends`]: `60000.00`,
      '/totalIncome': `450000.00`,
      '/agi': `450000.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `417800.00`,
      '/tentativeTaxFromTaxableIncome': `86608.00`,
    });
  });

  it(`itemizing is not the better deduction when Schedule A is $0`, () => {
    expect(get(g, `/scheduleAWantsToItemize`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).get).toBe(false);
    expectDollars(g, {
      '/scheduleALine18': `0.00`,
      '/standardDeduction': `32200.00`,
    });
    const compared = graph({
      ...profileSFlMfjStandardAmt,
      '/scheduleAWantsToItemize': createBooleanWrapper(true),
      '/scheduleAWritableMedical': createDollarWrapper(`0`),
      '/scheduleAWritableStateLocalIncomeOrSalesTax': createDollarWrapper(`0`),
      '/scheduleAWritableRealEstateTaxes': createDollarWrapper(`0`),
      '/scheduleAWritablePersonalPropertyTaxes': createDollarWrapper(`0`),
      '/scheduleAWritableMortgageInterest': createDollarWrapper(`0`),
      '/scheduleAWritableCashGifts': createDollarWrapper(`0`),
      '/scheduleAWritableElectsToItemize': createBooleanWrapper(false),
      '/scheduleAHasUnsupportedItems': createBooleanWrapper(false),
    });
    expect(get(compared, `/itemizesDeductions`).get).toBe(false);
    expect(get(compared, `/wantsStandardDeduction`).get).toBe(true);
    expectDollars(compared, {
      '/scheduleALine18': `0.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `417800.00`,
    });
  });

  it(`Form 6251 line 2a adds back the standard deduction and line 11 is $12,046`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    // 28% × 369,800 − 4,890 = 98,654 exactly. [6251] line 7; [55]; [RP p. 16] breakpoint $244,500.
    expect(line6).toBe(369800);
    expect(line6 * 28 - 489000).toBe(9865400);
    expectDollars(g, {
      '/form6251ExemptionAmount': `140200.00`,
      '/form6251PhaseoutThreshold': `1000000.00`,
      '/form6251RateOffset': `4890.00`,
      // Cite "line 1 $417,800" is draft line 1b. Line 1a is the $32,200 standard deduction.
      '/form6251Line1a': `32200.00`,
      '/form6251Line1b': `417800.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line2g': `60000.00`,
      '/form6251Line4': `510000.00`,
      '/form6251Line5': `140200.00`,
      '/form6251Line6': `369800.00`,
      '/form6251Line7': `98654.00`,
      '/form6251Line9': `98654.00`,
      '/form6251Line10': `86608.00`,
      '/amt': `12046.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `12046.00`,
      '/totalAdditionalTaxesOwed': `12046.00`,
    });
  });

  it(`Form 8959 line 7 is $1,800 and line 24 is $900, and Form 8960 is $0`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const line6 = Number(get(g, `/form8959Line6`).get.toString());
    // 0.9% × 200,000 = 1,800 exactly. 26 U.S.C. 3101(b)(2).
    expect(line6).toBe(200000);
    expect(line6 * 9).toBe(1800000);
    expectDollars(g, {
      '/form8959Line1': `450000.00`,
      '/form8959Threshold': `250000.00`,
      '/form8959Line6': `200000.00`,
      '/form8959Line7': `1800.00`,
      '/line17bAdditionalMedicareTax': `1800.00`,
      '/form8959Line19': `7425.00`,
      '/form8959Line21': `6525.00`,
      '/form8959Line22': `900.00`,
      '/form8959Line24': `900.00`,
      '/form8960Line12': `0.00`,
      '/form8960Line17': `0.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `0.00`,
    });
  });

  it(`total tax is $100,454, payments are $102,900, and the refund is $2,446`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/pdfIncludeSchedule8812`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expectDollars(g, {
      '/totalTentativeTax': `98654.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `98654.00`,
      '/line21OfSchedule2': `1800.00`,
      '/totalTax': `100454.00`,
      '/formW2Withholding': `102000.00`,
      '/otherFormWithholding': `900.00`,
      '/totalWithholding': `102900.00`,
      '/totalPayments': `102900.00`,
      '/overpayment': `2446.00`,
      '/balanceDue': `0.00`,
      [`/formW2s/#${profileSPrimaryW2.id}/oasdiWages`]: `300000.00`,
      [`/formW2s/#${profileSPrimaryW2.id}/oasdiWithholding`]: `11439.00`,
      [`/formW2s/#${profileSPrimaryW2.id}/medicareWages`]: `300000.00`,
      [`/formW2s/#${profileSPrimaryW2.id}/medicareWithholding`]: `5250.00`,
      [`/formW2s/#${profileSSpouseW2.id}/oasdiWages`]: `150000.00`,
      [`/formW2s/#${profileSSpouseW2.id}/oasdiWithholding`]: `9300.00`,
      [`/formW2s/#${profileSSpouseW2.id}/medicareWages`]: `150000.00`,
      [`/formW2s/#${profileSSpouseW2.id}/medicareWithholding`]: `2175.00`,
    });
  });

  it(`Florida resident: no state return, and Form 6251, Form 8959, and Schedule 2 print`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS6251`, `IRS8959`, `IRS1040S2`, `IRS8960`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS1040SA`, `IRS1040SB`, `IRS1040S1`, `IRS1040SD`, `PA40`, `IRS1040S8812`, `IRS1040EIC`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileS-complete.json is the persisted profileSFlMfjStandardAmt return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileS-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

// The only submission-blocking facts this return sets true. Form 8995 prints. Submission still stops because
// there is no MeF mapping (/flowKnockoutForm8995WithoutTy2026Template), the same as profile K and #345.
const PROFILE_T_STOPPED = [`/flowKnockoutForm8995WithoutTy2026Template`, `/flowIsKnockedOut`];

describe(`golden end-to-end scenario (synthetic data): profile T, Golden T, Florida MFJ, spouse Schedule C, box 2d, QBI`, () => {
  // Wren Example, born 1981-04-16, and Eden Example, born 1983-12-02. Married filing jointly, both under 65, not
  //   blind. No dependents. Full-year Florida [FL]. Address 123 Example St, Miami, FL 33101. Standard deduction.
  //   SSNs are group 00 (444-00-2013 and 444-00-2014) [SSA]. A 9xx area is not an SSN (Tin.isSSN). The same
  //   group-00 pattern is Golden G, Golden Q, Golden R, and Golden S. There is no child.
  // Primary W-2, Example Bay Payroll LLC. Boxes 1, 3, and 5 $120,000. Box 2 $14,000. Box 4 is 6.2% × 120,000 =
  //   7,440 (26 U.S.C. 3101(a); under the $184,500 wage base). Box 6 is 1.45% × 120,000 = 1,740. This employer
  //   paid under $200,000, so there is no 0.9% [3102].
  // Spouse Schedule C, Example Studio. Gross receipts $40,000. No expenses. Net profit $40,000. One spouse-owned
  //   business on a joint return. 26 U.S.C. 1402(b)(1): Schedule SE line 8a uses only the spouse's own W-2 wages,
  //   and the spouse has none.
  // Form 1099-DIV, Example Dividend Fund, primary. Box 1a $5,000, box 1b $3,000, box 2a $4,000, box 2d $1,000.
  //   Every other dollar box is blank, which the derived facts read as $0. Box 2d is inside box 2a. 26 U.S.C.
  //   1(h)(4), 1(h)(5). Box 2d makes Schedule D required, so line 7b is not checked.
  // Estimated tax payments $8,000. Form 1040 line 26.
  // Spouse Schedule SE, whole dollars. Line 4a = 40,000 × 92.35% = 36,940. 26 U.S.C. 1402(a)(12). Line 9 is the
  //   full $184,500 wage base (SSA; 42 U.S.C. 430). Line 10 = round(36,940 × 12.4%) = round(4,580.56) = 4,581.
  //   Line 11 = round(36,940 × 2.9%) = round(1,071.26) = 1,071. Line 12 = 5,652. Line 13 = 2,826. 26 U.S.C.
  //   1401(a), 1401(b)(1), 164(f).
  // Form 1040: line 1a 120,000; line 3a 3,000; line 3b 5,000; line 7a 4,000 (Schedule D line 16; line 18 is
  //   1,000). Schedule 1 line 3 40,000; line 15 2,826. Total income 169,000. AGI 166,174. Standard deduction
  //   32,200. Rev. Proc. 2025-32 §4.14.
  // QBI = 40,000 − 2,826 = 37,174. Treas. Reg. §1.199A-3(b)(1)(vi). 20% × 37,174 = 7,434.80, which the form
  //   rounds to line 5 $7,435. Taxable income before the deduction is 133,974. Net capital gain for the limit is
  //   qualified dividends 3,000 plus Schedule D line 16 4,000 = 7,000. 26 U.S.C. 199A(a), 199A(e)(1).
  //   20% × (133,974 − 7,000) = 25,394.80, which the form rounds to line 14 $25,395. Line 15 is the smaller,
  //   $7,435. The cite's "line 13" is 2026 draft Form 1040 line 13b. Line 13a is $0. Taxable income 126,539.
  // Schedule D Tax Worksheet is required because line 18 is more than zero. The 2025 worksheet the engine
  //   implements ends at line 47. The cite's lines 42–48 are that worksheet shifted by one, and the cite's tax
  //   lines are shown before whole-dollar rounding. Engine line 41 is $126,539 (the cite's line 42). Engine
  //   lines 42 and 43 are $0 (the cite's lines 43 and 44): the 28% gain is inside ordinary income taxed at 22%,
  //   so none of it is taxed at 28%. 26 U.S.C. 1(h)(1)(F). Engine line 44 is the tax on $120,539, round(15,942.58)
  //   = 15,943. Engine line 45 is 900 + 15,943 = 16,843. Engine line 46 is round(17,262.58) = 17,263. Engine
  //   line 47, Form 1040 line 16, is the smaller, $16,843 (the cite's line 48). Rev. Proc. 2025-32 §4.01 Table 1
  //   and §4.03 ($98,900).
  // Schedule 2 line 4 is $5,652. Total tax 16,843 + 5,652 = 22,495. Payments are line 25a 14,000 plus line 26
  //   8,000 = 22,000. Balance due 495.
  // AMTI is line 1b 126,539 plus the standard-deduction add-back 32,200 = 158,739. The $140,200 MFJ exemption
  //   (Rev. Proc. 2025-32 §4.10) leaves 18,539. Tentative minimum tax is below regular tax, so Form 6251 is not
  //   required. Form 8959 is not required: Medicare wages 120,000 plus Schedule SE line 6 36,940 = 156,940, under
  //   the $250,000 joint threshold. Form 8960 is not required: AGI is under $250,000. 26 U.S.C. 1411(b).
  // Form 2210 line 6 is withholding only, $14,000, so line 7 is 22,495 − 14,000 = 8,495. That is not under
  //   $1,000. 26 U.S.C. 6654(e)(1) subtracts the section 31 withholding credit, not estimated payments. The cite's
  //   "$495 is under $1,000" is the balance due after the $8,000 of estimated payments. Part II is asked. The
  //   prior-year return is also joint, so box E does not apply, and boxes A–D are no. The penalty is not
  //   computed. /flowKnockoutForm2210 stays false.
  const g = graph(profileTFlMfjSpouseScheduleC);
  const expectStoppedOnly = (fg: Fg) => {
    const stopped = new Set(PROFILE_T_STOPPED);
    for (const path of submissionBlockingFacts.filter((p) => !p.includes(`*`) && p !== `/flowIncomplete`)) {
      const r = get(fg, path);
      if (stopped.has(path)) {
        expect(r.complete, path).toBe(true);
        expect(r.get, path).toBe(true);
      } else {
        expect(r.complete && r.get === true, path).toBe(false);
      }
    }
  };

  it(`spouse Schedule C and Schedule SE, and Schedule 1 and Schedule 2`, () => {
    const biz = `/scheduleCBusinesses/#${profileTBusinessId}`;
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `${biz}/businessName`).get).toBe(`Example Studio`);
    expect(get(g, `/flowKnockoutScheduleCSpouseBusiness`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCSpouseBusiness`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleCOutOfScope`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleSEOutOfScope`).get).toBe(false);
    expect(get(g, `/primaryFilerSeTaxApplies`).get).toBe(false);
    expect(get(g, `/secondaryFilerSeTaxApplies`).get).toBe(true);
    expect(get(g, `/livesInCommunityPropertyState`).get).toBe(false);
    expectDollars(g, {
      [`${biz}/line1GrossReceipts`]: `40000.00`,
      [`${biz}/line7GrossIncome`]: `40000.00`,
      [`${biz}/line28`]: `0.00`,
      [`${biz}/netProfitOrLoss`]: `40000.00`,
      '/scheduleCNetProfitOrLoss': `40000.00`,
      '/schedule1Line3': `40000.00`,
      '/secondaryFilerSeNetEarnings': `36940.00`,
      '/secondaryFilerSeRemainingSocialSecurityWageBase': `184500.00`,
      '/secondaryFilerSeSocialSecurityTax': `4581.00`,
      '/secondaryFilerSeMedicareTax': `1071.00`,
      '/secondaryFilerSelfEmploymentTax': `5652.00`,
      '/secondaryFilerDeductibleSelfEmploymentTax': `2826.00`,
      '/primaryFilerSelfEmploymentTax': `0.00`,
      '/selfEmploymentTax': `5652.00`,
      '/deductibleSelfEmploymentTax': `2826.00`,
      '/schedule1Line15': `2826.00`,
      '/schedule2Line4': `5652.00`,
      [`/formW2s/#${profileTW2.id}/oasdiWages`]: `120000.00`,
      [`/formW2s/#${profileTW2.id}/oasdiWithholding`]: `7440.00`,
      [`/formW2s/#${profileTW2.id}/medicareWages`]: `120000.00`,
      [`/formW2s/#${profileTW2.id}/medicareWithholding`]: `1740.00`,
    });
  });

  it(`Form 1040 income, the QBI deduction, and taxable income $126,539`, () => {
    expect(get(g, `/form8995Required`).get).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).complete).toBe(true);
    expect(get(g, `/flowKnockoutQbiAboveThreshold`).get).toBe(false);
    expect(get(g, `/form8995Line1iName`).get).toBe(`Example Studio`);
    expect(get(g, `/form8995Line1iiName`).complete).toBe(false);
    // 37,174 × 20% = 7,434.80. (133,974 − 7,000) × 20% = 25,394.80. The form stores the rounded lines.
    expect((37174 * 20) / 100).toBe(7434.8);
    expect(((133974 - 7000) * 20) / 100).toBe(25394.8);
    expectDollars(g, {
      '/wages': `120000.00`,
      '/qualifiedDividends': `3000.00`,
      '/ordinaryDividends': `5000.00`,
      '/capitalGainsOrLosses': `4000.00`,
      '/totalIncome': `169000.00`,
      '/adjustmentsToIncome': `2826.00`,
      '/agi': `166174.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/schedule1ALine44': `0.00`,
      '/form8995Line1iQbi': `37174.00`,
      '/form8995Line2': `37174.00`,
      '/form8995Line5': `7435.00`,
      '/form8995Line10': `7435.00`,
      '/form8995Line11': `133974.00`,
      '/form8995Line12': `7000.00`,
      '/form8995Line13': `126974.00`,
      '/form8995Line14': `25395.00`,
      '/form8995Line15': `7435.00`,
      '/form8995Line16': `400.00`,
      '/form8995Line17': `7435.00`,
      '/qualifiedBusinessIncomeDeduction': `7435.00`,
      '/taxableIncome': `126539.00`,
    });
    expect(Number(get(g, `/form8995Line5`).get.toString())).toBeLessThan(
      Number(get(g, `/form8995Line14`).get.toString())
    );
  });

  it(`Schedule D line 18 is $1,000 and the Schedule D Tax Worksheet line 47 tax is $16,843`, () => {
    const dividendPath = `/dividendReports/#${profileTDividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Dividend Fund`);
    expect(get(g, `/requiresScheduleD`).get).toBe(true);
    expect(get(g, `/capitalGainDistributionsWithoutScheduleD`).get).toBe(false);
    expect(get(g, `/scheduleDLine17Yes`).get).toBe(true);
    expect(get(g, `/scheduleDLine20No`).get).toBe(true);
    expect(get(g, `/usesScheduleDTaxWorksheet`).get).toBe(true);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(false);
    expect(get(g, `/flowKnockoutCollectibles`).get).toBe(false);
    expect(get(g, `/flowKnockoutCollectibles28RateGainNetting`).complete).toBe(true);
    expect(get(g, `/flowKnockoutCollectibles28RateGainNetting`).get).toBe(false);
    // Rev. Proc. 2025-32 §4.01 Table 1: $11,600 + 22% × (120,539 − 100,800) = 15,942.58.
    // $11,600 + 22% × (126,539 − 100,800) = 17,262.58. The worksheet stores those taxes in whole dollars.
    const taxOnLine21Cents = 11600 * 100 + (120539 - 100800) * 22;
    const taxOnLine1Cents = 11600 * 100 + (126539 - 100800) * 22;
    expect(taxOnLine21Cents).toBe(1594258);
    expect(taxOnLine1Cents).toBe(1726258);
    expectDollars(g, {
      [`${dividendPath}/ordinaryDividends`]: `5000.00`,
      [`${dividendPath}/qualifiedDividends`]: `3000.00`,
      [`${dividendPath}/capitalGainDistributions`]: `4000.00`,
      [`${dividendPath}/collectibles28RateGain`]: `1000.00`,
      '/scheduleDLine13': `4000.00`,
      '/scheduleDLine15': `4000.00`,
      '/scheduleDLine16': `4000.00`,
      '/scheduleDLine18': `1000.00`,
      '/scheduleDLine19': `0.00`,
      '/schDTaxWsLine10': `7000.00`,
      '/schDTaxWsLine11': `1000.00`,
      '/schDTaxWsLine12': `1000.00`,
      '/schDTaxWsLine13': `6000.00`,
      '/schDTaxWsLine14': `120539.00`,
      '/schDTaxWsLine15': `98900.00`,
      '/schDTaxWsLine16': `98900.00`,
      '/schDTaxWsLine17': `98900.00`,
      '/schDTaxWsLine18': `119539.00`,
      '/schDTaxWsLine20': `120539.00`,
      '/schDTaxWsLine21': `120539.00`,
      '/schDTaxWsLine22': `0.00`,
      '/schDTaxWsLine23': `6000.00`,
      '/schDTaxWsLine30': `6000.00`,
      '/schDTaxWsLine31': `900.00`,
      '/schDTaxWsLine33': `0.00`,
      // Cite line 42 is this line. Cite lines 43 and 44 are lines 42 and 43, both $0.
      '/schDTaxWsLine41': `126539.00`,
      '/schDTaxWsLine42': `0.00`,
      '/schDTaxWsLine43': `0.00`,
      '/schDTaxWsLine44': `15943.00`,
      '/schDTaxWsLine45': `16843.00`,
      '/schDTaxWsLine46': `17263.00`,
      '/schDTaxWsLine47': `16843.00`,
      '/tentativeTaxFromTaxableIncome': `16843.00`,
    });
  });

  it(`total tax is $22,495, payments are $22,000, and the balance due is $495`, () => {
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/hasForeignAccounts`).get).toBe(false);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/form2210AskPartII`).get).toBe(true);
    expect(get(g, `/form2210ShowIrsWillBillNote`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expectDollars(g, {
      '/form6251Line1b': `126539.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line4': `158739.00`,
      '/form6251Line5': `140200.00`,
      '/form6251Line6': `18539.00`,
      '/amt': `0.00`,
      '/form8959Line1': `120000.00`,
      '/form8959Line13': `36940.00`,
      '/form8959Line18': `0.00`,
      '/totalTentativeTax': `16843.00`,
      '/nonRefundableCredits': `0.00`,
      '/line21OfSchedule2': `5652.00`,
      '/totalTax': `22495.00`,
      '/formW2Withholding': `14000.00`,
      '/estimatedAndFromLastYear': `8000.00`,
      '/totalPayments': `22000.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `495.00`,
      '/form2210Line4': `22495.00`,
      '/form2210Line6': `14000.00`,
      '/form2210Line7': `8495.00`,
    });
    expect(Number(get(g, `/form8959Line1`).get.toString()) + Number(get(g, `/form8959Line13`).get.toString())).toBe(
      156940
    );
  });

  it(`Florida resident: no state return, and Schedule C, the spouse Schedule SE, Schedule D, Schedule B, Schedules 1 and 2, and Form 8995 print`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(true);
    for (const form of [`IRS1040`, `IRS1040S1`, `IRS1040S2`, `IRS1040SB`, `IRS1040SD`, `IRS1040SSESPOUSE`, `IRS8995`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS1040SSE`, `IRS6251`, `IRS8959`, `IRS8960`, `IRS1040SA`, `PA40`, `IRS1040S8812`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
  });

  it(`golden-profileT-complete.json is the persisted profileTFlMfjSpouseScheduleC return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileT-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`Form 8995 is the only stop`, () => {
    expect(get(g, `/flowKnockoutForm8995WithoutTy2026Template`).get).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(true);
    expectStoppedOnly(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile U, Golden U, Florida single, Form 6251 Part III and Form 8960`, () => {
  // Marlow Example, born 1986-08-09. Single, under 65, not blind. No dependents. Full-year Florida [FL]. Address 123
  //   Example St, Miami, FL 33101. Standard deduction. SSN is group 00 (444-00-2015) [SSA]. A 9xx area is not an SSN
  //   (Tin.isSSN). The same group-00 pattern is Golden G, Golden Q, Golden R, Golden S, and Golden T. There is no
  //   child.
  // One W-2, Example Palm Payroll LLC. Boxes 1 and 5 $200,000. Box 3 $184,500, the OASDI wage base. Box 2 $48,000.
  //   Box 4 is 6.2% × 184,500 = 11,439 (26 U.S.C. 3101(a)). Box 6 is 1.45% × 200,000 = 2,900. Medicare wages are not
  //   over $200,000, so there is no 0.9% [3101] [3102].
  // Form 1099-DIV, Example Income Fund. Box 1a $20,000, box 1b $20,000, box 2a $10,000, box 12 $50,000, box 13
  //   $50,000. Every other dollar box is blank. Box 13 is included in box 12. 1099-DIV instructions, boxes 12-13.
  //   26 U.S.C. 852(b)(5)(B): an exempt-interest dividend is interest excludable under §103(a). Form 1040 line 2a is
  //   box 12. It is not in total income or AGI. Box 2a alone does not require Schedule D (no box 2b or box 2d).
  //   Form 1040 instr. (2025) line 7a Exception 1: the distributions go on line 7a and line 7b is checked.
  //   Ordinary dividends are over $1,500, so Schedule B is required.
  // Form 1040: line 1a 200,000; line 2a 50,000; line 3a 20,000; line 3b 20,000; line 7a 10,000. Total income and AGI
  //   230,000. Line 12e standard deduction 16,100. Rev. Proc. 2025-32 §4.14(1), PDF p. 18: unmarried individuals
  //   (other than surviving spouses and heads of households) $16,100. Neither 65 or older nor blind. Line 15 taxable
  //   income 213,900.
  // Line 16, QDCG worksheet [GI p. 38]. Line 4 is 30,000 (20,000 + 10,000). Line 5 is 183,900. The cite's "Line 7
  //   (0% amount) is $0" is the amount taxed at 0%, which that worksheet calls line 9. Line 7 is the smaller of
  //   line 1 and line 6, $49,450. Line 5 is over that, so line 9 is $0. Rev. Proc. 2025-32 §4.03, PDF p. 13: single
  //   maximum zero rate amount $49,450. Ordinary tax on line 5, §4.01 Table 3: $17,966 + 24% × (183,900 − 105,700)
  //   = $17,966 + 24% × $78,200 = $36,734 (worksheet line 22). 15% of the $30,000 on line 17 is $4,500 (line 18).
  //   Line 23 is $41,234. Regular-table tax on line 1, §4.01 Table 3: $41,024 + 32% × (213,900 − 201,775) = $44,904
  //   (worksheet line 24). Line 25, Form 1040 line 16, is the smaller, $41,234.
  // Form 6251 [6251] [55]. The cite's "line 1 $213,900" is the amount that enters AMTI. On the 2026 draft that
  //   amount is line 1b, not line 1a. Line 1a is Form 1040 line 14 minus Schedule 1-A line 43 = 16,100. Line 1b =
  //   AGI − line 1a = 230,000 − 16,100 = 213,900. Line 2a is the standard deduction, $16,100. IRC §56(b)(1)(E).
  //   Line 2g is box 13, $50,000. 26 U.S.C. 57(a)(5). Line 4 AMTI = 213,900 + 16,100 + 50,000 = 280,000. That is
  //   under the unmarried phaseout threshold $500,000 [RP p. 17 §4.10], so line 5 is the full exemption $90,100
  //   [RP p. 16 §4.10]. Line 6 = 189,900. Qualified dividends are on line 3a and capital gain distributions are on
  //   line 7a, so Part III is used. 26 U.S.C. 55(b)(3). Line 12 = 189,900. Lines 13, 15, and 16 = 30,000. Line 14
  //   is Schedule D line 19, $0. Line 17 = 159,900. Line 18 = 26% × 159,900 = 41,574 (under the $244,500 breakpoint,
  //   [RP p. 16 §4.10]). Line 19 = 49,450 [RP §4.03]. Line 20 = 183,900. Lines 21 and 23 = 0. The cite's line 26 is
  //   line 21; the draft says line 26 is the amount from line 21, and there is no separate fact. Lines 22 and 24 =
  //   30,000. Line 25 = 545,500 [RP §4.03]. Lines 27 and 28 = 183,900. Line 29 = 361,600. Line 30 = 30,000. Line 31
  //   = 15% × 30,000 = 4,500. Line 32 = 30,000. Lines 33 and 34 = 0. Line 35 = 189,900. Lines 36 and 37 = 0; the
  //   draft skips lines 35-37 when line 14 is zero. Line 38 = 41,574 + 4,500 = 46,074. Line 39 = 26% × 189,900 =
  //   49,374, which is what line 7 would be if Part III were skipped. That guard AMT would be 49,374 − 41,234 =
  //   8,140. Line 40 is the smaller of line 38 and line 39, $46,074, and that is line 7 and line 9. Line 10 is the
  //   regular tax $41,234. Line 11 AMT = 46,074 − 41,234 = 4,840. That is Schedule 2 line 2. The cite's "Sch 2
  //   line 1" is this draft's line 2 (line 1z is $0). Who Must File item 1 is met, so Form 6251 is attached.
  // Form 8960 [1411]. Line 2 is ordinary dividends $20,000. Line 5a is the capital gain $10,000. Lines 8 and 12 are
  //   $30,000. Exempt-interest dividends are not net investment income: §1411(c)(1)(A)(i) reaches gross-income
  //   dividends, and §852(b)(5)(B) treats an exempt-interest dividend as interest excludable under §103. Line 13
  //   MAGI is $230,000. Line 14 is the single threshold $200,000. Lines 15 and 16 are $30,000. Line 17 is 3.8% ×
  //   30,000 = $1,140. Schedule 2 line 6.
  // Form 8959 is not required. Medicare wages of $200,000 are not over the $200,000 threshold, and box 6 is exactly
  //   1.45%, so lines 12, 18, and 24 are $0. The form is omitted.
  // Form 1040 line 18 = 41,234 + 4,840 = 46,074. Line 23 = 1,140. Line 24 total tax = 47,214. Line 25a = 48,000.
  //   Line 34 refund = 786. The overpayment is over $0, so Form 2210 is not filed. No Florida return [FL].
  const g = graph(profileUFlSingleAmtPartIii);

  it(`Form 1040 income, the standard deduction, and taxable income $213,900`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForOrdinaryDividends`).get).toBe(true);
    expect(get(g, `/hasForeignAccounts`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/capitalGainDistributionsWithoutScheduleD`).get).toBe(true);
    expect(get(g, `/capitalGainsScheduleDNotRequired`).get).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondDividendsExceedBox12`).get).toBe(false);
    const dividendPath = `/dividendReports/#${profileUDividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Income Fund`);
    expectDollars(g, {
      '/wages': `200000.00`,
      '/taxExemptInterest': `50000.00`,
      '/interestIncome': `0.00`,
      '/qualifiedDividends': `20000.00`,
      '/ordinaryDividends': `20000.00`,
      '/capitalGainsOrLosses': `10000.00`,
      [`${dividendPath}/ordinaryDividends`]: `20000.00`,
      [`${dividendPath}/qualifiedDividends`]: `20000.00`,
      [`${dividendPath}/capitalGainDistributions`]: `10000.00`,
      [`${dividendPath}/exemptInterestDividends`]: `50000.00`,
      [`${dividendPath}/specifiedPrivateActivityBondInterestDividends`]: `50000.00`,
      '/totalIncome': `230000.00`,
      '/agi': `230000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `16100.00`,
      '/taxableIncome': `213900.00`,
      [`/formW2s/#${profileUW2.id}/oasdiWages`]: `184500.00`,
      [`/formW2s/#${profileUW2.id}/oasdiWithholding`]: `11439.00`,
      [`/formW2s/#${profileUW2.id}/medicareWages`]: `200000.00`,
      [`/formW2s/#${profileUW2.id}/medicareWithholding`]: `2900.00`,
    });
  });

  it(`the QDCG worksheet line 25 tax is $41,234, under the $44,904 regular-table tax`, () => {
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(true);
    expect(get(g, `/usesScheduleDTaxWorksheet`).get).toBe(false);
    // [RP] §4.01 Table 3. 17,966 + 24% × (183,900 − 105,700) = 36,734 exactly.
    const ordinaryOnLine5 = 17966 * 100 + (183900 - 105700) * 24;
    expect(ordinaryOnLine5).toBe(3673400);
    // [RP] §4.01 Table 3. 41,024 + 32% × (213,900 − 201,775) = 44,904 exactly.
    const regularOnLine1 = 41024 * 100 + (213900 - 201775) * 32;
    expect(regularOnLine1).toBe(4490400);
    expectDollars(g, {
      '/qdcgLine1': `213900.00`,
      '/qdcgLine2': `20000.00`,
      '/qdcgLine3': `10000.00`,
      '/qdcgLine4': `30000.00`,
      '/qdcgLine5': `183900.00`,
      '/qdcgLine6': `49450.00`,
      // Cite "Line 7 (0% amount)" is line 9. Line 7 is the smaller of line 1 and the $49,450 zero-rate amount.
      '/qdcgLine7': `49450.00`,
      '/qdcgLine8': `49450.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine10': `30000.00`,
      '/qdcgLine11': `0.00`,
      '/qdcgLine12': `30000.00`,
      '/qdcgLine13': `545500.00`,
      '/qdcgLine17': `30000.00`,
      '/qdcgLine18': `4500.00`,
      '/qdcgLine21': `0.00`,
      '/qdcgLine22': `36734.00`,
      '/qdcgLine23': `41234.00`,
      '/qdcgLine24': `44904.00`,
      '/qdcgLine25': `41234.00`,
      '/taxOnTaxableIncomeRegularRates': `44904.00`,
      '/tentativeTaxFromTaxableIncome': `41234.00`,
    });
  });

  it(`Form 6251 Part III line 11 alternative minimum tax is $4,840`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line17 = Number(get(g, `/form6251Line17`).get.toString());
    // 26% × 159,900 = 41,574 exactly. [6251] line 18; [55]; [RP p. 16] breakpoint $244,500.
    expect(line17).toBe(159900);
    expect(line17 * 26).toBe(4157400);
    const line12 = Number(get(g, `/form6251Line12`).get.toString());
    // If Part III were skipped, line 7 would be 26% × 189,900 = 49,374, and AMT would be 49,374 − 41,234 = 8,140.
    expect(line12).toBe(189900);
    expect(line12 * 26).toBe(4937400);
    expect(49374 - 41234).toBe(8140);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      // Cite "line 1 $213,900" is draft line 1b. Line 1a is the $16,100 standard deduction.
      '/form6251Line1a': `16100.00`,
      '/form6251Line1b': `213900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `50000.00`,
      '/form6251Line4': `280000.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `189900.00`,
      '/form6251Line12': `189900.00`,
      '/form6251Line13': `30000.00`,
      '/form6251Line14': `0.00`,
      '/form6251Line15': `30000.00`,
      '/form6251Line16': `30000.00`,
      '/form6251Line17': `159900.00`,
      '/form6251Line18': `41574.00`,
      '/form6251Line19': `49450.00`,
      '/form6251Line20': `183900.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `30000.00`,
      '/form6251Line23': `0.00`,
      '/form6251Line24': `30000.00`,
      '/form6251Line25': `545500.00`,
      '/form6251Line27': `183900.00`,
      '/form6251Line28': `183900.00`,
      '/form6251Line29': `361600.00`,
      '/form6251Line30': `30000.00`,
      '/form6251Line31': `4500.00`,
      '/form6251Line32': `30000.00`,
      '/form6251Line33': `0.00`,
      '/form6251Line34': `0.00`,
      '/form6251Line35': `189900.00`,
      '/form6251Line36': `0.00`,
      '/form6251Line37': `0.00`,
      '/form6251Line38': `46074.00`,
      '/form6251Line39': `49374.00`,
      '/form6251Line40': `46074.00`,
      '/form6251Line7': `46074.00`,
      '/form6251Line9': `46074.00`,
      '/form6251Line10': `41234.00`,
      '/amt': `4840.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `4840.00`,
      '/totalAdditionalTaxesOwed': `4840.00`,
    });
  });

  it(`Form 8960 line 17 is $1,140 and Form 8959 is omitted`, () => {
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(
      get(g, pdfIncludeWhen(`IRS8959`) as string).complete && get(g, pdfIncludeWhen(`IRS8959`) as string).get
    ).toBe(false);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    // 3.8% × 30,000 = 1,140 exactly. 26 U.S.C. 1411(a)(1).
    expect(nii).toBe(30000);
    expect(nii * 38).toBe(1140000);
    expectDollars(g, {
      '/form8960Line1': `0.00`,
      '/form8960Line2': `20000.00`,
      '/form8960Line5a': `10000.00`,
      '/form8960Line8': `30000.00`,
      '/form8960Line12': `30000.00`,
      '/form8960Line13': `230000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `30000.00`,
      '/form8960Line16': `30000.00`,
      '/form8960Line17': `1140.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `1140.00`,
      '/form8959Line1': `200000.00`,
      '/form8959Threshold': `200000.00`,
      '/form8959Line6': `0.00`,
      '/form8959Line7': `0.00`,
      '/form8959Line12': `0.00`,
      '/form8959Line18': `0.00`,
      '/form8959Line24': `0.00`,
    });
  });

  it(`total tax is $47,214, withholding is $48,000, and the refund is $786`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `46074.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `46074.00`,
      '/line21OfSchedule2': `1140.00`,
      '/totalTax': `47214.00`,
      '/formW2Withholding': `48000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `48000.00`,
      '/totalPayments': `48000.00`,
      '/overpayment': `786.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`Florida resident: no state return, and Schedule B, Schedule 2, Form 6251, and Form 8960 print`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS6251`, `IRS8960`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS1040SA`, `IRS1040S1`, `IRS1040SD`, `IRS8959`, `PA40`, `IRS1040S8812`, `IRS1040EIC`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileU-complete.json is the persisted profileUFlSingleAmtPartIii return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileU-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile V, Golden V, PA to FL part-year, wages only`, () => {
  // Jules Example, born 1989-03-22. Single, under 65, not blind. No dependents. Moved PA → FL; the move date
  //   2026-07-01 is the first day in Florida, so the PA residency period is 01/01/2026–06/30/2026. Address 123
  //   Example St, Tampa, FL 33602 (the year-end home). SSN is the cite's 444-00-2016, group 00 [SSA]. No Form
  //   1099-INT. PA-40 IN (2025) p. 31 requires PA Schedule A when PA-taxable interest is not the federal amount,
  //   and this tool does not produce that schedule.
  // W-2 #1, Example Keystone Staffing, January–June. Boxes 1, 3, and 5 $40,000. Box 2 $4,500. Box 15 PA. Box 16
  //   $40,000. Box 17 $1,200. Box 4 is 6.2% × 40,000 = 2,480 (26 U.S.C. 3101(a)). Box 6 is 1.45% × 40,000 = 580
  //   (26 U.S.C. 3101(b)(1)). The cite names boxes 1, 3, and 5; boxes 4 and 6 are those statutory shares.
  // W-2 #2, Example Gulf Payroll LLC, July–December, work done in Florida. Boxes 1, 3, and 5 $45,000. Box 2
  //   $5,600. No box 15, 16, or 17. Box 4 is 6.2% × 45,000 = 2,790. Box 6 is 1.45% × 45,000 = 652.50. The filer
  //   allocates $0 to the PA residency period and answers no to PA-source pay while not a PA resident. PA-40 IN
  //   (2025) p. 43.
  // Form 1040: line 1z $85,000. No interest, so line 2b is $0 and Schedule B is not required (interest is not over
  //   $1,500). Line 9 and line 11 AGI $85,000. Line 12e standard deduction $16,100. Rev. Proc. 2025-32 §4.14(1),
  //   PDF p. 18: unmarried individuals (other than surviving spouses and heads of households) $16,100. Line 15
  //   taxable income $68,900.
  // Line 16, Tax Table. Instructions for Form 1040 (2025) p. 36: taxable income under $100,000 uses the Tax Table.
  //   p. 69: the tax is the tax on the row midpoint. Row $68,900–$68,950, midpoint $68,925. Rev. Proc. 2025-32
  //   §4.01 Table 3, PDF p. 11: $5,800 plus 22% of the excess over $50,400. $5,800 + 22% × ($68,925 − $50,400) =
  //   $5,800 + 22% × $18,525 = $5,800 + $4,075.50 = $9,875.50, which rounds to $9,876.
  // Line 24 is $9,876. Line 25a is $4,500 + $5,600 = $10,100. Line 34 refund is $224. The result is a refund, so
  //   Form 2210 is not filed. No Form 8959: Medicare wages $85,000 are under $200,000. No Form 6251 is required:
  //   AMTI is AGI $85,000, under the $90,100 unmarried exemption. Rev. Proc. 2025-32 §4.10, PDF p. 16.
  // PA-40. Oval (P). Dates 01/01 through 06/30. PA-40 IN (2025) p. 6. Line 1a is the PA W-2's box 16, $40,000. The
  //   FL W-2's PA compensation is the residency-period allocation, $0. Line 2 is $0 (no interest). Line 11 is
  //   $40,000. Line 12 is 40,000 × 307/10000 = $1,228.00. 72 P.S. §7302; PA-40 IN (2025) p. 21, LINE 12. Line 13 is
  //   box 17, $1,200. Line 26 and line 28 tax due are $28.00. Schedule SP does not apply: eligibility income is far
  //   over the unmarried table. No estimated-tax penalty.
  const g = graph(profileVPaToFlWages);

  it(`Form 1040 wages, the standard deduction, taxable income $68,900, and tax $9,876`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(false);
    // [RP] §4.01 Table 3. 5,800 + 22% × (68,925 − 50,400) = 9,875.50, which rounds to 9,876.
    const midpoint = 68925;
    const unrounded = 5800 * 100 + (midpoint - 50400) * 22;
    expect(unrounded).toBe(987550);
    expect(Math.round(unrounded / 100)).toBe(9876);
    expectDollars(g, {
      '/wages': `85000.00`,
      '/employerIncomeSubtotal': `85000.00`,
      '/interestIncome': `0.00`,
      '/totalIncome': `85000.00`,
      '/agi': `85000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `16100.00`,
      '/taxableIncome': `68900.00`,
      '/tentativeTaxFromTaxableIncome': `9876.00`,
      [`/formW2s/#${profileVPaW2.id}/oasdiWages`]: `40000.00`,
      [`/formW2s/#${profileVPaW2.id}/oasdiWithholding`]: `2480.00`,
      [`/formW2s/#${profileVPaW2.id}/medicareWages`]: `40000.00`,
      [`/formW2s/#${profileVPaW2.id}/medicareWithholding`]: `580.00`,
      [`/formW2s/#${profileVPaW2.id}/stateWages`]: `40000.00`,
      [`/formW2s/#${profileVPaW2.id}/stateWithholding`]: `1200.00`,
      [`/formW2s/#${profileVFlW2.id}/oasdiWages`]: `45000.00`,
      [`/formW2s/#${profileVFlW2.id}/oasdiWithholding`]: `2790.00`,
      [`/formW2s/#${profileVFlW2.id}/medicareWages`]: `45000.00`,
      // 1.45% × 45,000 = 652.50. The derived box 6 rounds half-up to a whole dollar, so it is 653.
      [`/formW2s/#${profileVFlW2.id}/medicareWithholding`]: `653.00`,
    });
    expect(get(g, `/formW2s/#${profileVFlW2.id}/writableStateWages` as string).complete).toBe(false);
    expect(get(g, `/formW2s/#${profileVFlW2.id}/writableStateWithholding` as string).complete).toBe(false);
  });

  it(`total tax is $9,876, withholding is $10,100, and the refund is $224`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `9876.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `9876.00`,
      '/totalTax': `9876.00`,
      '/formW2Withholding': `10100.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `10100.00`,
      '/totalPayments': `10100.00`,
      '/overpayment': `224.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 11 is $40,000, line 12 is $1,228.00, and tax due is $28.00`, () => {
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(true);
    expect(get(g, `/paPartYearMovedOut`).get).toBe(true);
    expect(get(g, `/paPartYearMoveDate`).get.toString()).toBe(`2026-07-01`);
    expect(get(g, `/paSchoolCode`).get).toBe(`99999`);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleA`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaPartYear`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaPartYear`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaNonresidentPaSourcePay`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaNonresidentPaSourcePay`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(40000);
    // 72 P.S. §7302; [PA] p. 21, LINE 12. 40,000 × 307/10000 = 1,228.00 exactly.
    expect((line11 * 307) / 10000).toBe(1228);
    expectDollars(g, {
      [`/formW2s/#${profileVPaW2.id}/paCompensation`]: `40000.00`,
      [`/formW2s/#${profileVFlW2.id}/paCompensation`]: `0.00`,
      '/paLine1a': `40000.00`,
      '/paLine1c': `40000.00`,
      '/paLine2': `0.00`,
      '/paLine9': `40000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `40000.00`,
      '/paLine12': `1228.00`,
      '/paLine13': `1200.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `1200.00`,
      '/paLine26': `28.00`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `1228.00`,
      '/stateAmountOwed': `28.00`,
      '/stateRefund': `0.00`,
    });
  });

  it(`Form 1040 and the PA-40 are in the package`, () => {
    for (const form of [`IRS1040`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS1040SB`, `IRS1040SD`, `IRS6251`, `IRS8959`, `IRS8960`, `IRS1040S1`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
  });

  it(`golden-profileV-complete.json is the persisted profileVPaToFlWages return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileV-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile W, Golden W, full-year AZ, MFJ, two W-2s, Form 140`, () => {
  // Indy Example, born 1985-04-18, and Jules Example, born 1987-10-03. Married filing jointly, both under 65, not
  //   blind. No dependents. Both lived in Arizona all year [AZ]. Address 123 Example St, Phoenix, AZ 85004. Standard
  //   deduction. SSNs are group 00 (444-00-2017 and 444-00-2018) [SSA], the next pair after Golden V. A 9xx area is
  //   not an SSN (Tin.isSSN). There is no child.
  // Two W-2s, box 15 Arizona. Indy, Example Sonoran Payroll LLC: boxes 1, 3, and 5 $70,000; box 2 $5,800; box 16
  //   $70,000; box 17 $1,300. Jules, Example Canyon Payroll LLC: boxes 1, 3, and 5 $45,000; box 2 $3,700; box 16
  //   $45,000; box 17 $800. Box 4 is 6.2% of box 3 and box 6 is 1.45% of box 5 (26 U.S.C. 3101(a), 3101(b)(1)).
  //   Neither employer paid over $200,000, so there is no 0.9% [3102]. Indy: box 4 $4,340, box 6 $1,015. Jules:
  //   box 4 $2,790, box 6 $652.50.
  // Form 1040: line 1z, line 9, and line 11 are 70,000 + 45,000 = 115,000. Line 12e standard deduction 32,200.
  //   Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Married Individuals Filing Joint Returns and Surviving Spouses
  //   ... $32,200". Neither spouse is 65 or older or blind. Line 15 taxable income 82,800.
  // Line 16, Tax Table [GI p. 36]. The $82,800–$82,850 row's midpoint is $82,825. [RP] §4.01 Table 1 (joint): 10%
  //   to $24,800, then "Over $24,800 but not over $100,800 $2,480 plus 12% of the excess over $24,800".
  //   2,480 + 12% × (82,825 − 24,800) = 2,480 + 12% × 58,025 = 2,480 + 6,963 = 9,443.
  // Line 24 total tax 9,443. Line 25a is 5,800 + 3,700 = 9,500. Line 34 refund is 9,500 − 9,443 = 57.
  // Form 140 [AZ]. Line 12 and line 42 are federal AGI, 115,000. Line 43 is 32,200. Line 45 is 82,800. Line 46 is
  //   82,800 × 2.5% = 2,070 exactly. Credits are $0, so line 52 equals line 46. Line 53 is 1,300 + 800 = 2,100.
  //   Refund is 2,100 − 2,070 = 30.
  const g = graph(profileWAzMfjW2);
  const azKnockouts = [
    `/flowKnockoutAzPartYearOrNonresident`,
    `/flowKnockoutAzW2NotArizona`,
    `/flowKnockoutAzOtherFederalIncome`,
    `/flowKnockoutAzDependentsOrQualifyingPerson`,
    `/flowKnockoutAzAgeOrBlind`,
    `/flowKnockoutAzItemizedDeductions`,
    `/flowKnockoutAzCharitableContributions`,
    `/flowKnockoutAzLowIncomeCredit`,
    `/flowKnockoutAzSchedule1A`,
    `/flowKnockoutAzFilingStatus`,
  ];

  it(`Form 1040 wages, the standard deduction, and the Tax Table tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(82800);
    // [RP] §4.01 Table 1. Midpoint $82,825. 2,480 + 12% × 58,025 = 9,443 exactly.
    const midpoint = Number(get(g, `/roundedTaxableIncome`).get.toString());
    expect(midpoint).toBe(82825);
    const taxCents = 2480 * 100 + (midpoint - 24800) * 12;
    expect(taxCents).toBe(944300);
    expectDollars(g, {
      '/wages': `115000.00`,
      '/employerIncomeSubtotal': `115000.00`,
      '/totalIncome': `115000.00`,
      '/agi': `115000.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `32200.00`,
      '/taxableIncome': `82800.00`,
      '/roundedTaxableIncome': `82825.00`,
      '/tentativeTaxFromTaxableIncome': `9443.00`,
      [`/formW2s/#${profileWPrimaryW2.id}/oasdiWages`]: `70000.00`,
      [`/formW2s/#${profileWPrimaryW2.id}/oasdiWithholding`]: `4340.00`,
      [`/formW2s/#${profileWPrimaryW2.id}/medicareWages`]: `70000.00`,
      [`/formW2s/#${profileWPrimaryW2.id}/medicareWithholding`]: `1015.00`,
      [`/formW2s/#${profileWSpouseW2.id}/oasdiWages`]: `45000.00`,
      [`/formW2s/#${profileWSpouseW2.id}/oasdiWithholding`]: `2790.00`,
      [`/formW2s/#${profileWSpouseW2.id}/medicareWages`]: `45000.00`,
      // Writable box 6 is the exact 1.45%, $652.50. The derived box 6 rounds half up to a whole dollar.
      [`/formW2s/#${profileWSpouseW2.id}/medicareWithholding`]: `653.00`,
    });
  });

  it(`total tax is $9,443, withholding is $9,500, and the refund is $57`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/amt': `0.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `9443.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `9443.00`,
      '/formW2Withholding': `9500.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `9500.00`,
      '/totalPayments': `9500.00`,
      '/overpayment': `57.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`Form 140 tax is $2,070, withholding is $2,100, and the refund is $30`, () => {
    expect(get(g, `/livedInAz`).get).toBe(true);
    expect(get(g, `/stateReturnIsAz`).get).toBe(true);
    expect(get(g, `/stateReturnComputed`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(false);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS1040`) as string).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`AZ140`) as string).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`PA40`) as string).complete && get(g, pdfIncludeWhen(`PA40`) as string).get).toBe(
      false
    );
    const line45 = Number(get(g, `/azLine45`).get.toString());
    expect(line45).toBe(82800);
    // [AZ] line 46. 82,800 × 0.025 = 2,070 exactly, so the half-up dollar is 2,070.
    expect(line45 * 25).toBe(2070000);
    for (const k of azKnockouts) {
      expect(get(g, k).complete, k).toBe(true);
      expect(get(g, k).get, k).toBe(false);
    }
    expectDollars(g, {
      '/azLine12': `115000.00`,
      '/azLine42': `115000.00`,
      '/azLine43': `32200.00`,
      '/azLine44': `0.00`,
      '/azLine45': `82800.00`,
      '/azLine46': `2070.00`,
      '/azLine48': `2070.00`,
      '/azLine52': `2070.00`,
      '/azLine53': `2100.00`,
      '/azLine59': `2100.00`,
      '/azLine60': `0.00`,
      '/azLine61': `30.00`,
      '/azRefund': `30.00`,
      '/azAmountOwed': `0.00`,
      '/stateTaxLiability': `2070.00`,
      '/stateTaxWithheld': `2100.00`,
      '/stateRefund': `30.00`,
      '/stateAmountOwed': `0.00`,
    });
  });

  it(`golden-profileW-complete.json is the persisted profileWAzMfjW2 return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileW-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile X, Golden X, full-year PA, MFJ, Form 8959`, () => {
  // Kerry Example, born 1986-02-14, and Shannon Example, born 1988-09-27. Married filing jointly, both under 65, not
  //   blind. No dependents. Full-year Pennsylvania [PA] [TRC]. Address 123 Example St, Harrisburg, PA 17101. School
  //   code 22275 (Harrisburg City, PA-40 IN (2025) pp. 46-47). Standard deduction. No interest, no dividends, no
  //   sales. SSNs are the cite's 444-00-2019 and 444-00-2020, group 00 [SSA], the next pair after Golden W. A 9xx
  //   area is not an SSN (Tin.isSSN). There is no child.
  // Two W-2s, box 15 Pennsylvania. Kerry, Example Keystone Payroll LLC: boxes 1, 3, 5, and 16 $180,000; box 2
  //   $31,000; box 4 $11,160; box 6 $2,610; box 17 $5,500. Shannon, Example Susquehanna Payroll LLC: boxes 1, 3, 5,
  //   and 16 $120,000; box 2 $19,000; box 4 $7,440; box 6 $1,740; box 17 $3,700. Box 4 is 6.2% of box 3 (26 U.S.C.
  //   3101(a)). Box 6 is 1.45% of box 5 [3101 (b)(1)]. Neither employer paid over $200,000, so box 6 has no 0.9%
  //   [3102 (f)(1)].
  // Form 1040: line 1a, line 9, and line 11 are 180,000 + 120,000 = 300,000. Line 12e standard deduction 32,200.
  //   Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Married Individuals Filing Joint Returns and Surviving Spouses
  //   ... $32,200" (/MFJStandardDeduction). Neither spouse is 65 or older or blind. Line 15 taxable income 267,800.
  // Line 16, Tax Computation Worksheet [GI p. 36]. Taxable income is over $100,000. [RP] §4.01 Table 1 (joint):
  //   "Over $211,400 but not over $403,550 $35,932 plus 24% of the excess over $211,400".
  //   35,932 + 24% × (267,800 − 211,400) = 35,932 + 24% × 56,400 = 35,932 + 13,536 = 49,468.
  //   The same figure is 267,800 × 24% − 14,804 = 64,272 − 14,804 = 49,468.
  // Form 8959 [3101]. f8959 (2026) line 4 is lines 1 through 3, $300,000. Line 5 is the filing-status threshold,
  //   $250,000 for a joint return (26 U.S.C. 3101(b)(2), 1401(b)(2); /form8959Threshold). Line 6 is line 4 minus
  //   line 5, $50,000. Line 7 is 50,000 × 0.9% = $450. Line 12 is $450 and goes to Schedule 2 line 17b. There is no
  //   self-employment income, so line 18 is $0 and Schedule 2 line 11 is $0. The cite writes "5 = 4 = $300,000" and
  //   "6 $250,000" and "18 $450" and "Schedule 2 line 11 $450". Those labels do not match this draft: line 5 is the
  //   threshold, line 6 is the excess, line 18 is the self-employment tax, and Schedule 2 line 11 is that
  //   self-employment tax. The $450 wage tax is line 7, line 12, and Schedule 2 line 17b. Line 19 is 2,610 + 1,740 =
  //   4,350. Line 20 is 300,000. Line 21 is 300,000 × 1.45% = 4,350. Line 22 and line 24 are $0.
  // Schedule 2 line 21 and Form 1040 line 23 are $450. Line 24 total tax is 49,468 + 450 = 49,918. Line 25a and
  //   line 33 are 31,000 + 19,000 = 50,000. Line 34 refund is 82.
  // Form 6251. The cite's "line 1 $267,800" is draft line 1b. Line 2a is the standard deduction, $32,200. Line 4
  //   AMTI is $300,000. The exemption is $140,200 [RP §4.10, PDF p. 16]. AMTI is under the $1,000,000 joint phaseout
  //   start [RP p. 17], so line 5 stays $140,200. Line 6 is 159,800. Line 7 is 159,800 × 26% = 41,548, which is less
  //   than line 10's $49,468, so line 11 is $0. The cite's "Schedule 2 line 1" is draft line 2 (line 1z is blank).
  //   Who Must File, item 1, attaches Form 6251 only when line 7 is greater than line 10, so the page is not in the
  //   package. /flowKnockoutAmtPreferenceItems, /flowKnockoutAmtPreferenceItemsUnanswered, and
  //   /flowKnockoutAmtMfsAddBack are complete false.
  // Form 8960. No interest, dividends, or gain, so line 12 and line 17 are $0. MAGI $300,000 is over the $250,000
  //   joint threshold, so Who Must File attaches the form. Schedule 2 line 6 stays $0, and line 21 stays the Form
  //   8959 amount.
  // PA-40 [PA] [TRC]. Residency oval (R). Filing status (J). Line 1a is both box 16 amounts, $300,000. Lines 9 and
  //   11 are $300,000. Line 12 is 300,000 × 307/10000 = $9,210.00. Line 13 is 5,500 + 3,700 = $9,200. Line 26 and
  //   line 28 tax due are $10.00. Schedule SP does not apply: eligibility income is far over the married table.
  const g = graph(profileXPaMfj8959);

  it(`Form 1040 wages, the standard deduction, and the Tax Computation Worksheet tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(267800);
    // [RP] §4.01 Table 1. 35,932 + 24% × (267,800 − 211,400) = 49,468 exactly.
    const taxCents = 35932 * 100 + (taxable - 211400) * 24;
    expect(taxCents).toBe(4946800);
    expect(267800 * 24 - 1480400).toBe(4946800);
    expectDollars(g, {
      '/wages': `300000.00`,
      '/employerIncomeSubtotal': `300000.00`,
      '/totalIncome': `300000.00`,
      '/agi': `300000.00`,
      '/MFJStandardDeduction': `32200.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `32200.00`,
      '/taxableIncome': `267800.00`,
      '/roundedTaxableIncome': `267800.00`,
      '/tentativeTaxFromTaxableIncome': `49468.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/oasdiWages`]: `180000.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/oasdiWithholding`]: `11160.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/medicareWages`]: `180000.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/medicareWithholding`]: `2610.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/stateWages`]: `180000.00`,
      [`/formW2s/#${profileXPrimaryW2.id}/stateWithholding`]: `5500.00`,
      [`/formW2s/#${profileXSpouseW2.id}/oasdiWages`]: `120000.00`,
      [`/formW2s/#${profileXSpouseW2.id}/oasdiWithholding`]: `7440.00`,
      [`/formW2s/#${profileXSpouseW2.id}/medicareWages`]: `120000.00`,
      [`/formW2s/#${profileXSpouseW2.id}/medicareWithholding`]: `1740.00`,
      [`/formW2s/#${profileXSpouseW2.id}/stateWages`]: `120000.00`,
      [`/formW2s/#${profileXSpouseW2.id}/stateWithholding`]: `3700.00`,
    });
  });

  it(`Form 8959 tax is $450 and no employer withheld the 0.9%`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8959`) as string).get).toBe(true);
    const line4 = Number(get(g, `/form8959Line4`).get.toString());
    const threshold = Number(get(g, `/form8959Threshold`).get.toString());
    expect(line4).toBe(300000);
    // f8959 (2026) line 5 is the threshold. The cite's "6 $250,000" is this line.
    expect(threshold).toBe(250000);
    const line6 = Number(get(g, `/form8959Line6`).get.toString());
    expect(line6).toBe(line4 - threshold);
    expect(line6).toBe(50000);
    // 50,000 × 0.9% = 450. 26 U.S.C. 3101(b)(2).
    expect((line6 * 9) / 1000).toBe(450);
    const line21 = Number(get(g, `/form8959Line21`).get.toString());
    // 300,000 × 1.45% = 4,350. Box 6 is the same 4,350, so line 22 and line 24 are $0.
    expect(line21).toBe(4350);
    expectDollars(g, {
      '/form8959Line1': `300000.00`,
      '/form8959Line2': `0.00`,
      '/form8959Line3': `0.00`,
      '/form8959Line4': `300000.00`,
      '/form8959Threshold': `250000.00`,
      '/form8959Line6': `50000.00`,
      '/form8959Line7': `450.00`,
      '/form8959Line12': `450.00`,
      '/form8959Line13': `0.00`,
      '/form8959Line18': `0.00`,
      '/line17bAdditionalMedicareTax': `450.00`,
      '/line11AdditionalMedicareTax': `0.00`,
      '/form8959Line19': `4350.00`,
      '/form8959Line21': `4350.00`,
      '/form8959Line22': `0.00`,
      '/form8959Line24': `0.00`,
      '/line21OfSchedule2': `450.00`,
    });
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
  });

  it(`Form 6251 line 11 is $0 and the AMT knockouts are false`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    for (const k of [
      `/flowKnockoutAmtPreferenceItems`,
      `/flowKnockoutAmtPreferenceItemsUnanswered`,
      `/flowKnockoutAmtMfsAddBack`,
    ]) {
      expect(get(g, k).complete, k).toBe(true);
      expect(get(g, k).get, k).toBe(false);
    }
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    expect(amti).toBe(300000);
    expect(amti).toBeLessThan(1000000);
    const line6 = amti - 140200;
    expect(line6).toBe(159800);
    // 159,800 × 26% = 41,548. Under the $244,500 breakpoint. [RP] §4.10; §55(b)(1)(A).
    expect(line6 * 26).toBe(4154800);
    expectDollars(g, {
      '/form6251ExemptionAmount': `140200.00`,
      '/form6251PhaseoutThreshold': `1000000.00`,
      '/form6251Line1b': `267800.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line4': `300000.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `140200.00`,
      '/form6251Line6': `159800.00`,
      '/form6251Line7': `41548.00`,
      '/form6251Line9': `41548.00`,
      '/form6251Line10': `49468.00`,
      '/amt': `0.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `0.00`,
      '/totalAdditionalTaxesOwed': `0.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
  });

  it(`total tax is $49,918, withholding is $50,000, and the refund is $82`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS1040S2`) as string).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/form8960Line12': `0.00`,
      '/form8960Line13': `300000.00`,
      '/form8960Line14': `250000.00`,
      '/form8960Line15': `50000.00`,
      '/form8960Line16': `0.00`,
      '/form8960Line17': `0.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `0.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `49468.00`,
      '/totalTax': `49918.00`,
      '/formW2Withholding': `50000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `50000.00`,
      '/totalPayments': `50000.00`,
      '/overpayment': `82.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 12 is $9,210.00 and tax due is $10.00`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaPartYear`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaPartYear`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`PA40`) as string).get).toBe(true);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(300000);
    // 72 P.S. §7302; [PA] p. 21, LINE 12. 300,000 × 307/10000 = 9,210.00 exactly.
    expect((line11 * 307) / 10000).toBe(9210);
    expectDollars(g, {
      '/paLine1a': `300000.00`,
      '/paLine1c': `300000.00`,
      '/paLine2': `0.00`,
      '/paLine9': `300000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `300000.00`,
      '/paLine12': `9210.00`,
      '/paLine13': `9200.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `9200.00`,
      '/paLine26': `10.00`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `9210.00`,
      '/stateAmountOwed': `10.00`,
      '/stateRefund': `0.00`,
    });
  });

  it(`Form 1040, Schedule 2, Form 8959, and the PA-40 are in the package`, () => {
    for (const form of [`IRS1040`, `IRS1040S2`, `IRS8959`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    // MAGI is over the joint threshold, so Form 8960 is attached even though line 17 is $0.
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
    for (const form of [`IRS1040SB`, `IRS1040SD`, `IRS1040S1`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
  });

  it(`golden-profileX-complete.json is the persisted profileXPaMfj8959 return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileX-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile Y, Golden Y, full-year FL, MFS, Form 6251 and Form 8959`, () => {
  // Sage Example, born 1984-05-12, and Blair Example, born 1986-11-30. Married filing separately, both under 65, not
  //   blind. No dependents. The spouse files a separate return and does not itemize. Full-year Florida [FL]. Address
  //   123 Example St, Tampa, FL 33602. Standard deduction. SSNs are the cite's 444-00-2021 and 444-00-2022, group 00
  //   [SSA], the next pair after Golden X. A 9xx area is not an SSN (Tin.isSSN). There is no child.
  // One W-2, Example Gulfshore Payroll LLC. Boxes 1, 3, and 5 $130,000. Box 2 $32,000. Box 4 is 6.2% × 130,000 =
  //   8,060 (26 U.S.C. 3101(a); under the wage base). Box 6 is 1.45% × 130,000 = 1,885 [3101 (b)(1)]. This employer
  //   paid under $200,000, so box 6 has no 0.9% [3102 (f)(1)]. No box 16 or 17. The nonstandard/corrected choice is
  //   neither, on /w2NonstandardCorrectedOptions.
  // Form 1099-INT, Example Gulf Bond. Box 1 $0. Box 8 $60,000. Box 9 $60,000, included in box 8. Form 1040 line 2a
  //   is box 8. 26 U.S.C. 103(a): tax-exempt interest is not gross income. Taxable interest is $0, which is not over
  //   $1,500, so Schedule B is not required.
  // Form 1040: line 1z, line 9, and line 11 are $130,000. Line 2a is $60,000. Line 12e is the single-or-MFS standard
  //   deduction $16,100 (/singleOrMFSStandardDeduction). Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Married Individuals
  //   Filing Separate Returns ... $16,100" (the same dollar amount as unmarried individuals). The cite's "line 12" is
  //   this draft's line 12e. Neither filer is 65 or older or blind. Line 15 is 130,000 − 16,100 = 113,900.
  // Line 16, Tax Computation Worksheet [GI p. 36]. Taxable income is $100,000 or more. [RP] §4.01 Table 4 (married
  //   filing separately) matches Table 3: "Over $105,700 but not over $201,775 $17,966 plus 24% of the excess over
  //   $105,700". 17,966 + 24% × (113,900 − 105,700) = 17,966 + 1,968 = 19,934. The same figure is 113,900 × 24% −
  //   7,402 = 27,336 − 7,402 = 19,934.
  // Form 6251 [6251] [55]. The cite's "line 1 $113,900" is draft line 1b. Line 1a is Form 1040 line 14, the $16,100
  //   standard deduction. Line 2a is the same $16,100. IRC §56(b)(1)(E). Line 2g is box 9, $60,000. 26 U.S.C.
  //   57(a)(5). Lines 2b-2f and 2h-3 are $0; /hasAmtPreferenceItems is no. Line 4 AMTI is 113,900 + 16,100 + 60,000
  //   = 190,000. That is under the $500,000 MFS phaseout start and under the $640,200 MFS add-back stop [RP p. 17
  //   §4.10], so line 5 is the full exemption $70,100 [RP p. 16 §4.10: "Married Individuals Filing Separate Returns
  //   $70,100"]. Line 6 is 119,900, under the $122,250 MFS 28% breakpoint [RP p. 16], so Part III is not used and
  //   line 7 is 119,900 × 26% = 31,174. Line 8 is $0, so line 9 is 31,174. Line 10 is the regular tax 19,934. The
  //   cite's "line 9 $19,934" is this draft's line 10. Line 11 is 31,174 − 19,934 = 11,240. That is Schedule 2 line
  //   2, then line 3, then Form 1040 line 17. The cite's "Schedule 2 line 1" is this draft's line 2 (line 1z is $0).
  //   Who Must File item 1 is met, so Form 6251 is attached.
  // Form 8959 [3101]. f8959 (2026) line 4 is lines 1 through 3, $130,000. Line 5 is the filing-status threshold,
  //   $125,000 for married filing separately (26 U.S.C. 3101(b)(2); /form8959Threshold). Line 6 is line 4 minus line
  //   5, $5,000. Line 7 is 5,000 × 0.9% = $45. Line 12 is $45 and goes to Schedule 2 line 17b. There is no
  //   self-employment income, so line 18 is $0 and Schedule 2 line 11 is $0. The cite writes "5 = 4 = $130,000" and
  //   "6 $125,000" and "Schedule 2 line 11 $45". Those labels do not match this draft: line 5 is the threshold, line
  //   6 is the excess, and Schedule 2 line 11 is the self-employment tax. The $45 wage tax is line 7, line 12, and
  //   Schedule 2 line 17b. Line 19 is $1,885. Line 20 is $130,000. Line 21 is 130,000 × 1.45% = $1,885. Line 22 and
  //   line 24 are $0.
  // Form 8960 [1411]. Tax-exempt interest is not net investment income. Line 12 and line 17 are $0. MAGI $130,000 is
  //   over the $125,000 married-filing-separately threshold, so Who Must File attaches the form. The filer does not
  //   itemize and has no Schedule C or Schedule E, so the unsupported-allocation stop does not apply. Schedule 2
  //   line 6 stays $0.
  // Form 1040 line 18 is 19,934 + 11,240 = 31,174. No credits. Line 22 is 31,174. Line 23 is $45. Line 24 is 31,219.
  //   Line 25a and line 33 are $32,000. The refund is 32,000 − 31,219 = 781. Withholding exceeds the tax, and the
  //   difference is under $1,000, so Form 2210 is not filed. 26 U.S.C. 6654(e)(1). No Florida return [FL].
  const g = graph(profileYFlMfsPabAmt);

  it(`Form 1040 leaves tax-exempt interest off AGI and taxes $113,900 at $19,934`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingSeparately`);
    expect(get(g, `/spouseItemizes`).get).toBe(false);
    expect(get(g, `/spouseItemizesKnockout`).complete).toBe(true);
    expect(get(g, `/spouseItemizesKnockout`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(false);
    const interestPath = `/interestReports/#${profileYInterestId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example Gulf Bond`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(113900);
    // [RP] §4.01 Table 4. 17,966 + 24% × (113,900 − 105,700) = 19,934 exactly.
    const taxCents = 17966 * 100 + (taxable - 105700) * 24;
    expect(taxCents).toBe(1993400);
    // 113,900 × 24% − 7,402 = 19,934. The offset is 105,700 × 24% − 17,966 = 7,402.
    expect(taxable * 24 - 740200).toBe(1993400);
    expectDollars(g, {
      '/wages': `130000.00`,
      '/employerIncomeSubtotal': `130000.00`,
      '/taxExemptInterest': `60000.00`,
      '/interestIncome': `0.00`,
      [`${interestPath}/taxExemptInterest`]: `60000.00`,
      [`${interestPath}/specifiedPrivateActivityBondInterest`]: `60000.00`,
      '/totalIncome': `130000.00`,
      '/agi': `130000.00`,
      '/singleOrMFSStandardDeduction': `16100.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `16100.00`,
      '/taxableIncome': `113900.00`,
      '/roundedTaxableIncome': `113900.00`,
      '/tentativeTaxFromTaxableIncome': `19934.00`,
      [`/formW2s/#${profileYW2.id}/oasdiWages`]: `130000.00`,
      [`/formW2s/#${profileYW2.id}/oasdiWithholding`]: `8060.00`,
      [`/formW2s/#${profileYW2.id}/medicareWages`]: `130000.00`,
      [`/formW2s/#${profileYW2.id}/medicareWithholding`]: `1885.00`,
    });
  });

  it(`Form 6251 line 2g is box 9 and line 11 alternative minimum tax is $11,240`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    // 26% × 119,900 = 31,174 exactly. [6251] line 7; [55]; [RP p. 16] MFS breakpoint $122,250.
    expect(line6).toBe(119900);
    expect(line6 * 26).toBe(3117400);
    expectDollars(g, {
      '/form6251ExemptionAmount': `70100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `122250.00`,
      '/form6251RateOffset': `2445.00`,
      // Cite "line 1 $113,900" is draft line 1b. Line 1a is the $16,100 standard deduction.
      '/form6251Line1a': `16100.00`,
      '/form6251Line1b': `113900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `60000.00`,
      '/form6251Line4': `190000.00`,
      '/form6251Line5': `70100.00`,
      '/form6251Line6': `119900.00`,
      '/form6251Line7': `31174.00`,
      '/form6251Line9': `31174.00`,
      '/form6251Line10': `19934.00`,
      '/amt': `11240.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `11240.00`,
      '/totalAdditionalTaxesOwed': `11240.00`,
    });
  });

  it(`Form 8959 line 7 is $45 at the $125,000 MFS threshold, and Form 8960 is $0`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const excess = Number(get(g, `/form8959Line6`).get.toString());
    // Draft line 6 is the excess. 0.9% × 5,000 = 45 exactly. 26 U.S.C. 3101(b)(2).
    expect(excess).toBe(5000);
    expect(excess * 9).toBe(45000);
    expectDollars(g, {
      '/form8959Line1': `130000.00`,
      '/form8959Line4': `130000.00`,
      '/form8959Threshold': `125000.00`,
      '/form8959Line6': `5000.00`,
      '/form8959Line7': `45.00`,
      '/form8959Line12': `45.00`,
      '/form8959Line18': `0.00`,
      '/line11AdditionalMedicareTax': `0.00`,
      '/line17bAdditionalMedicareTax': `45.00`,
      '/form8959Line19': `1885.00`,
      '/form8959Line21': `1885.00`,
      '/form8959Line22': `0.00`,
      '/form8959Line24': `0.00`,
      '/form8960Line1': `0.00`,
      '/form8960Line12': `0.00`,
      '/form8960Line13': `130000.00`,
      '/form8960Line14': `125000.00`,
      '/form8960Line15': `5000.00`,
      '/form8960Line16': `0.00`,
      '/form8960Line17': `0.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `0.00`,
    });
  });

  it(`total tax is $31,219, withholding is $32,000, and the refund is $781`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/pdfIncludeSchedule8812`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    for (const p of [
      `/flowKnockoutForm8962NeededOrUnresolved`,
      `/flowKnockoutPtcAllocationOfPolicyAmounts`,
      `/flowKnockoutPtcAlternativeCalculationForYearOfMarriage`,
      `/flowKnockoutPtcSelfEmployedHealthInsurance`,
      `/flowKnockoutPtcHouseholdIncomeBelow100PercentFpl`,
      `/flowKnockoutPtcIncomeBasedSpecialEnrollmentPeriod`,
    ]) {
      expect(get(g, p).complete, p).toBe(true);
      expect(get(g, p).get, p).toBe(false);
    }
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `31174.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `31174.00`,
      '/line21OfSchedule2': `45.00`,
      '/totalTax': `31219.00`,
      '/formW2Withholding': `32000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `32000.00`,
      '/totalPayments': `32000.00`,
      '/overpayment': `781.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`Florida resident: no state return, and Form 6251, Form 8959, and Schedule 2 print`, () => {
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileYW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    for (const form of [`IRS1040`, `IRS6251`, `IRS8959`, `IRS1040S2`, `IRS8960`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [
      `IRS1040SA`,
      `IRS1040SB`,
      `IRS1040S1`,
      `IRS1040SD`,
      `PA40`,
      `IRS1040S8812`,
      `IRS1040EIC`,
      `IRS8962`,
    ]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileY-complete.json is the persisted profileYFlMfsPabAmt return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileY-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile Z, Golden Z, full-year PA, MFS, AMT exemption phaseout`, () => {
  // Arden Example, born 1985-06-09, and Shay Example, born 1987-03-22. Married filing separately, both under 65, not
  //   blind. No dependents. The spouse files a separate return and does not itemize. Full-year Pennsylvania. Address
  //   123 Example St, Harrisburg, PA 17101. School code 22275. Standard deduction. SSNs are the cite's 444-00-2023 and
  //   444-00-2024, group 00 [SSA], the next pair after Golden Y. A 9xx area is not an SSN (Tin.isSSN). There is no child.
  // One W-2, Example Allegheny Payroll LLC. Boxes 1, 3, 5, and 16 $150,000. Box 2 $115,000 (extra withholding, Form
  //   W-4 Step 4(c); 26 U.S.C. 6654(g)(1) treats it as paid ratably). Box 4 is 6.2% × 150,000 = 9,300 (26 U.S.C.
  //   3101(a); under the wage base). Box 6 is 1.45% × 150,000 = 2,175 [3101 (b)(1)]. This employer paid under
  //   $200,000, so box 6 has no 0.9% [3102 (f)(1)]. Box 15 is PA. Box 17 is 3.07% × 150,000 = 4,605 [TRC]. The
  //   nonstandard/corrected choice is neither, on /w2NonstandardCorrectedOptions.
  // Form 1099-DIV, Example Dividend Fund. Box 1a $400,000. Box 1b $398,750. No other boxes, so there is no box 2a and
  //   no Schedule D. Ordinary dividends are over $1,500, so federal Schedule B is required. /paHasExemptObligationDividends
  //   is no, so PA Schedule B lines 2 through 10 are $0 and PA Schedule B is not filed. [PA] p. 15, LINE 3; p. 32.
  // Form 1040: line 1a and line 1z $150,000. Line 3a $398,750. Line 3b $400,000. Lines 9 and 11 $550,000. Line 12e is
  //   the single-or-MFS standard deduction $16,100 (/singleOrMFSStandardDeduction). Rev. Proc. 2025-32 §4.14(1), PDF
  //   p. 18. Line 15 is 550,000 − 16,100 = 533,900.
  // Line 16, QDCG worksheet [GI p. 38]. MFS breakpoints $49,450 and $306,850 [RP p. 13 §4.03]. 1) 533,900  2) 398,750
  //   3) 0  4) 398,750  5) 135,150  6) 49,450  7) 49,450  8) 49,450  9) 0  10) 398,750  11) 0  12) 398,750
  //   13) 306,850  14) 306,850  15) 135,150  16) 171,700  17) 171,700  18) 15% = 25,755  19) 171,700  20) 227,050
  //   21) 20% = 45,410  22) tax on 135,150 [RP p. 11 Table 4]: 17,966 + 24% × (135,150 − 105,700) = 17,966 + 7,068 =
  //   25,034  23) 25,755 + 45,410 + 25,034 = 96,199
  //   24) regular tax on 533,900 [RP p. 12 Table 4, over $384,350]: 103,291.75 + 37% × (533,900 − 384,350) =
  //   103,291.75 + 55,333.50 = 158,625.25 before rounding. 26 CFR 301.6102-1(a) disregards a fractional part under
  //   half a dollar, so /qdcgLine24 is $158,625. 25) the smaller amount, and Form 1040 line 16, is $96,199.
  // Form 6251 [6251] [55]. Line 1a and line 2a are the $16,100 standard deduction. Line 1b is $533,900. Line 2g is $0.
  //   Line 4 AMTI is $550,000. The reduction is 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(2) and
  //   55(d)(4)(A)(ii)(IV). Line 5 is 70,100 − 25,000 = 45,100 [RP p. 16–17 §4.10]. Lines 6 and 12 are 504,900.
  //   Lines 13, 15, and 16 are 398,750. Line 14 is $0, so lines 36 and 37 are $0. Line 17 is 106,150, not over the
  //   $122,250 MFS breakpoint, so line 18 is 26% × 106,150 = 27,599. Line 19 is 49,450. Line 20 is QDCG line 5,
  //   135,150. Lines 21 and 23 are $0. Lines 22 and 24 are 398,750. Line 25 is 306,850. Lines 27 and 28 are 135,150.
  //   Lines 29, 30, and 32 are 171,700. Line 31 is 15% × 171,700 = 25,755. Line 33 is 227,050. Line 34 is
  //   20% × 227,050 = 45,410. Line 35 is 504,900. Line 38 is 27,599 + 25,755 + 45,410 = 98,764. Line 39 is
  //   28% × 504,900 − 2,445 = 138,927. Lines 40, 7, and 9 are $98,764. Line 10 is $96,199. Line 11 is
  //   98,764 − 96,199 = 2,565. That is /amt and Schedule 2 line 2. AMTI $550,000 is not over the $640,200 MFS
  //   add-back stop, so /flowKnockoutAmtMfsAddBack is complete and false. Part III applies because line 3a is set.
  // Form 8959 [3101]. Lines 1 and 4 are $150,000. The threshold is $125,000. Line 6 is 25,000. Line 7 and line 12 are
  //   25,000 × 0.9% = $225. Line 18 is $0. Lines 19 and 21 are $2,175. Line 24 is $0.
  // Form 8960 [1411] [8960]. Line 2 is $400,000. Lines 8 and 12 are $400,000. Line 13 is $550,000. Line 14 is
  //   $125,000. Line 15 is 425,000. Line 16 is 400,000. Line 17 is 400,000 × 3.8% = $15,200. No Schedule C, Schedule
  //   E, or Schedule A, so the unsupported-allocation stop does not apply.
  // Form 1040 line 18 and line 22 are 96,199 + 2,565 = 98,764. Schedule 2 line 21 is 225 + 15,200 = 15,425. Line 24
  //   is 114,189. Line 25a and line 33 are $115,000. The refund is 115,000 − 114,189 = 811. Withholding exceeds the
  //   tax, and the difference is under $1,000, so Form 2210 is not filed. 26 U.S.C. 6654(e)(1), 6654(g)(1).
  // PA-40, full-year resident, residency oval R, filing status oval M ("3") [PA p. 7]. Lines 1a and 1c $150,000.
  //   Line 2 $0. Line 3 $400,000 [PA p. 15]. Lines 9 and 11 $550,000. Line 12 is 550,000 × 307/10000 = $16,885.00
  //   [TRC]; [PA] p. 21, LINE 12. Line 13 is $4,605. Lines 15 and 18 are $12,400 [PA p. 21, LINE 15]. Line 24 is
  //   4,605 + 12,400 = 17,005. Line 26 is $0. Line 29, and line 30 the refund, are $120.00. /paSpCouldQualify is
  //   false, so /flowKnockoutPaSpUnsupported is complete and false. PA40SP's includeWhen key is /stateReturnPaFiled
  //   (pdf/2026/PA40SP/en/configuration.yml), so that key is true on every PA-40. The credit is still $0 and the
  //   schedule does not apply. PA40C has includeForEach /scheduleCBusinesses and no includeWhen; the collection is empty.
  const g = graph(profileZPaMfsAmtPhaseout);

  it(`Form 1040 taxes $533,900 of wages and dividends at $96,199`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingSeparately`);
    expect(get(g, `/isMarried`).get).toBe(true);
    expect(get(g, `/isFilingStatusMFJ`).get).toBe(false);
    expect(get(g, `/spouseItemizes`).get).toBe(false);
    expect(get(g, `/spouseItemizesKnockout`).complete).toBe(true);
    expect(get(g, `/spouseItemizesKnockout`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    const dividendPath = `/dividendReports/#${profileZDividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Dividend Fund`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(533900);
    // [RP] §4.01 Table 4 on QDCG line 5. 17,966 + 24% × (135,150 − 105,700) = 25,034 exactly.
    expect(17966 * 100 + (135150 - 105700) * 24).toBe(2503400);
    expectDollars(g, {
      '/wages': `150000.00`,
      '/qualifiedDividends': `398750.00`,
      '/ordinaryDividends': `400000.00`,
      [`${dividendPath}/ordinaryDividends`]: `400000.00`,
      [`${dividendPath}/qualifiedDividends`]: `398750.00`,
      '/totalIncome': `550000.00`,
      '/agi': `550000.00`,
      '/singleOrMFSStandardDeduction': `16100.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `533900.00`,
      '/roundedTaxableIncome': `533900.00`,
      '/qdcgLine1': `533900.00`,
      '/qdcgLine2': `398750.00`,
      '/qdcgLine3': `0.00`,
      '/qdcgLine4': `398750.00`,
      '/qdcgLine5': `135150.00`,
      '/qdcgLine6': `49450.00`,
      '/qdcgLine7': `49450.00`,
      '/qdcgLine8': `49450.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine10': `398750.00`,
      '/qdcgLine12': `398750.00`,
      '/qdcgLine13': `306850.00`,
      '/qdcgLine14': `306850.00`,
      '/qdcgLine15': `135150.00`,
      '/qdcgLine16': `171700.00`,
      '/qdcgLine17': `171700.00`,
      '/qdcgLine18': `25755.00`,
      '/qdcgLine19': `171700.00`,
      '/qdcgLine20': `227050.00`,
      '/qdcgLine21': `45410.00`,
      '/qdcgLine22': `25034.00`,
      '/qdcgLine23': `96199.00`,
      // Cite line 24 is 158,625.25 before rounding. The fact stores the whole-dollar amount.
      '/qdcgLine24': `158625.00`,
      '/qdcgLine25': `96199.00`,
      '/tentativeTaxFromTaxableIncome': `96199.00`,
      [`/formW2s/#${profileZW2.id}/oasdiWages`]: `150000.00`,
      [`/formW2s/#${profileZW2.id}/oasdiWithholding`]: `9300.00`,
      [`/formW2s/#${profileZW2.id}/medicareWages`]: `150000.00`,
      [`/formW2s/#${profileZW2.id}/medicareWithholding`]: `2175.00`,
      [`/formW2s/#${profileZW2.id}/stateWages`]: `150000.00`,
      [`/formW2s/#${profileZW2.id}/stateWithholding`]: `4605.00`,
    });
  });

  it(`Form 6251 Part III alternative minimum tax is $2,565 after the MFS exemption phaseout`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line4 = Number(get(g, `/form6251Line4`).get.toString());
    expect(line4).toBe(550000);
    // 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(4)(A)(ii)(IV).
    expect(((line4 - 500000) * 50) / 100).toBe(25000);
    const line17 = Number(get(g, `/form6251Line17`).get.toString());
    expect(line17).toBe(106150);
    expect(line17).toBeLessThanOrEqual(122250);
    // 26% × 106,150 = 27,599 exactly.
    expect(line17 * 26).toBe(2759900);
    expectDollars(g, {
      '/form6251ExemptionAmount': `70100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `122250.00`,
      '/form6251RateOffset': `2445.00`,
      '/form6251ExemptionReduction': `25000.00`,
      '/form6251Line1a': `16100.00`,
      '/form6251Line1b': `533900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `550000.00`,
      '/form6251Line5': `45100.00`,
      '/form6251Line6': `504900.00`,
      '/form6251Line7': `98764.00`,
      '/form6251Line9': `98764.00`,
      '/form6251Line10': `96199.00`,
      '/form6251Line12': `504900.00`,
      '/form6251Line13': `398750.00`,
      '/form6251Line14': `0.00`,
      '/form6251Line15': `398750.00`,
      '/form6251Line16': `398750.00`,
      '/form6251Line17': `106150.00`,
      '/form6251Line18': `27599.00`,
      '/form6251Line19': `49450.00`,
      '/form6251Line20': `135150.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `398750.00`,
      '/form6251Line23': `0.00`,
      '/form6251Line24': `398750.00`,
      '/form6251Line25': `306850.00`,
      '/form6251Line27': `135150.00`,
      '/form6251Line28': `135150.00`,
      '/form6251Line29': `171700.00`,
      '/form6251Line30': `171700.00`,
      '/form6251Line31': `25755.00`,
      '/form6251Line32': `171700.00`,
      '/form6251Line33': `227050.00`,
      '/form6251Line34': `45410.00`,
      '/form6251Line35': `504900.00`,
      '/form6251Line36': `0.00`,
      '/form6251Line37': `0.00`,
      '/form6251Line38': `98764.00`,
      '/form6251Line39': `138927.00`,
      '/form6251Line40': `98764.00`,
      '/amt': `2565.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `2565.00`,
    });
  });

  it(`Form 8959 is $225 and Form 8960 is $15,200 at the MFS thresholds`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const excess = Number(get(g, `/form8959Line6`).get.toString());
    // 0.9% × 25,000 = 225 exactly. 26 U.S.C. 3101(b)(2).
    expect(excess).toBe(25000);
    expect(excess * 9).toBe(225000);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    // 3.8% × 400,000 = 15,200 exactly. 26 U.S.C. 1411(a)(1).
    expect(nii).toBe(400000);
    expect(nii * 38).toBe(15200000);
    expectDollars(g, {
      '/form8959Line1': `150000.00`,
      '/form8959Line4': `150000.00`,
      '/form8959Threshold': `125000.00`,
      '/form8959Line6': `25000.00`,
      '/form8959Line7': `225.00`,
      '/form8959Line12': `225.00`,
      '/form8959Line18': `0.00`,
      '/line11AdditionalMedicareTax': `0.00`,
      '/line17bAdditionalMedicareTax': `225.00`,
      '/form8959Line19': `2175.00`,
      '/form8959Line21': `2175.00`,
      '/form8959Line24': `0.00`,
      '/form8960Line2': `400000.00`,
      '/form8960Line8': `400000.00`,
      '/form8960Line12': `400000.00`,
      '/form8960Line13': `550000.00`,
      '/form8960Line14': `125000.00`,
      '/form8960Line15': `425000.00`,
      '/form8960Line16': `400000.00`,
      '/form8960Line17': `15200.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `15200.00`,
    });
  });

  it(`total tax is $114,189, withholding is $115,000, and the refund is $811`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `98764.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `98764.00`,
      '/line21OfSchedule2': `15425.00`,
      '/totalTax': `114189.00`,
      '/formW2Withholding': `115000.00`,
      '/totalWithholding': `115000.00`,
      '/totalPayments': `115000.00`,
      '/overpayment': `811.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 12 is $16,885.00 and the refund is $120.00`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paHasExemptObligationDividends`).get).toBe(false);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaDividends`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaDividends`).get).toBe(false);
    expect(get(g, `/paScheduleBSupported`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(550000);
    // 72 P.S. §7302(a); [PA] p. 21, LINE 12. 550,000 × 307/10000 = 16,885.00 exactly.
    expect((line11 * 307) / 10000).toBe(16885);
    expectDollars(g, {
      '/paLine1a': `150000.00`,
      '/paLine1c': `150000.00`,
      '/paLine2': `0.00`,
      '/paLine3': `400000.00`,
      '/paLine9': `550000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `550000.00`,
      '/paLine12': `16885.00`,
      '/paLine13': `4605.00`,
      '/paLine15': `12400.00`,
      '/paLine18': `12400.00`,
      '/paLine21': `0.00`,
      '/paLine24': `17005.00`,
      '/paLine26': `0.00`,
      '/paLine29': `120.00`,
      '/stateTaxLiability': `16885.00`,
      '/stateRefund': `120.00`,
      '/stateAmountOwed': `0.00`,
    });
  });

  it(`Form 1040, Schedule B, Schedule 2, Form 6251, Form 8959, Form 8960, and the PA-40 print`, () => {
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileZW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS6251`, `IRS8959`, `IRS8960`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    // PA40SP includeWhen is /stateReturnPaFiled, which is true. The cite says the schedule is not in the package.
    // The credit is $0 (/paLine21, /paSpCouldQualify false), so the schedule does not apply. The key itself is true.
    expect(pdfIncludeWhen(`PA40SP`)).toBe(`/stateReturnPaFiled`);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paLine21`).get.toString()).toBe(`0.00`);
    for (const form of [`IRS1040SA`, `IRS1040SD`, `IRS1040S1`, `PA40B`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    // PA40C is includeForEach /scheduleCBusinesses. There is no business, so no page.
    expect(pdfIncludeWhen(`PA40C`)).toBeUndefined();
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
  });

  it(`guard row Z-lo: AMTI of $500,000 keeps the full exemption and alternative minimum tax is $0`, () => {
    // Box 1a $350,000 and box 1b $348,750. AGI is 150,000 + 350,000 = 500,000. Taxable income is 483,900. AMTI is
    //   exactly the $500,000 MFS phaseout start [RP p. 17 §4.10], so the reduction is $0 and line 5 is the full
    //   $70,100. Line 6 is 429,900. Part III line 17 is 81,150. Line 18 is 26% × 81,150 = 21,099. Line 31 is
    //   15% × 171,700 = 25,755. Line 34 is 20% × 177,050 = 35,410. Line 38 and line 7 are
    //   21,099 + 25,755 + 35,410 = 82,264. QDCG line 23, and Form 1040 line 16, is
    //   25,755 + 35,410 + 25,034 = 86,199. Line 7 is under line 10, so /amt is $0.
    const lo = graph({
      ...profileZPaMfsAmtPhaseout,
      [`/dividendReports/#${profileZDividendId}/ordinaryDividends`]: createDollarWrapper(`350000`),
      [`/dividendReports/#${profileZDividendId}/writableQualifiedDividends`]: createDollarWrapper(`348750`),
    });
    expect(get(lo, `/form6251Line4`).get.toString()).toBe(`500000.00`);
    expect(get(lo, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(lo, `/flowIsKnockedOut`).get).toBe(false);
    expectDollars(lo, {
      '/ordinaryDividends': `350000.00`,
      '/qualifiedDividends': `348750.00`,
      '/agi': `500000.00`,
      '/taxableIncome': `483900.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `70100.00`,
      '/form6251Line6': `429900.00`,
      '/form6251Line7': `82264.00`,
      '/form6251Line10': `86199.00`,
      '/tentativeTaxFromTaxableIncome': `86199.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
  });

  it(`golden-profileZ-complete.json is the persisted profileZPaMfsAmtPhaseout return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileZ-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AA, Golden AA, full-year PA, MFJ, AMT exemption phaseout`, () => {
  // Ellis Example, born 1983-07-16, and River Example, born 1985-01-28. Married filing jointly, both under 65, not
  //   blind. No dependents. Full-year Pennsylvania. Address 123 Example St, Harrisburg, PA 17101. School code 22275.
  //   Standard deduction. SSNs are the cite's 444-00-2025 and 444-00-2026, group 00 [SSA], the next pair after Golden
  //   Z. A 9xx area is not an SSN (Tin.isSSN). There is no child.
  // Two W-2s, box 15 Pennsylvania. Ellis, Example Juniata Payroll LLC: boxes 1, 3, 5, and 16 $250,000; box 2
  //   $180,000 (extra withholding, Form W-4 Step 4(c); 26 U.S.C. 6654(g)(1) treats it as paid ratably); box 4 is
  //   6.2% × the $184,500 wage base = 11,439 (26 U.S.C. 3101(a)); box 6 is 1.45% × 250,000 + 0.9% × 50,000 = 4,075
  //   [3101 (b)(1)] [3102 (f)(1)]; box 17 is 3.07% × 250,000 = 7,675 [TRC]. River, Example Monongahela Payroll LLC:
  //   boxes 1, 3, 5, and 16 $100,000; box 2 $72,000; box 4 is 6.2% × 100,000 = 6,200; box 6 is 1.45% × 100,000 =
  //   1,450 (no 0.9%, under $200,000); box 17 is 3.07% × 100,000 = 3,070. Each spouse has one employer. The
  //   nonstandard/corrected choice is neither, on /w2NonstandardCorrectedOptions. /spouseIncomeFormsInScopedState is
  //   onlySame.
  // Form 1099-DIV, Example Dividend Fund. Box 1a $800,000. Box 1b $798,800. No other boxes, so there is no box 2a and
  //   no Schedule D. Ordinary dividends are over $1,500, so federal Schedule B is required.
  //   /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10 are $0 and PA Schedule B is not
  //   filed. [PA] p. 15, LINE 3; p. 32. Estimated installment payments $24,600. /paHasSpNontaxableIncome is no.
  // Form 1040: line 1a and line 1z $350,000. Line 3a $798,800. Line 3b $800,000. Lines 9 and 11 $1,150,000. Line 12e
  //   is the joint standard deduction $32,200 (/MFJStandardDeduction). Rev. Proc. 2025-32 §4.14(1), PDF p. 18. Line
  //   15 is 1,150,000 − 32,200 = 1,117,800.
  // Line 16, QDCG worksheet [GI p. 38]. Joint breakpoints $98,900 and $613,700 [RP p. 13 §4.03]. 1) 1,117,800
  //   2) 798,800  3) 0  4) 798,800  5) 319,000  6) 98,900  7) 98,900  8) 98,900  9) 0  10) 798,800  11) 0
  //   12) 798,800  13) 613,700  14) 613,700  15) 319,000  16) 294,700  17) 294,700  18) 15% = 44,205  19) 294,700
  //   20) 504,100  21) 20% = 100,820  22) tax on 319,000 [RP p. 10 Table 1]: 35,932 + 24% × (319,000 − 211,400) =
  //   35,932 + 25,824 = 61,756  23) 44,205 + 100,820 + 61,756 = 206,781
  //   24) regular tax on 1,117,800 [RP p. 10 Table 1, over $768,700]: 206,583.50 + 37% × (1,117,800 − 768,700) =
  //   206,583.50 + 129,167 = 335,750.50 before rounding. 26 U.S.C. 6102(a) increases a half dollar, so /qdcgLine24 is
  //   $335,751. 25) the smaller amount, and Form 1040 line 16, is $206,781.
  // Form 6251 [6251] [55]. Line 1a and line 2a are the $32,200 standard deduction. Line 1b is $1,117,800. Line 2g is
  //   $0. Line 4 AMTI is $1,150,000. The reduction is 50% × (1,150,000 − 1,000,000) = 75,000. 26 U.S.C. 55(d)(2) and
  //   55(d)(4)(A)(ii)(IV). Line 5 is 140,200 − 75,000 = 65,200 [RP p. 16–17 §4.10]. Lines 6 and 12 are 1,084,800.
  //   Lines 13, 15, and 16 are 798,800. Line 14 is $0, so lines 36 and 37 are $0. Line 17 is 286,000, over the
  //   $244,500 breakpoint, so line 18 is 28% × 286,000 − 4,890 = 75,190. Line 19 is 98,900. Line 20 is QDCG line 5,
  //   319,000. Lines 21 and 23 are $0. Lines 22 and 24 are 798,800. Line 25 is 613,700. Lines 27 and 28 are 319,000.
  //   Lines 29, 30, and 32 are 294,700. Line 31 is 15% × 294,700 = 44,205. Line 33 is 504,100. Line 34 is
  //   20% × 504,100 = 100,820. Line 35 is 1,084,800. Line 38 is 75,190 + 44,205 + 100,820 = 220,215. Line 39 is
  //   28% × 1,084,800 − 4,890 = 298,854. Lines 40, 7, and 9 are $220,215. Line 10 is $206,781. Line 11 is
  //   220,215 − 206,781 = 13,434. That is /amt and Schedule 2 line 2. AMTI is between $1,000,000 and the $1,280,400
  //   complete phaseout. Part III applies because line 3a is set.
  // Form 8959 [3101]. Lines 1 and 4 are $350,000. Line 20 is the amount from line 1; there is no separate fact. The
  //   threshold is $250,000. Line 6 is 100,000. Line 7 and line 12 are 100,000 × 0.9% = $900. Line 18 is $0. Line 19
  //   is 4,075 + 1,450 = $5,525. Line 21 is 350,000 × 1.45% = $5,075. Line 22 and line 24 are $450. Line 24 is Form
  //   1040 line 25c.
  // Form 8960 [1411] [8960]. Line 2 is $800,000. Lines 8 and 12 are $800,000. Line 13 is $1,150,000. Line 14 is
  //   $250,000. Line 15 is 900,000. Line 16 is 800,000. Line 17 is 800,000 × 3.8% = $30,400. No Schedule C, Schedule
  //   E, or Schedule A, so the unsupported-allocation stop does not apply.
  // Form 1040 line 18 and line 22 are 206,781 + 13,434 = 220,215. Schedule 2 line 21 is 900 + 30,400 = 31,300. Line
  //   24 is 251,515. Line 25a is $252,000. Line 25c is $450. Line 25d and line 33 are $252,450. The refund is
  //   252,450 − 251,515 = 935. Withholding exceeds the tax, and the difference is under $1,000, so Form 2210 is not
  //   filed. 26 U.S.C. 6654(e)(1), 6654(g)(1).
  // PA-40, full-year resident, residency oval R, filing status oval J [PA p. 6]. Lines 1a and 1c $350,000. Line 2 $0.
  //   Line 3 $800,000 [PA p. 15]. Lines 9 and 11 $1,150,000. Line 12 is 1,150,000 × 307/10000 = $35,305.00 [TRC];
  //   [PA] p. 21, LINE 12. Line 13 is $10,745. Lines 15 and 18 are $24,600 [PA p. 21, LINE 15]. Line 24 is
  //   10,745 + 24,600 = 35,345. Line 26 is $0. Line 29, and line 30 the refund, are $40.00. /paSpCouldQualify is
  //   false, so /flowKnockoutPaSpUnsupported is complete and false. PA40SP's includeWhen key is /stateReturnPaFiled
  //   (pdf/2026/PA40SP/en/configuration.yml), so that key is true on every PA-40. The credit is still $0 and the
  //   schedule does not apply. PA40C has includeForEach /scheduleCBusinesses and no includeWhen; the collection is empty.
  const g = graph(profileAAPaMfjAmtPhaseout);

  it(`Form 1040 taxes $1,117,800 of wages and dividends at $206,781`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/isMarried`).get).toBe(true);
    expect(get(g, `/isFilingStatusMFJ`).get).toBe(true);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    const dividendPath = `/dividendReports/#${profileAADividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Dividend Fund`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(1117800);
    // [RP] §4.01 Table 1 on QDCG line 5. 35,932 + 24% × (319,000 − 211,400) = 61,756 exactly.
    expect(35932 * 100 + (319000 - 211400) * 24).toBe(6175600);
    expectDollars(g, {
      '/wages': `350000.00`,
      '/employerIncomeSubtotal': `350000.00`,
      '/qualifiedDividends': `798800.00`,
      '/ordinaryDividends': `800000.00`,
      [`${dividendPath}/ordinaryDividends`]: `800000.00`,
      [`${dividendPath}/qualifiedDividends`]: `798800.00`,
      '/totalIncome': `1150000.00`,
      '/agi': `1150000.00`,
      '/MFJStandardDeduction': `32200.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `1117800.00`,
      '/roundedTaxableIncome': `1117800.00`,
      '/qdcgLine1': `1117800.00`,
      '/qdcgLine2': `798800.00`,
      '/qdcgLine3': `0.00`,
      '/qdcgLine4': `798800.00`,
      '/qdcgLine5': `319000.00`,
      '/qdcgLine6': `98900.00`,
      '/qdcgLine7': `98900.00`,
      '/qdcgLine8': `98900.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine10': `798800.00`,
      '/qdcgLine11': `0.00`,
      '/qdcgLine12': `798800.00`,
      '/qdcgLine13': `613700.00`,
      '/qdcgLine14': `613700.00`,
      '/qdcgLine15': `319000.00`,
      '/qdcgLine16': `294700.00`,
      '/qdcgLine17': `294700.00`,
      '/qdcgLine18': `44205.00`,
      '/qdcgLine19': `294700.00`,
      '/qdcgLine20': `504100.00`,
      '/qdcgLine21': `100820.00`,
      '/qdcgLine22': `61756.00`,
      '/qdcgLine23': `206781.00`,
      // Cite line 24 is 335,750.50 before rounding. Half a dollar increases, so the fact stores $335,751.
      '/qdcgLine24': `335751.00`,
      '/qdcgLine25': `206781.00`,
      '/tentativeTaxFromTaxableIncome': `206781.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/oasdiWages`]: `250000.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/oasdiWithholding`]: `11439.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/medicareWages`]: `250000.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/medicareWithholding`]: `4075.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/stateWages`]: `250000.00`,
      [`/formW2s/#${profileAAPrimaryW2.id}/stateWithholding`]: `7675.00`,
      [`/formW2s/#${profileAASpouseW2.id}/oasdiWages`]: `100000.00`,
      [`/formW2s/#${profileAASpouseW2.id}/oasdiWithholding`]: `6200.00`,
      [`/formW2s/#${profileAASpouseW2.id}/medicareWages`]: `100000.00`,
      [`/formW2s/#${profileAASpouseW2.id}/medicareWithholding`]: `1450.00`,
      [`/formW2s/#${profileAASpouseW2.id}/stateWages`]: `100000.00`,
      [`/formW2s/#${profileAASpouseW2.id}/stateWithholding`]: `3070.00`,
    });
  });

  it(`Form 6251 Part III alternative minimum tax is $13,434 after the joint exemption phaseout`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line4 = Number(get(g, `/form6251Line4`).get.toString());
    expect(line4).toBe(1150000);
    expect(line4).toBeGreaterThan(1000000);
    expect(line4).toBeLessThan(1280400);
    // 50% × (1,150,000 − 1,000,000) = 75,000. 26 U.S.C. 55(d)(4)(A)(ii)(IV).
    expect(((line4 - 1000000) * 50) / 100).toBe(75000);
    const line17 = Number(get(g, `/form6251Line17`).get.toString());
    expect(line17).toBe(286000);
    expect(line17).toBeGreaterThan(244500);
    // 28% × 286,000 − 4,890 = 75,190 exactly.
    expect(line17 * 28 - 489000).toBe(7519000);
    expectDollars(g, {
      '/form6251ExemptionAmount': `140200.00`,
      '/form6251PhaseoutThreshold': `1000000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251RateOffset': `4890.00`,
      '/form6251ExemptionReduction': `75000.00`,
      '/form6251Line1a': `32200.00`,
      '/form6251Line1b': `1117800.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `1150000.00`,
      '/form6251Line5': `65200.00`,
      '/form6251Line6': `1084800.00`,
      '/form6251Line7': `220215.00`,
      '/form6251Line9': `220215.00`,
      '/form6251Line10': `206781.00`,
      '/form6251Line12': `1084800.00`,
      '/form6251Line13': `798800.00`,
      '/form6251Line14': `0.00`,
      '/form6251Line15': `798800.00`,
      '/form6251Line16': `798800.00`,
      '/form6251Line17': `286000.00`,
      '/form6251Line18': `75190.00`,
      '/form6251Line19': `98900.00`,
      '/form6251Line20': `319000.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `798800.00`,
      '/form6251Line23': `0.00`,
      '/form6251Line24': `798800.00`,
      '/form6251Line25': `613700.00`,
      '/form6251Line27': `319000.00`,
      '/form6251Line28': `319000.00`,
      '/form6251Line29': `294700.00`,
      '/form6251Line30': `294700.00`,
      '/form6251Line31': `44205.00`,
      '/form6251Line32': `294700.00`,
      '/form6251Line33': `504100.00`,
      '/form6251Line34': `100820.00`,
      '/form6251Line35': `1084800.00`,
      '/form6251Line36': `0.00`,
      '/form6251Line37': `0.00`,
      '/form6251Line38': `220215.00`,
      '/form6251Line39': `298854.00`,
      '/form6251Line40': `220215.00`,
      '/amt': `13434.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `13434.00`,
      '/totalAdditionalTaxesOwed': `13434.00`,
    });
  });

  it(`Form 8959 line 24 is $450 and Form 8960 is $30,400 at the joint thresholds`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const excess = Number(get(g, `/form8959Line6`).get.toString());
    // 0.9% × 100,000 = 900 exactly. 26 U.S.C. 3101(b)(2).
    expect(excess).toBe(100000);
    expect(excess * 9).toBe(900000);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    // 3.8% × 800,000 = 30,400 exactly. 26 U.S.C. 1411(a)(1).
    expect(nii).toBe(800000);
    expect(nii * 38).toBe(30400000);
    const line19 = Number(get(g, `/form8959Line19`).get.toString());
    const line21 = Number(get(g, `/form8959Line21`).get.toString());
    expect(line19).toBe(5525);
    expect(line21).toBe(5075);
    expect(line19 - line21).toBe(450);
    expectDollars(g, {
      '/form8959Line1': `350000.00`,
      '/form8959Line2': `0.00`,
      '/form8959Line3': `0.00`,
      '/form8959Line4': `350000.00`,
      '/form8959Threshold': `250000.00`,
      '/form8959Line6': `100000.00`,
      '/form8959Line7': `900.00`,
      '/form8959Line12': `900.00`,
      '/form8959Line18': `0.00`,
      '/line11AdditionalMedicareTax': `0.00`,
      '/line17bAdditionalMedicareTax': `900.00`,
      '/form8959Line19': `5525.00`,
      '/form8959Line21': `5075.00`,
      '/form8959Line22': `450.00`,
      '/form8959Line24': `450.00`,
      '/form8960Line2': `800000.00`,
      '/form8960Line8': `800000.00`,
      '/form8960Line12': `800000.00`,
      '/form8960Line13': `1150000.00`,
      '/form8960Line14': `250000.00`,
      '/form8960Line15': `900000.00`,
      '/form8960Line16': `800000.00`,
      '/form8960Line17': `30400.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `30400.00`,
    });
  });

  it(`total tax is $251,515, payments are $252,450, and the refund is $935`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `220215.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `220215.00`,
      '/line21OfSchedule2': `31300.00`,
      '/totalTax': `251515.00`,
      '/formW2Withholding': `252000.00`,
      '/otherFormWithholding': `450.00`,
      '/totalWithholding': `252450.00`,
      '/totalPayments': `252450.00`,
      '/overpayment': `935.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 12 is $35,305.00 and the refund is $40.00`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paHasExemptObligationDividends`).get).toBe(false);
    expect(get(g, `/paHasSpNontaxableIncome`).get).toBe(false);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleA`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaDividends`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaDividends`).get).toBe(false);
    expect(get(g, `/paScheduleBSupported`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(1150000);
    // 72 P.S. §7302(a); [PA] p. 21, LINE 12. 1,150,000 × 307/10000 = 35,305.00 exactly.
    expect((line11 * 307) / 10000).toBe(35305);
    expectDollars(g, {
      '/paLine1a': `350000.00`,
      '/paLine1c': `350000.00`,
      '/paLine2': `0.00`,
      '/paLine3': `800000.00`,
      '/paLine9': `1150000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `1150000.00`,
      '/paLine12': `35305.00`,
      '/paLine13': `10745.00`,
      '/paLine15': `24600.00`,
      '/paLine18': `24600.00`,
      '/paLine21': `0.00`,
      '/paLine24': `35345.00`,
      '/paLine26': `0.00`,
      '/paLine29': `40.00`,
      '/stateTaxLiability': `35305.00`,
      '/stateRefund': `40.00`,
      '/stateAmountOwed': `0.00`,
    });
  });

  it(`Form 1040, Schedule B, Schedule 2, Form 6251, Form 8959, Form 8960, and the PA-40 print`, () => {
    for (const id of [profileAAPrimaryW2.id, profileAASpouseW2.id]) {
      const choice = JSON.parse(g.toJSON())[`/formW2s/#${id}/nonstandardOrCorrectedChoice`] as {
        item: { value: string[]; enumOptionsPath: string };
      };
      expect(choice.item.value).toEqual([`neither`]);
      expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    }
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS6251`, `IRS8959`, `IRS8960`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    // PA40SP includeWhen is /stateReturnPaFiled, which is true. The cite says the schedule is not in the package.
    // The credit is $0 (/paLine21, /paSpCouldQualify false), so the schedule does not apply. The key itself is true.
    expect(pdfIncludeWhen(`PA40SP`)).toBe(`/stateReturnPaFiled`);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paLine21`).get.toString()).toBe(`0.00`);
    for (const form of [`IRS1040SA`, `IRS1040SD`, `IRS1040S1`, `PA40B`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    // PA40C is includeForEach /scheduleCBusinesses. There is no business, so no page.
    expect(pdfIncludeWhen(`PA40C`)).toBeUndefined();
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
  });

  it(`guard row AA-lo: AMTI of $1,000,000 keeps the full exemption and alternative minimum tax is $0`, () => {
    // Box 1a $650,000 and box 1b $648,800. AGI is 350,000 + 650,000 = 1,000,000. Taxable income is 967,800. AMTI is
    //   exactly the $1,000,000 joint phaseout start [RP p. 17 §4.10], so the reduction is $0 and line 5 is the full
    //   $140,200. Line 6 is 859,800. Part III line 17 is 211,000, not over $244,500, so line 18 is 26% × 211,000 =
    //   54,860. Line 31 is 15% × 294,700 = 44,205. Line 34 is 20% × 354,100 = 70,820. Line 38 and line 7 are
    //   54,860 + 44,205 + 70,820 = 169,885. QDCG line 23, and Form 1040 line 16, is 44,205 + 70,820 + 61,756 =
    //   176,781. Line 7 is under line 10, so /amt is $0.
    const lo = graph({
      ...profileAAPaMfjAmtPhaseout,
      [`/dividendReports/#${profileAADividendId}/ordinaryDividends`]: createDollarWrapper(`650000`),
      [`/dividendReports/#${profileAADividendId}/writableQualifiedDividends`]: createDollarWrapper(`648800`),
    });
    expect(get(lo, `/form6251Line4`).get.toString()).toBe(`1000000.00`);
    expect(get(lo, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(lo, `/flowIsKnockedOut`).get).toBe(false);
    expectDollars(lo, {
      '/ordinaryDividends': `650000.00`,
      '/qualifiedDividends': `648800.00`,
      '/agi': `1000000.00`,
      '/taxableIncome': `967800.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `140200.00`,
      '/form6251Line6': `859800.00`,
      '/form6251Line7': `169885.00`,
      '/form6251Line10': `176781.00`,
      '/tentativeTaxFromTaxableIncome': `176781.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
  });

  it(`golden-profileAA-complete.json is the persisted profileAAPaMfjAmtPhaseout return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAA-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AB, Golden AB, full-year PA, HoH, AMT and NIIT`, () => {
  // Maren Example, born 1984-02-14. Head of household, under 65, not blind. One qualifying child, Jude Example, born
  //   2016-08-20 (age 10 on December 31, 2026, under 17), who lived in the home all year. Full-year Pennsylvania.
  //   Address 123 Example St, Harrisburg, PA 17101. School code 22275. Standard deduction. SSNs are the cite's
  //   444-00-2027 and 444-00-2028, group 00 [SSA], the next pair after Golden AA. A 9xx area is not an SSN
  //   (Tin.isSSN). IRC §24(h)(7).
  // One W-2, box 15 Pennsylvania, Example Susquehanna Payroll LLC. Boxes 1, 3, 5, and 16 $150,000. Box 2 $100,000
  //   (extra withholding, Form W-4 Step 4(c); 26 U.S.C. 6654(g)(1) treats it as paid ratably). Box 4 is
  //   6.2% × 150,000 = 9,300 (26 U.S.C. 3101(a); under the wage base). Box 6 is 1.45% × 150,000 = 2,175
  //   [3101 (b)(1)] [3102 (f)(1)]. Box 17 is the cite's $17,000. The nonstandard/corrected choice is neither, on
  //   /w2NonstandardCorrectedOptions.
  // Form 1099-DIV, Example Dividend Fund. Box 1a $400,000. Box 1b $400,000. No other boxes, so there is no box 2a,
  //   no box 6, and no Schedule D. Ordinary dividends are over $1,500, so federal Schedule B is required.
  //   /paHasExemptObligationDividends is no, so PA Schedule B lines 2 through 10 are $0 and PA Schedule B is not
  //   filed. PA-40 line 3 is still the line 12 amount. [PA] p. 15, LINE 3; p. 32. No estimated installment payments.
  // Form 1040: line 1a and line 1z $150,000. Line 3a and line 3b $400,000. Lines 9 and 11 $550,000. Line 12e is the
  //   head-of-household standard deduction $24,150 (/HoHStandardDeduction). Rev. Proc. 2025-32 §4.14(1), PDF p. 18.
  //   Line 15 is 550,000 − 24,150 = 525,850. Ordinary income is 525,850 − 400,000 = 125,850.
  // Line 16, QDCG worksheet [GI p. 38]. Head-of-household breakpoints $66,200 and $579,600 [RP p. 13 §4.03].
  //   1) 525,850  2) 400,000  3) 0  4) 400,000  5) 125,850  6) 66,200  7) 66,200  8) 66,200  9) 0  10) 400,000
  //   11) 0  12) 400,000  13) 579,600  14) 525,850  15) 125,850  16) 400,000  17) 400,000  18) 15% = 60,000
  //   19) 400,000  20) 0  21) 0
  //   22) tax on 125,850 [RP pp. 10–11 Table 2]: 16,155 + 24% × (125,850 − 105,700) = 16,155 + 4,836 = 20,991
  //   23) 60,000 + 20,991 = 80,991
  //   24) regular tax on 525,850 [RP Table 2, over $256,200]: 56,631 + 35% × (525,850 − 256,200) = 56,631 + 94,377.50
  //   = 151,008.50 before rounding. 26 U.S.C. 6102(a) increases a half dollar, so /qdcgLine24 is $151,009.
  //   25) the smaller amount, and Form 1040 line 16, is $80,991.
  // Form 6251 [6251] [55]. Line 1a and line 2a are the $24,150 standard deduction. Line 1b is $525,850. Line 2g is
  //   $0. Line 4 AMTI is $550,000. The reduction is 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(2) and
  //   55(d)(4)(A)(ii)(IV). The head-of-household exemption is the unmarried amount, $90,100 [RP p. 16 §4.10]. Line 5
  //   is 90,100 − 25,000 = 65,100. Lines 6 and 12 are 484,900. Lines 13, 15, and 16 are 400,000. Line 14 is $0, so
  //   lines 36 and 37 are $0. Line 17 is 84,900, not over the $244,500 breakpoint, so line 18 is 26% × 84,900 =
  //   22,074. Line 19 is 66,200. Line 20 is QDCG line 5, 125,850. Lines 21 and 23 are $0. Lines 22 and 24 are
  //   400,000. Line 25 is 579,600. Lines 27 and 28 are 125,850. Line 29 is 453,750. Line 30, the 15% base, is
  //   400,000. Line 31 is 15% × 400,000 = 60,000. The cite's "Line 30 $60,000" is that 15% tax; the 2026 draft prints
  //   it on line 31. Line 33 and line 34 are $0. Line 35 is 484,900. Line 38 is 22,074 + 60,000 = 82,074. Line 39 is
  //   28% × 484,900 − 4,890 = 130,882. Lines 40, 7, and 9 are $82,074. Line 10 is $80,991. Line 11 is
  //   82,074 − 80,991 = 1,083. That is /amt and Schedule 2 line 2. AMTI is between $500,000 and the $680,200 complete
  //   phaseout. Part III applies because line 3a is set.
  // Form 8959 is not required. Medicare wages of $150,000 are under the $200,000 threshold [3101].
  // Form 8960 [1411] [8960]. Line 2 is $400,000. Lines 8 and 12 are $400,000. Line 13 is $550,000. Line 14 is
  //   $200,000 (single or head of household). Line 15 is 350,000. Line 16 is 350,000. Line 17 is 350,000 × 3.8% =
  //   $13,300. No Schedule C, Schedule E, or Schedule A, so the unsupported-allocation stop does not apply.
  // Child tax credit. One qualifying child under 17. The potential credit is $2,200. The threshold is $200,000.
  //   IRC §24(b). The reduction is 5% × (550,000 − 200,000) = $17,500, which exceeds the credit, so /totalCtc is $0
  //   and Schedule 8812 is not attached. EITC is $0: AGI is over the one-child completed phaseout [EITC].
  // Form 1040 line 18 and line 22 are 80,991 + 1,083 = 82,074. Schedule 2 line 21 is $13,300. Line 24 is 95,374.
  //   Line 25a and line 33 are $100,000. The refund is 100,000 − 95,374 = 4,626. Withholding exceeds the tax, so
  //   Form 2210 is not filed. 26 U.S.C. 6654(g)(1).
  // PA-40, full-year resident, residency oval R (export 1), filing status oval S (export 1). Pennsylvania has no
  //   head-of-household oval [PA pp. 6–7]. Lines 1a and 1c $150,000. Line 2 $0. Line 3 $400,000 [PA p. 15]. Lines 9
  //   and 11 $550,000. Line 12 is 550,000 × 307/10000 = $16,885.00 [TRC]; [PA] p. 21, LINE 12. Line 13 is $17,000.
  //   Line 15 is $0. Line 24 is $17,000. Line 26 is $0. Line 29, and line 30 the refund, are $115.00.
  //   /paSpCouldQualify is false, so /flowKnockoutPaSpUnsupported is complete and false. PA40SP's includeWhen key is
  //   /stateReturnPaFiled (pdf/2026/PA40SP/en/configuration.yml), so that key is true on every PA-40. The credit is
  //   still $0. PA40C has includeForEach /scheduleCBusinesses and no includeWhen; the collection is empty.
  const g = graph(profileABPaHohAmtNiit);

  it(`Form 1040 taxes $525,850 at $80,991: $20,991 ordinary and $60,000 on the qualified dividends`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`headOfHousehold`);
    expect(get(g, `/isFilingStatusHOH`).get).toBe(true);
    expect(get(g, `/isMarried`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/familyAndHousehold/#${profileABChildId}/tin/isSSN` as string).get).toBe(true);
    expect(get(g, `/hohQualifyingPerson`).get.idString).toBe(profileABChildId);
    const dividendPath = `/dividendReports/#${profileABDividendId}`;
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Dividend Fund`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(525850);
    // [RP] §4.01 Table 2 on QDCG line 5. 16,155 + 24% × (125,850 − 105,700) = 20,991 exactly.
    expect(16155 * 100 + (125850 - 105700) * 24).toBe(2099100);
    // 15% × 400,000 = 60,000 exactly. IRC §1(h)(1)(C).
    expect(400000 * 15).toBe(6000000);
    expectDollars(g, {
      '/wages': `150000.00`,
      '/employerIncomeSubtotal': `150000.00`,
      '/qualifiedDividends': `400000.00`,
      '/ordinaryDividends': `400000.00`,
      [`${dividendPath}/ordinaryDividends`]: `400000.00`,
      [`${dividendPath}/qualifiedDividends`]: `400000.00`,
      '/totalIncome': `550000.00`,
      '/agi': `550000.00`,
      '/HoHStandardDeduction': `24150.00`,
      '/standardDeduction': `24150.00`,
      '/standardOrItemizedDeductions': `24150.00`,
      '/taxableIncome': `525850.00`,
      '/roundedTaxableIncome': `525850.00`,
      '/qdcgLine1': `525850.00`,
      '/qdcgLine2': `400000.00`,
      '/qdcgLine3': `0.00`,
      '/qdcgLine4': `400000.00`,
      '/qdcgLine5': `125850.00`,
      '/qdcgLine6': `66200.00`,
      '/qdcgLine7': `66200.00`,
      '/qdcgLine8': `66200.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine10': `400000.00`,
      '/qdcgLine11': `0.00`,
      '/qdcgLine12': `400000.00`,
      '/qdcgLine13': `579600.00`,
      '/qdcgLine14': `525850.00`,
      '/qdcgLine15': `125850.00`,
      '/qdcgLine16': `400000.00`,
      '/qdcgLine17': `400000.00`,
      '/qdcgLine18': `60000.00`,
      '/qdcgLine19': `400000.00`,
      '/qdcgLine20': `0.00`,
      '/qdcgLine21': `0.00`,
      '/qdcgLine22': `20991.00`,
      '/qdcgLine23': `80991.00`,
      // Cite line 24 is 151,008.50 before rounding. Half a dollar increases, so the fact stores $151,009.
      '/qdcgLine24': `151009.00`,
      '/qdcgLine25': `80991.00`,
      '/tentativeTaxFromTaxableIncome': `80991.00`,
      [`/formW2s/#${profileABW2.id}/oasdiWages`]: `150000.00`,
      [`/formW2s/#${profileABW2.id}/oasdiWithholding`]: `9300.00`,
      [`/formW2s/#${profileABW2.id}/medicareWages`]: `150000.00`,
      [`/formW2s/#${profileABW2.id}/medicareWithholding`]: `2175.00`,
      [`/formW2s/#${profileABW2.id}/stateWages`]: `150000.00`,
      [`/formW2s/#${profileABW2.id}/stateWithholding`]: `17000.00`,
    });
  });

  it(`Form 6251 Part III alternative minimum tax is $1,083 after the 50% exemption phaseout`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line4 = Number(get(g, `/form6251Line4`).get.toString());
    expect(line4).toBe(550000);
    expect(line4).toBeGreaterThan(500000);
    expect(line4).toBeLessThan(680200);
    // 50% × (550,000 − 500,000) = 25,000. 26 U.S.C. 55(d)(4)(A)(ii)(IV).
    expect(((line4 - 500000) * 50) / 100).toBe(25000);
    const line17 = Number(get(g, `/form6251Line17`).get.toString());
    expect(line17).toBe(84900);
    expect(line17).toBeLessThan(244500);
    // 26% × 84,900 = 22,074 exactly.
    expect(line17 * 26).toBe(2207400);
    const line30 = Number(get(g, `/form6251Line30`).get.toString());
    // The 2026 draft's line 30 is the 15% base. Line 31 is 15% of it, the cite's $60,000.
    expect(line30).toBe(400000);
    expect((line30 * 15) / 100).toBe(60000);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251RateOffset': `4890.00`,
      '/form6251ExemptionReduction': `25000.00`,
      '/form6251Line1a': `24150.00`,
      '/form6251Line1b': `525850.00`,
      '/form6251Line2a': `24150.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `550000.00`,
      '/form6251Line5': `65100.00`,
      '/form6251Line6': `484900.00`,
      '/form6251Line7': `82074.00`,
      '/form6251Line9': `82074.00`,
      '/form6251Line10': `80991.00`,
      '/form6251Line12': `484900.00`,
      '/form6251Line13': `400000.00`,
      '/form6251Line14': `0.00`,
      '/form6251Line15': `400000.00`,
      '/form6251Line16': `400000.00`,
      '/form6251Line17': `84900.00`,
      '/form6251Line18': `22074.00`,
      '/form6251Line19': `66200.00`,
      '/form6251Line20': `125850.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `400000.00`,
      '/form6251Line23': `0.00`,
      '/form6251Line24': `400000.00`,
      '/form6251Line25': `579600.00`,
      '/form6251Line27': `125850.00`,
      '/form6251Line28': `125850.00`,
      '/form6251Line29': `453750.00`,
      '/form6251Line30': `400000.00`,
      '/form6251Line31': `60000.00`,
      '/form6251Line32': `400000.00`,
      '/form6251Line33': `0.00`,
      '/form6251Line34': `0.00`,
      '/form6251Line35': `484900.00`,
      '/form6251Line36': `0.00`,
      '/form6251Line37': `0.00`,
      '/form6251Line38': `82074.00`,
      '/form6251Line39': `130882.00`,
      '/form6251Line40': `82074.00`,
      '/amt': `1083.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `1083.00`,
      '/totalAdditionalTaxesOwed': `1083.00`,
    });
  });

  it(`Form 8960 is $13,300 at the $200,000 threshold and Form 8959 is omitted`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(
      get(g, pdfIncludeWhen(`IRS8959`) as string).complete && get(g, pdfIncludeWhen(`IRS8959`) as string).get
    ).toBe(false);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    // 3.8% × 350,000 = 13,300 exactly. 26 U.S.C. 1411(a)(1).
    expect(nii).toBe(350000);
    expect(nii * 38).toBe(13300000);
    expectDollars(g, {
      '/form8959Line1': `150000.00`,
      '/form8959Threshold': `200000.00`,
      '/form8959Line6': `0.00`,
      '/form8959Line7': `0.00`,
      '/form8959Line12': `0.00`,
      '/form8959Line18': `0.00`,
      '/form8959Line24': `0.00`,
      '/form8960Line2': `400000.00`,
      '/form8960Line8': `400000.00`,
      '/form8960Line12': `400000.00`,
      '/form8960Line13': `550000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `350000.00`,
      '/form8960Line16': `350000.00`,
      '/form8960Line17': `13300.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `13300.00`,
    });
  });

  it(`the child tax credit is fully phased out, total tax is $95,374, and the refund is $4,626`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/dependentCreditFullyPhasedOut`).get).toBe(true);
    expect(get(g, `/pdfIncludeSchedule8812`).get).toBe(false);
    expect(get(g, `/eitcQualified`).get).toBe(false);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    const phaseout = Number(get(g, `/dependentCreditPhaseout`).get.toString());
    // 5% × $350,000 = 17,500. IRC §24(b).
    expect(phaseout).toBe(17500);
    expectDollars(g, {
      '/totalPotentialCtc': `2200.00`,
      '/dependentCreditPhaseoutThreshold': `200000.00`,
      '/dependentCreditPhaseout': `17500.00`,
      '/dependentCreditLessPhaseout': `0.00`,
      '/totalCtc': `0.00`,
      '/additionalCtc': `0.00`,
      '/nonRefundableCredits': `0.00`,
      '/earnedIncomeCredit': `0.00`,
      '/totalTentativeTax': `82074.00`,
      '/taxLessNonRefundableCredits': `82074.00`,
      '/line21OfSchedule2': `13300.00`,
      '/totalTax': `95374.00`,
      '/formW2Withholding': `100000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `100000.00`,
      '/totalPayments': `100000.00`,
      '/overpayment': `4626.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 12 is $16,885.00 and the refund is $115.00`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paHasExemptObligationDividends`).get).toBe(false);
    expect(get(g, `/paHasSpNontaxableIncome`).get).toBe(false);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleA`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaDividends`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaDividends`).get).toBe(false);
    expect(get(g, `/paScheduleBSupported`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(550000);
    // 72 P.S. §7302(a); [PA] p. 21, LINE 12. 550,000 × 307/10000 = 16,885.00 exactly.
    expect((line11 * 307) / 10000).toBe(16885);
    expectDollars(g, {
      '/paLine1a': `150000.00`,
      '/paLine1c': `150000.00`,
      '/paLine2': `0.00`,
      '/paScheduleBTaxpayerLine1': `400000.00`,
      '/paScheduleBTaxpayerLine10': `0.00`,
      '/paScheduleBTaxpayerLine12': `400000.00`,
      '/paLine3': `400000.00`,
      '/paLine9': `550000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `550000.00`,
      '/paLine12': `16885.00`,
      '/paLine13': `17000.00`,
      '/paLine15': `0.00`,
      '/paLine18': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `17000.00`,
      '/paLine26': `0.00`,
      '/paLine29': `115.00`,
      '/stateTaxLiability': `16885.00`,
      '/stateRefund': `115.00`,
      '/stateAmountOwed': `0.00`,
    });
  });

  it(`Form 1040, Schedule B, Schedule 2, Form 6251, Form 8960, and the PA-40 print`, () => {
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileABW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS6251`, `IRS8960`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    // PA40SP includeWhen is /stateReturnPaFiled, which is true. The credit is $0 (/paLine21, /paSpCouldQualify false).
    expect(pdfIncludeWhen(`PA40SP`)).toBe(`/stateReturnPaFiled`);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paLine21`).get.toString()).toBe(`0.00`);
    for (const form of [`IRS1040SA`, `IRS1040SD`, `IRS1040S1`, `IRS8959`, `IRS1040S8812`, `PA40B`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    // PA40C is includeForEach /scheduleCBusinesses. There is no business, so no page.
    expect(pdfIncludeWhen(`PA40C`)).toBeUndefined();
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
  });

  it(`guard row AB-lo: AMTI of $500,000 keeps the full exemption and alternative minimum tax is $0`, () => {
    // Box 1a and box 1b $350,000. AGI is 150,000 + 350,000 = 500,000, exactly the unmarried phaseout start
    //   [RP p. 17 §4.10], so the reduction is $0 and line 5 stays $90,100. Taxable income is 475,850. Ordinary
    //   income stays $125,850, taxed at $20,991. The $350,000 of qualified dividends is still entirely in the 15%
    //   band, so line 18 is $52,500 and Form 1040 line 16 is $73,491. Line 6 is 409,900. Line 17 is 59,900. Line 18
    //   is 26% × 59,900 = 15,574. Line 31 is 15% × 350,000 = 52,500. Line 7 is 68,074, under line 10, so /amt is $0.
    const lo = graph({
      ...profileABPaHohAmtNiit,
      [`/dividendReports/#${profileABDividendId}/ordinaryDividends`]: createDollarWrapper(`350000`),
      [`/dividendReports/#${profileABDividendId}/writableQualifiedDividends`]: createDollarWrapper(`350000`),
    });
    expect(get(lo, `/form6251Line4`).get.toString()).toBe(`500000.00`);
    expect(get(lo, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(lo, `/flowIsKnockedOut`).get).toBe(false);
    expectDollars(lo, {
      '/ordinaryDividends': `350000.00`,
      '/qualifiedDividends': `350000.00`,
      '/agi': `500000.00`,
      '/taxableIncome': `475850.00`,
      '/qdcgLine18': `52500.00`,
      '/qdcgLine22': `20991.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `409900.00`,
      '/form6251Line17': `59900.00`,
      '/form6251Line18': `15574.00`,
      '/form6251Line31': `52500.00`,
      '/form6251Line7': `68074.00`,
      '/form6251Line10': `73491.00`,
      '/tentativeTaxFromTaxableIncome': `73491.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
  });

  it(`golden-profileAB-complete.json is the persisted profileABPaHohAmtNiit return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAB-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AC, Golden AC, full-year PA, MFJ, Part III AMT`, () => {
  // Indra Example, born 1986-04-11, and Keir Example, born 1988-09-02. Married filing jointly, both under 65, not
  //   blind. No dependents. Full-year Pennsylvania. Address 123 Example St, Harrisburg, PA 17101. School code 22275.
  //   Standard deduction. SSNs are 444-00-2029 and 444-00-2030, group 00 [SSA], the next pair after Golden AB. A 9xx
  //   area is not an SSN (Tin.isSSN). There is no child.
  // Two W-2s, box 15 Pennsylvania. Indra, Example Schuylkill Payroll LLC: boxes 1, 3, 5, and 16 $180,000; box 2
  //   $160,000 (extra withholding, Form W-4 Step 4(c); 26 U.S.C. 6654(g)(1) treats it as paid ratably); box 4 is
  //   6.2% × 180,000 = 11,160 (26 U.S.C. 3101(a); under the wage base); box 6 is 1.45% × 180,000 = 2,610
  //   [3101 (b)(1)] [3102 (f)(1)]; box 17 is $20,000. Keir, Example Lehigh Payroll LLC: boxes 1, 3, 5, and 16
  //   $120,000; box 2 $72,000; box 4 is 6.2% × 120,000 = 7,440; box 6 is 1.45% × 120,000 = 1,740 (no 0.9%, under
  //   $200,000); box 17 is $13,000. Each spouse has one employer. Neither employer paid over $200,000, so neither
  //   withholds the 0.9%. The nonstandard/corrected choice is neither, on /w2NonstandardCorrectedOptions.
  //   /spouseIncomeFormsInScopedState is onlySame.
  // Form 1099-INT, Example Brandywine Bank. Box 1 $20,000. Box 3 and box 8 are $0, so PA Schedule A is not required.
  //   [PA] p. 31. Form 1099-DIV, Example Growth Fund. Box 1a $750,000. Box 1b $650,000. No other boxes, so there is
  //   no box 2a and no Schedule D. A Form 8949 sale would stop a joint PA-40 (/flowKnockoutPaUnsupportedIncome,
  //   [PA] p. 7), and box 2a would stop it on /flowKnockoutPaScheduleB because a joint return does not print PA
  //   Schedule B line 10. Qualified dividends are the Part III trigger. [6251] line 7. Ordinary dividends and
  //   interest are each over $1,500, so federal Schedule B is required. /paHasExemptObligationDividends is no, so
  //   PA Schedule B lines 2 through 10 are $0 and PA Schedule B is not filed. [PA] p. 15, LINE 3; p. 32. No
  //   estimated installment payments. /paHasSpNontaxableIncome is no.
  // Form 1040: line 1a and line 1z $300,000. Line 2b $20,000. Line 3a $650,000. Line 3b $750,000. Lines 9 and 11
  //   $1,070,000. Line 12e is the joint standard deduction $32,200 (/MFJStandardDeduction). Rev. Proc. 2025-32
  //   §4.14(1), PDF p. 18. Line 15 is 1,070,000 − 32,200 = 1,037,800.
  // Line 16, QDCG worksheet [GI p. 38]. Joint breakpoints $98,900 and $613,700 [RP p. 13 §4.03]. 1) 1,037,800
  //   2) 650,000  3) 0  4) 650,000  5) 387,800  6) 98,900  7) 98,900  8) 98,900  9) 0  10) 650,000  11) 0
  //   12) 650,000  13) 613,700  14) 613,700  15) 387,800  16) 225,900  17) 225,900  18) 15% = 33,885  19) 225,900
  //   20) 424,100  21) 20% = 84,820  22) tax on 387,800 [RP p. 10 Table 1]: 35,932 + 24% × (387,800 − 211,400) =
  //   35,932 + 42,336 = 78,268  23) 33,885 + 84,820 + 78,268 = 196,973
  //   24) regular tax on 1,037,800 [RP p. 10 Table 1, over $768,700]: 206,583.50 + 37% × (1,037,800 − 768,700) =
  //   206,583.50 + 99,567 = 306,150.50 before rounding. 26 U.S.C. 6102(a) increases a half dollar, so /qdcgLine24 is
  //   $306,151. 25) the smaller amount, and Form 1040 line 16, is $196,973.
  // Form 6251 [6251] [55]. Line 1a and line 2a are the $32,200 standard deduction. Line 1b is $1,037,800. Line 2g is
  //   $0. Line 4 AMTI is $1,070,000. The reduction is 50% × (1,070,000 − 1,000,000) = 35,000. 26 U.S.C. 55(d)(2) and
  //   55(d)(4)(A)(ii)(IV). Line 5 is 140,200 − 35,000 = 105,200 [RP p. 16–17 §4.10]. Lines 6 and 12 are 964,800.
  //   Lines 13, 15, and 16 are 650,000. Line 14 is $0, so lines 36 and 37 are $0. Line 17 is 314,800, over the
  //   $244,500 breakpoint, so line 18 is 28% × 314,800 − 4,890 = 83,254. Line 19 is 98,900. Line 20 is QDCG line 5,
  //   387,800. Lines 21 and 23 are $0. Lines 22 and 24 are 650,000. Line 25 is 613,700. Lines 27 and 28 are 387,800.
  //   Lines 29, 30, and 32 are 225,900. Line 31 is 15% × 225,900 = 33,885. Line 33 is 424,100. Line 34 is
  //   20% × 424,100 = 84,820. Line 35 is 964,800. Line 38 is 83,254 + 33,885 + 84,820 = 201,959. Line 39 is
  //   28% × 964,800 − 4,890 = 265,254. Lines 40, 7, and 9 are $201,959. Line 10 is $196,973. Line 11 is
  //   201,959 − 196,973 = 4,986. That is /amt and Schedule 2 line 2. The preferential slices match the regular tax.
  //   AMT is the 28% ordinary-base excess. AMTI is between $1,000,000 and the $1,280,400 complete phaseout. Part III
  //   applies because line 3a is set.
  // Form 8959 [3101]. Lines 1 and 4 are $300,000. Line 20 is the amount from line 1; there is no separate fact. The
  //   threshold is $250,000. Line 6 is 50,000. Line 7 and line 12 are 50,000 × 0.9% = $450. Line 18 is $0. Line 19
  //   is 2,610 + 1,740 = $4,350. Line 21 is 300,000 × 1.45% = $4,350. Line 22 and line 24 are $0. Line 12 is Schedule
  //   2 line 17b.
  // Form 8960 [1411] [8960]. Line 1 is $20,000. Line 2 is $750,000. Lines 8 and 12 are $770,000. Line 13 is
  //   $1,070,000. Line 14 is $250,000. Line 15 is 820,000. Line 16 is 770,000. Line 17 is 770,000 × 3.8% = $29,260.
  //   No Schedule C, Schedule E, or Schedule A, so the unsupported-allocation stop does not apply.
  // Form 1040 line 18 and line 22 are 196,973 + 4,986 = 201,959. Schedule 2 line 21 is 450 + 29,260 = 29,710. Line
  //   24 is 231,669. Line 25a is $232,000. Line 25c is $0. Line 25d and line 33 are $232,000. The refund is
  //   232,000 − 231,669 = 331. Withholding exceeds the tax, so Form 2210 is not filed. 26 U.S.C. 6654(g)(1).
  // PA-40, full-year resident, residency oval R, filing status oval J [PA p. 6]. Lines 1a and 1c $300,000. Line 2
  //   $20,000 [PA p. 14]. Line 3 $750,000 [PA p. 15]. Lines 9 and 11 $1,070,000. Line 12 is
  //   1,070,000 × 307/10000 = $32,849.00 [TRC]; [PA] p. 21, LINE 12. Line 13 is $33,000. Line 15 is $0. Line 24 is
  //   $33,000. Line 26 is $0. Line 29, and line 30 the refund, are $151.00. /paSpCouldQualify is false, so
  //   /flowKnockoutPaSpUnsupported is complete and false. PA40SP's includeWhen key is /stateReturnPaFiled
  //   (pdf/2026/PA40SP/en/configuration.yml), so that key is true on every PA-40. The credit is still $0 and the
  //   schedule does not apply. PA40C has includeForEach /scheduleCBusinesses and no includeWhen; the collection is empty.
  const g = graph(profileACPaMfjAmtPartIii);

  it(`Form 1040 taxes $1,037,800 of wages, interest, and dividends at $196,973`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`marriedFilingJointly`);
    expect(get(g, `/isMarried`).get).toBe(true);
    expect(get(g, `/isFilingStatusMFJ`).get).toBe(true);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/secondaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/secondaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    const interestPath = `/interestReports/#${profileACInterestId}`;
    const dividendPath = `/dividendReports/#${profileACDividendId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example Brandywine Bank`);
    expect(get(g, `${dividendPath}/payer`).get.toString()).toBe(`Example Growth Fund`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(1037800);
    // [RP] §4.01 Table 1 on QDCG line 5. 35,932 + 24% × (387,800 − 211,400) = 78,268 exactly.
    expect(35932 * 100 + (387800 - 211400) * 24).toBe(7826800);
    expectDollars(g, {
      '/wages': `300000.00`,
      '/employerIncomeSubtotal': `300000.00`,
      '/interestIncome': `20000.00`,
      '/qualifiedDividends': `650000.00`,
      '/ordinaryDividends': `750000.00`,
      [`${interestPath}/taxableInterest`]: `20000.00`,
      [`${dividendPath}/ordinaryDividends`]: `750000.00`,
      [`${dividendPath}/qualifiedDividends`]: `650000.00`,
      '/totalIncome': `1070000.00`,
      '/agi': `1070000.00`,
      '/MFJStandardDeduction': `32200.00`,
      '/standardDeduction': `32200.00`,
      '/standardOrItemizedDeductions': `32200.00`,
      '/taxableIncome': `1037800.00`,
      '/roundedTaxableIncome': `1037800.00`,
      '/qdcgLine1': `1037800.00`,
      '/qdcgLine2': `650000.00`,
      '/qdcgLine3': `0.00`,
      '/qdcgLine4': `650000.00`,
      '/qdcgLine5': `387800.00`,
      '/qdcgLine6': `98900.00`,
      '/qdcgLine7': `98900.00`,
      '/qdcgLine8': `98900.00`,
      '/qdcgLine9': `0.00`,
      '/qdcgLine10': `650000.00`,
      '/qdcgLine11': `0.00`,
      '/qdcgLine12': `650000.00`,
      '/qdcgLine13': `613700.00`,
      '/qdcgLine14': `613700.00`,
      '/qdcgLine15': `387800.00`,
      '/qdcgLine16': `225900.00`,
      '/qdcgLine17': `225900.00`,
      '/qdcgLine18': `33885.00`,
      '/qdcgLine19': `225900.00`,
      '/qdcgLine20': `424100.00`,
      '/qdcgLine21': `84820.00`,
      '/qdcgLine22': `78268.00`,
      '/qdcgLine23': `196973.00`,
      // Cite line 24 is 306,150.50 before rounding. Half a dollar increases, so the fact stores $306,151.
      '/qdcgLine24': `306151.00`,
      '/qdcgLine25': `196973.00`,
      '/tentativeTaxFromTaxableIncome': `196973.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/oasdiWages`]: `180000.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/oasdiWithholding`]: `11160.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/medicareWages`]: `180000.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/medicareWithholding`]: `2610.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/stateWages`]: `180000.00`,
      [`/formW2s/#${profileACPrimaryW2.id}/stateWithholding`]: `20000.00`,
      [`/formW2s/#${profileACSpouseW2.id}/oasdiWages`]: `120000.00`,
      [`/formW2s/#${profileACSpouseW2.id}/oasdiWithholding`]: `7440.00`,
      [`/formW2s/#${profileACSpouseW2.id}/medicareWages`]: `120000.00`,
      [`/formW2s/#${profileACSpouseW2.id}/medicareWithholding`]: `1740.00`,
      [`/formW2s/#${profileACSpouseW2.id}/stateWages`]: `120000.00`,
      [`/formW2s/#${profileACSpouseW2.id}/stateWithholding`]: `13000.00`,
    });
  });

  it(`Form 6251 Part III alternative minimum tax is $4,986 after the joint exemption phaseout`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line4 = Number(get(g, `/form6251Line4`).get.toString());
    expect(line4).toBe(1070000);
    expect(line4).toBeGreaterThan(1000000);
    expect(line4).toBeLessThan(1280400);
    // 50% × (1,070,000 − 1,000,000) = 35,000. 26 U.S.C. 55(d)(4)(A)(ii)(IV).
    expect(((line4 - 1000000) * 50) / 100).toBe(35000);
    const line17 = Number(get(g, `/form6251Line17`).get.toString());
    expect(line17).toBe(314800);
    expect(line17).toBeGreaterThan(244500);
    // 28% × 314,800 − 4,890 = 83,254 exactly.
    expect(line17 * 28 - 489000).toBe(8325400);
    expectDollars(g, {
      '/form6251ExemptionAmount': `140200.00`,
      '/form6251PhaseoutThreshold': `1000000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251RateOffset': `4890.00`,
      '/form6251ExemptionReduction': `35000.00`,
      '/form6251Line1a': `32200.00`,
      '/form6251Line1b': `1037800.00`,
      '/form6251Line2a': `32200.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `1070000.00`,
      '/form6251Line5': `105200.00`,
      '/form6251Line6': `964800.00`,
      '/form6251Line7': `201959.00`,
      '/form6251Line9': `201959.00`,
      '/form6251Line10': `196973.00`,
      '/form6251Line12': `964800.00`,
      '/form6251Line13': `650000.00`,
      '/form6251Line14': `0.00`,
      '/form6251Line15': `650000.00`,
      '/form6251Line16': `650000.00`,
      '/form6251Line17': `314800.00`,
      '/form6251Line18': `83254.00`,
      '/form6251Line19': `98900.00`,
      '/form6251Line20': `387800.00`,
      '/form6251Line21': `0.00`,
      '/form6251Line22': `650000.00`,
      '/form6251Line23': `0.00`,
      '/form6251Line24': `650000.00`,
      '/form6251Line25': `613700.00`,
      '/form6251Line27': `387800.00`,
      '/form6251Line28': `387800.00`,
      '/form6251Line29': `225900.00`,
      '/form6251Line30': `225900.00`,
      '/form6251Line31': `33885.00`,
      '/form6251Line32': `225900.00`,
      '/form6251Line33': `424100.00`,
      '/form6251Line34': `84820.00`,
      '/form6251Line35': `964800.00`,
      '/form6251Line36': `0.00`,
      '/form6251Line37': `0.00`,
      '/form6251Line38': `201959.00`,
      '/form6251Line39': `265254.00`,
      '/form6251Line40': `201959.00`,
      '/amt': `4986.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `4986.00`,
      '/totalAdditionalTaxesOwed': `4986.00`,
    });
  });

  it(`Form 8959 line 12 is $450 with no Part V credit, and Form 8960 is $29,260`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const excess = Number(get(g, `/form8959Line6`).get.toString());
    // 0.9% × 50,000 = 450 exactly. 26 U.S.C. 3101(b)(2).
    expect(excess).toBe(50000);
    expect(excess * 9).toBe(450000);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    // 3.8% × 770,000 = 29,260 exactly. 26 U.S.C. 1411(a)(1).
    expect(nii).toBe(770000);
    expect(nii * 38).toBe(29260000);
    const line19 = Number(get(g, `/form8959Line19`).get.toString());
    const line21 = Number(get(g, `/form8959Line21`).get.toString());
    expect(line19).toBe(4350);
    expect(line21).toBe(4350);
    expect(line19 - line21).toBe(0);
    expectDollars(g, {
      '/form8959Line1': `300000.00`,
      '/form8959Line2': `0.00`,
      '/form8959Line3': `0.00`,
      '/form8959Line4': `300000.00`,
      '/form8959Threshold': `250000.00`,
      '/form8959Line6': `50000.00`,
      '/form8959Line7': `450.00`,
      '/form8959Line12': `450.00`,
      '/form8959Line18': `0.00`,
      '/line11AdditionalMedicareTax': `0.00`,
      '/line17bAdditionalMedicareTax': `450.00`,
      '/form8959Line19': `4350.00`,
      '/form8959Line21': `4350.00`,
      '/form8959Line22': `0.00`,
      '/form8959Line24': `0.00`,
      '/form8960Line1': `20000.00`,
      '/form8960Line2': `750000.00`,
      '/form8960Line8': `770000.00`,
      '/form8960Line12': `770000.00`,
      '/form8960Line13': `1070000.00`,
      '/form8960Line14': `250000.00`,
      '/form8960Line15': `820000.00`,
      '/form8960Line16': `770000.00`,
      '/form8960Line17': `29260.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `29260.00`,
    });
  });

  it(`total tax is $231,669, payments are $232,000, and the refund is $331`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `201959.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `201959.00`,
      '/line21OfSchedule2': `29710.00`,
      '/totalTax': `231669.00`,
      '/formW2Withholding': `232000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `232000.00`,
      '/totalPayments': `232000.00`,
      '/overpayment': `331.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 line 12 is $32,849.00 and the refund is $151.00`, () => {
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/stateReturnIsPa`).get).toBe(true);
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(false);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(false);
    expect(get(g, `/livedInFl`).get).toBe(false);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paHasExemptObligationDividends`).get).toBe(false);
    expect(get(g, `/paHasSpNontaxableIncome`).get).toBe(false);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaSpUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaUnsupportedIncome`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleA`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleB`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleD`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleD`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaDividends`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaDividends`).get).toBe(false);
    expect(get(g, `/paScheduleBSupported`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(1070000);
    // 72 P.S. §7302(a); [PA] p. 21, LINE 12. 1,070,000 × 307/10000 = 32,849.00 exactly.
    expect((line11 * 307) / 10000).toBe(32849);
    expectDollars(g, {
      '/paLine1a': `300000.00`,
      '/paLine1c': `300000.00`,
      '/paLine2': `20000.00`,
      '/paScheduleBTaxpayerLine1': `750000.00`,
      '/paScheduleBTaxpayerLine10': `0.00`,
      '/paScheduleBTaxpayerLine12': `750000.00`,
      '/paLine3': `750000.00`,
      '/paLine9': `1070000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `1070000.00`,
      '/paLine12': `32849.00`,
      '/paLine13': `33000.00`,
      '/paLine15': `0.00`,
      '/paLine18': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `33000.00`,
      '/paLine26': `0.00`,
      '/paLine29': `151.00`,
      '/stateTaxLiability': `32849.00`,
      '/stateRefund': `151.00`,
      '/stateAmountOwed': `0.00`,
    });
  });

  it(`Form 1040, Schedule B, Schedule 2, Form 6251, Form 8959, Form 8960, and the PA-40 print`, () => {
    for (const id of [profileACPrimaryW2.id, profileACSpouseW2.id]) {
      const choice = JSON.parse(g.toJSON())[`/formW2s/#${id}/nonstandardOrCorrectedChoice`] as {
        item: { value: string[]; enumOptionsPath: string };
      };
      expect(choice.item.value).toEqual([`neither`]);
      expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    }
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS6251`, `IRS8959`, `IRS8960`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    expect(pdfIncludeWhen(`PA40SP`)).toBe(`/stateReturnPaFiled`);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paLine21`).get.toString()).toBe(`0.00`);
    for (const form of [`IRS1040SA`, `IRS1040SD`, `IRS1040S1`, `PA40B`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    expect(pdfIncludeWhen(`PA40C`)).toBeUndefined();
    expect(get(g, `/hasScheduleCBusinesses`).get).toBe(false);
  });

  it(`guard row AC-lo: AMTI of $1,000,000 keeps the full exemption and alternative minimum tax is $0`, () => {
    // Box 1a $680,000 and box 1b $580,000. AGI is 300,000 + 20,000 + 680,000 = 1,000,000. Taxable income is
    //   967,800. AMTI is exactly the $1,000,000 joint phaseout start [RP p. 17 §4.10], so the reduction is $0 and
    //   line 5 is the full $140,200. Line 6 is 859,800. Part III line 17 is 279,800, over $244,500, so line 18 is
    //   28% × 279,800 − 4,890 = 73,454. Line 31 is 15% × 225,900 = 33,885. Line 34 is 20% × 354,100 = 70,820.
    //   Line 38 and line 7 are 73,454 + 33,885 + 70,820 = 178,159. QDCG line 23, and Form 1040 line 16, is
    //   33,885 + 70,820 + 78,268 = 182,973. Line 7 is under line 10, so /amt is $0.
    const lo = graph({
      ...profileACPaMfjAmtPartIii,
      [`/dividendReports/#${profileACDividendId}/ordinaryDividends`]: createDollarWrapper(`680000`),
      [`/dividendReports/#${profileACDividendId}/writableQualifiedDividends`]: createDollarWrapper(`580000`),
    });
    expect(get(lo, `/form6251Line4`).get.toString()).toBe(`1000000.00`);
    expect(get(lo, `/form6251UsesPartIII`).get).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(lo, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(lo, `/flowIsKnockedOut`).get).toBe(false);
    expectDollars(lo, {
      '/ordinaryDividends': `680000.00`,
      '/qualifiedDividends': `580000.00`,
      '/agi': `1000000.00`,
      '/taxableIncome': `967800.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `140200.00`,
      '/form6251Line6': `859800.00`,
      '/form6251Line17': `279800.00`,
      '/form6251Line18': `73454.00`,
      '/form6251Line31': `33885.00`,
      '/form6251Line34': `70820.00`,
      '/form6251Line7': `178159.00`,
      '/form6251Line10': `182973.00`,
      '/tentativeTaxFromTaxableIncome': `182973.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
  });

  it(`golden-profileAC-complete.json is the persisted profileACPaMfjAmtPartIii return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAC-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AD, Golden AD, Florida single, Form 6251 phaseout, Form 8959, Form 8960`, () => {
  // Nico Example. Single, full-year Florida resident [FL]; born 1989-01-15 (under 65, after January 1, 1962), SSN
  //   444-00-2031 (group 00 [SSA], the next serial after Golden AC). Address 123 Example St, Miami, FL 33101. No
  //   dependents. Standard deduction. No dividends, no sales, no Schedule C.
  // W-2, Example Coral Payroll LLC. Box 1 and box 5 $650,000. Box 3 is capped at the $184,500 OASDI wage base. Box 4
  //   is 6.2% × 184,500 = 11,439 (26 U.S.C. 3101(a)). Box 6 is 1.45% × 650,000 + 0.9% × 450,000 = 9,425 + 4,050 =
  //   13,475 [3101] [3102]. Box 2 is the Table 3 tax on the wages after the single standard deduction: 650,000 −
  //   16,100 = 633,900; 58,448 + 35% × (633,900 − 256,225) = 58,448 + 132,186.25 = 190,634.25, which rounds to
  //   190,634 [RP p. 11 §4.01 Table 3; p. 18 §4.14(1)]. The $2,000 of interest is not wages, so it is not in box 2.
  //   26 U.S.C. 3402. No box 15, 16, or 17. The nonstandard/corrected choice is neither.
  // Form 1099-INT, Example Coral Bank. Box 1 $2,000. Box 3 and box 8 are $0. Interest is over $1,500, so Schedule B
  //   Part I is required. [GI] Line 2b. /hasForeignAccounts is no, so line 7a is No and line 8 is No.
  // Form 1040: line 1a $650,000. Line 2b $2,000. Line 9 and line 11 (AGI) 652,000. Line 12e standard deduction
  //   16,100. Rev. Proc. 2025-32 §4.14(1), PDF p. 18: "Unmarried Individuals (other than Surviving Spouses and Heads
  //   of Households) ... $16,100". Born after January 1, 1962, so no additional amount for age. Line 15 taxable
  //   income 635,900. Over $100,000, so the Tax Computation Worksheet [GI p. 36]. [RP] p. 11 §4.01 Table 3:
  //   "Over $256,225 but not over $640,600 $58,448 plus 35% of the excess over $256,225": 58,448 + 35% ×
  //   (635,900 − 256,225) = 58,448 + 35% × 379,675 = 58,448 + 132,886.25 = 191,334.25, which rounds to 191,334.
  // Form 6251 [6251] [55] [55d]: line 1a 16,100; line 1b 635,900; line 2a 16,100 (the standard deduction; IRC
  //   §56(b)(1)(E)). Line 4 AMTI 652,000. Line 5 exemption $90,100 − 50% × ($652,000 − $500,000) = $14,100. Rev.
  //   Proc. 2025-32 §4.10, PDF pp. 16–17: unmarried exemption $90,100, 28% breakpoint $244,500, phaseout threshold
  //   $500,000. 26 U.S.C. §55(d)(2)–(3) as amended by P.L. 119-21 — 50%, not 25%. Line 6 637,900. No capital gain
  //   and no qualified dividends, so Part III is not used. Tentative minimum tax is 26% × $244,500 + 28% ×
  //   ($637,900 − $244,500) = 63,570 + 110,152 = 173,722 (§55(b)(1)(A); Rev. Proc. 2025-32 §4.10). The same figure
  //   is 28% × 637,900 − 4,890 = 173,722 [6251 line 7]. Line 9 173,722. Line 10 regular tax 191,334. Line 11 AMT 0:
  //   173,722 does not exceed 191,334. Who Must File item 1 is line 7 greater than line 10. It is not, so
  //   /form6251Required is false and the public print does not include Form 6251.
  // Form 8959 [3101]: (650,000 − 200,000) × 0.9% = $4,050. 26 U.S.C. §3101(b)(2). Line 1 650,000; threshold 200,000;
  //   line 6 450,000; line 7 and line 12 4,050 (Schedule 2 line 17b). No self-employment income, so line 18 is $0.
  //   Part V: line 19 box 6 13,475; line 21 1.45% × 650,000 = 9,425; line 22 and line 24 13,475 − 9,425 = 4,050, to
  //   Form 1040 line 25c.
  // Form 8960 [1411] [8960]: line 1 interest 2,000; line 8 and line 12 2,000. MAGI 652,000. Line 14 threshold
  //   200,000. Line 15 is 452,000. Line 16 is the smaller amount, 2,000, which is less than the $452,000 by which
  //   MAGI exceeds $200,000. Line 17 is 3.8% × 2,000 = $76. No Schedule C, Schedule E, or Schedule A.
  // Form 1040: line 16 191,334; line 17 0; line 18 191,334; line 22 191,334 (no credits); line 23 4,126; line 24
  //   total tax 195,460; line 25a 190,634; line 25c 4,050; line 33 payments 194,684; amount owed 776. Form 2210
  //   line 7 is 776, under $1,000, so Form 2210 is not filed. 26 U.S.C. 6654(e)(1). No Florida return [FL].
  const g = graph(profileADFlSingleAmtNiit);

  it(`Form 1040 income, the standard deduction, and line 16 tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/hasForeignAccounts`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).get).toBe(false);
    const interestPath = `/interestReports/#${profileADInterestId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example Coral Bank`);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(635900);
    // [RP] p. 11 §4.01 Table 3. 58,448 + 35% × 379,675 = 191,334.25, half a dollar not reached, so 191,334.
    const regularCents = 58448 * 100 + (taxable - 256225) * 35;
    expect(regularCents).toBe(19133425);
    expect(get(g, `/tentativeTaxFromTaxableIncome`).get.toString()).toBe(`191334.00`);
    expectDollars(g, {
      '/wages': `650000.00`,
      '/interestIncome': `2000.00`,
      [`${interestPath}/taxableInterest`]: `2000.00`,
      '/totalIncome': `652000.00`,
      '/agi': `652000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `635900.00`,
      '/tentativeTaxFromTaxableIncome': `191334.00`,
      [`/formW2s/#${profileADW2.id}/oasdiWages`]: `184500.00`,
      [`/formW2s/#${profileADW2.id}/oasdiWithholding`]: `11439.00`,
      [`/formW2s/#${profileADW2.id}/medicareWages`]: `650000.00`,
      [`/formW2s/#${profileADW2.id}/medicareWithholding`]: `13475.00`,
    });
  });

  it(`Form 6251 line 2a adds back the standard deduction and the phased exemption leaves line 11 at $0`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    // Inside the band [RP p. 17 §4.10]: threshold $500,000, complete phaseout $680,200.
    expect(amti).toBe(652000);
    expect(amti).toBeGreaterThan(500000);
    expect(amti).toBeLessThan(680200);
    // IRC §55(d) exemption $90,100 [RP p. 16 §4.10], reduced by 50% of the excess over $500,000. 26 U.S.C.
    // §55(d)(2), (d)(3) as amended by P.L. 119-21 — 50%, not 25% [55d].
    const line5 = 90100 - 0.5 * (amti - 500000);
    expect(line5).toBe(14100);
    const line6 = amti - line5;
    expect(line6).toBe(637900);
    expect(line6).toBeGreaterThan(244500);
    // 26% × $244,500 + 28% × ($637,900 − $244,500) = 173,722. §55(b)(1)(A); [RP] §4.10.
    const tmtCents = 244500 * 26 + (line6 - 244500) * 28;
    expect(tmtCents).toBe(17372200);
    expect(get(g, `/form6251Line7`).get.toString()).toBe(`173722.00`);
    expect(get(g, `/form6251Line10`).get.toString()).toBe(`191334.00`);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251RateOffset': `4890.00`,
      '/form6251Line1a': `16100.00`,
      '/form6251Line1b': `635900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line4': `652000.00`,
      '/form6251ExemptionReduction': `76000.00`,
      '/form6251Line5': `14100.00`,
      '/form6251Line6': `637900.00`,
      '/form6251Line7': `173722.00`,
      '/form6251Line9': `173722.00`,
      '/form6251Line10': `191334.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
    // Who Must File item 1 is line 7 greater than line 10. 173,722 is not greater than 191,334.
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(false);
  });

  it(`Form 8959 Additional Medicare Tax is $4,050 and Form 8960 is $76`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(true);
    expect(get(g, `/requiresForm8960`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8959`) as string).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    const line6 = Number(get(g, `/form8959Line6`).get.toString());
    expect(line6).toBe(450000);
    // ($650,000 − $200,000) × 0.9% = $4,050. 26 U.S.C. §3101(b)(2).
    expect(line6 * 9).toBe(4050000);
    const nii = Number(get(g, `/form8960Line16`).get.toString());
    const magiExcess = Number(get(g, `/form8960Line15`).get.toString());
    expect(nii).toBe(2000);
    expect(magiExcess).toBe(452000);
    expect(nii).toBeLessThan(magiExcess);
    // 3.8% × $2,000 = $76. 26 U.S.C. §1411(a)(1).
    expect(nii * 38).toBe(76000);
    const box6 = Number(get(g, `/formW2s/#${profileADW2.id}/medicareWithholding`).get.toString());
    // 1.45% × $650,000 = $9,425. Box 6 $13,475 − $9,425 = $4,050, the extra 0.9%.
    expect(box6).toBe(13475);
    const regularMedicareCents = (650000 * 145) / 100;
    expect(regularMedicareCents).toBe(942500);
    expect(box6 * 100 - regularMedicareCents).toBe(405000);
    expectDollars(g, {
      '/form8959Line1': `650000.00`,
      '/form8959Line4': `650000.00`,
      '/form8959Threshold': `200000.00`,
      '/form8959Line6': `450000.00`,
      '/form8959Line7': `4050.00`,
      '/form8959Line12': `4050.00`,
      '/form8959Line18': `0.00`,
      '/line17bAdditionalMedicareTax': `4050.00`,
      '/form8959Line19': `13475.00`,
      '/form8959Line21': `9425.00`,
      '/form8959Line22': `4050.00`,
      '/form8959Line24': `4050.00`,
      '/form8960Line1': `2000.00`,
      '/form8960Line2': `0.00`,
      '/form8960Line8': `2000.00`,
      '/form8960Line12': `2000.00`,
      '/form8960Line13': `652000.00`,
      '/form8960Line14': `200000.00`,
      '/form8960Line15': `452000.00`,
      '/form8960Line16': `2000.00`,
      '/form8960Line17': `76.00`,
      '/schedule2Line6NetInvestmentIncomeTax': `76.00`,
    });
  });

  it(`total tax is $195,460, payments are $194,684, and the amount owed is $776`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expectDollars(g, {
      '/totalTentativeTax': `191334.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `191334.00`,
      '/totalAdditionalTaxesOwed': `0.00`,
      '/line21OfSchedule2': `4126.00`,
      '/totalTax': `195460.00`,
      '/formW2Withholding': `190634.00`,
      '/otherFormWithholding': `4050.00`,
      '/totalWithholding': `194684.00`,
      '/totalPayments': `194684.00`,
      '/overpayment': `0.00`,
      '/balanceDue': `776.00`,
    });
  });

  it(`Florida resident: no state return, and Schedule B, Schedule 2, Form 8959, and Form 8960 print`, () => {
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileADW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S2`, `IRS8959`, `IRS8960`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS6251`, `IRS1040SA`, `IRS1040SD`, `IRS1040S1`, `PA40`, `IRS1040S8812`, `IRS1040EIC`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileAD-complete.json is the persisted profileADFlSingleAmtNiit return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAD-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AE, Golden AE, Florida single, Schedule K-1 (Form 1041) box 12 code A`, () => {
  // Pax Example. Single, full-year Florida resident [FL]; born 1991-04-12 (under 65, after January 1, 1962), SSN
  //   444-00-2032 (group 00 [SSA], the next serial after Golden AD). Address 123 Example St, Jacksonville, FL 32202.
  //   No dependents. Standard deduction. No dividends, no sales, no Schedule C.
  // W-2, Example Biscayne Payroll LLC. Box 1, box 3, and box 5 $180,000. Box 4 is 6.2% × 180,000 = 11,160
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 180,000 = 2,610 [3101]. No 0.9% [3102]: this employer paid under
  //   $200,000. Box 2 is $36,000. No box 15, 16, or 17. The nonstandard/corrected choice is neither.
  // Schedule K-1 (Form 1041), Example Harbor Trust. Box 1 $5,000 is interest. Beneficiary's Instructions for
  //   Schedule K-1 (Form 1041) (2025) PDF p. 2, Box 1: Form 1040 line 2b and Schedule B Part I line 1, if applicable.
  //   Box 12 code A $40,000 is Form 6251 line 2j. 2026 draft Instructions for Schedule K-1 (Form 1041), PDF p. 4:
  //   code A is the total on Form 6251 line 2j. Codes B through I are no. Code J is no. Boxes 2a, 2b, 3, 4a, 5, 6,
  //   7, and 8 are $0. /hasAmtPreferenceItems is no.
  // Form 1040: line 1a $180,000. Line 2b $5,000. Line 9 and line 11b (AGI) 185,000. Line 12e standard deduction
  //   16,100. Rev. Proc. 2025-32 §4.14(1), PDF p. 18. Line 15 taxable income 168,900. Over $100,000, so the Tax
  //   Computation Worksheet [GI p. 36]. [RP] p. 11 §4.01 Table 3: "Over $105,700 but not over $201,775 $17,966 plus
  //   24% of the excess over $105,700": 17,966 + 24% × (168,900 − 105,700) = 17,966 + 15,168 = 33,134.
  // Form 6251 [6251] [55] [55d]: line 1a 16,100; line 1b 168,900; line 2a 16,100 (IRC §56(b)(1)(E)); line 2j
  //   40,000. Line 4 AMTI 225,000. Under the $500,000 phaseout threshold [RP p. 17], so line 5 is the unmarried
  //   exemption $90,100 [RP p. 16]. Line 6 134,900, not over the $244,500 28% breakpoint, so line 7 is 26% ×
  //   134,900 = 35,074. Line 9 35,074. Line 10 regular tax 33,134. Line 11 AMT 1,940, Schedule 2 line 2. Who Must
  //   File item 1 attaches the form.
  // The same return with line 2j at $0 has tentative minimum tax 26% × (185,000 − 90,100) = 24,674 and AMT $0.
  // No Form 8959 [3101]: Medicare wages $180,000 are not over $200,000. No Form 8960 [1411]: MAGI $185,000 is not
  //   over $200,000. Schedule B is required because interest is over $1,500.
  // Form 1040: line 16 33,134; line 17 1,940; line 24 total tax 35,074; line 25a 36,000; refund 926. No Florida
  //   return [FL].
  const g = graph(profileAEFlSingleK1Amt);
  const estatePath = `/scheduleEEstates/#${profileAEEstateId}`;

  it(`Form 1040 income, the standard deduction, and line 16 tax`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/primaryFiler/age65OrOlder`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/requiresScheduleBForInterest`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(true);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/hasForeignAccounts`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleBPartIII`).get).toBe(false);
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(168900);
    // [RP] p. 11 §4.01 Table 3. 17,966 + 24% × 63,200 = 33,134.
    const regularCents = 17966 * 100 + (taxable - 105700) * 24;
    expect(regularCents).toBe(3313400);
    expect(get(g, `/tentativeTaxFromTaxableIncome`).get.toString()).toBe(`33134.00`);
    expectDollars(g, {
      '/wages': `180000.00`,
      '/interestIncome': `5000.00`,
      [`${estatePath}/box1`]: `5000.00`,
      '/totalIncome': `185000.00`,
      '/agi': `185000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `168900.00`,
      '/tentativeTaxFromTaxableIncome': `33134.00`,
      [`/formW2s/#${profileAEW2.id}/oasdiWages`]: `180000.00`,
      [`/formW2s/#${profileAEW2.id}/oasdiWithholding`]: `11160.00`,
      [`/formW2s/#${profileAEW2.id}/medicareWages`]: `180000.00`,
      [`/formW2s/#${profileAEW2.id}/medicareWithholding`]: `2610.00`,
    });
  });

  it(`Schedule B lists the estate as the Part I payer, and Schedule E line 37 stays $0`, () => {
    // Beneficiary's Instructions (2025) PDF p. 2, Box 1: the estate name is the Schedule B Part I payer.
    expect(get(g, `/scheduleBPartIRow0Payer`).get).toBe(`Example Harbor Trust`);
    expect(get(g, `/scheduleBPartIRow0Amount`).get.toString()).toBe(`5000.00`);
    expect(get(g, `/scheduleBPartIRow1Payer`).complete).toBe(false);
    // Box 1 and box 12 code A are not Schedule E line 33. Line 37 stays $0.
    expect(get(g, `/scheduleEPartIIILine37`).get.toString()).toBe(`0.00`);
    expect(get(g, `/scheduleELine41`).get.toString()).toBe(`0.00`);
    expect(get(g, `/pdfIncludeScheduleE`).complete).toBe(true);
    expect(get(g, `/pdfIncludeScheduleE`).get).toBe(true);
  });

  it(`Form 6251 line 2j is the K-1 box 12 code A and line 11 is $1,940`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtMfsAddBack`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `${estatePath}/hasBox12CodesBThroughI`).get).toBe(false);
    expect(get(g, `${estatePath}/hasBox12CodeJ`).get).toBe(false);
    const amti = Number(get(g, `/form6251Line4`).get.toString());
    expect(amti).toBe(225000);
    expect(amti).toBeLessThan(500000);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    expect(line6).toBe(134900);
    expect(line6).toBeLessThanOrEqual(244500);
    // 26% × $134,900 = $35,074. §55(b)(1)(A); [RP] §4.10. The 28% rate does not apply.
    expect(line6 * 26).toBe(3507400);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251Line1a': `16100.00`,
      '/form6251Line1b': `168900.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `0.00`,
      '/form6251Line2j': `40000.00`,
      '/form6251Line4': `225000.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `134900.00`,
      '/form6251Line7': `35074.00`,
      '/form6251Line9': `35074.00`,
      '/form6251Line10': `33134.00`,
      '/amt': `1940.00`,
      '/schedule2Line2': `1940.00`,
    });
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
  });

  it(`the same return with line 2j at $0 has tentative minimum tax $24,674 and AMT $0`, () => {
    const control = graph({
      ...profileAEFlSingleK1Amt,
      [`${estatePath}/box12CodeA`]: createDollarWrapper(`0`),
    });
    const line6 = Number(get(control, `/form6251Line6`).get.toString());
    expect(line6).toBe(94900);
    expect(line6 * 26).toBe(2467400);
    expectDollars(control, {
      '/interestIncome': `5000.00`,
      '/agi': `185000.00`,
      '/tentativeTaxFromTaxableIncome': `33134.00`,
      '/form6251Line2j': `0.00`,
      '/form6251Line4': `185000.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `94900.00`,
      '/form6251Line7': `24674.00`,
      '/form6251Line9': `24674.00`,
      '/form6251Line10': `33134.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
    expect(get(control, `/form6251Required`).get).toBe(false);
  });

  it(`Form 8959 and Form 8960 do not apply`, () => {
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8959`) as string).get).toBe(false);
    expect(get(g, pdfIncludeWhen(`IRS8960`) as string).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8959Unsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm8960Unsupported`).get).toBe(false);
    expect(Number(get(g, `/formW2s/#${profileAEW2.id}/medicareWages`).get.toString())).toBeLessThan(200000);
    expect(Number(get(g, `/agi`).get.toString())).toBeLessThan(200000);
  });

  it(`total tax is $35,074, withholding is $36,000, and the refund is $926`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/needsToFileForm8962`).get).toBe(false);
    expect(get(g, `/requiresSchedule1`).get).toBe(true);
    expect(get(g, `/schedule1Line5`).get.toString()).toBe(`0.00`);
    expectDollars(g, {
      // Line 18 is line 16 plus line 17. Line 16 stays on /tentativeTaxFromTaxableIncome.
      '/totalTentativeTax': `35074.00`,
      '/totalAdditionalTaxesOwed': `1940.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `35074.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `35074.00`,
      '/formW2Withholding': `36000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `36000.00`,
      '/totalPayments': `36000.00`,
      '/overpayment': `926.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`Florida resident: no state return, and Schedule B, Schedule 1, Schedule 2, Schedule E, and Form 6251 print`, () => {
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileAEW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS1040SB`, `IRS1040S1`, `IRS1040S2`, `IRS1040SE`, `IRS6251`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [`IRS8959`, `IRS8960`, `IRS1040SA`, `IRS1040SD`, `PA40`, `IRS1040S8812`, `IRS1040EIC`]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileAE-complete.json is the persisted profileAEFlSingleK1Amt return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAE-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIII`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AE negative rows (each stops the return)`, () => {
  const estatePath = `/scheduleEEstates/#${profileAEEstateId}`;
  const stops = (facts: Record<string, unknown>, knockout: string) => {
    const n = graph(facts);
    expect(submissionBlockingFacts).toContain(knockout);
    expect(get(n, knockout).complete, knockout).toBe(true);
    expect(get(n, knockout).get, knockout).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(n, `/flowIsKnockedOut`).get).toBe(true);
    return n;
  };

  it(`AMT preference items stop the return`, () => {
    stops(
      { ...profileAEFlSingleK1Amt, '/hasAmtPreferenceItems': createBooleanWrapper(true) },
      `/flowKnockoutAmtPreferenceItems`
    );
  });

  it(`Schedule K-1 (Form 1041) box 12 code B stops the return`, () => {
    stops(
      {
        ...profileAEFlSingleK1Amt,
        [`${estatePath}/hasBox12CodesBThroughI`]: createBooleanWrapper(true),
      },
      `/flowKnockoutScheduleEPartIIIBox12CodesBThroughI`
    );
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AF, Golden AF, FL to PA part-year, wages only`, () => {
  // Wynn Example, born 1990-08-19. Single, under 65, not blind. No dependents. Moved FL → PA; the move date
  //   2026-04-01 is the first day in Pennsylvania, so the PA residency period is 04/01/2026–12/31/2026. Address 123
  //   Example St, Harrisburg, PA 17101 (the year-end home). SSN is 444-00-2033, group 00 [SSA], the next serial after
  //   Golden AE. No Form 1099-INT. School code 22275, because the filer lived in Pennsylvania on December 31.
  //   PA-40 IN (2025) p. 6. TODO: re-cite once the 2026 PA booklet posts.
  // W-2 #1, Example Bayside Payroll LLC, Florida employer. Boxes 1, 3, and 5 $30,000. Box 2 $3,000. Boxes 15, 16, and
  //   17 are empty. Box 4 is 6.2% × 30,000 = 1,860 (26 U.S.C. 3101(a)). Box 6 is 1.45% × 30,000 = 435
  //   (26 U.S.C. 3101(b)(1)). The filer allocates $5,000 to the PA residency period
  //   (/formW2s/*/paPartYearResidentPeriodWages).
  // W-2 #2, Example Keystone Payroll LLC, Pennsylvania employer. Boxes 1, 3, 5, and 16 $60,000. Box 2 $8,500. Box 17
  //   $1,842. Box 4 is 6.2% × 60,000 = 3,720. Box 6 is 1.45% × 60,000 = 870. No nonresident PA-source pay. PA-40 IN
  //   (2025) p. 10 and p. 43. 72 P.S. §7303(a)(1) is the compensation class.
  // Form 1040: line 1z $90,000. No interest, so line 2b is $0 and Schedule B is not required. Line 9 and line 11 AGI
  //   $90,000. Line 12e standard deduction $16,100. Rev. Proc. 2025-32 §4.14(1). Line 15 taxable income $73,900.
  // Line 16, Tax Table. Instructions for Form 1040 (2025) p. 36: taxable income under $100,000 uses the Tax Table.
  //   Row $73,900–$73,950, midpoint $73,925. Rev. Proc. 2025-32 §4.01 Table 3: $5,800 plus 22% of the excess over
  //   $50,400. $5,800 + 22% × ($73,925 − $50,400) = $5,800 + $5,175.50 = $10,975.50, which rounds to $10,976.
  // Line 24 is $10,976. Line 25a is $3,000 + $8,500 = $11,500. Line 34 refund is $524. The result is a refund, so
  //   Form 2210 is not filed. No Form 8959: Medicare wages $90,000 are under $200,000. No Form 6251 is required:
  //   AMTI is AGI $90,000, under the $90,100 unmarried exemption. Rev. Proc. 2025-32 §4.10.
  // PA-40. Oval (P). 72 P.S. §7302(a) is 3.07%. Line 1a is $5,000 + $60,000 = $65,000. Lines 9 and 11 are $65,000.
  //   Line 12 is 65,000 × 307/10000 = $1,995.50. PA-40 IN (2025) p. 21, LINE 12. Lines 13 and 24 are box 17, $1,842.
  //   Tax due is $153.50. Florida levies no personal income tax. Fla. Const. art. VII §5(a) [FL].
  const g = graph(profileAFFlToPaWages);

  it(`Form 1040 wages, the standard deduction, taxable income $73,900, and tax $10,976`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/usesQdcgTaxWorksheet`).get).toBe(false);
    // [RP] §4.01 Table 3. 5,800 + 22% × (73,925 − 50,400) = 10,975.50, which rounds to 10,976.
    const midpoint = 73925;
    const unrounded = 5800 * 100 + (midpoint - 50400) * 22;
    expect(unrounded).toBe(1097550);
    expect(Math.round(unrounded / 100)).toBe(10976);
    expectDollars(g, {
      '/wages': `90000.00`,
      '/employerIncomeSubtotal': `90000.00`,
      '/interestIncome': `0.00`,
      '/totalIncome': `90000.00`,
      '/agi': `90000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/schedule1ALine44': `0.00`,
      '/totalDeductions': `16100.00`,
      '/taxableIncome': `73900.00`,
      '/tentativeTaxFromTaxableIncome': `10976.00`,
      [`/formW2s/#${profileAFFlW2.id}/oasdiWages`]: `30000.00`,
      [`/formW2s/#${profileAFFlW2.id}/oasdiWithholding`]: `1860.00`,
      [`/formW2s/#${profileAFFlW2.id}/medicareWages`]: `30000.00`,
      [`/formW2s/#${profileAFFlW2.id}/medicareWithholding`]: `435.00`,
      [`/formW2s/#${profileAFFlW2.id}/paPartYearResidentPeriodWages`]: `5000.00`,
      [`/formW2s/#${profileAFPaW2.id}/oasdiWages`]: `60000.00`,
      [`/formW2s/#${profileAFPaW2.id}/oasdiWithholding`]: `3720.00`,
      [`/formW2s/#${profileAFPaW2.id}/medicareWages`]: `60000.00`,
      [`/formW2s/#${profileAFPaW2.id}/medicareWithholding`]: `870.00`,
      [`/formW2s/#${profileAFPaW2.id}/stateWages`]: `60000.00`,
      [`/formW2s/#${profileAFPaW2.id}/stateWithholding`]: `1842.00`,
    });
    expect(get(g, `/formW2s/#${profileAFFlW2.id}/writableStateWages` as string).complete).toBe(false);
    expect(get(g, `/formW2s/#${profileAFFlW2.id}/writableStateWithholding` as string).complete).toBe(false);
  });

  it(`total tax is $10,976, withholding is $11,500, and the refund is $524`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(false);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(false);
    expect(get(g, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `10976.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `10976.00`,
      '/totalTax': `10976.00`,
      '/formW2Withholding': `11500.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `11500.00`,
      '/totalPayments': `11500.00`,
      '/overpayment': `524.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`PA-40 lines 1a, 9, and 11 are $65,000, line 12 is $1,995.50, and tax due is $153.50`, () => {
    expect(get(g, `/stateReturnIsPaPartYear`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(true);
    expect(get(g, `/paResidencyStatusPartYear`).get).toBe(true);
    expect(get(g, `/paPartYearMovedOut`).get).toBe(false);
    expect(get(g, `/paPartYearMove`).get.toString()).toBe(`flToPa`);
    expect(get(g, `/paPartYearMoveDate`).get.toString()).toBe(`2026-04-01`);
    expect(get(g, `/paSchoolCodeMovedOut`).get).toBe(false);
    expect(get(g, `/paAskSchoolDistrictCode`).get).toBe(true);
    expect(get(g, `/paSchoolCode`).get).toBe(`22275`);
    expect(get(g, `/paSpCouldQualify`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaScheduleA`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaScheduleA`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaPartYear`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaPartYear`).get).toBe(false);
    expect(get(g, `/flowKnockoutPaNonresidentPaSourcePay`).complete).toBe(true);
    expect(get(g, `/flowKnockoutPaNonresidentPaSourcePay`).get).toBe(false);
    const line11 = Number(get(g, `/paLine11`).get.toString());
    expect(line11).toBe(65000);
    // 72 P.S. §7302(a); [PA] p. 21, LINE 12. 65,000 × 307/10000 = 1,995.50 exactly.
    expect((line11 * 307) / 10000).toBe(1995.5);
    expectDollars(g, {
      [`/formW2s/#${profileAFFlW2.id}/paCompensation`]: `5000.00`,
      [`/formW2s/#${profileAFPaW2.id}/paCompensation`]: `60000.00`,
      '/paLine1a': `65000.00`,
      '/paLine1c': `65000.00`,
      '/paLine2': `0.00`,
      '/paLine9': `65000.00`,
      '/paLine10': `0.00`,
      '/paLine11': `65000.00`,
      '/paLine12': `1995.50`,
      '/paLine13': `1842.00`,
      '/paLine15': `0.00`,
      '/paLine21': `0.00`,
      '/paLine24': `1842.00`,
      '/paLine26': `153.50`,
      '/paLine29': `0.00`,
      '/stateTaxLiability': `1995.50`,
      '/stateAmountOwed': `153.50`,
      '/stateRefund': `0.00`,
    });
  });

  it(`Form 1040 and the PA-40 are in the package`, () => {
    for (const form of [`IRS1040`, `PA40`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [
      `IRS1040SB`,
      `IRS1040SD`,
      `IRS1040SA`,
      `IRS6251`,
      `IRS8959`,
      `IRS8960`,
      `IRS1040S1`,
      `IRS1040S2`,
    ]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
  });

  it(`golden-profileAF-complete.json is the persisted profileAFFlToPaWages return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAF-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});

describe(`golden end-to-end scenario (synthetic data): profile AG, Golden AG, Florida single itemizer, Form 6251 AMT`, () => {
  // Vale Example, born 1988-12-02. Single, under 65, not blind. No dependents. Full-year Florida [FL]. Address 123
  //   Example St, Miami, FL 33101. SSN is 444-00-2034, group 00 [SSA], the next serial after Golden AF. Itemizes.
  // W-2, Example Palmetto Payroll LLC. Boxes 1, 3, and 5 $100,000. Box 2 $13,000. Box 4 is 6.2% × 100,000 = 6,200
  //   (26 U.S.C. 3101(a)). Box 6 is 1.45% × 100,000 = 1,450 [3101]. No 0.9% [3102]: this employer paid under
  //   $200,000. No box 15, 16, or 17. The nonstandard/corrected choice is neither.
  // Form 1099-INT, Example Palmetto Bond: box 1 $0, box 8 $40,000, box 9 $40,000. Box 9 is included in box 8.
  //   Form 1040 line 2a is box 8. 26 U.S.C. 103(a): tax-exempt interest is not gross income. Taxable interest is $0,
  //   which is not over $1,500, so Schedule B is not required. Box 9 is Form 6251 line 2g. 26 U.S.C. 57(a)(5).
  //   Instructions for Form 6251 (2026 draft) line 2g, p. 5.
  // Schedule A (2026 draft). Line 5b $40,400. Lines 5a and 5c $0. Line 5d $40,400. Line 5e is the smaller of line 5d
  //   and $40,400. IRC §164(b)(6)–(7). No mortgage interest and no gifts, so line 18 is $40,400. The single standard
  //   deduction is $16,100. Rev. Proc. 2025-32 §4.14(1). $40,400 is more, so the filer itemizes.
  // Form 1040: line 1a, line 9, and line 11 (AGI) 100,000. Line 12 is 40,400. Line 15 taxable income 59,600.
  // Line 16, Tax Table [GI p. 36]. Row $59,600–$59,650, midpoint $59,625. [RP] §4.01 Table 3: $5,800 plus 22% of the
  //   excess over $50,400. 5,800 + 22% × (59,625 − 50,400) = 5,800 + 2,029.50 = 7,829.50, which rounds to $7,830.
  // Form 6251 [6251] [55] [55d]. Instructions for Form 6251 (2026 draft): line 2a p. 3, line 2g p. 5, Exemption
  //   Worksheet p. 10. Line 1a is the $40,400 itemized deduction. Line 1b is 59,600. Line 2a is Schedule A line 5e,
  //   $40,400. IRC §56(b)(1)(A)(ii). Line 2g is $40,000. Line 4 AMTI is 59,600 + 40,400 + 40,000 = 140,000. Under the
  //   $500,000 phaseout threshold [RP §4.10], so line 5 is the unmarried exemption $90,100. Line 6 is 49,900, not over
  //   the $244,500 28% breakpoint, so line 7 is 26% × 49,900 = 12,974. IRC §55(b)(1)(A). Line 9 is 12,974. Line 10 is
  //   7,830. Line 11 is 12,974 − 7,830 = 5,144, Schedule 2 line 2.
  // Form 1040 line 24 total tax is 12,974. Line 25a is 13,000. The refund is 26. No Form 8959. No Form 8960. No
  //   Florida return [FL].
  const g = graph(profileAGFlSingleItemizerAmt);

  it(`Form 1040 income leaves tax-exempt interest off AGI`, () => {
    expect(get(g, `/filingStatus`).get.toString()).toBe(`single`);
    expect(get(g, `/primaryFiler/tin/isSSN`).get).toBe(true);
    expect(get(g, `/requiresScheduleB`).get).toBe(false);
    expect(get(g, `/flowKnockoutHasBonds`).get).toBe(false);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).complete).toBe(true);
    expect(get(g, `/flowKnockoutSpecifiedPrivateActivityBondInterestExceedsBox8`).get).toBe(false);
    const interestPath = `/interestReports/#${profileAGInterestId}`;
    expect(get(g, `${interestPath}/payer`).get.toString()).toBe(`Example Palmetto Bond`);
    expectDollars(g, {
      '/wages': `100000.00`,
      '/taxExemptInterest': `40000.00`,
      '/interestIncome': `0.00`,
      [`${interestPath}/taxExemptInterest`]: `40000.00`,
      [`${interestPath}/specifiedPrivateActivityBondInterest`]: `40000.00`,
      '/totalIncome': `100000.00`,
      '/agi': `100000.00`,
      [`/formW2s/#${profileAGW2.id}/oasdiWages`]: `100000.00`,
      [`/formW2s/#${profileAGW2.id}/oasdiWithholding`]: `6200.00`,
      [`/formW2s/#${profileAGW2.id}/medicareWages`]: `100000.00`,
      [`/formW2s/#${profileAGW2.id}/medicareWithholding`]: `1450.00`,
    });
  });

  it(`Schedule A line 5e and line 18 are the $40,400 real estate tax`, () => {
    expect(get(g, `/scheduleASaltLimit`).get.toString()).toBe(`40400.00`);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAUnsupported`).get).toBe(false);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).complete).toBe(true);
    expect(get(g, `/flowKnockoutScheduleAOverallLimit`).get).toBe(false);
    expect(get(g, `/itemizesDeductions`).get).toBe(true);
    expectDollars(g, {
      '/scheduleAStateLocalIncomeOrSalesTax': `0.00`,
      '/scheduleARealEstateTaxes': `40400.00`,
      '/scheduleAPersonalPropertyTaxes': `0.00`,
      '/scheduleALine5d': `40400.00`,
      '/scheduleALine5e': `40400.00`,
      '/scheduleAMortgageInterest': `0.00`,
      '/scheduleACashGifts': `0.00`,
      '/scheduleALine13': `0.00`,
      '/scheduleALine18': `40400.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `40400.00`,
    });
  });

  it(`taxable income is $59,600 and the Tax Table tax is $7,830`, () => {
    const taxable = Number(get(g, `/taxableIncome`).get.toString());
    expect(taxable).toBe(59600);
    // [RP] §4.01 Table 3. Midpoint 59,625. 5,800 + 22% × (59,625 − 50,400) = 7,829.50, which rounds to 7,830.
    const midpoint = 59625;
    const unrounded = 5800 * 100 + (midpoint - 50400) * 22;
    expect(unrounded).toBe(782950);
    expect(Math.round(unrounded / 100)).toBe(7830);
    expectDollars(g, {
      '/totalDeductions': `40400.00`,
      '/taxableIncome': `59600.00`,
      '/tentativeTaxFromTaxableIncome': `7830.00`,
    });
  });

  it(`Form 6251 line 2a is $40,400, line 2g is $40,000, and line 11 is $5,144`, () => {
    expect(get(g, `/hasAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).complete).toBe(true);
    expect(get(g, `/flowKnockoutAmtPreferenceItems`).get).toBe(false);
    expect(get(g, `/flowKnockoutAmtPreferenceItemsUnanswered`).get).toBe(false);
    expect(get(g, `/form6251UsesPartIII`).get).toBe(false);
    expect(get(g, `/form6251Required`).get).toBe(true);
    expect(get(g, pdfIncludeWhen(`IRS6251`) as string).get).toBe(true);
    const line6 = Number(get(g, `/form6251Line6`).get.toString());
    // 26% × 49,900 = 12,974 exactly. [6251] line 7; [55]; [RP] §4.10 breakpoint $244,500.
    expect(line6).toBe(49900);
    expect(line6).toBeLessThanOrEqual(244500);
    expect(line6 * 26).toBe(1297400);
    expectDollars(g, {
      '/form6251ExemptionAmount': `90100.00`,
      '/form6251PhaseoutThreshold': `500000.00`,
      '/form6251RateBreakpoint': `244500.00`,
      '/form6251Line1a': `40400.00`,
      '/form6251Line1b': `59600.00`,
      '/form6251Line2a': `40400.00`,
      '/form6251Line2g': `40000.00`,
      '/form6251Line4': `140000.00`,
      '/form6251ExemptionReduction': `0.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `49900.00`,
      '/form6251Line7': `12974.00`,
      '/form6251Line9': `12974.00`,
      '/form6251Line10': `7830.00`,
      '/amt': `5144.00`,
      '/schedule2Line1z': `0.00`,
      '/schedule2Line2': `5144.00`,
      '/totalAdditionalTaxesOwed': `5144.00`,
    });
  });

  it(`the same inputs with the standard deduction: line 16 is $13,176, Form 6251 line 7 is $12,974, and AMT is $0`, () => {
    // Same W-2 and Form 1099-INT. /scheduleAWantsToItemize is no, so line 12e is the $16,100 standard deduction.
    //   [RP] §4.14(1). Line 15 is 83,900. Tax Table row $83,900–$83,950, midpoint $83,925. [RP] §4.01 Table 3:
    //   5,800 + 22% × (83,925 − 50,400) = 5,800 + 7,375.50 = 13,175.50, which rounds to 13,176.
    // Form 6251 line 2a is then line 12e, $16,100. Instructions for Form 6251 (2026 draft) line 2a, p. 3. Line 2g
    //   stays $40,000. Line 4 is 83,900 + 16,100 + 40,000 = 140,000. Exemption Worksheet p. 10: line 5 is $90,100.
    //   Line 6 is 49,900. Line 7 is 26% × 49,900 = 12,974. Line 10 is 13,176, so line 11 is $0. IRC §55(b)(1)(A),
    //   §55(d), §56(b)(1)(A)(ii), §57(a)(5).
    const control = graph({
      ...profileAGFlSingleItemizerAmt,
      '/scheduleAWantsToItemize': createBooleanWrapper(false),
    });
    const midpoint = 83925;
    const unrounded = 5800 * 100 + (midpoint - 50400) * 22;
    expect(unrounded).toBe(1317550);
    expect(Math.round(unrounded / 100)).toBe(13176);
    const line6 = Number(get(control, `/form6251Line6`).get.toString());
    expect(line6).toBe(49900);
    expect(line6 * 26).toBe(1297400);
    expect(get(control, `/itemizesDeductions`).get).toBe(false);
    expect(get(control, `/wantsStandardDeduction`).get).toBe(true);
    expect(get(control, `/flowIsKnockedOut`).get).toBe(false);
    expectDollars(control, {
      '/agi': `100000.00`,
      '/taxExemptInterest': `40000.00`,
      '/standardDeduction': `16100.00`,
      '/standardOrItemizedDeductions': `16100.00`,
      '/taxableIncome': `83900.00`,
      '/tentativeTaxFromTaxableIncome': `13176.00`,
      '/form6251Line2a': `16100.00`,
      '/form6251Line2g': `40000.00`,
      '/form6251Line4': `140000.00`,
      '/form6251Line5': `90100.00`,
      '/form6251Line6': `49900.00`,
      '/form6251Line7': `12974.00`,
      '/form6251Line9': `12974.00`,
      '/form6251Line10': `13176.00`,
      '/amt': `0.00`,
      '/schedule2Line2': `0.00`,
    });
  });

  it(`total tax is $12,974, withholding is $13,000, and the refund is $26`, () => {
    expect(get(g, `/requiresSchedule2`).get).toBe(true);
    expect(get(g, `/requiresForm8959`).get).toBe(false);
    expect(get(g, `/requiresForm8960`).get).toBe(false);
    expect(get(g, `/requiresSchedule1`).complete).toBe(false);
    expect(get(g, `/requiresScheduleD`).get).toBe(false);
    expect(get(g, `/totalCtc`).get.toString()).toBe(`0.00`);
    expect(get(g, `/earnedIncomeCredit`).get.toString()).toBe(`0.00`);
    expect(get(g, `/form2210AskPartII`).get).toBe(false);
    expect(get(g, `/flowKnockoutForm2210`).complete).toBe(true);
    expect(get(g, `/flowKnockoutForm2210`).get).toBe(false);
    expect(get(g, `/dueRefund`).get).toBe(true);
    expectDollars(g, {
      '/totalTentativeTax': `12974.00`,
      '/totalAdditionalTaxesOwed': `5144.00`,
      '/nonRefundableCredits': `0.00`,
      '/taxLessNonRefundableCredits': `12974.00`,
      '/line21OfSchedule2': `0.00`,
      '/totalTax': `12974.00`,
      '/formW2Withholding': `13000.00`,
      '/otherFormWithholding': `0.00`,
      '/totalWithholding': `13000.00`,
      '/totalPayments': `13000.00`,
      '/overpayment': `26.00`,
      '/balanceDue': `0.00`,
    });
  });

  it(`Florida resident: no state return, and Form 1040, Schedule A, Form 6251, and Schedule 2 print`, () => {
    const choice = JSON.parse(g.toJSON())[`/formW2s/#${profileAGW2.id}/nonstandardOrCorrectedChoice`] as {
      item: { value: string[]; enumOptionsPath: string };
    };
    expect(choice.item.value).toEqual([`neither`]);
    expect(choice.item.enumOptionsPath).toBe(`/w2NonstandardCorrectedOptions`);
    expect(get(g, `/livedInFl`).get).toBe(true);
    expect(get(g, `/stateReturnIsFl`).get).toBe(true);
    expect(get(g, `/stateReturnPaFiled`).get).toBe(false);
    expect(get(g, `/stateReturnComputed`).get).toBe(false);
    expect(get(g, `/hasNoStateIncomeTax`).get).toBe(true);
    expect(get(g, `/flowKnockoutStateReturn`).get).toBe(false);
    expect(get(g, `/flowKnockoutUnsupportedState`).get).toBe(false);
    for (const form of [`IRS1040`, `IRS1040SA`, `IRS6251`, `IRS1040S2`]) {
      expect(get(g, pdfIncludeWhen(form) as string).get, form).toBe(true);
    }
    for (const form of [
      `IRS1040SB`,
      `IRS1040S1`,
      `IRS1040SD`,
      `IRS8959`,
      `IRS8960`,
      `PA40`,
      `IRS1040S8812`,
      `IRS1040EIC`,
    ]) {
      const included = get(g, pdfIncludeWhen(form) as string);
      expect(included.complete && included.get === true, form).toBe(false);
    }
    for (const p of [`/stateTaxLiability`, `/stateRefund`, `/stateAmountOwed`]) {
      expect(get(g, p).complete, p).toBe(false);
    }
  });

  it(`golden-profileAG-complete.json is the persisted profileAGFlSingleItemizerAmt return`, () => {
    const exported = JSON.parse(
      fs.readFileSync(
        path.resolve(
          __dirname,
          `../../../../../backend/src/test/resources/submission-blocking/golden-profileAG-complete.json`
        ),
        `utf8`
      )
    ).facts;
    expect(exported).toEqual(JSON.parse(g.toJSON()));
  });

  it(`nothing stops the return`, () => {
    expect(get(g, `/flowIsKnockedOut`).complete).toBe(true);
    expect(get(g, `/flowIsKnockedOut`).get).toBe(false);
    expectNotStopped(g);
  });
});
