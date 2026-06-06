"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import AdminGuard from "../components/AdminGuard";
import { supabase } from "../lib/supabase";
import { Loader2, Sparkles, CheckCircle, Clock, Eye, Trash2, PenLine } from "lucide-react";
import Link from "next/link";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: string;
  generated_at: string;
  published_at: string | null;
  created_at: string;
  cover_image?: string | null;
  related_object_id?: string | null;
};

type DBObject = {
  id: string;
  title: string;
  type: string;
  description: string;
  scientific_name: string;
  image: string;
};

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPosts(data);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const generateDraft = async () => {
    setGenerating(true);
    setError("");

    try {
      // Pick a random published object with an image
      const { data: objects } = await supabase
        .from("objects")
        .select("id, title, type, description, scientific_name, image")
        .eq("status", "Veröffentlicht");

      if (!objects || objects.length === 0) {
        setError("Keine veröffentlichten Objekte für Blog-Generierung vorhanden.");
        setGenerating(false);
        return;
      }

      const obj: DBObject = objects[Math.floor(Math.random() * objects.length)];

      const response = await fetch("/api/generate-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: obj.title,
          scientific_name: obj.scientific_name,
          type: obj.type,
          description: obj.description,
          image: obj.image,       // ← pass image
          object_id: obj.id,      // ← pass object id
        })
      });

      const data = await response.json();
      const text = data.content?.[0]?.text || "";

      let parsed: { title: string; excerpt: string; content: string };
      try {
        const clean = text.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        setError("Fehler beim Parsen der KI-Antwort. Bitte erneut versuchen.");
        setGenerating(false);
        return;
      }

      const slug = parsed.title
        .toLowerCase()
        .replace(/[äöüß]/g, c => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" }[c] || c))
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        + "-" + Date.now();

      const { error: insertError } = await supabase.from("blog_posts").insert({
        title: parsed.title,
        slug,
        excerpt: parsed.excerpt,
        content: parsed.content,
        status: "draft",
        related_object_id: obj.id,
        cover_image: obj.image || null,   // ← save object image as cover
      });

      if (insertError) {
        setError("Fehler beim Speichern: " + insertError.message);
      } else {
        await fetchPosts();
      }
    } catch (err) {
      setError("Fehler: " + String(err));
    }

    setGenerating(false);
  };

  const deletePost = async (id: string) => {
    await supabase.from("blog_posts").delete().eq("id", id);
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const drafts = posts.filter(p => p.status === "draft");
  const published = posts.filter(p => p.status === "published");

  const PostCard = ({ post, isDraft }: { post: BlogPost; isDraft: boolean }) => (
    <div className={`bg-white rounded-xl border shadow-sm p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-3 ${isDraft ? "border-yellow-100" : "border-green-100"
      }`}>
      {/* Object image thumbnail */}
      {post.cover_image && (
        <div className="shrink-0">
          <img src={post.cover_image} alt={post.title}
            className="w-14 h-14 object-cover rounded-lg border border-gray-100" />
        </div>
      )}
      {!post.cover_image && (
        <div className="w-14 h-14 shrink-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <span className="text-gray-300 text-xs">?</span>
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {isDraft
            ? <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full font-medium">Entwurf</span>
            : <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-medium">✓ Veröffentlicht</span>
          }
          <span className="text-xs text-gray-400">
            {isDraft ? post.created_at?.substring(0, 10) : post.published_at?.substring(0, 10)}
          </span>
        </div>
        <h4 className="font-medium text-gray-900 truncate">{post.title}</h4>
        <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{post.excerpt}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isDraft ? (
          <Link href={`/blog/${post.id}`}
            className="flex items-center gap-1.5 bg-[#1a1a2e] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#2a2a4e] transition-colors">
            <PenLine size={12} />
            <span className="hidden sm:inline">Prüfen & Freigeben</span>
            <span className="sm:hidden">Prüfen</span>
          </Link>
        ) : (
          <Link href={`/blog/${post.id}`}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-50 transition-colors">
            <Eye size={12} /> Ansehen
          </Link>
        )}
        <button onClick={() => deletePost(post.id)}
          className="text-gray-300 hover:text-red-500 transition-colors p-1.5">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );

  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pt-14 lg:pt-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Blog</h2>
                <p className="text-gray-500 mt-1 text-sm">Halbautomatische Artikel über die Sammlung</p>
              </div>
              <button onClick={generateDraft} disabled={generating}
                className="flex items-center gap-2 bg-[#1a1a2e] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors disabled:opacity-50">
                {generating
                  ? <><Loader2 size={15} className="animate-spin" /> Generiere...</>
                  : <><Sparkles size={15} /> Artikel generieren</>}
              </button>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
            )}

            {/* How it works */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">So funktioniert der Blog</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { step: "1", label: "Generieren", desc: "KI erstellt Artikelentwurf basierend auf einem Sammlungsobjekt", icon: Sparkles },
                  { step: "2", label: "Prüfen", desc: "Du liest und bearbeitest den Entwurf nach Bedarf", icon: Eye },
                  { step: "3", label: "Freigeben", desc: "Erst nach deiner Bestätigung wird der Artikel veröffentlicht", icon: CheckCircle },
                  { step: "4", label: "Publiziert", desc: "Artikel erscheint im öffentlichen Blog der Museumsseite", icon: PenLine },
                ].map(({ step, label, desc, icon: Icon }) => (
                  <div key={step} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#1a1a2e] text-white text-xs flex items-center justify-center shrink-0 font-bold">{step}</div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                        <Icon size={13} className="text-gray-400" /> {label}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drafts */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={16} className="text-yellow-500" />
                <h3 className="font-semibold text-gray-900">Entwürfe</h3>
                <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full">{drafts.length}</span>
              </div>
              {loading ? (
                <div className="text-sm text-gray-400">Lade Entwürfe...</div>
              ) : drafts.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center">
                  <Sparkles size={24} className="text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">Noch keine Entwürfe vorhanden.</p>
                  <p className="text-xs text-gray-300 mt-1">Klicke „Artikel generieren" um den ersten Entwurf zu erstellen.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {drafts.map(post => <PostCard key={post.id} post={post} isDraft={true} />)}
                </div>
              )}
            </div>

            {/* Published */}
            <div className="pb-8">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle size={16} className="text-green-500" />
                <h3 className="font-semibold text-gray-900">Veröffentlicht</h3>
                <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">{published.length}</span>
              </div>
              {published.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 text-center">
                  <p className="text-sm text-gray-400">Noch keine veröffentlichten Artikel.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {published.map(post => <PostCard key={post.id} post={post} isDraft={false} />)}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </AdminGuard>
  );
}