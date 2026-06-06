"use client";
import { useState } from "react";
import Link from "next/link";

type Obj = {
    id: string;
    inventory_number: string;
    title: string;
    type: string;
    image: string;
    location: string;
};

export default function NowShowingSection({ objects }: { objects: Obj[] }) {
    const [hovered, setHovered] = useState<number | null>(null);

    const items = objects.slice(0, 3);

    return (
        <section className="bg-[#080808] py-16 px-6 md:px-12">
            {/* Header */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                <div>
                    <p className="text-xs tracking-[0.3em] uppercase text-white/30 mb-4">
                        Aktuell in der Sammlung
                    </p>
                    <h2 className="text-4xl md:text-5xl font-light text-white leading-tight"
                        style={{ fontFamily: 'var(--font-title)' }}>
                        Jetzt in der<br />Sammlung
                    </h2>
                </div>
                <div className="flex flex-col justify-center gap-4">
                    <p className="text-sm text-white/40 leading-relaxed">
                        Eine kuratierte Auswahl erdgeschichtlicher Relikte, historischer Artefakte und mineralogischer Zeugnisse — zusammengetragen mit Leidenschaft und wissenschaftlichem Anspruch.
                    </p>
                    <p className="text-sm text-white/30 leading-relaxed">
                        Jedes Objekt erzählt eine eigene Geschichte und lädt dazu ein, die Vielfalt der Naturgeschichte zu entdecken und zu erleben.
                    </p>
                </div>
            </div>

            {/* Expandable image grid */}
            {items.length > 0 ? (
                <div className="flex flex-col md:flex-row gap-5 md:h-[600px]">
                    {items.map((obj, i) => (
                        <Link
                            key={obj.id}
                            href={`/museum/${obj.inventory_number}`}
                            className="relative overflow-hidden cursor-pointer transition-all duration-500 ease-in-out"
                            style={{
                                flex: hovered === i ? 3 : 1,
                                minHeight: '300px',
                            }}
                            onMouseEnter={() => setHovered(i)}
                            onMouseLeave={() => setHovered(null)}
                        >
                            {/* Image */}
                            {obj.image ? (
                                <img
                                    src={obj.image}
                                    alt={obj.title}
                                    className="absolute inset-0 w-full h-full object-cover"
                                   
                                />
                            ) : (
                                <div className="absolute inset-0 bg-white/5" />
                            )}

                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black/40 transition-opacity duration-500"
                                style={{ opacity: hovered === i ? 0.2 : 0.5 }} />

                            {/* Label at bottom */}
                            <div className="absolute bottom-0 left-0 right-0 p-5 transition-all duration-500"
                                style={{ opacity: hovered === i ? 1 : 0.4 }}>
                                <span className="text-xs text-white/50 uppercase tracking-widest block mb-1">
                                    {obj.type}
                                </span>
                                <p className="text-white font-light text-lg leading-tight"
                                    style={{ fontFamily: 'var(--font-title)' }}>
                                    {obj.title}
                                </p>
                                {obj.location && (
                                    <p className="text-white/40 text-xs mt-1">{obj.location}</p>
                                )}
                            </div>

                            {/* Arrow on hover */}
                            <div className="absolute top-5 right-5 transition-all duration-500"
                                style={{ opacity: hovered === i ? 1 : 0 }}>
                                <span className="text-white/60 text-sm">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="h-64 bg-white/5 flex items-center justify-center">
                    <p className="text-white/20 text-sm">Keine Objekte vorhanden</p>
                </div>
            )}
        </section>
    );
}