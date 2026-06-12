import { useRef, useState } from "react";

type RecorderState =
  | { phase: "idle" }
  | { phase: "requesting" }
  | { phase: "recording" }
  | { phase: "recorded"; blob: Blob; url: string };

const MAX_DURATION_MS = 10_000;

interface VoiceRecorderProps {
  onRecording?: (blob: Blob) => void;
}

export function VoiceRecorder({ onRecording }: VoiceRecorderProps) {
  const [state, setState] = useState<RecorderState>({ phase: "idle" });
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cleanup() {
    if (timer.current) clearTimeout(timer.current);
    if (stream.current) {
      stream.current.getTracks().forEach((t) => t.stop());
      stream.current = null;
    }
    mediaRecorder.current = null;
    chunks.current = [];
  }

  async function startRecording() {
    setState({ phase: "requesting" });

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = micStream;

      const recorder = new MediaRecorder(micStream, { mimeType: "audio/webm" });
      mediaRecorder.current = recorder;
      chunks.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        cleanup();
        setState({ phase: "recorded", blob, url });
        onRecording?.(blob);
      };

      recorder.start();
      setState({ phase: "recording" });

      timer.current = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, MAX_DURATION_MS);
    } catch {
      cleanup();
      setState({ phase: "idle" });
    }
  }

  function stopRecording() {
    const recorder = mediaRecorder.current;
    if (recorder && recorder.state === "recording") {
      recorder.stop();
    }
  }

  function reset() {
    if (state.phase === "recorded") {
      URL.revokeObjectURL(state.url);
    }
    cleanup();
    setState({ phase: "idle" });
  }

  return (
    <div className="voice-recorder">
      <div className="recorder-actions">
        {state.phase === "idle" && (
          <button type="button" className="action-bordered" onClick={startRecording}>
            Grabar
          </button>
        )}

        {state.phase === "requesting" && (
          <button type="button" className="action-bordered" disabled>
            Solicitando micrófono...
          </button>
        )}

        {state.phase === "recording" && (
          <>
            <button type="button" className="recorder-stop" onClick={stopRecording}>
              Detener
            </button>
            <span className="recorder-indicator" />
          </>
        )}

        {state.phase === "recorded" && (
          <>
            <audio src={state.url} controls className="recorder-playback" />
            <button type="button" className="secondary-action" onClick={reset}>
              Volver a grabar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
