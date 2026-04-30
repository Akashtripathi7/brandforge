"use client";

import { motion } from "framer-motion";
import { Palette, X } from "lucide-react";
import { useState } from "react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const PRESETS = [
  "#6c47ff","#ff4d8d","#f5a623","#00b4a6",
  "#3b5bff","#ff5f57","#10b981","#06b6d4",
  "#a855f7","#ec4899","#eab308","#0f172a",
];

const MOODS = [
  { label: "Deep & Rich",    colors: ["#6c47ff","#ff4d8d","#f5a623"] },
  { label: "Ocean Breeze",   colors: ["#06b6d4","#3b82f6","#0ea5e9"] },
  { label: "Forest Fresh",   colors: ["#10b981","#00b4a6","#84cc16"] },
  { label: "Warm & Bold",    colors: ["#ff5f57","#f5a623","#fbbf24"] },
  { label: "Luxury Night",   colors: ["#0f172a","#6c47ff","#f5a623"] },
  { label: "Soft Blossom",   colors: ["#ff4d8d","#a855f7","#ec4899"] },
];

export default function Step4Colors({ data, onChange }: Props) {
  const [custom, setCustom] = useState("#6c47ff");

  const add = (c: string) => {
    if (data.preferredColors.includes(c)) return;
    const next = data.preferredColors.length >= 3
      ? [...data.preferredColors.slice(1), c]
      : [...data.preferredColors, c];
    onChange({ preferredColors: next });
  };
  const remove = (c: string) => onChange({ preferredColors: data.preferredColors.filter((x) => x !== c) });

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
          style={{ background: "linear-gradient(135deg,#f0fdf8,#dcfce7)", border: "1.5px solid #86efac" }}
        >
          <Palette className="w-7 h-7" style={{ color: "#00b4a6" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Color preferences</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>Up to 3 colors, or skip to let AI decide.</p>
      </div>

      {/* Selected */}
      <div className="flex gap-3 justify-center min-h-[56px] items-center">
        {data.preferredColors.length === 0 ? (
          <p className="text-sm" style={{ color: "#b8aed0" }}>No colors selected — AI will choose</p>
        ) : (
          data.preferredColors.map((c) => (
            <motion.div key={c} initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative group">
              <div className="w-12 h-12 rounded-2xl shadow-md border-2 border-white" style={{ backgroundColor: c }} />
              <button
                onClick={() => remove(c)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                style={{ background: "#ff5f57", color: "#fff" }}
              >
                <X size={9} />
              </button>
              <p className="text-[10px] text-center mt-1 font-mono" style={{ color: "#b8aed0" }}>{c}</p>
            </motion.div>
          ))
        )}
      </div>

      {/* Moods */}
      <div className="space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#b8aed0" }}>Color moods</p>
        <div className="grid grid-cols-2 gap-2">
          {MOODS.map((mood) => (
            <motion.button
              key={mood.label} whileHover={{ scale: 1.02, boxShadow: "0 4px 16px rgba(108,71,255,0.12)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange({ preferredColors: mood.colors })}
              className="flex items-center gap-2.5 p-3 rounded-xl text-left transition-all"
              style={{ background: "#fff", border: "1.5px solid #e8e3f4" }}
            >
              <div className="flex gap-1 shrink-0">
                {mood.colors.map((c) => (
                  <div key={c} className="w-4 h-4 rounded-full shadow-sm border border-white/50" style={{ backgroundColor: c }} />
                ))}
              </div>
              <span className="text-xs font-semibold" style={{ color: "#3d3551" }}>{mood.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Presets */}
      <div className="space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#b8aed0" }}>Preset colors</p>
        <div className="flex flex-wrap gap-2 items-center">
          {PRESETS.map((c) => {
            const sel = data.preferredColors.includes(c);
            return (
              <motion.button
                key={c} whileHover={{ scale: 1.18 }} whileTap={{ scale: 0.9 }}
                onClick={() => add(c)}
                className="w-8 h-8 rounded-xl transition-all"
                style={{
                  backgroundColor: c,
                  border: sel ? "2.5px solid #1a1523" : "2.5px solid white",
                  boxShadow: sel ? `0 0 0 2px ${c}55, 0 4px 12px ${c}44` : "0 2px 6px rgba(0,0,0,0.12)",
                  transform: sel ? "scale(1.12)" : "scale(1)",
                }}
              />
            );
          })}
          <div className="flex items-center gap-2 ml-1">
            <input type="color" value={custom} onChange={(e) => setCustom(e.target.value)}
              className="w-8 h-8 rounded-xl cursor-pointer border-0 shadow-sm" title="Custom color" />
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => add(custom)}
              className="text-xs font-bold transition-colors"
              style={{ color: "#6c47ff" }}
            >
              Add
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
