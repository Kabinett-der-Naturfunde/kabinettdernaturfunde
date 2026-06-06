"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { QRCodeSVG } from "qrcode.react";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";

type SteinObject = {
  id: string;
  inventory_number?: string;
  title?: string;
  type?: string;
  location?: string;
  region?: string;
  land?: string;
  scientific_name?: string;
  weight?: string;
  dimensions?: string;
  description?: string;
  image?: string;
};

const LAYOUTS = [
  { id: "krantz", label: "Krantz-Stil (Standard)" },
  { id: "museum", label: "Museum-Etikett" },
  { id: "qr", label: "QR-Etikett" },
  { id: "box", label: "Box-Etikett" },
];

const FOOTER = "Mineralogische Privatsammlung – Marcus Frank Heinzig – Leipzig";

export default function LabelPage() {
  const { id } = useParams();
  const [obj, setObj] = useState<SteinObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [layout, setLayout] = useState("krantz");

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("objects")
        .select("*")
        .eq("inventory_number", id)
        .single();
      if (data) setObj(data);
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return <div className="p-8 text-gray-400 text-sm">Lade Etikett...</div>;
  if (!obj) return <div className="p-8 text-gray-500">Objekt nicht gefunden.</div>;

  const publicUrl = `https://steinwiki-admin.vercel.app/museum/${obj.inventory_number}`;
  const invNo = obj.inventory_number || obj.id;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">

      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 md:px-8 py-3 flex flex-wrap items-center gap-3 justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link href={`/objects/${obj.inventory_number}`} className="text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h2 className="text-sm md:text-lg font-bold text-gray-900 leading-tight">Etikett drucken</h2>
            <p className="text-xs text-gray-500 hidden sm:block">{obj.title} · {invNo}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1.5 flex-wrap">
            {LAYOUTS.map(l => (
              <button
                key={l.id}
                onClick={() => setLayout(l.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  layout === l.id ? "bg-[#1a1a2e] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-[#1a1a2e] text-white px-3 md:px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors"
          >
            <Printer size={14} />
            <span className="hidden sm:inline">Drucken</span>
          </button>
        </div>
      </div>

      {/* Label preview — scrollable content */}
      <div className="flex-1 overflow-y-auto pt-16 print:pt-0">
        <div className="flex items-center justify-center p-8 md:p-12 min-h-full print:p-0">

        {/* ── KRANTZ HISTORICAL ── */}
        {layout === "krantz" && (
          <div
            style={{
              width: '360px',
              background: 'linear-gradient(145deg, #f5edd8 0%, #ede0c0 60%, #e8d8b0 100%)',
              border: '2px solid #8b6f3e',
              boxShadow: '0 4px 24px rgba(0,0,0,0.18), inset 0 0 40px rgba(139,111,62,0.08)',
              fontFamily: "'Georgia', 'Times New Roman', serif",
              padding: '28px 26px 22px',
              position: 'relative',
            }}
          >
            {/* Inner border */}
            <div style={{
              position: 'absolute', inset: '6px',
              border: '1px solid rgba(139,111,62,0.35)',
              pointerEvents: 'none',
            }} />

            {/* Top — No. line */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '18px' }}>
              <span style={{ fontSize: '13px', fontStyle: 'italic', color: '#7a5c2a' }}>No.</span>
              <span style={{
                fontSize: '12px', fontFamily: 'monospace', fontWeight: 'bold',
                color: '#2c1a08', borderBottom: '1px solid rgba(122,92,42,0.4)',
                paddingBottom: '2px', flex: 1, letterSpacing: '0.05em'
              }}>
                {invNo}
              </span>
            </div>

            {/* Object name */}
            <div style={{ borderBottom: '1px solid rgba(139,111,62,0.3)', paddingBottom: '14px', marginBottom: '14px' }}>
              <p style={{
                fontSize: '22px', color: '#1a0e04', lineHeight: 1.2, marginBottom: '5px',
                fontFamily: "'Palatino Linotype', 'Palatino', 'Book Antiqua', Georgia, serif",
                fontWeight: 700,
              }}>
                {obj.title}
              </p>
              {obj.scientific_name && (
                <p style={{ fontSize: '13px', fontStyle: 'italic', color: '#5c4020', marginTop: '4px' }}>
                  {obj.scientific_name}
                </p>
              )}
            </div>

            {/* Loc. */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontStyle: 'italic', color: '#7a5c2a', flexShrink: 0 }}>Loc.:</span>
              <span style={{ fontSize: '13px', color: '#2c1a08' }}>
                {[obj.location, obj.region, obj.land].filter(Boolean).join(", ") || "–"}
              </span>
            </div>

            {/* Category */}
            {obj.type && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', fontStyle: 'italic', color: '#7a5c2a', flexShrink: 0 }}>Klass.:</span>
                <span style={{ fontSize: '12px', color: '#2c1a08' }}>{obj.type}</span>
              </div>
            )}

            {/* Decorative rule */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '14px 0' }}>
              <div style={{ flex: 1, height: '1px', background: 'rgba(139,111,62,0.35)' }} />
              <span style={{ color: 'rgba(139,111,62,0.5)', fontSize: '10px' }}>✦</span>
              <div style={{ flex: 1, height: '1px', background: 'rgba(139,111,62,0.35)' }} />
            </div>

            {/* Bottom row — inventory + QR */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '10px', fontStyle: 'italic', color: '#7a5c2a', marginBottom: '3px' }}>
                  Inventar-Nr.
                </p>
                <p style={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#2c1a08', fontSize: '13px' }}>
                  {invNo}
                </p>
              </div>
              <div style={{ border: '1px solid rgba(139,111,62,0.25)', padding: '4px', background: 'rgba(255,255,255,0.5)' }}>
                <QRCodeSVG value={publicUrl} size={52} />
              </div>
            </div>

            {/* Footer */}
            <div style={{
              borderTop: '1px solid rgba(139,111,62,0.3)',
              marginTop: '14px', paddingTop: '10px',
              textAlign: 'center',
            }}>
              <p style={{ fontSize: '11px', color: '#5c4020', letterSpacing: '0.04em', lineHeight: 1.5 }}>
                Mineralogische Privatsammlung
              </p>
              <p style={{ fontSize: '11px', color: '#5c4020', fontWeight: 600 }}>
                Marcus Frank Heinzig – Leipzig
              </p>
            </div>
          </div>
        )}

        {/* ── MUSEUM LABEL ── */}
        {layout === "museum" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '320px', fontFamily: 'Georgia, serif' }}>
            <div className="border-4 border-gray-800 p-5">
              <div className="border-b-2 border-gray-800 pb-3 mb-4 text-center">
                <p className="text-xs tracking-[0.3em] uppercase text-gray-500 mb-1">Naturhistorische Sammlung</p>
                <p className="text-lg font-bold text-gray-900 leading-tight">{obj.title}</p>
                {obj.scientific_name && <p className="text-xs italic text-gray-500 mt-0.5">{obj.scientific_name}</p>}
              </div>
              <div className="space-y-2 mb-4">
                {[
                  { l: "Kategorie", v: obj.type },
                  { l: "Fundort", v: obj.location },
                  { l: "Region", v: obj.region },
                  { l: "Gewicht", v: obj.weight },
                ].filter(i => i.v).map(({ l, v }) => (
                  <div key={l} className="flex justify-between">
                    <span className="text-gray-500 text-xs uppercase tracking-wide">{l}</span>
                    <span className="font-medium text-gray-900 text-xs">{v}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-300 pt-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Inventarnummer</p>
                  <p className="font-mono font-bold text-gray-900 text-sm">{invNo}</p>
                </div>
                <QRCodeSVG value={publicUrl} size={56} />
              </div>
              <div className="border-t border-gray-300 mt-3 pt-2 text-center">
                <p className="text-xs text-gray-400">{FOOTER}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── QR LABEL ── */}
        {layout === "qr" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '220px', fontFamily: 'Georgia, serif' }}>
            <div className="border-2 border-gray-800 p-4 flex flex-col items-center text-center">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">SteinWiki</p>
              <QRCodeSVG value={publicUrl} size={120} />
              <div className="mt-3 border-t border-gray-200 pt-3 w-full">
                <p className="text-xs font-bold text-gray-900 leading-tight mb-1">{obj.title}</p>
                <p className="font-mono text-xs text-gray-500">{invNo}</p>
              </div>
              <div className="mt-2 border-t border-gray-200 pt-2 w-full">
                <p className="text-gray-400" style={{ fontSize: '9px' }}>{FOOTER}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── BOX LABEL ── */}
        {layout === "box" && (
          <div className="bg-white shadow-lg print:shadow-none" style={{ width: '380px', fontFamily: 'Georgia, serif' }}>
            <div className="border-2 border-gray-800">
              <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
                <p className="text-white text-xs uppercase tracking-widest">Naturhistorische Sammlung</p>
                <p className="text-gray-400 font-mono text-xs">{invNo}</p>
              </div>
              <div className="p-4 flex gap-4">
                <div className="flex-1 space-y-2">
                  <p className="font-bold text-gray-900 text-sm leading-tight">{obj.title}</p>
                  {obj.scientific_name && <p className="text-xs italic text-gray-500">{obj.scientific_name}</p>}
                  <div className="space-y-1 mt-2">
                    {[
                      { l: "Typ", v: obj.type },
                      { l: "Fundort", v: obj.location },
                      { l: "Region", v: obj.region },
                      { l: "Gewicht", v: obj.weight },
                    ].filter(i => i.v).map(({ l, v }) => (
                      <div key={l} className="flex gap-2">
                        <span className="text-gray-400 text-xs w-14 shrink-0">{l}:</span>
                        <span className="text-gray-900 text-xs font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <QRCodeSVG value={publicUrl} size={80} />
                </div>
              </div>
              <div className="border-t border-gray-200 px-4 py-2 text-center">
                <p className="text-gray-400 text-xs">{FOOTER}</p>
              </div>
            </div>
          </div>
        )}

        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:shadow-none, .print\\:shadow-none * { visibility: visible; }
          .print\\:shadow-none {
            position: fixed;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
          }
        }
      `}</style>
    </div>
  );
}