// ---------------------------------------------------------------------------
// Mock / demo data for the Macro Terminal.
//
// IMPORTANT: every value here is fabricated for demonstration. None of these
// numbers should be interpreted as real market data. When a real data source
// is wired in, replace the exports below with live feeds and keep the same
// shapes so the UI components do not need to change.
// ---------------------------------------------------------------------------

export type Trend = 'up' | 'down' | 'flat';

export interface PulseTile {
  id: string;
  label: string;
  region: 'India' | 'Global';
  value: string | null; // null => source down
  unit?: string;
  change: string | null;
  trend: Trend;
  spark: number[];
  status: 'live' | 'delayed' | 'down';
  sessionDate?: string | null;
  source?: string;
  sourceUrl?: string;
}

export interface RegimeFactor {
  label: string;
  score: number; // 0-100
  signal: 'risk-on' | 'risk-off' | 'neutral';
}

export interface RegimeState {
  label: string;
  summary: string;
  overall: number;
  factors: RegimeFactor[];
}

export interface SectorRow {
  name: string;
  weight: number; // user-editable
  momentum: number; // -100..100
  breadth: number; // 0..100
  relStrength: number; // 0..100
  flow: number; // -100..100 (FII/DII net flow proxy)
  zscore: number;
}

export interface RotationPoint {
  month: string;
  defensive: number;
  cyclical: number;
  growth: number;
  quality: number;
}

export interface CalendarEvent {
  date: string; // ISO
  time: string;
  title: string;
  region: 'India' | 'Global';
  importance: 'high' | 'medium' | 'low';
  forecast: string | null;
  previous: string | null;
}

export interface BriefItem {
  heading: string;
  body: string;
  tags: string[];
}

export interface MorningBrief {
  asOf: string;
  author: string;
  headline: string;
  items: BriefItem[];
}

// --- Macro Pulse ------------------------------------------------------------

export const pulseTiles: PulseTile[] = [
  {
    id: 'cpi-india',
    label: 'India CPI',
    region: 'India',
    value: '4.85',
    unit: '% YoY',
    change: '-0.12',
    trend: 'down',
    spark: [5.1, 5.0, 4.9, 5.0, 4.95, 4.9, 4.85],
    status: 'live',
  },
  {
    id: 'gdp-india',
    label: 'India GDP',
    region: 'India',
    value: '6.7',
    unit: '% YoY',
    change: '+0.3',
    trend: 'up',
    spark: [6.1, 6.3, 6.4, 6.5, 6.6, 6.65, 6.7],
    status: 'live',
  },
  {
    id: 'repo-rate',
    label: 'Repo Rate',
    region: 'India',
    value: '6.50',
    unit: '%',
    change: '0.00',
    trend: 'flat',
    spark: [6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5],
    status: 'live',
  },
  {
    id: 'usd-inr',
    label: 'USD / INR',
    region: 'India',
    value: '83.42',
    change: '+0.08',
    trend: 'up',
    spark: [83.1, 83.2, 83.25, 83.3, 83.35, 83.4, 83.42],
    status: 'live',
  },
  {
    id: 'brent',
    label: 'Brent Crude',
    region: 'Global',
    value: '78.90',
    unit: '$/bbl',
    change: '-1.20',
    trend: 'down',
    spark: [82, 81, 80.5, 80, 79.5, 79.2, 78.9],
    status: 'delayed',
  },
  {
    id: 'dxy',
    label: 'Dollar Index',
    region: 'Global',
    value: '104.12',
    change: '+0.15',
    trend: 'up',
    spark: [103.4, 103.6, 103.8, 103.9, 104.0, 104.05, 104.12],
    status: 'live',
  },
  {
    id: 'us-10y',
    label: 'US 10Y Yield',
    region: 'Global',
    value: '4.28',
    unit: '%',
    change: '-0.04',
    trend: 'down',
    spark: [4.4, 4.38, 4.35, 4.33, 4.32, 4.3, 4.28],
    status: 'live',
  },
  {
    id: 'vix',
    label: 'India VIX',
    region: 'India',
    value: null,
    change: null,
    trend: 'flat',
    spark: [],
    status: 'down',
  },
];

// --- Economic Regime --------------------------------------------------------

export const regimeState: RegimeState = {
  label: 'Late-Cycle Expansion',
  summary:
    'Demo regime classification. Growth above trend but decelerating, inflation cooling, policy on hold. Risk-on tilt with defensive hedge.',
  overall: 62,
  factors: [
    { label: 'Growth', score: 68, signal: 'risk-on' },
    { label: 'Inflation', score: 55, signal: 'neutral' },
    { label: 'Liquidity', score: 48, signal: 'neutral' },
    { label: 'Sentiment', score: 71, signal: 'risk-on' },
    { label: 'Credit', score: 44, signal: 'risk-off' },
    { label: 'Volatility', score: 58, signal: 'neutral' },
  ],
};

// --- Sector Rotation --------------------------------------------------------

export const rotationSeries: RotationPoint[] = [
  { month: 'May', defensive: 58, cyclical: 42, growth: 49, quality: 51 },
  { month: 'Jun', defensive: 54, cyclical: 47, growth: 53, quality: 50 },
  { month: 'Jul', defensive: 50, cyclical: 53, growth: 58, quality: 49 },
  { month: 'Aug', defensive: 47, cyclical: 56, growth: 62, quality: 48 },
  { month: 'Sep', defensive: 45, cyclical: 60, growth: 66, quality: 50 },
  { month: 'Oct', defensive: 48, cyclical: 57, growth: 63, quality: 53 },
  { month: 'Nov', defensive: 52, cyclical: 54, growth: 60, quality: 57 },
];

// --- Sector Scorecard -------------------------------------------------------

export const sectorRows: SectorRow[] = [
  { name: 'Banks / Financials', weight: 22, momentum: 64, breadth: 71, relStrength: 66, flow: 38, zscore: 1.2 },
  { name: 'IT / Technology', weight: 18, momentum: 48, breadth: 55, relStrength: 49, flow: -12, zscore: -0.3 },
  { name: 'Energy / Oil & Gas', weight: 14, momentum: 41, breadth: 44, relStrength: 40, flow: -20, zscore: -0.9 },
  { name: 'FMCG / Consumer', weight: 12, momentum: 52, breadth: 58, relStrength: 50, flow: 8, zscore: 0.1 },
  { name: 'Auto / Ancillaries', weight: 10, momentum: 68, breadth: 63, relStrength: 67, flow: 28, zscore: 1.5 },
  { name: 'Pharma / Healthcare', weight: 9, momentum: 55, breadth: 60, relStrength: 54, flow: 14, zscore: 0.4 },
  { name: 'Metals / Mining', weight: 8, momentum: 38, breadth: 40, relStrength: 37, flow: -24, zscore: -1.2 },
  { name: 'Realty', weight: 4, momentum: 60, breadth: 52, relStrength: 58, flow: 18, zscore: 0.8 },
  { name: 'PSU Indices', weight: 3, momentum: 72, breadth: 65, relStrength: 70, flow: 22, zscore: 1.9 },
];

// --- Event Calendar ---------------------------------------------------------

export const calendarEvents: CalendarEvent[] = [
  {
    date: '2026-11-28',
    time: '10:00',
    title: 'India Q2 GDP Print',
    region: 'India',
    importance: 'high',
    forecast: '6.6%',
    previous: '6.7%',
  },
  {
    date: '2026-11-28',
    time: '14:00',
    title: 'US Core PCE Price Index',
    region: 'Global',
    importance: 'high',
    forecast: '2.6%',
    previous: '2.7%',
  },
  {
    date: '2026-11-29',
    time: '09:30',
    title: 'Eurozone HICP Flash',
    region: 'Global',
    importance: 'medium',
    forecast: '2.4%',
    previous: '2.5%',
  },
  {
    date: '2026-12-02',
    time: '11:00',
    title: 'India FX Reserves',
    region: 'India',
    importance: 'low',
    forecast: null,
    previous: '$685B',
  },
  {
    date: '2026-12-03',
    time: '14:00',
    title: 'US ISM Manufacturing PMI',
    region: 'Global',
    importance: 'medium',
    forecast: '48.2',
    previous: '47.8',
  },
  {
    date: '2026-12-05',
    time: '10:00',
    title: 'RBI Monetary Policy Decision',
    region: 'India',
    importance: 'high',
    forecast: '6.50%',
    previous: '6.50%',
  },
  {
    date: '2026-12-06',
    time: '13:30',
    title: 'US Nonfarm Payrolls',
    region: 'Global',
    importance: 'high',
    forecast: '180K',
    previous: '194K',
  },
];

// --- Morning Macro Brief (demo) ---------------------------------------------

export const demoBrief: MorningBrief = {
  asOf: '2026-11-28T08:30:00+05:30',
  author: 'Macro Desk (demo)',
  headline: 'Risk-on tilt holds into GDP print; defensive hedge trimmed',
  items: [
    {
      heading: 'Overnight Global',
      body: 'US equities closed mixed; 10Y yield slipped 4bps to 4.28%. Dollar firm at 104.1. Brent softened on demand-growth doubts. Demo text only.',
      tags: ['global', 'rates', 'fx'],
    },
    {
      heading: 'India Setup',
      body: 'Q2 GDP due 10:00 IST, consensus 6.6%. INR stable around 83.4. Banks and autos lead momentum; metals lag. RBI on Dec 5 widely expected to hold.',
      tags: ['india', 'gdp', 'rbi'],
    },
    {
      heading: 'Watch Today',
      body: 'GDP print, US Core PCE at 14:00 IST, FII/DII flows into close. Volatility expected elevated into the dual print.',
      tags: ['calendar', 'flows'],
    },
    {
      heading: 'Tactical Stance',
      body: 'Maintain pro-cyclical tilt (autos, financials) with quality pharma hedge. Cut underweight metals further. Demo stance only.',
      tags: ['tactical', 'sectors'],
    },
  ],
};
