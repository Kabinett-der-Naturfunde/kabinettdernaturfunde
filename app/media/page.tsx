import Sidebar from "../components/Sidebar";
import AdminGuard from "../components/AdminGuard";
import { Upload, Image } from "lucide-react";

export default function MediaPage() {
  return (
    <AdminGuard>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pt-14 lg:pt-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Medien</h2>
                <p className="text-gray-500 mt-1 text-sm">Bilder, 3D-Scans und Dateien</p>
              </div>
              <button className="flex items-center gap-2 bg-[#1a1a2e] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors">
                <Upload size={16} />
                Dateien hochladen
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="text-center py-16 text-gray-400">
                <Image size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">Noch keine Mediendateien vorhanden.</p>
                <p className="text-xs mt-1 text-gray-300">
                  Bilder oder 3D-Scan-Dateien hochladen, um sie mit Objekten zu verknüpfen.
                </p>
              </div>
            </div>

          </div>
        </main>
      </div>
    </AdminGuard>
  );
}