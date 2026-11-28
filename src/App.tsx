import { useEffect, useState } from 'react';
import { Activity, TrendingUp, Table2, Radio } from 'lucide-react';

import { Panel } from '@/components/ui/Panel';
import { MacroPulse } from '@/components/MacroPulse';
import { SectorScorecard, type LiveSector } from '@/components/SectorScorecard';
import { PolicyRadar } from '@/components/PolicyRadar';


type MarketQuote = { symbol: string; label: string; unit: string; value: number | null; previous_close: number | null; change_percent: number | null; session_date: string | null; quote_time?: string | null; quote_interval?: string | null; status: string };
type MarketFeed = { generated_at_utc: string | null; source: string; data_status: string; quotes: Record<string, MarketQuote>; sector_indices?: Record<string, LiveSector>; sector_score_method?: string; errors?: { symbol: string; error: string }[]; disclaimer: string };
type MacroIndicator = { label: string; value: number | null; unit: string; observation_date: string | null; previous_value?: number | null; change?: number | null; change_percent?: number | null; frequency: string; source: string; status: string; calculation?: string };
type FlowRow = { date: string; category: string; buy_value_cr: number; sell_value_cr: number; net_value_cr: number };
type MacroFeed = { generated_at_utc: string; status: string; indicators: Record<string, MacroIndicator>; fii_dii?: { date: string | null; rows: FlowRow[]; source: string; status: string; error?: string }; errors?: { indicator: string; error: string }[]; stale_fields?: string[]; methodology: string; limitations: string[] };

const fredSeries: Record<string, string> = {
  us_cpi_index: 'CPIAUCSL', us_cpi_yoy: 'CPIAUCSL',
  us_core_cpi_index: 'CPILFESL', us_core_cpi_yoy: 'CPILFESL',
  us_unemployment: 'UNRATE', fed_funds: 'FEDFUNDS', us_10y: 'DGS10',
  us_real_gdp: 'GDPC1', us_real_gdp_yoy: 'GDPC1',
  us_industrial_production: 'INDPRO', us_industrial_production_yoy: 'INDPRO',
  us_pce_price_index: 'PCEPI', us_pce_yoy: 'PCEPI',
  us_payrolls: 'PAYEMS', us_payroll_change: 'PAYEMS',
  india_10y: 'INDIRLTLT01STM', india_real_gdp: 'NGDPRNSAXDCINQ', india_real_gdp_yoy: 'NGDPRNSAXDCINQ',
};
function macroSourceUrl(id: string, source: string) {
  if (source.includes('World Bank')) {
    const code = id.endsWith('_gdp_growth') ? 'NY.GDP.MKTP.KD.ZG' : 'FP.CPI.TOTL.ZG';
    const country = id.startsWith('india') ? 'IN' : id.startsWith('china') ? 'CN' : id.startsWith('usa') ? 'US' : id.startsWith('deu') ? 'DE' : 'SA';
    return `https://data.worldbank.org/indicator/${code}?locations=${country}`;
  }
  const series = fredSeries[id];
  if (series) return `https://fred.stlouisfed.org/series/${series}`;
  return undefined;
}

function fmt(value: number | null, digits = 2) {
  return value === null || !Number.isFinite(value) ? 'N/A' : value.toLocaleString('en-IN', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

function ClockBadge() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
  const date = now.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return (
    <div className="text-right font-mono leading-tight">
      <div className="text-[13px] font-medium tabular-nums text-terminal-hi">{time} IST</div>
      <div className="text-[10px] uppercase tracking-wider text-terminal-muted">{date}</div>
    </div>
  );
}

function Ticker({ feed }: { feed: MarketFeed | null }) {
  const order = ['nifty', 'sensex', 'banknifty', 'usd_inr', 'brent', 'us_10y', 'dxy', 'gold'];
  const labels: Record<string, string> = { nifty: 'NIFTY 50', sensex: 'SENSEX', banknifty: 'BANK NIFTY', usd_inr: 'USD/INR', brent: 'BRENT', us_10y: 'US 10Y', dxy: 'DXY', gold: 'GOLD' };
  const items = order.map((key) => {
    const q = feed?.quotes?.[key];
    const change = q?.change_percent;
    return { label: labels[key], value: q?.value == null ? 'N/A' : fmt(q.value), change: change == null ? '—' : `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`, up: (change ?? 0) >= 0, available: q?.value != null };
  });
  return (
    <div className="flex items-stretch border-b border-terminal-border bg-terminal-bg/70">
      <div className="hidden shrink-0 items-center gap-1.5 border-r border-terminal-border px-3 sm:flex">
        <span className={`h-1.5 w-1.5 rounded-full ${feed?.data_status === 'available' ? 'bg-bull' : 'bg-gold'}`} />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-terminal-muted">{feed?.data_status === 'available' ? 'Feed' : 'Awaiting feed'}</span>
        <Radio size={12} className="text-terminal-muted" />
      </div>
      <div className="overflow-hidden py-1.5">
        <div className="flex w-max animate-ticker gap-8 px-4">
          {[...items, ...items].map((it, i) => (
            <span key={i} className="flex items-center gap-2 font-mono text-[11px] whitespace-nowrap">
              <span className="text-terminal-muted">{it.label}</span><span className="text-terminal-hi">{it.value}</span>
              <span className={it.available ? (it.up ? 'text-bull' : 'text-bear') : 'text-terminal-dim'}>{it.change}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type Tab = 'pulse' | 'policy' | 'scorecard' | 'risk';

const tabs: { id: Tab; label: string; sub: string; icon: typeof Activity }[] = [
  { id: 'pulse', label: 'Macro Pulse', sub: 'Verified observations & market quotes', icon: Activity },
  { id: 'policy', label: 'India Policy Radar', sub: 'Government priorities & execution', icon: TrendingUp },
  { id: 'scorecard', label: 'Sector Scorecard', sub: 'Market momentum & relative strength', icon: Table2 },
  { id: 'risk', label: 'Risk & Liquidity', sub: 'Rates, FX, commodities & flows', icon: Activity },
];

function App() {
  const [tab, setTab] = useState<Tab>('pulse');
  const [marketFeed, setMarketFeed] = useState<MarketFeed | null>(null);
  const [macroFeed, setMacroFeed] = useState<MacroFeed | null>(null);
  const [feedMessage, setFeedMessage] = useState('Loading latest available market data…');
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/market.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Feed request failed (${response.status})`);
        const data = await response.json() as MarketFeed;
        if (active) { setMarketFeed(data); setFeedMessage(data.generated_at_utc ? `Feed generated ${new Date(data.generated_at_utc).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` : 'No automated data collection has run yet.'); }
      } catch (error) { if (active) setFeedMessage(error instanceof Error ? error.message : 'Market feed unavailable'); }
    };
    const loadMacro = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/macro.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Macro data request failed (${response.status})`);
        const data = await response.json() as MacroFeed;
        if (active) setMacroFeed(data);
      } catch { if (active) setMacroFeed(null); }
    };
    load();
    loadMacro();
    const timer = window.setInterval(() => { load(); loadMacro(); }, 30 * 60 * 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  const liveTiles = marketFeed ? Object.entries(marketFeed.quotes).map(([id, q]) => ({
    id, label: q.label, region: ['nifty','sensex','banknifty','usd_inr','india_vix'].includes(id) ? 'India' as const : 'Global' as const,
    value: q.value == null ? null : fmt(q.value), unit: q.unit === 'USD/bbl' ? '$/bbl' : q.unit === 'USD/oz' ? '$/oz' : q.unit === '%' ? '%' : undefined,
    change: q.change_percent == null ? null : `${q.change_percent >= 0 ? '+' : ''}${q.change_percent.toFixed(2)}%`,
    trend: q.change_percent == null || q.change_percent === 0 ? 'flat' as const : q.change_percent > 0 ? 'up' as const : 'down' as const,
    spark: [], status: q.value == null ? 'down' as const : 'delayed' as const, sessionDate: q.quote_time ? `${q.quote_time} · ${q.quote_interval ?? 'bar'}` : q.session_date, source: marketFeed?.source, sourceUrl: q.symbol ? `https://finance.yahoo.com/quote/${encodeURIComponent(q.symbol)}/` : undefined,
  })) : [];
  const macroTiles = macroFeed ? [
    ...Object.entries(macroFeed.indicators).map(([id, item]) => ({
      id: `macro-${id}`, label: item.label,
      region: id.startsWith('india') ? 'India' as const : 'Global' as const,
      value: item.value == null ? null : fmt(item.value, 2),
      unit: item.unit,
      change: item.change == null ? null : `${item.change >= 0 ? '+' : ''}${fmt(item.change, 2)}`,
      trend: item.change == null || item.change === 0 ? 'flat' as const : item.change > 0 ? 'up' as const : 'down' as const,
      spark: [], status: item.value == null ? 'down' as const : 'delayed' as const,
      sessionDate: `${item.observation_date ? `${item.observation_date} · ${item.frequency}` : item.frequency}${item.status === 'stale' ? ' · STALE' : ''}`,
      source: item.source, sourceUrl: macroSourceUrl(id, item.source),
    })),
    ...(macroFeed.fii_dii?.rows ?? []).map((row) => ({
      id: `flow-${row.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      label: `${row.category} net buying / selling`,
      region: 'India' as const,
      value: fmt(row.net_value_cr, 2),
      unit: '₹ cr',
      change: null,
      trend: row.net_value_cr > 0 ? 'up' as const : row.net_value_cr < 0 ? 'down' as const : 'flat' as const,
      spark: [], status: 'delayed' as const,
      sessionDate: `${row.date} · provisional`,
      source: macroFeed?.fii_dii?.source ?? 'NSE India', sourceUrl: 'https://www.nseindia.com/reports/fii-dii',
    })),
  ] : [];
  const active = tabs.find((t) => t.id === tab)!;

  return (
    <div className="terminal-grid min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-terminal-border bg-terminal-bg/90 backdrop-blur supports-[backdrop-filter]:bg-terminal-bg/70">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-gold/40 bg-gold/10 shadow-glow">
              <TrendingUp size={18} className="text-gold" />
            </div>
            <div>
              <h1 className="font-mono text-[15px] font-semibold tracking-[0.12em] gold-text">
                MACRO TERMINAL
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-terminal-muted">
                India &amp; Global · Market data, policy execution & risk
              </p>
            </div>
          </div>
          <ClockBadge />
        </div>

        {/* Tabs */}
        <nav className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 pb-2">
          {tabs.map((t) => {
            const isActive = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`group inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 font-mono text-[12px] uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'border border-gold/40 bg-gold/10 text-gold'
                    : 'border border-transparent text-terminal-muted hover:border-terminal-border hover:text-terminal-text'
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      <Ticker feed={marketFeed} />

      <main className="mx-auto max-w-[1400px] px-4 py-6">
        {/* Section intro */}
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-mono text-[20px] font-semibold tracking-tight text-terminal-hi">
              {active.label}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-terminal-muted">
              {active.sub}
            </p>
          </div>
          <div className="hidden items-center gap-2 font-mono text-[10px] text-terminal-dim sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
            {feedMessage}
          </div>
        </div>

        {['regime', 'rotation', 'calendar'].includes(tab) && (
          <div className="mb-4 rounded border border-gold/30 bg-gold/5 px-3 py-2 font-mono text-[11px] leading-relaxed text-terminal-muted">
            DEMO PLACEHOLDER: this module is not connected to verified live sources yet. Do not use its scores, events, classifications, or recommendations for decisions.
          </div>
        )}

        {tab === 'pulse' && (
          <div className="space-y-5">
            <Panel
              title="Macro Pulse"
              subtitle="Market quotes plus published macroeconomic observations · source dates shown on every tile"
              right={<span className="font-mono text-[10px] text-terminal-dim">scheduled market quotes</span>}
            >
              <MacroPulse tiles={liveTiles} />
              <div className="mt-4 border-t border-terminal-border pt-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-[12px] uppercase tracking-wider text-terminal-muted">Economic Indicators · official statistical sources</h3>
                  <span className="font-mono text-[10px] text-terminal-dim">{macroFeed?.generated_at_utc ? `Collected ${new Date(macroFeed.generated_at_utc).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` : 'Macro feed awaiting first run'}</span>
                </div>
                <MacroPulse tiles={macroTiles} />
                <div className="mt-3 font-mono text-[10px] leading-relaxed text-terminal-dim">
                  <div>{macroFeed?.methodology ?? 'US macro observations are collected from FRED; annual cross-country indicators from World Bank Open Data.'}</div>
                  {macroFeed?.limitations?.map((item, i) => <div key={i}>• {item}</div>)}
                  {macroFeed?.fii_dii?.status === 'provisional' ? <div className="mt-1">NSE FII/FPI and DII flows are provisional; final FPI data may differ.</div> : null}
                  {macroFeed?.fii_dii?.status === 'unavailable' ? <div className="mt-1 text-bear">NSE FII/DII feed unavailable: {macroFeed.fii_dii.error}</div> : null}
                  {macroFeed?.errors?.length ? <div className="mt-1 text-bear">Unavailable indicators: {macroFeed.errors.map((e) => e.indicator).join(', ')}</div> : null}
                </div>
              </div>
              <div className="mt-3 border-t border-terminal-border pt-3 font-mono text-[10px] leading-relaxed text-terminal-dim">
                <div>Source: {marketFeed?.source ?? 'Daily feed not configured yet'}</div>
                <div>{marketFeed?.disclaimer ?? 'Values are not displayed until a successful data fetch. No demo numbers are substituted.'}</div>
                {marketFeed?.errors?.length ? <div className="mt-1 text-bear">Unavailable symbols: {marketFeed.errors.map((e: {symbol:string}) => e.symbol).join(', ')}</div> : null}
              </div>
            </Panel>
          </div>
        )}

        {tab === 'policy' && <PolicyRadar sectors={Object.entries(marketFeed?.sector_indices ?? {}).map(([key, item]) => ({ key, ...item }))} />}

        {tab === 'scorecard' && (
          <Panel
            title="Sector Scorecard"
            subtitle="Delayed index momentum and relative strength · no fabricated breadth or flow data"
          >
            <SectorScorecard initial={[]} sectors={Object.entries(marketFeed?.sector_indices ?? {}).map(([key, item]) => ({ key, ...item }))} method={marketFeed?.sector_score_method} />
          </Panel>
        )}

        {tab === 'risk' && (
          <Panel title="Risk & Liquidity Dashboard" subtitle="Cross-asset indicators that influence Indian portfolio risk">
            <MacroPulse tiles={[
              ...liveTiles.filter((t) => ['usd_inr', 'brent', 'us_10y', 'dxy', 'gold', 'india_vix'].includes(t.id)),
              ...macroTiles.filter((t) => ['macro-india_10y', 'macro-fed_funds', 'macro-us_unemployment', 'macro-us_cpi_yoy', 'macro-us_real_gdp_yoy'].includes(t.id)),
              ...macroTiles.filter((t) => t.id.startsWith('flow-')),
            ]} />
            <div className="mt-3 border-t border-terminal-border pt-3 font-mono text-[10px] leading-relaxed text-terminal-dim">
              Rising US yields and a stronger dollar can tighten global financial conditions; higher crude can worsen India's import bill and inflation; sustained FPI outflows can pressure INR and equities. These are relationships to monitor, not automatic trading signals.
            </div>
          </Panel>
        )}

        <footer className="mt-10 border-t border-terminal-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-terminal-dim">
            <span>
              Market quotes and sector-index history are from Yahoo Finance via yfinance (unofficial/delayed). Macro observations are from FRED, IMF/OECD via FRED, World Bank and provisional NSE flows. The policy radar uses official reported scheme data; market quotes and sector indices may be delayed. No unsupported forecasts or demo scores are shown. Not investment advice.
            </span>
            <span>Daily refresh via GitHub Actions · feed may be delayed or unavailable</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
