import type { ApiResponse, Category, Phrase } from "../types";

const BASE_URL = "/api";

async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  const body: ApiResponse<T> = await res.json();
  if (!body.ok) {
    throw new Error(body.error ?? "Unknown API error");
  }
  return body.data as T;
}

export function fetchCategories(): Promise<Category[]> {
  return fetchApi<Category[]>("/categories");
}

export function fetchPhrases(params?: {
  category?: string;
  level?: string;
}): Promise<Phrase[]> {
  const searchParams = new URLSearchParams();
  if (params?.category) searchParams.set("category", params.category);
  if (params?.level) searchParams.set("level", params.level);
  const qs = searchParams.toString();
  return fetchApi<Phrase[]>(`/phrases${qs ? `?${qs}` : ""}`);
}

export function fetchPhrase(id: number): Promise<Phrase> {
  return fetchApi<Phrase>(`/phrases/${id}`);
}

export interface TranslationResult {
  translatedText: string;
  keywords: { word: string; translation: string }[];
}

export function fetchTranslation(phraseId: number): Promise<TranslationResult> {
  return fetchApi<TranslationResult>(`/phrases/${phraseId}/translation`);
}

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

export async function evaluatePronunciation(phrase: string, audioBlob: Blob): Promise<EvaluationResult> {
  const formData = new FormData();
  formData.append("phrase", phrase);
  formData.append("audio", audioBlob, "recording.webm");

  const res = await fetch("/api/evaluate-pronunciation", { method: "POST", body: formData });
  const body: ApiResponse<EvaluationResult> = await res.json();
  if (!body.ok) {
    throw new Error(body.error ?? "Evaluation failed");
  }
  return body.data as EvaluationResult;
}

export interface ScoringSystemScore {
  name: string;
  descriptionEn: string;
  descriptionEs: string;
  weight: number;
}

export interface ScoringSystemQualityFlag {
  name: string;
  descriptionEn: string;
  descriptionEs: string;
}

export interface ScoringSystemWordIssue {
  name: string;
  descriptionEn: string;
  descriptionEs: string;
}

export interface ScoringSystem {
  scores: ScoringSystemScore[];
  qualityFlags: ScoringSystemQualityFlag[];
  wordIssues: ScoringSystemWordIssue[];
}

export function fetchScoringSystem(): Promise<ScoringSystem> {
  return fetchApi<ScoringSystem>("/scoring-system");
}
