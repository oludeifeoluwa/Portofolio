import React, { useMemo, useState } from 'react';
import { BarChart3, Download, ArrowUpRight, TrendingUp, ShoppingBag, RotateCcw, Search, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
import source from '../../data/bootcampSalesData.json';

type SalesRow = typeof source.rows[number];
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value);
const shortMoney = (value: number) => value >= 1e6 ? `₦${(value / 1e6).toFixed(2)}m` : value >= 1e3 ? `₦${(value / 1e3).toFixed(1)}k` : money(value);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
const colors = ['#10b981', '#60a5fa', '#a78bfa', '#f69251', '#22d3ee'];
const total = (rows: SalesRow[], field: 'revenue' | 'profit' | 'units') => rows.reduce((sum, row) => sum + row[field], 0);
function group(rows: SalesRow[], field: 'state' | 'category' | 'channel') {
  const values = new Map<string, number>();
  rows.forEach(row => values.set(row[field], (values.get(row[field]) ?? 0) + row.revenue));
  return [...values].map(([name, value]) => ({name, value})).sort((a, b) => b.value - a.value);
}

function RevenueBars({ title, subtitle, rows }: { title: string; subtitle: string; rows: {name: string; value: number}[] }) {
  const max = Math.max(...rows.map(row => row.value), 1);
  return <div className="analytics-card">
    <h4 className="text-base font-semibold text-ink">{title}</h4>
    <p className="text-xs text-muted mt-1 mb-6">{subtitle}</p>
    <div className="space-y-5">
      {rows.map((row, index) => <div key={row.name}>
        <div className="flex justify-between gap-3 text-xs mb-2"><span className="text-muted">{row.name}</span><span className="text-ink font-semibold tabular-nums" title={money(row.value)}>{shortMoney(row.value)}</span></div>
        <div className="h-2 bg-inset rounded-full overflow-hidden"><div className="h-full rounded-full transition-[width] duration-500" style={{width: `${row.value / max * 100}%`, backgroundColor: colors[index % colors.length]}} /></div>
      </div>)}
    </div>
  </div>;
}

type View = 'dashboard' | 'data' | 'process';
/** Filters a finding can open the dashboard with. */
export interface BootcampPreset { market?: string; discount?: string; search?: string; view?: View }
const DISCOUNTS = [
  { id: 'none', label: 'No discount', test: (d: number) => d === 0 },
  { id: 'light', label: '5% to 15%', test: (d: number) => d > 0 && d < 0.2 },
  { id: 'deep', label: '20% or more', test: (d: number) => d >= 0.2 },
];

export const BootcampDashboard: React.FC<{ preset?: BootcampPreset }> = ({ preset }) => {
  const [market, setMarket] = useState(preset?.market ?? 'All');
  const [discount, setDiscount] = useState(preset?.discount ?? 'All');
  const [channel, setChannel] = useState('All');
  const [category, setCategory] = useState('All');
  const [month, setMonth] = useState('All');
  const [view, setView] = useState<View>(preset?.view ?? 'dashboard');
  const [search, setSearch] = useState(preset?.search ?? '');
  const [page, setPage] = useState(1);
  const rows = useMemo(() => source.rows.filter(row =>
    (market === 'All' || row.state === market) &&
    (discount === 'All' || DISCOUNTS.some(item => item.id === discount && item.test(row.discount))) &&
    (channel === 'All' || row.channel === channel) &&
    (category === 'All' || row.category === category) &&
    (month === 'All' || Number(row.date.slice(5, 7)) === Number(month)) &&
    (!search.trim() || [row.id, row.product, row.state, row.channel, row.customer].some(value => value.toLowerCase().includes(search.trim().toLowerCase())))
  ), [market, discount, channel, category, month, search]);
  const revenue = total(rows, 'revenue');
  const profit = total(rows, 'profit');
  const returns = rows.filter(row => row.returned).length;
  const monthly = months.map((name, index) => ({name, value: total(rows.filter(row => Number(row.date.slice(5, 7)) === index + 1), 'revenue')}));
  const monthlyMax = Math.max(...monthly.map(item => item.value), 1);
  const pages = Math.max(1, Math.ceil(rows.length / 12));
  const activePage = Math.min(page, pages);
  const pageRows = rows.slice((activePage - 1) * 12, activePage * 12);
  const filtered = [market, discount, channel, category, month].some(value => value !== 'All') || !!search;
  function reset() { setMarket('All'); setDiscount('All'); setChannel('All'); setCategory('All'); setMonth('All'); setSearch(''); setPage(1); }
  const controls = [
    {label: 'Market', value: market, setter: setMarket, options: [...new Set(source.rows.map(row => row.state))].sort()},
    {label: 'Sales channel', value: channel, setter: setChannel, options: [...new Set(source.rows.map(row => row.channel))].sort()},
    {label: 'Category', value: category, setter: setCategory, options: [...new Set(source.rows.map(row => row.category))].sort()},
  ];

  return <div>
    <div className="flex flex-col md:flex-row justify-between md:items-end gap-5 mb-6">
      <div><h3 className="text-2xl sm:text-3xl font-semibold text-ink">Nigerian retail, made clear.</h3><p className="text-sm text-muted mt-2 max-w-xl leading-relaxed">A retail analysis across five Nigerian markets. Explore the cleaned workbook data, sales channels, and product performance.</p></div>
      <a className="btn-ghost-pill inline-flex items-center justify-center gap-2 shrink-0 self-start" href="/assets/dsn-bootcamp-dashboard.xlsx" download="DSN_Bootcamp_Dashboard.xlsx"><Download size={15} /> Download Excel workbook</a>
    </div>
    <div className="analytics-shell">
      <div className="p-5 sm:p-7 border-b border-line bg-inset flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3"><div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-400/10 text-emerald-700 dark:text-emerald-400"><FileSpreadsheet size={23} /></div><div><h3 className="text-lg font-semibold text-ink">Retail performance</h3><p className="text-xs text-muted mt-1">January – August 2026 · NGN</p></div></div>
        <div className="flex flex-wrap gap-1" aria-label="Workbook views">{(['dashboard', 'data', 'process'] as const).map(tab => <button key={tab} className="analytics-tab text-xs font-medium" aria-pressed={view === tab} onClick={() => setView(tab)}>{tab === 'dashboard' ? 'Dashboard' : tab === 'data' ? 'Explore data' : 'Behind the analysis'}</button>)}</div>
      </div>
      <div className="p-4 sm:p-7 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {controls.map(control => <label key={control.label} className="text-xs text-muted space-y-2"><span className="block font-medium">{control.label}</span><select className="analytics-control" value={control.value} onChange={event => {control.setter(event.target.value); setPage(1);}}><option value="All">All {control.label === 'Market' ? 'markets' : control.label === 'Category' ? 'categories' : 'channels'}</option>{control.options.map(option => <option key={option}>{option}</option>)}</select></label>)}
          <label className="text-xs text-muted space-y-2"><span className="block font-medium">Month</span><select className="analytics-control" value={month} onChange={event => {setMonth(event.target.value); setPage(1);}}><option value="All">All months</option>{months.map((name, index) => <option key={name} value={index + 1}>{name} 2026</option>)}</select></label>
          <label className="text-xs text-muted space-y-2"><span className="block font-medium">Discount</span><select className="analytics-control" value={discount} onChange={event => {setDiscount(event.target.value); setPage(1);}}><option value="All">All discounts</option>{DISCOUNTS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        </div>
        <div className="flex flex-wrap justify-between items-center gap-3 text-xs text-muted"><span aria-live="polite">{rows.length.toLocaleString()} of {source.rows.length} cleaned transactions{filtered ? ` match your filters${search.trim() ? ` and “${search.trim()}”` : ''}` : ' · 5 markets · 3 channels'}</span><button className="inline-flex gap-1.5 items-center cursor-pointer hover:text-ink disabled:opacity-40" disabled={!filtered} onClick={reset}><RotateCcw size={13}/> Reset filters</button></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {label:'Calculated sales', value:shortMoney(revenue), detail:money(revenue), icon:ShoppingBag},
            {label:'Gross profit', value:shortMoney(profit), detail:money(profit), icon:TrendingUp},
            {label:'Gross margin', value:revenue ? `${(profit / revenue * 100).toFixed(1)}%` : '—', detail:'Gross profit / calculated sales', icon:BarChart3},
            {label:'Return rate', value:rows.length ? `${(returns / rows.length * 100).toFixed(1)}%` : '—', detail:`${returns} flagged transactions`, icon:ArrowUpRight},
          ].map(card => <div className="analytics-card !p-4 sm:!p-5" key={card.label}><div className="flex justify-between gap-2 text-xs text-muted mb-4"><span>{card.label}</span><card.icon size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0"/></div><div className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink tabular-nums" title={card.detail}>{card.value}</div><p className="text-[11px] text-subtle mt-2 leading-relaxed">{card.detail}</p></div>)}
        </div>
        {view === 'dashboard' && (rows.length ? <>
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="analytics-card lg:col-span-2"><div className="flex justify-between items-start gap-3"><div><h4 className="text-base font-semibold text-ink">Sales over time</h4><p className="text-xs text-muted mt-1">Monthly calculated sales, before returns</p></div><span className="text-[10px] font-mono text-subtle">NGN</span></div><div className="flex gap-2 sm:gap-4 items-end h-52 mt-7 border-b border-line pb-0">{monthly.map(item => <div key={item.name} className="flex flex-1 flex-col items-center justify-end h-full min-w-0"><span className="text-[9px] sm:text-[10px] text-muted tabular-nums mb-2 whitespace-nowrap">{shortMoney(item.value)}</span><div className="w-full max-w-12 rounded-t-md bg-emerald-600 dark:bg-emerald-400 transition-[height] duration-500" style={{height:`${item.value / monthlyMax * 145}px`}} title={`${item.name}: ${money(item.value)}`} /><span className="text-[10px] text-muted py-3">{item.name}</span></div>)}</div></div>
            <RevenueBars title="Product categories" subtitle="Calculated sales by category" rows={group(rows, 'category')} />
          </div>
          <div className="grid md:grid-cols-2 gap-4"><RevenueBars title="Market performance" subtitle="Calculated sales by market" rows={group(rows, 'state')} /><RevenueBars title="Sales channels" subtitle="Calculated sales by channel" rows={group(rows, 'channel')} /></div>
        </> : <div className="analytics-card text-center py-12"><Search size={24} className="mx-auto text-subtle mb-3"/><h4 className="font-semibold">No transactions match these filters</h4><p className="text-sm text-muted mt-2">Try another combination or reset the filters.</p></div>)}
        {view === 'data' && <div className="rounded-2xl border border-line overflow-hidden">
          <label className="flex gap-2 items-center p-4 border-b border-line"><Search size={16} className="text-subtle"/><input className="bg-transparent w-full text-sm text-ink outline-none min-w-0" aria-label="Search bootcamp transactions" placeholder="Search a transaction, product, market, or customer type…" value={search} onChange={event => {setSearch(event.target.value); setPage(1);}} /></label>
          <div className="overflow-x-auto"><table className="w-full text-xs whitespace-nowrap"><caption className="sr-only">Cleaned DSN bootcamp transactions. Sales and profit are before returns.</caption><thead className="bg-inset text-muted"><tr>{['Transaction', 'Date', 'Market', 'Product', 'Channel', 'Discount', 'Sales (NGN)', 'Profit (NGN)', 'Returned'].map(label => <th key={label} className="text-left font-medium px-4 py-3">{label}</th>)}</tr></thead><tbody>{pageRows.map(row => <tr className="analytics-row border-t border-line-subtle" key={row.id}><td className="px-4 py-3 font-mono text-subtle">{row.id}</td><td className="px-4 py-3 text-muted">{row.date}</td><td className="px-4 py-3 text-muted">{row.state}</td><td className="px-4 py-3 text-ink font-medium">{row.product}</td><td className="px-4 py-3 text-muted">{row.channel}</td><td className="px-4 py-3 text-muted tabular-nums">{row.discount ? `${Math.round(row.discount * 100)}%` : 'None'}</td><td className="px-4 py-3 text-ink text-right tabular-nums">{money(row.revenue)}</td><td className="px-4 py-3 text-ink text-right tabular-nums">{money(row.profit)}</td><td className="px-4 py-3 text-muted">{row.returned ? 'Yes' : 'No'}</td></tr>)}{!pageRows.length && <tr><td colSpan={9} className="text-center p-10 text-muted">No transactions match your search and filters.</td></tr>}</tbody></table></div>
          <div className="flex justify-between gap-2 p-4 border-t border-line text-xs text-muted"><span>{rows.length ? `Rows ${(activePage - 1) * 12 + 1}–${Math.min(activePage * 12, rows.length)} of ${rows.length}` : '0 rows'} · Page {activePage} of {pages}</span><div className="flex gap-2"><button aria-label="Previous data page" disabled={activePage <= 1} onClick={() => setPage(activePage - 1)} className="p-1 border border-line rounded-md disabled:opacity-30 cursor-pointer"><ChevronLeft size={16}/></button><button aria-label="Next data page" disabled={activePage >= pages} onClick={() => setPage(activePage + 1)} className="p-1 border border-line rounded-md disabled:opacity-30 cursor-pointer"><ChevronRight size={16}/></button></div></div>
        </div>}
        {view === 'process' && <div className="grid md:grid-cols-3 gap-4">{[
          {step:'01', title:'Prepare the data', text:`The workbook contains ${source.rawCount} raw rows and ${source.rows.length} cleaned transactions. Its cleaned sheet standardizes markets and categories and restores missing product costs.`},
          {step:'02', title:'Reconcile sales', text:'Calculated sales = units × unit price × (1 − discount). Gross profit = calculated sales − total cost. These are the cleaned workbook fields used in this preview.'},
          {step:'03', title:'Explore the results', text:'Compare markets, channels, categories, and months with shared filters. View the individual transactions or download the original workbook to inspect the Excel analysis.'},
        ].map(item => <div className="analytics-card" key={item.step}><span className="text-emerald-700 dark:text-emerald-400 font-mono text-xs">{item.step}</span><h4 className="font-semibold text-base my-3">{item.title}</h4><p className="text-sm text-muted leading-relaxed">{item.text}</p></div>)}</div>}
      </div>
      <div className="px-5 sm:px-7 py-4 border-t border-line bg-inset text-[11px] text-muted leading-relaxed">Bootcamp dataset · Source: Cleaned_Data worksheet. Sales and profit include transactions flagged as returned, before any return adjustment. Return rate = flagged transactions / matching transactions. Filters update this web preview; the Excel download is the original workbook.</div>
    </div>
  </div>;
};
