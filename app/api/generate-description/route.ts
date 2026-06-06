import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { title, type, scientific_name, location, gruppe } = await req.json();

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
          content: `Du bist Kurator der mineralogischen Privatsammlung SteinWiki in Leipzig.
Du schreibst prägnante Objektbeschreibungen im Stil eines hochwertigen Naturkundemuseums.

Dein Stil:
- 3 bis 5 Sätze, fließend und erzählerisch
- Auf Deutsch, klar und gehoben
- Keine Stichpunkte, keine Tabellen
- Beginne mit einer charakterisierenden Aussage über das Objekt (nicht mit dem Namen)
- Beschreibe Entstehung, Besonderheiten, und was das Objekt interessant macht
- Schreibe wie für ein Museumsschild — informativ aber lebendig

Antworte NUR mit dem Beschreibungstext, kein JSON, keine Anführungszeichen, kein Titel.`
        },
        {
          role: "user",
          content: `Schreibe eine Museumsbeschreibung für:

Name: ${title}
Wissenschaftlicher Name: ${scientific_name || "nicht angegeben"}
Kategorie: ${type || "nicht angegeben"}
Gruppe/Familie: ${gruppe || "nicht angegeben"}
Fundort: ${location || "nicht angegeben"}

Beschreibe das Objekt so, als würde ein Besucher davor stehen und mehr erfahren wollen.`
        }
      ],
      max_tokens: 300,
    })
  });

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content?.trim() || "";
  return NextResponse.json({ description: text });
}