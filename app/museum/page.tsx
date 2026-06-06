"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Search, ArrowRight, Shuffle, Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import NowShowingSection from "./NowShowingSection";
import Lenis from "lenis";

type FeaturedObject = {
  id: string;
  inventory_number: string;
  title: string;
  type: string;
  description: string;
  image: string;
  location: string;
  scientific_name: string;
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published_at: string;
};

export default function MuseumPage() {
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImage, setHeroImage] = useState("/hero-new-cover.png");
  const [featured, setFeatured] = useState<FeaturedObject | null>(null);
  const [allObjects, setAllObjects] = useState<FeaturedObject[]>([]);
  const [titleClicks, setTitleClicks] = useState(0);
  const [easterEgg, setEasterEgg] = useState(false);
  const [easterObj, setEasterObj] = useState<FeaturedObject | null>(null);
  const [collectorRank, setCollectorRank] = useState<string | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const router = useRouter();

  // ── DATA LOAD ──────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      const { data: all } = await supabase
        .from("objects")
        .select("id, inventory_number, title, type, description, image, location, scientific_name")
        .eq("status", "Veröffentlicht");

      if (all) {
        setAllObjects(all);
        if (all.length >= 250) setCollectorRank("Hüter der Sammlung");
        else if (all.length >= 100) setCollectorRank("Kabinettwächter");
        else if (all.length >= 50) setCollectorRank("Archivmeister");
        else if (all.length >= 10) setCollectorRank("Jungkurator");
      }

      let { data } = await supabase
        .from("objects")
        .select("id, inventory_number, title, type, description, image, location, scientific_name")
        .eq("is_daily", true)
        .eq("status", "Veröffentlicht")
        .limit(1)
        .maybeSingle();

      if (!data) {
        const res = await supabase
          .from("objects")
          .select("id, inventory_number, title, type, description, image, location, scientific_name")
          .eq("is_featured", true)
          .eq("status", "Veröffentlicht")
          .limit(1)
          .maybeSingle();
        data = res.data;
      }

      if (!data && all && all.length > 0) {
        data = all[0];
      }

      if (data) setFeatured(data);

      // ── BLOG POSTS ─────────────────────────────────────────
      const { data: posts } = await supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(3);

      if (posts) setBlogPosts(posts);

      // ── HERO IMAGE ─────────────────────────────────────────
      const { data: heroSetting } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "hero_image")
        .single();
      if (heroSetting?.value) setHeroImage(heroSetting.value);
    };
    load();
  }, []);

  // ── PARALLAX ───────────────────────────────────────────────
  useEffect(() => {
    const img = document.getElementById("hero-parallax-img") as HTMLImageElement | null;
    if (!img) return;
    const onScroll = () => {
      const scrollY = window.scrollY;
      img.style.transform = `translateY(${scrollY * 0.25}px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── LENIS SMOOTH SCROLL ────────────────────────────────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    const raf = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  // ── SCROLL REVEAL ──────────────────────────────────────────
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).style.opacity = "1";
            (entry.target as HTMLElement).style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      (el as HTMLElement).style.transform = "translateY(32px)";
      (el as HTMLElement).style.transition = "opacity 0.7s ease, transform 0.7s ease";
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // ── HANDLERS ───────────────────────────────────────────────
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/collection?q=${encodeURIComponent(query)}` : "/collection");
  };

  const handleTitleClick = async () => {
    const clicks = titleClicks + 1;
    setTitleClicks(clicks);
    if (clicks >= 5) {
      setTitleClicks(0);
      if (allObjects.length > 0) {
        const random = allObjects[Math.floor(Math.random() * allObjects.length)];
        setEasterObj(random);
        setEasterEgg(true);
      }
    }
  };

  const handleRandomFind = () => {
    if (allObjects.length > 0) {
      const random = allObjects[Math.floor(Math.random() * allObjects.length)];
      router.push(`/museum/${random.inventory_number}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 md:px-8 py-4 md:py-5 flex items-center justify-between border-b border-white/5 bg-[#080808]/80 backdrop-blur-md">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors"
          style={{ fontFamily: 'var(--font-title)' }}>
          SteinWiki
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8 text-xs tracking-[0.2em] uppercase text-white/30">
          <Link href="/collection" className="hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="hover:text-white transition-colors">Atlas</Link>
          <Link href="/museum/blog" className="hover:text-white transition-colors">Blog</Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileMenuOpen(v => !v)}
          className="md:hidden text-white/30 hover:text-white/60 transition-colors p-1"
        >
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


      {/* HERO — Fullscreen image with centered title */}
      <main className="relative h-screen bg-[#080808] overflow-hidden">

        {/* Fullscreen image */}
        <img
          src={heroImage}
          alt="Sammlung"
          id="hero-parallax-img"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ willChange: 'transform', transform: 'translateZ(0)' }}
        />


        {/* Bottom left — tagline */}
        <div className="absolute bottom-6 left-6 md:left-12 max-w-[200px]">
          <div className="text-white/20 mb-3 text-lg">✦</div>
          <p className="text-sm text-white/50 leading-relaxed">
            Naturkunde &amp; Geschichte, kuratiert mit{' '}
            <span className="text-white/80 italic">Leidenschaft</span>{' '}
            und Sorgfalt
          </p>
        </div>

        {/* Bottom right — links */}
        <div className="absolute bottom-6 right-6 md:right-12 flex flex-col items-end gap-1">
          {[
            { label: 'Collection', href: '/collection' },
            { label: 'Atlas', href: '/atlas' },
            { label: 'Blog', href: '/museum/blog' },
          ].map(link => (
            <Link key={link.label} href={link.href}
              className="text-xs tracking-widest uppercase text-white/25 hover:text-white/60 transition-colors">
              {link.label}
            </Link>
          ))}
        </div>

        {/* Collector rank */}
        {collectorRank && (
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/15 text-xs tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-title)' }}>
            ✦ {collectorRank}
          </p>
        )}

      </main>


      <NowShowingSection objects={allObjects} />



      {/* MISSION SECTION */}
      <section data-reveal className="bg-[#080808] py-20 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">

          {/* Big centered heading with inline images */}
          <h2
            className="text-4xl md:text-6xl font-medium text-white text-center leading-tight mb-20"
            style={{ fontFamily: 'var(--font-title)' }}
          >
            Wir bewahren Naturgeschichte{' '}
            <span className="inline-block align-middle mx-2 overflow-hidden"
              style={{ width: '72px', height: '54px', borderRadius: '4px' }}>
              <img src="/scherben.jpg" alt="" className="w-full h-full object-cover" />
            </span>{' '}
            um künftige Generationen{' '}
            <span className="inline-block align-middle mx-2 overflow-hidden"
              style={{ width: '72px', height: '54px', borderRadius: '4px' }}>
              <img src="/kristall.jpg" alt="" className="w-full h-full object-cover" />
            </span>{' '}
            zu inspirieren
          </h2>

          {/* 3 feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">

            {/* Card 1 */}
            <Link href="/collection?type=Mineral" className="group flex flex-col gap-4 px-0 md:pr-10 py-10 md:py-0">
              <h3 className="text-lg font-medium text-white group-hover:text-white/80 transition-colors"
                style={{ fontFamily: 'var(--font-title)' }}>
                Mineralien & Kristalle
              </h3>
              <p className="text-sm text-white/40 leading-relaxed flex-1">
                Unsere Sammlung zeigt seltene Mineralienfunde aus aller Welt — von schimmernden Kristallen bis hin zu Erzen aus dem Erdinneren.
              </p>
              <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/40 group-hover:border-white/50 group-hover:text-white transition-all mt-2">
                <ArrowRight size={14} />
              </div>
            </Link>

            {/* Card 2 */}
            <Link href="/collection?type=Fossil – Tierisch" className="group flex flex-col gap-4 px-0 md:px-10 py-10 md:py-0">
              <h3 className="text-lg font-medium text-white group-hover:text-white/80 transition-colors"
                style={{ fontFamily: 'var(--font-title)' }}>
                Fossilien & Versteinerungen
              </h3>
              <p className="text-sm text-white/40 leading-relaxed flex-1">
                Versteinerte Zeugnisse vergangener Epochen — jedes Fossil erzählt eine Geschichte aus Millionen von Jahren Erdgeschichte.
              </p>
              <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/40 group-hover:border-white/50 group-hover:text-white transition-all mt-2">
                <ArrowRight size={14} />
              </div>
            </Link>

            {/* Card 3 */}
            <Link href="/collection?type=Antiquarisch" className="group flex flex-col gap-4 px-0 md:pl-10 py-10 md:py-0">
              <h3 className="text-lg font-medium text-white group-hover:text-white/80 transition-colors"
                style={{ fontFamily: 'var(--font-title)' }}>
                Historische Artefakte
              </h3>
              <p className="text-sm text-white/40 leading-relaxed flex-1">
                Von numismatischen Raritäten bis zu historischen Objekten — kuratiert mit wissenschaftlichem Anspruch und Leidenschaft.
              </p>
              <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/40 group-hover:border-white/50 group-hover:text-white transition-all mt-2">
                <ArrowRight size={14} />
              </div>
            </Link>

          </div>
        </div>
      </section>



      {/* BLOG SECTION */}
      <section data-reveal className="bg-[#080808] py-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:items-start mb-10">
            <p className="text-xs tracking-[0.3em] uppercase text-white/30 md:pt-1">
              Auf Entdeckungsreise
            </p>
            <h2 className="text-4xl md:text-5xl font-light text-white md:text-right"
              style={{ fontFamily: 'var(--font-title)' }}>
              Neueste Einträge
            </h2>
          </div>

          {/* Posts list */}
          {blogPosts.length === 0 ? (
            <p className="text-white/20 text-sm italic border-t border-white/10 pt-8">
              Noch keine Artikel veröffentlicht.
            </p>
          ) : (
            <div>
              {blogPosts.map(post => (
                <div key={post.id}
                  className="flex flex-col md:grid md:grid-cols-[200px_1fr_auto] md:items-center gap-3 md:gap-6 border-t border-white/10 py-7">

                  {/* Date */}
                  <p className="text-xs text-white/25 tracking-wide">
                    {new Date(post.published_at).toLocaleDateString('de-DE', {
                      day: '2-digit', month: 'long', year: 'numeric'
                    })}
                  </p>

                  {/* Title */}
                  <h3 className="text-lg md:text-2xl font-light text-white/80 leading-snug"
                    style={{ fontFamily: 'var(--font-title)' }}>
                    {post.title}
                  </h3>

                  {/* Button */}
                  <Link href={`/museum/blog/${post.slug}`}
                    className="self-start md:self-auto shrink-0 border border-white/15 px-5 py-2 text-xs tracking-widest uppercase text-white/30 hover:border-white/40 hover:text-white transition-all mt-1 md:mt-0">
                    Weiterlesen
                  </Link>

                </div>
              ))}
              <div className="border-t border-white/10" />
            </div>
          )}

          {/* View all */}
          <div className="mt-8">
            <Link href="/museum/blog"
              className="flex items-center gap-2 text-xs tracking-widest uppercase text-white/25 hover:text-white transition-colors">
              Alle Artikel ansehen <ArrowRight size={12} />
            </Link>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 md:px-8 py-5 flex flex-col md:flex-row items-center gap-2 justify-between bg-black">
        <p className="text-xs tracking-[0.2em] uppercase text-white/40"
          style={{ fontFamily: 'var(--font-title)' }}>
          Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig
        </p>
        <p className="text-xs text-white/40">SteinWiki © 2026</p>
      </footer>

      {/* EASTER EGG */}
      {easterEgg && easterObj && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-8"
          onClick={() => setEasterEgg(false)}>
          <div className="max-w-md w-full border border-white/10 bg-[#0a0a0a] p-8 text-center"
            onClick={e => e.stopPropagation()}>
            <p className="text-xs tracking-[0.5em] uppercase text-white/20 mb-2"
              style={{ fontFamily: 'var(--font-typewriter)' }}>
              Inventar freigegeben.
            </p>
            <p className="text-xs text-white/15 mb-6"
              style={{ fontFamily: 'var(--font-magnolia)' }}>
              Der Kurator hat den geheimen Schrank geöffnet.
            </p>
            {easterObj.image && (
              <img src={easterObj.image} alt={easterObj.title}
                className="w-40 h-40 object-cover mx-auto mb-6 border border-white/10" />
            )}
            <h2 className="text-xl text-white/80 mb-1"
              style={{ fontFamily: 'var(--font-typewriter)' }}>
              {easterObj.title}
            </h2>
            {easterObj.scientific_name && (
              <p className="text-sm italic text-white/30 mb-6"
                style={{ fontFamily: 'var(--font-magnolia)' }}>
                {easterObj.scientific_name}
              </p>
            )}
            <div className="flex items-center gap-4 justify-center">
              <Link href={`/museum/${easterObj.inventory_number}`}
                className="text-xs tracking-widest uppercase text-white/40 border border-white/10 px-4 py-2 hover:border-white/30 hover:text-white transition-all"
                style={{ fontFamily: 'var(--font-typewriter)' }}
                onClick={() => setEasterEgg(false)}>
                Objekt ansehen
              </Link>
              <button onClick={() => setEasterEgg(false)}
                className="text-xs tracking-widest uppercase text-white/20 hover:text-white/40 transition-colors"
                style={{ fontFamily: 'var(--font-typewriter)' }}>
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}