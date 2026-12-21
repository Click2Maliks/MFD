import { CALC_TAX, CalcDef, val } from './calc-types';
import { fvLumpsum, harvestTaxSaved } from './calc-math';

/**
 * Category 4 — tax rules used (as notified for FY 2025-26): equity fund LTCG
 * 12.5% with a Rs 1.25 lakh annual exemption, equity STCG 20%, debt funds
 * bought after 1 Apr 2023 taxed at slab, ELSS deductible only under the old
 * regime. Rules change with Finance Acts — always re-verify before filing.
 */
const LTCG_EXEMPTION = 125000;
const LTCG_RATE = 0.125;
const STCG_RATE = 0.2;

export const TAX_CALCULATORS: CalcDef[] = [
  {
    slug: 'ltcg-calculator',
    name: 'Equity Fund LTCG Tax',
    category: CALC_TAX,
    tagline: 'Long-term gains on equity funds: 12.5% beyond the annual exemption.',
    inputs: [
      { key: 'gain', label: 'Your long-term gain', min: 10000, max: 20000000, step: 10000, default: 500000, prefix: '\u20B9' },
      { key: 'other', label: 'Other LTCG this year', min: 0, max: 10000000, step: 10000, default: 0, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const gain = val(values, 'gain');
      const taxable = Math.max(0, gain + val(values, 'other') - LTCG_EXEMPTION);
      const tax = taxable * LTCG_RATE;
      return [
        { label: 'Exemption used', value: Math.min(LTCG_EXEMPTION, gain + val(values, 'other')) },
        { label: 'Taxable LTCG', value: taxable },
        { label: 'Tax payable @12.5%', value: tax, emphasis: 'accent' },
        { label: 'Effective rate on your gain', value: gain > 0 ? (tax / gain) * 100 : 0, format: 'pct', emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const gain = val(values, 'gain');
      const taxable = Math.max(0, gain + val(values, 'other') - LTCG_EXEMPTION);
      return (
        taxable === 0
          ? 'Your entire gain fits inside the \u20B91.25 lakh annual exemption — sell up to that amount each year and this tax stays zero.'
          : `Only gains above \u20B91.25 lakh are taxed. Realising gains up to the exemption every year (see the harvesting calculator) keeps a slice of profit permanently tax-free.`
      );
    },
  },
  {
    slug: 'stcg-vs-ltcg-calculator',
    name: 'STCG vs Waiting for LTCG',
    category: CALC_TAX,
    tagline: 'What crossing the 12-month line does to the tax on an equity gain.',
    inputs: [
      { key: 'gain', label: 'Gain on the units', min: 10000, max: 5000000, step: 10000, default: 300000, prefix: '\u20B9' },
      { key: 'monthsHeld', label: 'Holding period so far', min: 1, max: 24, step: 1, default: 11, suffix: 'mo' },
      { key: 'other', label: 'Other LTCG this year', min: 0, max: 5000000, step: 10000, default: 0, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const gain = val(values, 'gain');
      const longTerm = val(values, 'monthsHeld') >= 12;
      const ltcgTax = Math.max(0, gain + val(values, 'other') - LTCG_EXEMPTION) * LTCG_RATE;
      const stcgTax = gain * STCG_RATE;
      return [
        { label: 'Tax if sold now', value: longTerm ? ltcgTax : stcgTax, emphasis: 'accent' },
        { label: 'Tax if sold as short-term', value: stcgTax },
        { label: 'Tax if sold as long-term', value: ltcgTax },
        { label: 'Tax saved by waiting for LTCG', value: Math.max(0, stcgTax - ltcgTax), emphasis: 'accent' },
      ];
    },
    insight: (values, results) =>
      val(values, 'monthsHeld') >= 12
        ? 'This gain is already long-term: the 12.5% rate with the annual exemption applies. The waiting decision is behind you.'
        : `Crossing 12 months turns a flat 20% into 12.5% after the exemption. Waiting ${12 - val(values, 'monthsHeld')} more month(s) saves about \u20B9${Math.round(results[3].value).toLocaleString('en-IN')} — but market risk for those months is yours to judge.`,
  },
  {
    slug: 'debt-fund-tax-calculator',
    name: 'Debt Fund Tax',
    category: CALC_TAX,
    tagline: 'Debt funds bought after April 2023: gains taxed at your slab.',
    inputs: [
      { key: 'gain', label: 'Gain on redemption', min: 10000, max: 10000000, step: 10000, default: 200000, prefix: '\u20B9' },
      {
        key: 'slab',
        label: 'Your tax slab',
        min: 5,
        max: 45,
        step: 5,
        default: 30,
        suffix: '%',
        options: [
          { label: '5%', value: 5 },
          { label: '10%', value: 10 },
          { label: '15%', value: 15 },
          { label: '20%', value: 20 },
          { label: '30% (highest slab)', value: 30 },
          { label: '30% + surcharge (effective 35.88%)', value: 35.88 },
        ],
      },
    ],
    compute: (values) => {
      const gain = val(values, 'gain');
      const tax = (gain * val(values, 'slab')) / 100;
      return [
        { label: 'Gain', value: gain },
        { label: `Tax at ${val(values, 'slab')}% slab`, value: tax, emphasis: 'accent' },
        { label: 'Post-tax gain', value: gain - tax, emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `Debt fund gains are added to income and taxed at slab, with no indexation, for units bought on or after 1 April 2023. ` +
      `At a ${val(values, 'slab')}% slab, keep debt allocation efficient — arbitrage funds and equity-oriented hybrids carry different tax treatment.`,
  },
  {
    slug: 'elss-80c-calculator',
    name: 'ELSS 80C Tax Saver',
    category: CALC_TAX,
    tagline: 'Tax saved by an ELSS SIP under the old regime, and its effective cost.',
    inputs: [
      { key: 'income', label: 'Taxable income', min: 500000, max: 100000000, step: 50000, default: 1500000, prefix: '\u20B9' },
      { key: 'elss', label: 'ELSS invested this year', min: 12500, max: 150000, step: 2500, default: 150000, prefix: '\u20B9' },
      { key: 'other80c', label: 'Other 80C (PF, LIC\u2026)', min: 0, max: 150000, step: 5000, default: 60000, prefix: '\u20B9' },
      {
        key: 'slab',
        label: 'Your tax slab',
        min: 5,
        max: 30,
        step: 5,
        default: 30,
        suffix: '%',
        options: [
          { label: '5%', value: 5 },
          { label: '10%', value: 10 },
          { label: '15%', value: 15 },
          { label: '20%', value: 20 },
          { label: '30% (highest slab)', value: 30 },
        ],
      },
    ],
    compute: (values) => {
      const elss = val(values, 'elss');
      const other = val(values, 'other80c');
      const deduction = Math.min(150000, elss + other);
      const attributable = Math.max(0, Math.min(elss, deduction - other));
      const taxSaved = (deduction * val(values, 'slab')) / 100;
      return [
        { label: '80C deduction used', value: deduction },
        { label: 'Tax saved', value: taxSaved, emphasis: 'accent' },
        { label: 'Effective cost of your ELSS', value: elss - (attributable * val(values, 'slab')) / 100, emphasis: 'accent' },
      ];
    },
    insight: (values, results) =>
      `Under the old regime the government effectively funds \u20B9${Math.round(results[1].value).toLocaleString('en-IN')} of your ` +
      `investment. Remember the 3-year lock-in per instalment and that the new regime skips 80C entirely — choose the regime deliberately.`,
  },
  {
    slug: 'post-tax-return-calculator',
    name: 'Post-tax Return',
    category: CALC_TAX,
    tagline: 'What an equity lumpsum actually earns after exit tax.',
    inputs: [
      { key: 'amount', label: 'Amount invested', min: 100000, max: 20000000, step: 100000, default: 1000000, prefix: '\u20B9' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
      { key: 'years', label: 'Holding years', min: 1, max: 30, step: 1, default: 5, suffix: 'yrs' },
      { key: 'other', label: 'Other LTCG this year', min: 0, max: 5000000, step: 10000, default: 0, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const amount = val(values, 'amount');
      const years = val(values, 'years');
      const corpus = fvLumpsum(amount, val(values, 'rate'), years);
      const gain = corpus - amount;
      const taxable = Math.max(0, gain + val(values, 'other') - LTCG_EXEMPTION);
      const tax = taxable * LTCG_RATE;
      const post = corpus - tax;
      const postCagr = amount > 0 && post > 0 ? (Math.pow(post / amount, 1 / Math.max(1, years)) - 1) * 100 : 0;
      return [
        { label: 'Pre-tax corpus', value: corpus, format: 'inr-compact' },
        { label: 'Exit tax', value: tax },
        { label: 'Post-tax corpus', value: post, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Post-tax CAGR', value: postCagr, format: 'pct', emphasis: 'accent' },
      ];
    },
    insight: (values, results) =>
      `Tax trims the headline ${val(values, 'rate')}% to ${results[3].value.toFixed(2)}% a year here. ` +
      `Spreading redemptions across financial years keeps more of the gain inside the \u20B91.25 lakh annual exemption.`,
  },
  {
    slug: 'ltcg-harvesting-calculator',
    name: 'LTCG Harvesting Planner',
    category: CALC_TAX,
    tagline: 'Book gains within the annual exemption each year — reset cost, pay nothing.',
    inputs: [
      { key: 'portfolio', label: 'Equity portfolio value', min: 100000, max: 50000000, step: 100000, default: 2000000, prefix: '\u20B9' },
      { key: 'growth', label: 'Expected annual growth', min: 8, max: 18, step: 0.5, default: 12, suffix: '%' },
      { key: 'years', label: 'Years of harvesting', min: 1, max: 15, step: 1, default: 10, suffix: 'yrs' },
    ],
    compute: (values) => {
      const h = harvestTaxSaved(val(values, 'portfolio'), val(values, 'growth'), val(values, 'years'));
      return [
        { label: 'Tax-free gain booked each year', value: h.perYear, emphasis: 'accent' },
        { label: `Total harvested over ${val(values, 'years')} yrs`, value: h.totalHarvested, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Tax permanently avoided', value: h.taxSaved, emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `Sell and rebuy the same day (mind exit-load windows) so \u20B91.25 lakh of gain resets to a fresh cost basis every year. ` +
      `Over ${val(values, 'years')} years at ${val(values, 'growth')}% growth this keeps a growing share of the portfolio permanently outside the tax net.`,
  },
];
