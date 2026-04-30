"use client";

import { motion } from "framer-motion";
import { Tag } from "lucide-react";
import { BrandFormData } from "@/types/brand";

interface Props {
  readonly data: BrandFormData;
  readonly onChange: (data: Partial<BrandFormData>) => void;
}

const EXAMPLES = ["Nova", "Apex", "Forge", "Lumi", "Zeno"];

export default function Step6Name({ data, onChange }: Props) {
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
          style={{ background: "linear-gradient(135deg,#f0fdfc,#ccfbf1)", border: "1.5px solid #5eead4" }}
        >
          <Tag className="w-7 h-7" style={{ color: "#00b4a6" }} />
        </motion.div>
        <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Brand name</h2>
        <p className="text-sm" style={{ color: "#7c6f9a" }}>
          Have a name? Enter it. Leave blank for 5 AI suggestions.
        </p>
      </div>

      <div className="space-y-3">
        <input
          value={data.brandName}
          onChange={(e) => onChange({ brandName: e.target.value })}
          placeholder="e.g., Notion, Stripe, Vercel…"
          className="input-field w-full px-4 py-4 text-lg font-bold text-center"
          maxLength={30}
        />
        {data.brandName && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
            <div className="px-8 py-3 rounded-2xl font-black text-2xl text-white shadow-xl"
              style={{
                background: "linear-gradient(135deg,#6c47ff,#ff4d8d)",
                boxShadow: "0 8px 28px rgba(108,71,255,0.35)",
              }}>
              {data.brandName}
            </div>
          </motion.div>
        )}
      </div>

      {!data.brandName && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="p-4 rounded-2xl"
          style={{ background: "#f3f0ff", border: "1.5px solid #e8e3f4" }}>
          <p className="text-sm text-center mb-3" style={{ color: "#7c6f9a" }}>
            AI will generate names unique to your idea — like:
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {EXAMPLES.map((name) => (
              <span key={name}
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{ background: "#fff", border: "1.5px solid #e8e3f4", color: "#6c47ff" }}>
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      <div className="p-4 rounded-2xl text-center"
        style={{ background: "linear-gradient(135deg,#f0fdf8,#dcfce7)", border: "1.5px solid #86efac" }}>
        <p className="text-xs font-semibold" style={{ color: "#059669" }}>
          Ready — click <strong>Generate Brand</strong> to build your identity ✦
        </p>
      </div>
    </motion.div>
  );
}
