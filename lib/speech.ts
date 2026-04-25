"use client";

import { useRef, useState, useCallback, useEffect } from "react";

// ── Speech Recognition (STT) ────────────────────────────────────────────────

type RecognitionState = "idle" | "listening" | "processing";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySpeechRecognition = any;

export function useSpeechRecognition(onResult: (transcript: string) => void) {
  const [state, setState] = useState<RecognitionState>("idle");
  const recognitionRef = useRef<AnySpeechRecognition>(null);

  const start = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRecognitionImpl = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognitionImpl) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognitionImpl();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setState("listening");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      setState("processing");
      const transcript: string = event.results[0][0].transcript;
      onResult(transcript);
    };
    recognition.onerror = () => setState("idle");
    recognition.onend = () =>
      setState((s: RecognitionState) => (s === "listening" ? "idle" : s));

    recognitionRef.current = recognition;
    recognition.start();
  }, [onResult]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setState("idle");
  }, []);

  return { state, start, stop };
}

// ── Speech Synthesis (TTS) ──────────────────────────────────────────────────

function pickFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  // Prefer an English female voice; fall back to any English voice
  return (
    voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        /female|samantha|karen|victoria|susan|zira|aria|jenny|sonia|nova|allison/i.test(v.name)
    ) ?? voices.find((v) => v.lang.startsWith("en"))
  );
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const pendingSpeakRef = useRef<(() => void) | null>(null);

  // Eagerly load voices. Chrome fires voiceschanged asynchronously on first load.
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length === 0) return;
      voicesRef.current = v;
      // If speak() was called before voices were ready, execute it now
      if (pendingSpeakRef.current) {
        pendingSpeakRef.current();
        pendingSpeakRef.current = null;
      }
    };

    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const doSpeak = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.1;
      utterance.volume = 1;

      const voice = pickFemaleVoice(voicesRef.current);
      if (voice) utterance.voice = voice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => { setIsSpeaking(false); onEnd?.(); };
      utterance.onerror = () => { setIsSpeaking(false); onEnd?.(); };

      window.speechSynthesis.speak(utterance);
    };

    if (voicesRef.current.length > 0) {
      doSpeak();
    } else {
      // Voices not loaded yet — queue until voiceschanged fires.
      // Fallback: if voiceschanged never fires (iOS Safari quirk), speak anyway after 2s.
      pendingSpeakRef.current = doSpeak;
      setTimeout(() => {
        if (pendingSpeakRef.current === doSpeak) {
          pendingSpeakRef.current = null;
          doSpeak();
        }
      }, 2000);
    }
  }, []);

  const cancel = useCallback(() => {
    window.speechSynthesis.cancel();
    pendingSpeakRef.current = null;
    setIsSpeaking(false);
  }, []);

  return { isSpeaking, speak, cancel };
}
