import { RegimeState } from '@/data/mockData';
import { RadialBar, RadialBarChart, PolarAngleAxis, ResponsiveContainer } from 'recharts';

function signalTone(s: RegimeState['factors'][number]['signal']) {
  if (s === 'risk-on') return 'text-bull';
  if (s === 'risk-off') return 'text-bear';
  return 'text-warn';
}

function Bar({ score, signal }: { score: number; signal: 'risk-on' | 'risk-off' | 'neutral' }) {
  const color = signal === 'risk-on' ? '#22c55e' : signal === 'risk-off' ? '#ef4444' : '#f59e0b';
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-terminal-bg">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-8 text-right font-mono text-[11px] text-terminal-text">{score}</span>
    </div>
  );
}

export function EconomicRegime({ regime }: { regime: RegimeState | null }) {
  if (!regime) {
    return (
      <div className="panel p-4 text-sm text-bear/80 font-mono">N/A — source down</div>
    );
  }

  const radialData = [{ name: 'overall', value: regime.overall, fill: '#d4af37' }];

  return (
    <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
      {/* Overall dial */}
      <div className="panel flex flex-col items-center justify-center p-4">
        <div className="relative h-36 w-36">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              innerRadius="72%"
              outerRadius="100%"
              data={radialData}
              startAngle={220}
              endAngle={-40}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background={{ fill: '#141a23' }}
                dataKey="value"
                cornerRadius={6}
                angleAxisId={0}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-semibold gold-text">{regime.overall}</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-terminal-muted">
              Regime Score
            </span>
          </div>
        </div>
        <p className="mt-3 text-center font-mono text-sm font-semibold text-terminal-hi">
          {regime.label}
        </p>
      </div>

      {/* Factors */}
      <div className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-mono text-[12px] uppercase tracking-wider text-terminal-muted">
            Factor Signals
          </h3>
          <span className="font-mono text-[10px] text-terminal-dim">demo classification</span>
        </div>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {regime.factors.map((f) => (
            <div key={f.label}>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[11px] text-terminal-text">{f.label}</span>
                <span className={`font-mono text-[10px] uppercase ${signalTone(f.signal)}`}>
                  {f.signal}
                </span>
              </div>
              <Bar score={f.score} signal={f.signal} />
            </div>
          ))}
        </div>
        <p className="mt-4 border-t border-terminal-border pt-3 text-[12px] leading-relaxed text-terminal-muted">
          {regime.summary}
        </p>
      </div>
    </div>
  );
}
