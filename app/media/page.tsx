import Sidebar from "../components/Sidebar";
import { Upload, Image } from "lucide-react";

export default function MediaPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Media</h2>
            <p className="text-gray-500 mt-1">Images, 3D scans and files</p>
          </div>
          <button className="flex items-center gap-2 bg-[#1a1a2e] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors">
            <Upload size={16} />
            Upload Files
          </button>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="text-center py-16 text-gray-400">
            <Image size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No media files yet.</p>
            <p className="text-xs mt-1">Upload images or 3D scan files to link them to objects.</p>
          </div>
        </div>
      </main>
    </div>
  );
}