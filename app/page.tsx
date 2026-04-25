"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "@/components/Avatar";
import Waveform from "@/components/Waveform";
import ChatHistory, { Message } from "@/components/ChatHistory";
import QuickActions from "@/components/QuickActions";
import { useSpeechRecognition, useSpeechSynthesis } from "@/lib/speech";
import { SCHOOL_NAME, RECEPTIONIST_NAME } from "@/lib/schoolData";

type AppState = "idle" | "listening" | "thinking" | "speaking";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const WELCOME_MESSAGE = `${getGreeting()}! Welcome to ${SCHOOL_NAME}. I'm ${RECEPTIONIST_NAME}, your virtual receptionist. How can I help you today?`;

export default function ReceptionistPage() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [hasGreeted, setHasGreeted] = useState(false);
  const [textInput, setTextInput] = useState("");
  const isProcessingRef = useRef(false);

  const { isSpeaking, speak, cancel } = useSpeechSynthesis();

  const sendMessage = useCallback(
    async (userText: string) => {
      if (isProcessingRef.current || !userText.trim()) return;
      isProcessingRef.current = true;

      const newMessages: Message[] = [
        ...messages,
        { role: "user", content: userText },
      ];
      setMessages(newMessages);
      setAppState("thinking");
      setStreamingText("");

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (!res.ok) throw new Error("API error");

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let fullText = "";

        setAppState("speaking");

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") continue;
              try {
                const { delta } = JSON.parse(data);
                fullText += delta;
                setStreamingText(fullText);
              } catch {
                // skip malformed lines
              }
            }
          }
        }

        setStreamingText("");
        setMessages((prev) => [...prev, { role: "assistant", content: fullText }]);

        speak(fullText, () => {
          setAppState("idle");
          isProcessingRef.current = false;
        });
      } catch {
        const errMsg = "I'm sorry, I had trouble connecting. Please try again in a moment.";
        setStreamingText("");
        setMessages((prev) => [...prev, { role: "assistant", content: errMsg }]);
        speak(errMsg, () => {
          setAppState("idle");
          isProcessingRef.current = false;
        });
      }
    },
    [messages, speak]
  );

  useEffect(() => {
    if (hasGreeted) return;
    setHasGreeted(true);
    const timer = setTimeout(() => {
      setMessages([{ role: "assistant", content: WELCOME_MESSAGE }]);
      setAppState("speaking");
      speak(WELCOME_MESSAGE, () => setAppState("idle"));
    }, 800);
    return () => clearTimeout(timer);
  }, [hasGreeted, speak]);

  const avatarState: "idle" | "listening" | "thinking" | "speaking" =
    appState === "listening" ? "listening"
    : appState === "thinking" ? "thinking"
    : (isSpeaking || appState === "speaking") ? "speaking"
    : "idle";

  const onSpeechResult = useCallback(
    (transcript: string) => {
      setAppState("thinking");
      sendMessage(transcript);
    },
    [sendMessage]
  );

  const { state: recState, start: startListening, stop: stopListening } =
    useSpeechRecognition(onSpeechResult);

  useEffect(() => {
    if (recState === "listening") setAppState("listening");
    else if (recState === "idle" && appState === "listening") setAppState("idle");
  }, [recState, appState]);

  const handleMicClick = () => {
    if (appState === "listening") {
      stopListening();
      setAppState("idle");
    } else if (appState === "speaking") {
      cancel();
      setAppState("listening");
      startListening();
    } else if (appState === "idle") {
      startListening();
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isProcessingRef.current) return;
    sendMessage(textInput.trim());
    setTextInput("");
  };

  const isBusy = appState === "thinking";

  const micColor = appState === "listening" ? "#3b82f6" : "#f59e0b";

  return (
    <main
      className="h-dvh flex flex-col overflow-hidden md:h-auto md:min-h-screen md:overflow-auto md:justify-between md:py-10"
      style={{ background: "linear-gradient(160deg, #060d1f 0%, #0a1628 50%, #060d1f 100%)" }}
    >
      {/* ── Header ── */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="shrink-0 flex items-center justify-between px-4 pt-4 pb-3 md:px-6 md:pt-6"
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-lg md:text-xl shrink-0">
            🎓
          </div>
          <div className="min-w-0">
            <h1 className="text-white font-bold text-sm md:text-base leading-tight truncate">{SCHOOL_NAME}</h1>
            <p className="text-amber-400/70 text-xs">Virtual Receptionist</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 text-xs font-medium">Online</span>
        </div>
      </motion.header>

      {/* ── Avatar + Waveform ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="shrink-0 flex flex-col items-center gap-3 py-3 md:py-5"
      >
        <Avatar state={avatarState} />
        <Waveform
          active={appState === "listening" || appState === "speaking"}
          color={
            appState === "listening" ? "#3b82f6"
            : appState === "speaking" ? "#10b981"
            : "#f59e0b"
          }
        />
      </motion.div>

      {/* ── Chat history ──
           Mobile: flex-1 grows + scrolls in place
           Desktop: natural height, max-h-64, then scrolls  ── */}
      <div className="flex-1 min-h-0 overflow-y-auto md:flex-none md:max-h-64 md:overflow-y-auto w-full md:max-w-xl md:mx-auto">
        <AnimatePresence>
          {(messages.length > 0 || streamingText) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ChatHistory messages={messages} streamingText={streamingText} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Controls (pinned to bottom) ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="shrink-0 flex flex-col gap-3 px-4 pt-3 pb-4 md:px-6 md:pb-6"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        {/* Quick actions */}
        <QuickActions onSelect={sendMessage} disabled={isBusy} />

        {/* Mic + text input */}
        <div className="flex items-center gap-2.5">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleMicClick}
            disabled={isBusy}
            aria-label={appState === "listening" ? "Stop listening" : "Start speaking"}
            className="shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center text-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
            style={{
              background: `radial-gradient(circle, ${micColor}22, ${micColor}0d)`,
              border: `2px solid ${micColor}66`,
              boxShadow: appState === "listening" ? `0 0 20px ${micColor}55` : `0 0 12px ${micColor}22`,
            }}
          >
            {appState === "listening" ? "🔴" : "🎤"}
          </motion.button>

          <form onSubmit={handleTextSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Or type your question..."
              disabled={isBusy}
              className="flex-1 px-3 py-3 rounded-xl text-base bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-amber-500/50 disabled:opacity-50 transition-colors min-w-0"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              disabled={isBusy || !textInput.trim()}
              className="shrink-0 px-4 py-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-medium touch-manipulation"
            >
              Send
            </motion.button>
          </form>
        </div>

        <p className="text-white/20 text-xs text-center">
          Tap 🎤 to speak · Best in Chrome or Edge
        </p>
      </motion.div>
    </main>
  );
}
