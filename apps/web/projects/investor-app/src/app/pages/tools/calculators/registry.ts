import { CalcCategory, CalcDef } from './calc-types';
import {
  CALC_GOALS,
  CALC_LOANS,
  CALC_MFD,
  CALC_PROTECTION,
  CALC_RETURNS,
  CALC_START,
  CALC_TAX,
  CALC_WITHDRAWALS,
} from './calc-types';
import { START_INVESTING_CALCULATORS } from './defs-start-investing';
import { GOAL_PLANNING_CALCULATORS } from './defs-goal-planning';
import { RETURNS_PORTFOLIO_CALCULATORS } from './defs-returns-portfolio';
import { TAX_CALCULATORS } from './defs-tax';
import { PROTECTION_CALCULATORS } from './defs-protection';
import { LOANS_CALCULATORS } from './defs-loans';
import { WITHDRAWALS_CALCULATORS } from './defs-withdrawals';
import { MFD_CALCULATORS } from './defs-mfd-business';

/** Display order of the calculator categories on the tools hub. */
export const CALCULATOR_CATEGORIES: CalcCategory[] = [
  CALC_START,
  CALC_GOALS,
  CALC_RETURNS,
  CALC_TAX,
  CALC_PROTECTION,
  CALC_LOANS,
  CALC_WITHDRAWALS,
  CALC_MFD,
];

/** Every calculator on the site, in listing order (44 in total). */
export const ALL_CALCULATORS: CalcDef[] = [
  ...START_INVESTING_CALCULATORS,
  ...GOAL_PLANNING_CALCULATORS,
  ...RETURNS_PORTFOLIO_CALCULATORS,
  ...TAX_CALCULATORS,
  ...PROTECTION_CALCULATORS,
  ...LOANS_CALCULATORS,
  ...WITHDRAWALS_CALCULATORS,
  ...MFD_CALCULATORS,
];

/** Slug lookup for the tools/:slug runner route. */
export const CALCULATOR_BY_SLUG: Record<string, CalcDef> = ALL_CALCULATORS.reduce(
  (map, calc) => {
    map[calc.slug] = calc;
    return map;
  },
  {} as Record<string, CalcDef>,
);
