"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";

interface VoiceAffirmationRecorderProps {
  speakerName: string;
  onChange: (audioDataUrl: string | undefined) => void;
}

export function VoiceAffirmationRecorder({
  speakerName,
  onChange,
}: VoiceAffirmationRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const startRecording = async () => {
    setError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result);
          setAudioUrl(dataUrl);
          onChange(dataUrl);
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = window.setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 9) {
            stopRecording();
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone permission denied — you can still seal with typed name & OTP.");
    }
  };

  const clearAudio = () => {
    setAudioUrl(undefined);
    setSeconds(0);
    onChange(undefined);
  };

  return (
    <div
      style={{
        padding: "14px",
        borderRadius: "10px",
        border: "1px solid var(--border-hairline)",
        backgroundColor: "var(--bg-inset)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        <div>
          <div className="field-label">Voice Affirmation (optional · 5–10s)</div>
          <div className="field-hint">
            Say: &ldquo;I, {speakerName || "your name"}, agree to these terms.&rdquo;
          </div>
        </div>

        {!recording && !audioUrl && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={startRecording}
          >
            <Mic size={14} />
            Record
          </button>
        )}

        {recording && (
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={stopRecording}
          >
            <Square size={12} fill="currentColor" />
            Stop ({seconds}s)
          </button>
        )}

        {audioUrl && !recording && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={clearAudio}
          >
            <Trash2 size={14} />
            Remove
          </button>
        )}
      </div>

      {audioUrl && (
        <audio controls src={audioUrl} style={{ width: "100%", height: "34px" }} />
      )}

      {error && (
        <div style={{ fontSize: "0.78rem", color: "var(--accent-brass)" }}>
          {error}
        </div>
      )}
    </div>
  );
}
