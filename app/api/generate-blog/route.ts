import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { title, scientific_name, type, description, image, object_id } = await req.json();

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
          content: `Du bist Kurator und Autor für das SteinWiki — eine mineralogische Privatsammlung in Leipzig. 
Du schreibst Blogartikel für ein kultiviertes Publikum, das Naturgeschichte liebt.

Dein Schreibstil:
- Erzählerisch und lebendig, wie ein echter Museumsführer
- Fachlich korrekt, aber niemals trocken oder listenförmig
- Auf Deutsch, gehobenes Niveau — kein Übersetzungs-Deutsch
- Kein Satz beginnt mit "Das Mineral ist..." oder "Dieses Objekt ist..."
- Nutze Metaphern, historische Einordnungen, und sensorische Beschreibungen
- 4 Absätze: Einleitung (fesselnd), Entstehung/Geschichte, Wissenschaft/Eigenschaften, Bedeutung für die Sammlung

Antworte NUR mit einem JSON-Objekt, kein Markdown, kein Text davor oder danach.
Format: {"title": "...", "excerpt": "...", "content": "..."}

Der Titel soll poetisch sein, nicht nur der Objektname.
Der Excerpt soll neugierig machen (2 Sätze).
Der Content soll 350-500 Wörter haben.`
        },
        {
          role: "user",
          content: `Schreibe einen Blogartikel für die Sammlung über dieses Objekt:

Name: ${title}
Wissenschaftlicher Name: ${scientific_name || "nicht angegeben"}
Kategorie: ${type || "nicht angegeben"}
Beschreibung: ${description || "keine Beschreibung vorhanden"}

Der Artikel soll das Objekt als echtes Ausstellungsstück inszenieren — mit Geschichte, Charakter und Faszination.`
        }
      ],
      max_tokens: 1200,
    })
  });

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "";

  // Return the text AND the object image so the caller can store it
  return NextResponse.json({
    content: [{ text }],
    object_image: image || null,
    object_id: object_id || null,
  });
}