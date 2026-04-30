"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, Zap } from "lucide-react";
import StepIndicator from "./wizard/StepIndicator";
import Step1Idea from "./wizard/Step1Idea";
import Step2Audience from "./wizard/Step2Audience";
import Step3Personality from "./wizard/Step3Personality";
import Step4Colors from "./wizard/Step4Colors";
import Step5Style from "./wizard/Step5Style";
import Step6Name from "./wizard/Step6Name";
import GeneratingAnimation from "./wizard/GeneratingAnimation";
import BrandResults from "./BrandResults";
import { BrandFormData, BrandResult, GenerationStatus } from "@/types/brand";
import { generateBrandWithProgress } from "@/lib/brand-generator";

const INITIAL_FORM: BrandFormData = {
  startupDescription: "",
  targetAudience: "",
  brandPersonality: [],
  preferredColors: [],
  logoStyle: "",
  brandName: "",
};

const TOTAL_STEPS = 6;

export default function BrandWizard() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<BrandFormData>(INITIAL_FORM);
  const [genStatus, setGenStatus] = useState<GenerationStatus>("idle");
  const [result, setResult] = useState<BrandResult | null>(null);
  const [partialResult, setPartialResult] = useState<Partial<BrandResult>>({});
  const [error, setError] = useState<string | null>(null);

  const isGenerating = genStatus !== "idle" && genStatus !== "done" && genStatus !== "error";
  const updateForm = (data: Partial<BrandFormData>) => setFormData((p) => ({ ...p, ...data }));
  const canProceed = () => step === 1 ? formData.startupDescription.trim().length > 10 : true;

  const handleNext = async () => {
    if (step < TOTAL_STEPS) { setStep((s) => s + 1); } else { await handleGenerate(); }
  };

  const handleGenerate = async () => {
    setError(null); setPartialResult({}); setResult(null);
    try {
      const final = await generateBrandWithProgress(formData, (status, partial) => {
        setGenStatus(status);
        if (partial) setPartialResult((p) => ({ ...p, ...partial }));
      });
      setResult(final);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
      setGenStatus("error");
    }
  };

  const handleRegenerate = async () => { setResult(null); await handleGenerate(); };
  const handleTweak = () => { setResult(null); setGenStatus("idle"); setPartialResult({}); setStep(1); };

  if ((result || partialResult.brandNames) && !isGenerating) {
    return (
      <BrandResults
        result={result ?? (partialResult as BrandResult)}
        formData={formData}
        onRegenerate={handleRegenerate}
        onTweak={handleTweak}
      />
    );
  }

  return (
    <>
      {isGenerating && <GeneratingAnimation status={genStatus} />}

      <div className="min-h-screen animated-bg flex flex-col">

        {/* Header */}
        <header className="py-5 px-6 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg"
              style={{ background: "linear-gradient(135deg,#6c47ff,#ff4d8d)", boxShadow: "0 4px 14px rgba(108,71,255,0.35)" }}>
              <Zap size={15} className="text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight" style={{ color: "#1a1523" }}>BrandForge</span>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
            style={{ background: "#f3f0fb", color: "#6c47ff", border: "1px solid #e8e3f4" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Gemini + FLUX
          </motion.div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg">

            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <StepIndicator currentStep={step} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="glass rounded-3xl p-7 sm:p-9"
            >
              <AnimatePresence mode="wait">
                {step === 1 && <Step1Idea key="s1" data={formData} onChange={updateForm} />}
                {step === 2 && <Step2Audience key="s2" data={formData} onChange={updateForm} />}
                {step === 3 && <Step3Personality key="s3" data={formData} onChange={updateForm} />}
                {step === 4 && <Step4Colors key="s4" data={formData} onChange={updateForm} />}
                {step === 5 && <Step5Style key="s5" data={formData} onChange={updateForm} />}
                {step === 6 && <Step6Name key="s6" data={formData} onChange={updateForm} />}
              </AnimatePresence>

              {error && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-4 px-4 py-3 rounded-xl text-sm"
                  style={{ background: "#fff0f0", border: "1px solid #fecaca", color: "#dc2626" }}>
                  <span className="font-semibold">Error:</span> {error}
                  {error.includes("not configured") && (
                    <p className="mt-1 text-xs" style={{ color: "#ef4444" }}>
                      Add API keys to <code className="font-mono bg-red-100 px-1 rounded">.env.local</code> and restart.
                    </p>
                  )}
                </motion.div>
              )}

              <div className="flex gap-3 mt-8">
                {step > 1 && (
                  <motion.button
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setStep((s) => s - 1)}
                    className="px-5 py-3.5 rounded-xl font-semibold flex items-center gap-2 transition-all"
                    style={{ background: "#f3f0fb", color: "#6c47ff", border: "1px solid #e8e3f4" }}
                  >
                    <ArrowLeft size={16} /> Back
                  </motion.button>
                )}

                <motion.button
                  whileHover={canProceed() ? { scale: 1.02, y: -1 } : {}}
                  whileTap={canProceed() ? { scale: 0.97 } : {}}
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex-1 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                  style={canProceed() ? {
                    background: "linear-gradient(135deg,#6c47ff,#9b6bff)",
                    color: "#fff",
                    boxShadow: "0 6px 20px rgba(108,71,255,0.3)",
                  } : {
                    background: "#f3f0fb",
                    color: "#b8aed0",
                    cursor: "not-allowed",
                  }}
                >
                  {step === TOTAL_STEPS
                    ? <><Sparkles size={16} /> Generate Brand</>
                    : <>Continue <ArrowRight size={16} /></>}
                </motion.button>
              </div>

              {step !== 1 && (
                <p className="text-center text-xs mt-3" style={{ color: "#b8aed0" }}>
                  All fields optional — AI decides anything you skip
                </p>
              )}
            </motion.div>

            <motion.p key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center text-xs mt-4" style={{ color: "#b8aed0" }}>
              Step {step} of {TOTAL_STEPS}
            </motion.p>
          </div>
        </main>
      </div>
    </>
  );
}
