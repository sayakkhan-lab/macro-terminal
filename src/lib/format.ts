import { Trend } from '@/data/mockData';

export function trendColor(t: Trend) {
  if (t === 'up') return 'text-bull';
  if (t === 'down') return 'text-bear';
  return 'text-terminal-muted';
}

export function trendArrow(t: Trend) {
  if (t === 'up') return '▲';
  if (t === 'down') return '▼';
  return '■';
}

export function isDown(v: string | null) {
  return v === null;
}

// Clamp helper for editable weights
export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}
