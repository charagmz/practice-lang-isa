import FormData from "form-data";
import type { PronunciationEvaluationService, EvaluationResult, WordScore, SubScores } from "./interfaces/pronunciation.service.interface.js";

interface AssessmentScores {
  pronunciation: number;
  completeness: number;
  fluency: number;
  textMatch: number;
  timing: number;
  pronunciationApprox: number;
}

interface AssessmentWord {
  word: string;
  startMs: number | null;
  endMs: number | null;
  score: number | null;
  issues: string[];
}

interface AssessmentResponse {
  assessmentId: string;
  referenceText: string;
  recognizedText: string | null;
  scores: AssessmentScores | null;
  words: AssessmentWord[];
  summary: {
    status: string;
    qualityFlags: string[];
  };
}

function getFeedback(score: number): string {
  if (score >= 90) return "Excellent! Great pronunciation!";
  if (score >= 75) return "Good job! Keep practicing.";
  if (score >= 60) return "Not bad. Try again slowly.";
  return "Keep trying! Listen and repeat once more.";
}

export class PronunciationAssessmentClient implements PronunciationEvaluationService {
  private baseUrl: string;

  constructor(baseUrl = "http://127.0.0.1:8000") {
    this.baseUrl = baseUrl.trim().replace(/\/+$/, "");
  }

  async evaluate(phrase: string, audioBuffer: Buffer): Promise<EvaluationResult> {
    const form = new FormData();
    form.append("audio", audioBuffer, {
      filename: "recording.webm",
      contentType: "audio/webm",
    });
    form.append("referenceText", phrase);
    form.append("language", "en-US");

    const buffer = form.getBuffer();
    const headers = form.getHeaders();

    let res;
    try {
      res = await fetch(`${this.baseUrl}/v1/pronunciation-assessments`, {
        method: "POST",
        headers: { ...headers, ...{ "Content-Length": String(buffer.length) } },
        body: new Uint8Array(buffer),
        signal: AbortSignal.timeout(60_000),
      });
    } catch (err) {
      if (err instanceof TypeError || (err as Error)?.cause === "ECONNREFUSED" || (err as Error)?.message?.includes("fetch")) {
        throw new Error("Pronunciation assessment service is not responding. Make sure the Python service is running on port 8000.");
      }
      throw err;
    }

    if (!res.ok) {
      const errorBody = await res.text();
      let message = `Assessment API error (${res.status})`;
      try {
        const parsed = JSON.parse(errorBody);
        const detail = parsed.detail?.error?.message || parsed.detail?.message || parsed.error?.message;
        if (detail) message += `: ${detail}`;
      } catch { message += `: ${errorBody.substring(0, 200)}`; }
      throw new Error(message);
    }

    const data: AssessmentResponse = await res.json();

    const overallScore = data.scores?.pronunciation ?? 0;
    const feedback = getFeedback(overallScore);

    const wordScores: WordScore[] | undefined = data.words?.length
      ? data.words.map((w) => ({
          word: w.word,
          accuracyScore: w.score ?? 0,
        }))
      : undefined;

    const subScores: SubScores | undefined = data.scores
      ? {
          pronunciation: data.scores.pronunciation,
          completeness: data.scores.completeness,
          fluency: data.scores.fluency,
          textMatch: data.scores.textMatch,
          timing: data.scores.timing,
          pronunciationApprox: data.scores.pronunciationApprox,
        }
      : undefined;

    return {
      overallScore,
      feedback,
      recognizedText: data.recognizedText,
      wordScores,
      subScores,
    };
  }
}
