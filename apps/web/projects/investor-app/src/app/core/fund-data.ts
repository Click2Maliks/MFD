import type {
  Fund,
  FundCategory,
  FundHolding,
  FundReturns,
  NavPoint,
  RiskLevel,
} from '@abcfinserve/shared-models';

/**
 * Demo scheme catalog for the investor website.
 *
 * AMCs, scheme names, NAVs and returns are representative demo data for UI
 * development - they are NOT real products and must be replaced by the
 * backend scheme master feed (shared-api -> backend/core-platform) before
 * launch.
 */

/** Deterministic PRNG so the demo NAV series is stable between builds. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

const HISTORY_DAYS = 90;
/** Fixed "latest NAV" date so the demo data set never drifts. */
const NAV_END = Date.UTC(2026, 11, 18);

function buildNavHistory(
  code: string,
  nav: number,
  dailyDrift: number,
  dailyVol: number,
): NavPoint[] {
  const rand = mulberry32(hashString(code));
  const dates: string[] = [];
  for (let i = 0; i < HISTORY_DAYS; i++) {
    dates.push(new Date(NAV_END - (HISTORY_DAYS - 1 - i) * 86_400_000).toISOString().slice(0, 10));
  }
  let value = 100;
  const series: number[] = [100];
  for (let i = 1; i < HISTORY_DAYS; i++) {
    value = value * (1 + dailyDrift + (rand() * 2 - 1) * dailyVol);
    series.push(value);
  }
  // Rescale so the final observation equals the published NAV exactly.
  const scale = nav / series[HISTORY_DAYS - 1];
  return series.map((v, i) => ({
    date: dates[i],
    nav: Math.round(v * scale * 100) / 100,
  }));
}

interface FundSeed {
  code: string;
  name: string;
  amc: string;
  category: FundCategory;
  risk: RiskLevel;
  nav: number;
  returns: FundReturns;
  benchmarkReturns: FundReturns;
  aumCr: number;
  expenseRatio: number;
  rating: 1 | 2 | 3 | 4 | 5;
  minSip: number;
  fundManager: string;
  inception: string;
  /** Daily drift/volatility used only to shape the demo sparkline. */
  dailyDrift: number;
  dailyVol: number;
  holdings?: FundHolding[];
}

function buildFund(seed: FundSeed): Fund {
  const navHistory = buildNavHistory(seed.code, seed.nav, seed.dailyDrift, seed.dailyVol);
  const last = navHistory[HISTORY_DAYS - 1];
  const prev = navHistory[HISTORY_DAYS - 2];
  return {
    code: seed.code,
    name: seed.name,
    amc: seed.amc,
    category: seed.category,
    risk: seed.risk,
    nav: seed.nav,
    navChangePercent: Math.round(((last.nav - prev.nav) / prev.nav) * 10000) / 100,
    navDate: last.date,
    returns: seed.returns,
    benchmarkReturns: seed.benchmarkReturns,
    aumCr: seed.aumCr,
    expenseRatio: seed.expenseRatio,
    rating: seed.rating,
    minSip: seed.minSip,
    fundManager: seed.fundManager,
    inception: seed.inception,
    navHistory,
    holdings: seed.holdings,
  };
}

const SEEDS: readonly FundSeed[] = [
  {
    code: 'AURBCN',
    name: 'Aurum Bluechip Fund',
    amc: 'Aurum Mutual Fund',
    category: 'Large Cap',
    risk: 'Moderate',
    nav: 84.32,
    returns: { y1: 12.4, y3: 11.8, y5: 13.6 },
    benchmarkReturns: { y1: 11.2, y3: 10.9, y5: 12.4 },
    aumCr: 28452,
    expenseRatio: 0.68,
    rating: 4,
    minSip: 500,
    fundManager: 'Aurum Equity Desk',
    inception: '2013-04-11',
    dailyDrift: 0.0008,
    dailyVol: 0.008,
    holdings: [
      { name: 'HDFC Bank', sector: 'Financials', weightPercent: 9.2 },
      { name: 'Reliance Industries', sector: 'Energy', weightPercent: 8.1 },
      { name: 'ICICI Bank', sector: 'Financials', weightPercent: 7.4 },
      { name: 'Infosys', sector: 'Information Technology', weightPercent: 6.2 },
      { name: 'Bharti Airtel', sector: 'Telecom', weightPercent: 4.8 },
    ],
  },
  {
    code: 'MERFCN',
    name: 'Meridian Flexi Cap Fund',
    amc: 'Meridian Mutual Fund',
    category: 'Flexi Cap',
    risk: 'Moderately High',
    nav: 96.18,
    returns: { y1: 18.6, y3: 16.2, y5: 15.4 },
    benchmarkReturns: { y1: 16.4, y3: 14.8, y5: 13.9 },
    aumCr: 41260,
    expenseRatio: 0.74,
    rating: 5,
    minSip: 500,
    fundManager: 'Meridian Equity Desk',
    inception: '2015-08-03',
    dailyDrift: 0.001,
    dailyVol: 0.009,
    holdings: [
      { name: 'ICICI Bank', sector: 'Financials', weightPercent: 8.4 },
      { name: 'HDFC Bank', sector: 'Financials', weightPercent: 7.9 },
      { name: 'Axis Bank', sector: 'Financials', weightPercent: 6.1 },
      { name: 'Larsen & Toubro', sector: 'Capital Goods', weightPercent: 5.6 },
      { name: 'Maruti Suzuki', sector: 'Automobile', weightPercent: 4.3 },
    ],
  },
  {
    code: 'AURMCO',
    name: 'Aurum Midcap Opportunities Fund',
    amc: 'Aurum Mutual Fund',
    category: 'Mid Cap',
    risk: 'High',
    nav: 112.45,
    returns: { y1: 22.8, y3: 19.4, y5: 17.2 },
    benchmarkReturns: { y1: 19.6, y3: 16.8, y5: 14.9 },
    aumCr: 24890,
    expenseRatio: 0.82,
    rating: 4,
    minSip: 500,
    fundManager: 'Aurum Midcap Desk',
    inception: '2017-02-14',
    dailyDrift: 0.0012,
    dailyVol: 0.011,
    holdings: [
      { name: 'Apollo Hospitals', sector: 'Healthcare', weightPercent: 6.2 },
      { name: 'Voltas', sector: 'Consumer Durables', weightPercent: 5.4 },
      { name: 'Coforge', sector: 'Information Technology', weightPercent: 4.9 },
      { name: 'Balkrishna Industries', sector: 'Auto Components', weightPercent: 4.2 },
      { name: 'Fortis Healthcare', sector: 'Healthcare', weightPercent: 3.8 },
    ],
  },
  {
    code: 'NORSCD',
    name: 'Northstar Small Cap Discovery Fund',
    amc: 'Northstar Mutual Fund',
    category: 'Small Cap',
    risk: 'Very High',
    nav: 138.77,
    returns: { y1: 26.4, y3: 21.8, y5: 18.9 },
    benchmarkReturns: { y1: 21.2, y3: 17.4, y5: 15.1 },
    aumCr: 18340,
    expenseRatio: 0.94,
    rating: 4,
    minSip: 500,
    fundManager: 'Northstar Smallcap Desk',
    inception: '2018-07-20',
    dailyDrift: 0.0014,
    dailyVol: 0.014,
    holdings: [
      { name: 'Supreme Industries', sector: 'Chemicals', weightPercent: 5.1 },
      { name: 'APL Apollo Tubes', sector: 'Metals', weightPercent: 4.6 },
      { name: 'GR Infraprojects', sector: 'Construction', weightPercent: 4.1 },
      { name: 'Devyani International', sector: 'Hotels & Restaurants', weightPercent: 3.6 },
      { name: 'Kalyan Jewellers', sector: 'Retailing', weightPercent: 3.2 },
    ],
  },
  {
    code: 'EVETAX',
    name: 'Evergreen ELSS Tax Saver',
    amc: 'Evergreen Mutual Fund',
    category: 'ELSS',
    risk: 'High',
    nav: 92.6,
    returns: { y1: 19.2, y3: 15.8, y5: 14.1 },
    benchmarkReturns: { y1: 17.0, y3: 14.2, y5: 12.8 },
    aumCr: 22105,
    expenseRatio: 0.78,
    rating: 4,
    minSip: 500,
    fundManager: 'Evergreen Equity Desk',
    inception: '2014-03-28',
    dailyDrift: 0.0011,
    dailyVol: 0.01,
    holdings: [
      { name: 'HDFC Bank', sector: 'Financials', weightPercent: 8.8 },
      { name: 'Infosys', sector: 'Information Technology', weightPercent: 7.1 },
      { name: 'Reliance Industries', sector: 'Energy', weightPercent: 6.5 },
      { name: 'Titan Company', sector: 'Consumer Durables', weightPercent: 5.2 },
      { name: 'State Bank of India', sector: 'Financials', weightPercent: 4.7 },
    ],
  },
  {
    code: 'PRIBAF',
    name: 'PrimeTrust Balanced Advantage Fund',
    amc: 'PrimeTrust Mutual Fund',
    category: 'Balanced Advantage',
    risk: 'Moderate',
    nav: 48.9,
    returns: { y1: 11.6, y3: 9.8, y5: 9.2 },
    benchmarkReturns: { y1: 10.2, y3: 8.6, y5: 8.0 },
    aumCr: 31580,
    expenseRatio: 0.62,
    rating: 3,
    minSip: 1000,
    fundManager: 'PrimeTrust Hybrid Desk',
    inception: '2016-09-09',
    dailyDrift: 0.0006,
    dailyVol: 0.006,
  },
  {
    code: 'MERAGH',
    name: 'Meridian Aggressive Hybrid Fund',
    amc: 'Meridian Mutual Fund',
    category: 'Aggressive Hybrid',
    risk: 'Moderately High',
    nav: 76.4,
    returns: { y1: 16.4, y3: 13.6, y5: 12.2 },
    benchmarkReturns: { y1: 14.3, y3: 12.1, y5: 10.8 },
    aumCr: 19675,
    expenseRatio: 0.71,
    rating: 4,
    minSip: 500,
    fundManager: 'Meridian Hybrid Desk',
    inception: '2015-11-16',
    dailyDrift: 0.0008,
    dailyVol: 0.007,
  },
  {
    code: 'NORCBF',
    name: 'Northstar Corporate Bond Fund',
    amc: 'Northstar Mutual Fund',
    category: 'Corporate Bond',
    risk: 'Low to Moderate',
    nav: 32.15,
    returns: { y1: 8.1, y3: 7.4, y5: 7.0 },
    benchmarkReturns: { y1: 7.6, y3: 7.1, y5: 6.8 },
    aumCr: 27420,
    expenseRatio: 0.35,
    rating: 3,
    minSip: 1000,
    fundManager: 'Northstar Debt Desk',
    inception: '2013-06-05',
    dailyDrift: 0.0003,
    dailyVol: 0.002,
  },
  {
    code: 'EVELQF',
    name: 'Evergreen Liquid Fund',
    amc: 'Evergreen Mutual Fund',
    category: 'Liquid',
    risk: 'Low',
    nav: 21.6,
    returns: { y1: 6.9, y3: 6.4, y5: 6.1 },
    benchmarkReturns: { y1: 6.7, y3: 6.3, y5: 6.0 },
    aumCr: 44110,
    expenseRatio: 0.18,
    rating: 3,
    minSip: 500,
    fundManager: 'Evergreen Debt Desk',
    inception: '2012-01-30',
    dailyDrift: 0.00025,
    dailyVol: 0.0008,
  },
  {
    code: 'VANN50',
    name: 'Vantara Nifty 50 Index Fund',
    amc: 'Vantara Mutual Fund',
    category: 'Index',
    risk: 'Moderate',
    nav: 26.8,
    returns: { y1: 12.1, y3: 11.4, y5: 12.8 },
    benchmarkReturns: { y1: 12.0, y3: 11.3, y5: 12.7 },
    aumCr: 35980,
    expenseRatio: 0.15,
    rating: 4,
    minSip: 100,
    fundManager: 'Vantara Index Desk',
    inception: '2019-10-11',
    dailyDrift: 0.0008,
    dailyVol: 0.008,
  },
  {
    code: 'VANGLO',
    name: 'Vantara Global Innovators Fund',
    amc: 'Vantara Mutual Fund',
    category: 'International',
    risk: 'Very High',
    nav: 41.25,
    returns: { y1: 14.8, y3: 12.2, y5: 11.6 },
    benchmarkReturns: { y1: 13.2, y3: 11.0, y5: 10.4 },
    aumCr: 8630,
    expenseRatio: 0.89,
    rating: 3,
    minSip: 1000,
    fundManager: 'Vantara International Desk',
    inception: '2020-08-21',
    dailyDrift: 0.0009,
    dailyVol: 0.01,
  },
  {
    code: 'PRIFOC',
    name: 'PrimeTrust Focused 25 Fund',
    amc: 'PrimeTrust Mutual Fund',
    category: 'Focused',
    risk: 'Moderately High',
    nav: 88.9,
    returns: { y1: 17.8, y3: 15.1, y5: 14.4 },
    benchmarkReturns: { y1: 15.8, y3: 13.7, y5: 12.9 },
    aumCr: 15240,
    expenseRatio: 0.77,
    rating: 4,
    minSip: 500,
    fundManager: 'PrimeTrust Core Desk',
    inception: '2016-04-07',
    dailyDrift: 0.001,
    dailyVol: 0.009,
    holdings: [
      { name: 'HDFC Bank', sector: 'Financials', weightPercent: 9.6 },
      { name: 'ICICI Bank', sector: 'Financials', weightPercent: 8.2 },
      { name: 'Reliance Industries', sector: 'Energy', weightPercent: 7.4 },
      { name: 'Infosys', sector: 'Information Technology', weightPercent: 6.4 },
      { name: 'Bharti Airtel', sector: 'Telecom', weightPercent: 5.1 },
    ],
  },
];

/** The 12-scheme demo catalog served to the whole app. */
export const FUND_CATALOG: readonly Fund[] = SEEDS.map(buildFund);
