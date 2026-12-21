/**
 * Indian-format display helpers. en-IN locale gives the lakh/crore digit
 * grouping used across the site. All currency symbols come from the same
 * helpers for consistency.
 */

const inrWhole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inrTwo = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const numOne = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

/** Rupee amount without decimals: \u20B923,45,678. */
export function formatInr(value: number): string {
  return `\u20B9${inrWhole.format(value)}`;
}

/** Rupee amount with two decimals (NAV style): \u20B984.32. */
export function formatNav(value: number): string {
  return `\u20B9${inrTwo.format(value)}`;
}

/** Crore amount: \u20B928,452 Cr. */
export function formatCr(value: number): string {
  return `\u20B9${inrWhole.format(value)} Cr`;
}

/** Signed percentage: +12.4% / -3.2%. */
export function formatPercent(value: number, digits = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(digits)}%`;
}

/** Compact rupee amount for large figures: \u20B91.2 Cr / \u20B93.4 L / \u20B912.5 K. */
export function formatInrCompact(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  const trim = (n: number): string => String(Math.round(n * 10) / 10);
  if (abs >= 1e7) {
    return `${sign}\u20B9${trim(abs / 1e7)} Cr`;
  }
  if (abs >= 1e5) {
    return `${sign}\u20B9${trim(abs / 1e5)} L`;
  }
  if (abs >= 1e3) {
    return `${sign}\u20B9${trim(abs / 1e3)} K`;
  }
  return `${sign}\u20B9${inrWhole.format(abs)}`;
}

/** Grouped number with at most one decimal: 1,23,456.8. */
export function formatNumber(value: number): string {
  return numOne.format(value);
}

/** Months as years + months: 18 yrs 6 mo. 600+ months reads as 50+ yrs. */
export function formatMonths(months: number): string {
  if (months >= 600) {
    return '50+ yrs';
  }
  const whole = Math.round(months);
  const years = Math.floor(whole / 12);
  const rest = whole % 12;
  if (years === 0) {
    return `${rest} mo`;
  }
  return rest === 0 ? `${years} yrs` : `${years} yrs ${rest} mo`;
}
