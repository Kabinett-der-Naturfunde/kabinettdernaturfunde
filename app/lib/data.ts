export const objects = [
  {
    id: "SW-2026-0001",
    title: "Ammonit – Hildoceras bifrons",
    type: "Fossil – Tierisch",
    location: "Bayern, Deutschland",
    status: "Veröffentlicht",
    date: "2026-04-18",
    description: "Gut erhaltener Ammonit aus dem Jura, gefunden in bayerischen Kalkschichten. Charakteristische Rippen und Lobenlinie deutlich sichtbar.",
    image: "public/c-1.jpg",
    region: "Europa",
    weight: "245g",
    dimensions: "12 x 9 x 3 cm",
    sketchfabId: "",
    wissenschName: "Hildoceras bifrons",
    gps: "",
  },
  {
    id: "SW-2026-0002",
    title: "Bergkristall – Quarzstufe",
    type: "Mineral",
    location: "Minas Gerais, Brasilien",
    status: "Veröffentlicht",
    date: "2026-04-19",
    description: "Natürlich gewachsene Quarzstufe mit mehreren transparenten Kristallspitzen. Hexagonales Kristallsystem, glasartiger Glanz.",
    image: "public/c-2.jpg",
    region: "Südamerika",
    weight: "890g",
    dimensions: "18 x 14 x 10 cm",
    sketchfabId: "f7d22b89ec7744d5ab8a6dafa1724ef9",
    wissenschName: "Quartz",
    gps: "",
  },
  {
    id: "SW-2026-0003",
    title: "Chondrit – NWA 869",
    type: "Meteorit",
    location: "Nordwestafrika",
    status: "Veröffentlicht",
    date: "2026-04-20",
    description: "Gewöhnlicher Chondrit der Klasse L4-6. Enthält sichtbare Chondren und Metallflecken. Gesamtgewicht ca. 38g.",
    image: "public/c-3.jpg",
    region: "Afrika",
    weight: "38g",
    dimensions: "5 x 4 x 2 cm",
    sketchfabId: "",
    wissenschName: "",
    gps: "",
  },
];

export function getNextInventoryId(): string {
  const year = new Date().getFullYear();
  const existing = objects.map(o => {
    const parts = o.id.split("-");
    return parseInt(parts[parts.length - 1]) || 0;
  });
  const maxNum = Math.max(0, ...existing);
  const next = maxNum + 1;
  return `SW-${year}-${String(next).padStart(4, "0")}`;
}

export type MuseumObject = typeof objects[0];