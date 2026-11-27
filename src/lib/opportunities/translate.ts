import { resolveProvider } from "@/lib/ai/llm";
import type { Opportunity } from "./store";

type ArFields = Partial<Pick<Opportunity, "titleAr" | "descriptionAr" | "documentsAr">>;

/**
 * Best-effort Arabic translation of an automatically harvested opportunity.
 * Uses the unified non-Azure AI provider (`src/lib/ai/llm.ts`). Any failure
 * returns {} and the UI falls back to the English text.
 */
export async function translateOpportunity(
  item: Pick<Opportunity, "titleEn" | "descriptionEn" | "documentsEn">,
): Promise<ArFields> {
  if (process.env.OPPORTUNITIES_TRANSLATE === "off") return {};
  const provider = await resolveProvider("general");
  if (!provider) return {};

  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.apiKey}`,
      },
      signal: AbortSignal.timeout(25_000),
      body: JSON.stringify({
        model: provider.model,
        stream: false,
        temperature: 0.1,
        max_tokens: 1400,
        messages: [
          {
            role: "system",
            content:
              "You translate academic job announcements into clear Modern Standard Arabic for Algerian mathematics students. Translate faithfully; never add facts, amounts or requirements. Keep proper names, institution names, e-mails and URLs in Latin script. Return ONLY a JSON object with keys titleAr, descriptionAr, documentsAr. descriptionAr must be a faithful summary of at most 120 words.",
          },
          {
            role: "user",
            content: JSON.stringify({
              title: item.titleEn,
              description: item.descriptionEn.slice(0, 3500),
              documents: item.documentsEn,
            }),
          },
        ],
      }),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data?.choices?.[0]?.message?.content ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return {};
    const json = JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
    const s = (v: unknown, max: number) =>
      typeof v === "string" ? v.trim().slice(0, max) : "";
    const out: ArFields = {
      titleAr: s(json.titleAr, 300),
      descriptionAr: s(json.descriptionAr, 3000),
      documentsAr: s(json.documentsAr, 3000),
    };
    return /[\u0600-\u06ff]/.test(out.titleAr || "") ? out : {};
  } catch {
    return {};
  }
}
