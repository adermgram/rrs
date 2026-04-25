"use client";

import { motion } from "framer-motion";

const QUICK_ACTIONS = [
  { label: "How do I enroll?", icon: "📋" },
  { label: "What are the fees?", icon: "💰" },
  { label: "Book an appointment", icon: "📅" },
  { label: "What programs do you offer?", icon: "🎓" },
];

interface QuickActionsProps {
  onSelect: (text: string) => void;
  disabled?: boolean;
}

export default function QuickActions({ onSelect, disabled }: QuickActionsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1 md:overflow-x-visible md:flex-wrap md:justify-center md:pb-0">
      {QUICK_ACTIONS.map((action, i) => (
        <motion.button
          key={action.label}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.07 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(action.label)}
          disabled={disabled}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-sm border border-amber-500/30 bg-amber-500/10 text-amber-200 active:bg-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors touch-manipulation whitespace-nowrap"
        >
          <span>{action.icon}</span>
          <span>{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
