"use client";

import { motion } from "framer-motion";
import { Wand2 } from "lucide-react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const STYLES = [
  {
    id: "geometric", label: "Geometric", desc: "Shapes & symmetry",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="10" fill="#f0f4ff" />
        <polygon points="28,10 48,44 8,44" fill="#3b5bff" opacity="0.85" />
        <polygon points="28,18 42,42 14,42" fill="#93acff" opacity="0.5" />
      </svg>
    ),
  },
  {
    id: "minimal", label: "Minimal", desc: "Clean & refined",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="10" fill="#f8f8f8" stroke="#e8e3f4" />
        <text x="28" y="37" fontFamily="Georgia,serif" fontSize="26" fontWeight="200" fill="#1a1523" textAnchor="middle">M</text>
      </svg>
    ),
  },
  {
    id: "bold", label: "Bold", desc: "Strong & striking",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="10" fill="#1a1523" />
        <rect x="0" y="40" width="56" height="16" rx="0" fill="#f5a623" />
        <text x="28" y="34" fontFamily="sans-serif" fontSize="24" fontWeight="900" fill="white" textAnchor="middle">B</text>
      </svg>
    ),
  },
  {
    id: "playful", label: "Playful", desc: "Fun & expressive",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="14" fill="#fff0f8" />
        <circle cx="13" cy="13" r="7" fill="#ff4d8d" opacity="0.7" />
        <circle cx="44" cy="44" r="5" fill="#6c47ff" opacity="0.7" />
        <text x="28" y="35" fontFamily="sans-serif" fontSize="22" fontWeight="800" fill="#ff4d8d" textAnchor="middle">P</text>
      </svg>
    ),
  },
  {
    id: "luxury", label: "Luxury", desc: "Elegant & timeless",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="6" fill="#0f0c1a" />
        <circle cx="28" cy="28" r="22" fill="none" stroke="#f5a623" strokeWidth="0.8" />
        <text x="28" y="35" fontFamily="Georgia,serif" fontSize="22" fontWeight="400" fill="#f5a623" textAnchor="middle">L</text>
      </svg>
    ),
  },
  {
    id: "tech", label: "Tech", desc: "Digital & precise",
    preview: (
      <svg viewBox="0 0 56 56" className="w-12 h-12">
        <rect width="56" height="56" rx="10" fill="#f3f0ff" />
        <text x="28" y="34" fontFamily="monospace" fontSize="17" fontWeight="700" fill="#6c47ff" textAnchor="middle">T/</text>
        <line x1="8" y1="42" x2="22" y2="42" stroke="#6c47ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
        <line x1="34" y1="42" x2="48" y2="42" stroke="#6c47ff" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      </svg>
    ),
  },
];

export default function Step5Style({ data, onChange }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="space-y-5"
    >
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, type: "spring", stiffness: 300 }}
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-2"
          style={{ background: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "1.5px solid #fde68a" }}
        >
          <Wand2 className="w-7 h-7" style={{ color: "#d97706" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Logo style</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>Choose a visual direction. Skip to let AI decide.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {STYLES.map((s, i) => {
          const sel = data.logoStyle === s.id;
          return (
            <motion.button
              key={s.id}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.04, boxShadow: "0 6px 20px rgba(108,71,255,0.14)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onChange({ logoStyle: s.id })}
              className="p-4 rounded-2xl flex flex-col items-center gap-2 transition-all"
              style={sel ? {
                background: "#f3f0ff",
                border: "2px solid #6c47ff",
                boxShadow: "0 4px 18px rgba(108,71,255,0.2)",
              } : {
                background: "#fff",
                border: "2px solid #e8e3f4",
              }}
            >
              {s.preview}
              <div className="text-center">
                <p className="text-sm font-bold" style={{ color: sel ? "#6c47ff" : "#3d3551" }}>{s.label}</p>
                <p className="text-xs mt-0.5" style={{ color: "#b8aed0" }}>{s.desc}</p>
              </div>
              {sel && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "#6c47ff" }}>
                  <span className="text-white text-[10px] font-black">✓</span>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
