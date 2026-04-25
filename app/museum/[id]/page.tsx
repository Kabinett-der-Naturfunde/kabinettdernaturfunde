import { objects } from "../../lib/data";
import Link from "next/link";

export default async function MuseumObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const obj = objects.find((o) => o.id === id);
  const related = objects.filter(o => o.id !== id && o.status === "Veröffentlicht");

  if (!obj) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <p className="text-white/20 tracking-widest uppercase text-xs">Objekt nicht gefunden</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-5 flex items-center justify-between">
        <span className="text-xs tracking-[0.5em] uppercase text-white/40">SteinWiki</span>
        <Link href="/museum" className="text-xs text-white/20 hover:text-white/50 transition-colors tracking-widest uppercase">
          ← Sammlung
        </Link>
      </header>

      <section className="min-h-screen flex flex-col items-center justify-center px-8 pt-20">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="mb-12 flex items-center justify-center" style={{height: '420px'}}>
            <img
              src={obj.image}
              alt={obj.title}
              className="max-w-full max-h-full object-contain"
              style={{ filter: "drop-shadow(0 20px 80px rgba(255,255,255,0.08))" }}
            />
          </div>
          <p className="text-xs tracking-[0.5em] uppercase text-white/20 mb-3">{obj.type}</p>
          <h1 className="text-3xl sm:text-4xl font-light text-white/80 mb-4">{obj.title}</h1>
          <p className="text-xs font-mono text-white/20 mb-8">{obj.id} · {obj.location}</p>
          <div className="w-16 border-t border-white/10 mb-8" />
          <p className="text-sm text-white/35 leading-relaxed max-w-md">{obj.description}</p>
        </div>
      </section>


      {/* 3D Viewer */}
{obj.sketchfabId && (
  <section className="max-w-2xl mx-auto px-8 pb-16">
    <p className="text-xs tracking-[0.4em] uppercase text-white/15 text-center mb-6">
      ✦ Interaktives 3D-Modell ✦
    </p>
    <div className="relative w-full border border-white/5" style={{paddingBottom: '56.25%'}}>
      <iframe
        title={obj.title}
        src={`https://sketchfab.com/models/${obj.sketchfabId}/embed?autostart=1&ui_theme=dark&ui_infos=0&ui_watermark=0`}
        className="absolute inset-0 w-full h-full"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
      />
    </div>
    <p className="text-xs text-white/10 text-center mt-3">
      3D-Modell via Sketchfab · {obj.id}
    </p>
  </section>
)}




      <section className="max-w-2xl mx-auto px-8 pb-20">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/5">
          {[
            { label: "Fundort", value: obj.location },
            { label: "Region", value: obj.region },
            { label: "Gewicht", value: obj.weight },
            { label: "Maße", value: obj.dimensions },
          ].map(({ label, value }) => (
            <div key={label} className="bg-black px-5 py-5">
              <p className="text-xs text-white/20 uppercase tracking-widest mb-2">{label}</p>
              <p className="text-sm text-white/50">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-white/5 py-20 px-8">
          <p className="text-xs tracking-[0.5em] uppercase text-white/15 text-center mb-16">Ähnliche Objekte</p>
          <div className="flex justify-center gap-16 flex-wrap max-w-4xl mx-auto">
            {related.map((r) => (
              <Link href={`/museum/${r.id}`} key={r.id} className="group flex flex-col items-center text-center">
                <div className="h-40 w-40 flex items-center justify-center mb-5">
                  <img
                    src={r.image}
                    alt={r.title}
                    className="max-w-full max-h-full object-contain opacity-50 group-hover:opacity-90 transition-all duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="text-xs text-white/20 uppercase tracking-widest mb-1">{r.type}</p>
                <p className="text-xs text-white/40 group-hover:text-white/70 transition-colors">{r.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="border-t border-white/5 px-8 py-8 flex items-center justify-between">
        <span className="text-xs text-white/15 tracking-widest uppercase">SteinWiki</span>
        <span className="text-xs text-white/10">© 2026 Naturhistorische Sammlung</span>
        <Link href="/" className="text-xs text-white/10 hover:text-white/30 transition-colors">Admin →</Link>
      </footer>
    </div>
  );
}