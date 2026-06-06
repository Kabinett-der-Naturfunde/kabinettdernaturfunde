"use client";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Sidebar from "../../../components/Sidebar";
import AdminGuard from "../../../components/AdminGuard";
import { supabase } from "../../../lib/supabase";
import { ArrowLeft, Save, Upload, Loader2, Box, Trash2 } from "lucide-react";
import Link from "next/link";

export default function ObjectEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading3D, setUploading3D] = useState(false);
  const [model3dUrl, setModel3dUrl] = useState("");
  const [form, setForm] = useState({
    title: "", type: "", status: "", location: "", region: "",
    land: "", gps: "", weight: "", dimensions: "", scientific_name: "",
    sketchfab_id: "", description: "", literature: "", video_url: "",
  });

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("objects").select("*").eq("inventory_number", id).single();
      if (data) {
        setForm({
          title: data.title || "",
          type: data.type || "",
          status: data.status || "",
          location: data.location || "",
          region: data.region || "",
          land: data.land || "",
          gps: data.gps || "",
          weight: data.weight || "",
          dimensions: data.dimensions || "",
          scientific_name: data.scientific_name || "",
          sketchfab_id: data.sketchfab_id || "",
          description: data.description || "",
          literature: data.literature || "",
          video_url: data.video_url || "",
        });
        setModel3dUrl(data.model_3d_url || "");
      }
      setLoading(false);
    };
    fetch();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    await supabase.from("objects").update({ ...form, model_3d_url: model3dUrl || null }).eq("inventory_number", id);
    setSaving(false);
    router.push(`/objects/${id}`);
  };

  const handle3DUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading3D(true);
    const fileName = `3d-${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage.from("object-images").upload(fileName, file, { upsert: true });
    if (!error && data) {
      const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
      setModel3dUrl(urlData.publicUrl);
    }
    setUploading3D(false);
  };

  const inputCls = "w-full bg-zinc-900 border border-zinc-800 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-600";
  const labelCls = "text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block";
  const card = "bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl p-5 space-y-4";

  const field = (label: string, key: keyof typeof form, textarea = false, hint?: string) => (
    <div key={key}>
      <label className={labelCls}>{label}</label>
      {textarea ? (
        <textarea rows={4} value={form[key]} placeholder={hint}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className={`${inputCls} resize-none`} />
      ) : (
        <input type="text" value={form[key]} placeholder={hint}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className={inputCls} />
      )}
    </div>
  );

  if (loading) return (
    <div className="flex h-screen bg-black">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin" />
          <p className="text-zinc-600 text-sm">Lade...</p>
        </div>
      </main>
    </div>
  );

  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-black">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-7 max-w-2xl mx-auto">

            {/* Header */}
            <div className="flex items-center gap-3 mb-7 pt-14 lg:pt-0">
              <Link href={`/objects/${id}`} className="text-zinc-500 hover:text-white transition-colors p-1">
                <ArrowLeft size={18} />
              </Link>
              <div>
                <h1 className="text-xl font-semibold text-white">Objekt bearbeiten</h1>
                <p className="text-xs text-zinc-600 font-mono mt-0.5">{id as string}</p>
              </div>
            </div>

            <div className="space-y-4">

              {/* Kerndaten */}
              <div className={card}>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-1 border-b border-zinc-800">Kerndaten</h3>
                {field("Name", "title")}
                {field("Wissenschaftlicher Name", "scientific_name")}
                {field("Kategorie / Typ", "type")}
                <div>
                  <label className={labelCls}>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className={inputCls}>
                    <option value="">Wählen...</option>
                    <option value="Veröffentlicht">Veröffentlicht</option>
                    <option value="Entwurf">Entwurf</option>
                  </select>
                </div>
                {field("Beschreibung", "description", true)}
              </div>

              {/* Herkunft */}
              <div className={card}>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-1 border-b border-zinc-800">Herkunft & Fundort</h3>
                {field("Fundort", "location")}
                {field("Region", "region")}
                {field("Land", "land")}
                <div>
                  <label className={labelCls}>GPS Koordinaten</label>
                  <input type="text" value={form.gps}
                    placeholder="z.B. 50.9154, 13.3430"
                    onChange={e => setForm(f => ({ ...f, gps: e.target.value }))}
                    className={inputCls} />
                  <p className="text-xs text-zinc-700 mt-1.5">Format: Breitengrad, Längengrad — nicht umgekehrt</p>
                </div>
              </div>

              {/* Physische Daten */}
              <div className={card}>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-1 border-b border-zinc-800">Physische Daten</h3>
                {field("Gewicht", "weight")}
                {field("Maße", "dimensions")}
              </div>

              {/* Medien & 3D */}
              <div className={card}>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-1 border-b border-zinc-800">Medien & 3D</h3>

                {/* Sketchfab */}
                <div>
                  <label className={labelCls}>Option 1 — Sketchfab ID</label>
                  <input type="text" value={form.sketchfab_id}
                    placeholder="z.B. f7d22b89ec7744d5ab8a6dafa1724ef9"
                    onChange={e => setForm(f => ({ ...f, sketchfab_id: e.target.value }))}
                    className={`${inputCls} font-mono`} />
                  <p className="text-xs text-zinc-700 mt-1.5">3D-Modell von sketchfab.com einbetten</p>
                </div>

                {/* 3D Upload */}
                <div>
                  <label className={labelCls}>Option 2 — 3D-Datei hochladen</label>
                  <p className="text-xs text-zinc-700 mb-2">Formate: .glb, .gltf, .obj, .stl, .ply, .fbx</p>
                  {model3dUrl ? (
                    <div className="flex items-center gap-3 p-3 bg-zinc-900 rounded-xl border border-zinc-800">
                      <Box size={15} className="text-zinc-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white">3D-Datei hochgeladen</p>
                        <p className="text-xs text-zinc-600 truncate">{model3dUrl.split('/').pop()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a href={model3dUrl} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-zinc-400 hover:text-white transition-colors">Ansehen</a>
                        <button onClick={() => setModel3dUrl("")}
                          className="text-zinc-700 hover:text-red-500 transition-colors p-1">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className={`flex items-center justify-center gap-2 w-full border border-dashed rounded-xl py-5 cursor-pointer transition-colors ${
                      uploading3D ? "border-zinc-700 bg-zinc-900/50" : "border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/30"
                    }`}>
                      <input type="file" accept=".glb,.gltf,.obj,.stl,.ply,.fbx" className="hidden"
                        onChange={handle3DUpload} disabled={uploading3D} />
                      {uploading3D
                        ? <><Loader2 size={14} className="animate-spin text-zinc-500" /><span className="text-sm text-zinc-500">Hochladen...</span></>
                        : <><Upload size={14} className="text-zinc-600" /><span className="text-sm text-zinc-500">3D-Datei hochladen</span></>
                      }
                    </label>
                  )}
                </div>

                {field("Video URL", "video_url", false, "z.B. https://www.youtube.com/watch?v=...")}
              </div>

              {/* Literatur */}
              <div className={card}>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider pb-1 border-b border-zinc-800">Literatur & Quellen</h3>
                {field("Literatur", "literature", true, "z.B. Strunz, H. (2001): Mineralogische Tabellen\nhttps://link-zum-pdf.de")}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pb-8">
                <Link href={`/objects/${id}`}
                  className="px-4 py-2.5 text-sm text-zinc-400 border border-zinc-800 rounded-xl hover:bg-zinc-900 hover:text-white transition-colors">
                  Abbrechen
                </Link>
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-medium rounded-xl hover:bg-zinc-100 transition-colors disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? "Speichern..." : "Speichern"}
                </button>
              </div>

            </div>
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}