import { CALC_RETURNS, CalcDef, val } from './calc-types';
import { fvLumpsum, fvSip } from './calc-math';

/** Category 3 — measuring returns and plugging portfolio leaks (7 calculators). */
export const RETURNS_PORTFOLIO_CALCULATORS: CalcDef[] = [
  {
    slug: 'absolute-return-calculator',
    name: 'Absolute & Annualised Return',
    category: CALC_RETURNS,
    tagline: 'Two numbers people casually call "returns" — know which one you mean.',
    inputs: [
      { key: 'invested', label: 'Amount invested', min: 10000, max: 10000000, step: 10000, default: 200000, prefix: '\u20B9' },
      { key: 'current', label: 'Current value', min: 10000, max: 50000000, step: 10000, default: 320000, prefix: '\u20B9' },
      { key: 'months', label: 'Holding period', min: 6, max: 360, step: 3, default: 36, suffix: 'mo' },
    ],
    compute: (values) => {
      const invested = val(values, 'invested');
      const current = val(values, 'current');
      const months = Math.max(1, val(values, 'months'));
      const absPct = invested > 0 ? ((current - invested) / invested) * 100 : 0;
      const cagr = invested > 0 && current > 0 ? (Math.pow(current / invested, 12 / months) - 1) * 100 : 0;
      return [
        { label: 'Absolute return', value: absPct, format: 'pct' },
        { label: 'Annualised (CAGR)', value: cagr, format: 'pct', emphasis: 'accent' },
        { label: 'Gain so far', value: current - invested },
      ];
    },
    insight: (values, results) =>
      `${results[0].value.toFixed(1)}% absolute over ${val(values, 'months')} months sounds different from ` +
      `${results[1].value.toFixed(1)}% a year — always compare funds on the annualised figure over the same window.`,
  },
  {
    slug: 'cagr-calculator',
    name: 'CAGR Calculator',
    category: CALC_RETURNS,
    tagline: 'The smooth annual growth rate between two points in time.',
    inputs: [
      { key: 'initial', label: 'Starting value', min: 10000, max: 100000000, step: 10000, default: 100000, prefix: '\u20B9' },
      { key: 'final', label: 'Ending value', min: 10000, max: 200000000, step: 10000, default: 300000, prefix: '\u20B9' },
      { key: 'years', label: 'Years between', min: 1, max: 30, step: 1, default: 5, suffix: 'yrs' },
    ],
    compute: (values) => {
      const initial = val(values, 'initial');
      const final = val(values, 'final');
      const years = Math.max(0.5, val(values, 'years'));
      const cagr = initial > 0 && final > 0 ? (Math.pow(final / initial, 1 / years) - 1) * 100 : 0;
      return [
        { label: 'CAGR', value: cagr, format: 'pct', emphasis: 'accent' },
        { label: 'Overall multiple', value: initial > 0 ? final / initial : 0, format: 'num' },
        { label: 'Value added', value: final - initial },
      ];
    },
    insight: (values, results) =>
      `CAGR smooths the journey: the fund may have swung wildly between ${val(values, 'initial').toLocaleString('en-IN')} ` +
      `and ${val(values, 'final').toLocaleString('en-IN')}, but the compounding pace works out to ${results[0].value.toFixed(2)}% a year.`,
  },
  {
    slug: 'real-return-calculator',
    name: 'Real Return Calculator',
    category: CALC_RETURNS,
    tagline: 'Returns after inflation — the only number that buys groceries.',
    inputs: [
      { key: 'nominal', label: 'Expected nominal return', min: 4, max: 20, step: 0.5, default: 12, suffix: '%' },
      { key: 'inflation', label: 'Inflation', min: 2, max: 12, step: 0.5, default: 7, suffix: '%' },
      { key: 'years', label: 'Years', min: 1, max: 30, step: 1, default: 10, suffix: 'yrs' },
      { key: 'amount', label: 'Amount invested', min: 10000, max: 10000000, step: 10000, default: 100000, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const nominal = val(values, 'nominal');
      const inflation = val(values, 'inflation');
      const real = ((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100;
      const years = val(values, 'years');
      const amount = val(values, 'amount');
      const nominalCorpus = fvLumpsum(amount, nominal, years);
      const realCorpus = amount * Math.pow((1 + nominal / 100) / (1 + inflation / 100), years);
      return [
        { label: 'Real return', value: real, format: 'pct', emphasis: 'accent' },
        { label: 'Corpus in nominal terms', value: nominalCorpus, format: 'inr-compact' },
        { label: 'Same corpus in today\u2019s money', value: realCorpus, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const real = ((1 + val(values, 'nominal') / 100) / (1 + val(values, 'inflation') / 100) - 1) * 100;
      return (
        `${val(values, 'nominal')}% nominal becomes ${real.toFixed(2)}% real: inflation takes ${val(values, 'inflation')}% off every year. ` +
        `This is why savings accounts and FDs below inflation erode wealth even though the balance never falls.`
      );
    },
  },
  {
    slug: 'rule-of-72-calculator',
    name: 'Rule of 72 Calculator',
    category: CALC_RETURNS,
    tagline: 'How fast your money doubles — the mental math of compounding.',
    inputs: [
      { key: 'rate', label: 'Expected return', min: 4, max: 24, step: 0.5, default: 12, suffix: '% p.a.' },
      { key: 'years', label: 'Your horizon', min: 1, max: 40, step: 1, default: 20, suffix: 'yrs' },
      { key: 'amount', label: 'Amount invested', min: 10000, max: 10000000, step: 10000, default: 100000, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const rate = val(values, 'rate');
      const years = val(values, 'years');
      const doubleYears = rate > 0 ? 72 / rate : 0;
      const doubles = doubleYears > 0 ? Math.floor(years / doubleYears) : 0;
      const corpus = fvLumpsum(val(values, 'amount'), rate, years);
      return [
        { label: 'Years to double', value: doubleYears * 12, format: 'months', emphasis: 'accent' },
        { label: 'Doubles within your horizon', value: doubles, format: 'num' },
        { label: 'Corpus at the end', value: corpus, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `At ${val(values, 'rate')}% the doubling time is ${(72 / Math.max(val(values, 'rate'), 1)).toFixed(1)} years. ` +
      `Two extra percentage points of return, or five more years of patience, can mean one more full doubling.`,
  },
  {
    slug: 'power-of-compounding-calculator',
    name: 'Power of Compounding',
    category: CALC_RETURNS,
    tagline: 'See which five years of a SIP do the heavy lifting.',
    inputs: [
      { key: 'amount', label: 'Monthly SIP', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
      { key: 'years', label: 'Years invested', min: 5, max: 35, step: 1, default: 15, suffix: 'yrs' },
    ],
    compute: (values) => {
      const full = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      return [
        { label: 'Projected corpus', value: full.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'You invested', value: full.invested },
        { label: 'Growth multiple', value: full.invested > 0 ? full.total / full.invested : 0, format: 'num' },
      ];
    },
    insight: (values) => {
      const m = val(values, 'amount');
      const r = val(values, 'rate');
      const y = val(values, 'years');
      const full = fvSip(m, r, y);
      const before = fvSip(m, r, Math.max(0, y - 5));
      const last5 = full.total - before.total;
      const first5 = fvSip(m, r, Math.min(5, y)).total;
      const ratio = first5 > 0 ? last5 / first5 : 0;
      return (
        `The last 5 years add \u20B9${Math.round(last5).toLocaleString('en-IN')} — about ${ratio.toFixed(1)}x what the ` +
        `first 5 years added (\u20B9${Math.round(first5).toLocaleString('en-IN')}). Compounding rewards staying, not starting big.`
      );
    },
  },
  {
    slug: 'expense-ratio-calculator',
    name: 'Expense Ratio Impact',
    category: CALC_RETURNS,
    tagline: 'The fee you never see but always pay — measured in corpus.',
    inputs: [
      { key: 'amount', label: 'Monthly SIP', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'gross', label: 'Gross market return', min: 6, max: 18, step: 0.5, default: 12, suffix: '%' },
      { key: 'ter', label: 'Fund expense ratio', min: 0.2, max: 2.5, step: 0.05, default: 1.1, suffix: '%' },
      { key: 'years', label: 'Years invested', min: 1, max: 30, step: 1, default: 15, suffix: 'yrs' },
    ],
    compute: (values) => {
      const gross = val(values, 'gross');
      const ter = val(values, 'ter');
      const years = val(values, 'years');
      const net = fvSip(val(values, 'amount'), Math.max(0, gross - ter), years);
      const ideal = fvSip(val(values, 'amount'), gross, years);
      return [
        { label: `Corpus at ${(gross - ter).toFixed(2)}% net`, value: net.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Corpus with zero expenses', value: ideal.total, format: 'inr-compact' },
        { label: 'Lifetime cost of the fee', value: ideal.total - net.total, emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const gross = val(values, 'gross');
      const ter = val(values, 'ter');
      const net = fvSip(val(values, 'amount'), Math.max(0, gross - ter), val(values, 'years'));
      const ideal = fvSip(val(values, 'amount'), gross, val(values, 'years'));
      const share = ideal.total > 0 ? ((ideal.total - net.total) / ideal.total) * 100 : 0;
      return (
        `A ${ter}% expense ratio quietly keeps \u20B9${Math.round(ideal.total - net.total).toLocaleString('en-IN')} — ` +
        `${share.toFixed(1)}% of what could have been yours. Between similar funds, cost is one of the few things you control.`
      );
    },
  },
  {
    slug: 'direct-vs-regular-calculator',
    name: 'Direct vs Regular Plan',
    category: CALC_RETURNS,
    tagline: 'The same fund, two expense ratios, two very different corpora.',
    inputs: [
      { key: 'amount', label: 'Monthly SIP', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'gross', label: 'Gross market return', min: 6, max: 18, step: 0.5, default: 12, suffix: '%' },
      { key: 'directTer', label: 'Direct plan expense ratio', min: 0.1, max: 1, step: 0.05, default: 0.5, suffix: '%' },
      { key: 'regularTer', label: 'Regular plan expense ratio', min: 0.5, max: 2, step: 0.05, default: 1.15, suffix: '%' },
      { key: 'years', label: 'Years invested', min: 1, max: 30, step: 1, default: 15, suffix: 'yrs' },
    ],
    compute: (values) => {
      const gross = val(values, 'gross');
      const years = val(values, 'years');
      const direct = fvSip(val(values, 'amount'), Math.max(0, gross - val(values, 'directTer')), years);
      const regular = fvSip(val(values, 'amount'), Math.max(0, gross - val(values, 'regularTer')), years);
      return [
        { label: 'Direct plan corpus', value: direct.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Regular plan corpus', value: regular.total, format: 'inr-compact' },
        { label: 'What the regular plan costs you', value: direct.total - regular.total, emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const gross = val(values, 'gross');
      const years = val(values, 'years');
      const direct = fvSip(val(values, 'amount'), Math.max(0, gross - val(values, 'directTer')), years);
      const regular = fvSip(val(values, 'amount'), Math.max(0, gross - val(values, 'regularTer')), years);
      const diff = direct.total - regular.total;
      return (
        `The ${((val(values, 'regularTer') - val(values, 'directTer')) * 100).toFixed(0)}bp difference compounds into ` +
        `\u20B9${Math.round(diff).toLocaleString('en-IN')} over ${years} years. Choose direct only if you research and ` +
        `rebalance yourself; otherwise the regular plan\u2019s fee pays for ongoing advice — decide it consciously, not by default.`
      );
    },
  },
];
