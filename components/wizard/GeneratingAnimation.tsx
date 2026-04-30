"use client";

import { motion, AnimatePresence } from "framer-motion";
import { GenerationStatus } from "@/types/brand";

interface StepDef {
  readonly statuses: GenerationStatus[];
  readonly label: string;
  readonly sub: string;
}

const STEPS: StepDef[] = [
  { statuses: ["thinking"], label: "Reading your idea",      sub: "Understanding brand context & personality…"     },
  { statuses: ["naming"],   label: "Crafting identity",      sub: "Names · taglines · palettes · typography…"      },
  { statuses: ["logo_1"],   label: "Logo concept 1 / 4",     sub: "Lettermark — geometric initial mark…"           },
  { statuses: ["logo_2"],   label: "Logo concept 2 / 4",     sub: "Icon + Wordmark — symbol paired with name…"     },
  { statuses: ["logo_3"],   label: "Logo concept 3 / 4",     sub: "Pure Brandmark — iconic standalone symbol…"     },
  { statuses: ["logo_4"],   label: "Logo concept 4 / 4",     sub: "Modern Wordmark — custom typography…"           },
  { statuses: ["done"],     label: "Finalising",             sub: "Assembling your complete brand system…"         },
];

const ORBS = [
  { color: "#6c47ff", size: 12, radius: 46 },
  { color: "#ff4d8d", size: 10, radius: 38 },
  { color: "#f5a623", size:  9, radius: 30 },
  { color: "#00b4a6", size:  8, radius: 22 },
];

function statusIndex(s: GenerationStatus): number {
  return STEPS.findIndex((step) => step.statuses.includes(s));
}

interface Props {
  readonly status: GenerationStatus;
}

export default function GeneratingAnimation({ status }: Props) {
  const current = statusIndex(status);
  const progress = Math.round(((current + 1) / STEPS.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animated-bg">
      {/* Soft background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(108,71,255,0.12), transparent)" }}
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="absolute bottom-1/3 right-1/3 w-64 h-64 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(255,77,141,0.1), transparent)" }}
        />
      </div>

      <div className="relative max-w-md w-full mx-6 space-y-10">

        {/* Orbital spinner */}
        <div className="flex justify-center">
          <div className="relative w-32 h-32">
            {ORBS.map((orb, i) => (
              <motion.div
                key={orb.color}
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 2.2 + i * 0.5, repeat: Infinity, ease: "linear" }}
              >
                <div
                  className="absolute rounded-full shadow-lg"
                  style={{
                    width: orb.size, height: orb.size,
                    background: orb.color,
                    top: "50%", left: "50%",
                    marginTop: -(orb.size / 2), marginLeft: -(orb.size / 2),
                    transform: `translateY(-${orb.radius}px)`,
                    boxShadow: `0 0 ${orb.size + 4}px ${orb.color}66`,
                  }}
                />
              </motion.div>
            ))}
            {/* Centre */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl"
                style={{
                  background: "linear-gradient(135deg,#6c47ff,#9b6bff)",
                  boxShadow: "0 8px 28px rgba(108,71,255,0.35)",
                }}
              >
                <span className="text-2xl">⚡</span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black" style={{ color: "#1a1523" }}>Forging your brand</h2>
          <motion.p
            key={`sub-${status}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm" style={{ color: "#7c6f9a" }}
          >
            {STEPS[current]?.sub ?? "Working on it…"}
          </motion.p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "#e8e3f4" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg,#6c47ff,#ff4d8d,#f5a623)" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <div className="flex justify-between text-xs font-medium" style={{ color: "#b8aed0" }}>
            <span>Generating…</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Step list */}
        <div className="space-y-1.5">
          <AnimatePresence mode="popLayout">
            {STEPS.slice(0, current + 1).map((step, i) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -16, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
                style={{
                  background: i === current ? "rgba(108,71,255,0.06)" : "#f3f0fb",
                  border: i === current ? "1.5px solid rgba(108,71,255,0.2)" : "1.5px solid #e8e3f4",
                }}
              >
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  {i < current ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="text-sm font-black" style={{ color: "#00b4a6" }}>✓</motion.span>
                  ) : (
                    <motion.div
                      className="w-4 h-4 rounded-full border-2 border-t-transparent"
                      style={{ borderColor: "#6c47ff", borderTopColor: "transparent" }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                </div>
                <span className="text-sm font-semibold"
                  style={{ color: i === current ? "#6c47ff" : "#b8aed0" }}>
                  {step.label}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <p className="text-center text-xs" style={{ color: "#b8aed0" }}>
          Logo generation takes ~30–60s — FLUX.1 is working hard
        </p>
      </div>
    </div>
  );
}
