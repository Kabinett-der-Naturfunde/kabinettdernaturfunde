"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal, ChevronDown, ChevronUp, X, Menu } from "lucide-react";
import { supabase } from "../lib/supabase";
import Lenis from "lenis";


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

const CATEGORY_TILES = [
  { name: "Mineral", image: "/categories/mineral.jpg" },
  { name: "Kristall", image: "/categories/kristall.jpg" },
  { name: "Meteorit", image: "/categories/meteorit.jpg" },
  { name: "Fossil – Tierisch", image: "/categories/fossil-tierisch.jpg" },
  { name: "Fossil – Pflanzlich", image: "/categories/fossil-pflanzlich.jpg" },
  { name: "Scherben", image: "/categories/scherben.jpg" },
  { name: "Militärisches", image: "/categories/militaerisches.jpg" },
  { name: "Antiquarisch", image: "/categories/antiquarisch.jpg" },
  { name: "Münzen", image: "/categories/muenzen.jpg" },
  { name: "Geldscheine", image: "/categories/geldscheine.jpg" },
];

const FILTER_CATEGORIES = [
  "Alle", "Mineral", "Kristall", "Meteorit", "Fossil – Tierisch",
  "Fossil – Pflanzlich", "Scherben", "Militärisches",
  "Münzen", "Geldscheine", "Antiquarisch",
];

function CollectionPageInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Alle");
  const [objects, setObjects] = useState<SteinObject[]>([]);
  const [showCategories, setShowCategories] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    supabase
      .from("objects")
      .select("*")
      .eq("status", "Veröffentlicht")
      .then(({ data }) => {
        if (data) {
          setObjects(data);
          const counts = data.reduce((acc, o) => {
            if (o.type) acc[o.type] = (acc[o.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          setCategoryCounts(counts);
        }
      });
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

    // Read ?type= from URL on mount
// Read ?type= from URL on mount
useEffect(() => {
  const type = searchParams.get("type");
  if (type) setActiveFilter(type);
}, [searchParams]);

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
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/90 backdrop-blur-md px-6 md:px-8 py-4 md:py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors"
          style={{ fontFamily: 'var(--font-title)' }}>
          SteinWiki
        </Link>
        <div className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-white/30">
          <Link href="/collection" className="text-white">Collection</Link>
          <Link href="/atlas" className="hover:text-white transition-colors">Atlas</Link>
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
      <div className="pt-32 pb-16 px-6 md:px-12 border-b border-white/5 text-center">
        <p className="text-xs tracking-[0.35em] uppercase text-white/25 mb-4">
          Mineralogische Privatsammlung
        </p>
        <h1 className="text-5xl md:text-7xl font-light text-white mb-6"
          style={{ fontFamily: 'var(--font-title)' }}>
          Die Sammlung
        </h1>
        <p className="text-xs tracking-[0.3em] uppercase text-white/20 mb-10">
          {filtered.length} {filtered.length === 1 ? "Objekt" : "Objekte"}
          {activeFilter !== "Alle" && ` · ${activeFilter}`}
        </p>

        {/* Search + filter toggle */}
        <div className="max-w-xl mx-auto flex gap-3">
          <div className="flex-1 relative">
            <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Titel, Kategorie, Fundort..."
              className="w-full bg-white/[0.04] border border-white/10 text-white/60 text-xs pl-10 pr-4 py-3 focus:outline-none focus:border-white/25 placeholder:text-white/20 transition-colors"
              style={{ fontFamily: 'var(--font-body)' }}
            />
          </div>
          <button
            onClick={() => setShowCategories(v => !v)}
            className={`border px-4 flex items-center gap-2 text-xs tracking-widest uppercase transition-all ${
              showCategories ? "border-white/30 text-white/60 bg-white/5" : "border-white/10 text-white/30 hover:border-white/25"
            }`}
          >
            <SlidersHorizontal size={13} />
            <span className="hidden sm:inline">Kategorien</span>
            {showCategories ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>
      </div>

      {/* Category tiles */}
      {showCategories && (
        <div className="border-b border-white/10 bg-[#0a0a0a]">
          <div className="max-w-6xl mx-auto px-6 md:px-12 py-8">
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs tracking-[0.4em] uppercase text-white/20">Rubrik wählen</p>
              <button onClick={() => setShowCategories(false)} className="text-white/20 hover:text-white/50 transition-colors">
                <X size={14} />
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {/* All */}
              <button
                onClick={() => { setActiveFilter("Alle"); setShowCategories(false); }}
                className={`group relative border transition-all ${activeFilter === "Alle" ? "border-white/30" : "border-white/5 hover:border-white/15"}`}
              >
                <div className="aspect-square bg-white/5 flex items-center justify-center">
                  <span className="text-white/30 text-xs tracking-widest uppercase">Alle</span>
                </div>
                <div className="px-2 py-2 text-center">
                  <p className="text-xs text-white/40 truncate">Alle</p>
                  <p className="text-xs text-white/20">{objects.length}</p>
                </div>
                {activeFilter === "Alle" && <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white/40" />}
              </button>

              {CATEGORY_TILES.map(({ name, image }) => {
                const count = categoryCounts[name] || 0;
                const isActive = activeFilter === name;
                return (
                  <button key={name} onClick={() => { setActiveFilter(name); setShowCategories(false); }}
                    className={`group relative border transition-all ${isActive ? "border-white/30" : "border-white/5 hover:border-white/15"}`}>
                    <div className="aspect-square overflow-hidden relative">
                      {image ? (
                        <img src={image} alt={name}
                          className="w-full h-full object-cover opacity-40 group-hover:opacity-65 transition-opacity duration-300" />
                      ) : (
                        <div className="w-full h-full bg-white/5" />
                      )}
                    </div>
                    <div className="px-2 py-2 text-center">
                      <p className="text-xs text-white/40 group-hover:text-white/60 transition-colors truncate leading-tight">{name}</p>
                      <p className="text-xs text-white/20">{count}</p>
                    </div>
                    {isActive && <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white/40" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div className="border-b border-white/5 px-6 md:px-12 py-3 flex items-center gap-6 overflow-x-auto scrollbar-none">
        {FILTER_CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setActiveFilter(cat)}
            className={`text-xs tracking-[0.2em] uppercase whitespace-nowrap transition-colors shrink-0 ${
              activeFilter === cat ? "text-white" : "text-white/20 hover:text-white/50"
            }`}>
            {cat}
            {cat !== "Alle" && categoryCounts[cat] ? (
              <span className="ml-1 text-white/15">({categoryCounts[cat]})</span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Active filter indicator */}
      {activeFilter !== "Alle" && (
        <div className="px-6 md:px-12 py-3 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
          <p className="text-xs text-white/30">
            Kategorie: <span className="text-white/60">{activeFilter}</span>
          </p>
          <button onClick={() => setActiveFilter("Alle")}
            className="text-xs text-white/20 hover:text-white/50 transition-colors flex items-center gap-1">
            <X size={11} /> Filter entfernen
          </button>
        </div>
      )}

      {/* Objects grid */}
      <div className="px-6 md:px-12 py-10 max-w-7xl mx-auto flex-1 w-full">
        {filtered.length === 0 ? (
          <div className="text-center py-40">
            <p className="text-white/20 text-lg font-light mb-4" style={{ fontFamily: 'var(--font-title)' }}>
              Keine Objekte gefunden.
            </p>
            <button onClick={() => { setActiveFilter("Alle"); setQuery(""); }}
              className="text-xs tracking-widest uppercase text-white/20 hover:text-white/50 transition-colors border border-white/10 px-5 py-2">
              Zurücksetzen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
            {filtered.map((obj) => (
              <Link href={`/museum/${obj.inventory_number}`} key={obj.id}
                className="group relative overflow-hidden bg-[#080808] hover:bg-[#0d0d0d] transition-colors duration-300">

                {/* Image */}
                <div className="relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
                  {obj.image ? (
                    <>
                      <img src={obj.image} alt={obj.title}
                        className="w-full h-full object-cover opacity-60 group-hover:opacity-85 transition-all duration-500 group-hover:scale-[1.03]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/10 to-transparent" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-white/[0.03] flex items-center justify-center">
                      <span className="text-white/10 text-xs tracking-widest uppercase">Kein Bild</span>
                    </div>
                  )}
                  {obj.type && (
                    <div className="absolute top-3 left-3">
                      <span className="text-xs tracking-widest uppercase text-white/50 bg-black/60 backdrop-blur-sm px-2 py-1"
                        style={{ fontFamily: 'var(--font-title)' }}>
                        {obj.type}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="text-base font-light text-white/75 group-hover:text-white transition-colors leading-snug mb-1.5"
                    style={{ fontFamily: 'var(--font-title)' }}>
                    {obj.title}
                  </h3>
                  {obj.location && (
                    <p className="text-xs text-white/25 mb-2">{obj.location}</p>
                  )}
                  {obj.description && (
                    <p className="text-xs text-white/20 line-clamp-2 leading-relaxed">{obj.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-white/10 font-mono">{obj.inventory_number}</p>
                    <span className="text-white/20 text-xs group-hover:text-white/50 transition-colors">→</span>
                  </div>
                </div>
              </Link>
            ))}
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

export default function CollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080808]" />}>
      <CollectionPageInner />
    </Suspense>
  );
}