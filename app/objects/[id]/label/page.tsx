"use client";

import { useParams } from "next/navigation";
import { objects } from "../../../lib/data";
import { QRCodeSVG } from "qrcode.react";
import { Printer } from "lucide-react";
import { useState } from "react";

const LAYOUTS = [
  { id: "museum", label: "Museum-Etikett" },
  { id: "qr", label: "QR-Etikett" },
  { id: "box", label: "Box-Etikett" },
  { id: "krantz", label: "Krantz-Stil" },
];

export default function LabelPage() {
  const { id } = useParams();
  const obj = objects.find(o => o.id === id);
  const [layout, setLayout] = useState("museum");

  if (!obj) return <div className="p-8 text-gray-500">Objekt nicht gefunden.</div>;

  const publicUrl = `https://steinwiki.de/museum/${obj.id}`;
  const footer = "Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig";

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Etikett drucken</h2>
          <p className="text-sm text-gray-500">{obj.title} · {obj.id}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Layout selector */}
          <div className="flex gap-2">
            {LAYOUTS.map(l => (
              <button
                key={l.id}
                onClick={() => setLayout(l.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${layout === l.id
                  ? "bg-[#1a1a2e] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-[#1a1a2e] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors"
          >
            <Printer size={15} />
            Drucken
          </button>
        </div>
      </div>

      {/* Label preview */}
      <div className="flex items-center justify-center p-12 print:p-0">

        {/* MUSEUM LABEL */}
        {layout === "museum" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '320px', fontFamily: 'Georgia, serif' }}>
            <div className="border-4 border-gray-800 p-5">
              {/* Header */}
              <div className="border-b-2 border-gray-800 pb-3 mb-4 text-center">
                <p className="text-xs tracking-[0.3em] uppercase text-gray-500 mb-1">Naturhistorische Sammlung</p>
                <p className="text-lg font-bold text-gray-900 leading-tight">{obj.title}</p>
              </div>

              {/* Data grid */}
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Kategorie</span>
                  <span className="font-medium text-gray-900 text-xs">{obj.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Fundort</span>
                  <span className="font-medium text-gray-900 text-xs">{obj.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Region</span>
                  <span className="font-medium text-gray-900 text-xs">{obj.region}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Gewicht</span>
                  <span className="font-medium text-gray-900 text-xs">{obj.weight}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Maße</span>
                  <span className="font-medium text-gray-900 text-xs">{obj.dimensions}</span>
                </div>
              </div>

              {/* Inventory + QR */}
              <div className="border-t border-gray-300 pt-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Inventarnummer</p>
                  <p className="font-mono font-bold text-gray-900 text-sm">{obj.id}</p>
                </div>
                <QRCodeSVG value={publicUrl} size={56} />
              </div>

              {/* Footer */}
              <div className="border-t border-gray-300 mt-3 pt-2 text-center">
                <p className="text-xs text-gray-400">{footer}</p>
              </div>
            </div>
          </div>
        )}

        {/* QR LABEL */}
        {layout === "qr" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '220px', fontFamily: 'Georgia, serif' }}>
            <div className="border-2 border-gray-800 p-4 flex flex-col items-center text-center">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">SteinWiki</p>
              <QRCodeSVG value={publicUrl} size={120} />
              <div className="mt-3 border-t border-gray-200 pt-3 w-full">
                <p className="text-xs font-bold text-gray-900 leading-tight mb-1">{obj.title}</p>
                <p className="font-mono text-xs text-gray-500">{obj.id}</p>
              </div>
              <div className="mt-2 border-t border-gray-200 pt-2 w-full">
                <p className="text-xs text-gray-400" style={{ fontSize: '9px' }}>{footer}</p>
              </div>
            </div>
          </div>
        )}

        {/* BOX LABEL */}
        {layout === "box" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '380px', fontFamily: 'Georgia, serif' }}>
            <div className="border-2 border-gray-800">
              {/* Color header */}
              <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
                <p className="text-white text-xs uppercase tracking-widest">Naturhistorische Sammlung</p>
                <p className="text-gray-400 font-mono text-xs">{obj.id}</p>
              </div>
              <div className="p-4 flex gap-4">
                {/* Left: data */}
                <div className="flex-1 space-y-2">
                  <p className="font-bold text-gray-900 text-sm leading-tight">{obj.title}</p>
                  <div className="space-y-1">
                    {[
                      { l: "Typ", v: obj.type },
                      { l: "Fundort", v: obj.location },
                      { l: "Region", v: obj.region },
                      { l: "Gewicht", v: obj.weight },
                      { l: "Maße", v: obj.dimensions },
                    ].map(({ l, v }) => (
                      <div key={l} className="flex gap-2">
                        <span className="text-gray-400 text-xs w-14 shrink-0">{l}:</span>
                        <span className="text-gray-900 text-xs font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Right: QR */}
                <div className="flex flex-col items-center justify-center">
                  <QRCodeSVG value={publicUrl} size={80} />
                </div>
              </div>
              <div className="border-t border-gray-200 px-4 py-2 text-center">
                <p className="text-gray-400 text-xs">{footer}</p>
              </div>
            </div>
          </div>
        )}

        {/* KRANTZ STYLE */}
        {layout === "krantz" && (
          <div className="bg-[#f5f0e8] shadow-lg print:shadow-none" style={{ width: '320px', fontFamily: 'Georgia, serif' }}>
            <div className="border border-[#8b7355] p-5" style={{
              background: "linear-gradient(135deg, #f5f0e8 0%, #ede5d0 100%)",
              boxShadow: "inset 0 0 20px rgba(139,115,85,0.1)"
            }}>

              {/* Ornamental top border */}
              <div className="text-center mb-1">
                <div className="text-[#8b7355] text-xs tracking-widest">✦ ✦ ✦</div>
              </div>

              {/* Institution header */}
              <div className="text-center mb-4 border-b border-[#8b7355]/30 pb-3">
                <p className="text-xs tracking-[0.4em] uppercase text-[#5c4a2a] mb-1"
                  style={{ fontFamily: 'Georgia, serif', letterSpacing: '0.3em' }}>
                  Naturhistorische Sammlung
                </p>
                <p className="text-xs text-[#8b7355]/60 tracking-widest uppercase"
                  style={{ fontSize: '9px' }}>
                  Kabinett der Naturfunde
                </p>
              </div>

              {/* Object name in handwriting */}
              <div className="text-center mb-5">
                <p className="text-2xl text-[#2c1810] leading-tight mb-1"
                  style={{ fontFamily: "'Dancing Script', cursive", fontWeight: 700 }}>
                  {obj.title}
                </p>
                {(obj as any).wissenschName && (
  <p className="text-sm text-[#5c4a2a] italic mt-1"
    style={{ fontFamily: 'Georgia, serif' }}>
    {(obj as any).wissenschName}
  </p>
)}
              </div>

              {/* Decorative divider */}
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-[#8b7355]/30" />
                <span className="text-[#8b7355] text-xs">✦</span>
                <div className="h-px flex-1 bg-[#8b7355]/30" />
              </div>

              {/* Data in antique style */}
              <div className="space-y-2 mb-4">
                {[
                  { l: "Kategorie", v: obj.type },
                  { l: "Fundort", v: obj.location },
                  { l: "Region", v: obj.region },
                  { l: "Gewicht", v: obj.weight },
                  { l: "Maße", v: obj.dimensions },
                ].map(({ l, v }) => (
                  <div key={l} className="flex justify-between items-baseline">
                    <span className="text-xs italic text-[#8b7355]"
                      style={{ fontFamily: 'Georgia, serif' }}>{l}:</span>
                    <span className="text-xs text-[#2c1810] font-medium ml-2 text-right"
                      style={{ fontFamily: 'Georgia, serif' }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Decorative divider */}
              <div className="flex items-center gap-2 mb-4">
                <div className="h-px flex-1 bg-[#8b7355]/30" />
                <span className="text-[#8b7355] text-xs">✦</span>
                <div className="h-px flex-1 bg-[#8b7355]/30" />
              </div>

              {/* Inventory + QR */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs italic text-[#8b7355] mb-0.5"
                    style={{ fontFamily: 'Georgia, serif' }}>Inventar-Nr.</p>
                  <p className="font-mono font-bold text-[#2c1810] text-sm">{obj.id}</p>
                </div>
                <div className="border border-[#8b7355]/20 p-1 bg-white/50">
                  <QRCodeSVG value={publicUrl} size={52} />
                </div>
              </div>

              {/* Handwritten footer */}
              <div className="border-t border-[#8b7355]/30 pt-3 text-center">
                <p className="text-base text-[#5c4a2a]"
                  style={{ fontFamily: "'Dancing Script', cursive" }}>
                  ineralogische Privatsammlung –
                </p>
                <p className="text-sm text-[#5c4a2a]"
                  style={{ fontFamily: "'Dancing Script', cursive" }}>
                  Marcus Frank Heinzig – Leipzig
                </p>
              </div>

              {/* Bottom ornament */}
              <div className="text-center mt-2">
                <div className="text-[#8b7355]/40 text-xs">✦ ✦ ✦</div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:shadow-none, .print\\:shadow-none * { visibility: visible; }
          .print\\:shadow-none { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
        }
      `}</style>
    </div>
  );
}