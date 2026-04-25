"use client";
import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

export default function MuseumPage() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/collection?q=${encodeURIComponent(query)}`);
    } else {
      router.push("/collection");
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col" style={{ fontFamily: 'var(--font-garamond)' }}>

      {/* NAV */}
      <nav className="px-8 py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-base tracking-tight text-white/80" style={{ fontFamily: 'var(--font-playfair)' }}>
          SteinWiki
        </Link>
        <div className="flex items-center gap-8 text-xs tracking-[0.25em] uppercase text-white/40">
          <Link href="/collection" className="hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="hover:text-white transition-colors">Atlas</Link>
          <Link href="/" className="border border-white/10 px-3 py-1.5 hover:border-white/30 hover:text-white transition-all">→</Link>
        </div>
      </nav>

      {/* Hero — centered like his version */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        {/* Large serif title */}
        <h1
          className="text-7xl sm:text-8xl font-light mb-4 text-white/90"
          style={{ fontFamily: 'var(--font-playfair)', letterSpacing: '-0.02em' }}
        >
          SteinWiki
        </h1>

        {/* Thin divider */}
        <div className="w-12 h-px bg-white/20 mb-8" />

        {/* Subtitle */}
        <p className="text-sm tracking-[0.3em] uppercase text-white/30 mb-2" style={{ fontFamily: 'var(--font-garamond)' }}>
          Kabinett der Naturfunde
        </p>
        <p className="text-sm text-white/40 max-w-md leading-relaxed mb-3" style={{ fontFamily: 'var(--font-garamond)' }}>
          Eine kuratierte Privatsammlung erdgeschichtlicher Relikte, historischer Artefakte und numismatischer Zeugnisse.
        </p>
        <p className="text-xs tracking-[0.4em] uppercase text-white/20 mb-12">
          Kuratiert von Marcus Frank Heinzig
        </p>

        {/* Search */}
        <form onSubmit={handleSearch} className="w-full max-w-md">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Inventarnummer, Titel oder Rubrik suchen..."
              className="w-full bg-white/[0.03] border border-white/15 text-white/60 text-sm px-5 py-3.5 pr-12 focus:outline-none focus:border-white/30 placeholder:text-white/20"
              style={{ fontFamily: 'var(--font-garamond)' }}
            />
            <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
              <Search size={16} />
            </button>
          </div>
        </form>

        {/* Quick links */}
        <div className="flex items-center gap-8 mt-12 text-xs tracking-[0.3em] uppercase text-white/15">
          <Link href="/collection" className="hover:text-white/50 transition-colors">Collection</Link>
          <span>·</span>
          <Link href="/atlas" className="hover:text-white/50 transition-colors">Atlas</Link>
          <span>·</span>
          <Link href="/collection" className="hover:text-white/50 transition-colors">Kategorien</Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 px-8 py-5 flex items-center justify-between">
        <p className="text-xs tracking-[0.2em] uppercase text-white/10">Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig</p>
        <p className="text-xs text-white/10">SteinWiki © 2026</p>
      </footer>
    </div>
  );
}