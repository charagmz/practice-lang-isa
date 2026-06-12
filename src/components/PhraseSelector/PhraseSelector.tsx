import { useEffect, useState } from "react";
import type { Category, Phrase } from "../../types";
import { fetchCategories, fetchPhrases } from "../../services/api";

interface PhraseSelectorProps {
  selectedPhrase: Phrase | null;
  onSelectPhrase: (phrase: Phrase) => void;
}

export function PhraseSelector({ selectedPhrase, onSelectPhrase }: PhraseSelectorProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats.length > 0) {
          setActiveCategory(cats[0].slug);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeCategory) return;
    setLoading(true);
    fetchPhrases({ category: activeCategory, level: "A1" })
      .then(setPhrases)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeCategory]);

  if (loading && categories.length === 0) {
    return <p className="selector-loading">Loading phrases...</p>;
  }

  return (
    <div className="phrase-selector">
      <div className="category-tabs">
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            className={`category-tab${activeCategory === cat.slug ? " active" : ""}`}
            onClick={() => setActiveCategory(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="phrases-list">
        {loading ? (
          <p className="selector-loading">Loading...</p>
        ) : phrases.length === 0 ? (
          <p className="selector-empty">No phrases available.</p>
        ) : (
          phrases.map((phrase) => (
            <button
              key={phrase.id}
              type="button"
              className={`phrase-item${selectedPhrase?.id === phrase.id ? " selected" : ""}`}
              onClick={() => onSelectPhrase(phrase)}
            >
              {phrase.text}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
