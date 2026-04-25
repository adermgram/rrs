"use client";

import { motion } from "framer-motion";

interface WaveformProps {
  active: boolean;
  color?: string;
  barCount?: number;
}

export default function Waveform({ active, color = "#f59e0b", barCount = 20 }: WaveformProps) {
  return (
    <div className="flex items-center justify-center gap-0.5 h-10">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full"
          style={{ backgroundColor: color, minHeight: 4 }}
          animate={
            active
              ? {
                  scaleY: [0.2, Math.random() * 0.7 + 0.5, 0.2],
                  opacity: [0.5, 1, 0.5],
                }
              : { scaleY: 0.15, opacity: 0.25 }
          }
          transition={
            active
              ? {
                  duration: 0.5 + Math.random() * 0.5,
                  repeat: Infinity,
                  delay: (i / barCount) * 0.4,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
          initial={{ scaleY: 0.15, height: 32 }}
        />
      ))}
    </div>
  );
}
