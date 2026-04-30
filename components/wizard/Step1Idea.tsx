"use client";

import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const EXAMPLES = [
  "AI-powered fitness coaching app that adapts workouts to your schedule and goals",
  "Sustainable marketplace connecting local farmers with urban consumers",
  "Developer tools platform that automates code reviews and documentation",
  "Mental wellness app combining journaling, meditation, and therapy sessions",
];

export default function Step1Idea({ data, onChange }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, type: "spring", stiffness: 300 }}
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-2"
          style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", border: "1.5px solid #fde68a" }}
        >
          <Lightbulb className="w-7 h-7" style={{ color: "#f5a623" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>What&apos;s your startup idea?</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>
          Describe your product or service. The more context you give, the sharper your brand.
        </p>
      </div>

      <div className="space-y-2">
        <textarea
          value={data.startupDescription}
          onChange={(e) => onChange({ startupDescription: e.target.value })}
          placeholder="We're building a platform that helps small businesses automate their customer support using AI…"
          className="input-field w-full min-h-[140px] px-4 py-3.5 text-sm resize-none"
          style={{ borderRadius: 14 }}
          maxLength={500}
        />
        <div className="flex justify-between">
          <span className="text-xs" style={{ color: "#b8aed0" }}>Be descriptive for better results</span>
          <span className="text-xs font-mono" style={{ color: "#b8aed0" }}>{data.startupDescription.length}/500</span>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#b8aed0" }}>Try an example</p>
        <div className="grid gap-1.5">
          {EXAMPLES.map((ex) => (
            <motion.button
              key={ex} whileHover={{ x: 4, backgroundColor: "#f3f0fb" }} whileTap={{ scale: 0.99 }}
              onClick={() => onChange({ startupDescription: ex })}
              className="text-left px-4 py-2.5 rounded-xl text-xs transition-all"
              style={{ background: "#faf9f7", border: "1px solid #e8e3f4", color: "#7c6f9a" }}
            >
              &ldquo;{ex}&rdquo;
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
