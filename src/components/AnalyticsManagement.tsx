"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type Tab = "Revenue" | "Orders" | "Customers";
type Period = "7" | "30" | "90" | "year" | "custom";
const chartSeries: Record<Tab, { current: number[]; previous: number[]; suffix: string }> = {
  Revenue: { current: [22, 18, 28, 24, 33, 31, 43, 38, 47, 42, 52, 49, 61, 57, 68], previous: [14, 18, 17, 21, 19, 25, 22, 27, 24, 31, 29, 35, 32, 39, 42], suffix: "K FCFA" },
  Orders: { current: [14, 17, 16, 22, 20, 25, 23, 29, 28, 34, 32, 39, 41, 46, 52], previous: [10, 13, 12, 16, 15, 18, 19, 21, 20, 24, 25, 27, 30, 32, 35], suffix: " orders" },
  Customers: { current: [11, 14, 15, 18, 16, 21, 20, 25, 24, 29, 32, 34, 39, 41, 47], previous: [7, 9, 11, 12, 13, 15, 17, 18, 18, 21, 23, 25, 27, 29, 32], suffix: " customers" },
};
const categories = [{ name: "Suits", value: 32.5, color: "#201f1d" }, { name: "Native Wear", value: 28.1, color: "#e7ab38" }, { name: "Senator Styles", value: 19.4, color: "#f5d48f" }, { name: "English Wear", value: 12.6, color: "#b8b4ac" }, { name: "Others", value: 7.4, color: "#e9e6df" }];
const products = [{ name: "Classic Business Suit", sold: 1240, revenue: "12.5M", image: "/images/image1.jpg" }, { name: "Royal Native Attire", sold: 892, revenue: "8.9M", image: "/images/image4.jpg" }, { name: "Premium Blazer", sold: 721, revenue: "7.3M", image: "/images/image3.jpg" }];
const activity = [{ icon: "▣", text: "New order #ORD-2025-1147", time: "2 min ago", color: "green" }, { icon: "♙", text: "New customer registered", time: "5 min ago", color: "blue" }, { icon: "◆", text: "Promotion ‘Black Friday Sale’ activated", time: "12 min ago", color: "purple" }, { icon: "✂", text: "New tailoring request", time: "18 min ago", color: "gold" }];

function coords(values: number[]) { return values.map((value, index) => `${26 + index * (638 / Math.max(1, values.length - 1))},${168 - value * 1.95}`).join(" "); }
function reportCsv(period: string) {
  const rows = [["Report type", "Demo value", "Period"], ["Total revenue", "12450000 XAF", period], ["Total orders", "248", period], ["Total customers", "1248", period], ["Conversion rate", "3.8%", period], ...categories.map((item) => [`Sales category: ${item.name}`, `${item.value}%`, period]), ...products.map((item) => [`Top product: ${item.name}`, `${item.sold} units · ${item.revenue} FCFA`, period])];
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = "louiso-culture-demo-analytics.csv"; anchor.click(); URL.revokeObjectURL(url);
}

export default function AnalyticsManagement() {
  const [period, setPeriod] = useState<Period>("30");
  const [tab, setTab] = useState<Tab>("Revenue");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const series = chartSeries[tab];
  const rangeLabel = period === "7" ? "Last 7 Days" : period === "90" ? "Last 90 Days" : period === "year" ? "This Year" : period === "custom" ? "Custom Range" : "Last 30 Days";
  const displayed = useMemo(() => {
    if (period === "7") return { current: series.current.slice(-7), previous: series.previous.slice(-7) };
    if (period === "90") return { current: series.current, previous: series.previous };
    if (period === "year") return { current: series.current.filter((_, index) => index % 2 === 0), previous: series.previous.filter((_, index) => index % 2 === 0) };
    return { current: series.current.slice(-10), previous: series.previous.slice(-10) };
  }, [period, series]);
  const lineCurrent = coords(displayed.current);
  const linePrevious = coords(displayed.previous);
  const metrics = [{ title: "Total Revenue", value: "12,450,000", unit: "FCFA", change: "+12.5%", icon: "＄", tone: "dark" }, { title: "Total Orders", value: "248", unit: "", change: "+8.7%", icon: "▣", tone: "gold" }, { title: "Total Customers", value: "1,248", unit: "", change: "+14.2%", icon: "♙", tone: "dark" }, { title: "Conversion Rate", value: "3.8%", unit: "", change: "+0.6%", icon: "↗", tone: "gold" }];
  return <section className="admin-section-page analytics-page">
    <div className="analytics-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · BUSINESS INTELLIGENCE</p><h1>Analytics Management</h1><p>Track performance and get insights into your business.</p></div><span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span></div>
    <div className="analytics-demo-warning"><strong>Demonstration data</strong> · These sample figures and activities are illustrative and are not connected to store records.</div>
    <div className="analytics-range-row"><label><span className="admin-sr-only">Analytics date range</span><select value={period} onChange={(event) => setPeriod(event.target.value as Period)}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="year">This Year</option><option value="custom">Custom Range</option></select></label>{period === "custom" && <div className="analytics-custom-range"><label>From<input type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)}/></label><label>To<input type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)}/></label></div>}<button className="customer-button export" onClick={() => reportCsv(period === "custom" ? `${customStart || "start"} to ${customEnd || "end"}` : rangeLabel)}>↓ Export Report</button></div>
    <div className="analytics-metrics">{metrics.map((metric) => <article key={metric.title} className={`analytics-metric ${metric.tone}`}><span className="analytics-metric-icon">{metric.icon}</span><div><small>{metric.title}</small><strong>{metric.value} <em>{metric.unit}</em></strong><b>↑ {metric.change} <small>demo</small></b></div><svg viewBox="0 0 90 32" aria-hidden="true"><path d="M1 28 12 23 21 25 33 17 42 20 55 11 65 15 77 6 89 3" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg></article>)}</div>
    <div className="analytics-primary-grid"><section className="analytics-card revenue-card"><div className="analytics-card-heading"><div><h2><span>▥</span> Revenue Overview</h2><p>{rangeLabel} · demo comparison</p></div><div className="analytics-tabs" role="tablist" aria-label="Chart metric">{(["Revenue", "Orders", "Customers"] as Tab[]).map((item) => <button key={item} role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div></div><div className="analytics-chart-legend"><span><i className="legend-current"/>This Period</span><span><i className="legend-previous"/>Previous Period</span></div><div className="analytics-line-chart"><svg viewBox="0 0 680 205" role="img" aria-label={`${tab} for ${rangeLabel}, demonstration chart`} preserveAspectRatio="none"><defs><linearGradient id="analyticsFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e8b548" stopOpacity=".27"/><stop offset="1" stopColor="#e8b548" stopOpacity="0"/></linearGradient></defs>{[28,67,106,145,184].map((y) => <g key={y}><line x1="26" y1={y} x2="664" y2={y} stroke="#eeeae3" strokeWidth="1"/><text x="2" y={y + 4} fill="#8d877d" fontSize="10">{Math.round((184 - y) / 39)}{tab === "Revenue" ? "M" : "0"}</text></g>)}<polygon points={`26,184 ${lineCurrent} 664,184`} fill="url(#analyticsFill)"/><polyline points={linePrevious} fill="none" stroke="#c7c5c0" strokeWidth="2" strokeDasharray="5 5"/><polyline points={lineCurrent} fill="none" stroke="#e2a927" strokeWidth="3"/>{displayed.current.map((value, index) => { const [x, y] = lineCurrent.split(" ")[index].split(","); return <g key={`${index}-${value}`}><circle cx={x} cy={y} r="3.2" fill="#e2a927"><title>{value}{series.suffix}</title></circle></g>; })}{["Nov 1", "Nov 7", "Nov 14", "Nov 21", "Nov 30"].map((label, index) => <text key={label} x={26 + index * 159} y="202" fill="#726d65" fontSize="10">{label}</text>)}</svg></div></section>
      <section className="analytics-card category-card"><div className="analytics-card-heading"><div><h2><span>◕</span> Sales by Category</h2><p>Illustrative category mix</p></div></div><div className="analytics-donut-layout"><div className="analytics-donut"><div><strong>42.5M</strong><small>FCFA<br/>Demo Sales</small></div></div><ul>{categories.map((item) => <li key={item.name}><i style={{ background: item.color }}/><span>{item.name}</span><strong>{item.value}%</strong></li>)}</ul></div></section></div>
    <div className="analytics-lower-grid"><section className="analytics-card analytics-products"><div className="analytics-card-heading"><h2><span>🏆</span> Top Selling Products</h2><Link href="/admin/products">View All →</Link></div>{products.map((product, index) => <article key={product.name}><span className="analytics-rank">{index + 1}</span><Image src={product.image} alt="" width={45} height={42} unoptimized/><div className="analytics-product-name"><strong>{product.name}</strong><small>{product.sold.toLocaleString()} sold · demo</small></div><b>{product.revenue} <small>FCFA</small></b></article>)}</section>
      <section className="analytics-card analytics-activity"><div className="analytics-card-heading"><h2><span>ϟ</span> Recent Activity</h2><span className="analytics-demo-label">Demo</span></div>{activity.map((item) => <article key={item.text}><i className={`activity-icon ${item.color}`}>{item.icon}</i><span className="activity-dot"/><div><strong>{item.text}</strong><small>{item.time}</small></div></article>)}</section>
      <section className="analytics-card analytics-insights"><div className="analytics-card-heading"><h2><span>♙</span> Key Insights</h2></div>{[{ icon: "↗", title: "Revenue trend", body: "Illustrative demo trend for the selected period." }, { icon: "♙", title: "Customer activity", body: "Sample customer trend; no live account comparison." }, { icon: "▣", title: "Conversion rate", body: "Demo rate only; store visits are not currently tracked." }].map((item) => <article key={item.title}><i>{item.icon}</i><div><strong>{item.title}</strong><small>{item.body}</small></div><span>↗</span></article>)}</section></div>
  </section>;
}
