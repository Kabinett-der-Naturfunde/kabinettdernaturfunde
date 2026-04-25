import Sidebar from "./components/Sidebar";
import { objects } from "./lib/data";
import { Box, ImageIcon, Clock, CheckCircle, AlertTriangle, TrendingUp, MapPin, Tag, Star } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const total = objects.length;
  const published = objects.filter(o => o.status === "Veröffentlicht").length;
  const drafts = objects.filter(o => o.status === "Entwurf").length;
  const withImages = objects.filter(o => o.image).length;
  const withoutImages = total - withImages;
  const withDesc = objects.filter(o => o.description).length;
  const withoutDesc = total - withDesc;
  const withLocation = objects.filter(o => o.location).length;
  const withoutLocation = total - withLocation;
  const withWeight = objects.filter(o => o.weight).length;
  const featured = objects.filter(o => o.status === "Veröffentlicht").length;

  // Quality score
  // Strict quality — object is complete only if ALL required fields present
  const completeObjects = objects.filter(o =>
    o.title &&
    o.type &&
    o.id &&
    o.description &&
    o.image &&
    o.location &&
    o.region &&
    o.status &&
    o.weight
  ).length;

  const qualityScore = Math.round((completeObjects / total) * 100);

  // Category breakdown
  const allCategories = ["Mineral", "Kristall", "Meteorit", "Fossil – Tierisch", "Fossil – Pflanzlich", "Scherben", "Militärisches", "Antiquarisch", "Münzen", "Geldscheine"];
  const categoryCounts = objects.reduce((acc, obj) => {
    acc[obj.type] = (acc[obj.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const emptyCategories = allCategories.filter(c => !categoryCounts[c]);

  // Region breakdown
  const regions = objects.reduce((acc, obj) => {
    acc[obj.region] = (acc[obj.region] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Monthly growth (mock based on dates)
  const monthlyData = objects.reduce((acc, obj) => {
    const month = obj.date.substring(0, 7);
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Incomplete objects
  const incomplete = objects.filter(o => !o.image || !o.description || !o.location);

  const stats = [
    { label: "Objekte gesamt", value: String(total), icon: Box, color: "bg-blue-50 text-blue-600" },
    { label: "Veröffentlicht", value: String(published), icon: CheckCircle, color: "bg-green-50 text-green-600" },
    { label: "Entwürfe", value: String(drafts), icon: Clock, color: "bg-yellow-50 text-yellow-600" },
    { label: "Mit Medien", value: String(withImages), icon: ImageIcon, color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 mt-1">Willkommen im SteinWiki Archiv-System</p>
        </div>

        {/* Main stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Sammler Insights — quality score */}
        <div className="bg-[#1a1a2e] rounded-xl p-6 mb-6 text-white">
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Sammler-Insights</p>
              <h3 className="font-semibold text-lg">Katalogisierungsgrad: {qualityScore}%</h3>
              <p className="text-white/40 text-xs mt-1">
                {completeObjects} von {total} Objekten vollständig erfasst ·{" "}
                {qualityScore >= 80 ? "Sehr gut dokumentiert" :
                  qualityScore >= 60 ? "Einige Lücken zu schließen" :
                    "Mehrere Pflichtfelder fehlen noch"}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-white/20 flex items-center justify-center shrink-0">
              <span className="text-lg font-bold">{qualityScore}%</span>
            </div>
          </div>

          {/* Action items */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {withoutImages > 0 && (
              <Link href="/objects" className="bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors">
                <AlertTriangle size={16} className="text-yellow-400 shrink-0" />
                <p className="text-sm text-white/70"><span className="font-semibold text-white">{withoutImages}</span> Objekte ohne Bild</p>
              </Link>
            )}
            {withoutDesc > 0 && (
              <Link href="/objects" className="bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors">
                <AlertTriangle size={16} className="text-yellow-400 shrink-0" />
                <p className="text-sm text-white/70"><span className="font-semibold text-white">{withoutDesc}</span> ohne Beschreibung</p>
              </Link>
            )}
            {withoutLocation > 0 && (
              <Link href="/objects" className="bg-white/5 hover:bg-white/10 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors">
                <AlertTriangle size={16} className="text-yellow-400 shrink-0" />
                <p className="text-sm text-white/70"><span className="font-semibold text-white">{withoutLocation}</span> ohne Fundort</p>
              </Link>
            )}
            {withoutImages === 0 && withoutDesc === 0 && withoutLocation === 0 && (
              <div className="bg-white/5 rounded-lg px-4 py-3 flex items-center gap-3 col-span-3">
                <CheckCircle size={16} className="text-green-400" />
                <p className="text-sm text-white/70">Alle Objekte vollständig katalogisiert</p>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white/60 rounded-full transition-all duration-500"
              style={{ width: `${qualityScore}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-6">

          {/* Category breakdown */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Kategorien</h3>
              <Tag size={16} className="text-gray-300" />
            </div>
            <div className="space-y-3 mb-4">
              {Object.entries(categoryCounts).map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 truncate mr-2">{cat}</span>
                    <span className="text-xs text-gray-400 shrink-0">{count} · {Math.round((count / total) * 100)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#1a1a2e] rounded-full" style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            {emptyCategories.length > 0 && (
              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                  <AlertTriangle size={11} className="text-yellow-400" />
                  {emptyCategories.length} leere Kategorien:
                </p>
                <div className="flex flex-wrap gap-1">
                  {emptyCategories.slice(0, 4).map(c => (
                    <span key={c} className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded">{c}</span>
                  ))}
                  {emptyCategories.length > 4 && (
                    <span className="text-xs text-gray-400">+{emptyCategories.length - 4} mehr</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Region & Geo */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Geografisch</h3>
              <MapPin size={16} className="text-gray-300" />
            </div>
            <div className="space-y-3 mb-4">
              {Object.entries(regions).map(([region, count]) => (
                <div key={region}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{region}</span>
                    <span className="text-xs text-gray-400">{count} Objekte</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-400 rounded-full" style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Länder erfasst</span>
                <span className="font-medium text-gray-700">{Object.keys(regions).length}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Mit GPS</span>
                <span className="font-medium text-gray-700">0 / {total}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400 flex items-center gap-1">
                  <AlertTriangle size={10} className="text-yellow-400" />
                  Ohne Fundort
                </span>
                <span className={`font-medium ${withoutLocation > 0 ? "text-red-500" : "text-green-600"}`}>
                  {withoutLocation}
                </span>
              </div>
            </div>
          </div>

          {/* Recent + growth */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Zeitliche Entwicklung</h3>
              <TrendingUp size={16} className="text-gray-300" />
            </div>
            <div className="space-y-2 mb-4">
              {Object.entries(monthlyData).map(([month, count]) => (
                <div key={month} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-20 shrink-0">{month}</span>
                  <div className="flex-1 h-5 bg-gray-100 rounded overflow-hidden">
                    <div
                      className="h-full bg-blue-400 rounded flex items-center justify-end pr-1"
                      style={{ width: `${(count / Math.max(...Object.values(monthlyData))) * 100}%` }}
                    >
                      <span className="text-xs text-white font-medium">{count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Diese Woche</span>
                <span className="font-medium text-gray-700">+{total}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Diesen Monat</span>
                <span className="font-medium text-gray-700">+{total}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Media & Quality */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-5">Medien-Statistik</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {[
                { label: "Bilder gesamt", value: withImages, color: "text-blue-600" },
                { label: "Ohne Bild ❗", value: withoutImages, color: withoutImages > 0 ? "text-red-500" : "text-green-600" },
                { label: "Ø Bilder/Objekt", value: "1.0", color: "text-gray-600" },
                { label: "360° / 3D", value: "0", color: "text-gray-400" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-4">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-5">🧠 Qualitäts-Statistik</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              {[
                { label: "Mit Beschreibung", value: withDesc, color: "text-green-600" },
                { label: "Ohne Beschreibung ❗", value: withoutDesc, color: withoutDesc > 0 ? "text-red-500" : "text-green-600" },
                { label: "Mit Fundort", value: withLocation, color: "text-green-600" },
                { label: "Ohne Fundort ❗", value: withoutLocation, color: withoutLocation > 0 ? "text-red-500" : "text-green-600" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-4">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Incomplete objects */}
        {incomplete.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">⚠️ Unvollständige Objekte</h3>
              <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-1 rounded-full">{incomplete.length} Objekte</span>
            </div>
            <div className="space-y-3">
              {incomplete.map(obj => (
                <Link href={`/objects/${obj.id}`} key={obj.id}
                  className="flex items-center gap-4 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <img src={obj.image} alt={obj.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{obj.title}</p>
                    <div className="flex gap-2 mt-1">
                      {!obj.image && <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">Kein Bild</span>}
                      {!obj.description && <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">Keine Beschreibung</span>}
                      {!obj.location && <span className="text-xs bg-red-50 text-red-500 px-1.5 py-0.5 rounded">Kein Fundort</span>}
                    </div>
                  </div>
                  <span className="text-xs font-mono text-gray-400">{obj.id}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recent objects */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-900">Zuletzt erfasst</h3>
            <Link href="/objects" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
              Alle anzeigen →
            </Link>
          </div>
          <div className="space-y-3">
            {objects.slice().reverse().map((obj) => (
              <Link href={`/objects/${obj.id}`} key={obj.id}
                className="flex items-center gap-3 hover:bg-gray-50 rounded-lg p-2 transition-colors">
                <img src={obj.image} alt={obj.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{obj.title}</p>
                  <p className="text-xs text-gray-400">{obj.type} · {obj.id}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${obj.status === "Veröffentlicht" ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                    }`}>
                    {obj.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}