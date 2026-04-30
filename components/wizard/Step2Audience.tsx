"use client";

import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const CHIPS = [
  "Entrepreneurs & Startups", "Enterprise Businesses", "Developers & Engineers",
  "Designers & Creatives", "Health & Wellness Seekers", "Gen Z (16–25)",
  "Millennials (26–40)", "Parents & Families", "Students", "Remote Workers",
  "E-commerce Sellers", "Content Creators",
];

export default function Step2Audience({ data, onChange }: Props) {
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
          style={{ background: "linear-gradient(135deg,#f5f3ff,#ede9fe)", border: "1.5px solid #ddd6fe" }}
        >
          <Users className="w-7 h-7" style={{ color: "#7c3aed" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Who&apos;s your audience?</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>Select or describe your ideal customer.</p>
      </div>

      <input
        value={data.targetAudience}
        onChange={(e) => onChange({ targetAudience: e.target.value })}
        placeholder="e.g., Small business owners aged 30–50 who want to grow online…"
        className="input-field w-full px-4 py-3.5 text-sm"
      />

      <div className="space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#b8aed0" }}>Quick select</p>
        <div className="flex flex-wrap gap-2">
          {CHIPS.map((chip) => {
            const sel = data.targetAudience === chip;
            return (
              <motion.button
                key={chip} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => onChange({ targetAudience: sel ? "" : chip })}
                className="tag px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={sel ? {
                  background: "linear-gradient(135deg,#6c47ff,#9b6bff)",
                  color: "#fff",
                  border: "1.5px solid transparent",
                  boxShadow: "0 4px 12px rgba(108,71,255,0.3)",
                } : {
                  background: "#f3f0fb",
                  color: "#6c47ff",
                  border: "1.5px solid #e8e3f4",
                }}
              >
                {chip}
              </motion.button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-center" style={{ color: "#b8aed0" }}>Skip to let AI decide</p>
    </motion.div>
  );
}
