/**
 * Pure financial math shared by the 44 calculators in the tools section.
 * Every function is side-effect free so the runner can recompute on every
 * slider move. Percent arguments are whole-number units (12 means 12%).
 */

/** Future value of a one-time investment: P x (1 + r)^n. */
export function fvLumpsum(principal: number, annualRatePercent: number, years: number): number {
  return principal * Math.pow(1 + annualRatePercent / 100, years);
}

export interface SipFv {
  invested: number;
  total: number;
}

/**
 * Future value of a monthly SIP with optional annual step-up. Deposits land at
 * the start of each month (annuity-due, matching the closed-form SIP formula in
 * core/calculators.ts). Simulated month by month so step-up schedules stay exact.
 */
export function fvSipMonthly(
  monthly: number,
  annualRatePercent: number,
  months: number,
  stepUpPercent = 0,
): SipFv {
  const i = annualRatePercent / 100 / 12;
  let balance = 0;
  let sip = monthly;
  let invested = 0;
  const n = Math.max(0, Math.round(months));
  for (let m = 1; m <= n; m++) {
    if (m > 1 && (m - 1) % 12 === 0) {
      sip *= 1 + stepUpPercent / 100;
    }
    balance = (balance + sip) * (1 + i);
    invested += sip;
  }
  return { invested, total: balance };
}

/** Year-based convenience wrapper around fvSipMonthly. */
export function fvSip(
  monthly: number,
  annualRatePercent: number,
  years: number,
  stepUpPercent = 0,
): SipFv {
  return fvSipMonthly(monthly, annualRatePercent, Math.round(years * 12), stepUpPercent);
}

/**
 * Smallest starting monthly SIP (annuity-due, optional annual step-up) that
 * reaches the target within the given months. Bisection over the deposit amount.
 */
export function requiredMonthlySip(
  target: number,
  annualRatePercent: number,
  months: number,
  stepUpPercent = 0,
): number {
  if (target <= 0 || months <= 0) {
    return 0;
  }
  let lo = 0;
  let hi = Math.max(target, 1);
  for (let iter = 0; iter < 80; iter++) {
    const mid = (lo + hi) / 2;
    if (fvSipMonthly(mid, annualRatePercent, months, stepUpPercent).total < target) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.ceil((lo + hi) / 2);
}

/** Flat EMI of a fully amortising loan with monthly payments in arrears. */
export function monthlyEmi(principal: number, annualRatePercent: number, months: number): number {
  if (months <= 0) {
    return 0;
  }
  const i = annualRatePercent / 100 / 12;
  if (i === 0) {
    return principal / months;
  }
  const f = Math.pow(1 + i, months);
  return (principal * i * f) / (f - 1);
}

export interface LoanPayoff {
  /** Months to clear the loan (cap when it never closes). */
  months: number;
  totalInterest: number;
  solved: boolean;
}

/** Amortisation walk that supports an extra monthly prepayment on top of the EMI. */
export function loanPayoff(
  principal: number,
  annualRatePercent: number,
  emiAmount: number,
  extraMonthly = 0,
  maxMonths = 1200,
): LoanPayoff {
  const i = annualRatePercent / 100 / 12;
  let balance = principal;
  let months = 0;
  let interest = 0;
  while (balance > 0.5 && months < maxMonths) {
    const accrued = balance * i;
    const principalPart = emiAmount + extraMonthly - accrued;
    if (principalPart <= 0) {
      return { months, totalInterest: interest, solved: false };
    }
    interest += accrued;
    balance -= Math.min(principalPart, balance);
    months += 1;
  }
  return { months, totalInterest: interest, solved: balance <= 0.5 };
}

/**
 * Present value of a monthly payment stream. 'due' (default) pays at month
 * start (SIP-style), false pays in arrears (bank EMI-style loan sizing).
 */
export function pvMonthlyPayments(
  monthlyPayment: number,
  annualRatePercent: number,
  months: number,
  due = true,
): number {
  if (months <= 0) {
    return 0;
  }
  const i = annualRatePercent / 100 / 12;
  if (i === 0) {
    return monthlyPayment * months;
  }
  const f = Math.pow(1 + i, months);
  const ordinary = monthlyPayment * ((1 - 1 / f) / i);
  return due ? ordinary * (1 + i) : ordinary;
}

/** Annualised return (XIRR) of a flat monthly SIP that is now worth finalValue. */
export function sipXirr(monthly: number, months: number, finalValue: number): number {
  if (monthly <= 0 || months <= 0 || finalValue <= 0) {
    return 0;
  }
  const fvAt = (r: number): number => {
    let fv = finalValue;
    for (let k = 1; k <= months; k++) {
      fv -= monthly * Math.pow(1 + r, months - k + 1);
    }
    return fv;
  };
  let lo = -0.95;
  let hi = 2;
  const flo = fvAt(lo);
  const fhi = fvAt(hi);
  if (flo === 0) {
    return (Math.pow(1 + lo, 12) - 1) * 100;
  }
  if (fhi === 0) {
    return (Math.pow(1 + hi, 12) - 1) * 100;
  }
  if (flo * fhi > 0) {
    return 0; // no sign change inside the bracket
  }
  for (let iter = 0; iter < 100; iter++) {
    const mid = (lo + hi) / 2;
    const fm = fvAt(mid);
    if (fm === 0) {
      break;
    }
    if (fm < 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  const r = (lo + hi) / 2;
  return (Math.pow(1 + r, 12) - 1) * 100;
}

export interface RetirementNeed {
  /** Corpus required on the retirement date. */
  corpus: number;
  /** First-month expense on the retirement date. */
  firstMonthExpense: number;
}

/**
 * Corpus needed at retirement to fund a monthly expense that keeps rising with
 * inflation through retirement while the corpus earns postReturn. Backward
 * induction over months (withdrawal at month start).
 */
export function retirementCorpusNeeded(
  monthlyExpenseToday: number,
  inflationPercent: number,
  yearsToRetire: number,
  postReturnPercent: number,
  retirementYears: number,
): RetirementNeed {
  const g = inflationPercent / 100;
  const firstMonthExpense = monthlyExpenseToday * Math.pow(1 + g, Math.max(0, yearsToRetire));
  const i = postReturnPercent / 100 / 12;
  const n = Math.max(12, Math.round(retirementYears * 12));
  let need = 0;
  for (let m = n; m >= 1; m--) {
    const expense = firstMonthExpense * Math.pow(1 + g, Math.floor((m - 1) / 12));
    need = expense + need / (1 + i);
  }
  return { corpus: need, firstMonthExpense };
}

export interface SwpOutcome {
  withdrawn: number;
  remaining: number;
  /** Month the corpus ran dry, or null when the schedule completed. */
  monthsLasted: number | null;
}

/** Systematic withdrawal walk with optional annual inflation step-up. */
export function swpOutcome(
  corpus: number,
  monthlyWithdrawal: number,
  annualReturnPercent: number,
  years: number,
  withdrawalInflationPercent = 0,
): SwpOutcome {
  const i = annualReturnPercent / 100 / 12;
  const n = Math.round(years * 12);
  let balance = corpus;
  let withdrawal = monthlyWithdrawal;
  let withdrawn = 0;
  let monthsLasted: number | null = null;
  for (let m = 1; m <= n; m++) {
    if (balance < withdrawal) {
      withdrawn += balance;
      balance = 0;
      monthsLasted = m;
      break;
    }
    balance -= withdrawal;
    withdrawn += withdrawal;
    balance *= 1 + i;
    if (m % 12 === 0) {
      withdrawal *= 1 + withdrawalInflationPercent / 100;
    }
  }
  return { withdrawn, remaining: balance, monthsLasted };
}

/** Months a corpus survives withdrawals (cap 600 months). Null means it outlives the cap. */
export function monthsToExhaust(
  corpus: number,
  monthlyWithdrawal: number,
  annualReturnPercent: number,
  withdrawalInflationPercent = 0,
): number | null {
  const out = swpOutcome(
    corpus,
    monthlyWithdrawal,
    annualReturnPercent,
    50,
    withdrawalInflationPercent,
  );
  return out.monthsLasted;
}

export interface StpOutcome {
  transferred: number;
  destValue: number;
  sourceResidual: number;
}

/** Systematic transfer walk: the source keeps earning while chunks move to dest. */
export function stpOutcome(
  lumpsum: number,
  monthlyTransfer: number,
  sourceReturnPercent: number,
  destReturnPercent: number,
  months: number,
): StpOutcome {
  const si = sourceReturnPercent / 100 / 12;
  const di = destReturnPercent / 100 / 12;
  let source = lumpsum;
  let dest = 0;
  let transferred = 0;
  for (let m = 1; m <= Math.max(0, Math.round(months)); m++) {
    source *= 1 + si;
    const chunk = Math.min(monthlyTransfer, source);
    source -= chunk;
    transferred += chunk;
    dest = (dest + chunk) * (1 + di);
  }
  return { transferred, destValue: dest, sourceResidual: source };
}

/** Future cost of a today-priced item under inflation. */
export function futureCost(todayCost: number, inflationPercent: number, years: number): number {
  return todayCost * Math.pow(1 + inflationPercent / 100, Math.max(0, years));
}

/** Yearly contribution compounding annually (deposit at year start, PPF style). */
export function fvAnnualContributions(
  contribution: number,
  annualRatePercent: number,
  years: number,
): { invested: number; total: number } {
  const r = annualRatePercent / 100;
  if (r === 0) {
    return { invested: contribution * years, total: contribution * years };
  }
  const total = contribution * ((Math.pow(1 + r, years) - 1) / r) * (1 + r);
  return { invested: contribution * years, total };
}

/** AUM book walk: opening AUM grows at market rate while net flows arrive monthly. */
export function simulateAum(
  currentAum: number,
  monthlyNetFlow: number,
  annualGrowthPercent: number,
  years: number,
): { finalAum: number; flowsTotal: number; growthTotal: number } {
  const months = Math.round(years * 12);
  const grown = currentAum * Math.pow(1 + annualGrowthPercent / 100 / 12, months);
  const flows = fvSipMonthly(monthlyNetFlow, annualGrowthPercent, months);
  const finalAum = grown + flows.total;
  return { finalAum, flowsTotal: flows.invested, growthTotal: finalAum - currentAum - flows.invested };
}

export interface BookCommission {
  bookValue: number;
  commissionTotal: number;
  monthlyCommission: number;
}

/** Trailing-commission walk over a live SIP book (commission accrues on month-end value). */
export function simulateSipBook(
  monthlyFlow: number,
  trailingPercent: number,
  annualGrowthPercent: number,
  years: number,
): BookCommission {
  const i = annualGrowthPercent / 100 / 12;
  const monthlyRate = trailingPercent / 100 / 12;
  let book = 0;
  let commission = 0;
  const months = Math.round(years * 12);
  for (let m = 1; m <= months; m++) {
    book = (book + monthlyFlow) * (1 + i);
    commission += book * monthlyRate;
  }
  return { bookValue: book, commissionTotal: commission, monthlyCommission: book * monthlyRate };
}

/**
 * Tax-free LTCG harvest plan: realise min(exemption, that year's gain) each
 * year and buy back the same day so the portfolio keeps compounding.
 */
export function harvestTaxSaved(
  portfolioValue: number,
  annualGrowthPercent: number,
  years: number,
  exemption = 125000,
  ltcgRatePercent = 12.5,
): { perYear: number; totalHarvested: number; taxSaved: number } {
  const perYear = Math.min(exemption, portfolioValue * (annualGrowthPercent / 100));
  const totalHarvested = perYear * Math.max(0, Math.round(years));
  return { perYear, totalHarvested, taxSaved: totalHarvested * (ltcgRatePercent / 100) };
}
