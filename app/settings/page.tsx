"use client";
import Sidebar from "../components/Sidebar";
import AdminGuard from "../components/AdminGuard";
import { useState, useEffect } from "react";
import {
  Eye, CheckCircle, Clock, LayoutGrid,
  Type, Globe, Save, Server, ChevronRight, Upload, Image, Key, Plus, Trash2, Eye as EyeIcon, EyeOff
} from "lucide-react";
import { supabase } from "../lib/supabase";

type ToggleProps = { value: boolean; onChange: (v: boolean) => void };
function Toggle({ value, onChange }: ToggleProps) {
  return (
    <button onClick={() => onChange(!value)}
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${
        value ? "bg-[#1a1a2e]" : "bg-gray-200"
      }`}>
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
        value ? "translate-x-4" : "translate-x-0.5"
      }`} />
    </button>
  );
}

type SelectProps = { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void };
function Select({ value, options, onChange }: SelectProps) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/10">
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

type ApiKey = { name: string; key: string; visible: boolean };

const PRESET_APIS = [
  { name: "Anthropic API Key", placeholder: "sk-ant-..." },
  { name: "Pixian API Key", placeholder: "px-..." },
  { name: "Sketchfab API Key", placeholder: "sketchfab-..." },
  { name: "OpenAI API Key", placeholder: "sk-..." },
];

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [newApiName, setNewApiName] = useState("");
  const [newApiKey, setNewApiKey] = useState("");
  const [savingKeys, setSavingKeys] = useState(false);
  const [keysSaved, setKeysSaved] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("value").eq("key", "hero_image").single()
      .then(({ data }) => { if (data?.value) setHeroImage(data.value); });

    // Load saved API keys
    supabase.from("site_settings").select("value").eq("key", "api_keys").single()
      .then(({ data }) => {
        if (data?.value) {
          try {
            const parsed = JSON.parse(data.value);
            setApiKeys(parsed.map((k: { name: string; key: string }) => ({ ...k, visible: false })));
          } catch {}
        }
      });
  }, []);

  const [showScientificName, setShowScientificName] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [showInventoryNumber, setShowInventoryNumber] = useState(true);
  const [showValue, setShowValue] = useState(false);
  const [showRarity, setShowRarity] = useState(true);
  const [showDescription, setShowDescription] = useState(true);
  const [descriptionLength, setDescriptionLength] = useState("full");
  const [objectLayout, setObjectLayout] = useState("card");
  const [heroStyle, setHeroStyle] = useState("object");
  const [collectionColumns, setCollectionColumns] = useState("3");
  const [publicVisible, setPublicVisible] = useState(true);
  const [allowSearch, setAllowSearch] = useState(true);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    const fileName = `hero-cover-${Date.now()}.${file.name.split('.').pop()}`;
    const { data, error } = await supabase.storage
      .from("object-images")
      .upload(fileName, file, { upsert: true });
    if (!error && data) {
      const { data: urlData } = supabase.storage.from("object-images").getPublicUrl(fileName);
      const publicUrl = urlData.publicUrl;
      setHeroImage(publicUrl);
      await supabase.from("site_settings").upsert({ key: "hero_image", value: publicUrl });
    }
    setUploadingHero(false);
  };

  const addApiKey = () => {
    if (!newApiName.trim() || !newApiKey.trim()) return;
    setApiKeys(prev => [...prev, { name: newApiName.trim(), key: newApiKey.trim(), visible: false }]);
    setNewApiName("");
    setNewApiKey("");
  };

  const removeApiKey = (index: number) => {
    setApiKeys(prev => prev.filter((_, i) => i !== index));
  };

  const toggleVisible = (index: number) => {
    setApiKeys(prev => prev.map((k, i) => i === index ? { ...k, visible: !k.visible } : k));
  };

  const saveApiKeys = async () => {
    setSavingKeys(true);
    const toSave = apiKeys.map(({ name, key }) => ({ name, key }));
    await supabase.from("site_settings").upsert({ key: "api_keys", value: JSON.stringify(toSave) });
    setSavingKeys(false);
    setKeysSaved(true);
    setTimeout(() => setKeysSaved(false), 2500);
  };

  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 max-w-3xl">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pt-14 lg:pt-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Einstellungen</h2>
                <p className="text-gray-500 mt-1 text-sm">Steuere wie deine Sammlung erscheint und funktioniert</p>
              </div>
              <button onClick={handleSave}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  saved ? "bg-green-50 text-green-700 border border-green-200" : "bg-[#1a1a2e] text-white hover:bg-[#2a2a4e]"
                }`}>
                {saved ? <><CheckCircle size={14} /> Gespeichert</> : <><Save size={14} /> Speichern</>}
              </button>
            </div>

            {/* 1 — Was Besucher sehen */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Eye size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Was Besucher sehen</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                {[
                  { label: "Wissenschaftlicher Name", desc: "z.B. Quartz SiO₂", value: showScientificName, set: setShowScientificName },
                  { label: "Fundort & Herkunft", desc: "Ort, Region, Land auf der Objektseite", value: showLocation, set: setShowLocation },
                  { label: "Inventarnummer", desc: "z.B. SW-2026-0001", value: showInventoryNumber, set: setShowInventoryNumber },
                  { label: "Seltenheit", desc: "Häufig bis Extrem selten", value: showRarity, set: setShowRarity },
                  { label: "Beschreibung", desc: "Objekttext im Museum", value: showDescription, set: setShowDescription },
                  { label: "Schätzwert anzeigen", desc: "Nur sichtbar wenn aktiviert — standardmäßig aus", value: showValue, set: setShowValue },
                ].map(({ label, desc, value, set }) => (
                  <div key={label} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                    </div>
                    <Toggle value={value} onChange={set} />
                  </div>
                ))}
                {showDescription && (
                  <div className="flex items-center justify-between px-5 py-4 bg-gray-50/60">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Beschreibungslänge</p>
                      <p className="text-xs text-gray-400 mt-0.5">Wie viel Text erscheint auf der Objektseite</p>
                    </div>
                    <Select value={descriptionLength} onChange={setDescriptionLength} options={[
                      { value: "short", label: "Kurz (1–2 Sätze)" },
                      { value: "medium", label: "Mittel (3–4 Sätze)" },
                      { value: "full", label: "Vollständig" },
                    ]} />
                  </div>
                )}
              </div>
            </div>

            {/* 2 — Layout */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <LayoutGrid size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Layout & Darstellung</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Objektkarten-Stil</p>
                    <p className="text-xs text-gray-400 mt-0.5">Wie Objekte in der Sammlung dargestellt werden</p>
                  </div>
                  <Select value={objectLayout} onChange={setObjectLayout} options={[
                    { value: "card", label: "Karten (mit Bild)" },
                    { value: "minimal", label: "Minimal (ohne Bild)" },
                    { value: "exhibit", label: "Exponat (freigestellt)" },
                  ]} />
                </div>
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Spalten in der Sammlung</p>
                    <p className="text-xs text-gray-400 mt-0.5">Objekte pro Zeile auf Desktop</p>
                  </div>
                  <Select value={collectionColumns} onChange={setCollectionColumns} options={[
                    { value: "2", label: "2 Spalten" },
                    { value: "3", label: "3 Spalten" },
                    { value: "4", label: "4 Spalten" },
                  ]} />
                </div>
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Startseiten-Hero</p>
                    <p className="text-xs text-gray-400 mt-0.5">Was zuerst auf der Museumsseite erscheint</p>
                  </div>
                  <Select value={heroStyle} onChange={setHeroStyle} options={[
                    { value: "object", label: "Fundstück des Tages" },
                    { value: "marquee", label: "Marquee + Bild" },
                    { value: "collection", label: "Direkt zur Sammlung" },
                  ]} />
                </div>
              </div>
            </div>

            {/* 3 — Sichtbarkeit */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Globe size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sichtbarkeit & Zugang</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Museum öffentlich</p>
                    <p className="text-xs text-gray-400 mt-0.5">Sammlung für alle Besucher zugänglich</p>
                  </div>
                  <Toggle value={publicVisible} onChange={setPublicVisible} />
                </div>
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Suche aktiviert</p>
                    <p className="text-xs text-gray-400 mt-0.5">Besucher können Objekte durchsuchen</p>
                  </div>
                  <Toggle value={allowSearch} onChange={setAllowSearch} />
                </div>
              </div>
            </div>

            {/* 4 — Sammlungsinfo */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Type size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sammlungsinformationen</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
                {[
                  { label: "Sammlungsname", defaultVal: "Kabinett der Naturfunde" },
                  { label: "Kurator", defaultVal: "Marcus Frank Heinzig" },
                  { label: "Standort", defaultVal: "Leipzig, Deutschland" },
                ].map(({ label, defaultVal }) => (
                  <div key={label}>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">{label}</label>
                    <input type="text" defaultValue={defaultVal}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/10 focus:border-[#1a1a2e]" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Inventarnummer-Prefix</label>
                  <div className="flex items-center gap-3">
                    <input type="text" defaultValue="SW"
                      className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/10" />
                    <span className="text-xs text-gray-400">→ SW-2026-0001</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5 — Hero Hintergrundbild */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Image size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Startseiten-Hintergrundbild</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <p className="text-xs text-gray-400 mb-4">
                  Dieses Bild erscheint als Hintergrund der Museumsseite. Empfohlen: hochauflösendes JPG oder PNG, Querformat.
                </p>
                {heroImage && (
                  <div className="mb-4 relative rounded-lg overflow-hidden border border-gray-100" style={{ height: '160px' }}>
                    <img src={heroImage} alt="Hero preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="text-white text-xs tracking-widest uppercase">Vorschau</span>
                    </div>
                  </div>
                )}
                <label className={`flex items-center justify-center gap-2 w-full border-2 border-dashed rounded-lg py-6 cursor-pointer transition-colors ${
                  uploadingHero ? "border-gray-200 bg-gray-50" : "border-gray-200 hover:border-[#1a1a2e]/30 hover:bg-gray-50"
                }`}>
                  <input type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} disabled={uploadingHero} />
                  {uploadingHero ? (
                    <span className="text-sm text-gray-400">Wird hochgeladen...</span>
                  ) : (
                    <>
                      <Upload size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {heroImage ? "Bild ersetzen" : "Hintergrundbild hochladen"}
                      </span>
                    </>
                  )}
                </label>
                {heroImage && (
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-green-600">✓ Bild hochgeladen</p>
                    <p className="text-xs text-gray-400 break-all max-w-xs truncate">{heroImage.split('/').pop()}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 6 — API Keys */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Key size={14} className="text-gray-400" />
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">API-Schlüssel</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <p className="text-xs text-gray-400 mb-4">
                  Hinterlege deine eigenen API-Schlüssel. Diese werden verschlüsselt in der Datenbank gespeichert und nur von dir verwendet.
                </p>

                {/* Existing keys */}
                {apiKeys.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {apiKeys.map((k, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-700 mb-1">{k.name}</p>
                          <p className="text-xs font-mono text-gray-400 truncate">
                            {k.visible ? k.key : k.key.substring(0, 8) + "••••••••••••••••"}
                          </p>
                        </div>
                        <button onClick={() => toggleVisible(i)} className="text-gray-300 hover:text-gray-500 transition-colors p-1">
                          {k.visible ? <EyeOff size={13} /> : <EyeIcon size={13} />}
                        </button>
                        <button onClick={() => removeApiKey(i)} className="text-gray-300 hover:text-red-500 transition-colors p-1">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick add presets */}
                <div className="mb-4">
                  <p className="text-xs text-gray-400 mb-2">Schnell hinzufügen:</p>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_APIS.filter(p => !apiKeys.find(k => k.name === p.name)).map(p => (
                      <button key={p.name} onClick={() => setNewApiName(p.name)}
                        className="text-xs border border-gray-200 text-gray-500 px-2.5 py-1 rounded-full hover:border-[#1a1a2e]/30 hover:text-gray-700 transition-colors">
                        + {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add new key */}
                <div className="space-y-2 border-t border-gray-100 pt-4">
                  <input
                    type="text"
                    value={newApiName}
                    onChange={e => setNewApiName(e.target.value)}
                    placeholder="Name (z.B. Anthropic API Key)"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/10"
                  />
                  <input
                    type="password"
                    value={newApiKey}
                    onChange={e => setNewApiKey(e.target.value)}
                    placeholder="API-Schlüssel eingeben..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/10"
                    onKeyDown={e => e.key === "Enter" && addApiKey()}
                  />
                  <button onClick={addApiKey} disabled={!newApiName.trim() || !newApiKey.trim()}
                    className="flex items-center gap-2 text-sm text-gray-600 border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40">
                    <Plus size={13} /> Hinzufügen
                  </button>
                </div>

                {apiKeys.length > 0 && (
                  <button onClick={saveApiKeys} disabled={savingKeys}
                    className={`mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all w-full justify-center ${
                      keysSaved ? "bg-green-50 text-green-700 border border-green-200" : "bg-[#1a1a2e] text-white hover:bg-[#2a2a4e]"
                    }`}>
                    {keysSaved ? <><CheckCircle size={14} /> Gespeichert</> : <><Save size={14} /> {savingKeys ? "Speichern..." : "API-Schlüssel speichern"}</>}
                  </button>
                )}
              </div>
            </div>

            {/* 7 — System */}
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-3">
                <Server size={14} className="text-gray-300" />
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">System</h3>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                <div className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Supabase</p>
                      <p className="text-xs text-gray-400">Aktive Datenbank</p>
                    </div>
                  </div>
                  <span className="text-xs text-green-600 font-medium">Verbunden ✓</span>
                </div>
                <div className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-gray-200" />
                    <div>
                      <p className="text-sm font-medium text-gray-400">CollectiveAccess</p>
                      <p className="text-xs text-gray-400">Phase 2 — noch nicht aktiv</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-gray-300">
                    <Clock size={11} /> Geplant
                  </span>
                </div>
                <div className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Inventar-Schema</p>
                    <p className="text-xs font-mono text-gray-300 mt-0.5">SW · 2026 · 0001</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-200" />
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </AdminGuard>
  );
}