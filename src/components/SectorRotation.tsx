import { RotationPoint } from '@/data/mockData';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const series = [
  { key: 'defensive', color: '#38bdf8' },
  { key: 'cyclical', color: '#d4af37' },
  { key: 'growth', color: '#22c55e' },
  { key: 'quality', color: '#f59e0b' },
] as const;

const tooltipStyle = {
  backgroundColor: '#10141b',
  border: '1px solid #1f2733',
  borderRadius: 8,
  fontSize: 12,
  color: '#c9d1e0',
} as const;

export function SectorRotation({ data }: { data: RotationPoint[] | null }) {
  if (!data || data.length === 0) {
    return <div className="font-mono text-sm text-bear/80">N/A — source down</div>;
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="#1f2733" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#5b6678', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#1f2733' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: '#5b6678', fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: '#2a3444' }} />
          <Legend
            wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono', color: '#5b6678' }}
            iconType="plainline"
          />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={1.75}
              fill={`url(#g-${s.key})`}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
