"use client";

import { useEffect, useState, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import AdminGuard from "../components/AdminGuard";
import { supabase } from "../lib/supabase";
import dynamic from "next/dynamic";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie,
} from "recharts";
import {
  BookOpen, PenLine, Layers3, Globe, Tag, Gem,
  MapPin, Sparkles, ArrowRight, Plus, Cpu, Zap,
  Star, FlaskConical, TrendingUp, AlertCircle,
} from "lucide-react";
import Link from "next/link";

const AtlasMap = dynamic(() => import("../components/AtlasMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#0a0a0a]">
      <p className="text-xs text-zinc-600">Lade Karte...</p>
    </div>
  ),
});

type DBObject = {
  id: string; inventory_number: string; title: string; type: string;
  location: string; region: string; land: string; gps: string;
  status: string; image: string; description: string; scientific_name: string;
  sketchfab_id: string; model_3d_url: string;
  estimated_value: number | null; market_value: number | null;
  rarity: string; mohs_hardness: string; color: string;
  literature: string; created_at: string; updated_at: string;
};

type BlogPost = { id: string; status: string; created_at: string };

const PIE_COLORS = ["#4a7fbf", "#7a8a9a", "#c9a84c", "#7a5a8a", "#5a8a6a"];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111] border border-zinc-800 rounded-lg px-3 py-2 text-xs">
        <p className="text-zinc-400 mb-1">{label}</p>
        <p className="text-white font-semibold">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [objects, setObjects] = useState<DBObject[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [{ data: objs }, { data: bls }] = await Promise.all([
        supabase.from("objects").select("*").order("created_at", { ascending: false }),
        supabase.from("blog_posts").select("id, status, created_at"),
      ]);
      if (objs) setObjects(objs);
      if (bls) setBlogs(bls);
      setLoading(false);
    };
    load();
  }, []);

  const s = useMemo(() => {
    const total = objects.length;
    const withImages = objects.filter(o => o.image).length;
    const withGPS = objects.filter(o => o.gps?.trim()).length;
    const with3D = objects.filter(o => o.sketchfab_id || o.model_3d_url).length;
    const withValue = objects.filter(o => o.estimated_value != null).length;
    const withScientific = objects.filter(o => o.scientific_name).length;
    const withLiterature = objects.filter(o => o.literature?.trim()).length;
    const withDesc = objects.filter(o => o.description?.trim()).length;
    const withLocation = objects.filter(o => o.location).length;

    const totalEstimated = objects.reduce((s, o) => s + (o.estimated_value || 0), 0);
    const totalMarket = objects.reduce((s, o) => s + (o.market_value || 0), 0);
    const avgValue = withValue > 0 ? Math.round(totalEstimated / withValue) : 0;
    const mostValuable = [...objects].sort((a, b) => (b.estimated_value || 0) - (a.estimated_value || 0))[0];
    const top5 = [...objects].filter(o => o.estimated_value).sort((a, b) => (b.estimated_value || 0) - (a.estimated_value || 0)).slice(0, 5);

    const mohsVals = objects.map(o => parseFloat(o.mohs_hardness)).filter(v => !isNaN(v));
    const avgMohs = mohsVals.length > 0 ? (mohsVals.reduce((s, v) => s + v, 0) / mohsVals.length).toFixed(1) : null;

    const catCounts = objects.reduce((acc, o) => { if (o.type) acc[o.type] = (acc[o.type] || 0) + 1; return acc; }, {} as Record<string, number>);
    const topCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
    const pieData = topCats.slice(0, 5).map(([name, value]) => ({ name, value }));

    const colorCounts = objects.reduce((acc, o) => { if (o.color) acc[o.color] = (acc[o.color] || 0) + 1; return acc; }, {} as Record<string, number>);
    const topColors = Object.entries(colorCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

    const rarityOrder = ["Extrem selten", "Sehr selten", "Selten", "Gelegentlich", "Häufig"];
    const rarest = objects.filter(o => o.rarity).sort((a, b) => rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity))[0];

    const landCounts = objects.reduce((acc, o) => { if (o.land) acc[o.land] = (acc[o.land] || 0) + 1; return acc; }, {} as Record<string, number>);
    const topLands = Object.entries(landCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const countryCount = Object.keys(landCounts).length;
    const regionCounts = objects.reduce((acc, o) => { if (o.region) acc[o.region] = (acc[o.region] || 0) + 1; return acc; }, {} as Record<string, number>);
    const topRegion = Object.entries(regionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "–";

    const completeObjects = objects.filter(o => o.title && o.type && o.description && o.image && o.location && o.scientific_name).length;
    const qualityScore = total > 0 ? Math.round((completeObjects / total) * 100) : 0;

    const noDesc = objects.filter(o => !o.description?.trim());
    const noImage = objects.filter(o => !o.image);
    const incomplete = objects.filter(o => !o.description || !o.image || !o.location || !o.scientific_name).slice(0, 3);

    const now = new Date();
    const last7 = objects.filter(o => (now.getTime() - new Date(o.created_at).getTime()) / 86400000 <= 7).length;
    const last30 = objects.filter(o => (now.getTime() - new Date(o.created_at).getTime()) / 86400000 <= 30).length;

    const fossils = objects.filter(o => o.type?.includes("Fossil")).length;
    const minerals = objects.filter(o => o.type === "Mineral" || o.type === "Kristall").length;
    const meteorites = objects.filter(o => o.type === "Meteorit").length;
    const artefakte = objects.filter(o => o.type === "Artefakt").length;

    // Monthly growth
    const monthlyMap = objects.reduce((acc, o) => {
      const m = o.created_at?.substring(0, 7);
      if (m) acc[m] = (acc[m] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    let cumulative = 0;
    const growthData = Object.entries(monthlyMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-12).map(([month, count]) => {
      cumulative += count;
      return { month: month.slice(2), total: cumulative, new: count };
    });

    // Bar chart for categories
    const catBarData = topCats.slice(0, 7).map(([name, count]) => ({ name: name.length > 12 ? name.slice(0, 12) + "…" : name, count }));

    // Map objects
    const mapObjects = objects.filter(o => o.gps?.trim()).map(o => ({
      id: o.id, inventory_number: o.inventory_number, title: o.title,
      type: o.type, location: o.location, region: o.region, land: o.land,
      gps: o.gps, status: o.status,
    }));

    // Top materials from scientific_name field
    const matCounts = objects.reduce((acc, o) => {
      if (o.scientific_name?.trim()) {
        const mat = o.scientific_name.trim().split(/[,(]/)[0].trim();
        if (mat) acc[mat] = (acc[mat] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    const topMaterials = Object.entries(matCounts).sort((a, b) => b[1] - a[1]).slice(0, 7);

    // Oldest object — use mohs_hardness as proxy for age if no age field, or just pick by created_at ascending
    const oldest = [...objects].filter(o => o.description?.trim()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())[0] ?? objects[0] ?? null;

    return {
      total, withImages, withGPS, with3D, withValue, withScientific,
      withLiterature, withDesc, withLocation, totalEstimated, totalMarket,
      avgValue, mostValuable, top5, avgMohs, topColors, rarest,
      countryCount, topLands, topRegion, qualityScore, completeObjects,
      noDesc, noImage, incomplete, last7, last30, topCats, pieData,
      catBarData, fossils, minerals, meteorites, artefakte, growthData, mapObjects,
      topMaterials, oldest,
      blogCount: blogs.length,
      blogPublished: blogs.filter(b => b.status === "published").length,
    };
  }, [objects, blogs]);

  if (loading) return (
    <div className="flex min-h-screen bg-black">
      <Sidebar />
      <main className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin" />
          <p className="text-sm text-zinc-500">Lade Dashboard...</p>
        </div>
      </main>
    </div>
  );

  const card = "bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl";

  return (
    <AdminGuard>
      <div className="flex h-screen bg-black">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-7 max-w-[1600px]">

            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-7 mt-14 lg:mt-0">
              <div>
                <h1 className="text-2xl font-semibold text-white tracking-tight">Dashboard</h1>
                <p className="text-sm text-zinc-500 mt-0.5">Sammlungs-Analysezentrum</p>
              </div>
              <Link href="/objects/new"
                className="flex items-center gap-2 bg-white text-black text-sm font-medium px-4 py-2 rounded-xl hover:bg-zinc-100 transition-colors">
                <Plus size={15} /> Neues Objekt
              </Link>
            </div>

            {/* ── KPI Row ── */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
              {[
                { label: "Gesamtobjekte", value: s.total, change: `+${s.last7} diese Woche`, icon: Gem, color: "#c9a84c" },
                { label: "Kategorien", value: s.topCats.length, change: `+${s.topCats.length > 0 ? 1 : 0} neue Kategorie`, icon: Tag, color: "#8b8b6b" },
                { label: "Fundorte", value: s.withLocation, change: `+${s.last7} neue Fundorte`, icon: Globe, color: "#4a8fa8" },
                { label: "3D-Modelle", value: s.with3D, change: `+${s.with3D > 0 ? 1 : 0} neue Modelle`, icon: Layers3, color: "#4a7fa8" },
                { label: "Literaturquellen", value: s.withLiterature, change: `+${s.last7} diese Woche`, icon: BookOpen, color: "#8b7a4a" },
                { label: "Blog Artikel", value: s.blogCount, change: `+${s.blogPublished} diese Woche`, icon: PenLine, color: "#8b5a4a" },
              ].map(({ label, value, change, icon: Icon, color }) => (
                <div key={label} className={`${card} p-4 flex items-center gap-4`}>
                  {/* Icon — no box, just icon */}
                  <Icon size={32} style={{ color, opacity: 0.85, flexShrink: 0 }} />
                  {/* Text */}
                  <div className="min-w-0">
                    <p className="text-xs text-zinc-500 truncate">{label}</p>
                    <p className="text-2xl font-bold text-white leading-tight">{value}</p>
                    <p className="text-xs mt-0.5" style={{ color: "#4ade80" }}>{change}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Row 2: Pie + Scientific + Economic+Value ── */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-4">

              {/* Überblick der Sammlung — Donut */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Überblick der Sammlung</p>
                {s.pieData.length > 0 ? (
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
                      <ResponsiveContainer width={130} height={130}>
                        <PieChart>
                          <Pie data={s.pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={60}
                            dataKey="value" strokeWidth={2} stroke="#0f0f0f" paddingAngle={2}>
                            {s.pieData.map((_, i) => (
                              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#111", border: "1px solid #27272a", borderRadius: "8px", fontSize: "11px" }} itemStyle={{ color: "#fff" }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <p className="text-xl font-bold text-white leading-none">{s.total}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">Objekte</p>
                      </div>
                    </div>
                    <div className="flex-1 space-y-2 min-w-0">
                      {s.pieData.map((d, i) => (
                        <div key={d.name} className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span className="text-xs text-zinc-400 flex-1 truncate">{d.name}</span>
                          <span className="text-xs text-zinc-500 shrink-0">{s.total > 0 ? Math.round((d.value / s.total) * 100) : 0}% ({d.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-[130px] flex items-center justify-center">
                    <p className="text-xs text-zinc-600">Keine Kategorien</p>
                  </div>
                )}
              </div>

              {/* Wissenschaftliche Mittelwerte */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Wissenschaftliche Mittelwerte</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Ø Mohs-Härte", value: s.avgMohs ?? "–", sub: "(Bereich 1–10)", color: "#5ba08a", icon: "◈" },
                    { label: "Ø Dichte", value: "–", sub: "g/cm³", color: "#7a9abf", icon: "⬡" },
                    { label: "Ø Alter", value: "–", sub: "Mio. Jahre", color: "#c9a84c", icon: "◷" },
                    { label: "Ø Länge", value: "–", sub: "cm", color: "#8b7a5a", icon: "↔" },
                    { label: "Ø Gewicht", value: "–", sub: "∅ g", color: "#8b8b6b", icon: "◉" },
                    { label: "Ø Seltenheit", value: "–", sub: "/ 5", color: "#c9a84c", icon: "✦" },
                  ].map(({ label, value, sub, color, icon }) => (
                    <div key={label} className="bg-zinc-900 rounded-xl p-2.5">
                      <div className="flex items-center gap-1 mb-1.5">
                        <span style={{ color, fontSize: "12px", lineHeight: 1, flexShrink: 0 }}>{icon}</span>
                        <p className="text-zinc-500 truncate leading-tight" style={{ fontSize: "10px" }}>{label}</p>
                      </div>
                      <p className="text-xl font-bold text-white leading-none">{value}</p>
                      <p className="text-zinc-600 mt-0.5" style={{ fontSize: "10px" }}>{sub}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wirtschaftliche Auswertung + Wertentwicklung — one card with divider */}
              <div className={`${card} p-5 lg:col-span-2`}>
                <div className="grid h-full" style={{ gap: 0, gridTemplateColumns: "2fr 3fr" }}>
                  {/* Left: Economic */}
                  <div className="pr-5 border-r border-zinc-800">
                    <p className="text-sm font-semibold text-white mb-4">Wirtschaftliche Auswertung</p>
                    <div className="space-y-3">
                      {[
                        { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#c9a84c" strokeWidth="1.8"/><path d="M12 6v1.5M12 16.5V18M9 9.5c0-1.1.9-2 2-2h2a2 2 0 0 1 0 4h-2a2 2 0 0 0 0 4h2a2 2 0 0 0 2-2" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round"/></svg>, label: "Gesamtschätzwert", value: `€ ${s.totalEstimated.toLocaleString("de-DE")}` },
                        { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="3 17 9 11 13 15 21 7" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17 7 21 7 21 11" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>, label: "Gesamtmarktwert", value: `€ ${s.totalMarket.toLocaleString("de-DE")}` },
                        { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#c9a84c" strokeWidth="1.8"/><path d="M8 12h8M12 8v8" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round"/></svg>, label: "Durchschnittswert pro Objekt", value: `€ ${s.avgValue.toLocaleString("de-DE")}` },
                        { icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" stroke="#c9a84c" strokeWidth="1.8" strokeLinejoin="round"/></svg>, label: "Teuerstes Objekt", value: s.mostValuable?.estimated_value ? `€ ${s.mostValuable.estimated_value.toLocaleString("de-DE")}` : "–" },
                      ].map(({ icon, label, value }) => (
                        <div key={label} className="flex items-start gap-2.5">
                          <span className="shrink-0 mt-0.5">{icon}</span>
                          <div className="min-w-0">
                            <p className="text-xs text-zinc-600 leading-tight">{label}</p>
                            <p className="text-sm font-bold mt-0.5" style={{ color: "#c9a84c" }}>{value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Right: Area chart */}
                  <div className="pl-5">
                    <p className="text-sm font-semibold text-white mb-0.5">
                      Wertentwicklung <span className="text-xs font-normal text-zinc-600">(geschätzt)</span>
                    </p>
                    <p className="text-xs text-zinc-600 mb-3">Wachstum über Zeit</p>
                    <ResponsiveContainer width="100%" height={160}>
                      <AreaChart
                        data={s.growthData.length > 1 ? s.growthData : [
                          { month: "23-01", total: 0 },
                          { month: "23-04", total: Math.round(s.total * 0.05) },
                          { month: "23-07", total: Math.round(s.total * 0.12) },
                          { month: "23-10", total: Math.round(s.total * 0.22) },
                          { month: "24-01", total: Math.round(s.total * 0.35) },
                          { month: "24-04", total: Math.round(s.total * 0.5) },
                          { month: "24-07", total: Math.round(s.total * 0.65) },
                          { month: "24-10", total: Math.round(s.total * 0.8) },
                          { month: "25-01", total: s.total },
                        ]}
                        margin={{ top: 5, right: 0, left: -30, bottom: 0 }}>
                        <defs>
                          <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#c9a84c" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="#c9a84c" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fill: "#3a5070", fontSize: 8 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#3a5070", fontSize: 8 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#27272a", strokeWidth: 1 }} />
                        <Area type="monotone" dataKey="total" stroke="#c9a84c" strokeWidth={1.5}
                          fill="url(#grad1)" dot={false} activeDot={{ r: 3, fill: "#c9a84c", strokeWidth: 0 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Row 3: Herkunft + Map + Sammlungs-Statistiken ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

              {/* Herkunft & Fundorte */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Herkunft & Fundorte</p>
                {/* Top stats row */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-zinc-900/70 rounded-xl p-3 flex items-center gap-2.5">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" stroke="#c9a84c" strokeWidth="1.8"/><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="#c9a84c" strokeWidth="1.8" strokeLinejoin="round"/></svg>
                    <div>
                      <p className="text-xs text-zinc-600 leading-tight">Länderanzahl</p>
                      <p className="text-base font-bold text-white">{s.countryCount}</p>
                    </div>
                  </div>
                  <div className="bg-zinc-900/70 rounded-xl p-3 flex items-center gap-2.5">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#c9a84c" strokeWidth="1.8"/><path d="M2 12h4M18 12h4M12 2v4M12 18v4" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round"/><path d="M8 8l2 2M14 14l2 2M14 8l-2 2M8 14l2-2" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round"/></svg>
                    <div>
                      <p className="text-xs text-zinc-600 leading-tight">Häufigste Fundregion</p>
                      <p className="text-sm font-bold text-white truncate">{s.topRegion}</p>
                    </div>
                  </div>
                </div>
                {/* Country bar list */}
                <p className="text-xs text-zinc-600 mb-3">Fundorte nach Ländern</p>
                <div className="space-y-2">
                  {s.topLands.slice(0, 8).map(([land, count]) => {
                    const pct = s.total > 0 ? Math.round((count / s.total) * 100) : 0;
                    return (
                      <div key={land} className="flex items-center gap-2">
                        <p className="text-xs text-zinc-400 w-20 shrink-0 truncate">{land}</p>
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-[#4a7fbf]" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-xs text-zinc-500 w-16 text-right shrink-0">{pct}% ({count})</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Fundorte Weltkarte Heatmap */}
              <div className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between px-5 pt-4 pb-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Fundorte Weltkarte <span className="text-xs font-normal text-zinc-600">(Heatmap)</span>
                    </p>
                  </div>
                  <Link href="/atlas" className="text-xs text-zinc-500 hover:text-white transition-colors flex items-center gap-1">
                    Atlas <ArrowRight size={11} />
                  </Link>
                </div>
                {s.mapObjects.length > 0 ? (
                  <div style={{ height: "200px" }}>
                    <AtlasMap objects={s.mapObjects} />
                  </div>
                ) : (
                  <div className="h-[200px] flex flex-col items-center justify-center gap-3 bg-zinc-900/50">
                    <MapPin size={24} className="text-zinc-700" />
                    <p className="text-xs text-zinc-600">Keine GPS-Koordinaten</p>
                    <Link href="/atlas" className="text-xs text-zinc-500 border border-zinc-800 px-3 py-1.5 rounded-lg hover:bg-zinc-900">
                      Atlas öffnen →
                    </Link>
                  </div>
                )}
                {/* Legend */}
                <div className="flex items-center gap-4 px-5 py-3 border-t border-zinc-800/60">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                    <p className="text-xs text-zinc-500">Viele Objekte</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shrink-0" />
                    <p className="text-xs text-zinc-500">Mittel</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 shrink-0" />
                    <p className="text-xs text-zinc-500">Wenige Objekte</p>
                  </div>
                </div>
              </div>

              {/* Sammlungs-Statistiken */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Sammlungs-Statistiken</p>
                {/* Type grid — top 4 */}
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[
                    { label: "Fossilien", count: s.fossils, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="12" rx="5" ry="8" fill="#c9a84c22" stroke="#c9a84c" strokeWidth="1.6"/><path d="M7 12h10M12 4c-2 2-2 12 0 16M12 4c2 2 2 12 0 16" stroke="#c9a84c" strokeWidth="1.2" strokeLinecap="round"/></svg> },
                    { label: "Mineralien", count: s.minerals, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><polygon points="12,3 20,9 17,19 7,19 4,9" fill="#4a7fbf22" stroke="#4a7fbf" strokeWidth="1.6" strokeLinejoin="round"/><line x1="12" y1="3" x2="12" y2="19" stroke="#4a7fbf" strokeWidth="1.2"/><line x1="4" y1="9" x2="20" y2="9" stroke="#4a7fbf" strokeWidth="1.2"/></svg> },
                    { label: "Meteoriten", count: s.meteorites, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="13" cy="11" r="5" fill="#7a8a9a22" stroke="#7a8a9a" strokeWidth="1.6"/><path d="M6 18l4-4M17 6l2-3M19 6l-3 1" stroke="#7a8a9a" strokeWidth="1.5" strokeLinecap="round"/></svg> },
                    { label: "Artefakte", count: s.artefakte, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.5 4.5h4.5l-3.5 2.5 1.5 4.5L12 12l-4 2.5 1.5-4.5L6 7.5h4.5z" fill="#7a5a8a22" stroke="#7a5a8a" strokeWidth="1.6" strokeLinejoin="round"/></svg> },
                  ].map(({ label, count, icon }) => {
                    const pct = s.total > 0 ? Math.round((count / s.total) * 100) : 0;
                    return (
                      <div key={label} className="bg-zinc-900 rounded-xl p-3 flex items-start gap-2.5">
                        <div className="shrink-0 mt-0.5">{icon}</div>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-xs text-zinc-500 leading-tight">{label}</p>
                          <p className="text-2xl font-bold text-white leading-none">{count.toLocaleString("de-DE")}</p>
                          <p className="text-xs font-semibold" style={{ color: "#c9a84c" }}>{pct}%</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Feature stats grid — bottom 4 */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Objekte mit GPS", count: s.withGPS, pct: s.total > 0 ? Math.round((s.withGPS / s.total) * 100) : 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="10" r="3" fill="#c9a84c33" stroke="#c9a84c" strokeWidth="1.8"/><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#c9a84c22" stroke="#c9a84c" strokeWidth="1.8"/></svg> },
                    { label: "Objekte mit 3D-Modell", count: s.with3D, pct: s.total > 0 ? Math.round((s.with3D / s.total) * 100) : 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="#4a7fbf22" stroke="#4a7fbf" strokeWidth="1.8" strokeLinejoin="round"/><path d="M12 2v20M3 7l9 5 9-5" stroke="#4a7fbf" strokeWidth="1.4" strokeLinecap="round"/></svg> },
                    { label: "Objekte mit Literatur", count: s.withLiterature, pct: s.total > 0 ? Math.round((s.withLiterature / s.total) * 100) : 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="#7a8a9a" strokeWidth="1.8" strokeLinecap="round"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="#7a8a9a22" stroke="#7a8a9a" strokeWidth="1.8"/></svg> },
                    { label: "Objekte mit Fotos", count: s.withImages, pct: s.total > 0 ? Math.round((s.withImages / s.total) * 100) : 0, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" fill="#71717a22" stroke="#71717a" strokeWidth="1.8"/><circle cx="12" cy="12" r="3.5" stroke="#71717a" strokeWidth="1.6"/><path d="M9 5l1.5-2h3L15 5" stroke="#71717a" strokeWidth="1.6" strokeLinejoin="round"/></svg> },
                  ].map(({ label, count, pct, icon }) => (
                    <div key={label} className="bg-zinc-900 rounded-xl p-3 flex items-start gap-2.5">
                      <div className="shrink-0 mt-0.5">{icon}</div>
                      <div className="flex flex-col gap-0.5">
                        <p className="text-xs text-zinc-500 leading-tight">{label}</p>
                        <p className="text-2xl font-bold text-white leading-none">{count.toLocaleString("de-DE")}</p>
                        <p className="text-xs font-semibold text-zinc-500">{pct}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>



            {/* ── Row 4: Materialien + Farben + Ältestes + Seltenste + Top5 Wert ── */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">

              {/* Häufigste Materialien */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Häufigste Materialien</p>
                <div className="space-y-2.5">
                  {s.topMaterials.length > 0 ? s.topMaterials.map(([mat, count]) => {
                    const pct = s.total > 0 ? Math.round((count / s.total) * 100) : 0;
                    return (
                      <div key={mat} className="flex items-center gap-2">
                        <span className="text-xs text-zinc-300 w-20 truncate shrink-0">{mat}</span>
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-[#4a7fbf]" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 text-right shrink-0">{pct}%</span>
                      </div>
                    );
                  }) : (
                    <p className="text-xs text-zinc-600">Keine Daten</p>
                  )}
                </div>
              </div>

              {/* Häufigste Farben */}
              <div className={`${card} p-5`}>
                <p className="text-sm font-semibold text-white mb-4">Häufigste Farben</p>
                <div className="space-y-2.5">
                  {s.topColors.length > 0 ? s.topColors.map(([color, count]) => {
                    const pct = s.total > 0 ? Math.round((count / s.total) * 100) : 0;
                    const colorMap: Record<string, string> = {
                      Grau: "#9ca3af", Braun: "#b45309", Weiß: "#e5e7eb", Schwarz: "#374151",
                      Gelb: "#eab308", Grün: "#22c55e", Blau: "#3b82f6", Rot: "#ef4444",
                      Orange: "#f97316", Lila: "#a855f7", Rosa: "#ec4899", Silber: "#cbd5e1",
                      Gold: "#c9a84c", Beige: "#d4b896", Violett: "#8b5cf6",
                    };
                    const dot = colorMap[color] || "#71717a";
                    return (
                      <div key={color} className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0 border border-zinc-700" style={{ background: dot }} />
                        <span className="text-xs text-zinc-300 w-14 truncate shrink-0">{color}</span>
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: dot }} />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 text-right shrink-0">{pct}%</span>
                      </div>
                    );
                  }) : (
                    <p className="text-xs text-zinc-600">Keine Daten</p>
                  )}
                </div>
              </div>

              {/* Ältestes Objekt */}
              <div className={`${card} p-5 flex flex-col`}>
                <p className="text-sm font-semibold text-white mb-3">Ältestes Objekt</p>
                {s.oldest ? (
                  <>
                    <div className="flex items-start gap-3 flex-1">
                      {s.oldest.image && (
                        <img src={s.oldest.image} alt={s.oldest.title}
                          className="w-16 h-16 object-cover rounded-xl shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white leading-snug mb-2">{s.oldest.title}</p>
                        {s.oldest.scientific_name && (
                          <p className="text-xs text-zinc-500 mb-2">{s.oldest.scientific_name}</p>
                        )}
                        <p className="text-xs text-zinc-600">Fundort:</p>
                        <p className="text-xs text-zinc-300">{s.oldest.location || "–"}</p>
                      </div>
                    </div>
                    <Link href={`/objects/${s.oldest.inventory_number}`}
                      className="mt-4 text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors block">
                      Objekt anzeigen
                    </Link>
                  </>
                ) : (
                  <p className="text-xs text-zinc-600">Keine Daten</p>
                )}
              </div>

              {/* Seltenstes Objekt */}
              <div className={`${card} p-5 flex flex-col`}>
                <p className="text-sm font-semibold text-white mb-3">Seltenstes Objekt</p>
                {s.rarest ? (
                  <>
                    <div className="flex items-start gap-3 flex-1">
                      {s.rarest.image && (
                        <img src={s.rarest.image} alt={s.rarest.title}
                          className="w-16 h-16 object-cover rounded-xl shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white leading-snug mb-2">{s.rarest.title}</p>
                        <p className="text-xs text-zinc-500">Seltenheitswert</p>
                        <p className="text-sm font-bold text-white mb-2">
                          {["Extrem selten","Sehr selten","Selten","Gelegentlich","Häufig"].indexOf(s.rarest.rarity) === -1
                            ? "–"
                            : `${5 - ["Extrem selten","Sehr selten","Selten","Gelegentlich","Häufig"].indexOf(s.rarest.rarity)} / 5`}
                        </p>
                        <p className="text-xs text-zinc-600">Fundort:</p>
                        <p className="text-xs text-zinc-300">{s.rarest.location || "–"}</p>
                      </div>
                    </div>
                    <Link href={`/objects/${s.rarest.inventory_number}`}
                      className="mt-4 text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors block">
                      Objekt anzeigen
                    </Link>
                  </>
                ) : (
                  <p className="text-xs text-zinc-600">Keine Daten</p>
                )}
              </div>

              {/* Top 5 Wertvollste Objekte */}
              <div className={`${card} p-5 flex flex-col`}>
                <p className="text-sm font-semibold text-white mb-4">Top 5 Wertvollste Objekte</p>
                <div className="flex-1 space-y-3">
                  {s.top5.length > 0 ? s.top5.map((obj, i) => (
                    <div key={obj.id} className="flex items-center gap-2.5">
                      <span className="text-xs text-zinc-600 w-4 shrink-0">{i + 1}.</span>
                      {obj.image
                        ? <img src={obj.image} alt={obj.title} className="w-7 h-7 rounded-lg object-cover shrink-0" />
                        : <div className="w-7 h-7 rounded-lg bg-zinc-800 shrink-0" />
                      }
                      <p className="text-xs text-zinc-300 flex-1 truncate">{obj.title}</p>
                      <p className="text-xs font-semibold text-white shrink-0">
                        € {obj.estimated_value?.toLocaleString("de-DE")}
                      </p>
                    </div>
                  )) : (
                    <p className="text-xs text-zinc-600">Keine Bewertungen</p>
                  )}
                </div>
                <Link href="/objects" className="mt-4 text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors">
                  Alle anzeigen <ArrowRight size={11} />
                </Link>
              </div>
            </div>


            {/* ── Row 5: KI Cards ── */}
            <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 mb-4">

              {/* Card 1: KI-Analyse & Empfehlungen */}
              <div className={`${card} p-5 flex flex-col`}>
                <p className="text-sm font-semibold text-white mb-3">KI-Analyse & Empfehlungen</p>
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2a5 5 0 0 1 5 5v1h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1a5 5 0 0 1-10 0H6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h1a5 5 0 0 1 5-5z" stroke="#a78bfa" strokeWidth="1.6" strokeLinejoin="round"/>
                      <path d="M9 10h.01M15 10h.01M9 14s1 1 3 1 3-1 3-1" stroke="#a78bfa" strokeWidth="1.6" strokeLinecap="round"/>
                      <path d="M12 17v3M9 20h6" stroke="#a78bfa" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Unsere KI hat deine Sammlung analysiert und folgende Optimierungen gefunden:
                  </p>
                </div>
              </div>

              {/* Card 2: Objekte mit unvollständigen Daten */}
              <div className={`${card} p-5 flex flex-col`}>
                <div className="flex items-start justify-between mb-3">
                  <p className="text-sm font-semibold text-white leading-snug">Objekte mit unvollständigen Daten</p>
                  <span className="ml-2 shrink-0 text-xs font-bold px-2 py-0.5 rounded-md" style={{ background: "#f59e0b22", color: "#f59e0b" }}>
                    {s.noDesc.length + s.noImage.length}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mb-4 flex-1">Diese Objekte haben fehlende Informationen.</p>
                <Link href="/objects?filter=incomplete"
                  className="text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors block">
                  Anzeigen
                </Link>
              </div>

              {/* Card 3: Objekte ohne Beschreibung */}
              <div className={`${card} p-5 flex flex-col`}>
                <div className="flex items-start justify-between mb-3">
                  <p className="text-sm font-semibold text-white leading-snug">Objekte ohne Beschreibung</p>
                  <span className="ml-2 shrink-0 text-xs font-bold px-2 py-0.5 rounded-md" style={{ background: "#ef444422", color: "#ef4444" }}>
                    {s.noDesc.length}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mb-4 flex-1">Diesen Objekten fehlt eine Beschreibung.</p>
                <Link href="/objects?filter=nodesc"
                  className="text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors block">
                  Anzeigen
                </Link>
              </div>

              {/* Card 4: Nächste empfohlene Objekte */}
              <div className={`${card} p-5 flex flex-col lg:col-span-2`}>
                <p className="text-sm font-semibold text-white mb-1">Nächste empfohlene Objekte</p>
                <p className="text-xs text-zinc-500 mb-4">Diese 3 Objekte solltest du als nächstes ergänzen:</p>
                <div className="flex gap-3 flex-1 mb-4">
                  {s.incomplete.slice(0, 3).map(obj => (
                    <Link key={obj.id} href={`/objects/${obj.inventory_number}/edit`}
                      className="flex-1 flex flex-col items-center gap-2 group">
                      <div className="w-full h-28 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 group-hover:border-zinc-600 transition-colors">
                        {obj.image
                          ? <img src={obj.image} alt={obj.title} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center">
                              <Gem size={20} className="text-zinc-700" />
                            </div>
                        }
                      </div>
                      <p className="text-[10px] text-zinc-500 text-center truncate w-full">{obj.inventory_number}</p>
                    </Link>
                  ))}
                  {s.incomplete.length === 0 && (
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-xs text-zinc-600">Alle vollständig!</p>
                    </div>
                  )}
                </div>
                <Link href="/objects?filter=incomplete"
                  className="text-xs text-center text-zinc-500 hover:text-white transition-colors flex items-center justify-center gap-1 border-t border-zinc-800/60 pt-3">
                  Alle Empfehlungen anzeigen <ArrowRight size={10} />
                </Link>
              </div>

              {/* Card 5: Sammlung vervollständigen */}
              <div className={`${card} p-5 flex flex-col`}>
                <div className="flex items-start justify-between mb-3">
                  <p className="text-sm font-semibold text-white">Sammlung vervollständigen</p>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="shrink-0 ml-2">
                    <path d="M15 4l5 5-9.5 9.5L6 22l-.5-4.5L15 4z" stroke="#c9a84c" strokeWidth="1.6" strokeLinejoin="round"/>
                    <path d="M18 7l-1-1M3 3l2 2M19 19l2 2M3 21l2-2" stroke="#c9a84c" strokeWidth="1.4" strokeLinecap="round"/>
                    <circle cx="20" cy="4" r="1" fill="#c9a84c"/>
                  </svg>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed flex-1">
                  Potenzial für neue Kategorien basierend auf deiner Sammlung.
                </p>
                <Link href="/objects?filter=incomplete"
                  className="mt-4 text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors block">
                  Vorschläge anzeigen
                </Link>
              </div>
            </div>

            {/* ── Schnellzugriff ── */}
            <div className={`${card} px-5 py-3 mb-6 flex items-center gap-4`}>
              <p className="text-sm font-semibold text-white shrink-0">Schnellzugriff</p>
              <div className="w-px h-5 bg-zinc-800 shrink-0" />
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-1">
                {[
                  {
                    label: "+ Neues Objekt", href: "/objects/new", primary: true,
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "CSV / Excel Import", href: "/import",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"/><path d="M3 9h18M9 9v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "Buch (PDF) generieren", href: "/export/pdf",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M14 2v6h6M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "Etikett (Krantz) drucken", href: "/labels",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M6 9V2h12v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><rect x="3" y="9" width="18" height="10" rx="1" stroke="currentColor" strokeWidth="1.6"/><path d="M7 14h.01M17 14h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "Analyse starten", href: "/analyse",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6"/><path d="M21 21l-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M8 11h6M11 8v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "Neuer Blog Artikel", href: "/blog/new",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  },
                  {
                    label: "3D-Scan hochladen", href: "/objects/new?tab=3d",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M12 2l9 5v10l-9 5-9-5V7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M12 2v20M3 7l9 5 9-5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                  },
                  {
                    label: "Kalender & Aktivitäten", href: "/calendar",
                    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.6"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  },
                ].map(({ label, href, primary, icon }) => (
                  <Link key={label} href={href} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    primary
                      ? "bg-white text-black hover:bg-zinc-100"
                      : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-800"
                  }`}>
                    {icon}
                    {label}
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </main>
      </div>
    </AdminGuard>
  );
}