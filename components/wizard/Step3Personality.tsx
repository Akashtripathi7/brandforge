"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const TRAITS = [
  { id: "modern",   label: "Modern",   emoji: "⚡", desc: "Clean, forward-thinking",  bg: "#f0f4ff", border: "#bfcbff", active: "#3b5bff", glow: "rgba(59,91,255,0.18)"  },
  { id: "bold",     label: "Bold",     emoji: "🔥", desc: "Strong, confident",         bg: "#fff4f0", border: "#ffc8b5", active: "#ff5f57", glow: "rgba(255,95,87,0.18)"  },
  { id: "playful",  label: "Playful",  emoji: "🎨", desc: "Fun, approachable",         bg: "#fff0f8", border: "#ffc2e2", active: "#ff4d8d", glow: "rgba(255,77,141,0.18)" },
  { id: "minimal",  label: "Minimal",  emoji: "◻",  desc: "Simple, refined",           bg: "#f8f8f8", border: "#e0e0e0", active: "#3d3551", glow: "rgba(61,53,81,0.15)"   },
  { id: "luxury",   label: "Luxury",   emoji: "✨", desc: "Prestigious, elegant",      bg: "#fffbf0", border: "#fde68a", active: "#d97706", glow: "rgba(217,119,6,0.18)"  },
  { id: "tech",     label: "Tech",     emoji: "🤖", desc: "Innovative, futuristic",    bg: "#f3f0ff", border: "#c4b5fd", active: "#6c47ff", glow: "rgba(108,71,255,0.18)" },
  { id: "wellness", label: "Wellness", emoji: "🌿", desc: "Natural, calm, organic",    bg: "#f0fdf8", border: "#99f6d0", active: "#00b4a6", glow: "rgba(0,180,166,0.18)"  },
] as const;

export default function Step3Personality({ data, onChange }: Props) {
  const toggle = (id: string) => {
    const cur = data.brandPersonality;
    const next = cur.includes(id) ? cur.filter((p) => p !== id) : [...cur, id].slice(-3);
    onChange({ brandPersonality: next });
  };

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
          style={{ background: "linear-gradient(135deg,#fff0f8,#fce7f3)", border: "1.5px solid #fbc2e2" }}
        >
          <Sparkles className="w-7 h-7" style={{ color: "#ff4d8d" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Brand personality</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>Pick up to 3 traits that define your brand.</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {TRAITS.map((t, i) => {
          const sel = data.brandPersonality.includes(t.id);
          return (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => toggle(t.id)}
              className="relative p-4 rounded-2xl text-left transition-all"
              style={sel ? {
                background: t.bg,
                border: `2px solid ${t.border}`,
                boxShadow: `0 4px 20px ${t.glow}`,
              } : {
                background: "#faf9f7",
                border: "2px solid #e8e3f4",
              }}
            >
              {sel && (
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: t.active }}
                >
                  <span className="text-white text-[10px] font-black">✓</span>
                </motion.div>
              )}
              <span className="text-2xl mb-2 block">{t.emoji}</span>
              <span className="font-bold text-sm block" style={{ color: sel ? t.active : "#3d3551" }}>{t.label}</span>
              <span className="text-xs mt-0.5 block" style={{ color: "#b8aed0" }}>{t.desc}</span>
            </motion.button>
          );
        })}
      </div>

      {data.brandPersonality.length > 0 && (
        <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
          className="text-center text-xs" style={{ color: "#7c6f9a" }}>
          Selected: <span className="font-bold" style={{ color: "#6c47ff" }}>{data.brandPersonality.join(", ")}</span>
        </motion.p>
      )}
    </motion.div>
  );
}
