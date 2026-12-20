/**
 * Investment projection math used by the calculators page and the fund detail
 * SIP illustration. Pure functions so they are trivially unit-testable and can
 * later be mirrored in the backend recommendation service.
 */

export interface InvestmentResult {
  /** Total amount the investor puts in. */
  invested: number;
  /** Projected gain over the invested amount. */
  gain: number;
  /** Projected future value. */
  total: number;
}

/**
 * Future value of a monthly SIP:
 * FV = P x [((1 + i)^n - 1) / i] x (1 + i)
 */
export function sipFutureValue(
  monthlyInvestment: number,
  annualRatePercent: number,
  years: number,
): InvestmentResult {
  const monthlyRate = annualRatePercent / 100 / 12;
  const months = Math.max(1, Math.round(years * 12));
  const invested = monthlyInvestment * months;
  if (monthlyRate === 0) {
    return { invested, gain: 0, total: invested };
  }
  const total =
    monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  return { invested, gain: total - invested, total };
}

/** Future value of a one-time lumpsum: FV = P x (1 + r)^n. */
export function lumpsumFutureValue(
  principal: number,
  annualRatePercent: number,
  years: number,
): InvestmentResult {
  const total = principal * Math.pow(1 + annualRatePercent / 100, years);
  return { invested: principal, gain: total - principal, total };
}
