"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import AdminGuard from "../../components/AdminGuard";
import { supabase } from "../../lib/supabase";
import { ArrowLeft, CheckCircle, Loader2, Save, Upload, Image } from "lucide-react";
import Link from "next/link";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: string;
  created_at: string;
  published_at: string | null;
  cover_image?: string | null;
};

export default function BlogPostPage() {
  const { id } = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !post) return;
    setUploadingImage(true);
    const fileName = `blog-cover-${Date.now()}.${file.name.split('.').pop()}`;
    const { data, error } = await supabase.storage
      .from("object-images")
      .upload(fileName, file, { upsert: true });
    if (!error && data) {
      const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
      const url = urlData.publicUrl;
      setPost({ ...post, cover_image: url });
      await supabase.from("blog_posts").update({ cover_image: url }).eq("id", post.id);
    }
    setUploadingImage(false);
  };

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("id", id)
        .single();
      if (data) setPost(data);
      setLoading(false);
    };
    fetch();
  }, [id]);

  const handleSave = async () => {
    if (!post) return;
    setSaving(true);
    await supabase.from("blog_posts").update({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      updated_at: new Date().toISOString(),
    }).eq("id", post.id);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePublish = async () => {
    if (!post) return;
    setPublishing(true);
    await supabase.from("blog_posts").update({
      status: "published",
      published_at: new Date().toISOString(),
    }).eq("id", post.id);
    setPublishing(false);
    router.push("/blog");
  };

  const handleUnpublish = async () => {
    if (!post) return;
    await supabase.from("blog_posts").update({
      status: "draft",
      published_at: null,
    }).eq("id", post.id);
    router.push("/blog");
  };

  if (loading) return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Lade Artikel...</p>
      </main>
    </div>
  );

  if (!post) return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <p className="text-gray-500">Artikel nicht gefunden.</p>
      </main>
    </div>
  );

  const inputClass = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]";

  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 max-w-4xl">

            {/* Header */}
            <div className="flex flex-wrap items-start gap-3 mb-6 pt-14 lg:pt-0">
              <Link href="/blog" className="text-gray-400 hover:text-gray-600 transition-colors mt-1 shrink-0">
                <ArrowLeft size={20} />
              </Link>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                  {post.status === "published" ? "Artikel ansehen" : "Artikel prüfen & freigeben"}
                </h2>
                <p className="text-gray-500 mt-0.5 text-sm">
                  Erstellt: {post.created_at?.substring(0, 10)} ·{" "}
                  <span className={`font-medium ${post.status === "published" ? "text-green-600" : "text-yellow-600"}`}>
                    {post.status === "published" ? "✓ Veröffentlicht" : "Entwurf"}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-2 border border-gray-200 text-gray-600 px-3 md:px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saved ? "Gespeichert ✓" : "Speichern"}
                </button>
                {post.status === "draft" ? (
                  <button onClick={handlePublish} disabled={publishing}
                    className="flex items-center gap-2 bg-green-600 text-white px-3 md:px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50">
                    {publishing ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    <span className="hidden sm:inline">Freigeben & Veröffentlichen</span>
                    <span className="sm:hidden">Freigeben</span>
                  </button>
                ) : (
                  <button onClick={handleUnpublish}
                    className="flex items-center gap-2 border border-red-200 text-red-500 px-3 md:px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition-colors">
                    Zurück zu Entwurf
                  </button>
                )}
              </div>
            </div>

            {/* Edit form */}
            <div className="space-y-5">

              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">Artikel-Inhalt</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Titel</label>
                  <input
                    type="text"
                    value={post.title}
                    onChange={e => setPost({ ...post, title: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Zusammenfassung (Excerpt)</label>
                  <textarea
                    value={post.excerpt}
                    onChange={e => setPost({ ...post, excerpt: e.target.value })}
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Artikel-Text</label>
                  <textarea
                    value={post.content}
                    onChange={e => setPost({ ...post, content: e.target.value })}
                    rows={16}
                    className={`${inputClass} resize-y font-sans leading-relaxed`}
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {post.content.length} Zeichen · {post.content.split(/\s+/).filter(Boolean).length} Wörter
                  </p>
                </div>
              </div>

              {/* Cover Image */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Titelbild</h3>
                <div className="flex gap-4 items-start">
                  {/* Preview */}
                  <div className="w-24 h-24 rounded-lg border border-gray-100 overflow-hidden shrink-0 bg-gray-50 flex items-center justify-center">
                    {post.cover_image ? (
                      <img src={post.cover_image} alt="Cover" className="w-full h-full object-cover" />
                    ) : (
                      <Image size={20} className="text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 mb-3">
                      Dieses Bild erscheint als Hero-Bild auf der Blog-Seite. Wird automatisch vom verknüpften Objekt gesetzt, kann aber manuell ersetzt werden.
                    </p>
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-fit ${uploadingImage ? "opacity-50 pointer-events-none" : ""}`}>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                      {uploadingImage ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      {uploadingImage ? "Wird hochgeladen..." : post.cover_image ? "Bild ersetzen" : "Bild hochladen"}
                    </label>
                    {post.cover_image && (
                      <button
                        onClick={async () => {
                          setPost({ ...post, cover_image: null });
                          await supabase.from("blog_posts").update({ cover_image: null }).eq("id", post.id);
                        }}
                        className="mt-2 text-xs text-red-400 hover:text-red-600 transition-colors block"
                      >
                        Bild entfernen
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Vorschau</h3>
                <div className="prose prose-sm max-w-none">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">{post.title}</h2>
                  <p className="text-gray-500 italic text-sm mb-4">{post.excerpt}</p>
                  <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">
                    {post.content}
                  </div>
                </div>
              </div>

              {/* Publish warning for drafts */}
              {post.status === "draft" && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                  ⚠️ Dieser Artikel ist noch ein Entwurf und nicht öffentlich sichtbar. Prüfe den Inhalt oben und klicke „Freigeben & Veröffentlichen" wenn er bereit ist.
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </AdminGuard>

  );
}