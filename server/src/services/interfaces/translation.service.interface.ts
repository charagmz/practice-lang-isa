export interface Keyword {
  word: string;
  translation: string;
}

export interface TranslationResult {
  translatedText: string;
  keywords: Keyword[];
}

export interface TranslationService {
  translate(phrase: string): Promise<TranslationResult>;
}
