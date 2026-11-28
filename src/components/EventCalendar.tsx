import { CalendarEvent } from '@/data/mockData';

function importanceTone(i: CalendarEvent['importance']) {
  if (i === 'high') return 'text-bear border-bear/40';
  if (i === 'medium') return 'text-warn border-warn/40';
  return 'text-terminal-muted border-terminal-border';
}

function dayPart(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { day: '—', mon: 'N/A' };
  return {
    day: d.getDate().toString().padStart(2, '0'),
    mon: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
  };
}

export function EventCalendar({ events }: { events: CalendarEvent[] | null }) {
  if (!events || events.length === 0) {
    return <div className="font-mono text-sm text-bear/80">N/A — source down</div>;
  }

  const sorted = [...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  return (
    <div className="divide-y divide-terminal-border/60">
      {sorted.map((e, i) => {
        const { day, mon } = dayPart(e.date);
        return (
          <div key={i} className="flex items-center gap-3 py-3 transition-colors hover:bg-terminal-panel2/40">
            <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded border border-terminal-border bg-terminal-bg py-1">
              <span className="font-mono text-[10px] text-terminal-muted">{mon}</span>
              <span className="font-mono text-base font-semibold text-terminal-hi">{day}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-terminal-dim">{e.time}</span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${importanceTone(
                    e.importance
                  )}`}
                >
                  {e.importance}
                </span>
                <span className="font-mono text-[10px] text-terminal-muted">{e.region}</span>
              </div>
              <p className="mt-0.5 truncate text-[13px] text-terminal-text">{e.title}</p>
            </div>
            <div className="hidden shrink-0 flex-col items-end gap-0.5 text-right font-mono text-[11px] sm:flex">
              <span className="text-terminal-muted">
                F: <span className="text-terminal-text">{e.forecast ?? 'N/A'}</span>
              </span>
              <span className="text-terminal-dim">
                P: <span className="text-terminal-muted">{e.previous ?? 'N/A'}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
