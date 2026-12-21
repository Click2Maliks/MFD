import { CALC_MFD, CalcDef, val } from './calc-types';
import { simulateAum, simulateSipBook } from './calc-math';

/** Category 8 — the practice numbers of running a distribution business (2 calculators). */
export const MFD_CALCULATORS: CalcDef[] = [
  {
    slug: 'aum-projection-calculator',
    name: 'AUM Projection',
    category: CALC_MFD,
    tagline: 'Where the practice lands: opening AUM, net flows and market growth.',
    inputs: [
      { key: 'aum', label: 'AUM today', min: 1000000, max: 1000000000, step: 100000, default: 50000000, prefix: '\u20B9' },
      { key: 'flow', label: 'Net monthly flows', min: 0, max: 5000000, step: 10000, default: 300000, prefix: '\u20B9' },
      { key: 'growth', label: 'Market growth', min: 5, max: 15, step: 0.5, default: 11, suffix: '% p.a.' },
      { key: 'years', label: 'Horizon', min: 1, max: 20, step: 1, default: 5, suffix: 'yrs' },
    ],
    compute: (values) => {
      const out = simulateAum(val(values, 'aum'), val(values, 'flow'), val(values, 'growth'), val(values, 'years'));
      return [
        { label: `AUM in ${val(values, 'years')} years`, value: out.finalAum, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Added by net flows', value: out.flowsTotal, format: 'inr-compact' },
        { label: 'Added by market growth', value: out.growthTotal, format: 'inr-compact' },
      ];
    },
    insight: (values, results) =>
      `Market growth alone contributes \u20B9${Math.round(results[2].value).toLocaleString('en-IN')} — but it cuts both ways. ` +
      `Net monthly flows are the part of the practice you actually control, and they compound just as hard.`,
  },
  {
    slug: 'sip-book-commission-calculator',
    name: 'SIP Book Commission',
    category: CALC_MFD,
    tagline: 'What a live SIP book pays as trailing commission while it compounds.',
    inputs: [
      { key: 'sips', label: 'Live SIPs in the book', min: 10, max: 5000, step: 10, default: 500, suffix: 'no.' },
      { key: 'avgSip', label: 'Average SIP size', min: 500, max: 100000, step: 500, default: 5000, prefix: '\u20B9' },
      { key: 'trailing', label: 'Trailing commission', min: 0.3, max: 1.5, step: 0.05, default: 0.75, suffix: '%' },
      { key: 'growth', label: 'Market growth', min: 5, max: 15, step: 0.5, default: 11, suffix: '% p.a.' },
      { key: 'years', label: 'Horizon', min: 1, max: 15, step: 1, default: 5, suffix: 'yrs' },
    ],
    compute: (values) => {
      const flow = val(values, 'sips') * val(values, 'avgSip');
      const out = simulateSipBook(flow, val(values, 'trailing'), val(values, 'growth'), val(values, 'years'));
      return [
        { label: 'Fresh SIP flow per month', value: flow },
        { label: 'Book value at the horizon', value: out.bookValue, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Commission earned over the horizon', value: out.commissionTotal, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly commission run-rate at the end', value: out.monthlyCommission },
      ];
    },
    insight: (values) =>
      `Trailing rates vary by category and AMC (${val(values, 'trailing')}% assumed here) — the real point is the shape: ` +
      `commission follows the book, and the book compounds with the market. Persistency is the highest-paid skill in this business.`,
  },
];
