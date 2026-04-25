"use client";
import Sidebar from "../components/Sidebar";
import Link from "next/link";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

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
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    const fetchObjects = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("objects")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) setObjects(data);
      setLoading(false);
    };

    fetchObjects();
  }, []);

  const handleDelete = async (id: string) => {
    await supabase.from("objects").delete().eq("id", id);
    setObjects(prev => prev.filter(o => o.id !== id));
    setConfirmDelete(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Objekte</h2>
            <p className="text-gray-500 mt-1">Alle Archiveobjekte der Sammlung</p>
          </div>
          <Link href="/objects/new"
            className="flex items-center gap-2 bg-[#1a1a2e] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors">
            <PlusCircle size={16} />
            Objekt hinzufügen
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid grid-cols-12 text-xs font-medium text-gray-400 uppercase tracking-wide px-6 py-3 border-b border-gray-100 bg-gray-50">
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
            <div className="text-center py-16 text-gray-400 text-sm">
              Lade Objekte...
            </div>
          )}

          {!loading && objects.length === 0 && (
            <div className="text-center py-16 text-gray-400 text-sm">
              Keine Objekte vorhanden.
            </div>
          )}

          {objects.map((obj) => (
            <div key={obj.id} className="grid grid-cols-12 items-center px-6 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
              <div className="col-span-1">
                {obj.image ? (
                  <img src={obj.image} alt={obj.title} className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300 text-xs">?</div>
                )}
              </div>
              <Link href={`/objects/${obj.inventory_number}`} className="col-span-3">
                <p className="text-sm font-medium text-gray-900">{obj.title}</p>
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{obj.description}</p>
              </Link>
              <div className="col-span-2">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{obj.type}</span>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-500">{obj.location}</p>
              </div>
              <div className="col-span-1">
                <p className="text-xs font-mono text-gray-400">{obj.inventory_number}</p>
              </div>
              <div className="col-span-1">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  obj.status === "Veröffentlicht" ? "bg-green-50 text-green-600" : "bg-yellow-50 text-yellow-600"
                }`}>
                  {obj.status}
                </span>
              </div>
              <div className="col-span-1">
                <p className="text-xs text-gray-400">{obj.created_at?.substring(0, 10)}</p>
              </div>
              <div className="col-span-1 flex justify-end">
                {confirmDelete === obj.id ? (
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleDelete(obj.id)}
                      className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors">
                      Ja
                    </button>
                    <button onClick={() => setConfirmDelete(null)}
                      className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded hover:bg-gray-300 transition-colors">
                      Nein
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmDelete(obj.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors p-1">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">{objects.length} Objekte · Supabase DB</p>
      </main>
    </div>
  );
}