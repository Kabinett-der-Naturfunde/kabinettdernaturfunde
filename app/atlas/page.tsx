"use client";
import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { supabase } from "../lib/supabase";
import { Map, Download, MapPin, AlertTriangle, Menu, X, Filter } from "lucide-react";
import Lenis from "lenis";

const AtlasMap = dynamic(() => import("../components/AtlasMap"), { ssr: false, loading: () => <div style={{ height: "420px" }} className="bg-[#080808] animate-pulse" /> });

type DBObject = {
  id: string;
  inventory_number: string;
  title: string;
  type: string;
  location: string;
  region: string;
  land: string;
  gps: string;
  status: string;
};

export default function AtlasPage() {
  const [objects, setObjects] = useState<DBObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filters
  const [filterLand, setFilterLand] = useState("");
  const [filterRegion, setFilterRegion] = useState("");
  const [filterFundort, setFilterFundort] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("objects")
        .select("id, inventory_number, title, type, location, region, land, gps, status");
      if (data) setObjects(data);
      setLoading(false);
    };
    load();
  }, []);

  // Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    const raf = (time: number) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  // Scroll reveal
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.opacity = "1";
          (entry.target as HTMLElement).style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      (el as HTMLElement).style.transform = "translateY(28px)";
      (el as HTMLElement).style.transition = "opacity 0.7s ease, transform 0.7s ease";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [loading]);

  // Unique filter options
  const landOptions = useMemo(() => [...new Set(objects.map(o => o.land).filter(Boolean))].sort(), [objects]);
  const regionOptions = useMemo(() => [...new Set(objects.map(o => o.region).filter(Boolean))].sort(), [objects]);
  const fundortOptions = useMemo(() => [...new Set(objects.map(o => o.location).filter(Boolean))].sort(), [objects]);

  // Filtered objects
  const filteredObjects = useMemo(() => objects.filter(o => {
    if (filterLand && o.land !== filterLand) return false;
    if (filterRegion && o.region !== filterRegion) return false;
    if (filterFundort && o.location !== filterFundort) return false;
    return true;
  }), [objects, filterLand, filterRegion, filterFundort]);

  const hasFilter = filterLand || filterRegion || filterFundort;

  const total = filteredObjects.length;

  const withGPS = filteredObjects.filter(o => {
    if (!o.gps || o.gps.trim() === "") return false;
    const parts = o.gps.split(",");
    return parts.length === 2 && !isNaN(parseFloat(parts[0])) && !isNaN(parseFloat(parts[1]));
  });
  const withLocation = filteredObjects.filter(o => o.location && o.location.trim() !== "");
  const withRegion = filteredObjects.filter(o => o.region && o.region.trim() !== "");
  const withLand = filteredObjects.filter(o => o.land && o.land.trim() !== "");
  const withAnyGeo = filteredObjects.filter(o => o.location || o.region || o.land || o.gps);
  const withoutGeo = filteredObjects.filter(o => !o.location && !o.region && !o.land && !o.gps);

  const landCounts = filteredObjects.reduce((acc, o) => {
    if (o.land) acc[o.land] = (acc[o.land] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const regionCounts = filteredObjects.reduce((acc, o) => {
    if (o.region) acc[o.region] = (acc[o.region] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const locationCounts = filteredObjects.reduce((acc, o) => {
    if (o.location) acc[o.location] = (acc[o.location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topLands = Object.entries(landCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topRegions = Object.entries(regionCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topLocations = Object.entries(locationCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const recentGeo = [...withAnyGeo]
    .sort((a, b) => a.inventory_number > b.inventory_number ? -1 : 1)
    .slice(0, 5);

  const exportCSV = () => {
    const rows = [
      ["Inventarnummer", "Titel", "Kategorie", "Fundort", "Region", "Land", "GPS"],
      ...withAnyGeo.map(o => [o.inventory_number, o.title, o.type, o.location, o.region, o.land, o.gps])
    ];
    const csv = rows.map(r => r.map(c => `"${c || ""}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "steinwiki-fundorte.csv";
    a.click();
  };

  const exportGeoJSON = () => {
    const geoJSON = {
      type: "FeatureCollection",
      features: withGPS.map(obj => {
        const parts = obj.gps.split(",");
        return {
          type: "Feature",
          properties: { id: obj.inventory_number, title: obj.title, type: obj.type, location: obj.location, region: obj.region, land: obj.land },
          geometry: { type: "Point", coordinates: [parseFloat(parts[1].trim()), parseFloat(parts[0].trim())] },
        };
      }),
    };
    const blob = new Blob([JSON.stringify(geoJSON, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "steinwiki-geodaten.geojson";
    a.click();
  };

  const selectClass = "bg-[#0f0f0f] border border-white/10 text-white/50 text-xs px-3 py-2 rounded focus:outline-none focus:border-white/30 hover:border-white/20 transition-colors cursor-pointer";

  return (
    <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: 'var(--font-body)' }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/90 backdrop-blur-md px-6 md:px-8 py-4 md:py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors"
          style={{ fontFamily: 'var(--font-title)' }}>
          SteinWiki
        </Link>
        <div className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-white/30">
          <Link href="/collection" className="hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="text-white">Atlas</Link>
          <Link href="/museum/blog" className="hover:text-white transition-colors">Blog</Link>
        </div>
        <button onClick={() => setMobileMenuOpen(v => !v)}
          className="md:hidden text-white/30 hover:text-white/60 transition-colors p-1">
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="fixed top-[53px] left-0 right-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-white/5 md:hidden">
          <div className="flex flex-col px-6 py-4 gap-4">
            {[
              { label: "Collection", href: "/collection" },
              { label: "Atlas", href: "/atlas" },
              { label: "Blog", href: "/museum/blog" },
            ].map(({ label, href }) => (
              <Link key={href} href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs tracking-[0.2em] uppercase text-white/40 hover:text-white transition-colors py-1">
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* HERO HEADER */}
      <div className="pt-36 pb-16 px-6 md:px-12 text-center border-b border-white/5">
        <p className="text-xs tracking-[0.35em] uppercase text-white/25 mb-4">
          Geografische Verteilung
        </p>
        <h1 className="text-5xl md:text-7xl font-light text-white mb-6"
          style={{ fontFamily: 'var(--font-title)' }}>
          Sammlungs-Atlas
        </h1>
        <p className="text-xs tracking-[0.25em] uppercase text-white/20 max-w-sm mx-auto leading-relaxed">
          Fundorte · Export für QGIS und GIS-Analysen
        </p>
      </div>

      {/* Stats bar */}
      <div data-reveal className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-8 grid grid-cols-2 md:grid-cols-5 gap-px bg-white/5">
          {[
            { label: "Mit Ortsdaten", value: withAnyGeo.length, sub: "gesamt" },
            { label: "Mit Land", value: withLand.length, sub: "eingetragen" },
            { label: "Mit Region", value: withRegion.length, sub: "eingetragen" },
            { label: "Mit GPS", value: withGPS.length, sub: "Koordinaten", highlight: true },
            { label: "Ohne Geodaten", value: withoutGeo.length, sub: "fehlend", warn: withoutGeo.length > 0 },
          ].map(({ label, value, sub, highlight, warn }) => (
            <div key={label} className="bg-[#080808] px-6 py-6 text-center">
              <p className={`text-3xl font-light mb-1 ${highlight ? "text-white/80" : warn ? "text-red-400/60" : "text-white"}`}>
                {loading ? "–" : value}
              </p>
              <p className="text-xs text-white/30 tracking-wide">{label}</p>
              <p className="text-xs text-white/15 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-12 py-12 space-y-6">

        {/* FILTER BAR */}
        <div data-reveal className="border border-white/5 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={13} className="text-white/30" />
            <p className="text-xs tracking-[0.3em] uppercase text-white/40">Filter</p>
            {hasFilter && (
              <button
                onClick={() => { setFilterLand(""); setFilterRegion(""); setFilterFundort(""); }}
                className="ml-auto text-xs text-white/25 hover:text-white/60 transition-colors border border-white/10 px-3 py-1">
                Zurücksetzen
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-white/25 mb-1.5 tracking-wide">Land</p>
              <select value={filterLand} onChange={e => setFilterLand(e.target.value)} className={`${selectClass} w-full`}>
                <option value="">Alle Länder</option>
                {landOptions.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs text-white/25 mb-1.5 tracking-wide">Region</p>
              <select value={filterRegion} onChange={e => setFilterRegion(e.target.value)} className={`${selectClass} w-full`}>
                <option value="">Alle Regionen</option>
                {regionOptions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs text-white/25 mb-1.5 tracking-wide">Fundort</p>
              <select value={filterFundort} onChange={e => setFilterFundort(e.target.value)} className={`${selectClass} w-full`}>
                <option value="">Alle Fundorte</option>
                {fundortOptions.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          {hasFilter && (
            <p className="text-xs text-white/20 mt-3">
              {total} Objekt{total !== 1 ? "e" : ""} gefunden · {withGPS.length} mit GPS
            </p>
          )}
        </div>

        {/* INTERACTIVE MAP */}
        {withGPS.length > 0 ? (
          <div data-reveal className="border border-white/5">
            <div className="px-6 pt-6 pb-3 flex items-center gap-2">
              <MapPin size={14} className="text-white/40" />
              <p className="text-xs tracking-[0.3em] uppercase text-white">Fundorte auf der Karte</p>
              <span className="ml-auto text-xs text-white/20">{withGPS.length} GPS-Koordinaten</span>
            </div>
            <AtlasMap objects={withGPS} />
          </div>
        ) : (
          <div data-reveal className="border border-white/5 p-10 text-center">
            <MapPin size={24} className="text-white/10 mx-auto mb-3" />
            <p className="text-xs text-white/20 tracking-widest uppercase">
              {hasFilter ? "Keine GPS-Koordinaten für diese Filterauswahl" : "Keine GPS-Koordinaten vorhanden"}
            </p>
          </div>
        )}

        {/* Export + QGIS */}
        <div data-reveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-white/5 p-6">
            <p className="text-xs tracking-[0.3em] uppercase text-white mb-6">Export</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white uppercase tracking-widest mb-1">GPS-Objekte</p>
                <p className="text-lg font-light text-white/60">{withGPS.length}</p>
              </div>
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white uppercase tracking-widest mb-1">Mit Fundort</p>
                <p className="text-lg font-light text-white/60">{withAnyGeo.length} / {total}</p>
              </div>
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white uppercase tracking-widest mb-1">Koordinatensystem</p>
                <p className="text-sm text-white/40">EPSG:4326</p>
              </div>
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white uppercase tracking-widest mb-1">Format</p>
                <p className="text-sm text-white/40">WGS 84</p>
              </div>
            </div>
            <div className="space-y-2">
              <button onClick={exportGeoJSON} disabled={withGPS.length === 0}
                className="flex items-center justify-center gap-2 w-full border border-white/10 py-3 text-xs tracking-widest uppercase text-white/30 hover:border-white/25 hover:text-white/60 transition-all disabled:opacity-20 disabled:cursor-not-allowed">
                <Download size={13} />
                GeoJSON ({withGPS.length} Punkte)
              </button>
              <button onClick={exportCSV} disabled={withAnyGeo.length === 0}
                className="flex items-center justify-center gap-2 w-full border border-white/10 py-3 text-xs tracking-widest uppercase text-white/30 hover:border-white/25 hover:text-white/60 transition-all disabled:opacity-20 disabled:cursor-not-allowed">
                <Download size={13} />
                CSV Fundorte ({withAnyGeo.length})
              </button>
            </div>
          </div>

          <div className="border border-white/5 p-6">
            <p className="text-xs tracking-[0.3em] uppercase text-white mb-6">QGIS Workflow</p>
            <div className="space-y-4">
              {[
                { step: "01", text: "GPS-Koordinaten im Admin eintragen" },
                { step: "02", text: "GeoJSON via Button exportieren" },
                { step: "03", text: "In QGIS als Vektorlayer laden" },
                { step: "04", text: "Heatmap / Cluster visualisieren" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-start gap-4 border-t border-white/5 pt-4">
                  <span className="text-xs font-mono text-white/15 shrink-0 mt-0.5">{step}</span>
                  <span className="text-sm text-white/35 leading-relaxed">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Geo breakdowns */}
        <div data-reveal className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Top Länder", entries: topLands },
            { title: "Top Regionen", entries: topRegions },
            { title: "Häufigste Fundorte", entries: topLocations },
          ].map(({ title, entries }) => (
            <div key={title} className="border border-white/5 p-5">
              <p className="text-xs tracking-[0.3em] uppercase text-white mb-5">{title}</p>
              {entries.length === 0 ? (
                <p className="text-xs text-white/15 italic">Keine Daten.</p>
              ) : (
                <div className="space-y-4">
                  {entries.map(([name, count]) => (
                    <div key={name}>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-xs text-white/45 truncate mr-2">{name}</span>
                        <span className="text-xs text-white/25 shrink-0">{count}</span>
                      </div>
                      <div className="w-full h-px bg-white/5 overflow-hidden">
                        <div className="h-full bg-white/20 transition-all duration-700"
                          style={{ width: `${(count / total) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Recently added with geo */}
        {recentGeo.length > 0 && (
          <div data-reveal className="border border-white/5 p-5">
            <p className="text-xs tracking-[0.3em] uppercase text-white mb-5">
              Zuletzt erfasste Fundorte
            </p>
            <div className="space-y-1">
              {recentGeo.map(obj => (
                <div key={obj.id}
                  className="flex items-center gap-4 px-4 py-3 border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                  <MapPin size={11} className="text-white/20 shrink-0" />
                  <Link href={`/museum/${obj.inventory_number}`}
                    className="text-xs text-white/50 hover:text-white transition-colors flex-1 truncate">
                    {obj.title}
                  </Link>
                  <span className="text-xs text-white/25 hidden md:block truncate max-w-[200px]">
                    {[obj.location, obj.region, obj.land].filter(Boolean).join(", ")}
                  </span>
                  {obj.gps && (
                    <span className="text-xs font-mono text-white/15 shrink-0 hidden md:block">{obj.gps}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Objects without geo */}
        {withoutGeo.length > 0 && (
          <div data-reveal className="border border-red-900/15 p-5">
            <div className="flex items-center gap-2 mb-5">
              <AlertTriangle size={13} className="text-red-400/40" />
              <p className="text-xs tracking-[0.3em] uppercase text-red-400/40">
                {withoutGeo.length} Objekte ohne Fundort
              </p>
            </div>
            <div className="space-y-1">
              {withoutGeo.slice(0, 6).map(obj => (
                <div key={obj.id} className="flex items-center gap-4 border-t border-white/5 py-2 text-xs">
                  <span className="font-mono text-white/15">{obj.inventory_number}</span>
                  <Link href={`/museum/${obj.inventory_number}`}
                    className="text-white/35 hover:text-white/60 transition-colors flex-1 truncate">
                    {obj.title}
                  </Link>
                  <span className="text-white/20 hidden md:block">{obj.type}</span>
                </div>
              ))}
              {withoutGeo.length > 6 && (
                <p className="text-xs text-white/15 pt-2">+ {withoutGeo.length - 6} weitere</p>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 md:px-8 py-5 flex flex-col md:flex-row items-center gap-2 justify-between bg-black">
        <p className="text-xs tracking-[0.2em] uppercase text-white/40"
          style={{ fontFamily: 'var(--font-title)' }}>
          Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig
        </p>
        <p className="text-xs text-white/40">SteinWiki © 2026</p>
      </footer>
    </div>
  );
}