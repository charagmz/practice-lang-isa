import { useState } from "react";
import { evaluatePronunciation, fetchScoringSystem, type EvaluationResult as EvalData, type SubScores, type ScoringSystem } from "../../services/api";

interface EvaluationResultProps {
  phrase: string;
  audioBlob: Blob | null;
}

interface WordColor {
  word: string;
  score: number;
}

function getScoreColor(score: number): string {
  if (score >= 90) return "score-perfect";
  if (score >= 80) return "score-high";
  if (score >= 60) return "score-medium";
  if (score >= 30) return "score-medium-low";
  return "score-low";
}

function getWordColors(phrase: string, wordScores: { word: string; accuracyScore: number }[] | undefined): WordColor[] {
  const words = phrase.split(/\s+/);
  if (!wordScores?.length) return words.map((w) => ({ word: w, score: 0 }));
  return words.map((w, i) => {
    const ws = wordScores[i];
    if (ws) return { word: w, score: ws.accuracyScore };
    const found = wordScores.find((ws2) => ws2.word.toLowerCase() === w.toLowerCase().replace(/[^a-zA-Z]/g, ""));
    if (found) return { word: w, score: found.accuracyScore };
    return { word: w, score: 0 };
  });
}

const SUBSCORE_LABELS: Record<keyof SubScores, string> = {
  pronunciation: "Pronunciation",
  completeness: "Completeness",
  fluency: "Fluency",
  textMatch: "Text Match",
  timing: "Timing",
  pronunciationApprox: "Pronunciation (approx)",
};

export function EvaluationResult({ phrase, audioBlob }: EvaluationResultProps) {
  const [result, setResult] = useState<EvalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [scoringSystem, setScoringSystem] = useState<ScoringSystem | null>(null);
  const [helpLoading, setHelpLoading] = useState(false);

  async function handleEvaluate() {
    if (!audioBlob) return;
    setLoading(true);
    setError(null);
    try {
      const data = await evaluatePronunciation(phrase, audioBlob);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  }

  async function toggleHelp() {
    if (scoringSystem) {
      setShowHelp((s) => !s);
      return;
    }
    setHelpLoading(true);
    try {
      const data = await fetchScoringSystem();
      setScoringSystem(data);
      setShowHelp(true);
    } catch {
      // ignore
    } finally {
      setHelpLoading(false);
    }
  }

  const coloredWords = result ? getWordColors(phrase, result.wordScores) : [];

  return (
    <div className="evaluation-result">
      <button
        type="button"
        className="primary-action"
        onClick={handleEvaluate}
        disabled={!audioBlob || loading}
      >
        {loading ? "Evaluando..." : "Evaluar pronunciación"}
      </button>

      <button
        type="button"
        className="help-button"
        onClick={toggleHelp}
        disabled={helpLoading}
      >
        {helpLoading ? "Cargando..." : showHelp ? "Ocultar ayuda" : "¿Cómo se evalúa?"}
      </button>

      {showHelp && scoringSystem && (
        <div className="scoring-help">
          <h4>Sistema de evaluación</h4>
          <h5>Puntajes</h5>
          <ul>
            {scoringSystem.scores.map((s) => (
              <li key={s.name}>
                <strong>{s.name}</strong> ({Math.round(s.weight * 100)}%): {s.descriptionEs}
              </li>
            ))}
          </ul>
          <h5>Indicadores de calidad</h5>
          <ul>
            {scoringSystem.qualityFlags.map((f) => (
              <li key={f.name}>
                <strong>{f.name}</strong>: {f.descriptionEs}
              </li>
            ))}
          </ul>
          <h5>Problemas por palabra</h5>
          <ul>
            {scoringSystem.wordIssues.map((i) => (
              <li key={i.name}>
                <strong>{i.name}</strong>: {i.descriptionEs}
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className="evaluation-error">{error}</p>}

      {result && (
        <div className="evaluation-score-card">
          <div className="evaluation-score-value">{result.overallScore}%</div>
          <p className="evaluation-feedback">{result.feedback}</p>

          <div className="reference-words">
            <span className="reference-label">Frase de referencia:</span>
            <div className="words-row">
              {coloredWords.map((w, i) => (
                <span key={i} className={`word-chip ${getScoreColor(w.score)}`}>
                  {w.word}
                </span>
              ))}
            </div>
          </div>

          {result.recognizedText && (
            <div className="recognized-text">
              <span className="reference-label">Texto reconocido:</span>
              <p className="recognized-value">{result.recognizedText}</p>
            </div>
          )}

          {result.subScores && (
            <div className="subscores-section">
              <span className="reference-label">Desglose de puntajes:</span>
              <table className="subscores-table">
                <tbody>
                  {(Object.keys(result.subScores) as (keyof SubScores)[]).map((key) => (
                    <tr key={key}>
                      <td>{SUBSCORE_LABELS[key]}</td>
                      <td>
                        <div className="subscore-bar-container">
                          <div
                            className={`subscore-bar ${getScoreColor(result.subScores![key])}`}
                            style={{ width: `${Math.round(result.subScores![key])}%` }}
                          />
                        </div>
                      </td>
                      <td className="subscore-value">{Math.round(result.subScores![key])}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
