import type { PronunciationEvaluationService, EvaluationResult } from "./interfaces/pronunciation.service.interface.js";

export class MockPronunciationService implements PronunciationEvaluationService {
  async evaluate(phrase: string, _audioBuffer: Buffer): Promise<EvaluationResult> {
    const wordCount = phrase.split(/\s+/).length;
    const base = Math.max(60, 100 - wordCount * 2);
    const score = Math.min(99, base + Math.floor(Math.random() * 30));

    let feedback: string;
    if (score >= 90) {
      feedback = "Excellent! Great pronunciation!";
    } else if (score >= 75) {
      feedback = "Good job! Keep practicing.";
    } else {
      feedback = "Try again slowly.";
    }

    const words = phrase.split(/\s+/);
    const wordScores = words.map((w, i) => ({
      word: w,
      accuracyScore: Math.max(30, score - Math.floor(Math.random() * 40)),
    }));

    return {
      overallScore: score,
      feedback,
      recognizedText: phrase,
      wordScores,
      subScores: {
        pronunciation: score,
        completeness: Math.min(100, score + Math.floor(Math.random() * 15)),
        fluency: Math.min(100, score + Math.floor(Math.random() * 20)),
        textMatch: Math.min(100, score + Math.floor(Math.random() * 10)),
        timing: Math.min(100, score + Math.floor(Math.random() * 25)),
        pronunciationApprox: Math.min(100, score + Math.floor(Math.random() * 10) - 5),
      },
    };
  }
}
