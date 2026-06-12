import { useState } from "react";
import type { Phrase } from "./types";
import { PhraseSelector } from "./components/PhraseSelector/PhraseSelector";
import { PhraseCard } from "./components/PhraseCard/PhraseCard";
import { AudioPlayer } from "./components/AudioPlayer/AudioPlayer";
import { TranslationHelp } from "./components/TranslationHelp/TranslationHelp";
import { VoiceRecorder } from "./components/VoiceRecorder/VoiceRecorder";
import { EvaluationResult } from "./components/EvaluationResult/EvaluationResult";

export function App() {
  const [manualText, setManualText] = useState("");
  const [selectedPhrase, setSelectedPhrase] = useState<Phrase | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  const activeText = manualText.trim() || (selectedPhrase?.text ?? "");

  function handleSelectPhrase(phrase: Phrase) {
    setSelectedPhrase(phrase);
    setManualText("");
    setRecordedBlob(null);
  }

  return (
    <main className="app-shell">
      <section className="practice-panel" aria-labelledby="app-title">
        <div className="header-block">
          <p className="eyebrow">English listening practice</p>
          <h1 id="app-title">Listen and repeat</h1>
        </div>

        <PhraseSelector
          selectedPhrase={selectedPhrase}
          onSelectPhrase={handleSelectPhrase}
        />

        <label className="phrase-label" htmlFor="phrase-input">
          Or type a phrase
        </label>
        <textarea
          id="phrase-input"
          rows={2}
          spellCheck={false}
          placeholder={selectedPhrase ? selectedPhrase.text : "Type a phrase..."}
          value={manualText}
          onChange={(event) => {
            setManualText(event.target.value);
            if (event.target.value) setSelectedPhrase(null);
          }}
        />

        {activeText && (
          <>
            {selectedPhrase ? (
              <PhraseCard phrase={selectedPhrase} />
            ) : (
              <div className="active-phrase">
                <p className="active-phrase-text">{activeText}</p>
              </div>
            )}

            {selectedPhrase && <TranslationHelp phrase={selectedPhrase} />}

            <AudioPlayer text={activeText} />
            <VoiceRecorder onRecording={(blob) => setRecordedBlob(blob)} />
            <EvaluationResult phrase={activeText} audioBlob={recordedBlob} />
          </>
        )}
      </section>
    </main>
  );
}
