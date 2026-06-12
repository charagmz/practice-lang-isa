export interface Category {
  id: number;
  name: string;
  slug: string;
  display_order: number;
}

export interface Phrase {
  id: number;
  text: string;
  level: string;
  category_id: number;
  image_filename: string | null;
  translation: string | null;
  keywords: string | null;
}

export interface PhraseWithCategory extends Phrase {
  category_name: string;
  category_slug: string;
}

export interface Recording {
  id: number;
  phrase_id: number;
  audio_path: string;
  duration_ms: number | null;
  created_at: string;
}
