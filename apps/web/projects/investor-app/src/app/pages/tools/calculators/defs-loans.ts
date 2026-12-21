import { CALC_LOANS, CalcDef, val } from './calc-types';
import { fvSip, loanPayoff, monthlyEmi, pvMonthlyPayments, requiredMonthlySip } from './calc-math';

/** Category 6 — borrowing decisions and the investing math around them (5 calculators). */
export const LOANS_CALCULATORS: CalcDef[] = [
  {
    slug: 'emi-calculator',
    name: 'EMI Calculator',
    category: CALC_LOANS,
    tagline: 'The monthly cost of a loan — and how much of it is pure interest.',
    inputs: [
      { key: 'principal', label: 'Loan amount', min: 100000, max: 20000000, step: 50000, default: 2500000, prefix: '\u20B9' },
      { key: 'rate', label: 'Interest rate', min: 6, max: 16, step: 0.25, default: 9, suffix: '% p.a.' },
      { key: 'tenure', label: 'Tenure', min: 1, max: 30, step: 1, default: 20, suffix: 'yrs' },
    ],
    compute: (values) => {
      const emi = monthlyEmi(val(values, 'principal'), val(values, 'rate'), Math.round(val(values, 'tenure') * 12));
      const total = emi * val(values, 'tenure') * 12;
      return [
        { label: 'Monthly EMI', value: emi, emphasis: 'accent' },
        { label: 'Total interest', value: total - val(values, 'principal'), format: 'inr-compact' },
        { label: 'Total repayment', value: total, format: 'inr-compact' },
      ];
    },
    insight: (values, results) => {
      const principal = val(values, 'principal');
      const total = results[2].value;
      const share = total > 0 ? ((total - principal) / total) * 100 : 0;
      return (
        `Over ${val(values, 'tenure')} years, ${share.toFixed(0)}% of everything you pay is interest. ` +
        `Each extra EMI paid early in the tenure removes a disproportionately large slice of that interest.`
      );
    },
  },
  {
    slug: 'loan-prepayment-calculator',
    name: 'Loan Prepayment Savings',
    category: CALC_LOANS,
    tagline: 'Drop a lump sum on the principal and see the interest evaporate.',
    inputs: [
      { key: 'outstanding', label: 'Outstanding principal', min: 100000, max: 20000000, step: 50000, default: 2500000, prefix: '\u20B9' },
      { key: 'rate', label: 'Interest rate', min: 6, max: 16, step: 0.25, default: 9, suffix: '% p.a.' },
      { key: 'remaining', label: 'Remaining tenure', min: 12, max: 360, step: 6, default: 240, suffix: 'mo' },
      { key: 'prepay', label: 'One-time prepayment', min: 0, max: 10000000, step: 25000, default: 500000, prefix: '\u20B9' },
    ],
    compute: (values) => {
      const principal = val(values, 'outstanding');
      const rate = val(values, 'rate');
      const months = Math.round(val(values, 'remaining'));
      const emi = monthlyEmi(principal, rate, months);
      const base = loanPayoff(principal, rate, emi);
      const after = loanPayoff(Math.max(0, principal - val(values, 'prepay')), rate, emi);
      return [
        { label: 'EMI (kept unchanged)', value: emi },
        { label: 'Interest without prepaying', value: base.totalInterest, format: 'inr-compact' },
        { label: 'Interest saved by prepaying', value: base.totalInterest - after.totalInterest, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Tenure cut short by', value: Math.max(0, base.months - after.months), format: 'months', emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `Keeping the EMI unchanged after a \u20B9${val(values, 'prepay').toLocaleString('en-IN')} prepayment routes the whole ` +
      `benefit into closing months earlier. Ask the bank for tenure reduction, not EMI reduction, when the goal is interest saved.`,
  },
  {
    slug: 'prepay-vs-invest-calculator',
    name: 'Prepay vs Invest',
    category: CALC_LOANS,
    tagline: 'The spare cash question: kill the loan, or invest the same amount?',
    inputs: [
      { key: 'outstanding', label: 'Outstanding principal', min: 100000, max: 20000000, step: 50000, default: 2500000, prefix: '\u20B9' },
      { key: 'loanRate', label: 'Loan rate', min: 7, max: 16, step: 0.25, default: 9, suffix: '%' },
      { key: 'remaining', label: 'Remaining tenure', min: 12, max: 360, step: 6, default: 240, suffix: 'mo' },
      { key: 'extra', label: 'Extra monthly amount', min: 1000, max: 100000, step: 500, default: 10000, prefix: '\u20B9' },
      { key: 'investRate', label: 'Investment return', min: 6, max: 18, step: 0.5, default: 12, suffix: '%' },
    ],
    compute: (values) => {
      const principal = val(values, 'outstanding');
      const loanRate = val(values, 'loanRate');
      const months = Math.round(val(values, 'remaining'));
      const emi = monthlyEmi(principal, loanRate, months);
      const base = loanPayoff(principal, loanRate, emi);
      const fast = loanPayoff(principal, loanRate, emi, val(values, 'extra'));
      const saved = base.solved && fast.solved ? base.totalInterest - fast.totalInterest : 0;
      const corpus = fvSip(val(values, 'extra'), val(values, 'investRate'), months / 12).total;
      return [
        { label: 'Interest saved by prepaying', value: saved, format: 'inr-compact' },
        { label: 'Corpus if the same amount is invested', value: corpus, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Investing advantage', value: corpus - saved, format: 'inr-compact', emphasis: 'accent' },
      ];
    },
    insight: (values) =>
      `Investing wins here because ${val(values, 'investRate')}% beats the ${val(values, 'loanRate')}% loan — but prepaying is a ` +
      `guaranteed, tax-free "return" at the loan rate. If your investment return is market-linked, a blend (part prepay, part SIP) ` +
      `is the honest answer, not whichever number is larger.`,
  },
  {
    slug: 'loan-eligibility-calculator',
    name: 'Loan Eligibility (FOIR)',
    category: CALC_LOANS,
    tagline: 'The EMI a bank will allow, and the loan it converts into.',
    inputs: [
      { key: 'income', label: 'Net monthly income', min: 25000, max: 500000, step: 5000, default: 100000, prefix: '\u20B9' },
      { key: 'existing', label: 'Existing EMIs', min: 0, max: 200000, step: 2500, default: 15000, prefix: '\u20B9' },
      {
        key: 'foir',
        label: 'Bank FOIR cap',
        min: 40,
        max: 55,
        step: 5,
        default: 50,
        suffix: '%',
        options: [
          { label: '40% (conservative bank)', value: 40 },
          { label: '45%', value: 45 },
          { label: '50% (common cap)', value: 50 },
          { label: '55% (high income / strong profile)', value: 55 },
        ],
      },
      { key: 'rate', label: 'Loan rate', min: 7, max: 14, step: 0.25, default: 9, suffix: '%' },
      { key: 'tenure', label: 'Tenure', min: 5, max: 30, step: 1, default: 20, suffix: 'yrs' },
    ],
    compute: (values) => {
      const eligibleEmi = Math.max(0, (val(values, 'income') * val(values, 'foir')) / 100 - val(values, 'existing'));
      const loan = pvMonthlyPayments(eligibleEmi, val(values, 'rate'), Math.round(val(values, 'tenure') * 12), false);
      return [
        { label: 'EMI the bank will allow', value: eligibleEmi, emphasis: 'accent' },
        { label: 'Eligible loan amount', value: loan, format: 'inr-compact', emphasis: 'accent' },
        { label: 'Income left after EMIs', value: Math.max(0, val(values, 'income') - eligibleEmi - val(values, 'existing')) },
      ];
    },
    insight: (values) =>
      `Banks size loans by FOIR — the share of income EMIs may consume (${val(values, 'foir')}% here). ` +
      `Closing an old EMI usually lifts eligibility more than a small raise does, and a longer tenure stretches the number while raising total interest.`,
  },
  {
    slug: 'borrow-vs-save-calculator',
    name: 'Borrow vs Save Up',
    category: CALC_LOANS,
    tagline: 'Buy today on EMI, or save monthly and buy later — price both paths.',
    inputs: [
      { key: 'cost', label: 'Item cost today', min: 50000, max: 5000000, step: 10000, default: 800000, prefix: '\u20B9' },
      { key: 'months', label: 'Saving window', min: 6, max: 60, step: 3, default: 24, suffix: 'mo' },
      { key: 'saveRate', label: 'Return while saving', min: 6, max: 15, step: 0.5, default: 10, suffix: '%' },
      { key: 'loanRate', label: 'Loan rate if bought now', min: 8, max: 16, step: 0.25, default: 11, suffix: '%' },
    ],
    compute: (values) => {
      const cost = val(values, 'cost');
      const months = Math.round(val(values, 'months'));
      const emi = monthlyEmi(cost, val(values, 'loanRate'), months);
      const loanInterest = emi * months - cost;
      const sip = requiredMonthlySip(cost, val(values, 'saveRate'), months);
      const returnsEarned = cost - sip * months;
      return [
        { label: 'Interest cost if you borrow', value: loanInterest, emphasis: 'accent' },
        { label: 'Monthly amount if you save instead', value: sip },
        { label: 'Returns earned while saving', value: returnsEarned, emphasis: 'accent' },
        { label: 'EMI if you borrow now', value: emi },
      ];
    },
    insight: (values, results) => {
      const verdict = results[2].value > results[0].value
        ? 'Saving first wins here: the returns you earn exceed the interest you avoid. The delay is the price.'
        : 'Borrowing wins here: the waiting cost (plus possible price rises) outweighs the loan interest in this setup.';
      return (
        `${verdict} A middle path many people miss: save the down payment, borrow the rest — the loan interest shrinks while part of the money keeps earning.`
      );
    },
  },
];
