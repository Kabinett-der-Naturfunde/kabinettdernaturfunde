"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { supabase } from "../lib/supabase";

type SteinObject = {
  id: string;
  title?: string;
  type?: string;
  location?: string;
  description?: string;
  status?: string;
  image?: string;
  inventory_number?: string;
  [key: string]: unknown;
};

export default function CollectionPage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Alle");
  const [objects, setObjects] = useState<SteinObject[]>([]);

  useEffect(() => {
    supabase.from("objects").select("*").eq("status", "Veröffentlicht").then(({ data }) => {
      if (data) setObjects(data);
    });
  }, []);

  const categories = [
  "Alle", "Mineral", "Kristall", "Meteorit", "Fossil – Tierisch",
  "Fossil – Pflanzlich", "Scherben", "Militärisches",
  "Münzen", "Geldscheine", "Antiquarisch",
];

  const filtered = objects.filter(o => {
  const matchesQuery = query === "" ||
    o.title?.toLowerCase().includes(query.toLowerCase()) ||
    o.type?.toLowerCase().includes(query.toLowerCase()) ||
    o.location?.toLowerCase().includes(query.toLowerCase()) ||
    o.description?.toLowerCase().includes(query.toLowerCase());
  const matchesFilter = activeFilter === "Alle" || o.type === activeFilter;
  return matchesQuery && matchesFilter;
});

  return (
    <div className="min-h-screen bg-[#080808] text-white" style={{fontFamily: 'var(--font-garamond)'}}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-base tracking-tight text-white/80 hover:text-white transition-colors" style={{fontFamily: 'var(--font-playfair)'}}>
          SteinWiki
        </Link>
        <div className="flex items-center gap-8 text-xs tracking-[0.25em] uppercase text-white/40">
          <Link href="/collection" className="text-white hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="hover:text-white transition-colors">Atlas</Link>
          <Link href="/" className="border border-white/10 px-3 py-1.5 hover:border-white/30 hover:text-white transition-all">→</Link>
        </div>
      </nav>

      {/* Header */}
      <div className="pt-32 pb-12 px-8 text-center border-b border-white/5">
        <h1 className="text-5xl font-light mb-3" style={{fontFamily: 'var(--font-playfair)'}}>The Collection</h1>
        <p className="text-xs tracking-[0.3em] uppercase text-white/25 mb-10">{filtered.length} Objects</p>

        {/* Search */}
        <div className="max-w-xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by title, scientific name, material, locations..."
              className="w-full bg-white/[0.03] border border-white/10 text-white/60 text-xs pl-10 pr-4 py-3 focus:outline-none focus:border-white/25 placeholder:text-white/20"
              style={{fontFamily: 'var(--font-garamond)'}}
            />
          </div>
          <button className="border border-white/10 px-4 flex items-center gap-2 text-xs tracking-widest uppercase text-white/30 hover:border-white/25 hover:text-white/60 transition-all">
            <SlidersHorizontal size={13} />
            Focus
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-white/5 px-8 py-4 flex items-center gap-6 overflow-x-auto">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`text-xs tracking-[0.2em] uppercase whitespace-nowrap transition-colors ${
              activeFilter === cat ? "text-white" : "text-white/20 hover:text-white/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Objects grid */}
      <div className="px-8 py-16 max-w-6xl mx-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-white/20 italic text-lg" style={{fontFamily: 'var(--font-playfair)'}}>
              Keine Objekte entsprechen diesen Suchkriterien.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-10 gap-y-20">
            {filtered.map((obj) => (
              <Link href={`/museum/${obj.inventory_number}`} key={obj.id} className="group flex flex-col items-center text-center">
                <div className="relative flex items-center justify-center mb-6" style={{height: '200px', width: '100%'}}>
                  {/* Pedestal glow */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{background: "radial-gradient(ellipse, rgba(201,168,76,0.15) 0%, transparent 70%)", filter: "blur(4px)"}}
                  />
                  <img
                    src={obj.image}
                    alt={obj.title}
                    className="max-w-full max-h-full object-contain transition-all duration-700 group-hover:scale-110"
                    style={{
                      opacity: 0.6,
                      filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.9))",
                    }}
                    onMouseEnter={e => {
                      (e.target as HTMLImageElement).style.opacity = "0.95";
                      (e.target as HTMLImageElement).style.filter = "drop-shadow(0 20px 40px rgba(0,0,0,0.8)) drop-shadow(0 0 20px rgba(201,168,76,0.08))";
                    }}
                    onMouseLeave={e => {
                      (e.target as HTMLImageElement).style.opacity = "0.6";
                      (e.target as HTMLImageElement).style.filter = "drop-shadow(0 10px 30px rgba(0,0,0,0.9))";
                    }}
                  />
                </div>
                <div className="border-t border-white/5 pt-4 w-full">
                  <p className="text-xs tracking-[0.3em] uppercase text-white/15 mb-1.5">{obj.type}</p>
                  <p className="text-sm text-white/50 group-hover:text-white/80 transition-colors leading-snug" style={{fontFamily: 'var(--font-playfair)'}}>
                    {obj.title}
                  </p>
                  <p className="text-xs font-mono text-white/15 mt-1">{obj.id}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 px-8 py-6 flex items-center justify-between">
        <p className="text-xs tracking-[0.2em] uppercase text-white/15">Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig</p>
        <p className="text-xs text-white/10">SteinWiki © 2026</p>
      </footer>
    </div>
  );
}