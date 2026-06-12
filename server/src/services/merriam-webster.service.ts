import type { TranslationService, TranslationResult, Keyword } from "./interfaces/translation.service.interface.js";

interface MerriamWebsterEntry {
  meta: {
    id: string;
    lang: string;
  };
  shortdef?: string[];
  fl?: string;
}

export class MerriamWebsterService implements TranslationService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async translate(phrase: string): Promise<TranslationResult> {
    const words = phrase
      .replace(/[^a-zA-Z\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["the", "is", "a", "an", "in", "on", "at", "to", "my", "i", "am"].includes(w.toLowerCase()));

    const keywords: Keyword[] = [];

    for (const word of words.slice(0, 4)) {
      try {
        const url = `https://www.dictionaryapi.com/api/v3/references/spanish/json/${encodeURIComponent(word)}?key=${this.apiKey}`;
        const res = await fetch(url);
        if (!res.ok) continue;

        const data: MerriamWebsterEntry[] = await res.json();
        const entry = data[0];
        if (!entry || !entry.shortdef) continue;

        const spanishDef = entry.shortdef[0];
        keywords.push({ word, translation: spanishDef });
      } catch {
        continue;
      }
    }

    const translatedText = keywords.length > 0
      ? keywords.map((k) => k.translation).join(" ")
      : `[Merriam-Webster: ${phrase}]`;

    return { translatedText, keywords };
  }
}
