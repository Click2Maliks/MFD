/**
 * Types and category constants for the 44-calculator toolkit in the tools
 * section. Definitions live in defs-*.ts files and are combined in registry.ts;
 * the tools page renders any CalcDef generically (no per-calculator markup).
 */

/** Display grouping for the calculator hub. */
export interface CalcCategory {
  id: string;
  name: string;
  blurb: string;
}

/** One input control of a calculator. */
export interface CalcField {
  key: string;
  label: string;
  /** Slider bounds; every numeric field carries them so the runner can render sliders. */
  min: number;
  max: number;
  step: number;
  default: number;
  /** Rendered before the value (use the rupee sign for money fields). */
  prefix?: string;
  /** Rendered after the value ('%' or 'yrs'). */
  suffix?: string;
  /** When present the runner renders a dropdown instead of a slider. */
  options?: { label: string; value: number }[];
  help?: string;
}

/** How a result row renders its value. */
export type CalcFormat = 'inr' | 'inr-compact' | 'pct' | 'num' | 'months';

/** One output row of a calculator. */
export interface CalcResult {
  label: string;
  value: number;
  format?: CalcFormat;
  /** 'accent' renders the fibe latte highlight card. */
  emphasis?: 'accent' | 'plain';
}

/**
 * A calculator definition. compute() must be pure and fast: the runner calls it
 * on every slider move.
 */
export interface CalcDef {
  slug: string;
  name: string;
  category: CalcCategory;
  tagline: string;
  inputs: CalcField[];
  compute(values: Record<string, number>): CalcResult[];
  /** Plain-language takeaway rendered under the results. */
  insight?(values: Record<string, number>, results: CalcResult[]): string;
}

/** Read a numeric input with a zero fallback (values arrive from the runner map). */
export function val(values: Record<string, number>, key: string): number {
  return values[key] ?? 0;
}

// ---- Categories (id order matches the hub listing) ----

export const CALC_START: CalcCategory = {
  id: 'start',
  name: 'Start Investing',
  blurb: 'Core investing engines — build the habit and let compounding take over.',
};

export const CALC_GOALS: CalcCategory = {
  id: 'goals',
  name: 'Goal Planning',
  blurb: 'Turn every life goal into a monthly SIP number.',
};

export const CALC_RETURNS: CalcCategory = {
  id: 'returns',
  name: 'Returns & Portfolio',
  blurb: 'Measure what your money actually earned — and what leaks away.',
};

export const CALC_TAX: CalcCategory = {
  id: 'tax',
  name: 'Tax Planning',
  blurb: 'Keep more of what your funds earn, legally and painlessly.',
};

export const CALC_PROTECTION: CalcCategory = {
  id: 'protection',
  name: 'Protection First',
  blurb: 'Size the insurance that keeps the whole plan alive.',
};

export const CALC_LOANS: CalcCategory = {
  id: 'loans',
  name: 'Loans & Debt',
  blurb: 'Borrow smart — EMI math versus investing math.',
};

export const CALC_WITHDRAWALS: CalcCategory = {
  id: 'withdrawals',
  name: 'Withdrawals & Alternates',
  blurb: 'The exit side of the journey: decumulate without shocks.',
};

export const CALC_MFD: CalcCategory = {
  id: 'mfd',
  name: 'Distributor Toolkit',
  blurb: 'Practice numbers for running the distribution business.',
};
