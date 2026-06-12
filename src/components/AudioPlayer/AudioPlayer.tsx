import { useEffect, useMemo, useState } from "react";

interface AudioPlayerProps {
  text: string;
}

type UiStatus =
  | { phase: "idle" }
  | { phase: "playing" }
  | { phase: "stopped" }
  | { phase: "repeat_ready" };

function getEnglishVoices() {
  if (!("speechSynthesis" in window)) {
    return [];
  }
  return window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith("en"));
}

export function AudioPlayer({ text }: AudioPlayerProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceIndex, setVoiceIndex] = useState("0");
  const [rate, setRate] = useState(0.9);
  const [status, setStatus] = useState<UiStatus>({ phase: "idle" });

  const speechSupported = useMemo(() => "speechSynthesis" in window, []);
  const selectedVoice = voices[Number(voiceIndex)];
  const hasText = text.trim().length > 0;

  useEffect(() => {
    const loadVoices = () => {
      const nextVoices = getEnglishVoices();
      setVoices(nextVoices);
      const preferredIndex = nextVoices.findIndex((v) => v.lang === "en-US");
      setVoiceIndex(String(preferredIndex >= 0 ? preferredIndex : 0));
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    setStatus({ phase: "idle" });
  }, [text]);

  function speak() {
    if (!speechSupported || !hasText) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.pitch = 1;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    }
    utterance.onstart = () => setStatus({ phase: "playing" });
    utterance.onend = () => setStatus({ phase: "stopped" });
    utterance.onerror = () => setStatus({ phase: "idle" });
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setStatus({ phase: "stopped" });
  }

  function handleRepeat() {
    setStatus({ phase: "repeat_ready" });
  }

  const statusLabel =
    status.phase === "playing"
      ? "Listening..."
      : status.phase === "stopped"
        ? "Ready to listen again."
        : status.phase === "repeat_ready"
          ? "Now say it out loud!"
          : "Ready to listen.";

  return (
    <div className="audio-player">
      <div className="controls-grid">
        <label className="control-field" htmlFor="voice-select">
          Voice
          <select
            id="voice-select"
            aria-label="English voice"
            value={voiceIndex}
            onChange={(e) => setVoiceIndex(e.target.value)}
            disabled={!speechSupported || voices.length === 0}
          >
            {voices.length === 0 ? (
              <option value="0">Default English voice</option>
            ) : (
              voices.map((voice, index) => (
                <option key={`${voice.name}-${voice.lang}`} value={index}>
                  {voice.name} ({voice.lang})
                </option>
              ))
            )}
          </select>
        </label>

        <label className="control-field" htmlFor="rate-range">
          Speed
          <input
            id="rate-range"
            type="range"
            min="0.7"
            max="1.1"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="actions">
        <button
          className="primary-action"
          type="button"
          onClick={speak}
          disabled={!speechSupported || !hasText}
        >
          Escuchar
        </button>
        <button className="secondary-action" type="button" onClick={stop} disabled={status.phase !== "playing"}>
          Stop
        </button>
        <button
          className={`action-bordered${status.phase === "repeat_ready" ? " active" : ""}`}
          type="button"
          onClick={handleRepeat}
          disabled={status.phase === "idle"}
        >
          Repetir
        </button>
      </div>

      <p className="status-message" role="status">
        {statusLabel}
      </p>

      {status.phase === "repeat_ready" && (
        <div className="repeat-prompt">
          <p className="repeat-prompt-text">Ahora dilo en voz alta</p>
        </div>
      )}
    </div>
  );
}
