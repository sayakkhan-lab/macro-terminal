import { useMemo, useState } from 'react';
import { ExternalLink, ShieldCheck, Factory, TrendingUp, Info } from 'lucide-react';
import type { LiveSector } from '@/components/SectorScorecard';

type PolicySector = {
  name: string;
  investment: number;
  asOf: string;
  marketKey: string;
  category: string;
  opportunity: string;
  watch: string;
  risk: string;
};

const policySectors: PolicySector[] = [
  { name: 'High-efficiency solar PV modules', investment: 52900, asOf: 'Sep 2025', marketKey: 'energy', category: 'Clean energy', opportunity: 'Domestic module capacity, upstream materials, manufacturing equipment and grid integration.', watch: 'Capacity utilisation, cell and wafer localisation, module prices, import duties and project execution.', risk: 'Oversupply, falling module prices, policy changes and dependence on imported upstream inputs.' },
  { name: 'Pharmaceutical drugs', investment: 46744, asOf: '30 Jun 2026', marketKey: 'pharma', category: 'Healthcare', opportunity: 'Scaled drug manufacturing, complex generics, APIs and export-oriented production.', watch: 'USFDA observations, export growth, product mix, R&D and pricing pressure.', risk: 'Regulatory compliance, US pricing pressure and customer concentration.' },
  { name: 'Automobiles & auto components', investment: 45477, asOf: '30 Jun 2026', marketKey: 'auto', category: 'Mobility', opportunity: 'EV supply chains, components, precision manufacturing and domestic value addition.', watch: 'Vehicle demand, order books, localisation, margins and EV adoption economics.', risk: 'Demand cyclicality, commodity costs, technology transitions and valuation.' },
  { name: 'Specialty steel', investment: 27368, asOf: '30 Jun 2026', marketKey: 'metals', category: 'Industrial materials', opportunity: 'Value-added steel, alloy products and import substitution for specialised grades.', watch: 'Capacity ramp-up, spreads, raw-material costs and end-market demand.', risk: 'Global steel cycles, Chinese supply, energy costs and capital intensity.' },
  { name: 'Large-scale electronics manufacturing', investment: 20580, asOf: '30 Jun 2026', marketKey: 'it', category: 'Electronics', opportunity: 'Contract manufacturing, components, supply-chain localisation and exports.', watch: 'Domestic value addition, export mix, customer concentration and incentive-linked milestones.', risk: 'Thin margins, imported components, customer concentration and rapid product cycles.' },
  { name: 'Food products', investment: 9207, asOf: '30 Jun 2026', marketKey: 'fmcg', category: 'Consumer & food', opportunity: 'Processed foods, value-added ingredients, cold chains and branded exports.', watch: 'Capacity utilisation, distribution, raw-material costs and export approvals.', risk: 'Agricultural price volatility, food safety, working capital and fragmented supply.' },
  { name: 'Textile products', investment: 8117, asOf: '31 Mar 2026', marketKey: 'fmcg', category: 'Consumer & exports', opportunity: 'Man-made fibres, technical textiles, processing and export-oriented capacity.', watch: 'Export orders, utilisation, input costs and movement into higher-value products.', risk: 'Global demand, cotton/MMF price swings and competition from Bangladesh, Vietnam and China.' },
  { name: 'White goods (ACs & LEDs)', investment: 7670, asOf: '30 Jun 2026', marketKey: 'auto', category: 'Consumer durables', opportunity: 'Component manufacturing, compressors, motors, electronics and local supply chains.', watch: 'Summer demand, component localisation, inventory and margins.', risk: 'Seasonality, imports, commodity prices and intense competition.' },
  { name: 'Telecom & networking products', investment: 5627, asOf: '30 Jun 2026', marketKey: 'it', category: 'Digital infrastructure', opportunity: 'Telecom equipment, optical networks, 5G/6G supply chain and exports.', watch: 'Operator capex, export wins, order execution and domestic content.', risk: 'Long sales cycles, customer concentration and global price competition.' },
  { name: 'Bulk drugs / APIs', investment: 5211, asOf: '30 Jun 2026', marketKey: 'pharma', category: 'Healthcare supply chain', opportunity: 'Critical starting materials, APIs and reduced import dependence.', watch: 'Plant approvals, environmental compliance, cost competitiveness and offtake.', risk: 'China price competition, compliance costs and chemical input volatility.' },
  { name: 'Advanced chemistry cell batteries', investment: 5270, asOf: '30 Jun 2026', marketKey: 'auto', category: 'Energy storage', opportunity: 'Cell manufacturing, battery materials, recycling and stationary storage.', watch: 'Cell yields, technology choice, localisation, gigafactory ramp-up and customer contracts.', risk: 'Technology obsolescence, imported materials, execution and high capital requirements.' },
  { name: 'Medical devices', investment: 1185, asOf: '30 Jun 2026', marketKey: 'pharma', category: 'Healthcare manufacturing', opportunity: 'Domestic devices, diagnostics, imaging components and import substitution.', watch: 'Regulatory approvals, hospital procurement, product quality and distribution.', risk: 'Regulatory barriers, reimbursement and dependence on imported components.' },
  { name: 'IT hardware 2.0', investment: 954, asOf: '30 Jun 2026', marketKey: 'it', category: 'Electronics', opportunity: 'Servers, laptops, hardware assembly and component ecosystem.', watch: 'Local value addition, enterprise demand, exports and incentive utilisation.', risk: 'Low margins, imported parts and global supply-chain concentration.' },
  { name: 'Drones & components', investment: 595, asOf: '31 Mar 2026', marketKey: 'infrastructure', category: 'Emerging technology', opportunity: 'Industrial, agricultural, defence-support and mapping applications.', watch: 'Repeat orders, certification, component localisation and unit economics.', risk: 'Small current scale, regulation, procurement dependence and uncertain demand.' },
];


const strategicMissions = [
  { name: 'Semiconductors & chip ecosystem', amount: '₹1,27,500 cr', budget: 'Semicon 2.0 approved Jul 2026', evidence: '12 manufacturing units approved under Semicon 1.0; 5 had started commercial production by Oct 2026.', opportunity: 'Chip design, fabs, advanced packaging, equipment, materials, specialty chemicals and talent.', watch: 'Commercial production, yield rates, customer qualification, localisation and capex execution.', risk: 'Very high capex, long gestation, technology obsolescence and global oversupply.', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2333716&lang=1&reg=3' },
  { name: 'Rooftop solar & distributed energy', amount: '₹75,021 cr', budget: 'PM Surya Ghar programme outlay', evidence: '65.26 lakh households benefited and 19.1 GW commissioned as of 2 Nov 2026.', opportunity: 'Rooftop EPC, inverters, modules, storage, smart meters, installation and maintenance.', watch: 'Monthly installations, subsidy releases, DISCOM payments, inverter/module pricing and storage attachment.', risk: 'Execution quality, receivables, subsidy timing, competition and falling equipment prices.', url: 'https://www.pib.gov.in/FactsheetDetails.aspx?ModuleId=16&NoteId=151184&id=151184&lang=1&reg=3' },
  { name: 'Defence manufacturing & aerospace', amount: '₹1.78 lakh cr', budget: 'FY 2025–26 annual defence production', evidence: 'Record production in FY26; defence exports reached ₹38,424 crore. Private sector contributed about 24% of production.', opportunity: 'Electronics, sensors, drones, engines, components, shipbuilding, maintenance and export supply chains.', watch: 'Order conversion, execution, export approvals, private-sector share and working-capital cycle.', risk: 'Procurement delays, dependence on government orders, technology access and valuation.', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2273824&lang=2&reg=48' },
  { name: 'Green hydrogen & electrolyser supply chain', amount: '₹17,490 cr', budget: 'SIGHT incentive outlay through FY 2029–30', evidence: 'Awards cover 3,000 MW/year electrolyser manufacturing and 8,62,000 tonnes/year green hydrogen production capacity; about 8,000 tonnes/year commissioned by Feb 2026.', opportunity: 'Electrolysers, renewable power, industrial gases, storage, engineering and low-carbon steel/fertiliser inputs.', watch: 'Actual hydrogen delivered, offtake contracts, delivered cost per kg, electrolyser utilisation and renewable power cost.', risk: 'Cost gap versus grey hydrogen, infrastructure bottlenecks, water availability and weak offtake.', url: 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=160678&id=160678&lang=2&reg=48' },
];
\nconst sourcePli = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2335931&lang=1&reg=3';
const sourceBreakdown = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2287008&lang=1&reg=3';
const sourceNiti = 'https://www.niti.gov.in/node/2454';

function moneyCr(value: number) {
  return '₹' + value.toLocaleString('en-IN') + ' cr';
}
function pct(value: number | null | undefined) {
  return value == null ? 'N/A' : (value > 0 ? '+' : '') + value.toFixed(2) + '%';
}

export function PolicyRadar({ sectors }: { sectors: LiveSector[] }) {
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState<string | null>('High-efficiency solar PV modules');
  const market = useMemo(() => new Map(sectors.map((s) => [s.key, s])), [sectors]);
  const categories = ['All', ...Array.from(new Set(policySectors.map((s) => s.category)))];
  const visible = policySectors.filter((s) => filter === 'All' || s.category === filter);
  
  const strongest = [...policySectors].map((s) => ({ ...s, move: market.get(s.marketKey)?.change_5d_percent ?? null })).sort((a,b) => (b.move ?? -999) - (a.move ?? -999));
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-4"><div className="text-[10px] uppercase tracking-wider text-terminal-muted">PLI approved outlay</div><div className="mt-2 font-mono text-2xl font-semibold text-terminal-hi">₹1.91L cr</div><div className="mt-1 text-[10px] text-terminal-dim">14 strategic sectors · NITI Aayog</div></div>
        <div className="panel p-4"><div className="text-[10px] uppercase tracking-wider text-terminal-muted">Actual investment</div><div className="mt-2 font-mono text-2xl font-semibold text-terminal-hi">₹2.58L cr</div><div className="mt-1 text-[10px] text-terminal-dim">Actual investment, 30 Jun 2026</div></div>
        <div className="panel p-4"><div className="text-[10px] uppercase tracking-wider text-terminal-muted">Production / sales</div><div className="mt-2 font-mono text-2xl font-semibold text-terminal-hi">₹23.79L cr</div><div className="mt-1 text-[10px] text-terminal-dim">Production / sales, 30 Jun 2026</div></div>
        <div className="panel p-4"><div className="text-[10px] uppercase tracking-wider text-terminal-muted">Jobs generated</div><div className="mt-2 font-mono text-2xl font-semibold text-terminal-hi">14.57 lakh</div><div className="mt-1 text-[10px] text-terminal-dim">Direct + indirect jobs, 30 Jun 2026</div></div>
      </div>

      <div className="rounded-md border border-info/30 bg-info/5 p-3 text-[11px] leading-relaxed text-terminal-text">
        <div className="flex items-center gap-2 font-semibold text-info"><ShieldCheck size={14}/> How to read this radar</div>
        <p className="mt-1">This is a government-policy exposure tracker, not a buy list. The investment column is the latest reported realised investment under PLI by sector, not government spending, market capitalisation or future orders; dates differ by scheme. The market column is a separate, delayed sector-index signal. Policy support can coexist with poor returns, weak companies or expensive valuations.</p>
      </div>

      <section className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-mono text-sm font-semibold text-terminal-hi">Strategic national missions beyond PLI</h3><p className="mt-1 text-[10px] text-terminal-dim">Large policy commitments with measurable execution milestones · official sources linked</p></div><span className="font-mono text-[10px] text-gold">HIGH POLICY PRIORITY</span></div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {strategicMissions.map((item) => <article key={item.name} className="rounded-md border border-terminal-border bg-terminal-bg/50 p-3">
            <div className="flex items-start justify-between gap-3"><h4 className="text-[12px] font-semibold text-terminal-hi">{item.name}</h4><span className="shrink-0 font-mono text-[12px] font-semibold text-gold">{item.amount}</span></div>
            <p className="mt-1 text-[10px] text-terminal-dim">{item.budget}</p>
            <div className="mt-3 text-[11px] leading-relaxed"><span className="font-semibold text-bull">Execution evidence: </span><span className="text-terminal-muted">{item.evidence}</span></div>
            <div className="mt-2 text-[11px] leading-relaxed"><span className="font-semibold text-info">Where the value chain may grow: </span><span className="text-terminal-muted">{item.opportunity}</span></div>
            <div className="mt-2 text-[11px] leading-relaxed"><span className="font-semibold text-terminal-text">Track: </span><span className="text-terminal-muted">{item.watch}</span></div>
            <div className="mt-2 text-[11px] leading-relaxed"><span className="font-semibold text-bear">Main risk: </span><span className="text-terminal-muted">{item.risk}</span></div>
            <a href={item.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[10px] text-info hover:underline"><ExternalLink size={12}/> Open official government source</a>
          </article>)}
        </div>
        <p className="mt-3 text-[10px] text-terminal-dim">Important: programme outlays, incentive ceilings, production values and private investment are different measures. A large headline allocation is not the same as money already spent or revenue earned by listed companies.</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-mono text-sm font-semibold text-terminal-hi">Where policy money has translated into investment</h3><p className="mt-1 text-[10px] text-terminal-dim">Latest available sector-wise realised investment; reporting dates vary by scheme</p></div><span className="font-mono text-[10px] text-terminal-muted">₹ crore</span></div>
          <div className="mt-4 space-y-3">
            {[...policySectors].sort((a,b)=>b.investment-a.investment).slice(0,8).map((s) => (
              <div key={s.name}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[11px]"><span className="text-terminal-text">{s.name}<span className="ml-2 text-[9px] text-terminal-dim">{s.asOf}</span></span><span className="font-mono text-terminal-hi">{moneyCr(s.investment)}</span></div>
                <div className="h-2 overflow-hidden rounded bg-terminal-bg"><div className="h-full rounded bg-gold" style={{width: (s.investment / 64873 * 100) + '%'}} /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-terminal-dim">Sector reporting dates vary: use the date beside each figure. Do not sum these figures and compare them with the aggregate programme total.</p>
        </section>
        <section className="panel p-4">
          <h3 className="font-mono text-sm font-semibold text-terminal-hi">Policy × market check</h3>
          <p className="mt-1 text-[10px] text-terminal-dim">Related index 5-day move. One index may proxy several policy themes.</p>
          <div className="mt-3 space-y-2">{strongest.slice(0,7).map((s) => <div key={s.name} className="flex items-center justify-between gap-2 border-b border-terminal-border/60 pb-2 text-[11px]"><span className="min-w-0 text-terminal-text">{s.name}</span><span className={`shrink-0 font-mono ${s.move == null ? 'text-terminal-dim' : s.move >= 0 ? 'text-bull' : 'text-bear'}`}>{pct(s.move)}</span></div>)}</div>
          <p className="mt-3 text-[10px] text-terminal-dim">This is not a causal link. The mapping is an indicative sector proxy, not a constituent-level exposure calculation.</p>
        </section>
      </div>

      <section className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-mono text-sm font-semibold text-terminal-hi">14 PLI-supported sectors — opportunity & risk map</h3><p className="mt-1 text-[10px] text-terminal-dim">Select a sector to see what could grow and what evidence to monitor.</p></div><select value={filter} onChange={(e)=>setFilter(e.target.value)} className="rounded border border-terminal-border bg-terminal-bg px-2 py-1.5 text-[11px] text-terminal-text">{categories.map((c)=><option key={c}>{c}</option>)}</select></div>
        <div className="mt-3 divide-y divide-terminal-border/70">
          {visible.map((s) => { const m = market.get(s.marketKey); const isOpen = expanded === s.name; return <div key={s.name} className="py-3">
            <button onClick={()=>setExpanded(isOpen ? null : s.name)} className="flex w-full flex-wrap items-center justify-between gap-2 text-left">
              <span className="flex items-center gap-2 text-[12px] font-medium text-terminal-hi"><Factory size={14} className="text-gold"/>{s.name}</span>
              <span className="flex items-center gap-3 font-mono text-[10px]"><span className="text-terminal-muted">{moneyCr(s.investment)} invested</span><span className={m?.change_5d_percent == null ? 'text-terminal-dim' : m.change_5d_percent >= 0 ? 'text-bull' : 'text-bear'}>{pct(m?.change_5d_percent)} · 1W</span></span>
            </button>
            {isOpen && <div className="mt-3 grid gap-3 pl-6 text-[11px] sm:grid-cols-3"><div><div className="font-semibold text-bull">Potential growth areas</div><p className="mt-1 leading-relaxed text-terminal-muted">{s.opportunity}</p></div><div><div className="font-semibold text-info">What to monitor</div><p className="mt-1 leading-relaxed text-terminal-muted">{s.watch}</p></div><div><div className="font-semibold text-bear">Key risks</div><p className="mt-1 leading-relaxed text-terminal-muted">{s.risk}</p></div></div>}
          </div>; })}
        </div>
      </section>

      <section className="panel p-4">
        <h3 className="font-mono text-sm font-semibold text-terminal-hi">Primary sources & methodology</h3>
        <div className="mt-3 space-y-2 text-[11px]">
          <a className="flex items-start gap-2 text-info hover:underline" href={sourcePli} target="_blank" rel="noreferrer"><ExternalLink size={13}/> PIB / Ministry of Commerce, 21 Jul 2026 — sector-wise realised PLI investment through 31 Mar 2026; programme jobs and exports.</a>
          <a className="flex items-start gap-2 text-info hover:underline" href={sourceBreakdown} target="_blank" rel="noreferrer"><ExternalLink size={13}/> PIB / Ministry of Commerce, 21 Jul 2026 — sector-wise realised investment by 31 Mar 2026.</a>\n          <a className="flex items-start gap-2 text-info hover:underline" href={sourceNiti} target="_blank" rel="noreferrer"><ExternalLink size={13}/> NITI Aayog — approved PLI financial outlay by sector (₹1,91,049 crore).</a>
          <p className="flex items-start gap-2 leading-relaxed text-terminal-dim"><Info size={13} className="mt-0.5 shrink-0"/> Aggregate programme metrics are from the PIB backgrounder dated 13 Nov 2026 (data through 30 Jun 2026). Sector-wise investment bars use the latest sector-specific figures available in the PIB backgrounder; the observation date is displayed beside each figure because cut-offs differ by scheme. PLI outlay is an approved incentive ceiling, not actual government spending. Market moves are separate and may be delayed/unofficial.</p>
        </div>
      </section>
    </div>
  );
}
