# BrandForge

AI-powered brand identity generator. Describe your startup, answer 6 quick questions, and get a complete brand kit — names, taglines, color palettes, and AI-generated logos — in under 60 seconds.

---

## What it does

1. **6-step wizard** — idea, audience, personality, colors, logo style, brand name
2. **Gemini generates** — 5 brand name options, taglines, 3 full color palettes, and 3 detailed logo concepts
3. **FLUX generates** — 3 high-quality logo images from those concepts via HuggingFace Inference API
4. **Results page** — select your favorite logo and see it applied across mockups: website banner, business card, phone UI, merch

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Text AI | Google Gemini 2.5 Flash |
| Image AI | Black Forest Labs FLUX.1-schnell via HuggingFace |
| Icons | Lucide React |
| UI Primitives | Radix UI |
| Deployment | Vercel |

---

## Architecture

```
brandforge/
├── app/
│   ├── page.tsx                      # Landing → wizard entry point
│   ├── globals.css                   # Design tokens, glass, shimmer, animations
│   └── api/
│       ├── generate-text/route.ts    # Gemini: names + taglines + palettes + logo concepts
│       ├── generate-logo/route.ts    # FLUX: text-to-image logo generation
│       └── generate-brand/route.ts  # Orchestrator (combined endpoint)
├── components/
│   ├── BrandWizard.tsx               # 6-step form shell with step routing
│   ├── BrandResults.tsx              # Full results page with mockups + animations
│   └── wizard/
│       ├── StepIndicator.tsx         # Progress bar
│       ├── GeneratingAnimation.tsx   # Loading screen while AI runs
│       ├── Step1Idea.tsx             # Startup description
│       ├── Step2Audience.tsx         # Target audience
│       ├── Step3Personality.tsx      # Brand personality tags
│       ├── Step4Colors.tsx           # Color picker + mood presets
│       ├── Step5Style.tsx            # Logo style selector
│       └── Step6Name.tsx             # Optional brand name input
├── types/
│   └── brand.ts                      # Shared TypeScript types
└── lib/
    └── utils.ts                      # cn() helper
```

### Generation pipeline

```
User submits wizard
       │
       ▼
POST /api/generate-text
  └─ Gemini 2.5 Flash
     ├─ 5 brand name suggestions
     ├─ 3 tagline options
     ├─ 3 full color palettes (primary/secondary/accent/bg/text)
     └─ 3 logo concept prompts (FLUX-ready, highly detailed)
       │
       ▼ (parallel, Promise.all)
POST /api/generate-logo  ×3
  └─ FLUX.1-schnell (HuggingFace router)
     ├─ 1024×1024 image
     ├─ 4 inference steps
     ├─ guidance_scale: 0.0 (distilled model)
     └─ QUALITY_SUFFIX appended (centering, prohibitions, references)
       │
       ▼
BrandResults.tsx
  ├─ Logo selector → selectedLogoIdx propagated to all mockups
  ├─ Hero parallax (useScroll + useTransform)
  ├─ Section reveals (useInView, staggered)
  └─ Cursor glow (useSpring mouse follower)
```

### Logo prompt engineering

Every FLUX prompt is written by Gemini with brand-specific context, then a `QUALITY_SUFFIX` is appended that enforces:

- Flat 2D vector, solid white background
- 60% canvas occupancy, centered
- Hard edges, no anti-aliasing halos
- Brand palette colors only — no additions
- Explicit prohibition list: no 3D, no drop shadows, no gradients on background, no clip art, no borders/frames
- Quality references: Figma, Linear, Vercel, Notion, Airbnb Bélo, Slack, FedEx hidden arrow
- Style bar: "how Pentagram would design it"

---

## Local development

### Prerequisites

- Node.js 18+
- Google Gemini API key → [aistudio.google.com](https://aistudio.google.com)
- HuggingFace API token → [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) (free tier works)

### Setup

```bash
git clone https://github.com/your-username/brandforge.git
cd brandforge
npm install
```

Create `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
HUGGINGFACE_API_KEY=your_huggingface_token_here
```

```bash
npm run dev
# → http://localhost:3000
```

---

## Deployment (Vercel)

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Add environment variables in Vercel dashboard:
   - `GEMINI_API_KEY`
   - `HUGGINGFACE_API_KEY`
4. Click Deploy — Vercel auto-detects Next.js, no config needed

---

## Design system

Premium light theme on warm ivory (`#faf9f7`) with a rich 5-color palette:

| Token | Value | Usage |
|---|---|---|
| Violet | `#6c47ff` | Primary actions, active states |
| Coral | `#ff5f57` | Errors, warnings, energy |
| Amber | `#f5a623` | Highlights, warm accents |
| Teal | `#00b4a6` | Success, calm accents |
| Rose | `#ff4d8d` | Playful accents, gradients |

All components use Framer Motion with spring physics. The results page features:
- Parallax hero with `useScroll` + `useTransform`
- Section reveals with `useInView` (margin: `-80px`, staggered delays)
- Cursor glow following mouse via `useSpring` (stiffness: 80, damping: 20)
- `AnimatePresence` for logo card transitions

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google AI Studio key for Gemini 2.5 Flash |
| `HUGGINGFACE_API_KEY` | Yes | HuggingFace token for FLUX.1-schnell |

---

## License

MIT
