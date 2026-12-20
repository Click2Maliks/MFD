/**
 * Indian-format display helpers. en-IN locale gives the lakh/crore digit
 * grouping used across the site (e.g. 41,260 instead of 41,260 grouped as
 * 41,260). All currency symbols come from the same helpers for consistency.
 */

const inrWhole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inrTwo = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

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
