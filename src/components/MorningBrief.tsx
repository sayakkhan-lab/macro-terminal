import { useRef, useState } from 'react';
import { MorningBrief, demoBrief } from '@/data/mockData';
import { Tag } from '@/components/ui/Panel';
import { Upload, RotateCcw } from 'lucide-react';

function parseBrief(json: string): MorningBrief | null {
  try {
    const obj = JSON.parse(json);
    if (
      typeof obj?.asOf === 'string' &&
      typeof obj?.headline === 'string' &&
      Array.isArray(obj?.items) &&
      obj.items.every(
        (it: any) => typeof it?.heading === 'string' && typeof it?.body === 'string'
      )
    ) {
      return obj as MorningBrief;
    }
    return null;
  } catch {
    return null;
  }
}

function fmtAsOf(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });
}

export function MorningBriefPanel() {
  const [brief, setBrief] = useState<MorningBrief>(demoBrief);
  const [error, setError] = useState<string | null>(null);
  const [pasted, setPasted] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function loadText(text: string) {
    const parsed = parseBrief(text);
    if (!parsed) {
      setError('Invalid brief JSON. Expected asOf, headline, and items[{heading,body}].');
      return;
    }
    setBrief(parsed);
    setError(null);
    setPasted('');
    setShowPaste(false);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => loadText(String(reader.result ?? ''));
    reader.onerror = () => setError('Could not read file.');
    reader.readAsText(f);
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-text transition-colors hover:border-gold/50 hover:text-gold"
        >
          <Upload size={13} /> Load JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={onFile}
        />
        <button
          onClick={() => setShowPaste((s) => !s)}
          className="rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-text transition-colors hover:border-terminal-borderHi"
        >
          Paste JSON
        </button>
        <button
          onClick={() => {
            setBrief(demoBrief);
            setError(null);
            setShowPaste(false);
          }}
          className="inline-flex items-center gap-1.5 rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-muted transition-colors hover:border-terminal-borderHi hover:text-terminal-text"
        >
          <RotateCcw size={13} /> Demo
        </button>
        <span className="font-mono text-[10px] text-terminal-dim">
          Format: {`{ asOf, author?, headline, items[{heading,body,tags?}] }`}
        </span>
      </div>

      {showPaste && (
        <div className="space-y-2">
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder='{ "asOf": "...", "headline": "...", "items": [...] }'
            rows={6}
            className="w-full rounded border border-terminal-border bg-terminal-bg p-3 font-mono text-[12px] text-terminal-text outline-none focus:border-gold/60"
          />
          <div className="flex gap-2">
            <button
              onClick={() => loadText(pasted)}
              className="rounded border border-gold/40 bg-gold/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-gold hover:bg-gold/20"
            >
              Load
            </button>
            <button
              onClick={() => {
                setShowPaste(false);
                setPasted('');
                setError(null);
              }}
              className="rounded border border-terminal-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-muted hover:text-terminal-text"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded border border-bear/40 bg-bear/10 px-3 py-2 font-mono text-[12px] text-bear">
          {error}
        </div>
      )}

      {/* Brief content */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-terminal-border pb-3">
          <h3 className="font-mono text-[15px] font-semibold gold-text">{brief.headline}</h3>
          <div className="text-right">
            <p className="font-mono text-[10px] text-terminal-muted">{fmtAsOf(brief.asOf)}</p>
            {brief.author && (
              <p className="font-mono text-[10px] text-terminal-dim">{brief.author}</p>
            )}
          </div>
        </div>
        <div className="grid gap-4 pt-3 md:grid-cols-2">
          {brief.items.map((it, i) => (
            <article
              key={i}
              className="rounded border border-terminal-border bg-terminal-bg/40 p-3 transition-colors hover:border-terminal-borderHi"
            >
              <h4 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-terminal-text">
                {it.heading}
              </h4>
              <p className="mt-1.5 text-[13px] leading-relaxed text-terminal-muted">{it.body}</p>
              {it.tags && it.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {it.tags.map((t) => (
                    <Tag key={t} tone="gold">
                      {t}
                    </Tag>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
