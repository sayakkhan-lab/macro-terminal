import { useMemo, useState } from 'react';
import { SectorRow } from '@/data/mockData';
import { clamp } from '@/lib/format';

function scoreColor(v: number, mid = 50) {
  if (v >= mid + 15) return 'text-bull';
  if (v <= mid - 15) return 'text-bear';
  return 'text-warn';
}

function zColor(z: number) {
  if (z >= 1) return 'text-bull';
  if (z <= -1) return 'text-bear';
  return 'text-terminal-text';
}

function MiniBar({ v, max = 100, color }: { v: number; max?: number; color: string }) {
  const pct = clamp((v / max) * 100, 0, 100);
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-terminal-bg">
      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}

function SignedBar({ v, max = 100 }: { v: number; max?: number }) {
  const pos = v >= 0;
  const pct = clamp((Math.abs(v) / max) * 50, 0, 50);
  const color = pos ? '#22c55e' : '#ef4444';
  return (
    <div className="relative h-1.5 w-full rounded-full bg-terminal-bg">
      <div className="absolute left-1/2 top-0 h-full w-px bg-terminal-borderHi" />
      <div
        className="absolute top-0 h-full rounded-full"
        style={{
          width: `${pct}%`,
          left: pos ? '50%' : `${50 - pct}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
}

export function SectorScorecard({ initial }: { initial: SectorRow[] }) {
  const [rows, setRows] = useState<SectorRow[]>(initial);

  const totalWeight = useMemo(
    () => rows.reduce((s, r) => s + (Number.isFinite(r.weight) ? r.weight : 0), 0),
    [rows]
  );

  function setWeight(i: number, raw: number) {
    setRows((prev) =>
      prev.map((r, idx) => (idx === i ? { ...r, weight: clamp(raw, 0, 100) } : r))
    );
  }

  function reset() {
    setRows(initial);
  }

  return (
    <div className="overflow-hidden">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[11px] text-terminal-muted">
          <span>Total Weight</span>
          <span
            className={`rounded px-1.5 py-0.5 font-semibold ${
              Math.abs(totalWeight - 100) < 0.1
                ? 'bg-bull/10 text-bull'
                : 'bg-warn/10 text-warn'
            }`}
          >
            {totalWeight.toFixed(1)}%
          </span>
          {Math.abs(totalWeight - 100) >= 0.1 && (
            <span className="text-warn/80">— target 100%</span>
          )}
        </div>
        <button
          onClick={reset}
          className="rounded border border-terminal-border px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-terminal-muted transition-colors hover:border-terminal-borderHi hover:text-terminal-text"
        >
          Reset
        </button>
      </div>

      {/* Table — horizontal scroll on mobile */}
      <div className="-mx-4 overflow-x-auto px-4">
        <table className="w-full min-w-[640px] border-collapse font-mono text-[12px]">
          <thead>
            <tr className="border-b border-terminal-border text-left text-[10px] uppercase tracking-wider text-terminal-muted">
              <th className="py-2 pr-3 font-medium">Sector</th>
              <th className="px-3 py-2 font-medium">Weight %</th>
              <th className="px-3 py-2 font-medium">Momentum</th>
              <th className="px-3 py-2 font-medium">Breadth</th>
              <th className="px-3 py-2 font-medium">Rel Str</th>
              <th className="px-3 py-2 font-medium">Net Flow</th>
              <th className="pl-3 py-2 text-right font-medium">Z-Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.name}
                className="border-b border-terminal-border/60 transition-colors hover:bg-terminal-panel2/50"
              >
                <td className="py-2.5 pr-3 text-terminal-text">{r.name}</td>
                <td className="px-3 py-2.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={r.weight}
                    onChange={(e) => setWeight(i, parseFloat(e.target.value))}
                    className="w-16 rounded border border-terminal-border bg-terminal-bg px-2 py-1 text-right text-terminal-hi outline-none transition-colors focus:border-gold/60 focus:shadow-glow"
                  />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 text-right ${scoreColor(r.momentum)}`}>{r.momentum}</span>
                    <div className="w-20"><MiniBar v={r.momentum} color="#22c55e" /></div>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 text-right ${scoreColor(r.breadth)}`}>{r.breadth}</span>
                    <div className="w-20"><MiniBar v={r.breadth} color="#38bdf8" /></div>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 text-right ${scoreColor(r.relStrength)}`}>{r.relStrength}</span>
                    <div className="w-20"><MiniBar v={r.relStrength} color="#d4af37" /></div>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-10 text-right ${r.flow >= 0 ? 'text-bull' : 'text-bear'}`}>
                      {r.flow > 0 ? '+' : ''}{r.flow}
                    </span>
                    <div className="w-20"><SignedBar v={r.flow} /></div>
                  </div>
                </td>
                <td className={`pl-3 py-2.5 text-right font-semibold ${zColor(r.zscore)}`}>
                  {r.zscore > 0 ? '+' : ''}{r.zscore.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-terminal-dim">
        Weights are editable demo allocations — type to adjust. Momentum, breadth and flow are illustrative.
      </p>
    </div>
  );
}
