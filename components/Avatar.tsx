"use client";

import { motion } from "framer-motion";

type AvatarState = "idle" | "listening" | "thinking" | "speaking";

interface AvatarProps {
  state: AvatarState;
}

const stateColors: Record<AvatarState, string> = {
  idle: "#f59e0b",
  listening: "#3b82f6",
  thinking: "#8b5cf6",
  speaking: "#10b981",
};

const stateLabels: Record<AvatarState, string> = {
  idle: "Ready",
  listening: "Listening...",
  thinking: "Thinking...",
  speaking: "Speaking...",
};

export default function Avatar({ state }: AvatarProps) {
  const color = stateColors[state];

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Outer pulse rings */}
      <div className="relative flex items-center justify-center">
        {(state === "listening" || state === "speaking") && (
          <>
            <motion.div
              className="absolute rounded-full border-2 w-28 h-28 md:w-40 md:h-40"
              style={{ borderColor: color + "40" }}
              animate={{ scale: [1, 1.6, 1.6], opacity: [0.6, 0, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.div
              className="absolute rounded-full border-2 w-28 h-28 md:w-40 md:h-40"
              style={{ borderColor: color + "30" }}
              animate={{ scale: [1, 1.9, 1.9], opacity: [0.4, 0, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
            />
          </>
        )}

        {/* Avatar orb */}
        <motion.div
          className="relative w-28 h-28 md:w-40 md:h-40 rounded-full flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at 35% 35%, ${color}33, ${color}11)`,
            border: `2px solid ${color}66`,
            boxShadow: `0 0 40px ${color}33, 0 0 80px ${color}11`,
          }}
          animate={
            state === "idle"
              ? { scale: [1, 1.03, 1] }
              : state === "thinking"
              ? { rotate: [0, 5, -5, 0] }
              : { scale: [1, 1.05, 1] }
          }
          transition={{ duration: state === "idle" ? 3 : 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Face SVG */}
          <svg className="w-14 h-14 md:w-20 md:h-20" viewBox="0 0 80 80" fill="none">
            {/* Head */}
            <circle cx="40" cy="32" r="24" fill={color + "22"} stroke={color + "88"} strokeWidth="1.5" />
            {/* Eyes */}
            <motion.ellipse
              cx="32" cy="28" rx="3" ry={state === "speaking" ? 2 : 3}
              fill={color}
              animate={state === "speaking" ? { ry: [3, 1.5, 3] } : {}}
              transition={{ duration: 0.4, repeat: Infinity }}
            />
            <motion.ellipse
              cx="48" cy="28" rx="3" ry={state === "speaking" ? 2 : 3}
              fill={color}
              animate={state === "speaking" ? { ry: [3, 1.5, 3] } : {}}
              transition={{ duration: 0.4, repeat: Infinity, delay: 0.1 }}
            />
            {/* Mouth */}
            {state === "speaking" ? (
              <motion.ellipse
                cx="40" cy="38" rx="6" ry={3}
                fill={color + "44"} stroke={color} strokeWidth="1"
                animate={{ ry: [2, 5, 2] }}
                transition={{ duration: 0.3, repeat: Infinity }}
              />
            ) : state === "listening" ? (
              <path d="M34 38 Q40 42 46 38" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M34 38 Q40 43 46 38" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
            )}
            {/* Body/Shoulders */}
            <path
              d="M20 66 C20 54 26 50 40 50 C54 50 60 54 60 66"
              fill={color + "11"} stroke={color + "55"} strokeWidth="1.5"
            />
            {/* Collar/tie detail */}
            <path d="M37 50 L40 58 L43 50" fill={color + "44"} stroke={color + "88"} strokeWidth="1" />
          </svg>

          {/* Thinking spinner */}
          {state === "thinking" && (
            <motion.div
              className="absolute top-2 right-2 w-4 h-4 border-2 border-t-transparent rounded-full"
              style={{ borderColor: color }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
          )}
        </motion.div>
      </div>

      {/* Name badge */}
      <div className="text-center">
        <p className="text-white font-semibold text-base md:text-lg">Maya</p>
        <motion.p
          key={state}
          className="text-xs md:text-sm font-medium mt-0.5"
          style={{ color }}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {stateLabels[state]}
        </motion.p>
      </div>
    </div>
  );
}
