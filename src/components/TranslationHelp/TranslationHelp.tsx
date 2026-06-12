import { useState } from "react";
import type { Phrase } from "../../types";
import { fetchTranslation, type TranslationResult } from "../../services/api";

interface TranslationHelpProps {
  phrase: Phrase;
}

export function TranslationHelp({ phrase }: TranslationHelpProps) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (open) {
      setOpen(false);
      return;
    }

    if (result) {
      setOpen(true);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchTranslation(phrase.id);
      setResult(data);
      setOpen(true);
    } catch {
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="translation-help">
      <button
        type="button"
        className="translation-toggle"
        onClick={toggle}
        disabled={loading}
      >
        {loading ? "..." : open ? "Ocultar significado" : "Ver significado"}
      </button>

      {open && result && (
        <div className="translation-content">
          <p className="translation-text">{result.translatedText}</p>
          {result.keywords.length > 0 && (
            <div className="translation-keywords">
              {result.keywords.map((kw) => (
                <span key={kw.word} className="keyword-chip">
                  <strong>{kw.word}</strong> = {kw.translation}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
