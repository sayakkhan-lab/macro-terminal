import { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, subtitle, right, children, className = '' }: PanelProps) {
  return (
    <section className={`panel shadow-panel ${className}`}>
      {(title || right) && (
        <header className="flex items-center justify-between gap-3 border-b border-terminal-border px-4 py-3">
          <div className="min-w-0">
            {title && (
              <h2 className="truncate font-mono text-[13px] font-semibold tracking-wide gold-text">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 truncate text-[11px] text-terminal-muted">{subtitle}</p>
            )}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function StatusDot({ status }: { status: 'live' | 'delayed' | 'down' }) {
  const map = {
    live: { c: 'bg-bull', t: 'LIVE' },
    delayed: { c: 'bg-warn', t: 'DELAYED' },
    down: { c: 'bg-bear', t: 'DOWN' },
  } as const;
  const m = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-terminal-muted">
      <span
        className={`h-1.5 w-1.5 rounded-full ${m.c} ${status === 'live' ? 'animate-pulseGlow' : ''}`}
      />
      {m.t}
    </span>
  );
}

export function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'gold' | 'bull' | 'bear' | 'warn' | 'info' }) {
  const tones: Record<string, string> = {
    default: 'border-terminal-border text-terminal-muted',
    gold: 'border-gold/40 text-gold',
    bull: 'border-bull/40 text-bull',
    bear: 'border-bear/40 text-bear',
    warn: 'border-warn/40 text-warn',
    info: 'border-info/40 text-info',
  };
  return (
    <span className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}
