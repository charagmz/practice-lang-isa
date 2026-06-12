export interface WordScore {
  word: string;
  accuracyScore: number;
}

export interface SubScores {
  pronunciation: number;
  completeness: number;
  fluency: number;
  textMatch: number;
  timing: number;
  pronunciationApprox: number;
}

export interface EvaluationResult {
  overallScore: number;
  feedback: string;
  recognizedText: string | null;
  wordScores?: WordScore[];
  subScores?: SubScores;
}

export interface PronunciationEvaluationService {
  evaluate(phrase: string, audioBuffer: Buffer): Promise<EvaluationResult>;
}
