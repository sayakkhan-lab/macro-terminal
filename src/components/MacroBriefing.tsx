import {
  MacroBriefing,
  DataRelease,
  SectorAnalysis,
  AssetImpacts,
  SectorImpacts,
  NetSentiment,
} from '@/data/briefing';
import { demoBriefing, sampleBriefing } from '@/data/briefing';
import { Panel, Tag } from '@/components/ui/Panel';
import { Upload, RotateCcw, FileJson, AlertTriangle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// --- helpers ----------------------------------------------------------------

function num(v: number | string | null): string {
  if (v === null || v === undefined || v === '') return 'N/A — source down';
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? String(v) : 'N/A — source down';
}

function textOrNA(v: string | null | undefined, fallback = 'Insufficient data'): string {
  if (v === null || v === undefined || String(v).trim() === '') return fallback;
  return v;
}

function surpriseTone(s: DataRelease['surprise']) {
  if (s === 'beat') return { tone: 'bull' as const, label: 'BEAT' };
  if (s === 'miss') return { tone: 'bear' as const, label: 'MISS' };
  if (s === 'inline') return { tone: 'warn' as const, label: 'INLINE' };
  return { tone: 'default' as const, label: 'PENDING' };
}

function confidenceTone(c: DataRelease['confidence']) {
  if (c === 'High') return 'bull';
  if (c === 'Medium') return 'warn';
  return 'bear';
}

function sentimentTone(s: NetSentiment) {
  if (s === 'RISK-ON') return 'bull';
  if (s === 'RISK-OFF') return 'bear';
  return 'warn';
}

function stanceTone(s: SectorAnalysis['stance']) {
  if (s === 'Overweight') return 'bull';
  if (s === 'Underweight') return 'bear';
  return 'warn';
}

function rrgTone(q: SectorAnalysis['rrg_quadrant']) {
  if (q === 'Leading') return 'bull';
  if (q === 'Improving') return 'info';
  if (q === 'Weakening') return 'warn';
  if (q === 'Lagging') return 'bear';
  return 'default';
}

// Impact cell: -5..5 with color + bar
function ImpactCell({ v, label }: { v: number | null | undefined; label: string }) {
  const isNull = v === null || v === undefined;
  const val = Number(v ?? 0);
  const color =
    isNull ? '#38414f' : val > 0 ? '#22c55e' : val < 0 ? '#ef4444' : '#5b6678';
  const pct = isNull ? 0 : Math.min(Math.abs(val) / 5, 1) * 50;
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 truncate font-mono text-[10px] text-terminal-muted">
        {label}
      </span>
      <div className="relative h-2 w-24 shrink-0 rounded-full bg-terminal-bg">
        <div className="absolute left-1/2 top-0 h-full w-px bg-terminal-borderHi" />
        {!isNull && (
          <div
            className="absolute top-0 h-full rounded-full"
            style={{
              width: `${pct}%`,
              left: val >= 0 ? '50%' : `${50 - pct}%`,
              backgroundColor: color,
            }}
          />
        )}
      </div>
      <span
        className="w-8 shrink-0 text-right font-mono text-[11px]"
        style={{ color: isNull ? '#38414f' : color }}
      >
        {isNull ? 'N/A' : val > 0 ? `+${val}` : val}
      </span>
    </div>
  );
}

function ImpactGroup({
  title,
  impacts,
  keys,
}: {
  title: string;
  impacts: Record<string, number | null | undefined>;
  keys: string[];
}) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-terminal-dim">
        {title}
      </p>
      <div className="space-y-1.5">
        {keys.map((k) => (
          <ImpactCell key={k} label={k.replace(/_/g, ' ')} v={impacts[k]} />
        ))}
      </div>
    </div>
  );
}

const ASSET_KEYS = [
  'Nifty', 'Bank_Nifty', 'India_10Y_yield', 'INR', 'US_10Y', 'DXY', 'Gold', 'Brent', 'India_VIX',
];
const SECTOR_KEYS = [
  'Banking', 'IT', 'Pharma', 'FMCG', 'Auto', 'Metals', 'Energy', 'Realty', 'Capital_Goods', 'Telecom', 'Infra',
];

// --- main renderer ----------------------------------------------------------

export function MacroBriefingPanel() {
  const [briefing, setBriefing] = useState<MacroBriefing>(demoBriefing);
  const [briefingStatus, setBriefingStatus] = useState('Loading automated briefing…');
  useEffect(() => {
    let active = true;
    fetch(import.meta.env.BASE_URL + 'data/briefing.json?t=' + Date.now(), { cache: 'no-store' })
      .then((response) => { if (!response.ok) throw new Error('Briefing unavailable'); return response.json(); })
      .then((data) => { if (active && data && Array.isArray(data.data_releases) && Array.isArray(data.sector_analysis) && data.morning_brief && data.policy_outlook && data.regime && data.data_quality) { setBriefing(data); setBriefingStatus('Automated briefing · ' + (data.date || 'date unavailable')); } else if (active) setBriefingStatus('Briefing file has an invalid schema'); })
      .catch(() => { if (active) setBriefingStatus('No automated briefing generated yet'); });
    return () => { active = false; };
  }, []);
  const [error, setError] = useState<string | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [pasted, setPasted] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function validate(obj: any): obj is MacroBriefing {
    if (!obj || typeof obj !== 'object') return false;
    if (!('data_releases' in obj) || !Array.isArray(obj.data_releases)) return false;
    if (!('sector_analysis' in obj) || !Array.isArray(obj.sector_analysis)) return false;
    if (!obj.morning_brief || typeof obj.morning_brief !== 'object') return false;
    if (!obj.policy_outlook || typeof obj.policy_outlook !== 'object') return false;
    if (!obj.regime || typeof obj.regime !== 'object') return false;
    if (!obj.data_quality || typeof obj.data_quality !== 'object') return false;
    return true;
  }

  function loadText(text: string) {
    try {
      const obj = JSON.parse(text);
      if (!validate(obj)) {
        setError(
          'Invalid briefing JSON. Required: data_releases[], sector_analysis[], morning_brief, policy_outlook, regime, data_quality.'
        );
        return;
      }
      setBriefing(obj);
      setError(null);
      setPasted('');
      setShowPaste(false);
    } catch {
      setError('Could not parse JSON. Check syntax and try again.');
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => loadText(String(r.result ?? ''));
    r.onerror = () => setError('Could not read file.');
    r.readAsText(f);
  }

  return (
    <div className="space-y-4">
      <div className="rounded border border-terminal-border bg-terminal-bg/50 px-3 py-2 font-mono text-[11px] text-terminal-muted">{briefingStatus} · market snapshot only; official releases and flows are not connected.</div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-text transition-colors hover:border-gold/50 hover:text-gold"
        >
          <Upload size={13} /> Load JSON
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
        <button
          onClick={() => setShowPaste((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-text hover:border-terminal-borderHi"
        >
          <FileJson size={13} /> Paste JSON
        </button>
        <button
          onClick={() => { setBriefing(sampleBriefing); setError(null); setShowPaste(false); }}
          className="rounded border border-gold/40 bg-gold/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-gold hover:bg-gold/20"
        >
          Sample (demo)
        </button>
        <button
          onClick={() => { setBriefing(demoBriefing); setError(null); setShowPaste(false); }}
          className="inline-flex items-center gap-1.5 rounded border border-terminal-border bg-terminal-bg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-muted hover:text-terminal-text"
        >
          <RotateCcw size={13} /> Empty demo
        </button>
      </div>

      {showPaste && (
        <div className="space-y-2">
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder="Paste a briefing JSON object here..."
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
              onClick={() => { setShowPaste(false); setPasted(''); setError(null); }}
              className="rounded border border-terminal-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-terminal-muted hover:text-terminal-text"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded border border-bear/40 bg-bear/10 px-3 py-2 font-mono text-[12px] text-bear">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <BriefingView briefing={briefing} />
    </div>
  );
}

function BriefingView({ briefing }: { briefing: MacroBriefing }) {
  const b = briefing;

  return (
    <div className="space-y-5">
      {/* Header strip */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-terminal-muted">
            Strategist Briefing · AUTOMATED / DATA-LIMITED
          </p>
          <h3 className="mt-0.5 font-mono text-[15px] font-semibold gold-text">
            India-Focused Global Macro Briefing
          </h3>
        </div>
        <div className="text-right font-mono text-[11px]">
          <div className="text-terminal-text">Date: {textOrNA(b.date, 'N/A — source down')}</div>
          <div className="mt-1 flex items-center justify-end gap-2">
            <span className="text-terminal-muted">Net Sentiment</span>
            <Tag tone={sentimentTone(b.morning_brief.net_sentiment)}>
              {b.morning_brief.net_sentiment} ({b.morning_brief.sentiment_score})
            </Tag>
          </div>
        </div>
      </div>

      {/* Data releases */}
      <Panel title="Data Releases" subtitle="Verified releases only · no release feed connected">
        <div className="space-y-4">
          {b.data_releases.length === 0 && <Empty />}
          {b.data_releases.map((r, i) => {
            const s = surpriseTone(r.surprise);
            return (
              <div key={i} className="rounded border border-terminal-border bg-terminal-bg/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] font-semibold text-terminal-hi">
                      {r.indicator}
                    </p>
                    <p className="font-mono text-[10px] text-terminal-muted">{r.region}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag tone={s.tone}>{s.label}</Tag>
                    <Tag tone="default">H: {r.horizon}</Tag>
                    <Tag tone={confidenceTone(r.confidence)}>{r.confidence} conf</Tag>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <Stat label="Actual" value={num(r.actual)} />
                  <Stat label="Consensus" value={num(r.consensus)} />
                  <Stat label="Previous" value={num(r.previous)} />
                </div>

                <p className="mt-3 text-[12px] leading-relaxed text-terminal-muted">
                  {r.interpretation}
                </p>

                <div className="mt-3 grid gap-4 border-t border-terminal-border pt-3 lg:grid-cols-2">
                  <ImpactGroup title="Asset Impacts (-5..+5)" impacts={r.impacts.assets as AssetImpacts} keys={ASSET_KEYS} />
                  <ImpactGroup title="Sector Impacts (-5..+5)" impacts={r.impacts.sectors as SectorImpacts} keys={SECTOR_KEYS} />
                </div>
                {r.significance !== null && (
                  <p className="mt-2 font-mono text-[10px] text-terminal-dim">
                    Significance: {r.significance}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Regime + Policy */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Regime" subtitle="Regime classification · insufficient macro releases">
          <div className="space-y-2 font-mono text-[12px]">
            <Row label="India regime" value={b.regime.india ?? 'N/A — source down'} />
            <Row label="US regime" value={b.regime.us ?? 'N/A — source down'} />
            <Row
              label="Changed since last week"
              value={
                b.regime.changed_since_last_week === null
                  ? 'N/A — source down'
                  : b.regime.changed_since_last_week
                  ? 'Yes'
                  : 'No'
              }
            />
            <p className="mt-2 border-t border-terminal-border pt-2 text-[12px] leading-relaxed text-terminal-muted">
              {textOrNA(b.regime.evidence)}
            </p>
          </div>
        </Panel>

        <Panel title="Policy Outlook" subtitle="RBI & Fed · no policy-pricing feed connected">
          <div className="space-y-4">
            <PolicyBlock name="RBI" p={b.policy_outlook.rbi} />
            <PolicyBlock name="Fed" p={b.policy_outlook.fed} />
          </div>
        </Panel>
      </div>

      {/* Flows & currency */}
      <Panel title="India Flows & Currency" subtitle="FPI/DII feed not connected · INR quote context">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-terminal-dim">FPI View</p>
            <p className="mt-1 text-[12px] leading-relaxed text-terminal-text">
              {textOrNA(b.india_flows_and_currency.fpi_view)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-terminal-dim">INR Drivers</p>
            <p className="mt-1 text-[12px] leading-relaxed text-terminal-text">
              {textOrNA(b.india_flows_and_currency.inr_drivers)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-terminal-dim">RBI Intervention Risk</p>
            <div className="mt-1">
              {b.india_flows_and_currency.rbi_intervention_risk === null ? (
                <span className="font-mono text-[11px] text-terminal-dim">Insufficient data</span>
              ) : (
                <Tag tone={b.india_flows_and_currency.rbi_intervention_risk === 'High' ? 'bear' : b.india_flows_and_currency.rbi_intervention_risk === 'Medium' ? 'warn' : 'bull'}>
                  {b.india_flows_and_currency.rbi_intervention_risk}
                </Tag>
              )}
            </div>
          </div>
        </div>
      </Panel>

      {/* Sector analysis */}
      <Panel title="Sector Analysis" subtitle="Sector market data not connected">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse font-mono text-[12px]">
            <thead>
              <tr className="border-b border-terminal-border text-left text-[10px] uppercase tracking-wider text-terminal-muted">
                <th className="py-2 pr-3 font-medium">Sector</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Stance</th>
                <th className="px-3 py-2 font-medium">RRG</th>
                <th className="pl-3 py-2 font-medium">Why</th>
              </tr>
            </thead>
            <tbody>
              {b.sector_analysis.length === 0 && (
                <tr><td colSpan={5} className="py-4 text-center text-bear/70">N/A — source down</td></tr>
              )}
              {b.sector_analysis.map((s, i) => (
                <tr key={i} className="border-b border-terminal-border/60 align-top hover:bg-terminal-panel2/40">
                  <td className="py-2.5 pr-3 text-terminal-text">{s.sector}</td>
                  <td className="px-3 py-2.5">
                    {s.score_0_100 === null ? (
                      <span className="text-bear/70">N/A</span>
                    ) : (
                      <span className={s.score_0_100 >= 60 ? 'text-bull' : s.score_0_100 <= 40 ? 'text-bear' : 'text-warn'}>
                        {s.score_0_100}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5"><Tag tone={stanceTone(s.stance)}>{s.stance}</Tag></td>
                  <td className="px-3 py-2.5">
                    {s.rrg_quadrant ? <Tag tone={rrgTone(s.rrg_quadrant)}>{s.rrg_quadrant}</Tag> : <span className="text-bear/70">N/A</span>}
                  </td>
                  <td className="pl-3 py-2.5 text-[11px] leading-relaxed text-terminal-muted">{s.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(b.sector_analysis.some((s) => s.entry_trigger !== 'Insufficient data') ||
          b.sector_analysis.some((s) => s.exit_or_risk_trigger !== 'Insufficient data')) && (
          <div className="mt-3 space-y-2 border-t border-terminal-border pt-3">
            {b.sector_analysis.map((s, i) => (
              <div key={i} className="font-mono text-[11px]">
                <span className="text-terminal-text">{s.sector}: </span>
                <span className="text-terminal-muted">entry </span>
                <span className="text-bull/80">{s.entry_trigger}</span>
                <span className="text-terminal-muted"> · exit </span>
                <span className="text-bear/80">{s.exit_or_risk_trigger}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* Interaction effects */}
      <Panel title="Interaction Effects" subtitle="Market snapshot only; missing datasets identified">
        <p className="text-[13px] leading-relaxed text-terminal-text">{textOrNA(b.interaction_effects)}</p>
      </Panel>

      {/* Morning brief */}
      <Panel title="Morning Brief" subtitle="Market observations; no verified event calendar">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            {b.morning_brief.top_3.map((t, i) => (
              <div key={i} className="rounded border border-terminal-border bg-terminal-bg/40 p-3">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 font-mono text-[12px] font-semibold gold-text">#{i + 1}</span>
                  <div>
                    <p className="font-mono text-[13px] font-semibold text-terminal-hi">{t.headline}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-terminal-muted">{t.so_what}</p>
                    {t.action_items.length > 0 && (
                      <ul className="mt-1.5 space-y-1">
                        {t.action_items.map((a, j) => (
                          <li key={j} className="flex items-start gap-1.5 text-[11px] text-terminal-text">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" />
                            {a}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded border border-bull/30 bg-bull/5 p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-bull">Accumulate</p>
                {b.morning_brief.sectors_to_watch.accumulate.length === 0 ? (
                  <p className="mt-1 font-mono text-[11px] text-terminal-dim">N/A — source down</p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {b.morning_brief.sectors_to_watch.accumulate.map((s) => (
                      <Tag key={s} tone="bull">{s}</Tag>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded border border-bear/30 bg-bear/5 p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-bear">Avoid</p>
                {b.morning_brief.sectors_to_watch.avoid.length === 0 ? (
                  <p className="mt-1 font-mono text-[11px] text-terminal-dim">N/A — source down</p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {b.morning_brief.sectors_to_watch.avoid.map((s) => (
                      <Tag key={s} tone="bear">{s}</Tag>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-terminal-dim">
                Key Events — Next 7 Days
              </p>
              {b.morning_brief.key_events_next_7_days.length === 0 ? (
                <p className="font-mono text-[11px] text-terminal-dim">N/A — source down</p>
              ) : (
                <ul className="space-y-1">
                  {b.morning_brief.key_events_next_7_days.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 font-mono text-[11px] text-terminal-text">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" />
                      {e}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </Panel>

      {/* Data quality + flip factor */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Data Quality" subtitle="Missing, stale, unverified, limitations">
          <div className="space-y-3 font-mono text-[11px]">
            <QualityList label="Missing fields" items={b.data_quality.missing_fields} tone="bear" />
            <QualityList label="Stale fields" items={b.data_quality.stale_fields} tone="warn" />
            <QualityList label="Unverified sources" items={b.data_quality.unverified_sources} tone="info" />
            <QualityList label="Limitations" items={b.data_quality.limitations} tone="default" />
          </div>
        </Panel>

        <Panel title="Tomorrow's Market Flip Factor" subtitle="The single data point that could reverse today's view">
          <p className="text-[13px] leading-relaxed text-terminal-text">
            {textOrNA(b.tomorrow_market_flip_factor)}
          </p>
        </Panel>
      </div>
    </div>
  );
}

// --- small subcomponents ----------------------------------------------------

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-terminal-border bg-terminal-bg/50 p-2">
      <p className="text-[10px] uppercase tracking-wider text-terminal-dim">{label}</p>
      <p className={`mt-0.5 ${value.includes('N/A') ? 'text-bear/70' : 'text-terminal-hi'}`}>{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-terminal-border/50 py-1.5">
      <span className="text-terminal-muted">{label}</span>
      <span className="text-terminal-text">{value}</span>
    </div>
  );
}

function PolicyBlock({ name, p }: { name: string; p: import('@/data/briefing').PolicyOutlookEntry }) {
  return (
    <div className="rounded border border-terminal-border bg-terminal-bg/40 p-3">
      <p className="font-mono text-[12px] font-semibold text-terminal-hi">{name}</p>
      <div className="mt-2 space-y-1.5 font-mono text-[11px]">
        <Row label="Next meeting" value={textOrNA(p.next_meeting, 'N/A — source down')} />
        <Row label="Expected action" value={textOrNA(p.expected_action)} />
        <Row label="Probability shift" value={textOrNA(p.probability_shift)} />
      </div>
      <p className="mt-2 border-t border-terminal-border pt-2 text-[11px] leading-relaxed text-terminal-muted">
        {textOrNA(p.reasoning)}
      </p>
    </div>
  );
}

function QualityList({ label, items, tone }: { label: string; items: string[]; tone: 'bear' | 'warn' | 'info' | 'default' }) {
  const toneClass: Record<string, string> = {
    bear: 'text-bear',
    warn: 'text-warn',
    info: 'text-info',
    default: 'text-terminal-muted',
  };
  return (
    <div>
      <p className={`uppercase tracking-wider ${toneClass[tone]}`}>{label}</p>
      {items.length === 0 ? (
        <p className="mt-1 text-terminal-dim">None reported</p>
      ) : (
        <ul className="mt-1 space-y-0.5">
          {items.map((it, i) => (
            <li key={i} className="text-terminal-text">• {it}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Empty() {
  return <div className="py-6 text-center font-mono text-sm text-bear/70">N/A — source down</div>;
}
