"use client";

import {
  motion, AnimatePresence, useScroll, useTransform,
  useSpring, useMotionValue, useInView,
} from "framer-motion";
import { useState, useCallback, useRef, useEffect } from "react";
import {
  Download, RefreshCw, Copy, Check, ChevronLeft,
  Sparkles, Monitor, Smartphone, CreditCard, Shirt,
  ArrowUpRight, Zap, Star,
} from "lucide-react";
import { BrandResult, BrandFormData, ColorPalette } from "@/types/brand";
import { downloadPNG } from "@/lib/utils";

interface Props {
  readonly result: BrandResult;
  readonly formData: BrandFormData;
  readonly onRegenerate: () => void;
  readonly onTweak: () => void;
}

// ─── Colour helpers ───────────────────────────────────────────────────────────

function hexToRgb(hex: string) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? { r: parseInt(r[1], 16), g: parseInt(r[2], 16), b: parseInt(r[3], 16) } : null;
}
function luminance(hex: string) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return [rgb.r, rgb.g, rgb.b]
    .map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); })
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
}
function contrastColor(bg: string): string { return luminance(bg) > 0.35 ? "#1a1523" : "#ffffff"; }
function alpha(hex: string, op: number): string {
  const rgb = hexToRgb(hex);
  return rgb ? `rgba(${rgb.r},${rgb.g},${rgb.b},${op})` : hex;
}
function lighten(hex: string, amount = 0.92): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix(rgb.r)},${mix(rgb.g)},${mix(rgb.b)})`;
}

// ─── Logo display — white bg cropped + branded frame ─────────────────────────

function LogoDisplay({
  src, alt, size = 96, palette, rounded = "rounded-2xl", selected = false,
}: {
  readonly src: string; readonly alt: string; readonly size?: number;
  readonly palette: ColorPalette; readonly rounded?: string; readonly selected?: boolean;
}) {
  if (!src) return null;
  const isSvg = src.startsWith("data:image/svg+xml");
  const inner = isSvg
    ? <div style={{ width: size * 0.72, height: size * 0.72 }}
        dangerouslySetInnerHTML={{ __html: decodeURIComponent(src.replace("data:image/svg+xml;charset=utf-8,", "")) }} />
    : <img src={src} alt={alt}
        style={{ width: size * 0.72, height: size * 0.72, objectFit: "contain" }} />;

  return (
    <div
      className={`${rounded} flex items-center justify-center relative overflow-hidden`}
      style={{
        width: size, height: size,
        background: "#ffffff",
        border: selected
          ? `2.5px solid ${palette.primary}`
          : `1.5px solid ${alpha(palette.primary, 0.18)}`,
        boxShadow: selected
          ? `0 0 0 4px ${alpha(palette.primary, 0.15)}, 0 8px 28px ${alpha(palette.primary, 0.22)}`
          : `0 4px 16px rgba(0,0,0,0.08)`,
      }}
    >
      {/* Very subtle brand tint in corners */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(circle at 100% 0%, ${alpha(palette.primary, 0.04)}, transparent 60%)` }} />
      {inner}
      {/* Shine overlay */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "linear-gradient(145deg,rgba(255,255,255,0.35) 0%,transparent 50%)" }} />
    </div>
  );
}

// ─── Scroll-reveal wrapper ────────────────────────────────────────────────────

function Reveal({
  children, delay = 0, direction = "up",
}: {
  readonly children: React.ReactNode;
  readonly delay?: number;
  readonly direction?: "up" | "left" | "right" | "scale";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  let initial: { opacity: number; y?: number; x?: number; scale?: number };
  if (direction === "up")         initial = { opacity: 0, y: 40 };
  else if (direction === "left")  initial = { opacity: 0, x: -40 };
  else if (direction === "right") initial = { opacity: 0, x: 40 };
  else                            initial = { opacity: 0, scale: 0.92 };
  return (
    <motion.div ref={ref} initial={initial}
      animate={inView ? { opacity: 1, y: 0, x: 0, scale: 1 } : initial}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

// ─── Section heading ──────────────────────────────────────────────────────────

function SectionHeading({ children, badge, palette }: {
  readonly children: React.ReactNode; readonly badge?: string; readonly palette: ColorPalette;
}) {
  return (
    <div className="flex items-center gap-3 mb-7">
      <h2 className="text-2xl font-black tracking-tight" style={{ color: "#1a1523" }}>{children}</h2>
      {badge && (
        <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
          style={{ background: lighten(palette.primary, 0.9), color: palette.primary, border: `1px solid ${alpha(palette.primary, 0.2)}` }}>
          {badge}
        </span>
      )}
    </div>
  );
}

// ─── Mockups ──────────────────────────────────────────────────────────────────

function WebBannerMockup({ palette, logoUrl, name, tagline }: {
  readonly palette: ColorPalette; readonly logoUrl: string; readonly name: string; readonly tagline: string;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="w-full rounded-2xl overflow-hidden shadow-xl"
      style={{ background: "#fff", border: "1.5px solid #e8e3f4" }}>
      {/* Fake browser chrome */}
      <div className="flex items-center gap-3 px-5 py-2.5" style={{ background: "#f8f7ff", borderBottom: "1px solid #ede9f7" }}>
        <div className="flex gap-1.5">
          {["#ff5f57","#febc2e","#28c840"].map((c) => <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />)}
        </div>
        <div className="flex-1 mx-4 h-5 rounded-md flex items-center px-3 gap-2" style={{ background: "#eee9f8" }}>
          <div className="w-2 h-2 rounded-full" style={{ background: "#28c840" }} />
          <span className="text-[10px] font-medium" style={{ color: "#7c6f9a" }}>{name.toLowerCase().replace(/\s/g,"")}.io</span>
        </div>
      </div>
      {/* Nav */}
      <div className="flex items-center justify-between px-6 py-3" style={{ borderBottom: "1px solid #f3f0fb" }}>
        <div className="flex items-center gap-2">
          {logoUrl && <LogoDisplay src={logoUrl} alt={name} size={28} palette={palette} rounded="rounded-lg" />}
          <span className="font-black text-sm" style={{ color: "#1a1523" }}>{name}</span>
        </div>
        <div className="flex gap-5 items-center">
          {["Product","Pricing","Docs"].map((l) => (
            <span key={l} className="text-xs font-medium" style={{ color: "#7c6f9a" }}>{l}</span>
          ))}
          <span className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
            style={{ background: palette.primary, boxShadow: `0 3px 10px ${alpha(palette.primary, 0.3)}` }}>
            Get started
          </span>
        </div>
      </div>
      {/* Hero */}
      <div className="relative px-10 py-14 text-center overflow-hidden">
        <div className="absolute inset-0" style={{ background: lighten(palette.primary, 0.96) }} />
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-25"
          style={{ background: palette.accent }} />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full blur-2xl opacity-15"
          style={{ background: palette.secondary }} />
        <div className="relative flex flex-col items-center">
          {logoUrl && (
            <div className="mb-5">
              <LogoDisplay src={logoUrl} alt={name} size={64} palette={palette} rounded="rounded-2xl" />
            </div>
          )}
          <p className="text-xs font-black uppercase tracking-[0.22em] mb-3" style={{ color: palette.primary }}>Introducing</p>
          <h2 className="text-4xl font-black mb-3 tracking-tight" style={{ color: "#1a1523" }}>{name}</h2>
          <p className="text-sm mb-8 max-w-xs mx-auto" style={{ color: "#7c6f9a" }}>{tagline}</p>
          <div className="flex gap-3 justify-center">
            <span className="px-6 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: palette.primary, boxShadow: `0 6px 20px ${alpha(palette.primary, 0.35)}` }}>
              Start free →
            </span>
            <span className="px-6 py-2.5 rounded-xl text-sm font-semibold border-2"
              style={{ color: palette.primary, borderColor: alpha(palette.primary, 0.25), background: "#fff" }}>
              See demo
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function BusinessCardMockup({ palette, logoUrl, name, tagline }: {
  readonly palette: ColorPalette; readonly logoUrl: string; readonly name: string; readonly tagline: string;
}) {
  const fg = contrastColor(palette.primary);
  return (
    <div className="flex flex-col sm:flex-row gap-6 items-center justify-center py-4">
      {/* Front */}
      <motion.div
        initial={{ opacity: 0, rotateY: -15 }} animate={{ opacity: 1, rotateY: 0 }}
        whileHover={{ rotateY: 8, rotateX: -4, scale: 1.04, y: -6 }}
        transition={{ type: "spring", stiffness: 220 }}
        style={{ transformStyle: "preserve-3d", perspective: "800px" }}
        className="relative w-72 h-40 rounded-2xl shadow-2xl overflow-hidden cursor-pointer"
      >
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg,${palette.primary},${palette.secondary})` }} />
        <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20" style={{ background: palette.accent }} />
        <div className="relative p-6 h-full flex flex-col justify-between">
          <div className="flex items-center gap-3">
            {logoUrl && <LogoDisplay src={logoUrl} alt={name} size={36} palette={palette} rounded="rounded-xl" />}
            <span className="font-black text-xl tracking-tight" style={{ color: fg }}>{name}</span>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs italic opacity-70" style={{ color: fg }}>{tagline}</p>
            <p className="text-xs opacity-40" style={{ color: fg }}>hello@{name.toLowerCase().replace(/\s+/g,"")}.io</p>
          </div>
        </div>
      </motion.div>
      {/* Back */}
      <motion.div
        initial={{ opacity: 0, rotateY: 15 }} animate={{ opacity: 1, rotateY: 0 }}
        whileHover={{ rotateY: -8, rotateX: 4, scale: 1.04, y: -6 }}
        transition={{ type: "spring", stiffness: 220 }}
        style={{ transformStyle: "preserve-3d", perspective: "800px" }}
        className="relative w-72 h-40 rounded-2xl shadow-xl overflow-hidden cursor-pointer"
      >
        <div className="absolute inset-0" style={{ background: lighten(palette.primary, 0.94), border: `2px solid ${alpha(palette.primary, 0.15)}` }} />
        <div className="relative p-6 h-full flex flex-col items-center justify-center gap-3">
          {logoUrl && <LogoDisplay src={logoUrl} alt={name} size={52} palette={palette} rounded="rounded-xl" />}
          <div className="w-16 h-px" style={{ background: alpha(palette.primary, 0.2) }} />
          <p className="text-xs font-black tracking-[0.18em] uppercase" style={{ color: palette.primary }}>{name}</p>
        </div>
      </motion.div>
    </div>
  );
}

function slotBg(idx: number, palette: ColorPalette): string {
  if (idx === 3) return `linear-gradient(135deg,${palette.primary},${palette.secondary})`;
  if (idx === 7) return `linear-gradient(135deg,${palette.accent},${palette.secondary})`;
  return "#fff";
}

function PhoneMockup({ palette, logoUrl, name }: {
  readonly palette: ColorPalette; readonly logoUrl: string; readonly name: string;
}) {
  const slots = Array.from({ length: 12 }, (_, i) => i);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="flex items-end justify-center gap-10">
      <div className="relative">
        <div className="w-52 h-[420px] rounded-[3rem] border-[7px] border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col">
          <div className="h-7 bg-slate-100 flex items-center justify-center shrink-0">
            <div className="w-20 h-2 bg-slate-200 rounded-full" />
          </div>
          <div className="flex-1 p-4 grid grid-cols-4 gap-2.5 content-start pt-5"
            style={{ background: lighten(palette.primary, 0.97) }}>
            {slots.map((idx) => (
              <div key={idx} className="flex flex-col items-center gap-1">
                <motion.div whileHover={{ scale: 1.1 }}
                  className="w-11 h-11 rounded-[14px] shadow flex items-center justify-center"
                  style={{ background: slotBg(idx, palette), boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                  {idx === 3 && logoUrl && (
                    <LogoDisplay src={logoUrl} alt={name} size={44} palette={palette} rounded="rounded-[14px]" />
                  )}
                  {idx === 3 && !logoUrl && (
                    <span className="font-black text-sm" style={{ color: contrastColor(palette.primary) }}>{name[0]}</span>
                  )}
                </motion.div>
                <div className="w-8 h-1 rounded-full" style={{ background: "#e8e3f4" }} />
              </div>
            ))}
          </div>
          <div className="h-8 bg-white flex items-center justify-center shrink-0 border-t" style={{ borderColor: "#f3f0fb" }}>
            <div className="w-24 h-1 bg-slate-200 rounded-full" />
          </div>
        </div>
      </div>
      {/* App icon close-up */}
      <div className="flex flex-col items-center gap-3 mb-4">
        <motion.div whileHover={{ scale: 1.08, rotate: -3 }} transition={{ type: "spring", stiffness: 300 }}>
          {logoUrl
            ? <LogoDisplay src={logoUrl} alt={name} size={96} palette={palette} rounded="rounded-[26px]" />
            : (
              <div className="w-24 h-24 rounded-[26px] flex items-center justify-center shadow-xl"
                style={{ background: `linear-gradient(135deg,${palette.primary},${palette.secondary})` }}>
                <span className="text-4xl font-black" style={{ color: contrastColor(palette.primary) }}>{name[0]}</span>
              </div>
            )}
        </motion.div>
        <span className="text-xs font-semibold" style={{ color: "#3d3551" }}>{name}</span>
        <span className="text-xs -mt-1" style={{ color: "#b8aed0" }}>App</span>
      </div>
    </motion.div>
  );
}

function MerchMockup({ palette, logoUrl, name }: {
  readonly palette: ColorPalette; readonly logoUrl: string; readonly name: string;
}) {
  const fg = contrastColor(palette.primary);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-end justify-center gap-12">
      {/* T-shirt */}
      <div className="flex flex-col items-center gap-3">
        <motion.div whileHover={{ scale: 1.04, rotate: 1 }} transition={{ type: "spring", stiffness: 200 }}
          className="relative w-44 h-48">
          <svg viewBox="0 0 180 200" className="absolute inset-0 w-full h-full drop-shadow-xl">
            <defs>
              <linearGradient id="tshirt-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={palette.primary} />
                <stop offset="100%" stopColor={palette.secondary} />
              </linearGradient>
            </defs>
            <path d="M55,12 L18,42 L40,55 L40,175 L140,175 L140,55 L162,42 L125,12 L100,26 Q90,38 80,26 Z" fill="url(#tshirt-g)" />
            <path d="M55,12 L18,42 L40,55 L40,175 L140,175 L140,55 L162,42 L125,12 L100,26 Q90,38 80,26 Z" fill="none" stroke={alpha(fg, 0.08)} strokeWidth="1" />
          </svg>
          <div className="relative flex flex-col items-center mt-14 gap-2">
            {logoUrl && <LogoDisplay src={logoUrl} alt={name} size={44} palette={palette} rounded="rounded-xl" />}
            <p className="text-[11px] font-black tracking-[0.15em] uppercase" style={{ color: fg, opacity: 0.85 }}>{name}</p>
          </div>
        </motion.div>
        <span className="text-xs font-medium" style={{ color: "#7c6f9a" }}>T-Shirt</span>
      </div>
      {/* Tote */}
      <div className="flex flex-col items-center gap-3">
        <motion.div whileHover={{ scale: 1.04, rotate: -1 }} transition={{ type: "spring", stiffness: 200 }}
          className="relative w-36 h-40">
          <svg viewBox="0 0 140 160" className="absolute inset-0 w-full h-full drop-shadow-xl">
            <path d="M20,30 L10,140 L130,140 L120,30 Z" fill={palette.primary} />
            <path d="M45,30 Q45,8 70,8 Q95,8 95,30" fill="none" stroke={palette.secondary} strokeWidth="6" strokeLinecap="round" />
            <rect x="10" y="28" width="120" height="6" rx="3" fill={palette.secondary} />
          </svg>
          <div className="relative flex flex-col items-center mt-10 gap-1.5">
            {logoUrl && <LogoDisplay src={logoUrl} alt={name} size={40} palette={palette} rounded="rounded-xl" />}
            <p className="text-[10px] font-black tracking-widest uppercase" style={{ color: fg, opacity: 0.8 }}>{name}</p>
          </div>
        </motion.div>
        <span className="text-xs font-medium" style={{ color: "#7c6f9a" }}>Tote</span>
      </div>
      {/* Mug */}
      <div className="flex flex-col items-center gap-3">
        <motion.div whileHover={{ rotate: -5, scale: 1.06 }} transition={{ type: "spring", stiffness: 200 }}
          className="relative w-32 h-32">
          <svg viewBox="0 0 130 130" className="w-full h-full drop-shadow-xl">
            <defs>
              <linearGradient id="mug-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.secondary} />
                <stop offset="100%" stopColor={palette.primary} />
              </linearGradient>
            </defs>
            <ellipse cx="58" cy="110" rx="44" ry="9" fill={alpha(palette.primary, 0.15)} />
            <path d="M14,32 L14,106 Q14,118 58,118 Q102,118 102,106 L102,32 Z" fill="url(#mug-g)" />
            <path d="M102,48 Q124,48 124,66 Q124,84 102,84 Z" fill={palette.secondary} />
            <ellipse cx="58" cy="32" rx="44" ry="11" fill={palette.secondary} />
          </svg>
          {/* Logo overlaid on mug center */}
          {logoUrl && (
            <div className="absolute" style={{ top: "35%", left: "50%", transform: "translate(-50%,-50%)" }}>
              <LogoDisplay src={logoUrl} alt={name} size={34} palette={palette} rounded="rounded-lg" />
            </div>
          )}
          {!logoUrl && (
            <div className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: 12 }}>
              <span className="text-xs font-black" style={{ color: fg, opacity: 0.85 }}>{name.slice(0,5)}</span>
            </div>
          )}
        </motion.div>
        <span className="text-xs font-medium" style={{ color: "#7c6f9a" }}>Mug</span>
      </div>
    </motion.div>
  );
}

// ─── Colour swatch ────────────────────────────────────────────────────────────

function ColorSwatch({ color, label }: { readonly color: string; readonly label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(color);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }, [color]);
  return (
    <motion.div whileHover={{ y: -5, scale: 1.06 }} className="flex flex-col items-center gap-1.5 cursor-pointer group" onClick={copy}>
      <div className="relative w-14 h-14 rounded-2xl shadow-md border-2 border-white overflow-hidden" style={{ backgroundColor: color }}>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          {copied ? <Check size={15} className="text-white" /> : <Copy size={13} className="text-white" />}
        </div>
      </div>
      <p className="text-xs font-semibold" style={{ color: "#7c6f9a" }}>{label}</p>
      <p className="text-[10px] font-mono" style={{ color: "#b8aed0" }}>{color}</p>
    </motion.div>
  );
}

// ─── Logo Card ────────────────────────────────────────────────────────────────

function LogoCard({ variation, palette, index, isSelected, onSelect }: {
  readonly variation: {
    id: string; imageUrl: string; style: string;
    conceptName?: string; description: string;
    reasoning?: string; suggestedUsage?: string;
  };
  readonly palette: ColorPalette;
  readonly index: number;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
}) {
  const loading = !variation.imageUrl;

  const handleDownload = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!variation.imageUrl) return;
    if (variation.imageUrl.startsWith("data:image/svg+xml")) {
      downloadPNG(decodeURIComponent(variation.imageUrl.replace("data:image/svg+xml;charset=utf-8,", "")), `logo-v${index + 1}`);
    } else {
      const a = document.createElement("a");
      a.href = variation.imageUrl;
      a.download = `logo-${variation.style.toLowerCase().replace(/\s+/g,"-")}-v${index + 1}.jpg`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }
  }, [variation, index]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.09, type: "spring", stiffness: 160 }}
      whileHover={{ y: -8 }}
      onClick={loading ? undefined : onSelect}
      className="group rounded-2xl overflow-hidden transition-all bg-white cursor-pointer relative"
      style={{
        border: isSelected ? `2px solid ${palette.primary}` : "1.5px solid #e8e3f4",
        boxShadow: isSelected
          ? `0 0 0 4px ${alpha(palette.primary, 0.12)}, 0 16px 40px ${alpha(palette.primary, 0.18)}`
          : "0 4px 16px rgba(0,0,0,0.06)",
      }}
    >
      {/* Selected star badge */}
      {isSelected && !loading && (
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: palette.primary, boxShadow: `0 2px 8px ${alpha(palette.primary, 0.4)}` }}
        >
          <Star size={11} fill="white" className="text-white" />
        </motion.div>
      )}

      {/* Preview — white background, logo centered */}
      <div className="relative flex items-center justify-center p-6" style={{ minHeight: 220 }}>
        {/* Clean white bg with subtle grid */}
        <div className="absolute inset-0" style={{
          background: isSelected ? lighten(palette.primary, 0.97) : "#fefefe",
          borderBottom: `1px solid ${isSelected ? alpha(palette.primary, 0.12) : "#f3f0fb"}`,
        }} />

        {loading ? (
          <div className="relative flex flex-col items-center gap-3">
            <motion.div
              className="w-10 h-10 rounded-full border-2 border-t-transparent"
              style={{ borderColor: palette.primary, borderTopColor: "transparent" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            <p className="text-xs" style={{ color: "#b8aed0" }}>Generating…</p>
          </div>
        ) : (
          <motion.div className="relative" whileHover={{ scale: 1.06 }} transition={{ type: "spring", stiffness: 260 }}>
            <LogoDisplay
              src={variation.imageUrl}
              alt={variation.style}
              size={160}
              palette={palette}
              rounded="rounded-2xl"
              selected={isSelected}
            />
          </motion.div>
        )}

        {/* Style badge */}
        <div className="absolute top-3 left-3">
          <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full"
            style={{ background: lighten(palette.primary, 0.88), color: palette.primary, border: `1px solid ${alpha(palette.primary, 0.2)}` }}>
            {variation.style || "Custom"}
          </span>
        </div>
        {/* Index — only when not selected */}
        {!isSelected && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: "#f3f0fb", color: "#b8aed0", border: "1px solid #e8e3f4" }}>
              V{index + 1}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 space-y-2.5">
        {variation.conceptName && (
          <p className="text-sm font-black leading-tight" style={{ color: "#1a1523" }}>{variation.conceptName}</p>
        )}
        <p className="text-xs leading-relaxed" style={{ color: "#7c6f9a" }}>{variation.description}</p>
        {variation.reasoning && (
          <p className="text-xs italic leading-relaxed border-l-2 pl-2.5" style={{ color: "#b8aed0", borderColor: alpha(palette.primary, 0.35) }}>
            {variation.reasoning}
          </p>
        )}
        {variation.suggestedUsage && (
          <div className="flex items-start gap-1.5">
            <ArrowUpRight size={11} style={{ color: "#b8aed0", marginTop: 2, flexShrink: 0 }} />
            <span className="text-xs" style={{ color: "#b8aed0" }}>{variation.suggestedUsage}</span>
          </div>
        )}
        {!loading && (
          <div className="flex gap-2 mt-1">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={loading ? undefined : onSelect}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all"
              style={isSelected ? {
                background: palette.primary, color: "#fff",
                boxShadow: `0 4px 14px ${alpha(palette.primary, 0.3)}`,
              } : {
                background: lighten(palette.primary, 0.9), color: palette.primary,
                border: `1.5px solid ${alpha(palette.primary, 0.2)}`,
              }}
            >
              {isSelected ? <><Star size={10} fill="currentColor" /> Selected</> : "Use this logo"}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
              onClick={handleDownload}
              className="px-3 py-2 rounded-xl transition-all"
              style={{ background: "#f3f0fb", color: "#7c6f9a", border: "1.5px solid #e8e3f4" }}
            >
              <Download size={12} />
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Floating cursor glow ─────────────────────────────────────────────────────

function CursorGlow({ palette }: { readonly palette: ColorPalette }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 80, damping: 20 });
  const sy = useSpring(y, { stiffness: 80, damping: 20 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => { x.set(e.clientX); y.set(e.clientY); };
    const show = () => setVisible(true);
    const hide = () => setVisible(false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseenter", show);
    window.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseenter", show);
      window.removeEventListener("mouseleave", hide);
    };
  }, [x, y]);

  if (!visible) return null;
  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-0"
      style={{
        x: sx, y: sy,
        translateX: "-50%", translateY: "-50%",
        width: 400, height: 400,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${alpha(palette.primary, 0.05)}, transparent 70%)`,
      }}
    />
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "website", label: "Website",       icon: Monitor    },
  { id: "card",    label: "Business Card", icon: CreditCard },
  { id: "app",     label: "App Icon",      icon: Smartphone },
  { id: "merch",   label: "Merch",         icon: Shirt      },
] as const;

type TabId = typeof TABS[number]["id"];

export default function BrandResults({ result, formData, onRegenerate, onTweak }: Props) {
  const [selName, setSelName] = useState(result.brandNames?.[0] ?? "");
  const [selTagline, setSelTagline] = useState(result.taglines?.[0] ?? result.tagline ?? "");
  const [palIdx, setPalIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>("website");
  const [copiedTagline, setCopiedTagline] = useState(false);
  const [selectedLogoIdx, setSelectedLogoIdx] = useState(0);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY       = useTransform(scrollYProgress, [0, 1], ["0%", "32%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroScale   = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const titleY      = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const displayName = formData.brandName || selName;
  const palette = result.colorPalettes?.[palIdx] ?? result.colorPalettes?.[0];

  // Active logo = selected index or first with image
  const selectedLogo = result.logoVariations?.[selectedLogoIdx]
    ?? result.logoVariations?.find((v) => v.imageUrl)
    ?? result.logoVariations?.[0];

  if (!palette) return null;
  const fg = contrastColor(palette.primary);

  const copyTagline = async () => {
    await navigator.clipboard.writeText(selTagline);
    setCopiedTagline(true); setTimeout(() => setCopiedTagline(false), 2000);
  };

  const activeLogo = selectedLogo?.imageUrl ?? "";

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ background: "#faf9f7" }}>
      <CursorGlow palette={palette} />

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative overflow-hidden" style={{ minHeight: "90vh" }}>
        {/* Parallax bg */}
        <motion.div style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="absolute inset-0 origin-center">
          <div className="absolute inset-0"
            style={{ background: `linear-gradient(145deg,${palette.primary} 0%,${palette.secondary} 55%,${alpha(palette.accent, 0.9)} 100%)` }} />
          {/* Grain */}
          <div className="absolute inset-0 opacity-[0.05]"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
          {/* Blobs */}
          <motion.div animate={{ scale: [1, 1.16, 1], x: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full blur-3xl opacity-30"
            style={{ background: palette.accent }} />
          <motion.div animate={{ scale: [1.1, 1, 1.1], x: [0, -14, 0] }} transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: palette.secondary }} />
        </motion.div>

        {/* Nav */}
        <nav className="relative z-10 flex items-center justify-between px-8 py-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: alpha(fg, 0.18) }}>
              <Zap size={14} style={{ color: fg }} />
            </div>
            <span className="font-extrabold text-base tracking-tight" style={{ color: fg }}>BrandForge</span>
          </div>
          <div className="flex gap-2">
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onTweak}
              className="px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1"
              style={{ borderColor: alpha(fg, 0.22), color: fg, background: alpha(fg, 0.1) }}>
              <ChevronLeft size={13} /> Tweak
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onRegenerate}
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
              style={{ background: alpha(fg, 0.18), color: fg }}>
              <RefreshCw size={12} /> Regenerate
            </motion.button>
          </div>
        </nav>

        {/* Hero content */}
        <motion.div style={{ y: titleY, opacity: titleOpacity, minHeight: "calc(90vh - 80px)" }}
          className="relative z-10 flex flex-col items-center justify-center px-6 pb-16 text-center">

          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: -14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-8"
            style={{ background: alpha(fg, 0.14), color: fg, border: `1px solid ${alpha(fg, 0.22)}` }}>
            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.4, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full" style={{ background: palette.accent }} />
            Brand identity ready
          </motion.div>

          {/* Floating logo — uses selectedLogo */}
          {activeLogo && (
            <motion.div initial={{ scale: 0.5, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 180 }} className="mb-8">
              <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
                <LogoDisplay src={activeLogo} alt={displayName} size={112} palette={palette} rounded="rounded-[28px]" />
              </motion.div>
            </motion.div>
          )}

          {/* Brand name */}
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="text-6xl sm:text-8xl font-black tracking-tight mb-5 leading-none" style={{ color: fg }}>
            {displayName}
          </motion.h1>

          {/* Tagline */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
            className="flex items-center gap-2 mb-10">
            <p className="text-lg sm:text-xl font-medium italic" style={{ color: alpha(fg, 0.8) }}>
              &ldquo;{selTagline}&rdquo;
            </p>
            <button onClick={copyTagline} style={{ color: alpha(fg, 0.6) }} className="hover:opacity-100 transition-opacity">
              {copiedTagline ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </motion.div>

          {/* Palette switcher */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="flex gap-2 flex-wrap justify-center">
            {result.colorPalettes?.map((p, i) => (
              <motion.button key={p.name} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}
                onClick={() => setPalIdx(i)}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all"
                style={palIdx === i ? {
                  background: alpha(fg, 0.9), color: palette.primary,
                  border: "1px solid transparent",
                  boxShadow: `0 4px 18px ${alpha(palette.primary, 0.3)}`,
                } : {
                  background: alpha(fg, 0.12), color: fg,
                  border: `1px solid ${alpha(fg, 0.2)}`,
                }}>
                <div className="flex gap-1">
                  {[p.primary, p.accent].map((c) => <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />)}
                </div>
                {p.name}
                {i === 0 && <span className="opacity-60">★</span>}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          className="relative z-10 flex justify-center pb-8">
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}
            className="flex flex-col items-center gap-1" style={{ color: alpha(fg, 0.4) }}>
            <div className="w-px h-7 bg-current rounded-full" />
            <span className="text-[10px] font-bold tracking-widest uppercase">Scroll</span>
          </motion.div>
        </motion.div>
      </div>

      {/* ── CONTENT ──────────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 py-20 space-y-28">

        {/* Brand names */}
        {!formData.brandName && result.brandNames?.length > 0 && (
          <Reveal>
            <SectionHeading badge="AI Generated" palette={palette}>Name suggestions</SectionHeading>
            <div className="flex flex-wrap gap-3">
              {result.brandNames.map((name, i) => (
                <Reveal key={name} delay={i * 0.06} direction="scale">
                  <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setSelName(name)}
                    className="px-7 py-3.5 rounded-2xl font-black text-2xl transition-all"
                    style={selName === name ? {
                      background: `linear-gradient(135deg,${palette.primary},${palette.secondary})`,
                      color: fg, boxShadow: `0 8px 28px ${alpha(palette.primary, 0.35)}`,
                      border: "1.5px solid transparent",
                    } : {
                      background: "#fff", color: "#1a1523",
                      border: "1.5px solid #e8e3f4",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}>
                    {name}
                  </motion.button>
                </Reveal>
              ))}
            </div>
          </Reveal>
        )}

        {/* Taglines */}
        {result.taglines?.length > 1 && (
          <Reveal>
            <SectionHeading badge="AI Generated" palette={palette}>Taglines</SectionHeading>
            <div className="grid gap-2">
              {result.taglines.map((tl, i) => (
                <Reveal key={tl} delay={i * 0.07} direction="left">
                  <motion.button whileHover={{ x: 8 }} onClick={() => setSelTagline(tl)}
                    className="flex items-center gap-4 text-left px-6 py-4 rounded-2xl font-medium italic transition-all w-full"
                    style={selTagline === tl ? {
                      background: lighten(palette.primary, 0.92),
                      border: `2px solid ${alpha(palette.primary, 0.35)}`,
                      color: palette.primary,
                      boxShadow: `0 4px 16px ${alpha(palette.primary, 0.1)}`,
                    } : {
                      background: "#fff", border: "2px solid #e8e3f4", color: "#7c6f9a",
                    }}>
                    <span className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: selTagline === tl ? palette.primary : "#e8e3f4" }} />
                    &ldquo;{tl}&rdquo;
                  </motion.button>
                </Reveal>
              ))}
            </div>
          </Reveal>
        )}

        {/* Logo variations */}
        <Reveal>
          <div className="flex items-center justify-between mb-7">
            <SectionHeading badge="FLUX.1" palette={palette}>Logo concepts</SectionHeading>
            <span className="text-xs" style={{ color: "#b8aed0" }}>Click to use everywhere</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(["logo-0","logo-1","logo-2","logo-3"] as const).map((slotId, i) => {
              const v = result.logoVariations?.[i];
              return v ? (
                <LogoCard
                  key={v.id} variation={v} palette={palette} index={i}
                  isSelected={selectedLogoIdx === i}
                  onSelect={() => setSelectedLogoIdx(i)}
                />
              ) : (
                <motion.div key={slotId} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="rounded-2xl overflow-hidden bg-white" style={{ border: "1.5px solid #e8e3f4" }}>
                  <div className="flex flex-col items-center justify-center gap-3"
                    style={{ minHeight: 220, background: "#fefefe" }}>
                    <motion.div className="w-10 h-10 rounded-full border-2 border-t-transparent"
                      style={{ borderColor: palette.primary, borderTopColor: "transparent" }}
                      animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
                    <p className="text-xs" style={{ color: "#b8aed0" }}>Generating {i + 1}/4…</p>
                  </div>
                  <div className="p-4 space-y-2" style={{ borderTop: "1px solid #f3f0fb" }}>
                    <div className="shimmer h-3.5 rounded-lg w-3/4" />
                    <div className="shimmer h-2.5 rounded-lg w-1/2" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Reveal>

        {/* Mockups */}
        <Reveal>
          <SectionHeading palette={palette}>Brand in the wild</SectionHeading>
          <div className="flex gap-2 flex-wrap mb-8">
            {TABS.map(({ id, label, icon: Icon }) => (
              <motion.button key={id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => setActiveTab(id)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={activeTab === id ? {
                  background: `linear-gradient(135deg,${palette.primary},${alpha(palette.accent, 0.9)})`,
                  color: fg, boxShadow: `0 4px 18px ${alpha(palette.primary, 0.3)}`,
                  border: "1.5px solid transparent",
                } : {
                  background: "#fff", color: "#7c6f9a", border: "1.5px solid #e8e3f4",
                }}>
                <Icon size={14} /> {label}
              </motion.button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {activeTab === "website" && (
              <motion.div key="w" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <WebBannerMockup palette={palette} logoUrl={activeLogo} name={displayName} tagline={selTagline} />
              </motion.div>
            )}
            {activeTab === "card" && (
              <motion.div key="c" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <BusinessCardMockup palette={palette} logoUrl={activeLogo} name={displayName} tagline={selTagline} />
              </motion.div>
            )}
            {activeTab === "app" && (
              <motion.div key="a" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <PhoneMockup palette={palette} logoUrl={activeLogo} name={displayName} />
              </motion.div>
            )}
            {activeTab === "merch" && (
              <motion.div key="m" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <MerchMockup palette={palette} logoUrl={activeLogo} name={displayName} />
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>

        {/* Colour palettes */}
        <Reveal>
          <SectionHeading badge="Gemini" palette={palette}>Colour palettes</SectionHeading>
          <div className="space-y-4">
            {result.colorPalettes?.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.08} direction="left">
                <motion.div onClick={() => setPalIdx(i)} className="p-6 rounded-2xl cursor-pointer transition-all bg-white"
                  whileHover={{ y: -3 }}
                  style={palIdx === i ? {
                    border: `2px solid ${alpha(palette.primary, 0.35)}`,
                    boxShadow: `0 4px 24px ${alpha(palette.primary, 0.1)}`,
                  } : {
                    border: "2px solid #e8e3f4",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}>
                  <div className="flex items-center gap-3 mb-5">
                    <h3 className="font-black" style={{ color: "#1a1523" }}>{p.name}</h3>
                    {i === 0 && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                      style={{ background: lighten(palette.primary, 0.88), color: palette.primary }}>AI Pick</span>}
                    {palIdx === i && <span className="text-[10px] font-bold px-2.5 py-1 rounded-full ml-auto"
                      style={{ background: "#f0fdf8", color: "#059669", border: "1px solid #86efac" }}>Active ✓</span>}
                    <p className="text-xs ml-auto" style={{ color: "#b8aed0" }}>{p.description}</p>
                  </div>
                  <div className="flex gap-4 flex-wrap mb-5">
                    {["primary","secondary","accent","background","text"].map((k) => (
                      <ColorSwatch key={k} color={(p as unknown as Record<string,string>)[k]} label={k.charAt(0).toUpperCase()+k.slice(1)} />
                    ))}
                  </div>
                  <div className="h-8 rounded-xl overflow-hidden flex shadow-inner">
                    {[p.primary, p.secondary, p.accent, p.background, p.text].map((c) => (
                      <div key={c} className="flex-1 transition-all hover:flex-[2]" style={{ background: c }} />
                    ))}
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* Typography */}
        {result.typography && (
          <Reveal>
            <SectionHeading badge="Gemini" palette={palette}>Typography</SectionHeading>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: "Heading", font: result.typography.heading, sample: "Aa", size: "text-4xl", weight: "font-black" },
                { label: "Body",    font: result.typography.body,    sample: "Aa", size: "text-2xl", weight: "font-normal" },
                { label: "Accent",  font: result.typography.accent,  sample: "Aa", size: "text-3xl", weight: "font-semibold" },
              ].map(({ label, font, sample, size, weight }, i) => (
                <Reveal key={label} delay={i * 0.08} direction="scale">
                  <motion.div whileHover={{ y: -4 }} className="p-6 rounded-2xl text-center space-y-3 bg-white"
                    style={{ border: "1.5px solid #e8e3f4", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
                    <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: "#b8aed0" }}>{label}</p>
                    <p className={`${size} ${weight}`} style={{ color: palette.primary, fontFamily: font }}>{sample}</p>
                    <p className="text-xs font-semibold" style={{ color: "#7c6f9a" }}>{font}</p>
                  </motion.div>
                </Reveal>
              ))}
            </div>
            {result.typography.rationale && (
              <p className="text-sm italic px-1" style={{ color: "#b8aed0" }}>{result.typography.rationale}</p>
            )}
          </Reveal>
        )}

        {/* Brand story */}
        {result.brandStory && (
          <Reveal>
            <SectionHeading palette={palette}>Brand story</SectionHeading>
            <motion.div whileHover={{ scale: 1.005 }} className="relative p-10 rounded-3xl overflow-hidden"
              style={{ background: `linear-gradient(135deg,${palette.primary},${palette.secondary})` }}>
              <div className="absolute inset-0 opacity-[0.05]"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
              <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.18, 0.28, 0.18] }}
                transition={{ duration: 7, repeat: Infinity }}
                className="absolute -top-14 -right-14 w-56 h-56 rounded-full blur-3xl"
                style={{ background: palette.accent }} />
              <p className="relative text-base leading-relaxed mb-8" style={{ color: fg, opacity: 0.92 }}>{result.brandStory}</p>
              <div className="relative border-t pt-6" style={{ borderColor: alpha(fg, 0.2) }}>
                <p className="font-black italic text-2xl" style={{ color: fg }}>&ldquo;{selTagline}&rdquo;</p>
                <p className="text-sm mt-1" style={{ color: alpha(fg, 0.5) }}>— {displayName}</p>
              </div>
            </motion.div>
          </Reveal>
        )}

        {/* Actions */}
        <Reveal>
          <div className="flex flex-col sm:flex-row gap-3 pb-12">
            <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }} onClick={onTweak}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all bg-white"
              style={{ color: "#7c6f9a", border: "1.5px solid #e8e3f4", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <ChevronLeft size={18} /> Tweak preferences
            </motion.button>
            <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }} onClick={onRegenerate}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-black text-white transition-all"
              style={{
                background: `linear-gradient(135deg,${palette.primary},${palette.accent})`,
                boxShadow: `0 8px 28px ${alpha(palette.primary, 0.38)}`,
              }}>
              <Sparkles size={18} /> Regenerate brand
            </motion.button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
