import { CALC_WITHDRAWALS, CalcDef, val } from './calc-types';
import {
  fvAnnualContributions,
  monthsToExhaust,
  stpOutcome,
  swpOutcome,
} from './calc-math';

/** Category 7 — decumulation and the alternate instruments around mutual funds (5 calculators). */
export const WITHDRAWALS_CALCULATORS: CalcDef[] = [
  {
    slug: 'swp-calculator',
    name: 'SWP Calculator',
    category: CALC_WITHDRAWALS,
    tagline: 'A monthly paycheck from your corpus, with the balance still invested.',
    inputs: [
      { key: 'corpus', label: 'Corpus invested', min: 500000, max: 100000000, step: 50000, default: 5000000, prefix: '\u20B9' },
      { key: 'withdrawal', label: 'Monthly withdrawal', min: 5000, max: 200000, step: 1000, default: 30000, prefix: '\u20B9' },
      { key: 'rate', label: 'Expected return', min: 6, max: 15, step: 0.5, default: 10, suffix: '% p.a.' },
      { key: 'years', label: 'Withdrawal horizon', min: 1, max: 30, step: 1, default: 15, suffix: 'yrs' },
      {
        key: 'inflation',
        label: 'Withdrawals grow with inflation?',
        min: 0,
        max: 6,
        step: 1,
        default: 6,
        suffix: '%',
        options: [
          { label: 'Fixed withdrawals', value: 0 },
          { label: 'Rise 4% a year', value: 4 },
          { label: 'Rise 6% a year', value: 6 },
        ],
      },
    ],
    compute: (values) => {
      const out = swpOutcome(
        val(values, 'corpus'),
        val(values, 'withdrawal'),
        val(values, 'rate'),
        val(values, 'years'),
        val(values, 'inflation'),
      );
      if (out.monthsLasted !== null) {
        return [
          { label: 'Corpus runs dry in', value: out.monthsLasted, format: 'months', emphasis: 'accent' },
          { label: 'Total withdrawn before exhaustion', value: out.withdrawn, format: 'inr-compact' },
        ];
      }
      return [
        { label: 'Corpus remaining after horizon', value: out.remaining, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Total withdrawn', value: out.withdrawn, format: 'inr-compact' },
        { label: 'Earnings while withdrawing', value: out.withdrawn + out.remaining - val(values, 'corpus'), emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const rate = val(values, 'rate');
      const withdrawal = val(values, 'withdrawal');
      const corpus = val(values, 'corpus');
      const annualPct = corpus > 0 ? ((withdrawal * 12) / corpus) * 100 : 0;
      return (
        `You are withdrawing ${annualPct.toFixed(1)}% of the corpus a year against a ${rate}% assumed return. ` +
        `Keep the withdrawal rate below the return and the corpus holds; above it, the gap compounds against you.`
      );
    },
  },
  {
    slug: 'stp-calculator',
    name: 'STP Calculator',
    category: CALC_WITHDRAWALS,
    tagline: 'Park a lumpsum safe, drip it into equity — no market-timing anxiety.',
    inputs: [
      { key: 'lumpsum', label: 'Lumpsum to deploy', min: 100000, max: 20000000, step: 50000, default: 2000000, prefix: '\u20B9' },
      { key: 'transfer', label: 'Monthly transfer', min: 5000, max: 200000, step: 5000, default: 50000, prefix: '\u20B9' },
      { key: 'sourceRate', label: 'Return in source fund', min: 4, max: 10, step: 0.5, default: 7, suffix: '%' },
      { key: 'destRate', label: 'Return in target fund', min: 8, max: 18, step: 0.5, default: 12, suffix: '%' },
      { key: 'months', label: 'Transfer window', min: 6, max: 60, step: 3, default: 12, suffix: 'mo' },
    ],
    compute: (values) => {
      const out = stpOutcome(
        val(values, 'lumpsum'),
        val(values, 'transfer'),
        val(values, 'sourceRate'),
        val(values, 'destRate'),
        val(values, 'months'),
      );
      return [
        { label: 'Total moved to target fund', value: out.transferred },
        { label: 'Target fund value at the end', value: out.destValue, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Source fund residual', value: out.sourceResidual, format: 'inr-compact' },
      ];
    },
    insight: (values) =>
      `STP splits a ${val(values, 'months')}-month entry into ${Math.min(Math.round(val(values, 'months')), Math.ceil(val(values, 'lumpsum') / Math.max(val(values, 'transfer'), 1)))} instalments, ` +
      `so a crash during the window buys units cheaper instead of denting the whole amount on day one.`,
  },
  {
    slug: 'corpus-longevity-calculator',
    name: 'Corpus Longevity',
    category: CALC_WITHDRAWALS,
    tagline: 'How many years your corpus survives a monthly withdrawal.',
    inputs: [
      { key: 'corpus', label: 'Corpus', min: 1000000, max: 200000000, step: 100000, default: 20000000, prefix: '\u20B9' },
      { key: 'withdrawal', label: 'Monthly withdrawal', min: 10000, max: 500000, step: 5000, default: 100000, prefix: '\u20B9' },
      { key: 'rate', label: 'Expected return', min: 5, max: 15, step: 0.5, default: 9, suffix: '% p.a.' },
      {
        key: 'inflation',
        label: 'Withdrawals grow with inflation?',
        min: 0,
        max: 8,
        step: 1,
        default: 6,
        suffix: '%',
        options: [
          { label: 'Fixed withdrawals', value: 0 },
          { label: 'Rise 4% a year', value: 4 },
          { label: 'Rise 6% a year', value: 6 },
          { label: 'Rise 8% a year', value: 8 },
        ],
      },
    ],
    compute: (values) => {
      const months = monthsToExhaust(
        val(values, 'corpus'),
        val(values, 'withdrawal'),
        val(values, 'rate'),
        val(values, 'inflation'),
      );
      const out = swpOutcome(
        val(values, 'corpus'),
        val(values, 'withdrawal'),
        val(values, 'rate'),
        50,
        val(values, 'inflation'),
      );
      return [
        { label: 'Corpus lasts', value: months ?? 600, format: 'months', emphasis: 'accent' },
        { label: 'Total withdrawn over that time', value: out.withdrawn, format: 'inr-compact' },
      ];
    },
    insight: (values) => {
      const withdrawal = val(values, 'withdrawal');
      const corpus = val(values, 'corpus');
      const annualPct = corpus > 0 ? ((withdrawal * 12) / corpus) * 100 : 0;
      return (
        `Withdrawing ${annualPct.toFixed(1)}% a year with withdrawals growing at ${val(values, 'inflation')}%: ` +
        `inflation is the silent killer here — a corpus that looks safe at a fixed withdrawal often fails a decade earlier once withdrawals rise.`
      );
    },
  },
  {
    slug: 'ppf-calculator',
    name: 'PPF Calculator',
    category: CALC_WITHDRAWALS,
    tagline: 'The guaranteed, tax-free annexe to a mutual fund portfolio.',
    inputs: [
      { key: 'contribution', label: 'Yearly contribution', min: 500, max: 150000, step: 500, default: 150000, prefix: '\u20B9', suffix: '/yr' },
      { key: 'rate', label: 'PPF rate', min: 6, max: 9, step: 0.1, default: 7.1, suffix: '%' },
      { key: 'years', label: 'Years (15 to extend)', min: 15, max: 50, step: 1, default: 15, suffix: 'yrs' },
    ],
    compute: (values) => {
      const out = fvAnnualContributions(val(values, 'contribution'), val(values, 'rate'), val(values, 'years'));
      return [
        { label: 'Total contributed', value: out.invested },
        { label: 'Interest earned', value: out.total - out.invested, format: 'inr-compact' },
        { label: 'Maturity value', value: out.total, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `PPF is EEE: contributions deductible, interest tax-free, maturity tax-free. At ${val(values, 'years')} years the ` +
      `guaranteed corpus here complements market-linked SIPs — most holders extend in 5-year blocks because the tail years compound hardest.`,
  },
  {
    slug: 'fd-vs-debt-fund-calculator',
    name: 'FD vs Debt Fund',
    category: CALC_WITHDRAWALS,
    tagline: 'Same slab, different timing: annual interest tax versus exit-time tax.',
    inputs: [
      { key: 'amount', label: 'Amount to invest', min: 100000, max: 20000000, step: 50000, default: 1000000, prefix: '\u20B9' },
      { key: 'fdRate', label: 'FD rate', min: 5, max: 9, step: 0.25, default: 7, suffix: '%' },
      { key: 'mfRate', label: 'Debt fund return', min: 6, max: 12, step: 0.25, default: 8.5, suffix: '%' },
      { key: 'years', label: 'Years', min: 1, max: 20, step: 1, default: 5, suffix: 'yrs' },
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
      const amount = val(values, 'amount');
      const years = val(values, 'years');
      const slab = val(values, 'slab');
      const fdNet = amount * Math.pow(1 + (val(values, 'fdRate') * (1 - slab / 100)) / 100, years);
      const mfGross = amount * Math.pow(1 + val(values, 'mfRate') / 100, years);
      const mfNet = mfGross - (mfGross - amount) * (slab / 100);
      return [
        { label: 'FD corpus after yearly interest tax', value: fdNet, format: 'inr-compact' },
        { label: 'Debt fund corpus after exit tax', value: mfNet, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Debt fund advantage', value: mfNet - fdNet, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `Both are taxed at your slab — the difference is timing. FD interest is taxed every year, so only the post-tax rate compounds; ` +
      `a debt fund compounds the full return and pays tax once at exit. Liquidity needs decide the split, not just the corpus line.`,
  },
];
