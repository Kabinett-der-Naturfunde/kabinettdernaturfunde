import { supabase } from "../../../lib/supabase";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export const revalidate = 60;

export default async function PublicBlogPostPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params;

  const { data: post } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!post) notFound();

  // Fetch related object for image + link
  let relatedObject: { title: string; image: string; inventory_number: string; type: string } | null = null;
  if (post.related_object_id) {
    const { data: obj } = await supabase
      .from("objects")
      .select("title, image, inventory_number, type")
      .eq("id", post.related_object_id)
      .single();
    if (obj) relatedObject = obj;
  }

  // Fallback: use cover_image stored on the post itself
 const heroImage = post.cover_image || relatedObject?.image || null;

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#080808]/90 backdrop-blur-md px-6 md:px-8 py-4 md:py-5 flex items-center justify-between border-b border-white/5">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors"
          style={{ fontFamily: 'var(--font-title)' }}>
          SteinWiki
        </Link>
        <div className="flex items-center gap-4 md:gap-8 text-xs tracking-[0.2em] uppercase text-white/30">
          <Link href="/collection" className="hidden md:block hover:text-white transition-colors">Collection</Link>
          <Link href="/atlas" className="hidden md:block hover:text-white transition-colors">Atlas</Link>
          <Link href="/museum/blog" className="hidden md:block text-white">Blog</Link>
          <Link href="/museum" className="md:hidden hover:text-white transition-colors">← Museum</Link>
        </div>
      </nav>

      {/* HERO IMAGE — object image full bleed */}
      {heroImage && (
        <div className="relative w-full pt-16" style={{ height: '70vh', maxHeight: '560px' }}>
          {/* Blurred background */}
          <img src={heroImage} alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/40 via-transparent to-[#080808]" />
          {/* Floating object image */}
          <div className="relative h-full flex items-center justify-center px-6">
            <img
              src={heroImage}
              alt={relatedObject?.title || post.title}
              className="max-h-full max-w-sm md:max-w-md object-contain relative z-10"
              style={{
                filter: "drop-shadow(0 40px 80px rgba(0,0,0,0.9)) drop-shadow(0 0 40px rgba(255,255,255,0.04))"
              }}
            />
          </div>
          {/* Object link badge */}
          {relatedObject && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
              <Link href={`/museum/${relatedObject.inventory_number}`}
                className="flex items-center gap-2 bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2 text-xs tracking-widest uppercase text-white/40 hover:text-white/70 hover:border-white/20 transition-all">
                <span className="text-white/20">{relatedObject.type}</span>
                <span>·</span>
                {relatedObject.title} ansehen →
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Article */}
      <article className={`flex-1 max-w-2xl mx-auto px-6 md:px-8 pb-24 w-full ${heroImage ? "pt-12" : "pt-36"}`}>

        {/* Back */}
        <Link href="/museum/blog"
          className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-white/20 hover:text-white/50 transition-colors mb-10">
          <ArrowLeft size={12} />
          Journal
        </Link>

        {/* Meta */}
        <p className="text-xs text-white/20 tracking-wide mb-6">
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString('de-DE', {
                day: '2-digit', month: 'long', year: 'numeric'
              })
            : "–"}
        </p>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-light text-white/90 leading-tight mb-8"
          style={{ fontFamily: 'var(--font-title)' }}>
          {post.title}
        </h1>

        {/* Divider */}
        <div className="w-12 h-px bg-white/15 mb-10" />

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm italic text-white/35 leading-relaxed mb-10 border-l border-white/10 pl-5">
            {post.excerpt}
          </p>
        )}

        {/* Content */}
        <div className="text-sm text-white/50 leading-[1.9] whitespace-pre-wrap space-y-4">
          {post.content}
        </div>

        {/* Related object CTA */}
        {relatedObject && (
          <div className="mt-16 border border-white/8 p-5">
            <p className="text-xs tracking-[0.3em] uppercase text-white/20 mb-3">Objekt in der Sammlung</p>
            <div className="flex items-center gap-4">
              {relatedObject.image && (
                <img src={relatedObject.image} alt={relatedObject.title}
                  className="w-14 h-14 object-contain"
                  style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }} />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/30 uppercase tracking-widest mb-0.5">{relatedObject.type}</p>
                <p className="text-sm font-light text-white/70" style={{ fontFamily: 'var(--font-title)' }}>
                  {relatedObject.title}
                </p>
              </div>
              <Link href={`/museum/${relatedObject.inventory_number}`}
                className="shrink-0 text-xs tracking-widest uppercase text-white/25 hover:text-white/60 transition-colors border border-white/10 px-4 py-2 hover:border-white/25">
                Ansehen →
              </Link>
            </div>
          </div>
        )}

        {/* Bottom back link */}
        <div className="mt-12 pt-8 border-t border-white/5">
          <Link href="/museum/blog"
            className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-white/20 hover:text-white/50 transition-colors">
            <ArrowLeft size={12} />
            Zurück zum Journal
          </Link>
        </div>

      </article>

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