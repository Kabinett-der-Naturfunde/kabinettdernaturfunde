import { supabase } from "../../lib/supabase";
import Link from "next/link";
import EasterEggs from "./EasterEggs";
import { ArrowLeft, MapPin, Gem, FlaskConical, ArrowRight } from "lucide-react";

export const revalidate = 60;

export default async function MuseumObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data: dbObj } = await supabase
    .from("objects")
    .select("*")
    .eq("inventory_number", id)
    .eq("status", "Veröffentlicht")
    .single();

  if (!dbObj) return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-px bg-white/10" />
      <p className="text-white/20 tracking-widest uppercase text-xs">Objekt nicht gefunden</p>
      <Link href="/collection" className="text-xs text-white/20 hover:text-white/50 transition-colors tracking-widest uppercase">
        ← Zurück zur Sammlung
      </Link>
    </div>
  );

  const { data: relatedRaw } = await supabase
    .from("objects")
    .select("inventory_number, title, type, image")
    .eq("status", "Veröffentlicht")
    .eq("type", dbObj.type)
    .neq("inventory_number", id)
    .limit(3);

  const { data: latestRaw } = await supabase
    .from("objects")
    .select("inventory_number, title, type, image")
    .eq("status", "Veröffentlicht")
    .neq("inventory_number", id)
    .order("created_at", { ascending: false })
    .limit(3);

  const related = (relatedRaw && relatedRaw.length > 0 ? relatedRaw : latestRaw) || [];

  // Helper to convert video URL to embed URL
  const getVideoEmbed = (url: string) => {
    if (url.includes("youtube.com/watch")) return url.replace("watch?v=", "embed/");
    if (url.includes("youtu.be/")) return url.replace("youtu.be/", "www.youtube.com/embed/");
    if (url.includes("vimeo.com/")) return url.replace("vimeo.com/", "player.vimeo.com/video/");
    return null; // direct video file
  };

  return (
    <div className="bg-[#080808] text-white" style={{ fontFamily: 'var(--font-body)' }}>

      {/* NAV */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 md:px-10 py-4 flex items-center justify-between bg-[#080808]/90 backdrop-blur-md border-b border-white/5">
        <Link href="/museum" className="text-xs tracking-[0.3em] uppercase text-white/25 hover:text-white/60 transition-colors"
          style={{ fontFamily: 'var(--font-title)' }}>
          SteinWiki
        </Link>
        <Link href="/collection"
          className="flex items-center gap-2 text-xs text-white/25 hover:text-white/60 transition-colors tracking-widest uppercase">
          <ArrowLeft size={12} />
          Sammlung
        </Link>
      </header>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col">
        {dbObj.image && (
          <div className="absolute inset-0 overflow-hidden">
            <img src={dbObj.image} alt="" className="w-full h-full object-cover opacity-[0.04] scale-110 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/60 via-transparent to-[#080808]" />
          </div>
        )}
        <div className="relative flex-1 flex flex-col items-center justify-center px-6 md:px-8 pt-24 pb-16">
          {dbObj.type && (
            <div className="mb-8 flex items-center gap-2">
              <div className="w-4 h-px bg-white/20" />
              <p className="text-xs tracking-[0.5em] uppercase text-white/30">{dbObj.type}</p>
              <div className="w-4 h-px bg-white/20" />
            </div>
          )}
          <div className="relative mb-12 md:mb-16 flex items-center justify-center" style={{ height: '360px', width: '100%', maxWidth: '520px' }}>
            {dbObj.image ? (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 rounded-full bg-white/[0.04] blur-3xl" />
                </div>
                <img src={dbObj.image} alt={dbObj.title}
                  className="relative max-w-full max-h-full object-contain z-10 transition-transform duration-700 hover:scale-[1.02]"
                  style={{ filter: "drop-shadow(0 40px 80px rgba(0,0,0,0.95)) drop-shadow(0 0 60px rgba(255,255,255,0.03))" }}
                />
              </>
            ) : (
              <div className="w-48 h-48 border border-white/5 flex items-center justify-center">
                <Gem size={32} className="text-white/10" />
              </div>
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light text-white/90 text-center leading-tight mb-5 max-w-3xl"
            style={{ fontFamily: 'var(--font-title)', letterSpacing: '-0.02em' }}>
            {dbObj.title}
          </h1>
          {dbObj.scientific_name && <p className="text-sm md:text-base italic text-white/25 mb-4 tracking-wide">{dbObj.scientific_name}</p>}
          {dbObj.location && (
            <div className="flex items-center gap-1.5 text-xs text-white/20 mb-10">
              <MapPin size={11} />
              <span>{dbObj.location}{dbObj.land ? `, ${dbObj.land}` : ""}</span>
            </div>
          )}
          <p className="text-xs font-mono text-white/10 mb-12">{dbObj.inventory_number}</p>
          {dbObj.description && (
            <div className="max-w-xl text-center">
              <div className="w-10 h-px bg-white/10 mx-auto mb-10" />
              <p className="text-base md:text-lg text-white/45 leading-[1.85]" style={{ fontFamily: 'var(--font-body)' }}>{dbObj.description}</p>
            </div>
          )}
          <div className="mt-20 flex flex-col items-center gap-3 text-white/10">
            <div className="w-px h-10 bg-gradient-to-b from-white/20 to-transparent" />
            <p className="text-xs tracking-[0.4em] uppercase">Details</p>
          </div>
        </div>
      </section>

      {/* PROPERTIES */}
      <section className="px-6 md:px-10 py-24 max-w-3xl mx-auto space-y-20">
        {(dbObj.scientific_name || dbObj.gruppe || dbObj.mohs_hardness || dbObj.density || dbObj.color) && (
          <div>
            <div className="flex items-center gap-3 mb-10">
              <FlaskConical size={14} className="text-white/20" />
              <p className="text-xs tracking-[0.4em] uppercase text-white/20">Wissenschaftliche Daten</p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10">
              {[
                { label: "Wissenschaftlicher Name", value: dbObj.scientific_name },
                { label: "Gruppe / Familie", value: dbObj.gruppe },
                { label: "Mohs-Härte", value: dbObj.mohs_hardness },
                { label: "Dichte", value: dbObj.density ? `${dbObj.density} g/cm³` : null },
                { label: "Farbe", value: dbObj.color },
                { label: "Material / Gewicht", value: dbObj.weight },
              ].filter(i => i.value && String(i.value).trim() !== "").map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-white/15 uppercase tracking-[0.2em] mb-2.5">{label}</p>
                  <p className="text-sm text-white/55 leading-relaxed">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {(dbObj.location || dbObj.region || dbObj.land || dbObj.gps) && (
          <div>
            <div className="flex items-center gap-3 mb-10">
              <MapPin size={14} className="text-white/20" />
              <p className="text-xs tracking-[0.4em] uppercase text-white/20">Fundort & Herkunft</p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10">
              {[
                { label: "Fundort", value: dbObj.location },
                { label: "Region", value: dbObj.region },
                { label: "Land", value: dbObj.land },
                { label: "GPS", value: dbObj.gps },
              ].filter(i => i.value && String(i.value).trim() !== "").map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-white/15 uppercase tracking-[0.2em] mb-2.5">{label}</p>
                  <p className={`text-sm text-white/55 ${label === "GPS" ? "font-mono text-xs" : ""}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {(dbObj.rarity || dbObj.condition || dbObj.estimated_value || dbObj.market_value) && (
          <div>
            <div className="flex items-center gap-3 mb-10">
              <p className="text-xs tracking-[0.4em] uppercase text-white/20">Zustand & Wert</p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
              {[
                { label: "Seltenheit", value: dbObj.rarity },
                { label: "Zustand", value: dbObj.condition },
                { label: "Schätzwert", value: dbObj.estimated_value ? `€ ${dbObj.estimated_value}` : null },
                { label: "Marktwert", value: dbObj.market_value ? `€ ${dbObj.market_value}` : null },
              ].filter(i => i.value).map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-white/15 uppercase tracking-[0.2em] mb-2.5">{label}</p>
                  <p className="text-sm text-white/55">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-white/10 mt-8 border-t border-white/5 pt-4">⚠️ Alle Wertangaben sind unverbindliche Schätzungen.</p>
          </div>
        )}
      </section>

      {/* 3D MODEL */}
      {dbObj.sketchfab_id && (
        <section className="px-6 md:px-10 pb-20 max-w-3xl mx-auto">
          <div className="border-t border-white/5 pt-16 mb-8">
            <p className="text-xs tracking-[0.4em] uppercase text-white/20 text-center mb-10">✦ Interaktives 3D-Modell ✦</p>
            <div className="relative w-full border border-white/5" style={{ paddingBottom: '56.25%' }}>
              <iframe title={dbObj.title}
                src={`https://sketchfab.com/models/${dbObj.sketchfab_id}/embed?autostart=1&ui_theme=dark&ui_infos=0&ui_watermark=0`}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
            </div>
          </div>
        </section>
      )}

      {/* VIDEO */}
      {dbObj.video_url && (
        <section className="px-6 md:px-10 pb-20 max-w-3xl mx-auto">
          <div className="border-t border-white/5 pt-16">
            <p className="text-xs tracking-[0.4em] uppercase text-white/20 text-center mb-10">✦ Video ✦</p>
            {(() => {
              const embedUrl = getVideoEmbed(dbObj.video_url);
              return embedUrl ? (
                <div className="relative w-full border border-white/5" style={{ paddingBottom: '56.25%' }}>
                  <iframe title={`${dbObj.title} Video`} src={embedUrl}
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; fullscreen" allowFullScreen />
                </div>
              ) : (
                <video src={dbObj.video_url} controls className="w-full border border-white/5" style={{ maxHeight: '500px' }} />
              );
            })()}
          </div>
        </section>
      )}

      {/* INVENTORY STAMP */}
      <section className="px-6 md:px-10 pb-24 flex justify-center">
        <div className="border border-white/5 px-10 py-8 text-center max-w-xs w-full">
          <div className="w-6 h-px bg-white/10 mx-auto mb-6" />
          <p className="text-xs text-white/15 uppercase tracking-[0.3em] mb-3">Kabinett der Naturfunde</p>
          <p className="text-sm font-mono text-white/30 mb-2">{dbObj.inventory_number}</p>
          <p className="text-xs text-white/10 leading-relaxed">Mineralogische Privatsammlung<br />Marcus Frank Heinzig · Leipzig</p>
          <div className="w-6 h-px bg-white/10 mx-auto mt-6" />
        </div>
      </section>

      {/* RELATED */}
      {related.length > 0 && (
        <section className="border-t border-white/5 py-24 px-6 md:px-10">
          <div className="flex items-center justify-between max-w-3xl mx-auto mb-16">
            <p className="text-xs tracking-[0.5em] uppercase text-white/15">Weitere Objekte</p>
            <Link href="/collection" className="flex items-center gap-1.5 text-xs tracking-widest uppercase text-white/15 hover:text-white/40 transition-colors">
              Alle <ArrowRight size={11} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-10 max-w-3xl mx-auto">
            {related.map(r => (
              <Link href={`/museum/${r.inventory_number}`} key={r.inventory_number} className="group flex flex-col items-center text-center">
                <div className="relative w-full mb-5 overflow-hidden" style={{ aspectRatio: '1/1' }}>
                  {r.image ? (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 bg-white/[0.03] rounded-full blur-2xl group-hover:bg-white/[0.06] transition-all duration-700" />
                      </div>
                      <img src={r.image} alt={r.title}
                        className="relative w-full h-full object-contain opacity-30 group-hover:opacity-70 transition-all duration-700 group-hover:scale-105"
                        style={{ filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.9))" }} />
                    </>
                  ) : (
                    <div className="w-full h-full border border-white/5 flex items-center justify-center">
                      <Gem size={24} className="text-white/10" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-white/15 uppercase tracking-widest mb-1.5">{r.type}</p>
                <p className="text-xs text-white/35 group-hover:text-white/65 transition-colors leading-snug" style={{ fontFamily: 'var(--font-title)' }}>{r.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/5 px-6 md:px-10 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 max-w-6xl mx-auto">
          <Link href="/museum" className="text-xs text-white/25 tracking-widest uppercase hover:text-white/50 transition-colors">SteinWiki</Link>
          <Link href="/collection" className="text-xs text-white/20 hover:text-white/40 transition-colors tracking-widest uppercase">← Zur Sammlung</Link>
        </div>
      </footer>

      <EasterEggs type={dbObj.type || ""} title={dbObj.title || ""} />
    </div>
  );
}