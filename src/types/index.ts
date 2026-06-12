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
  category_name: string;
  category_slug: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
