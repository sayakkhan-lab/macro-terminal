import { PulseTile } from '@/data/mockData';
import { trendArrow, trendColor, isDown } from '@/lib/format';
import { StatusDot } from '@/components/ui/Panel';
import { ReferenceLine, Line, LineChart, ResponsiveContainer } from 'recharts';

function Spark({ data, trend }: { data: number[]; trend: string }) {
  if (!data.length) return <div className="h-8 rounded bg-terminal-bg/60" />;
  const stroke = trend === 'up' ? '#22c55e' : trend === 'down' ? '#ef4444' : '#5b6678';
  const d = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-8 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={d} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
          <ReferenceLine y={data[0]} stroke="#2a3444" strokeDasharray="2 3" />
          <Line
            type="monotone"
            dataKey="v"
            stroke={stroke}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MacroPulse({ tiles }: { tiles: PulseTile[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tiles.map((t) => {
        const down = isDown(t.value);
        return (
          <div
            key={t.id}
            className={`panel group relative overflow-hidden p-3 transition-colors hover:border-terminal-borderHi ${
              down ? 'opacity-70' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] uppercase tracking-wider text-terminal-muted">
                  {t.label}
                </p>
                <p className="mt-0.5 text-[10px] text-terminal-dim">{t.region}{t.sessionDate ? ` · ${t.sessionDate}` : ''}</p>
                {t.source ? <p className="mt-0.5 truncate font-mono text-[9px] text-terminal-dim" title={t.source}>{t.sourceUrl ? <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="hover:text-info hover:underline">{t.source} ↗</a> : t.source}</p> : null}
              </div>
              <StatusDot status={t.status} />
            </div>

            {down ? (
              <p className="mt-2 font-mono text-[12px] leading-tight text-bear/80">
                N/A — source down
              </p>
            ) : (
              <>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-semibold text-terminal-hi">
                    {t.value}
                  </span>
                  {t.unit && (
                    <span className="font-mono text-[10px] text-terminal-muted">{t.unit}</span>
                  )}
                </div>
                <div className={`mt-0.5 font-mono text-[11px] ${trendColor(t.trend)}`}>
                  {trendArrow(t.trend)} {t.change ?? 'N/A'}
                </div>
              </>
            )}

            <div className="mt-2">
              <Spark data={t.spark} trend={t.trend} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
