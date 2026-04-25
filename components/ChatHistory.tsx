"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatHistoryProps {
  messages: Message[];
  streamingText?: string;
}

export default function ChatHistory({ messages, streamingText }: ChatHistoryProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  if (messages.length === 0 && !streamingText) return null;

  return (
    <div className="w-full max-w-xl mx-auto space-y-3 px-4 py-2">
      <AnimatePresence initial={false}>
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80vw] sm:max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-amber-500/20 border border-amber-500/30 text-amber-50"
                  : "bg-white/5 border border-white/10 text-slate-200"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="text-amber-400 font-semibold text-xs block mb-1">Maya</span>
              )}
              {msg.content}
            </div>
          </motion.div>
        ))}

        {streamingText && (
          <motion.div
            key="streaming"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[80vw] sm:max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed bg-white/5 border border-white/10 text-slate-200">
              <span className="text-amber-400 font-semibold text-xs block mb-1">Maya</span>
              {streamingText}
              <motion.span
                className="inline-block w-0.5 h-3 bg-amber-400 ml-0.5 align-middle"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}
