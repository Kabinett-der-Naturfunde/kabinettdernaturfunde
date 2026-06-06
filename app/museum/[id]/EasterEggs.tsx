"use client";
import { useEffect, useState, useRef } from "react";

type Props = {
  type: string;
  title: string;
};

type Star = { x: number; y: number; height: number; duration: number; delay: number; id: number };

export default function EasterEggs({ type, title }: Props) {
  const [showCuratorNote, setShowCuratorNote] = useState(false);
  const [showShimmer, setShowShimmer] = useState(false);
  const [showMeteor, setShowMeteor] = useState(false);
  const [stars, setStars] = useState<Star[]>([]);

  const isMineral = type === "Mineral" || type === "Kristall";
  const isMeteor = type === "Meteorit";

  // Mineral shimmer
  useEffect(() => {
    if (!isMineral) return;
    const t1 = setTimeout(() => setShowShimmer(true), 800);
    const t2 = setTimeout(() => setShowShimmer(false), 2400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isMineral]);

  // Meteorite stars — generate all random values upfront, not in JSX
  useEffect(() => {
    if (!isMeteor) return;
    const generated: Star[] = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: 10 + (i * 11) % 80,
      y: 5 + (i * 7) % 50,
      height: 20 + (i * 13) % 40,
      duration: 60 + (i * 8) % 80,
      delay: i * 20,
    }));
    setStars(generated);
    const t1 = setTimeout(() => setShowMeteor(true), 300);
    const t2 = setTimeout(() => setShowMeteor(false), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isMeteor]);

  return (
    <>
      {/* MINERAL SHIMMER */}
      {isMineral && showShimmer && (
        <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "60%",
              height: "100%",
              background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, rgba(201,168,76,0.06) 55%, transparent 65%)",
              animation: "shimmerSweep 1.6s ease-in-out forwards",
            }}
          />
          <style>{`
            @keyframes shimmerSweep {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(400%); }
            }
          `}</style>
        </div>
      )}

      {/* METEORITE STARS */}
      {isMeteor && showMeteor && stars.length > 0 && (
        <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
          {stars.map(star => (
            <div
              key={star.id}
              style={{
                position: "absolute",
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: "1px",
                height: `${star.height}px`,
                borderRadius: "9999px",
                background: "linear-gradient(to bottom, rgba(255,255,255,0.8), transparent)",
                transform: "rotate(15deg)",
                animation: `meteorFall ${star.duration * 0.01 + 0.5}s ease-in forwards`,
                animationDelay: `${star.delay * 0.01}s`,
                opacity: 0,
              }}
            />
          ))}
          <style>{`
            @keyframes meteorFall {
              0% { opacity: 0; transform: rotate(15deg) translateY(-20px); }
              20% { opacity: 1; }
              100% { opacity: 0; transform: rotate(15deg) translateY(80px); }
            }
          `}</style>
        </div>
      )}

      {/* CURATOR NOTE BUTTON */}
      <button
        onClick={() => setShowCuratorNote(true)}
        className="fixed bottom-6 right-6 z-30 w-10 h-10 border border-white/10 bg-[#080808]/80 backdrop-blur-sm flex items-center justify-center text-white/20 hover:text-white/50 hover:border-white/25 transition-all"
        title="Kurator-Notiz anzeigen"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
          <path d="M11 8v4M11 14h.01" />
        </svg>
      </button>

      {/* CURATOR NOTE MODAL */}
      {showCuratorNote && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end md:items-center justify-center p-4"
          onClick={() => setShowCuratorNote(false)}
        >
          <div
            className="w-full max-w-sm bg-[#0e0e0e] border border-white/10 p-6 mb-4 md:mb-0"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs tracking-[0.4em] uppercase text-white/20"
                style={{ fontFamily: 'var(--font-title)' }}>
                Kurator-Notiz
              </p>
              <button
                onClick={() => setShowCuratorNote(false)}
                className="text-white/20 hover:text-white/50 transition-colors text-xs"
              >
                ✕
              </button>
            </div>
            <div className="border-l-2 border-white/10 pl-4">
              <p className="text-sm text-white/40 leading-relaxed"
                style={{ fontFamily: 'var(--font-title)', lineHeight: 1.8 }}>
                „{title} — eines der bemerkenswertesten Stücke dieser Sammlung.
                Erworben mit großer Sorgfalt. Zustand zum Zeitpunkt der Aufnahme: beachtenswert."
              </p>
              <p className="text-xs text-white/15 mt-4"
                style={{ fontFamily: 'var(--font-title)' }}>
                — M.F.H., Leipzig
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}