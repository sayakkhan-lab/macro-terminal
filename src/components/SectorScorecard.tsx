import { useMemo, useState } from 'react';
import { SectorRow } from '@/data/mockData';
import { clamp } from '@/lib/format';

export interface LiveSector {
  key: string;
  label: string;
  symbol: string;
  value: number | null;
  change_1d_percent: number | null;
  change_5d_percent: number | null;
  change_1m_percent: number | null;
  relative_strength_5d_percent: number | null;
  score_0_100: number | null;
  observation_date: string | null;
  source: string;
  status: string;
}

function pct(v: number | null) {
  return v == null || !Number.isFinite(v) ? 'N/A' : `${v > 0 ? '+' : ''}${v.toFixed(2)}%`;
}
function tone(v: number | null) {
  return v == null ? 'text-terminal-dim' : v > 0 ? 'text-bull' : v < 0 ? 'text-bear' : 'text-terminal-muted';
}

export function SectorScorecard({ initial, sectors, method }: { initial: SectorRow[]; sectors: LiveSector[]; method?: string }) {
  const defaults = useMemo(() => Object.fromEntries(initial.map((r) => [r.name, r.weight])), [initial]);
  const [weights, setWeights] = useState<Record<string, number>>(defaults);
  const totalWeight = Object.values(weights).reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);
  const sorted = [...sectors].sort((a, b) => (b.score_0_100 ?? -1) - (a.score_0_100 ?? -1));
  function setWeight(name: string, raw: number) {
    setWeights((prev) => ({ ...prev, [name]: clamp(Number.isFinite(raw) ? raw : 0, 0, 100) }));
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[11px] text-terminal-muted">
          Your watchlist weights <span className={Math.abs(totalWeight - 100) < 0.1 ? 'text-bull' : 'text-warn'}>{totalWeight.toFixed(1)}%</span>
          {Math.abs(totalWeight - 100) >= 0.1 ? <span className="text-warn"> · target 100%</span> : null}
        </div>
        <button onClick={() => setWeights(defaults)} className="rounded border border-terminal-border px-2 py-1 font-mono text-[10px] uppercase text-terminal-muted hover:text-terminal-text">Reset weights</button>
      </div>
      <div className="-mx-4 overflow-x-auto px-4">
        <table className="w-full min-w-[850px] border-collapse font-mono text-[11px]">
          <thead><tr className="border-b border-terminal-border text-left uppercase tracking-wider text-terminal-muted">
            <th className="py-2 pr-3">Sector index</th><th className="px-2 py-2">Weight %</th><th className="px-2 py-2">Last</th><th className="px-2 py-2">1D</th><th className="px-2 py-2">1W</th><th className="px-2 py-2">1M</th><th className="px-2 py-2">vs NIFTY · 1W</th><th className="px-2 py-2">Score / 100</th>
          </tr></thead>
          <tbody>{sorted.map((s) => (
            <tr key={s.key} className="border-b border-terminal-border/60 hover:bg-terminal-panel2/40">
              <td className="py-2.5 pr-3 text-terminal-text">{s.label}<div className="text-[9px] text-terminal-dim">{s.symbol} · {s.observation_date ?? 'no quote'}</div></td>
              <td className="px-2 py-2.5"><input type="number" min={0} max={100} step={0.5} value={weights[s.label] ?? 0} onChange={(e) => setWeight(s.label, e.target.value === '' ? 0 : Number(e.target.value))} className="w-14 rounded border border-terminal-border bg-terminal-bg px-1.5 py-1 text-right text-terminal-hi outline-none focus:border-gold/60" /></td>
              <td className="px-2 py-2.5 text-terminal-hi">{s.value == null ? 'N/A' : s.value.toLocaleString('en-IN',{maximumFractionDigits:2})}</td>
              <td className={`px-2 py-2.5 ${tone(s.change_1d_percent)}`}>{pct(s.change_1d_percent)}</td>
              <td className={`px-2 py-2.5 ${tone(s.change_5d_percent)}`}>{pct(s.change_5d_percent)}</td>
              <td className={`px-2 py-2.5 ${tone(s.change_1m_percent)}`}>{pct(s.change_1m_percent)}</td>
              <td className={`px-2 py-2.5 ${tone(s.relative_strength_5d_percent)}`}>{pct(s.relative_strength_5d_percent)}</td>
              <td className="px-2 py-2.5 font-semibold text-terminal-hi">{s.score_0_100 == null ? 'N/A' : s.score_0_100.toFixed(1)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="space-y-1 border-t border-terminal-border pt-3 font-mono text-[10px] leading-relaxed text-terminal-dim">
        <p>{method ?? 'Score is a momentum-only screening measure; not a recommendation or forecast.'}</p>
        <p>Source: Yahoo Finance via yfinance daily sector-index history. Data may be delayed. Relative strength = sector 5-day return minus NIFTY 50 5-day return.</p>
        <p>Breadth (percentage of constituents advancing) and sector-specific institutional flows are not included; they are not estimated. Weights start at zero and are your own planning inputs, not recommendations or live holdings.</p>
      </div>
    </div>
  );
}
