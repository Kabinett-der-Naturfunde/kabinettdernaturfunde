"use client";
import Sidebar from "../../components/Sidebar";
import { useState, useEffect } from "react";
import { Upload, QrCode, Search, Loader2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

const objectTypes = [
  "Mineral", "Kristall", "Meteorit", "Fossil – Tierisch",
  "Fossil – Pflanzlich", "Scherben", "Militärisches",
  "Antiquarisch", "Münzen", "Geldscheine",
];

const conditions = ["Sehr gut", "Gut", "Befriedigend", "Beschädigt", "Restauriert"];
const rarities = ["Häufig", "Gelegentlich", "Selten", "Sehr selten", "Extrem selten"];

export default function NewObjectPage() {
  const [inventoryId, setInventoryId] = useState("SW-2026-0001");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [suggestions, setSuggestions] = useState<{ id: string; label: string; description?: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiFilled, setAiFilled] = useState<string[]>([]);
  const [showDigAnimation, setShowDigAnimation] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [fundortOptions, setFundortOptions] = useState<string[]>([]);
  const [regionOptions, setRegionOptions] = useState<string[]>([]);
  const [landOptions, setLandOptions] = useState<string[]>([]);
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    type: "",
    date: "",
    medium: "",
    description: "",
    wissenschName: "",
    gruppe: "",
    mohsHaerte: "",
    farbe: "",
    dichte: "",
    ort: "",
    region: "",
    land: "",
    gps: "",
    zustand: "",
    seltenheit: "",
    wert: "",
    marktwert: "",
    sketchfabId: "",
    videoUrl: "",
    sichtbar: true,
    featured: false,
    fundstuck: false,
    image: "",
    literatur: "",
    model3dUrl: "",
  });

  useEffect(() => {
    const generateId = async () => {
      const year = new Date().getFullYear();
      const { data } = await supabase
        .from("objects")
        .select("inventory_number")
        .like("inventory_number", `SW-${year}-%`)
        .order("inventory_number", { ascending: false })
        .limit(1);

      const last = data?.[0]?.inventory_number;
      const lastNum = last ? parseInt(last.split("-")[2]) : 0;
      const next = String(lastNum + 1).padStart(4, "0");
      setInventoryId(`SW-${year}-${next}`);
    };
    generateId();

    // Load existing location values for datalist dropdowns
    const loadLocations = async () => {
      const { data: locData } = await supabase
        .from("objects")
        .select("location, region, land")
        .not("location", "is", null);
      if (locData) {
        setFundortOptions([...new Set(locData.map((d: { location: string }) => d.location).filter(Boolean))]);
        setRegionOptions([...new Set(locData.map((d: { region: string }) => d.region).filter(Boolean))]);
        setLandOptions([...new Set(locData.map((d: { land: string }) => d.land).filter(Boolean))]);
      }
    };
    loadLocations();
  }, []);

  const allTypes = [...objectTypes, ...customCategories];

  const addCategory = () => {
    if (newCategory.trim() && !allTypes.includes(newCategory.trim())) {
      setCustomCategories([...customCategories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const searchWikidata = async (query: string) => {
    if (query.length < 3) { setSuggestions([]); setShowSuggestions(false); return; }
    try {
      const res = await fetch(
        `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=de&limit=5&format=json&origin=*`
      );
      const data = await res.json();
      setSuggestions(data.search || []);
      setShowSuggestions(true);
    } catch { }
  };

  // Title is NOT overridden — user keeps their own German name
  const fetchWikidataEntity = async (id: string, label: string) => {
    setLoading(true);
    setShowSuggestions(false);
    try {
      const res = await fetch(`https://www.wikidata.org/wiki/Special:EntityData/${id}.json`);
      const data = await res.json();
      const entity = data.entities[id];
      const claims = entity.claims || {};
      const desc = entity.descriptions?.de?.value || entity.descriptions?.en?.value || "";
      const wissenschName = claims["P225"]?.[0]?.mainsnak?.datavalue?.value || "";

      const mohsRaw = claims["P2583"]?.[0]?.mainsnak?.datavalue?.value;
      const dichteRaw = claims["P2054"]?.[0]?.mainsnak?.datavalue?.value;
      const mohs = mohsRaw?.amount ? String(mohsRaw.amount).replace("+", "") : "";
      const dichte = dichteRaw?.amount ? String(dichteRaw.amount).replace("+", "") : "";

      setForm(f => ({
        ...f,
        // title intentionally NOT set — user types their own German name
        description: f.description || desc,
        wissenschName: wissenschName || f.wissenschName,
        mohsHaerte: mohs || f.mohsHaerte,
        dichte: dichte || f.dichte,
      }));

      await fetchiNaturalist(label);
      await fetchAIEstimate(label, form.type, wissenschName);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const fetchAIEstimate = async (title: string, type: string, scientific_name: string) => {
    try {
      const res = await fetch("/api/estimate-properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type, scientific_name }),
      });
      const data = await res.json();
      const filled: string[] = [];
      setForm(f => {
        const updates = { ...f };
        if (!f.mohsHaerte && data.mohs) { updates.mohsHaerte = String(data.mohs); filled.push("mohs"); }
        if (!f.dichte && data.density) { updates.dichte = String(data.density); filled.push("dichte"); }
        if (!f.farbe && data.color) { updates.farbe = data.color; filled.push("farbe"); }
        if (!f.gruppe && data.gruppe) { updates.gruppe = data.gruppe; filled.push("gruppe"); }
        if (!f.seltenheit && data.rarity) { updates.seltenheit = data.rarity; filled.push("seltenheit"); }
        if (!f.wert && data.estimated_value) { updates.wert = String(data.estimated_value); filled.push("wert"); }
        return updates;
      });
      setAiFilled(filled);
    } catch { }
  };

  const generateDescription = async () => {
    if (!form.title) return;
    setGeneratingDesc(true);
    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          type: form.type,
          scientific_name: form.wissenschName,
          location: form.ort,
          gruppe: form.gruppe,
        }),
      });
      const data = await res.json();
      if (data.description) {
        setForm(f => ({ ...f, description: data.description }));
        setAiFilled(prev => [...prev, "description"]);
      }
    } catch { }
    setGeneratingDesc(false);
  };

  const fetchiNaturalist = async (name: string) => {
    try {
      const res = await fetch(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(name)}&limit=1`);
      const data = await res.json();
      const taxon = data.results?.[0];
      if (!taxon) return;
      setForm(f => ({
        ...f,
        wissenschName: f.wissenschName || taxon.name || "",
        gruppe: f.gruppe || taxon.iconic_taxon_name || "",
        description: f.description || taxon.wikipedia_summary || "",
        type: f.type || (
          taxon.iconic_taxon_name === "Animalia" ? "Fossil – Tierisch" :
            taxon.iconic_taxon_name === "Plantae" ? "Fossil – Pflanzlich" : ""
        ),
      }));
    } catch { }
  };

  const handleSave = async (asDraft = false) => {
    if (!form.title) { setSaveError("Bitte Titel eingeben"); return; }
    if (!form.type) { setSaveError("Bitte Kategorie wählen"); return; }
    setSaveError("");
    setLoading(true);

    const payload = {
      inventory_number: inventoryId,
      title: form.title,
      scientific_name: form.wissenschName,
      description: form.description,
      status: asDraft ? "Entwurf" : "Veröffentlicht",
      type: form.type,
      location: form.ort,
      region: form.region,
      land: form.land,
      gps: form.gps,
      weight: form.medium,
      sketchfab_id: form.sketchfabId,
      video_url: form.videoUrl || null,
      image: form.image,
      is_visible: form.sichtbar,
      is_featured: form.featured,
      is_daily: form.fundstuck,
      condition: form.zustand,
      rarity: form.seltenheit,
      estimated_value: form.wert ? parseFloat(form.wert) : null,
      market_value: form.marktwert ? parseFloat(form.marktwert) : null,
      mohs_hardness: form.mohsHaerte,
      density: form.dichte,
      color: form.farbe,
      gruppe: form.gruppe,
      date_period: form.date,
      literature: form.literatur || null,
      model_3d_url: form.model3dUrl || null,
    };

    const { error } = await supabase.from("objects").insert(payload);
    setLoading(false);

    if (error) {
      setSaveError(`Fehler: ${error.message}`);
      console.error("Save error:", error);
    } else {
      const isFossil = form.type === "Fossil – Tierisch" || form.type === "Fossil – Pflanzlich";
      if (isFossil) {
        setShowDigAnimation(true);
        setTimeout(() => router.push("/objects"), 2500);
      } else {
        router.push("/objects");
      }
    }
  };

  const publicUrl = `https://steinwiki.de/museum/${inventoryId}`;
  const inputClass = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";
  const sectionClass = "bg-white rounded-xl border border-gray-100 shadow-sm p-6";

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-8 max-w-3xl">

          <div className="mb-6 pt-14 lg:pt-0">
            <h2 className="text-2xl font-bold text-gray-900">Neues Objekt hinzufügen</h2>
            <p className="text-gray-500 mt-1 text-sm">Titel eingeben — Rest wird automatisch ausgefüllt</p>
          </div>

          {saveError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {saveError}
            </div>
          )}

          <div className="space-y-4">

            {/* TITEL */}
            <div className={sectionClass}>
              <div className="relative">
                <label className={labelClass}>
                  Objekttitel *
                  {loading && <Loader2 size={13} className="inline ml-2 animate-spin text-gray-400" />}
                  {!loading && form.wissenschName && (
                    <span className="ml-2 text-xs text-green-500">✓ Auto-ausgefüllt</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => { setForm({ ...form, title: e.target.value }); searchWikidata(e.target.value); }}
                    placeholder="z.B. Ammonit, Quarz, Trilobit..."
                    className={inputClass}
                  />
                  <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
                </div>
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 overflow-hidden">
                    <p className="text-xs text-gray-400 px-4 pt-2 pb-1">Wikidata-Vorschläge — Ihr Titel bleibt erhalten</p>
                    {suggestions.map(s => (
                      <button key={s.id} onClick={() => fetchWikidataEntity(s.id, s.label)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0">
                        <p className="text-sm font-medium text-gray-900">{s.label}</p>
                        {s.description && <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{s.description}</p>}
                      </button>
                    ))}
                    <button onClick={() => setShowSuggestions(false)}
                      className="w-full text-center px-4 py-2 text-xs text-gray-400 hover:bg-gray-50">
                      Schließen
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* KERNDATEN */}
            <div className={sectionClass}>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">Kerndaten</h3>
                <span className="text-xs bg-[#1a1a2e]/8 text-[#1a1a2e] px-2 py-0.5 rounded-full font-medium">
                  4 Pflichtfelder
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Kategorie *</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputClass}>
                    <option value="">Kategorie wählen...</option>
                    {allTypes.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                {/* Fundort with datalist */}
                <div>
                  <label className={labelClass}>Fundort</label>
                  <input
                    type="text"
                    list="fundort-list"
                    value={form.ort}
                    onChange={e => setForm({ ...form, ort: e.target.value })}
                    placeholder="z.B. Holzmaden, Deutschland"
                    className={inputClass}
                  />
                  <datalist id="fundort-list">
                    {fundortOptions.map(o => <option key={o} value={o} />)}
                  </datalist>
                </div>

                <div>
                  <label className={labelClass}>
                    Wissenschaftlicher Name
                    {form.wissenschName && <span className="ml-2 text-xs text-green-500">✓ auto</span>}
                  </label>
                  <input type="text" value={form.wissenschName}
                    onChange={e => setForm({ ...form, wissenschName: e.target.value })}
                    placeholder="z.B. Hildoceras bifrons" className={`${inputClass} italic`} />
                </div>
                <div>
                  <label className={labelClass}>Zustand</label>
                  <select value={form.zustand} onChange={e => setForm({ ...form, zustand: e.target.value })} className={inputClass}>
                    <option value="">Wählen...</option>
                    {conditions.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label className={labelClass} style={{ marginBottom: 0 }}>Beschreibung</label>
                  <button type="button" onClick={generateDescription}
                    disabled={generatingDesc || !form.title}
                    className="flex items-center gap-1.5 text-xs text-[#1a1a2e] hover:text-[#2a2a4e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                    {generatingDesc
                      ? <><Loader2 size={11} className="animate-spin" /> Generiere...</>
                      : <><Sparkles size={11} /> KI-Beschreibung</>}
                  </button>
                </div>
                <textarea value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={4} placeholder="Museumsbeschreibung wird automatisch generiert..."
                  className={`${inputClass} resize-none ${aiFilled.includes("description") ? "border-green-200 bg-green-50/30" : ""}`} />
                {aiFilled.includes("description") && (
                  <p className="text-xs text-green-600 mt-1">✓ KI-Beschreibung generiert</p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Inventarnummer</p>
                    <p className="font-mono text-sm text-gray-700 font-medium">{inventoryId}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    {[
                      { key: "sichtbar", label: "Sichtbar" },
                      { key: "featured", label: "Featured" },
                      { key: "fundstuck", label: "Tagesfund" },
                    ].map(({ key, label }) => (
                      <button key={key}
                        onClick={() => setForm({ ...form, [key]: !form[key as keyof typeof form] })}
                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all ${form[key as keyof typeof form]
                            ? "bg-[#1a1a2e] text-white border-[#1a1a2e]"
                            : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                          }`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* BILD UPLOAD */}
            <div className={sectionClass}>
              <h3 className="font-semibold text-gray-900 mb-3">Objektbild</h3>
              <div
                className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-gray-300 transition-colors cursor-pointer relative"
                onDragOver={e => e.preventDefault()}
                onDrop={async e => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (!file) return;
                  setLoading(true);
                  const fileName = `${Date.now()}-${file.name}`;
                  const { data, error } = await supabase.storage.from("object-images").upload(fileName, file, { upsert: true });
                  if (!error && data) {
                    const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
                    setForm(f => ({ ...f, image: urlData.publicUrl }));
                  }
                  setLoading(false);
                }}
              >
                <input type="file" accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setLoading(true);
                    const fileName = `${Date.now()}-${file.name}`;
                    const { data, error } = await supabase.storage.from("object-images").upload(fileName, file, { upsert: true });
                    if (!error && data) {
                      const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
                      setForm(f => ({ ...f, image: urlData.publicUrl }));
                    }
                    setLoading(false);
                  }}
                />
                {form.image ? (
                  <div>
                    <img src={form.image} alt="Preview" className="w-28 h-28 object-cover rounded-lg mx-auto mb-3" />
                    <p className="text-sm text-green-600 font-medium">✓ Bild hochgeladen</p>
                    <p className="text-xs text-gray-400 mt-1">Klicken um zu ändern</p>
                  </div>
                ) : (
                  <div>
                    <Upload size={24} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm font-medium text-gray-600">Bilder hier ablegen oder klicken</p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG (PNG mit transparentem Hintergrund empfohlen)</p>
                  </div>
                )}
              </div>
            </div>

            {/* ERWEITERTE DATEN */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => setShowAdvanced(v => !v)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">Erweiterte Daten</h3>
                  <span className="text-xs text-gray-400">Herkunft · Wissenschaft · Wert · 3D · QR</span>
                </div>
                {showAdvanced ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              </button>

              {showAdvanced && (
                <div className="px-6 pb-6 space-y-6 border-t border-gray-100">

                  <div className="pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Herkunft & Fundort</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                      {/* Region with datalist */}
                      <div>
                        <label className={labelClass}>Region</label>
                        <input
                          type="text"
                          list="region-list"
                          value={form.region}
                          onChange={e => setForm({ ...form, region: e.target.value })}
                          placeholder="z.B. Baden-Württemberg"
                          className={inputClass}
                        />
                        <datalist id="region-list">
                          {regionOptions.map(o => <option key={o} value={o} />)}
                        </datalist>
                      </div>

                      {/* Land with datalist */}
                      <div>
                        <label className={labelClass}>Land</label>
                        <input
                          type="text"
                          list="land-list"
                          value={form.land}
                          onChange={e => setForm({ ...form, land: e.target.value })}
                          placeholder="z.B. Deutschland"
                          className={inputClass}
                        />
                        <datalist id="land-list">
                          {landOptions.map(o => <option key={o} value={o} />)}
                        </datalist>
                      </div>

                      <div>
                        <label className={labelClass}>GPS Koordinaten</label>
                        <input type="text" value={form.gps} onChange={e => setForm({ ...form, gps: e.target.value })}
                          placeholder="z.B. 50.9154, 13.3430" className={inputClass} />
                        <p className="text-xs text-gray-400 mt-1">Format: Breitengrad, Längengrad (z.B. 50.9154, 13.3430) — nicht umgekehrt</p>
                      </div>
                      <div>
                        <label className={labelClass}>Datum / Zeitraum</label>
                        <input type="text" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                          placeholder="z.B. Jura, ca. 180 Mio. Jahre" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Material / Medium</label>
                        <input type="text" value={form.medium} onChange={e => setForm({ ...form, medium: e.target.value })}
                          placeholder="z.B. Kalkstein, Pyrit" className={inputClass} />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Wissenschaftliche Daten</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>
                          Gruppe / Familie
                          {form.gruppe && <span className={`ml-2 text-xs ${aiFilled.includes("gruppe") ? "text-purple-500" : "text-green-500"}`}>
                            {aiFilled.includes("gruppe") ? "⚡ KI" : "✓ auto"}
                          </span>}
                        </label>
                        <input type="text" value={form.gruppe} onChange={e => setForm({ ...form, gruppe: e.target.value })}
                          placeholder="z.B. Ammonitida" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Mohs-Härte
                          {form.mohsHaerte && <span className={`ml-2 text-xs ${aiFilled.includes("mohs") ? "text-purple-500" : "text-green-500"}`}>
                            {aiFilled.includes("mohs") ? "⚡ KI" : "✓ auto"}
                          </span>}
                        </label>
                        <input type="text" value={form.mohsHaerte} onChange={e => setForm({ ...form, mohsHaerte: e.target.value })}
                          placeholder="z.B. 3.5 – 4" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Farbe</label>
                        <input type="text" value={form.farbe} onChange={e => setForm({ ...form, farbe: e.target.value })}
                          placeholder="z.B. Grau-Braun mit Goldglanz" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Dichte (g/cm³)
                          {form.dichte && <span className={`ml-2 text-xs ${aiFilled.includes("dichte") ? "text-purple-500" : "text-green-500"}`}>
                            {aiFilled.includes("dichte") ? "⚡ KI" : "✓ auto"}
                          </span>}
                        </label>
                        <input type="text" value={form.dichte} onChange={e => setForm({ ...form, dichte: e.target.value })}
                          placeholder="z.B. 2.65" className={inputClass} />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Seltenheit & Wert</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Seltenheit</label>
                        <select value={form.seltenheit} onChange={e => setForm({ ...form, seltenheit: e.target.value })} className={inputClass}>
                          <option value="">Wählen...</option>
                          {rarities.map(r => <option key={r}>{r}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>
                          Schätzwert (€)
                          {form.wert && aiFilled.includes("wert") && <span className="ml-2 text-xs text-purple-500">⚡ KI</span>}
                        </label>
                        <input type="number" value={form.wert} onChange={e => setForm({ ...form, wert: e.target.value })}
                          placeholder="z.B. 250" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Marktwert (€)</label>
                        <input type="number" value={form.marktwert} onChange={e => setForm({ ...form, marktwert: e.target.value })}
                          placeholder="z.B. 180" className={inputClass} />
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">⚠️ Alle Wertangaben sind unverbindliche Schätzungen.</p>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Neue Kategorie</h4>
                    <div className="flex gap-2">
                      <input type="text" value={newCategory}
                        onChange={e => setNewCategory(e.target.value)}
                        placeholder="z.B. Versteinerungen"
                        className={`${inputClass} flex-1`}
                        onKeyDown={e => e.key === "Enter" && addCategory()} />
                      <button onClick={addCategory}
                        className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors">
                        + Hinzufügen
                      </button>
                    </div>
                    {customCategories.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {customCategories.map(c => (
                          <span key={c} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full border border-blue-100">{c}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">3D-Modell</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Option 1 — Sketchfab ID</label>
                        <input type="text" value={form.sketchfabId}
                          onChange={e => setForm({ ...form, sketchfabId: e.target.value })}
                          placeholder="z.B. f7d22b89ec7744d5ab8a6dafa1724ef9"
                          className={`${inputClass} font-mono`} />
                        <p className="text-xs text-gray-400 mt-1">3D-Modell von sketchfab.com einbetten</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 mb-1 block">Option 2 — 3D-Datei hochladen</label>
                        <p className="text-xs text-gray-400 mb-2">Unterstützte Formate: .glb, .gltf, .obj, .stl, .ply, .fbx</p>
                        {form.model3dUrl ? (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-700">✓ 3D-Datei hochgeladen</p>
                              <p className="text-xs text-gray-400 truncate">{form.model3dUrl.split('/').pop()}</p>
                            </div>
                            <button onClick={() => setForm({ ...form, model3dUrl: "" })}
                              className="text-xs text-red-400 hover:text-red-600">Entfernen</button>
                          </div>
                        ) : (
                          <label className={`flex items-center justify-center gap-2 w-full border-2 border-dashed rounded-lg py-4 cursor-pointer transition-colors ${loading ? "border-gray-200 bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                            <input type="file" accept=".glb,.gltf,.obj,.stl,.ply,.fbx" className="hidden"
                              onChange={async e => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const fileName = `3d-${Date.now()}-${file.name}`;
                                const { data, error } = await supabase.storage.from("object-images").upload(fileName, file, { upsert: true });
                                if (!error && data) {
                                  const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
                                  setForm(f => ({ ...f, model3dUrl: urlData.publicUrl }));
                                }
                              }} />
                            <Upload size={14} className="text-gray-300" />
                            <span className="text-sm text-gray-400">3D-Datei hochladen</span>
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-1">Literatur & Quellen</h4>
                    <p className="text-xs text-gray-400 mb-3">Bücher, PDFs oder Links — eine Quelle pro Zeile</p>
                    <textarea
                      value={form.literatur}
                      onChange={e => setForm({ ...form, literatur: e.target.value })}
                      rows={4}
                      placeholder={"z.B. Strunz, H. (2001): Mineralogische Tabellen\nhttps://link-zum-pdf.de"}
                      className={`${inputClass} resize-none font-mono text-xs`}
                    />
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-1">Video</h4>
                    <p className="text-xs text-gray-400 mb-3">YouTube, Vimeo oder direkte Video-URL</p>
                    <input type="text" value={form.videoUrl}
                      onChange={e => setForm({ ...form, videoUrl: e.target.value })}
                      placeholder="z.B. https://www.youtube.com/watch?v=..."
                      className={inputClass} />
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-gray-700">QR-Code Vorschau</h4>
                      <button onClick={() => setShowQR(!showQR)}
                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors">
                        <QrCode size={14} />
                        {showQR ? "Ausblenden" : "Anzeigen"}
                      </button>
                    </div>
                    {showQR && (
                      <div className="flex items-center gap-6">
                        <QRCodeSVG value={publicUrl} size={90} />
                        <p className="text-xs font-mono text-gray-500 break-all">{publicUrl}</p>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

            {/* ACTIONS */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-8">
              <button onClick={() => handleSave(false)} disabled={loading}
                className="bg-[#1a1a2e] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {loading && <Loader2 size={14} className="animate-spin" />}
                {loading ? "Speichern..." : "Objekt speichern"}
              </button>
              <button onClick={() => handleSave(true)} disabled={loading}
                className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50">
                Als Entwurf speichern
              </button>
              <button onClick={() => router.push("/objects")}
                className="text-gray-400 text-sm hover:text-gray-600 sm:ml-auto">
                Abbrechen
              </button>
            </div>

          </div>
        </div>
      </main>

      {showDigAnimation && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center gap-6">
          <div className="relative w-32 h-16">
            {[...Array(12)].map((_, i) => (
              <div key={i} style={{
                position: "absolute",
                width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`,
                borderRadius: "9999px",
                background: `rgba(201,168,76,${0.2 + (i % 4) * 0.1})`,
                left: `${10 + (i * 7) % 80}%`, top: `${20 + (i * 11) % 60}%`,
                animation: `dustRise ${0.6 + i * 0.1}s ease-out forwards`,
                animationDelay: `${i * 0.08}s`, opacity: 0,
              }} />
            ))}
          </div>
          <div className="text-center">
            <p className="text-sm text-white/60 tracking-widest uppercase mb-1"
              style={{ fontFamily: 'var(--font-title)' }}>
              Fundstück gesichert.
            </p>
            <p className="text-xs text-white/25" style={{ fontFamily: 'var(--font-body)' }}>
              {form.title} wurde ins Archiv aufgenommen.
            </p>
          </div>
          <style>{`
            @keyframes dustRise {
              0% { opacity: 0.8; transform: translateY(0) scale(1); }
              100% { opacity: 0; transform: translateY(-24px) scale(0.3); }
            }
          `}</style>
        </div>
      )}

    </div>
  );
}