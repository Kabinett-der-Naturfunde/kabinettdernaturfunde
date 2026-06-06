"use client";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import AdminGuard from "../../components/AdminGuard";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import {
  ArrowLeft, ExternalLink, Printer, Star, Trash2, Upload,
  Pencil, MapPin, Gem, FlaskConical, DollarSign, BookOpen,
  Box, ImageIcon, FileText, History, Share2, Download, Maximize2,
  Layers, Hash, Scissors
} from "lucide-react";
import { supabase } from "../../lib/supabase";

type SteinObject = {
  id: string;
  title?: string;
  type?: string;
  status?: string;
  location?: string;
  region?: string;
  land?: string;
  gps?: string;
  weight?: string;
  dimensions?: string;
  inventory_number?: string;
  scientific_name?: string;
  sketchfab_id?: string;
  model_3d_url?: string;
  description?: string;
  image?: string;
  created_at?: string;
  estimated_value?: number;
  market_value?: number;
  rarity?: string;
  condition?: string;
  mohs_hardness?: string;
  density?: string;
  color?: string;
  literature?: string;
  video_url?: string;
  gruppe?: string;
  [key: string]: unknown;
};

const SECTIONS = [
  { id: "overview", label: "Übersicht", icon: Gem },
  { id: "media", label: "Bilder & Medien", icon: ImageIcon },
  { id: "model3d", label: "3D-Modell", icon: Box },
  { id: "location", label: "Fundort & Karte", icon: MapPin },
  { id: "science", label: "Wissenschaft", icon: FlaskConical },
  { id: "value", label: "Wert & Seltenheit", icon: DollarSign },
  { id: "literature", label: "Literatur & Quellen", icon: BookOpen },
  { id: "history", label: "Historie & Notizen", icon: History },
];

export default function ObjectDetailPage() {
  const { id } = useParams();
  const [obj, setObj] = useState<SteinObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState<{ url: string; main: boolean; id: number }[]>([]);
  const [activeSection, setActiveSection] = useState("overview");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mainExpanded, setMainExpanded] = useState(false);

  useEffect(() => {
    const fetchObject = async () => {
      const { data } = await supabase.from("objects").select("*").eq("inventory_number", id).single();
      if (data) {
        setObj(data);
        const { data: imgs } = await supabase.from("object_images").select("*").eq("inventory_number", id).order("created_at");
        if (imgs && imgs.length > 0) {
          setImages(imgs.map(img => ({ url: img.url, main: img.is_main, id: img.id })));
        } else if (data.image) {
          const { data: inserted } = await supabase.from("object_images")
            .insert({ inventory_number: id, url: data.image, is_main: true }).select().single();
          if (inserted) setImages([{ url: inserted.url, main: true, id: inserted.id }]);
        }
      }
      setLoading(false);
    };
    fetchObject();
  }, [id]);

  // Scroll-spy: highlight the nav item for whichever section is in view
  useEffect(() => {
    const ids = ["overview", "media", "model3d", "location", "science", "value", "literature", "history"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.5, 1] }
    );
    ids.forEach((sid) => {
      const el = document.getElementById(sid);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [obj]);

  const uploadImage = async (file: File) => {
    setUploading(true);
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage.from("object-images").upload(fileName, file, { upsert: true });
    if (!error && data) {
      const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
      const isFirst = images.length === 0;
      const { data: inserted } = await supabase.from("object_images")
        .insert({ inventory_number: id, url: urlData.publicUrl, is_main: isFirst }).select().single();
      if (inserted) {
        setImages(prev => [...prev, { url: inserted.url, main: inserted.is_main, id: inserted.id }]);
        if (isFirst) await supabase.from("objects").update({ image: urlData.publicUrl }).eq("inventory_number", id);
      }
    }
    setUploading(false);
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    for (const file of Array.from(e.dataTransfer.files)) await uploadImage(file);
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    for (const file of Array.from(e.target.files || [])) await uploadImage(file);
  };

  const setMainImage = async (imgId: number, url: string) => {
    setImages(imgs => imgs.map(img => ({ ...img, main: img.id === imgId })));
    await supabase.from("object_images").update({ is_main: false }).eq("inventory_number", id);
    await supabase.from("object_images").update({ is_main: true }).eq("id", imgId);
    await supabase.from("objects").update({ image: url }).eq("inventory_number", id);
  };

  const removeImage = async (imgId: number) => {
    setImages(imgs => imgs.filter(img => img.id !== imgId));
    await supabase.from("object_images").delete().eq("id", imgId);
  };

  if (loading) return (
    <div className="flex h-screen bg-black">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin" />
          <p className="text-zinc-600 text-sm">Lade Objekt...</p>
        </div>
      </main>
    </div>
  );

  if (!obj) return (
    <div className="flex h-screen bg-black">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-zinc-600">Objekt nicht gefunden.</p>
      </main>
    </div>
  );

  const mainImage = images.find(img => img.main) || images[0];
  const publicUrl = `https://steinwiki-admin.vercel.app/museum/${obj.inventory_number}`;
  const card = "bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl";

  // Show value or em-dash if empty
  const DASH = "—";
  const val = (x: unknown): string => (x === null || x === undefined || x === "" ? DASH : String(x));

  // Rarity → 1–5 star score
  const rarityOrder = ["Häufig", "Gelegentlich", "Selten", "Sehr selten", "Extrem selten"];
  const rarityScore = obj.rarity ? rarityOrder.indexOf(obj.rarity) + 1 : 0;

  // GPS formatted as "lat° N, lng° E"
  let gpsFormatted = DASH;
  if (obj.gps && obj.gps.includes(",")) {
    const [la, ln] = obj.gps.split(",").map(s => s.trim());
    if (la && ln) gpsFormatted = `${la}° N, ${ln}° E`;
  }

  const StarRating = ({ score, max = 5 }: { score: number; max?: number }) => (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} size={12} className={i < score ? "fill-[#c9a84c] text-[#c9a84c]" : "text-zinc-700"} />
      ))}
    </span>
  );

  // Generate and download a clean PDF datasheet for this object
  const downloadPDF = async () => {
    if (!obj) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = 210;
    const margin = 18;
    let y = margin;
    const gold: [number, number, number] = [201, 168, 76];

    doc.setFillColor(15, 15, 15);
    doc.rect(0, 0, pageW, 32, "F");
    doc.setTextColor(gold[0], gold[1], gold[2]);
    doc.setFontSize(9);
    doc.text("STEINWIKI - DIGITALES NATURKUNDE KABINETT", margin, 13);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text(String(obj.title || "Objekt"), margin, 23);
    doc.setTextColor(160, 160, 160);
    doc.setFontSize(10);
    doc.text([obj.type, obj.inventory_number].filter(Boolean).join("  -  "), margin, 29);
    y = 44;

    const section = (heading: string, rows: [string, string][]) => {
      const visible = rows.filter(([, vv]) => vv && vv !== DASH);
      if (visible.length === 0) return;
      if (y > 260) { doc.addPage(); y = margin; }
      doc.setTextColor(gold[0], gold[1], gold[2]);
      doc.setFontSize(11);
      doc.text(heading, margin, y);
      y += 2;
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y, pageW - margin, y);
      y += 6;
      doc.setFontSize(9);
      visible.forEach(([label, value]) => {
        if (y > 280) { doc.addPage(); y = margin; }
        doc.setTextColor(110, 110, 110);
        doc.text(label, margin, y);
        doc.setTextColor(30, 30, 30);
        const ls = doc.splitTextToSize(String(value), pageW - margin - 70);
        doc.text(ls, margin + 55, y);
        y += Math.max(6, ls.length * 5);
      });
      y += 6;
    };

    if (obj.description) {
      doc.setTextColor(gold[0], gold[1], gold[2]); doc.setFontSize(11); doc.text("Kurzbeschreibung", margin, y); y += 2;
      doc.setDrawColor(220, 220, 220); doc.line(margin, y, pageW - margin, y); y += 6;
      doc.setTextColor(30, 30, 30); doc.setFontSize(9);
      const dl = doc.splitTextToSize(obj.description, pageW - margin * 2);
      doc.text(dl, margin, y); y += dl.length * 5 + 6;
    }

    section("Klassifikation", [
      ["Reich", val(obj.taxon_reich)], ["Stamm", val(obj.taxon_stamm)],
      ["Klasse", val(obj.taxon_klasse)], ["Ordnung", val(obj.taxon_ordnung)],
      ["Familie", val(obj.taxon_familie)], ["Gattung", val(obj.taxon_gattung)],
      ["Art", obj.taxon_art ? String(obj.taxon_art) : (obj.scientific_name || DASH)],
    ]);
    section("Geologische Daten", [
      ["Zeitalter", val(obj.geological_era)], ["Epoche / Stufe", val(obj.epoch_stage)],
      ["Alter", val(obj.age_text)], ["Gestein", val(obj.rock_type)],
      ["Entstehungsraum", val(obj.formation_environment)], ["Lagerstaette", val(obj.deposit)],
    ]);
    section("Physikalische Eigenschaften", [
      ["Durchmesser", val(obj.diameter)], ["Dicke", val(obj.thickness)],
      ["Gewicht", val(obj.weight)], ["Farbe", val(obj.color)],
      ["Erhaltung", val(obj.preservation || obj.condition)], ["Oberflaeche", val(obj.surface)],
      ["Besonderheiten", val(obj.special_features)],
    ]);
    section("Fundort", [
      ["Ort", val(obj.location)], ["Region", val(obj.region)],
      ["Land", val(obj.land)], ["GPS", gpsFormatted],
    ]);
    section("Wert & Seltenheit", [
      ["Schaetzwert", obj.estimated_value ? `EUR ${Number(obj.estimated_value).toLocaleString("de-DE")}` : DASH],
      ["Marktwert", obj.market_value ? `EUR ${Number(obj.market_value).toLocaleString("de-DE")}` : DASH],
      ["Seltenheit", obj.rarity ? `${rarityScore}/5 (${obj.rarity})` : DASH],
    ]);
    section("Sammlungsinformationen", [
      ["Kategorie", val(obj.type)], ["Inventarnummer", val(obj.inventory_number)],
      ["Zustand", val(obj.condition)], ["Erfasst von", val(obj.recorded_by)],
      ["Erfasst am", obj.created_at ? new Date(obj.created_at).toLocaleDateString("de-DE") : DASH],
    ]);

    if (obj.literature) {
      if (y > 250) { doc.addPage(); y = margin; }
      doc.setTextColor(gold[0], gold[1], gold[2]); doc.setFontSize(11); doc.text("Literatur & Quellen", margin, y); y += 2;
      doc.setDrawColor(220, 220, 220); doc.line(margin, y, pageW - margin, y); y += 6;
      doc.setTextColor(30, 30, 30); doc.setFontSize(9);
      obj.literature.split("\n").filter(Boolean).forEach(line => {
        if (y > 285) { doc.addPage(); y = margin; }
        const ll = doc.splitTextToSize("- " + line.trim(), pageW - margin * 2);
        doc.text(ll, margin, y); y += ll.length * 5 + 1;
      });
    }

    doc.save(`${obj.inventory_number || "objekt"}.pdf`);
  };

  return (
    <AdminGuard>
      <div className="flex h-screen bg-black overflow-hidden">
        <Sidebar />

        {/* Object sub-navigation sidebar */}
        <div className="hidden xl:flex w-48 flex-col shrink-0 border-r border-zinc-900 bg-[#080808] overflow-y-auto">
          <div className="p-4 border-b border-zinc-900">
            <Link href="/objects" className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs">
              <ArrowLeft size={13} /> Zurück
            </Link>
          </div>

          <div className="px-3 py-3">
            <p className="text-xs text-zinc-700 uppercase tracking-wider px-2 mb-2">Objekt</p>
            <nav className="space-y-0.5">
              {SECTIONS.map(({ id: sid, label, icon: Icon }) => (
                <button key={sid} onClick={() => {
                    setActiveSection(sid);
                    document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs transition-all text-left ${
                    activeSection === sid
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-500 hover:text-white hover:bg-zinc-900"
                  }`}>
                  <Icon size={13} className={activeSection === sid ? "text-[#c9a84c]" : "text-zinc-600"} />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div className="px-3 py-3 border-t border-zinc-900 mt-auto">
            <p className="text-xs text-zinc-700 uppercase tracking-wider px-2 mb-2">Aktionen</p>
            <div className="space-y-0.5">
              {[
                { label: "PDF-Export", icon: Download, onClick: () => downloadPDF() },
                { label: "Etikett drucken", icon: Printer, href: `/objects/${obj.inventory_number}/label` },
                { label: "Objekt bearbeiten", icon: Pencil, href: `/objects/${obj.inventory_number}/edit` },
                { label: "Teilen", icon: Share2, onClick: async () => {
                    try {
                      if (navigator.share) {
                        await navigator.share({ title: obj.title, url: publicUrl });
                      } else {
                        await navigator.clipboard.writeText(publicUrl);
                        alert("Link kopiert:\n" + publicUrl);
                      }
                    } catch { /* user cancelled */ }
                  }
                },
              ].map(({ label, icon: Icon, href, onClick }) => (
                href ? (
                  <Link key={label} href={href}
                    className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all">
                    <Icon size={13} className="text-zinc-600" />
                    {label}
                  </Link>
                ) : (
                  <button key={label} onClick={onClick}
                    className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all text-left">
                    <Icon size={13} className="text-zinc-600" />
                    {label}
                  </button>
                )
              ))}
            </div>
          </div>

          {/* Inventory info */}
          <div className="px-4 py-4 border-t border-zinc-900">
            <p className="text-xs text-zinc-700 mb-1">Inventarnummer</p>
            <p className="text-sm font-bold text-white font-mono">{obj.inventory_number}</p>
            <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${
              obj.status === "Veröffentlicht" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
            }`}>{obj.status || "–"}</span>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-700">Zugriff</span>
                <span className="text-zinc-500">Öffentlich</span>
              </div>
              {obj.created_at && (
                <div className="flex justify-between">
                  <span className="text-zinc-700">Hinzugefügt</span>
                  <span className="text-zinc-500">{obj.created_at.substring(0, 10)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-6 max-w-[1400px]">

            {/* Mobile back + header */}
            <div className="flex flex-wrap items-start gap-3 mb-5 pt-14 lg:pt-0">
              <Link href="/objects" className="xl:hidden text-zinc-500 hover:text-white transition-colors mt-1">
                <ArrowLeft size={18} />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-semibold text-white tracking-tight truncate">{obj.title}</h1>
                  {obj.type && (
                    <span className="text-xs bg-zinc-800 text-zinc-400 px-2.5 py-1 rounded-full shrink-0">{obj.type}</span>
                  )}
                </div>
                {obj.scientific_name && (
                  <p className="text-sm text-zinc-500 mt-1 italic">{obj.scientific_name}</p>
                )}
                {(obj.gruppe || obj.created_at) && (
                  <p className="text-xs text-zinc-600 mt-0.5">
                    {obj.gruppe}{obj.gruppe && obj.created_at ? " · " : ""}
                    {obj.created_at ? obj.created_at.substring(0, 10) : ""}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <Link href={`/museum/${obj.inventory_number}`}
                  className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-3 py-2 rounded-xl text-sm hover:bg-zinc-800 transition-colors">
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Museum</span>
                </Link>
                <Link href={`/objects/${obj.inventory_number}/label`}
                  className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-3 py-2 rounded-xl text-sm hover:bg-zinc-800 transition-colors">
                  <Printer size={13} />
                  <span className="hidden sm:inline">Etikett</span>
                </Link>
                <Link href={`/objects/${obj.inventory_number}/edit`}
                  className="flex items-center gap-1.5 bg-white text-black px-3 py-2 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-colors">
                  <Pencil size={13} />
                  <span className="hidden sm:inline">Bearbeiten</span>
                </Link>
              </div>
            </div>

            {activeSection === "overview" && (
            <div>
            {/* 3-column grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

              {/* ═══ LEFT ZONE (image + center + data tables) ═══ */}
              <div className="lg:col-span-9 space-y-4">

                {/* Top: image+thumbs | description+classification */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                  {/* Image + Gallery */}
                  <div className="lg:col-span-7 space-y-4">

                {/* Main image */}
                <div id="media" className={`${card} overflow-hidden relative group scroll-mt-6`}>
                  {mainImage ? (
                    <>
                      <img src={mainImage.url} alt={obj.title}
                        className="w-full h-64 object-cover" />
                      <button onClick={() => setMainExpanded(true)}
                        className="absolute top-3 right-3 bg-black/60 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-64 flex flex-col items-center justify-center gap-3 bg-zinc-900">
                      <Gem size={32} className="text-zinc-700" />
                      <p className="text-xs text-zinc-600">Kein Bild vorhanden</p>
                    </div>
                  )}
                </div>

                {/* Gallery thumbnails */}
                <div className={`${card} p-4`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white">Galerie</h3>
                    <span className="text-xs text-zinc-600">{images.length} Bild{images.length !== 1 ? "er" : ""}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {images.map((img) => (
                      <div key={img.id} className="relative group/thumb">
                        <img src={img.url} alt=""
                          className={`w-full h-14 object-cover rounded-lg cursor-pointer transition-all ${
                            img.main ? "ring-2 ring-white" : "opacity-50 hover:opacity-100"
                          }`}
                          onClick={() => setMainImage(img.id, img.url)} />
                        {img.main && (
                          <div className="absolute top-1 left-1">
                            <Star size={8} className="text-yellow-400 fill-yellow-400" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                          {!img.main && (
                            <button onClick={() => setMainImage(img.id, img.url)} className="bg-white/20 backdrop-blur-sm text-white p-1 rounded">
                              <Star size={8} />
                            </button>
                          )}
                          <button onClick={() => removeImage(img.id)} className="bg-red-500/80 text-white p-1 rounded">
                            <Trash2 size={8} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <label className="w-full h-14 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center cursor-pointer hover:border-zinc-500 transition-colors">
                      {uploading ? (
                        <div className="w-4 h-4 border border-zinc-600 border-t-zinc-400 rounded-full animate-spin" />
                      ) : (
                        <Upload size={12} className="text-zinc-600" />
                      )}
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileInput} />
                    </label>
                  </div>
                  <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleFileDrop}
                    className={`border border-dashed rounded-xl p-3 text-center transition-colors ${
                      dragOver ? "border-zinc-500 bg-zinc-900" : "border-zinc-800"
                    }`}>
                    <p className="text-xs text-zinc-700">Bilder hierher ziehen</p>
                  </div>
                </div>

                {/* QR Code */}
                <div className={`${card} p-4`}>
                  <h3 className="text-sm font-semibold text-white mb-3">QR-Code</h3>
                  <div className="flex justify-center mb-3 bg-white rounded-xl p-3">
                    <QRCodeSVG value={publicUrl} size={100} />
                  </div>
                  <p className="text-xs text-zinc-700 text-center break-all">{publicUrl}</p>
                </div>
              </div>

              {/* ── CENTER: Info panels ── */}
              <div className="lg:col-span-5 space-y-4">

                {/* Kurzbeschreibung */}
                <div id="overview" className={`${card} p-5 scroll-mt-6`}>
                  <h3 className="text-sm font-semibold text-white mb-3">Kurzbeschreibung</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {obj.description || DASH}
                  </p>
                </div>

                {/* Klassifikation */}
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Klassifikation</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: "Reich:", value: val(obj.taxon_reich) },
                      { label: "Stamm:", value: val(obj.taxon_stamm) },
                      { label: "Klasse:", value: val(obj.taxon_klasse) },
                      { label: "Ordnung:", value: val(obj.taxon_ordnung) },
                      { label: "Familie:", value: val(obj.taxon_familie) },
                      { label: "Gattung:", value: val(obj.taxon_gattung) },
                      { label: "Art:", value: obj.taxon_art ? String(obj.taxon_art) : (obj.scientific_name || DASH) },
                    ].map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[90px_1fr] gap-3">
                        <span className="text-xs text-zinc-500">{label}</span>
                        <span className="text-xs text-zinc-200">{value}</span>
                      </div>
                    ))}
                  </div>
                  <button className="mt-4 w-full text-xs text-center border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg py-2 transition-colors">
                    Taxonomie anzeigen
                  </button>
                </div>
                </div>
                </div>
              </div>

              {/* ── RIGHT: Location, Value, 3D, Quickinfo ── */}
              <div className="lg:col-span-3 space-y-4">
                {/* Fundort */}
                <div id="location" className={`${card} p-5 scroll-mt-6`}>
                  <h3 className="text-sm font-semibold text-white mb-3">Fundort</h3>
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2">
                      <MapPin size={13} className="text-[#c9a84c] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-zinc-200">{val(obj.location)}</p>
                        {obj.region && <p className="text-xs text-zinc-500">{obj.region}</p>}
                        {obj.land && <p className="text-xs text-zinc-500">{obj.land}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="shrink-0"><circle cx="12" cy="12" r="10" stroke="#71717a" strokeWidth="1.6"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" stroke="#71717a" strokeWidth="1.2"/></svg>
                      <p className="text-xs text-zinc-400">{gpsFormatted}</p>
                    </div>
                  </div>
                  <Link href="/atlas"
                    className="mt-4 block text-xs text-center bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg py-2 transition-colors">
                    In Karte anzeigen
                  </Link>
                </div>

                {/* Wert & Seltenheit */}
                <div id="value" className={`${card} p-5 scroll-mt-6`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Wert & Seltenheit</h3>
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs text-zinc-500">Schätzwert (EUR)</span>
                      <span className="text-xs text-zinc-200">{obj.estimated_value ? `€ ${Number(obj.estimated_value).toLocaleString("de-DE")}` : DASH}</span>
                    </div>
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs text-zinc-500">Marktwert (EUR)</span>
                      <span className="text-xs text-zinc-200">{obj.market_value ? `€ ${Number(obj.market_value).toLocaleString("de-DE")}` : DASH}</span>
                    </div>
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs text-zinc-500">Durchschnittswert pro Objekt</span>
                      <span className="text-xs text-zinc-200">
                        {obj.estimated_value && obj.market_value
                          ? `€ ${Math.round((Number(obj.estimated_value) + Number(obj.market_value)) / 2).toLocaleString("de-DE")}`
                          : DASH}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs text-zinc-500">Seltenheit</span>
                      <span className="text-xs text-zinc-200">
                        {rarityScore > 0
                          ? <span className="inline-flex items-center gap-1.5"><StarRating score={rarityScore} /><span className="text-zinc-500">({rarityScore}/5)</span></span>
                          : DASH}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-xs text-zinc-500">Häufigkeit</span>
                      <span className="text-xs text-zinc-200">{val(obj.rarity)}</span>
                    </div>
                  </div>
                </div>

                {/* 3D Model */}
                {(obj.sketchfab_id || obj.model_3d_url) && (
                  <div id="model3d" className={`${card} p-5 scroll-mt-6`}>
                    <h3 className="text-sm font-semibold text-white mb-3">3D-Modell</h3>
                    {obj.sketchfab_id && (
                      <div className="relative w-full rounded-xl overflow-hidden" style={{ paddingBottom: "56.25%" }}>
                        <iframe
                          title={obj.title}
                          src={`https://sketchfab.com/models/${obj.sketchfab_id}/embed?autostart=0&ui_theme=dark`}
                          className="absolute inset-0 w-full h-full"
                          allow="autoplay; fullscreen; xr-spatial-tracking"
                          allowFullScreen
                        />
                      </div>
                    )}
                    {obj.model_3d_url && !obj.sketchfab_id && (
                      <a href={obj.model_3d_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm">
                        <Box size={14} /> 3D-Modell öffnen
                      </a>
                    )}
                  </div>
                )}

                {/* Schnellinfos */}
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Schnellinfos</h3>
                  <div className="space-y-2.5">
                    {[
                      { icon: Gem, label: "Mohs-Härte", value: val(obj.mohs_hardness) },
                      { icon: Layers, label: "Dichte", value: obj.density ? `${obj.density} g/cm³` : DASH },
                      { icon: MapPin, label: "Fundtyp", value: val(obj.find_type) === DASH ? "Einzelfund" : String(obj.find_type) },
                      { icon: Hash, label: "Anzahl", value: val(obj.quantity) === DASH ? "1" : String(obj.quantity) },
                      { icon: Scissors, label: "Präparation", value: val(obj.preparation) === DASH ? "Unpräpariert" : String(obj.preparation) },
                      { icon: Star, label: "Sammlungswert", value: <StarRating score={obj.collection_value ? Number(obj.collection_value) : 0} /> },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-xs text-zinc-500">
                          <Icon size={13} className="text-zinc-600" /> {label}
                        </span>
                        <span className="text-xs text-zinc-200">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Data tables row: Geologisch | Physikalisch | Sammlung ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">

                {/* Geologische Daten */}
                <div id="science" className={`${card} p-5 scroll-mt-6`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Geologische Daten</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: "Geologisches Zeitalter", value: val(obj.geological_era) },
                      { label: "Epoche / Stufe", value: val(obj.epoch_stage) },
                      { label: "Alter", value: val(obj.age_text) },
                      { label: "Gestein", value: val(obj.rock_type) },
                      { label: "Entstehungsraum", value: val(obj.formation_environment) },
                      { label: "Lagerstätte", value: val(obj.deposit) },
                    ].map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[140px_1fr] gap-3">
                        <span className="text-xs text-zinc-500">{label}</span>
                        <span className="text-xs text-zinc-200">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Physikalische Eigenschaften */}
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Physikalische Eigenschaften</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: "Durchmesser", value: val(obj.diameter) },
                      { label: "Dicke", value: val(obj.thickness) },
                      { label: "Gewicht", value: val(obj.weight) },
                      { label: "Farbe", value: val(obj.color) },
                      { label: "Erhaltung", value: val(obj.preservation || obj.condition) },
                      { label: "Oberfläche", value: val(obj.surface) },
                      { label: "Besonderheiten", value: val(obj.special_features) },
                    ].map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[120px_1fr] gap-3">
                        <span className="text-xs text-zinc-500">{label}</span>
                        <span className="text-xs text-zinc-200">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sammlungsinformationen */}
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-4">Sammlungsinformationen</h3>
                  <div className="space-y-2.5">
                    {[
                      { label: "Kategorie", value: val(obj.type) },
                      { label: "Sammlung", value: val(obj.collection) === DASH ? "Hauptsammlung" : String(obj.collection) },
                      { label: "Inventarnummer", value: val(obj.inventory_number) },
                      { label: "Zustand", value: val(obj.condition) },
                      { label: "Erfasst von", value: val(obj.recorded_by) },
                      { label: "Erfasst am", value: obj.created_at ? new Date(obj.created_at).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }) : DASH },
                    ].map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[120px_1fr] gap-3">
                        <span className="text-xs text-zinc-500">{label}</span>
                        <span className="text-xs text-zinc-200">{value}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-[120px_1fr] gap-3">
                      <span className="text-xs text-zinc-500">Sichtbarkeit</span>
                      <span className="text-xs text-zinc-200 inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {val(obj.visibility) === DASH ? (obj.status === "Veröffentlicht" ? "Öffentlich" : "Öffentlich") : String(obj.visibility)}
                      </span>
                    </div>
                  </div>
                </div>
            </div>

            {/* ── Bottom row: Fundgeschichte | Wissenschaftliche Notizen | Literatur & Quellen ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">

              {/* Fundgeschichte */}
              <div className={`${card} p-5`}>
                <h3 className="text-sm font-semibold text-white mb-3">Fundgeschichte</h3>
                <div className="flex gap-4">
                  <p className="text-xs text-zinc-400 leading-relaxed flex-1">
                    {val(obj.find_history)}
                  </p>
                  {obj.find_history_image ? (
                    <img src={String(obj.find_history_image)} alt="Fundgeschichte"
                      className="w-28 h-24 object-cover rounded-xl shrink-0" />
                  ) : null}
                </div>
              </div>

              {/* Wissenschaftliche Notizen */}
              <div id="history" className={`${card} p-5 scroll-mt-6`}>
                <h3 className="text-sm font-semibold text-white mb-3">Wissenschaftliche Notizen</h3>
                <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line">
                  {val(obj.scientific_notes)}
                </p>
              </div>

              {/* Literatur & Quellen */}
              <div id="literature" className={`${card} p-5 flex flex-col scroll-mt-6`}>
                <h3 className="text-sm font-semibold text-white mb-3">Literatur & Quellen</h3>
                <div className="space-y-2 flex-1">
                  {obj.literature
                    ? obj.literature.split("\n").filter(Boolean).map((line, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-zinc-600 mt-0.5 shrink-0">•</span>
                          {line.trim().startsWith("http") ? (
                            <a href={line.trim()} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-zinc-400 hover:text-white transition-colors break-all leading-relaxed">
                              {line.trim()}
                            </a>
                          ) : (
                            <p className="text-xs text-zinc-400 leading-relaxed">{line.trim()}</p>
                          )}
                        </div>
                      ))
                    : <p className="text-xs text-zinc-400">{DASH}</p>
                  }
                </div>
                {obj.literature && (
                  <button className="mt-4 self-start text-xs border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg px-4 py-2 transition-colors">
                    Alle Quellen anzeigen
                  </button>
                )}
              </div>
            </div>
            </div>
            )}

            {/* ── Single-card views (one section at a time) ── */}
            {activeSection !== "overview" && (
            <div className="max-w-4xl">

              {/* Bilder & Medien */}
              {activeSection === "media" && (
                <div className="space-y-4">
                  <div className={`${card} overflow-hidden relative group`} style={{ background: "#0a0a0a" }}>
                    {mainImage ? (
                      <>
                        <div className="w-full h-[420px] flex items-center justify-center p-6">
                          <img src={mainImage.url} alt={obj.title} className="max-w-full max-h-full object-contain" />
                        </div>
                        <button onClick={() => setMainExpanded(true)}
                          className="absolute top-3 right-3 bg-black/40 hover:bg-black/70 text-zinc-300 hover:text-white p-2 rounded-lg border border-zinc-700/60 transition-colors">
                          <Maximize2 size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="w-full h-[420px] flex flex-col items-center justify-center gap-3">
                        <Gem size={32} className="text-zinc-700" />
                        <p className="text-xs text-zinc-600">Kein Bild vorhanden</p>
                      </div>
                    )}
                  </div>
                  <div className={`${card} p-5`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-white">Galerie</h3>
                      <span className="text-xs text-zinc-600">{images.length} Bild{images.length !== 1 ? "er" : ""}</span>
                    </div>
                    <div className="grid grid-cols-6 gap-2 mb-3">
                      {images.map((img) => (
                        <div key={img.id} className="relative group/thumb">
                          <img src={img.url} alt=""
                            className={`w-full h-16 object-cover rounded-lg cursor-pointer transition-all ${
                              img.main ? "ring-2 ring-[#c9a84c]" : "opacity-60 hover:opacity-100"
                            }`}
                            onClick={() => setMainImage(img.id, img.url)} />
                          {img.main && (
                            <div className="absolute top-1 left-1">
                              <Star size={9} className="text-[#c9a84c] fill-[#c9a84c]" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1">
                            {!img.main && (
                              <button onClick={() => setMainImage(img.id, img.url)} className="bg-white/20 backdrop-blur-sm text-white p-1 rounded">
                                <Star size={9} />
                              </button>
                            )}
                            <button onClick={() => removeImage(img.id)} className="bg-red-500/80 text-white p-1 rounded">
                              <Trash2 size={9} />
                            </button>
                          </div>
                        </div>
                      ))}
                      <label className="w-full h-16 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center cursor-pointer hover:border-zinc-500 transition-colors">
                        {uploading ? (
                          <div className="w-4 h-4 border border-zinc-600 border-t-zinc-400 rounded-full animate-spin" />
                        ) : (
                          <Upload size={13} className="text-zinc-600" />
                        )}
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileInput} />
                      </label>
                    </div>
                    <div
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleFileDrop}
                      className={`border border-dashed rounded-xl p-4 text-center transition-colors ${
                        dragOver ? "border-zinc-500 bg-zinc-900" : "border-zinc-800"
                      }`}>
                      <p className="text-xs text-zinc-700">Bilder hierher ziehen oder klicken</p>
                    </div>
                  </div>
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-3">QR-Code</h3>
                    <div className="flex justify-center mb-3 bg-white rounded-xl p-4 w-fit mx-auto">
                      <QRCodeSVG value={publicUrl} size={120} />
                    </div>
                    <p className="text-xs text-zinc-700 text-center break-all">{publicUrl}</p>
                  </div>
                </div>
              )}

              {/* 3D-Modell */}
              {activeSection === "model3d" && (
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-3">3D-Modell</h3>
                  {obj.sketchfab_id ? (
                    <div className="relative w-full rounded-xl overflow-hidden" style={{ paddingBottom: "56.25%" }}>
                      <iframe
                        title={obj.title}
                        src={`https://sketchfab.com/models/${obj.sketchfab_id}/embed?autostart=0&ui_theme=dark`}
                        className="absolute inset-0 w-full h-full"
                        allow="autoplay; fullscreen; xr-spatial-tracking"
                        allowFullScreen
                      />
                    </div>
                  ) : obj.model_3d_url ? (
                    <a href={obj.model_3d_url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm">
                      <Box size={14} /> 3D-Modell öffnen
                    </a>
                  ) : (
                    <p className="text-xs text-zinc-500">{DASH}</p>
                  )}
                </div>
              )}

              {/* Fundort & Karte */}
              {activeSection === "location" && (
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-3">Fundort</h3>
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2">
                      <MapPin size={13} className="text-[#c9a84c] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-zinc-200">{val(obj.location)}</p>
                        {obj.region && <p className="text-xs text-zinc-500">{obj.region}</p>}
                        {obj.land && <p className="text-xs text-zinc-500">{obj.land}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="shrink-0"><circle cx="12" cy="12" r="10" stroke="#71717a" strokeWidth="1.6"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" stroke="#71717a" strokeWidth="1.2"/></svg>
                      <p className="text-xs text-zinc-400">{gpsFormatted}</p>
                    </div>
                  </div>
                  <Link href="/atlas"
                    className="mt-4 inline-block text-xs text-center bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg px-4 py-2 transition-colors">
                    In Karte anzeigen
                  </Link>
                </div>
              )}

              {/* Wissenschaft */}
              {activeSection === "science" && (
                <div className="space-y-4">
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-4">Geologische Daten</h3>
                    <div className="space-y-2.5">
                      {[
                        { label: "Geologisches Zeitalter", value: val(obj.geological_era) },
                        { label: "Epoche / Stufe", value: val(obj.epoch_stage) },
                        { label: "Alter", value: val(obj.age_text) },
                        { label: "Gestein", value: val(obj.rock_type) },
                        { label: "Entstehungsraum", value: val(obj.formation_environment) },
                        { label: "Lagerstätte", value: val(obj.deposit) },
                      ].map(({ label, value }) => (
                        <div key={label} className="grid grid-cols-[180px_1fr] gap-3">
                          <span className="text-xs text-zinc-500">{label}</span>
                          <span className="text-xs text-zinc-200">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-4">Physikalische Eigenschaften</h3>
                    <div className="space-y-2.5">
                      {[
                        { label: "Durchmesser", value: val(obj.diameter) },
                        { label: "Dicke", value: val(obj.thickness) },
                        { label: "Gewicht", value: val(obj.weight) },
                        { label: "Farbe", value: val(obj.color) },
                        { label: "Erhaltung", value: val(obj.preservation || obj.condition) },
                        { label: "Oberfläche", value: val(obj.surface) },
                        { label: "Besonderheiten", value: val(obj.special_features) },
                      ].map(({ label, value }) => (
                        <div key={label} className="grid grid-cols-[180px_1fr] gap-3">
                          <span className="text-xs text-zinc-500">{label}</span>
                          <span className="text-xs text-zinc-200">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Wert & Seltenheit */}
              {activeSection === "value" && (
                <div className="space-y-4">
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-4">Wert & Seltenheit</h3>
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-xs text-zinc-500">Schätzwert (EUR)</span>
                        <span className="text-xs text-zinc-200">{obj.estimated_value ? `€ ${Number(obj.estimated_value).toLocaleString("de-DE")}` : DASH}</span>
                      </div>
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-xs text-zinc-500">Marktwert (EUR)</span>
                        <span className="text-xs text-zinc-200">{obj.market_value ? `€ ${Number(obj.market_value).toLocaleString("de-DE")}` : DASH}</span>
                      </div>
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-xs text-zinc-500">Durchschnittswert pro Objekt</span>
                        <span className="text-xs text-zinc-200">
                          {obj.estimated_value && obj.market_value
                            ? `€ ${Math.round((Number(obj.estimated_value) + Number(obj.market_value)) / 2).toLocaleString("de-DE")}`
                            : DASH}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-xs text-zinc-500">Seltenheit</span>
                        <span className="text-xs text-zinc-200">
                          {rarityScore > 0
                            ? <span className="inline-flex items-center gap-1.5"><StarRating score={rarityScore} /><span className="text-zinc-500">({rarityScore}/5)</span></span>
                            : DASH}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-3">
                        <span className="text-xs text-zinc-500">Häufigkeit</span>
                        <span className="text-xs text-zinc-200">{val(obj.rarity)}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-4">Schnellinfos</h3>
                    <div className="space-y-2.5">
                      {[
                        { icon: Gem, label: "Mohs-Härte", value: val(obj.mohs_hardness) },
                        { icon: Layers, label: "Dichte", value: obj.density ? `${obj.density} g/cm³` : DASH },
                        { icon: MapPin, label: "Fundtyp", value: val(obj.find_type) === DASH ? "Einzelfund" : String(obj.find_type) },
                        { icon: Hash, label: "Anzahl", value: val(obj.quantity) === DASH ? "1" : String(obj.quantity) },
                        { icon: Scissors, label: "Präparation", value: val(obj.preparation) === DASH ? "Unpräpariert" : String(obj.preparation) },
                        { icon: Star, label: "Sammlungswert", value: <StarRating score={obj.collection_value ? Number(obj.collection_value) : 0} /> },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-xs text-zinc-500">
                            <Icon size={13} className="text-zinc-600" /> {label}
                          </span>
                          <span className="text-xs text-zinc-200">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Literatur & Quellen */}
              {activeSection === "literature" && (
                <div className={`${card} p-5`}>
                  <h3 className="text-sm font-semibold text-white mb-3">Literatur & Quellen</h3>
                  <div className="space-y-2">
                    {obj.literature
                      ? obj.literature.split("\n").filter(Boolean).map((line, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-zinc-600 mt-0.5 shrink-0">•</span>
                            {line.trim().startsWith("http") ? (
                              <a href={line.trim()} target="_blank" rel="noopener noreferrer"
                                className="text-xs text-zinc-400 hover:text-white transition-colors break-all leading-relaxed">
                                {line.trim()}
                              </a>
                            ) : (
                              <p className="text-xs text-zinc-400 leading-relaxed">{line.trim()}</p>
                            )}
                          </div>
                        ))
                      : <p className="text-xs text-zinc-400">{DASH}</p>
                    }
                  </div>
                </div>
              )}

              {/* Historie & Notizen */}
              {activeSection === "history" && (
                <div className="space-y-4">
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-3">Fundgeschichte</h3>
                    <div className="flex gap-4">
                      <p className="text-xs text-zinc-400 leading-relaxed flex-1">{val(obj.find_history)}</p>
                      {obj.find_history_image ? (
                        <img src={String(obj.find_history_image)} alt="Fundgeschichte"
                          className="w-32 h-28 object-cover rounded-xl shrink-0" />
                      ) : null}
                    </div>
                  </div>
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-3">Wissenschaftliche Notizen</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line">{val(obj.scientific_notes)}</p>
                  </div>
                  <div className={`${card} p-5`}>
                    <h3 className="text-sm font-semibold text-white mb-4">Sammlungsinformationen</h3>
                    <div className="space-y-2.5">
                      {[
                        { label: "Kategorie", value: val(obj.type) },
                        { label: "Sammlung", value: val(obj.collection) === DASH ? "Hauptsammlung" : String(obj.collection) },
                        { label: "Inventarnummer", value: val(obj.inventory_number) },
                        { label: "Zustand", value: val(obj.condition) },
                        { label: "Erfasst von", value: val(obj.recorded_by) },
                        { label: "Erfasst am", value: obj.created_at ? new Date(obj.created_at).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }) : DASH },
                      ].map(({ label, value }) => (
                        <div key={label} className="grid grid-cols-[140px_1fr] gap-3">
                          <span className="text-xs text-zinc-500">{label}</span>
                          <span className="text-xs text-zinc-200">{value}</span>
                        </div>
                      ))}
                      <div className="grid grid-cols-[140px_1fr] gap-3">
                        <span className="text-xs text-zinc-500">Sichtbarkeit</span>
                        <span className="text-xs text-zinc-200 inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {val(obj.visibility) === DASH ? "Öffentlich" : String(obj.visibility)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
            )}

          </div>
        </main>
      </div>

      {/* Fullscreen image modal */}
      {mainExpanded && mainImage && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setMainExpanded(false)}>
          <img src={mainImage.url} alt={obj.title} className="max-w-full max-h-full object-contain rounded-xl" />
          <button className="absolute top-4 right-4 text-zinc-400 hover:text-white bg-zinc-900 rounded-xl p-2"
            onClick={() => setMainExpanded(false)}>
            ✕
          </button>
        </div>
      )}

    </AdminGuard>
  );
}