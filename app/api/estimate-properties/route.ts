import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { title, type, scientific_name } = await req.json();

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Du bist ein erfahrener Mineraloge und Naturkundler mit Spezialisierung auf Mineralien, Fossilien und historische Artefakte.

Gib präzise wissenschaftliche Eigenschaften für das genannte Objekt an.
Antworte NUR mit einem JSON-Objekt — kein Markdown, kein Text davor oder danach.

Format:
{
  "mohs": "Wert oder Bereich (z.B. 7 oder 6.5–7.5)",
  "density": "Wert in g/cm³ (z.B. 2.65)",
  "color": "Farbbeschreibung auf Deutsch (z.B. Wasserklar bis milchig weiß)",
  "gruppe": "Mineralgruppe oder Klassifikation auf Deutsch",
  "estimated_value": Zahl in Euro (realistischer Sammlerwert),
  "rarity": "Häufig | Gelegentlich | Selten | Sehr selten | Extrem selten"
}

Regeln:
- Bei Fossilien: mohs und density können null sein
- Farbe immer auf Deutsch, beschreibend (nicht nur "blau" sondern "tiefblau bis violett")
- Gruppe immer auf Deutsch (z.B. "Schichtsilikate" statt "phyllosilicates")
- Schätzwert für einen typischen Sammler, nicht für Auktionen
- Wenn keine genauen Daten: fundierte Schätzung basierend auf Kategorie und Typ`
        },
        {
          role: "user",
          content: `Objekt: ${title}
Wissenschaftlicher Name: ${scientific_name || "unbekannt"}
Kategorie: ${type || "unbekannt"}

Gib die wissenschaftlichen Eigenschaften und Sammlerwert an.`
        }
      ],
      max_tokens: 300,
    })
  });

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "{}";

  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return NextResponse.json(JSON.parse(clean));
  } catch {
    return NextResponse.json({});
  }
}