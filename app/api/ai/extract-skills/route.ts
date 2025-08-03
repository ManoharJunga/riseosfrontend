// /app/api/ai/extract-skills/route.ts (Next.js 13+ API route using App Router)
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyAJ8YMWoQcYbP8_ZoqaQA0Gy7slLedabaY",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Extract only the technical and soft skills from this text as a comma-separated list: \n\n${text}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const skillsText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    const skills = skillsText
      .split(/[,|\n]/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0);

    return NextResponse.json({ skills });
  } catch (error) {
    console.error("Gemini Error:", error);
    return NextResponse.json({ error: "Skill extraction failed" }, { status: 500 });
  }
}
