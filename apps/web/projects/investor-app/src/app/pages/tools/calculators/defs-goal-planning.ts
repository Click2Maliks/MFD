import { CALC_GOALS, CalcDef, val } from './calc-types';
import {
  futureCost,
  monthlyEmi,
  requiredMonthlySip,
  retirementCorpusNeeded,
} from './calc-math';

/** Category 2 — life goals turned into monthly SIP numbers (9 calculators). */
export const GOAL_PLANNING_CALCULATORS: CalcDef[] = [
  {
    slug: 'retirement-corpus-calculator',
    name: 'Retirement Corpus Calculator',
    category: CALC_GOALS,
    tagline: 'The corpus that funds inflation-linked expenses for your full retirement.',
    inputs: [
      { key: 'expense', label: 'Current monthly expense', min: 10000, max: 500000, step: 1000, default: 50000, prefix: '\u20B9' },
      { key: 'age', label: 'Current age', min: 22, max: 55, step: 1, default: 30, suffix: 'yrs' },
      { key: 'retireAge', label: 'Retirement age', min: 50, max: 70, step: 1, default: 60, suffix: 'yrs' },
      { key: 'lifeExpectancy', label: 'Plan till age', min: 70, max: 95, step: 1, default: 85, suffix: 'yrs' },
      { key: 'inflation', label: 'Inflation', min: 4, max: 12, step: 0.5, default: 7, suffix: '%' },
      { key: 'preReturn', label: 'Return while accumulating', min: 8, max: 15, step: 0.5, default: 12, suffix: '%' },
      { key: 'postReturn', label: 'Return after retirement', min: 4, max: 12, step: 0.5, default: 7, suffix: '%' },
    ],
    compute: (values) => {
      const yearsToRetire = Math.max(0, val(values, 'retireAge') - val(values, 'age'));
      const retirementYears = Math.max(1, val(values, 'lifeExpectancy') - val(values, 'retireAge'));
      const need = retirementCorpusNeeded(
        val(values, 'expense'),
        val(values, 'inflation'),
        yearsToRetire,
        val(values, 'postReturn'),
        retirementYears,
      );
      return [
        { label: 'Monthly expense at retirement', value: need.firstMonthExpense, emphasis: 'accent' },
        { label: `Corpus needed at ${val(values, 'retireAge')}`, value: need.corpus, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Years of retirement funded', value: retirementYears, format: 'num' },
        { label: 'Years left to build it', value: yearsToRetire, format: 'num' },
      ];
    },
    insight: (values) => {
      const yearsToRetire = Math.max(1, val(values, 'retireAge') - val(values, 'age'));
      const retirementYears = Math.max(1, val(values, 'lifeExpectancy') - val(values, 'retireAge'));
      const need = retirementCorpusNeeded(
        val(values, 'expense'),
        val(values, 'inflation'),
        Math.max(0, val(values, 'retireAge') - val(values, 'age')),
        val(values, 'postReturn'),
        retirementYears,
      );
      const sip = requiredMonthlySip(need.corpus, val(values, 'preReturn'), yearsToRetire * 12);
      return (
        `To build \u20B9${Math.round(need.corpus).toLocaleString('en-IN')} in ${yearsToRetire} years at ` +
        `${val(values, 'preReturn')}%, a monthly SIP of about \u20B9${Math.round(sip).toLocaleString('en-IN')} ` +
        `starting today covers the full plan.`
      );
    },
  },
  {
    slug: 'fire-number-calculator',
    name: 'FIRE Number Calculator',
    category: CALC_GOALS,
    tagline: 'The corpus that makes work optional, and how far you are from it.',
    inputs: [
      { key: 'annualExpense', label: 'Annual expense target', min: 100000, max: 10000000, step: 25000, default: 720000, prefix: '\u20B9', suffix: '/yr' },
      {
        key: 'withdrawalRate',
        label: 'Safe withdrawal rate',
        min: 3,
        max: 4,
        step: 0.5,
        default: 3.5,
        suffix: '%',
        options: [
          { label: '3% (conservative)', value: 3 },
          { label: '3.5% (balanced)', value: 3.5 },
          { label: '4% (classic rule)', value: 4 },
        ],
      },
      { key: 'currentCorpus', label: 'Invested corpus today', min: 0, max: 50000000, step: 100000, default: 2000000, prefix: '\u20B9' },
      { key: 'expectedReturn', label: 'Expected return', min: 8, max: 18, step: 0.5, default: 12, suffix: '%' },
      { key: 'monthlySip', label: 'Current monthly SIP', min: 0, max: 200000, step: 1000, default: 25000, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const rate = val(values, 'withdrawalRate');
      // Guard the divide-by-zero so degenerate inputs stay finite, not NaN.
      const fire = rate > 0 ? (val(values, 'annualExpense') * 100) / rate : 0;
      const i = val(values, 'expectedReturn') / 100 / 12;
      let corpus = val(values, 'currentCorpus');
      let months = 0;
      while (corpus < fire && months < 600) {
        corpus = (corpus + val(values, 'monthlySip')) * (1 + i);
        months += 1;
      }
      return [
        { label: 'Your FIRE number', value: fire, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Corpus today', value: val(values, 'currentCorpus') },
        { label: 'Gap to close', value: Math.max(0, fire - val(values, 'currentCorpus')) },
        { label: 'Years to financial independence', value: months, format: 'months', emphasis: 'accent' },
      ];
    },
    insight: (values) => {
      const rate = val(values, 'withdrawalRate');
      if (rate <= 0) {
        return 'A 0% withdrawal rate is not a plan — pick 3-4% so the corpus funds expenses without ever depleting.';
      }
      return (
        `A ${rate}% withdrawal rate means your investments must be about ` +
        `${(100 / rate).toFixed(0)}x annual spending. Lower the rate or trim expenses and the ` +
        `number — and the years to reach it — drop quickly.`
      );
    },
  },
  {
    slug: 'child-education-calculator',
    name: 'Child Education Planner',
    category: CALC_GOALS,
    tagline: 'Education inflation is brutal — price the goal, then fund it monthly.',
    inputs: [
      { key: 'childAge', label: 'Child\u2019s age today', min: 0, max: 15, step: 1, default: 2, suffix: 'yrs' },
      { key: 'goalAge', label: 'Age when funds needed', min: 16, max: 25, step: 1, default: 18, suffix: 'yrs' },
      { key: 'todayCost', label: 'Course cost at today\u2019s prices', min: 200000, max: 10000000, step: 50000, default: 2500000, prefix: '\u20B9' },
      { key: 'eduInflation', label: 'Education inflation', min: 6, max: 14, step: 0.5, default: 10, suffix: '%' },
      { key: 'rate', label: 'Expected return', min: 8, max: 15, step: 0.5, default: 12, suffix: '%' },
    ],
    compute: (values) => {
      const years = Math.max(1, val(values, 'goalAge') - val(values, 'childAge'));
      const future = futureCost(val(values, 'todayCost'), val(values, 'eduInflation'), years);
      const sip = requiredMonthlySip(future, val(values, 'rate'), years * 12);
      return [
        { label: 'Cost when the child starts', value: future, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly SIP needed', value: sip, emphasis: 'accent' },
        { label: 'You will invest in total', value: sip * years * 12 },
      ];
    },
    insight: (values) => {
      const years = Math.max(1, val(values, 'goalAge') - val(values, 'childAge'));
      const future = futureCost(val(values, 'todayCost'), val(values, 'eduInflation'), years);
      const factor = val(values, 'todayCost') > 0 ? future / val(values, 'todayCost') : 0;
      return (
        `At ${val(values, 'eduInflation')}% education inflation, a course costing ` +
        `\u20B9${val(values, 'todayCost').toLocaleString('en-IN')} today costs ${factor.toFixed(1)}x ` +
        `in ${years} years. Starting early is the only way the SIP stays sane.`
      );
    },
  },
  {
    slug: 'child-marriage-calculator',
    name: 'Child Marriage Planner',
    category: CALC_GOALS,
    tagline: 'A long-horizon goal where small SIPs compound into big numbers.',
    inputs: [
      { key: 'childAge', label: 'Child\u2019s age today', min: 0, max: 15, step: 1, default: 2, suffix: 'yrs' },
      { key: 'goalAge', label: 'Age when funds needed', min: 20, max: 30, step: 1, default: 24, suffix: 'yrs' },
      { key: 'todayCost', label: 'Wedding budget at today\u2019s prices', min: 500000, max: 20000000, step: 50000, default: 3000000, prefix: '\u20B9' },
      { key: 'inflation', label: 'Cost inflation', min: 5, max: 12, step: 0.5, default: 7, suffix: '%' },
      { key: 'rate', label: 'Expected return', min: 8, max: 15, step: 0.5, default: 12, suffix: '%' },
    ],
    compute: (values) => {
      const years = Math.max(1, val(values, 'goalAge') - val(values, 'childAge'));
      const future = futureCost(val(values, 'todayCost'), val(values, 'inflation'), years);
      const sip = requiredMonthlySip(future, val(values, 'rate'), years * 12);
      return [
        { label: 'Estimated cost on the day', value: future, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly SIP needed', value: sip, emphasis: 'accent' },
        { label: 'You will invest in total', value: sip * years * 12 },
      ];
    },
    insight: (values, results) =>
      `Investing \u20B9${Math.round(results[2].value).toLocaleString('en-IN')} over ` +
      `${Math.max(1, val(values, 'goalAge') - val(values, 'childAge'))} years grows into ` +
      `\u20B9${Math.round(results[0].value).toLocaleString('en-IN')} — more than half the final figure here is growth, not savings.`,
  },
  {
    slug: 'emergency-fund-calculator',
    name: 'Emergency Fund Calculator',
    category: CALC_GOALS,
    tagline: 'The cash buffer that stops you from breaking your SIPs in a bad month.',
    inputs: [
      { key: 'essential', label: 'Essential monthly expenses', min: 10000, max: 300000, step: 1000, default: 40000, prefix: '\u20B9' },
      { key: 'months', label: 'Months of cover', min: 3, max: 12, step: 1, default: 6, suffix: 'mo' },
      { key: 'existing', label: 'Already saved', min: 0, max: 5000000, step: 10000, default: 100000, prefix: '\u20B9' },
      { key: 'buildMonths', label: 'Build the gap in', min: 6, max: 36, step: 3, default: 12, suffix: 'mo' },
      { key: 'rate', label: 'Liquid fund return', min: 4, max: 8, step: 0.5, default: 6, suffix: '%' },
    ],
    compute: (values) => {
      const target = val(values, 'essential') * val(values, 'months');
      const gap = Math.max(0, target - val(values, 'existing'));
      const sip = gap > 0 ? requiredMonthlySip(gap, val(values, 'rate'), val(values, 'buildMonths')) : 0;
      return [
        { label: 'Emergency fund target', value: target, emphasis: 'accent' },
        { label: 'Gap remaining', value: gap },
        { label: 'Monthly amount to close it', value: sip, emphasis: 'accent' },
      ];
    },
    insight: (values, results) =>
      results[1].value === 0
        ? 'Your buffer is fully funded — keep it in a liquid fund or sweep-in FD so it stays one tap away without leaking returns.'
        : `Park this in a liquid fund, separate from the investing account. Insurance premiums, EMIs and SIPs should all survive ${val(values, 'months')} months of zero income without you touching long-term money.`,
  },
  {
    slug: 'dream-home-calculator',
    name: 'Dream Home Planner',
    category: CALC_GOALS,
    tagline: 'Property inflation, down payment, EMI and the SIP for all of it.',
    inputs: [
      { key: 'price', label: 'Property price at today\u2019s rates', min: 2000000, max: 50000000, step: 100000, default: 8000000, prefix: '\u20B9' },
      { key: 'years', label: 'Years to purchase', min: 1, max: 15, step: 1, default: 5, suffix: 'yrs' },
      { key: 'appreciation', label: 'Property price rise', min: 4, max: 12, step: 0.5, default: 8, suffix: '% p.a.' },
      { key: 'dp', label: 'Down payment share', min: 10, max: 50, step: 5, default: 20, suffix: '%' },
      { key: 'loanRate', label: 'Home loan rate', min: 7, max: 12, step: 0.25, default: 9, suffix: '%' },
      { key: 'tenure', label: 'Loan tenure', min: 5, max: 30, step: 1, default: 20, suffix: 'yrs' },
      { key: 'rate', label: 'Return on down-payment SIP', min: 8, max: 15, step: 0.5, default: 12, suffix: '%' },
    ],
    compute: (values) => {
      const futurePrice = futureCost(val(values, 'price'), val(values, 'appreciation'), val(values, 'years'));
      const dp = (futurePrice * val(values, 'dp')) / 100;
      const loan = futurePrice - dp;
      const emi = monthlyEmi(loan, val(values, 'loanRate'), Math.round(val(values, 'tenure') * 12));
      const sip = requiredMonthlySip(dp, val(values, 'rate'), Math.round(val(values, 'years') * 12));
      return [
        { label: 'Property price on purchase day', value: futurePrice, format: 'inr-compact' },
        { label: 'Down payment to build', value: dp, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly SIP for the down payment', value: sip, emphasis: 'accent' },
        { label: 'EMI on the loan portion', value: emi },
      ];
    },
    insight: (values, results) =>
      `The EMI here is on a ${val(values, 'tenure')}-year loan for ${100 - val(values, 'dp')}% of the price. ` +
      `A bigger down payment (SIP: \u20B9${Math.round(results[2].value).toLocaleString('en-IN')}/mo) directly shrinks the EMI and total interest.`,
  },
  {
    slug: 'car-purchase-calculator',
    name: 'Car Purchase Planner',
    category: CALC_GOALS,
    tagline: 'A depreciating asset deserves a short, deliberate funding plan.',
    inputs: [
      { key: 'price', label: 'Car price at today\u2019s rates', min: 300000, max: 10000000, step: 25000, default: 1000000, prefix: '\u20B9' },
      { key: 'years', label: 'Years to purchase', min: 1, max: 10, step: 1, default: 3, suffix: 'yrs' },
      { key: 'rise', label: 'Expected price rise', min: 3, max: 10, step: 0.5, default: 5, suffix: '% p.a.' },
      { key: 'dp', label: 'Down payment share', min: 10, max: 60, step: 5, default: 25, suffix: '%' },
      { key: 'loanRate', label: 'Car loan rate', min: 8, max: 14, step: 0.25, default: 10, suffix: '%' },
      { key: 'tenure', label: 'Loan tenure', min: 1, max: 8, step: 1, default: 5, suffix: 'yrs' },
      { key: 'rate', label: 'Return on savings SIP', min: 6, max: 15, step: 0.5, default: 10, suffix: '%' },
    ],
    compute: (values) => {
      const futurePrice = futureCost(val(values, 'price'), val(values, 'rise'), val(values, 'years'));
      const dp = (futurePrice * val(values, 'dp')) / 100;
      const loan = futurePrice - dp;
      const emi = monthlyEmi(loan, val(values, 'loanRate'), Math.round(val(values, 'tenure') * 12));
      const sip = requiredMonthlySip(dp, val(values, 'rate'), Math.round(val(values, 'years') * 12));
      return [
        { label: 'Expected price on purchase day', value: futurePrice, format: 'inr-compact' },
        { label: 'Down payment to build', value: dp, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly SIP for the down payment', value: sip, emphasis: 'accent' },
        { label: 'EMI on the loan portion', value: emi },
      ];
    },
    insight: (values) =>
      `Cars lose value every year while the loan interest is fixed. Keeping the tenure at ` +
      `${val(values, 'tenure')} years or less, and funding more by SIP than by loan, keeps the total cost of ownership honest.`,
  },
  {
    slug: 'vacation-fund-calculator',
    name: 'Vacation Fund Calculator',
    category: CALC_GOALS,
    tagline: 'Fund the trip with SIPs, not with a credit-card bill afterwards.',
    inputs: [
      { key: 'cost', label: 'Trip cost at today\u2019s prices', min: 50000, max: 1000000, step: 10000, default: 300000, prefix: '\u20B9' },
      { key: 'years', label: 'Years until the trip', min: 1, max: 10, step: 1, default: 2, suffix: 'yrs' },
      { key: 'inflation', label: 'Travel cost inflation', min: 4, max: 10, step: 0.5, default: 6, suffix: '%' },
      { key: 'rate', label: 'Expected return', min: 6, max: 15, step: 0.5, default: 10, suffix: '%' },
    ],
    compute: (values) => {
      const years = val(values, 'years');
      const future = futureCost(val(values, 'cost'), val(values, 'inflation'), years);
      const sip = requiredMonthlySip(future, val(values, 'rate'), Math.round(years * 12));
      return [
        { label: 'Trip cost on the day', value: future, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Monthly SIP needed', value: sip, emphasis: 'accent' },
        { label: 'You will invest in total', value: sip * years * 12 },
      ];
    },
    insight: (values, results) =>
      `Saving \u20B9${Math.round(results[2].value).toLocaleString('en-IN')} across ${val(values, 'years')} years ` +
      `earns \u20B9${Math.round(results[0].value - results[2].value).toLocaleString('en-IN')} of growth on the way — ` +
      `the holiday effectively gets a discount for being planned.`,
  },
  {
    slug: 'inflation-impact-calculator',
    name: 'Inflation Impact Calculator',
    category: CALC_GOALS,
    tagline: 'What today\u2019s costs and today\u2019s money become after years of inflation.',
    inputs: [
      { key: 'cost', label: 'Today\u2019s cost of the item', min: 1000, max: 1000000, step: 1000, default: 100000, prefix: '\u20B9' },
      { key: 'inflation', label: 'Inflation', min: 3, max: 15, step: 0.5, default: 7, suffix: '%' },
      { key: 'years', label: 'Years ahead', min: 1, max: 30, step: 1, default: 20, suffix: 'yrs' },
    ],
    compute: (values) => {
      const future = futureCost(val(values, 'cost'), val(values, 'inflation'), val(values, 'years'));
      const purchasing = val(values, 'cost') / Math.pow(1 + val(values, 'inflation') / 100, val(values, 'years'));
      return [
        { label: 'Future cost of the same item', value: future, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Buying power of today\u2019s money then', value: purchasing, format: 'inr-compact' },
        { label: 'Cost multiplication', value: val(values, 'cost') > 0 ? future / val(values, 'cost') : 0, format: 'num' },
      ];
    },
    insight: (values) => {
      const inf = val(values, 'inflation');
      const purchasing = 1 / Math.pow(1 + inf / 100, val(values, 'years'));
      return (
        `At ${inf}% inflation, \u20B91 of today spends like only ${(purchasing).toFixed(2)} of goods after ` +
        `${val(values, 'years')} years. Any investment returning less than inflation is quietly shrinking your money.`
      );
    },
  },
];
