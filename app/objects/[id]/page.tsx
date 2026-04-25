"use client";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Printer, Star, Trash2, Upload } from "lucide-react";
import { supabase } from "../../lib/supabase";

type SteinObject = {
  id: string;
  title?: string;
  type?: string;
  status?: string;
  location?: string;
  region?: string;
  weight?: string;
  dimensions?: string;
  inventory_number?: string;
  scientific_name?: string;
  sketchfab_id?: string;
  description?: string;
  image?: string;
  created_at?: string;
  [key: string]: unknown;
};

export default function ObjectDetailPage() {
  const { id } = useParams();
  const [obj, setObj] = useState<SteinObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState<{ url: string; main: boolean; id: number }[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchObject = async () => {
      const { data } = await supabase
        .from("objects")
        .select("*")
        .eq("inventory_number", id)
        .single();
      if (data) {
        setObj(data);
        if (data.image) {
          setImages([{ url: data.image, main: true, id: 1 }]);
        }
      }
      setLoading(false);
    };

    fetchObject();
  }, [id]);

  const uploadImage = async (file: File) => {
    setUploading(true);
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from("object-images")
      .upload(fileName, file, { upsert: true });
    if (!error && data) {
      const { data: urlData } = supabase.storage
        .from("object-images")
        .getPublicUrl(fileName);
      const newImg = { url: urlData.publicUrl, main: images.length === 0, id: Date.now() };
      setImages(prev => [...prev, newImg]);
      if (images.length === 0) {
        await supabase.from("objects").update({ image: urlData.publicUrl }).eq("inventory_number", id);
      }
    }
    setUploading(false);
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) await uploadImage(file);
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadImage(file);
  };

  const setMainImage = async (imgId: number, url: string) => {
    setImages(imgs => imgs.map(img => ({ ...img, main: img.id === imgId })));
    await supabase.from("objects").update({ image: url }).eq("inventory_number", id);
  };

  const removeImage = (imgId: number) => {
    setImages(imgs => imgs.filter(img => img.id !== imgId));
  };

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 flex items-center justify-center">
        <p className="text-gray-400">Lade Objekt...</p>
      </main>
    </div>
  );

  if (!obj) return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <p className="text-gray-500">Objekt nicht gefunden.</p>
      </main>
    </div>
  );

  const mainImage = images.find(img => img.main) || images[0];
  const publicUrl = `https://steinwiki.de/museum/${obj.inventory_number}`;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/objects" className="text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{obj.title}</h2>
            <p className="text-gray-500 mt-0.5 font-mono text-sm">{obj.inventory_number}</p>
          </div>
          <Link href={`/museum/${obj.inventory_number}`}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            <ExternalLink size={15} />
            Im Museum ansehen
          </Link>
          <Link href={`/objects/${obj.inventory_number}/label`}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            <Printer size={15} />
            Etikett drucken
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left */}
          <div className="col-span-1 space-y-4">
            {/* Main image */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {mainImage ? (
                <img src={mainImage.url} alt={obj.title} className="w-full h-56 object-cover" />
              ) : (
                <div className="w-full h-56 bg-gray-100 flex items-center justify-center text-gray-300 text-sm">
                  Kein Bild
                </div>
              )}
            </div>

            {/* Gallery */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">Galerie</h3>
                <span className="text-xs text-gray-400">{images.length} Bild{images.length !== 1 ? "er" : ""}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {images.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.url}
                      alt=""
                      className={`w-full h-16 object-cover rounded-lg cursor-pointer transition-all ${img.main ? "ring-2 ring-[#1a1a2e]" : "opacity-70 hover:opacity-100"}`}
                      onClick={() => setMainImage(img.id, img.url)}
                    />
                    {img.main && (
                      <div className="absolute top-1 left-1">
                        <Star size={10} className="text-yellow-400 fill-yellow-400" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                      {!img.main && (
                        <button onClick={() => setMainImage(img.id, img.url)} className="bg-white/90 text-gray-700 p-1 rounded">
                          <Star size={10} />
                        </button>
                      )}
                      <button onClick={() => removeImage(img.id)} className="bg-white/90 text-red-500 p-1 rounded">
                        <Trash2 size={10} />
                      </button>
                    </div>
                  </div>
                ))}
                <label className="w-full h-16 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center cursor-pointer hover:border-gray-300">
                  {uploading ? <span className="text-xs text-gray-400">...</span> : <Upload size={14} className="text-gray-300" />}
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileInput} />
                </label>
              </div>
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                className={`border-2 border-dashed rounded-lg p-3 text-center transition-colors ${dragOver ? "border-[#1a1a2e] bg-blue-50" : "border-gray-200"}`}
              >
                <p className="text-xs text-gray-400">Bilder hierher ziehen</p>
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">QR-Code (Admin)</h3>
              <div className="flex justify-center mb-3">
                <QRCodeSVG value={publicUrl} size={120} />
              </div>
              <p className="text-xs text-gray-400 text-center break-all">{publicUrl}</p>
            </div>
          </div>

          {/* Right */}
          <div className="col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Objektinformationen</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Kategorie", value: obj.type },
                  { label: "Status", value: obj.status },
                  { label: "Fundort", value: obj.location },
                  { label: "Region", value: obj.region },
                  { label: "Gewicht", value: obj.weight },
                  { label: "Maße", value: obj.dimensions },
                  { label: "Inventarnummer", value: obj.inventory_number },
                  { label: "Erfasst am", value: obj.created_at?.substring(0, 10) },
                  { label: "Wiss. Name", value: obj.scientific_name },
                  { label: "Sketchfab ID", value: obj.sketchfab_id },
                ].filter(i => i.value).map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                    <p className="text-sm font-medium text-gray-900">{value as string}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Beschreibung</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{obj.description || "Keine Beschreibung vorhanden."}</p>
            </div>

            {/* Sketchfab */}
            {obj.sketchfab_id && (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">3D-Modell</h3>
                <div className="relative w-full border border-gray-100 rounded-lg overflow-hidden" style={{ paddingBottom: "56.25%" }}>
                  <iframe
                    title={obj.title}
                    src={`https://sketchfab.com/models/${obj.sketchfab_id}/embed?autostart=0&ui_theme=dark`}
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; fullscreen; xr-spatial-tracking"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Media summary */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Medien-Übersicht</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Bilder gesamt", value: images.length, color: "text-blue-600" },
                  { label: "Hauptbild", value: images.some(i => i.main) ? "✓" : "✗", color: images.some(i => i.main) ? "text-green-600" : "text-red-500" },
                  { label: "3D / 360°", value: obj.sketchfab_id ? "✓" : "0", color: obj.sketchfab_id ? "text-green-600" : "text-gray-400" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-4">
                    <p className={`text-2xl font-bold ${color}`}>{value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}