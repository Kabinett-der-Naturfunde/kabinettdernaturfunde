"use client";
import Sidebar from "../../components/Sidebar";
import { useState } from "react";
import { Upload, QrCode, Search, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getNextInventoryId } from "../../lib/data";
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
  const inventoryId = getNextInventoryId();
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<{ id: string; label: string; description?: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    type: "",
    identifier: inventoryId,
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
    sketchfabId: "",
    sichtbar: true,
    featured: false,
    fundstuck: false,
    image: "",
  });

  const allTypes = [...objectTypes, ...customCategories];

  const addCategory = () => {
    if (newCategory.trim() && !allTypes.includes(newCategory.trim())) {
      setCustomCategories([...customCategories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  // Search Wikidata for suggestions
  const searchWikidata = async (query: string) => {
    if (query.length < 3) { setSuggestions([]); return; }
    try {
      const res = await fetch(
        `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=de&limit=5&format=json&origin=*`
      );
      const data = await res.json();
      setSuggestions(data.search || []);
      setShowSuggestions(true);
    } catch { }
  };

  // Fetch full Wikidata entity and auto-fill form
  const fetchWikidataEntity = async (id: string, label: string) => {
    setLoading(true);
    setShowSuggestions(false);
    setForm(f => ({ ...f, title: label }));
    try {
      const res = await fetch(
        `https://www.wikidata.org/wiki/Special:EntityData/${id}.json`
      );
      const data = await res.json();
      const entity = data.entities[id];
      const claims = entity.claims || {};
      const desc = entity.descriptions?.de?.value || entity.descriptions?.en?.value || "";

      // Extract properties
      const getVal = (prop: string) => claims[prop]?.[0]?.mainsnak?.datavalue?.value;
      const getLabel = (prop: string) => {
        const val = getVal(prop);
        return val?.id ? val.id : (typeof val === "string" ? val : "");
      };

      // P31 = instance of, P105 = taxon rank, P225 = taxon name
      // P571 = inception, P186 = material, P180 = depicts
      const wissenschName = claims["P225"]?.[0]?.mainsnak?.datavalue?.value || "";
      const material = claims["P186"]?.[0]?.mainsnak?.datavalue?.value?.id || "";

      setForm(f => ({
        ...f,
        title: label,
        description: desc,
        wissenschName: wissenschName || f.wissenschName,
      }));

      // Also try iNaturalist
      await fetchiNaturalist(label);

    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // Fetch from iNaturalist
  const fetchiNaturalist = async (name: string) => {
    try {
      const res = await fetch(
        `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(name)}&limit=1`
      );
      const data = await res.json();
      const taxon = data.results?.[0];
      if (!taxon) return;

      setForm(f => ({
        ...f,
        wissenschName: f.wissenschName || taxon.name || "",
        gruppe: taxon.iconic_taxon_name || f.gruppe || "",
        description: f.description || taxon.wikipedia_summary || "",
        type: taxon.iconic_taxon_name === "Animalia" ? "Fossil – Tierisch" :
          taxon.iconic_taxon_name === "Plantae" ? "Fossil – Pflanzlich" : f.type,
      }));
    } catch { }
  };

  const handleSave = async (asDraft = false) => {
    if (!form.title) { alert("Bitte Titel eingeben"); return; }
    setLoading(true);
    const { error } = await supabase.from("objects").insert({
      inventory_number: form.identifier,
      title: form.title,
      scientific_name: form.wissenschName,
      description: form.description,
      status: asDraft ? "Entwurf" : "Veröffentlicht",
      type: form.type,
      location: form.ort ? `${form.ort}, ${form.land}` : "",
      region: form.region,
      land: form.land,
      gps: form.gps,
      weight: form.medium,
      sketchfab_id: form.sketchfabId,
      image: form.image,
      is_visible: form.sichtbar,
      is_featured: form.featured,
      is_daily: form.fundstuck,
    });
    setLoading(false);
    if (error) { alert("Fehler: " + error.message); }
    else { router.push("/objects"); }
  };

  const publicUrl = `https://steinwiki.de/museum/${form.identifier}`;
  const inputClass = "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";
  const sectionClass = "bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 max-w-5xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Neues Objekt hinzufügen</h2>
          <p className="text-gray-500 mt-1">Titel eingeben — Rest wird automatisch ausgefüllt</p>
        </div>

        <div className="space-y-5">

          {/* 1. BASIC INFO with auto-fill */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Grundinformationen</h3>

            {/* Title with search */}
            <div className="col-span-2 relative">
              <label className={labelClass}>
                Objekttitel *
                {loading && <Loader2 size={13} className="inline ml-2 animate-spin text-gray-400" />}
                {!loading && form.wissenschName && (
                  <span className="ml-2 text-xs text-green-500">✓ Auto-ausgefüllt via Wikidata</span>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={form.title}
                  onChange={e => {
                    setForm({ ...form, title: e.target.value });
                    searchWikidata(e.target.value);
                  }}
                  placeholder="z.B. Ammonit, Quarz, Trilobit..."
                  className={inputClass}
                />
                <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" />
              </div>

              {/* Suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 overflow-hidden">
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => fetchWikidataEntity(s.id, s.label)}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                    >
                      <p className="text-sm font-medium text-gray-900">{s.label}</p>
                      {s.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{s.description}</p>
                      )}
                      <p className="text-xs text-gray-300 font-mono">{s.id}</p>
                    </button>
                  ))}
                  <button
                    onClick={() => setShowSuggestions(false)}
                    className="w-full text-center px-4 py-2 text-xs text-gray-400 hover:bg-gray-50"
                  >
                    Schließen
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Kategorie *</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputClass}>
                  <option value="">Kategorie wählen...</option>
                  {allTypes.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Inventarnummer</label>
                <input type="text" value={form.identifier}
                  onChange={e => setForm({ ...form, identifier: e.target.value })}
                  className={`${inputClass} font-mono bg-gray-50`} />
              </div>
              <div>
                <label className={labelClass}>Datum / Zeitraum</label>
                <input type="text" value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  placeholder="z.B. Jura, ca. 180 Mio. Jahre" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Material / Medium</label>
                <input type="text" value={form.medium}
                  onChange={e => setForm({ ...form, medium: e.target.value })}
                  placeholder="z.B. Kalkstein, Pyrit" className={inputClass} />
              </div>
              <div className="col-span-2">
                <label className={labelClass}>Beschreibung</label>
                <textarea value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={4} placeholder="Wird automatisch ausgefüllt..."
                  className={`${inputClass} resize-none`} />
              </div>
            </div>

            {/* Custom category */}
            <div className="border-t border-gray-100 pt-4">
              <label className={labelClass}>Neue Kategorie hinzufügen</label>
              <div className="flex gap-2">
                <input type="text" value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  placeholder="z.B. Versteinerungen" className={`${inputClass} flex-1`}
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
          </div>

          {/* 2. FUNDORT */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Fundort & Herkunft</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Fundort (Ort)</label>
                <input type="text" value={form.ort} onChange={e => setForm({ ...form, ort: e.target.value })}
                  placeholder="z.B. Holzmaden" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Region</label>
                <input type="text" value={form.region} onChange={e => setForm({ ...form, region: e.target.value })}
                  placeholder="z.B. Baden-Württemberg" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Land</label>
                <input type="text" value={form.land} onChange={e => setForm({ ...form, land: e.target.value })}
                  placeholder="z.B. Deutschland" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>GPS Koordinaten (optional)</label>
                <input type="text" value={form.gps} onChange={e => setForm({ ...form, gps: e.target.value })}
                  placeholder="z.B. 48.4506, 9.7594" className={inputClass} />
              </div>
            </div>
          </div>

          {/* 3. WISSENSCHAFTLICHE DATEN */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Wissenschaftliche Daten</h3>
            <div className="grid grid-cols-2 gap-4">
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
                <label className={labelClass}>
                  Gruppe / Familie
                  {form.gruppe && <span className="ml-2 text-xs text-green-500">✓ auto</span>}
                </label>
                <input type="text" value={form.gruppe}
                  onChange={e => setForm({ ...form, gruppe: e.target.value })}
                  placeholder="z.B. Ammonitida" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Mohs-Härte</label>
                <input type="text" value={form.mohsHaerte}
                  onChange={e => setForm({ ...form, mohsHaerte: e.target.value })}
                  placeholder="z.B. 3.5 – 4" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Farbe</label>
                <input type="text" value={form.farbe}
                  onChange={e => setForm({ ...form, farbe: e.target.value })}
                  placeholder="z.B. Grau-Braun mit Goldglanz" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Dichte (g/cm³)</label>
                <input type="text" value={form.dichte}
                  onChange={e => setForm({ ...form, dichte: e.target.value })}
                  placeholder="z.B. 2.65" className={inputClass} />
              </div>
            </div>
          </div>

          {/* 4. ZUSTAND */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Zustand & Seltenheit</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Zustand</label>
                <select value={form.zustand} onChange={e => setForm({ ...form, zustand: e.target.value })} className={inputClass}>
                  <option value="">Wählen...</option>
                  {conditions.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Seltenheit</label>
                <select value={form.seltenheit} onChange={e => setForm({ ...form, seltenheit: e.target.value })} className={inputClass}>
                  <option value="">Wählen...</option>
                  {rarities.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Geschätzter Wert (€)</label>
                <input type="number" value={form.wert}
                  onChange={e => setForm({ ...form, wert: e.target.value })}
                  placeholder="z.B. 250" className={inputClass} />
              </div>
            </div>
          </div>

          {/* 5. SKETCHFAB */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">3D-Modell (Sketchfab)</h3>
            <div>
              <label className={labelClass}>Sketchfab Model ID oder URL</label>
              <input type="text" value={form.sketchfabId}
                onChange={e => setForm({ ...form, sketchfabId: e.target.value })}
                placeholder="z.B. f7d22b89ec7744d5ab8a6dafa1724ef9"
                className={`${inputClass} font-mono`} />
              <p className="text-xs text-gray-400 mt-1">
                Lade dein Modell auf{" "}
                <a href="https://sketchfab.com/steinwiki" target="_blank" className="text-blue-400 hover:underline">
                  sketchfab.com/steinwiki
                </a>{" "}
                hoch und füge die ID hier ein.
              </p>
            </div>
          </div>

          {/* 6. MUSEUM */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Museum-Einstellungen</h3>
            <div className="space-y-3">
              {[
                { key: "sichtbar", label: "Im Museum sichtbar", desc: "Objekt erscheint auf der öffentlichen Museumsseite" },
                { key: "featured", label: "Featured Objekt", desc: "Wird besonders hervorgehoben" },
                { key: "fundstuck", label: "Fundstück des Tages", desc: "Als tägliches Highlight anzeigen" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{label}</p>
                    <p className="text-xs text-gray-400">{desc}</p>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, [key]: !form[key as keyof typeof form] })}
                    className={`relative w-11 h-6 rounded-full transition-colors ${form[key as keyof typeof form] ? "bg-[#1a1a2e]" : "bg-gray-200"}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form[key as keyof typeof form] ? "translate-x-5" : ""}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 7. MEDIA */}
          <div className={sectionClass}>
            <h3 className="font-semibold text-gray-900">Medien</h3>
            <div
              className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-300 transition-colors cursor-pointer relative"
              onDragOver={e => e.preventDefault()}
              onDrop={async e => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (!file) return;
                setLoading(true);
                const fileName = `${Date.now()}-${file.name}`;
                const { data, error } = await supabase.storage
                  .from("object-images")
                  .upload(fileName, file, { upsert: true });
                if (!error && data) {
                  const { data: urlData } = supabase.storage
                    .from("object-images")
                    .getPublicUrl(fileName);
                  setForm(f => ({ ...f, image: urlData.publicUrl }));
                }
                setLoading(false);
              }}
            >
              <input
                type="file"
                accept="image/*,.obj,.glb,.gltf,.stl,.fbx,.ply"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={async e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setLoading(true);
                  const fileName = `${Date.now()}-${file.name}`;
                  const { data, error } = await supabase.storage
                    .from("object-images")
                    .upload(fileName, file, { upsert: true });
                  if (!error && data) {
                    const { data: urlData } = supabase.storage
                      .from("object-images")
                      .getPublicUrl(fileName);
                    setForm(f => ({ ...f, image: urlData.publicUrl }));
                  }
                  setLoading(false);
                }}
              />
              {form.image ? (
                <div>
                  <img src={form.image} alt="Preview" className="w-32 h-32 object-cover rounded-lg mx-auto mb-3" />
                  <p className="text-sm text-green-600 font-medium">✓ Bild hochgeladen</p>
                  <p className="text-xs text-gray-400 mt-1">Klicken um zu ändern</p>
                </div>
              ) : (
                <div>
                  <Upload size={28} className="mx-auto mb-3 text-gray-300" />
                  <p className="text-sm font-medium text-gray-600">Bilder hier ablegen oder klicken</p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, TIFF · 3D: .obj .glb .gltf .stl .fbx .ply</p>
                </div>
              )}
            </div>
          </div>

          {/* 8. QR */}
          <div className={sectionClass}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">QR-Code Vorschau</h3>
              <button onClick={() => setShowQR(!showQR)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
                <QrCode size={16} />
                {showQR ? "Ausblenden" : "Anzeigen"}
              </button>
            </div>
            {showQR && (
              <div className="flex items-center gap-6 pt-2">
                <QRCodeSVG value={publicUrl} size={100} />
                <div>
                  <p className="text-xs text-gray-400 mb-1">Verknüpfte URL</p>
                  <p className="text-sm font-mono text-gray-600">{publicUrl}</p>
                </div>
              </div>
            )}
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-3 pb-8">
            <button
              onClick={() => handleSave(false)}
              disabled={loading}
              className="bg-[#1a1a2e] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors disabled:opacity-50">
              {loading ? "Speichern..." : "Objekt speichern"}
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={loading}
              className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50">
              Als Entwurf speichern
            </button>
            <button className="text-gray-400 text-sm hover:text-gray-600 ml-auto">Abbrechen</button>
          </div>
        </div>
      </main>
    </div>
  );
}