"use client";
import Sidebar from "../components/Sidebar";
import AdminGuard from "../components/AdminGuard";
import Link from "next/link";
import { PlusCircle, Trash2, RefreshCw, Wifi, WifiOff, Search, X, Gem } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { getCAInstance, isCAConfigured } from "../lib/collectiveaccess";

type DBObject = {
  id: string;
  inventory_number: string;
  title: string;
  type: string;
  location: string;
  region: string;
  status: string;
  image: string;
  description: string;
  created_at: string;
};

export default function ObjectsPage() {
  const [objects, setObjects] = useState<DBObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DBObject | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [caActive, setCaActive] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const router = useRouter();

  const fetchFromSupabase = async () => {
    const { data, error } = await supabase
      .from("objects")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setObjects(data);
  };

  const fetchFromCA = async () => {
    const ca = getCAInstance();
    if (!ca) return false;
    try {
      const results = await ca.listObjects("*", 200);
      const mapped: DBObject[] = results.map((obj) => ({
        id: String(obj.object_id),
        inventory_number: obj.idno || String(obj.object_id),
        title: obj.preferred_labels?.[0]?.name || "Untitled",
        type: String(obj.type_id || ""),
        location: "", region: "",
        status: obj.access === "1" ? "Veröffentlicht" : "Entwurf",
        image: "", description: "",
        created_at: new Date().toISOString(),
      }));
      setObjects(mapped);
      return true;
    } catch (err) {
      console.error("CA fetch failed:", err);
      return false;
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const configured = isCAConfigured();
      setCaActive(configured);
      if (configured) {
        const ok = await fetchFromCA();
        if (!ok) await fetchFromSupabase();
      } else {
        await fetchFromSupabase();
      }
      setLoading(false);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    if (caActive) {
      const ok = await fetchFromCA();
      if (!ok) await fetchFromSupabase();
    } else {
      await fetchFromSupabase();
    }
    setSyncing(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    if (caActive) {
      try {
        const ca = getCAInstance();
        await ca?.deleteObject(deleteTarget.id);
      } catch (err) {
        console.error("CA delete failed:", err);
      }
    }
    await supabase.from("objects").delete().eq("id", deleteTarget.id);
    setObjects(prev => prev.filter(o => o.id !== deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
  };

  const typeOptions = useMemo(() => [...new Set(objects.map(o => o.type).filter(Boolean))].sort(), [objects]);

  const filtered = useMemo(() => objects.filter(o => {
    if (filterType && o.type !== filterType) return false;
    if (filterStatus && o.status !== filterStatus) return false;
    if (search && !o.title.toLowerCase().includes(search.toLowerCase()) &&
      !o.inventory_number.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [objects, search, filterType, filterStatus]);

  const hasFilter = search || filterType || filterStatus;

  const inputCls = "bg-zinc-900 border border-zinc-800 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-600";

  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-black">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-7">

            {/* Header */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6 pt-14 lg:pt-0">
              <div>
                <h1 className="text-2xl font-semibold text-white tracking-tight">Objekte</h1>
                <p className="text-zinc-500 mt-0.5 text-sm">Alle Archiveobjekte der Sammlung</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
                  caActive
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-zinc-900 text-zinc-500 border-zinc-800"
                }`}>
                  {caActive ? <Wifi size={11} /> : <WifiOff size={11} />}
                  {caActive ? "CollectiveAccess" : "Supabase"}
                </div>
                <button onClick={handleSync} disabled={syncing}
                  className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-3 py-2 rounded-xl text-sm hover:bg-zinc-800 transition-colors disabled:opacity-50">
                  <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
                  <span className="hidden sm:inline">{syncing ? "Syncing..." : "Sync"}</span>
                </button>
                <Link href="/objects/new"
                  className="flex items-center gap-2 bg-white text-black px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-colors">
                  <PlusCircle size={15} />
                  <span className="hidden sm:inline">Objekt hinzufügen</span>
                  <span className="sm:hidden">Neu</span>
                </Link>
              </div>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-2 mb-5">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Suche nach Name oder ID..."
                  className={`${inputCls} w-full pl-9 pr-9`}
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-white">
                    <X size={14} />
                  </button>
                )}
              </div>
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className={inputCls}>
                <option value="">Alle Kategorien</option>
                {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={inputCls}>
                <option value="">Alle Status</option>
                <option value="Veröffentlicht">Veröffentlicht</option>
                <option value="Entwurf">Entwurf</option>
              </select>
              {hasFilter && (
                <button onClick={() => { setSearch(""); setFilterType(""); setFilterStatus(""); }}
                  className="text-xs text-zinc-500 hover:text-white border border-zinc-800 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 transition-colors">
                  Zurücksetzen
                </button>
              )}
            </div>

            {/* Table */}
            <div className="bg-[#0f0f0f] border border-zinc-800/60 rounded-2xl overflow-hidden">

              {/* Table header */}
              <div className="hidden md:grid grid-cols-12 text-xs font-medium text-zinc-600 uppercase tracking-wider px-6 py-3 border-b border-zinc-800/60">
                <span className="col-span-1"></span>
                <span className="col-span-3">Objektname</span>
                <span className="col-span-2">Kategorie</span>
                <span className="col-span-2">Fundort</span>
                <span className="col-span-1">ID</span>
                <span className="col-span-1">Status</span>
                <span className="col-span-1">Datum</span>
                <span className="col-span-1"></span>
              </div>

              {loading && (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <div className="w-6 h-6 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin" />
                  <p className="text-zinc-600 text-sm">Lade Objekte...</p>
                </div>
              )}

              {!loading && filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Gem size={32} className="text-zinc-800" />
                  <p className="text-zinc-600 text-sm">
                    {hasFilter ? "Keine Objekte gefunden." : "Keine Objekte vorhanden."}
                  </p>
                  {!hasFilter && (
                    <Link href="/objects/new" className="text-xs text-zinc-500 border border-zinc-800 px-4 py-2 rounded-xl hover:bg-zinc-900 transition-colors mt-1">
                      Erstes Objekt hinzufügen →
                    </Link>
                  )}
                </div>
              )}

              {filtered.map((obj, idx) => (
                <div key={obj.id}
                  onClick={() => router.push(`/objects/${obj.inventory_number}`)}
                  className={`flex items-center gap-3 px-4 md:px-6 py-3.5 hover:bg-zinc-900/50 transition-colors md:grid md:grid-cols-12 cursor-pointer ${
                    idx < filtered.length - 1 ? "border-b border-zinc-800/40" : ""
                  }`}>

                  {/* Image */}
                  <div className="col-span-1 shrink-0">
                    {obj.image ? (
                      <img src={obj.image} alt={obj.title} className="w-9 h-9 rounded-lg object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center">
                        <Gem size={14} className="text-zinc-600" />
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <div className="flex-1 col-span-3 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{obj.title}</p>
                    <p className="text-xs text-zinc-600 mt-0.5 line-clamp-1 hidden md:block">{obj.description}</p>
                    <div className="flex items-center gap-2 mt-1 md:hidden">
                      {obj.type && (
                        <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">{obj.type}</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        obj.status === "Veröffentlicht"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}>{obj.status}</span>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="hidden md:block col-span-2">
                    <span className="text-xs bg-zinc-800 text-zinc-400 px-2.5 py-1 rounded-full">{obj.type}</span>
                  </div>

                  {/* Location */}
                  <div className="hidden md:block col-span-2">
                    <p className="text-xs text-zinc-500">{obj.location || "–"}</p>
                  </div>

                  {/* ID */}
                  <div className="hidden md:block col-span-1">
                    <p className="text-xs font-mono text-zinc-600">{obj.inventory_number}</p>
                  </div>

                  {/* Status */}
                  <div className="hidden md:block col-span-1">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      obj.status === "Veröffentlicht"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}>{obj.status}</span>
                  </div>

                  {/* Date */}
                  <div className="hidden md:block col-span-1">
                    <p className="text-xs text-zinc-600">{obj.created_at?.substring(0, 10)}</p>
                  </div>

                  {/* Delete */}
                  <div className="col-span-1 flex justify-end shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setDeleteTarget(obj)}
                      className="text-zinc-700 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-500/10">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-zinc-700 mt-3">
              {hasFilter ? `${filtered.length} von ${objects.length} Objekten` : `${objects.length} Objekte`}
              {" · "}{caActive ? "CollectiveAccess" : "Supabase DB"}
            </p>
          </div>
        </main>
      </div>

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="bg-[#0f0f0f] border border-zinc-800 rounded-2xl max-w-md w-full p-6"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                <Trash2 size={18} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Objekt löschen?</h3>
                <p className="text-sm text-zinc-500">Diese Aktion kann nicht rückgängig gemacht werden.</p>
              </div>
            </div>
            <div className="bg-zinc-900 rounded-xl p-3 mb-5">
              <p className="text-sm font-medium text-white">{deleteTarget.title}</p>
              <p className="text-xs text-zinc-600 font-mono mt-0.5">{deleteTarget.inventory_number}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={deleting}
                className="flex-1 border border-zinc-800 text-zinc-400 py-2.5 rounded-xl text-sm hover:bg-zinc-900 transition-colors disabled:opacity-50">
                Abbrechen
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {deleting ? "Löschen..." : "Ja, löschen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminGuard>
  );
}