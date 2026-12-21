import { CALC_PROTECTION, CalcDef, val } from './calc-types';
import { futureCost, pvMonthlyPayments } from './calc-math';

/** Category 5 — insurance sizing that keeps the investment plan alive (3 calculators). */
export const PROTECTION_CALCULATORS: CalcDef[] = [
  {
    slug: 'term-cover-calculator',
    name: 'Term Cover Needed (HLV)',
    category: CALC_PROTECTION,
    tagline: 'Human life value: the cover that replaces your income if you are not there.',
    inputs: [
      { key: 'income', label: 'Annual income', min: 300000, max: 10000000, step: 50000, default: 1200000, prefix: '\u20B9' },
      { key: 'age', label: 'Current age', min: 22, max: 55, step: 1, default: 30, suffix: 'yrs' },
      { key: 'retireAge', label: 'Work till age', min: 50, max: 70, step: 1, default: 60, suffix: 'yrs' },
      { key: 'liabilities', label: 'Loans outstanding', min: 0, max: 50000000, step: 100000, default: 2000000, prefix: '\u20B9' },
      { key: 'assets', label: 'Liquid assets & savings', min: 0, max: 20000000, step: 100000, default: 500000, prefix: '\u20B9' },
      { key: 'existing', label: 'Cover you already have', min: 0, max: 50000000, step: 100000, default: 0, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const earningYears = Math.max(0, val(values, 'retireAge') - val(values, 'age'));
      const need = Math.max(
        0,
        val(values, 'income') * earningYears + val(values, 'liabilities') - val(values, 'assets') - val(values, 'existing'),
      );
      return [
        { label: 'Recommended term cover', value: need, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Multiple of annual income', value: val(values, 'income') > 0 ? need / val(values, 'income') : 0, format: 'num' },
        { label: 'Cover gap to buy today', value: Math.max(0, need - val(values, 'existing')) },
      ];
    },
    insight: (values, results) => {
      const multiple = results[1].value;
      const ruleCheck = multiple < 10
        ? 'That is below the common 10-15x income rule — premiums are cheapest at your current age, so topping up now costs little.'
        : 'This sits inside the 10-15x income rule. A pure term plan (no investment mixing) is the cheapest way to carry it.';
      return (
        `The need = ${val(values, 'retireAge') - val(values, 'age')} earning years of income, plus loans, minus what you already hold. ` +
        `${ruleCheck}`
      );
    },
  },
  {
    slug: 'income-protection-calculator',
    name: 'Income Protection Corpus',
    category: CALC_PROTECTION,
    tagline: 'The corpus that pays your salary if illness or injury stops it for years.',
    inputs: [
      { key: 'income', label: 'Monthly income to replace', min: 25000, max: 500000, step: 5000, default: 100000, prefix: '\u20B9' },
      { key: 'years', label: 'Years of protection', min: 5, max: 30, step: 1, default: 15, suffix: 'yrs' },
      { key: 'rate', label: 'Conservative return on corpus', min: 4, max: 10, step: 0.5, default: 7, suffix: '%' },
    ],
    compute: (values) => {
      const corpus = pvMonthlyPayments(val(values, 'income'), val(values, 'rate'), Math.round(val(values, 'years') * 12));
      return [
        { label: 'Corpus needed', value: corpus, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly income secured', value: val(values, 'income') },
        { label: 'Total payouts over the years', value: val(values, 'income') * val(values, 'years') * 12 },
      ];
    },
    insight: (values) =>
      `Disability and critical-illness riders pay out as lump sums; this corpus is what that payout must match. ` +
      `Funding ${val(values, 'years')} years of a \u20B9${val(values, 'income').toLocaleString('en-IN')}/month income is protection, ` +
      `not an optional extra — it is what lets the family SIPs continue untouched.`,
  },
  {
    slug: 'health-cover-inflation-calculator',
    name: 'Health Cover Inflation',
    category: CALC_PROTECTION,
    tagline: 'Medical inflation moves faster than everything else — price cover ahead.',
    inputs: [
      { key: 'bill', label: 'Typical hospital bill today', min: 100000, max: 2000000, step: 25000, default: 500000, prefix: '\u20B9' },
      { key: 'years', label: 'Years ahead you might need it', min: 1, max: 30, step: 1, default: 15, suffix: 'yrs' },
      { key: 'medInflation', label: 'Medical inflation', min: 8, max: 15, step: 0.5, default: 10, suffix: '%' },
      { key: 'multiplier', label: 'Family safety multiplier', min: 1, max: 3, step: 0.5, default: 2, suffix: 'x' },
    ],
    compute: (values) => {
      const futureBill = futureCost(val(values, 'bill'), val(values, 'medInflation'), val(values, 'years'));
      return [
        { label: 'Same bill, years later', value: futureBill, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Recommended health cover', value: futureBill * val(values, 'multiplier'), format: 'inr-compact', emphasis: 'accent' },
        { label: 'Bill multiplication', value: val(values, 'bill') > 0 ? futureBill / val(values, 'bill') : 0, format: 'num' },
      ];
    },
    insight: (values) =>
      `A \u20B9${val(values, 'bill').toLocaleString('en-IN')} procedure becomes roughly ` +
      `${(Math.pow(1 + val(values, 'medInflation') / 100, val(values, 'years'))).toFixed(1)}x costlier in ${val(values, 'years')} years ` +
      `at ${val(values, 'medInflation')}% medical inflation. Room-rent sub-limits are where old covers quietly fail — check them too.`,
  },
];
