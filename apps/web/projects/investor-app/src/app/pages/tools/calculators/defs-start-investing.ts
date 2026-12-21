import { CALC_START, CalcDef, val } from './calc-types';
import { fvLumpsum, fvSip, fvSipMonthly, requiredMonthlySip, sipXirr } from './calc-math';

/** Category 1 — the core SIP and lumpsum engines (7 calculators). */
export const START_INVESTING_CALCULATORS: CalcDef[] = [
  {
    slug: 'sip-calculator',
    name: 'SIP Calculator',
    category: CALC_START,
    tagline: 'Project a monthly SIP to its future value at an assumed return.',
    inputs: [
      { key: 'amount', label: 'Monthly investment', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'years', label: 'Investment period', min: 1, max: 35, step: 1, default: 15, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
    ],
    compute: (values) => {
      const r = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      return [
        { label: 'Total invested', value: r.invested },
        { label: 'Estimated gains', value: r.total - r.invested },
        { label: 'Projected value', value: r.total, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const r = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      const multiple = r.invested > 0 ? r.total / r.invested : 0;
      return (
        `Every rupee you invest grows to about ${multiple.toFixed(1)} rupees over ` +
        `${val(values, 'years')} years at ${val(values, 'rate')}% a year. The longer the runway, ` +
        `the more of the final corpus is growth rather than your own money.`
      );
    },
  },
  {
    slug: 'lumpsum-calculator',
    name: 'Lumpsum Calculator',
    category: CALC_START,
    tagline: 'Grow a one-time investment at an assumed annual return.',
    inputs: [
      { key: 'amount', label: 'One-time investment', min: 5000, max: 10000000, step: 5000, default: 500000, prefix: '\u20B9' },
      { key: 'years', label: 'Investment period', min: 1, max: 30, step: 1, default: 10, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
    ],
    compute: (values) => {
      const amount = val(values, 'amount');
      const total = fvLumpsum(amount, val(values, 'rate'), val(values, 'years'));
      return [
        { label: 'Principal', value: amount },
        { label: 'Estimated gains', value: total - amount },
        { label: 'Projected value', value: total, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const rate = val(values, 'rate');
      const years = val(values, 'years');
      const amount = val(values, 'amount');
      const total = fvLumpsum(amount, rate, years);
      const multiple = amount > 0 ? total / amount : 0;
      return (
        `At ${rate}% a year money doubles roughly every ${(72 / Math.max(rate, 1)).toFixed(1)} years; ` +
        `this corpus is ${multiple.toFixed(1)}x the principal after ${years} years.`
      );
    },
  },
  {
    slug: 'step-up-sip-calculator',
    name: 'Step-up SIP Calculator',
    category: CALC_START,
    tagline: 'Raise your SIP every year as your salary grows — see the extra corpus.',
    inputs: [
      { key: 'amount', label: 'Starting monthly SIP', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'stepUp', label: 'Annual step-up', min: 0, max: 25, step: 1, default: 10, suffix: '%' },
      { key: 'years', label: 'Investment period', min: 1, max: 30, step: 1, default: 15, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
    ],
    compute: (values) => {
      const flat = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      const stepped = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'), val(values, 'stepUp'));
      return [
        { label: 'You invest in total', value: stepped.invested },
        { label: 'Corpus with a flat SIP', value: flat.total, format: 'inr-compact' },
        { label: 'Corpus with step-ups', value: stepped.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Extra corpus from stepping up', value: stepped.total - flat.total, emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const flat = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      const stepped = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'), val(values, 'stepUp'));
      const pct = flat.total > 0 ? ((stepped.total - flat.total) / flat.total) * 100 : 0;
      return (
        `A ${val(values, 'stepUp')}% annual step-up lifts the final corpus by about ${pct.toFixed(0)}% ` +
        `while the extra money comes from future salary, not today's budget.`
      );
    },
  },
  {
    slug: 'sip-delay-cost-calculator',
    name: 'Cost of Delaying Your SIP',
    category: CALC_START,
    tagline: 'What every month of waiting actually costs your future corpus.',
    inputs: [
      { key: 'amount', label: 'Monthly investment', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'years', label: 'Total horizon', min: 5, max: 35, step: 1, default: 20, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
      { key: 'delay', label: 'Delay in starting', min: 0, max: 60, step: 1, default: 12, suffix: 'mo' },
    ],
    compute: (values) => {
      const now = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      const remaining = Math.max(0, val(values, 'years') * 12 - val(values, 'delay'));
      const later = fvSipMonthly(val(values, 'amount'), val(values, 'rate'), remaining);
      return [
        { label: 'Corpus if you start today', value: now.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Corpus if you delay', value: later.total, format: 'inr-compact' },
        { label: 'Wealth lost to the delay', value: now.total - later.total, emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const now = fvSip(val(values, 'amount'), val(values, 'rate'), val(values, 'years'));
      const remaining = Math.max(0, val(values, 'years') * 12 - val(values, 'delay'));
      const later = fvSipMonthly(val(values, 'amount'), val(values, 'rate'), remaining);
      const investedLess = now.invested - later.invested;
      return (
        `Delaying by ${val(values, 'delay')} months saves you only ` +
        `\u20B9${Math.round(investedLess).toLocaleString('en-IN')} of contributions but costs ` +
        `\u20B9${Math.round(now.total - later.total).toLocaleString('en-IN')} of corpus — the gap is pure compounding.`
      );
    },
  },
  {
    slug: 'sip-vs-lumpsum-calculator',
    name: 'SIP vs Lumpsum',
    category: CALC_START,
    tagline: 'Same total money, two entry styles — compare the projected corpus.',
    inputs: [
      { key: 'monthly', label: 'Monthly SIP amount', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'years', label: 'Investment period', min: 1, max: 30, step: 1, default: 10, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
    ],
    compute: (values) => {
      const monthly = val(values, 'monthly');
      const years = val(values, 'years');
      const rate = val(values, 'rate');
      const sip = fvSip(monthly, rate, years);
      const lumpTotal = fvLumpsum(monthly * 12 * years, rate, years);
      return [
        { label: 'SIP corpus', value: sip.total, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Lumpsum corpus (all invested today)', value: lumpTotal, format: 'inr-compact' },
        { label: 'Gap between the two', value: Math.abs(lumpTotal - sip.total) },
        { label: 'Total invested either way', value: monthly * 12 * years },
      ];
    },
    insight: () =>
      'A lumpsum wins when markets rise steadily from today, but most people earn monthly. ' +
      'A SIP spreads your entry across market levels, so the real trade-off is average cost, ' +
      'volatility comfort and discipline rather than raw terminal value.',
  },
  {
    slug: 'goal-sip-calculator',
    name: 'Goal-based SIP',
    category: CALC_START,
    tagline: 'Work backwards: the SIP you need today to hit a target corpus.',
    inputs: [
      { key: 'goal', label: 'Target corpus', min: 100000, max: 100000000, step: 50000, default: 5000000, prefix: '\u20B9' },
      { key: 'years', label: 'Time to the goal', min: 1, max: 30, step: 1, default: 10, suffix: 'yrs' },
      { key: 'rate', label: 'Expected return', min: 6, max: 18, step: 0.5, default: 12, suffix: '% p.a.' },
      { key: 'stepUp', label: 'Annual step-up', min: 0, max: 20, step: 1, default: 0, suffix: '%' },
    ],
    compute: (values) => {
      const months = Math.round(val(values, 'years') * 12);
      const sip = requiredMonthlySip(val(values, 'goal'), val(values, 'rate'), months, val(values, 'stepUp'));
      const proj = fvSipMonthly(sip, val(values, 'rate'), months, val(values, 'stepUp'));
      return [
        { label: 'Monthly SIP needed', value: sip, emphasis: 'accent' },
        { label: 'You will invest in total', value: proj.invested },
        { label: 'Growth contributes', value: Math.max(0, proj.total - proj.invested) },
        { label: 'Projected corpus', value: proj.total, format: 'inr-compact' },
      ];
    },
    insight: (values) => {
      const months = Math.round(val(values, 'years') * 12);
      const sip = requiredMonthlySip(val(values, 'goal'), val(values, 'rate'), months, val(values, 'stepUp'));
      return (
        `Starting with about \u20B9${Math.round(sip).toLocaleString('en-IN')} a month reaches the goal; ` +
        `a ${val(values, 'stepUp')}% annual step-up lets future salary share the load instead of today's budget.`
      );
    },
  },
  {
    slug: 'xirr-calculator',
    name: 'XIRR Calculator',
    category: CALC_START,
    tagline: 'The true annualised return of money that entered month by month.',
    inputs: [
      { key: 'monthly', label: 'Monthly SIP amount', min: 500, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'months', label: 'Months invested so far', min: 6, max: 360, step: 6, default: 60, suffix: 'mo' },
      { key: 'currentValue', label: 'Current portfolio value', min: 10000, max: 50000000, step: 10000, default: 800000, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const monthly = val(values, 'monthly');
      const months = val(values, 'months');
      const value = val(values, 'currentValue');
      const invested = monthly * months;
      const absPct = invested > 0 ? ((value - invested) / invested) * 100 : 0;
      return [
        { label: 'Total invested', value: invested },
        { label: 'Current value', value: value },
        { label: 'Absolute return', value: absPct, format: 'pct' },
        { label: 'XIRR (annualised)', value: sipXirr(monthly, months, value), format: 'pct', emphasis: 'accent' },
      ];
    },
    insight: () =>
      'XIRR is the honest number to quote when someone asks what return you made: it accounts ' +
      'for money entering month by month, unlike absolute return which only measures total gain.',
  },
];
