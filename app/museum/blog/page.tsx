"use client";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

type Post = {
  id: string; title: string; slug: string;
  excerpt: string; published_at: string | null;
};

export default function PublicBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    supabase.from("blog_posts")
      .select("id, title, slug, excerpt, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .then(({ data }) => { if (data) setPosts(data); });
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/90 backdrop-blur-md px-6 md:px-8 py-4 md:py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors" style={{ fontFamily: 'var(--font-title)' }}>SteinWiki</Link>
        <div className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-white/30">
          <Link href="/collection" className="hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="hover:text-white transition-colors">Atlas</Link>
          <Link href="/museum/blog" className="text-white">Blog</Link>
        </div>
        <button onClick={() => setMobileMenuOpen(v => !v)} className="md:hidden text-white/30 hover:text-white/60 transition-colors p-1">
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>
      {mobileMenuOpen && (
        <div className="fixed top-[53px] left-0 right-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-white/5 md:hidden">
          <div className="flex flex-col px-6 py-4 gap-4">
            {[{ label: "Collection", href: "/collection" }, { label: "Atlas", href: "/atlas" }, { label: "Blog", href: "/museum/blog" }].map(({ label, href }) => (
              <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="text-xs tracking-[0.2em] uppercase text-white/40 hover:text-white transition-colors py-1">{label}</Link>
            ))}
          </div>
        </div>
      )}
      <div className="pt-36 pb-16 px-6 md:px-12 text-center border-b border-white/5">
        <p className="text-xs tracking-[0.35em] uppercase text-white/25 mb-4">Aus der Sammlung</p>
        <h1 className="text-5xl md:text-7xl font-light text-white mb-6" style={{ fontFamily: 'var(--font-title)' }}>Journal</h1>
        <p className="text-xs tracking-[0.3em] uppercase text-white/20">{posts.length} Artikel</p>
      </div>
      <div className="flex-1 max-w-4xl mx-auto px-6 md:px-12 py-16 w-full">
        {posts.length === 0 ? (
          <div className="text-center py-24"><p className="text-white/20 font-light text-lg" style={{ fontFamily: 'var(--font-title)' }}>Noch keine Artikel veröffentlicht.</p></div>
        ) : (
          <div>
            {posts.map((post) => (
              <Link href={`/museum/blog/${post.slug}`} key={post.id} className="group flex flex-col md:grid md:grid-cols-[160px_1fr_auto] md:items-center gap-3 md:gap-8 border-t border-white/8 py-8 hover:bg-white/[0.015] transition-colors -mx-4 px-4">
                <p className="text-xs text-white/25 tracking-wide shrink-0">{post.published_at ? new Date(post.published_at).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }) : "–"}</p>
                <div>
                  <h2 className="text-lg md:text-xl font-light text-white/70 group-hover:text-white transition-colors leading-snug mb-1.5" style={{ fontFamily: 'var(--font-title)' }}>{post.title}</h2>
                  {post.excerpt && <p className="text-xs text-white/30 leading-relaxed line-clamp-1">{post.excerpt}</p>}
                </div>
                <span className="text-white/20 group-hover:text-white/60 transition-colors shrink-0 self-start md:self-auto"><ArrowRight size={14} /></span>
              </Link>
            ))}
            <div className="border-t border-white/8" />
          </div>
        )}
      </div>
      <footer className="border-t border-white/5 px-6 md:px-8 py-5 flex flex-col md:flex-row items-center gap-2 justify-between bg-black">
        <p className="text-xs tracking-[0.2em] uppercase text-white/40" style={{ fontFamily: 'var(--font-title)' }}>Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig</p>
        <p className="text-xs text-white/40">SteinWiki © 2026</p>
      </footer>
    </div>
  );
}