import { Router } from "express";
import multer from "multer";
import type { PronunciationEvaluationService } from "../services/interfaces/pronunciation.service.interface.js";
import { MockPronunciationService } from "../services/mock-pronunciation.service.js";
import { PronunciationAssessmentClient } from "../services/pronunciation-assessment-client.service.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

function getEvaluationService(): PronunciationEvaluationService {
  const apiUrl = process.env.PRONUNCIATION_API_URL;
  if (apiUrl) {
    console.log(`Using Pronunciation Assessment API at ${apiUrl}`);
    return new PronunciationAssessmentClient(apiUrl);
  }
  console.log("Using mock pronunciation service (set PRONUNCIATION_API_URL for real assessment).");
  return new MockPronunciationService();
}

function getApiUrl(): string | null {
  return process.env.PRONUNCIATION_API_URL || null;
}

const SCORING_SYSTEM_MOCK = {
  scores: [
    { name: "pronunciation", descriptionEn: "Measures how accurately the speaker pronounced each phoneme", descriptionEs: "Mide qué tan preciso fue el hablante en la pronunciación de cada fonema", weight: 0.35 },
    { name: "completeness", descriptionEn: "Measures what fraction of the expected words were detected", descriptionEs: "Mide qué fracción de las palabras esperadas fueron detectadas", weight: 0.25 },
    { name: "fluency", descriptionEn: "Measures the pace and smoothness of speech", descriptionEs: "Mide el ritmo y la fluidez del habla", weight: 0.15 },
    { name: "textMatch", descriptionEn: "Measures how well the recognized speech matches the reference text", descriptionEs: "Mide qué tan bien el discurso reconocido coincide con el texto de referencia", weight: 0.15 },
    { name: "timing", descriptionEn: "Measures whether the utterance duration is within the expected range", descriptionEs: "Mide si la duración del enunciado está dentro del rango esperado", weight: 0.1 },
  ],
  qualityFlags: [
    { name: "too_short", descriptionEn: "Audio duration below 0.5s", descriptionEs: "La duración del audio es menor a 0.5s" },
    { name: "too_long", descriptionEn: "Audio duration exceeds 10s limit", descriptionEs: "La duración del audio excede el límite de 10s" },
    { name: "low_volume", descriptionEn: "Audio volume is too low for reliable assessment", descriptionEs: "El volumen del audio es demasiado bajo para una evaluación confiable" },
    { name: "high_noise", descriptionEn: "Background noise level interferes with assessment", descriptionEs: "El nivel de ruido de fondo interfiere con la evaluación" },
    { name: "usable_audio", descriptionEn: "Audio quality is adequate for assessment", descriptionEs: "La calidad del audio es adecuada para la evaluación" },
  ],
  wordIssues: [
    { name: "omission", descriptionEn: "Expected word was not found in ASR output", descriptionEs: "La palabra esperada no se encontró en la salida de ASR" },
    { name: "substitution", descriptionEn: "Expected word was recognized as a different word", descriptionEs: "La palabra esperada fue reconocida como una palabra diferente" },
    { name: "mispronunciation", descriptionEn: "Word was recognized but phonemes deviated significantly", descriptionEs: "La palabra fue reconocida pero los fonemas se desviaron significativamente" },
    { name: "insertion", descriptionEn: "Extra word was spoken that is not in the reference text", descriptionEs: "Se habló una palabra adicional que no está en el texto de referencia" },
  ],
};

router.post("/evaluate-pronunciation", upload.single("audio"), async (req, res) => {
  const { phrase } = req.body;
  const audioBuffer = req.file?.buffer;

  if (!phrase || !audioBuffer) {
    res.status(400).json({ ok: false, error: "phrase and audio file are required" });
    return;
  }

  try {
    const service = getEvaluationService();
    const result = await service.evaluate(phrase, audioBuffer);
    res.json({ ok: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Evaluation failed";
    console.error("Evaluation error:", message);
    const isConnectionError = message.toLowerCase().includes("not responding") || message.includes("ECONNREFUSED");
    res.status(isConnectionError ? 503 : 500).json({ ok: false, error: message });
  }
});

router.get("/scoring-system", async (_req, res) => {
  const apiUrl = getApiUrl();
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/v1/scoring-system`, { signal: AbortSignal.timeout(5_000) });
      if (response.ok) {
        const data = await response.json();
        res.json({ ok: true, data });
        return;
      }
    } catch {
      console.warn("Scoring system API unavailable, using mock data");
    }
  }
  res.json({ ok: true, data: SCORING_SYSTEM_MOCK });
});

export default router;
