/**
 * Shared domain models for the ABC FinServe mutual fund distribution platform.
 * These types are the contract between the web apps and the backend REST APIs
 * (see backend/core-platform, package com.abcfinserve.mutualfund / .scheme / .portfolio).
 */

/** SEBI riskometer levels used on scheme pages. */
export type RiskLevel =
  | 'Low'
  | 'Low to Moderate'
  | 'Moderate'
  | 'Moderately High'
  | 'High'
  | 'Very High';

/** Scheme categories offered on the platform. */
export type FundCategory =
  | 'Large Cap'
  | 'Flexi Cap'
  | 'Focused'
  | 'Mid Cap'
  | 'Small Cap'
  | 'ELSS'
  | 'Balanced Advantage'
  | 'Aggressive Hybrid'
  | 'Corporate Bond'
  | 'Liquid'
  | 'Index'
  | 'International';

/** Annualised trailing returns in percent. */
export interface FundReturns {
  y1: number;
  y3: number;
  y5: number;
  sinceInception?: number;
}

/** A single scheme holding (stock/bond) with portfolio weight. */
export interface FundHolding {
  name: string;
  sector: string;
  weightPercent: number;
}

/** One NAV observation. */
export interface NavPoint {
  date: string;
  nav: number;
}

/** A mutual fund scheme listed on the distributor platform. */
export interface Fund {
  /** Scheme code used in URLs and the backend API. */
  code: string;
  name: string;
  amc: string;
  category: FundCategory;
  risk: RiskLevel;
  nav: number;
  navChangePercent: number;
  navDate: string;
  returns: FundReturns;
  /** Category/benchmark average for comparison tables. */
  benchmarkReturns: FundReturns;
  /** Assets under management, in crore rupees. */
  aumCr: number;
  expenseRatio: number;
  rating: 1 | 2 | 3 | 4 | 5;
  minSip: number;
  fundManager: string;
  inception: string;
  navHistory: NavPoint[];
  holdings?: FundHolding[];
}
