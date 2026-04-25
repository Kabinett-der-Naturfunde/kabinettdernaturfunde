"use client";
import Link from "next/link";
import { objects } from "../lib/data";
import { Map, Download } from "lucide-react";

export default function AtlasPage() {
  // Only objects with actual GPS coordinates count as georeferenced
  const withGPS = objects.filter(o => o.gps && o.gps.trim() !== "");
  const withRegion = objects.filter(o => o.region && o.region.trim() !== "");
  const withLocation = objects.filter(o => o.location && o.location.trim() !== "");
  const withoutGeo = objects.filter(o => !o.location && !o.region);

  // Region breakdown
  const regions = objects.reduce((acc, obj) => {
    if (obj.region) acc[obj.region] = (acc[obj.region] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Country/location breakdown
  const locations = objects.reduce((acc, obj) => {
    if (obj.location) acc[obj.location] = (acc[obj.location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const geoJSON = {
    type: "FeatureCollection",
    features: withGPS.map(obj => ({
      type: "Feature",
      properties: {
        id: obj.id,
        title: obj.title,
        type: obj.type,
        location: obj.location,
        region: obj.region,
      },
      geometry: {
        type: "Point",
        coordinates: [obj.gps.split(",")[1]?.trim() || "0", obj.gps.split(",")[0]?.trim() || "0"],
      }
    }))
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: 'var(--font-garamond)' }}>

      {/* NAV */}
      <nav className="px-8 py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-base tracking-tight text-white/80" style={{ fontFamily: 'var(--font-playfair)' }}>
          SteinWiki
        </Link>
        <div className="flex items-center gap-8 text-xs tracking-[0.25em] uppercase text-white/40">
          <Link href="/collection" className="hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="text-white">Atlas</Link>
          <Link href="/" className="border border-white/10 px-3 py-1.5 hover:border-white/30 hover:text-white transition-all">→</Link>
        </div>
      </nav>

      {/* Header */}
      <div className="px-8 pt-20 pb-12 text-center border-b border-white/5">
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-10 h-10 border border-[#c9a84c]/30 flex items-center justify-center">
            <Map size={18} className="text-[#c9a84c]/60" />
          </div>
          <h1 className="text-4xl font-light" style={{ fontFamily: 'var(--font-playfair)' }}>
            Geo-Atlas & QGIS
          </h1>
        </div>
        <p className="text-xs tracking-[0.3em] uppercase text-white/20 max-w-lg mx-auto leading-relaxed">
          Geodaten-Analyse und Kartendarstellung der Sammlung.
          Schnittstelle für QGIS und Heatmap-Visualisierungen.
        </p>
      </div>

      {/* Geo stats bar */}
      <div className="border-b border-white/5 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto px-8 py-5 grid grid-cols-4 divide-x divide-white/5">
          {[
            { label: "Mit Fundort (Text)", value: withLocation.length, note: "Ort/Region angegeben" },
            { label: "Mit Region", value: withRegion.length, note: "Region eingetragen" },
            { label: "Mit GPS-Koordinaten", value: withGPS.length, note: "Exakte Koordinaten" },
            { label: "Ohne Geodaten ❗", value: withoutGeo.length, note: "Kein Fundort" },
          ].map(({ label, value, note }) => (
            <div key={label} className="text-center px-4">
              <p className={`text-2xl font-light ${value === 0 && label.includes("❗") ? "text-green-400" : value > 0 && label.includes("❗") ? "text-red-400" : "text-white"}`}>
                {value}
              </p>
              <p className="text-xs text-white/30 tracking-wide mt-1">{label}</p>
              <p className="text-xs text-white/15 mt-0.5">{note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Map placeholder */}
        <div className="lg:col-span-2 border border-white/5 flex flex-col items-center justify-center" style={{ minHeight: '400px' }}>
          <div className="text-center px-8">
            <div className="w-16 h-16 border border-[#c9a84c]/20 flex items-center justify-center mx-auto mb-5">
              <Map size={28} className="text-[#c9a84c]/30" />
            </div>
            <p className="text-sm text-white/30 mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>Interaktive Kartendarstellung</p>
            <p className="text-xs text-white/15 mb-4 leading-relaxed">
              Modul vorbereitet zur Injektion von WebGL / Mapbox / Leaflet Layern.
              {withGPS.length === 0 && " Noch keine GPS-Koordinaten vorhanden."}
            </p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#c9a84c]/40" />
              <span className="text-xs tracking-widest uppercase text-[#c9a84c]/40">Pending Integration Phase 2</span>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">

          {/* QGIS panel */}
          <div className="border border-white/5 p-5">
            <h3 className="text-sm font-medium text-white/70 mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>QGIS Integration</h3>
            <p className="text-xs text-white/30 leading-relaxed mb-4">
              Exportiert Objekte mit Fundortdaten als GeoJSON für QGIS-Analysen und Heatmaps.
            </p>
            <div className="space-y-3 mb-5">
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white/20 uppercase tracking-widest mb-1">Mit GPS exportierbar</p>
                <p className="text-sm font-medium text-white/60">{withGPS.length} von {objects.length} Objekten</p>
              </div>
              <div className="border border-white/5 p-3">
                <p className="text-xs text-white/20 uppercase tracking-widest mb-1">Datenformat</p>
                <p className="text-sm font-medium text-white/60">EPSG:4326 (WGS 84)</p>
              </div>
            </div>
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(geoJSON, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'steinwiki-geodaten.geojson';
                a.click();
              }}
              className="flex items-center justify-center gap-2 w-full border border-white/10 py-2.5 text-xs tracking-widest uppercase text-white/30 hover:border-white/25 hover:text-white/60 transition-all"
            >
              <Download size={13} />
              GeoJSON exportieren ({withGPS.length} Punkte)
            </button>
          </div>

          {/* Region breakdown */}
          <div className="border border-white/5 p-5">
            <p className="text-xs text-white/20 uppercase tracking-widest mb-3">Regionen</p>
            {Object.keys(regions).length === 0 ? (
              <p className="text-xs text-white/20 italic">Keine Regiondaten verfügbar.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(regions).map(([region, count]) => (
                  <div key={region} className="flex justify-between">
                    <span className="text-xs text-white/40">{region}</span>
                    <span className="text-xs text-white/30">{count} Objekte</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Location breakdown */}
          <div className="border border-white/5 p-5">
            <p className="text-xs text-white/20 uppercase tracking-widest mb-3">Häufigste Fundorte</p>
            {Object.keys(locations).length === 0 ? (
              <p className="text-xs text-white/20 italic">Keine Fundortdaten verfügbar.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(locations).map(([loc, count]) => (
                  <div key={loc} className="flex justify-between">
                    <span className="text-xs text-white/40 truncate mr-2">{loc}</span>
                    <span className="text-xs text-white/30 shrink-0">{count}×</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* QGIS workflow */}
          <div className="border border-white/5 p-5">
            <p className="text-xs text-white/15 uppercase tracking-widest mb-3">QGIS Workflow</p>
            <div className="space-y-2">
              {[
                "GPS-Koordinaten im Admin eintragen",
                "GeoJSON via Button exportieren",
                "In QGIS als Vektorlayer laden",
                "Heatmap visualisieren",
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-xs text-white/15 mt-0.5 shrink-0">{i + 1}.</span>
                  <span className="text-xs text-white/30">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 px-8 py-5 flex items-center justify-between">
        <p className="text-xs tracking-[0.2em] uppercase text-white/10">Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig</p>
        <p className="text-xs text-white/10">SteinWiki © 2026</p>
      </footer>
    </div>
  );
}