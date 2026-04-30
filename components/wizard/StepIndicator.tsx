"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const STEPS = ["Idea", "Audience", "Persona", "Colors", "Style", "Name"];

interface Props {
  readonly currentStep: number;
}

function dotBg(done: boolean, active: boolean): string {
  if (done) return "linear-gradient(135deg,#00b4a6,#10b981)";
  if (active) return "linear-gradient(135deg,#6c47ff,#9b6bff)";
  return "#f3f0fb";
}
function dotBorder(done: boolean, active: boolean): string {
  if (done) return "#00b4a6";
  if (active) return "#6c47ff";
  return "#e8e3f4";
}
function labelColor(done: boolean, active: boolean): string {
  if (active) return "#6c47ff";
  if (done) return "#00b4a6";
  return "#b8aed0";
}

export default function StepIndicator({ currentStep }: Props) {
  return (
    <div className="flex items-center justify-center">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < currentStep;
        const active = n === currentStep;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                initial={false}
                animate={{
                  scale: active ? 1.18 : 1,
                  background: dotBg(done, active),
                  boxShadow: active ? "0 0 0 4px rgba(108,71,255,0.15)" : "none",
                }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2"
                style={{
                  borderColor: dotBorder(done, active),
                  color: (done || active) ? "#fff" : "#b8aed0",
                }}
              >
                {done ? <Check size={13} strokeWidth={3} /> : <span>{n}</span>}
              </motion.div>
              <span className="text-[10px] font-semibold hidden sm:block tracking-wide"
                style={{ color: labelColor(done, active) }}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <motion.div
                initial={false}
                animate={{ background: done ? "linear-gradient(90deg,#00b4a6,#10b981)" : "#e8e3f4" }}
                transition={{ duration: 0.45 }}
                className="w-8 sm:w-10 h-0.5 mx-1 mb-5 rounded-full"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
