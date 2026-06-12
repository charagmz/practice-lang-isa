import { Router } from "express";
import { getDb, saveDb } from "../db/connection.js";
import { queryOne } from "../db/helpers.js";
import type { TranslationService } from "../services/interfaces/translation.service.interface.js";
import { MockTranslationService } from "../services/mock-translation.service.js";
import { MerriamWebsterService } from "../services/merriam-webster.service.js";
import type { Phrase } from "../models/index.js";

const router = Router();

function getTranslationService(): TranslationService {
  const apiKey = process.env.MERRIAM_WEBSTER_KEY;
  if (apiKey) {
    console.log("Using Merriam-Webster translation service.");
    return new MerriamWebsterService(apiKey);
  }
  console.log("Using mock translation service (set MERRIAM_WEBSTER_KEY for real API).");
  return new MockTranslationService();
}

router.get("/phrases/:id/translation", async (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const phrase = queryOne<Phrase>(db, `SELECT * FROM phrases WHERE id = ${Number(id)}`);
  if (!phrase) {
    res.status(404).json({ ok: false, error: "Phrase not found" });
    return;
  }

  if (phrase.translation && phrase.keywords) {
    res.json({
      ok: true,
      data: {
        translatedText: phrase.translation,
        keywords: JSON.parse(phrase.keywords),
      },
    });
    return;
  }

  try {
    const service = getTranslationService();
    const result = await service.translate(phrase.text);

    const stmt = db.prepare("UPDATE phrases SET translation = $translation, keywords = $keywords WHERE id = $id");
    stmt.bind({ $translation: result.translatedText, $keywords: JSON.stringify(result.keywords), $id: phrase.id });
    stmt.run();
    stmt.free();
    saveDb();

    res.json({ ok: true, data: result });
  } catch (error) {
    console.error("Translation error:", error);
    res.status(500).json({ ok: false, error: "Translation failed" });
  }
});

export default router;
