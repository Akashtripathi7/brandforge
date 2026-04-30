import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { BrandFormData } from "@/types/brand";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

function buildPrompt(formData: BrandFormData): string {
  const personality = formData.brandPersonality.length
    ? formData.brandPersonality.join(", ")
    : "modern, professional";
  const audience = formData.targetAudience || "general consumers";
  const colors = formData.preferredColors.length
    ? `Preferred colors: ${formData.preferredColors.join(", ")}`
    : "Choose colors that best fit the brand personality";
  const nameSection = formData.brandName
    ? `Brand name is set: "${formData.brandName}". Still generate 4 alternative suggestions.`
    : "Generate 5 compelling brand name suggestions (1-2 words, catchy, startup-friendly).";

  return `You are a world-class brand identity designer at a top agency (Pentagram, Collins, Wolff Olins). You design logos like Scapia, Handpickd, Linear, Vercel, Notion, Figma — modern, distinctive, iconic.

A startup founder needs a complete brand identity. Study the startup deeply and design logos that are SPECIFIC to what this brand does — not generic shapes.

---

## STARTUP INPUT

Brand Name: ${formData.brandName || "Not set — suggest one"}
Startup Description: ${formData.startupDescription}
Target Audience: ${audience}
Brand Personality: ${personality}
${colors}
Style Preference: ${formData.logoStyle || "AI decides best fit"}

---

## YOUR TASK

${nameSection}

Then design 4 DISTINCT logo concepts. Each must reflect WHAT THIS SPECIFIC BRAND DOES — derive iconography from the startup's domain, product metaphors, and audience.

**CRITICAL LOGO DESIGN RULES (read before writing prompts):**
- Think about what the brand does → find a metaphor → abstract it into geometry
- Icons should be custom-designed shapes, NOT clip art or literal illustrations
- Mix letterforms with icons where it elevates the design (like the Scapia travel card logo uses abstract paths)
- Every shape must have a reason — ask "why this shape for this brand?"
- Colors from the brand palette must be embedded in the composition
- Logos must look premium at 16px favicon AND on a billboard

---

**Concept 1 — Lettermark + Hidden Meaning**
Creative use of the brand's initials engineered as geometric art. The letterform must hide a secondary meaning related to what the brand does — like FedEx's hidden arrow, or the Amazon smile. The letter construction uses intersecting geometric primitives (circles, rectangles, paths). Flat, modern, very clean.

**Concept 2 — Custom Icon + Wordmark**
Design a bespoke abstract icon derived from the brand's core activity or metaphor. NOT clip art. The icon is made of 2-3 geometric shapes combined to suggest the idea without literally showing it (like how the Handpickd logo uses a stylized hand motion, or how Stripe uses diagonal lines for flow). Icon left, wordmark right in clean sans-serif. Works as standalone app icon too.

**Concept 3 — Pure Brandmark (Symbol Only)**
A single iconic symbol — no text, no letters. Inspired by Apple, Nike, Twitter (X). This symbol must be derived directly from the startup's domain. It should be bold enough to own a space, have strong positive/negative contrast, and feel timeless. Can use a subtle gradient only if it elevates the mark (like Instagram's gradient feel). Highly scalable.

**Concept 4 — Editorial Wordmark**
The brand name set in custom typography — letterforms with engineered personality. Subtle quirks: one letter with a unique cut, curve, or extension. Weight and spacing tuned for the brand personality. Think Figma's rounded geometric, Linear's razor-sharp, Notion's balanced. Optional: one letter replaced or enhanced with an icon element inline (like the Scapia logo where a letter has an integrated travel path).

For each logo, write a highly specific FLUX.1 image generation prompt. Rules:
- Name the exact shapes used (e.g. "two overlapping circles with the intersection cut out forming a lens shape")
- Reference real-world design analogues ("similar to the construction of the Beats logo")
- Specify exact colors using hex codes from the palette you design
- State composition: centered, left-aligned icon with right wordmark, etc.
- End every prompt with: "flat 2D vector art, pure white background, no drop shadows, no 3D, no gradients on background, no borders or frames, professional startup logo, print-ready"

Also generate a matching color system and full brand identity.

---

Respond ONLY with valid JSON in this exact structure (no markdown, no explanation):

{
  "brandNames": ["Name1", "Name2", "Name3", "Name4", "Name5"],
  "taglines": [
    "Tagline option 1 (max 6 words)",
    "Tagline option 2 (max 6 words)",
    "Tagline option 3 (max 6 words)",
    "Tagline option 4 (max 6 words)",
    "Tagline option 5 (max 6 words)"
  ],
  "brandStory": "2-3 sentence brand manifesto in brand voice. Capture essence, mission, emotional resonance.",
  "logoStyleSuggestion": "geometric | minimal | bold | playful | luxury | tech | organic",
  "logoPromptBase": "2-sentence visual identity description for reference",
  "logoConcepts": [
    {
      "style": "Lettermark",
      "conceptName": "Short evocative concept name",
      "description": "What the logo looks like and why it works for this brand",
      "reasoning": "Design rationale — why this approach fits the personality and audience",
      "suggestedUsage": "App icon, favicon, embossed on packaging",
      "fluxPrompt": "Highly detailed FLUX image generation prompt. Describe exact shapes, letterforms, composition, colors, style. End with: flat vector logo, white background, no text except specified letters, sharp edges, professional brand identity, no drop shadows, no 3D effects."
    },
    {
      "style": "Icon + Wordmark",
      "conceptName": "Short evocative concept name",
      "description": "What the logo looks like and why it works for this brand",
      "reasoning": "Design rationale",
      "suggestedUsage": "Website header, email signature, social media",
      "fluxPrompt": "Highly detailed FLUX image generation prompt describing the icon symbol (abstract, not clipart) on the left and clean wordmark text on the right. Specify colors, composition, spacing. End with: flat vector logo, white background, minimal, professional startup identity, no drop shadows."
    },
    {
      "style": "Pure Brandmark",
      "conceptName": "Short evocative concept name",
      "description": "What the logo looks like and why it works for this brand",
      "reasoning": "Design rationale",
      "suggestedUsage": "App icon, social avatar, billboard, merchandise",
      "fluxPrompt": "Highly detailed FLUX image generation prompt. Describe a single iconic symbol — its exact shape, what it evokes, how it's composed. Specify if it uses gradient or solid color. End with: no text, no letters, flat 2D logo mark, white background, bold silhouette, scalable, clean vector art, timeless brand symbol."
    },
    {
      "style": "Modern Wordmark",
      "conceptName": "Short evocative concept name",
      "description": "What the logo looks like and why it works for this brand",
      "reasoning": "Design rationale",
      "suggestedUsage": "Website hero, print, sponsorship banners",
      "fluxPrompt": "Highly detailed FLUX image generation prompt. Describe custom typography for the brand name — letterform style (rounded, geometric, humanist), any unique letterform quirks, weight, spacing, optional accent element. Specify colors. End with: typography-only logo, white background, clean startup wordmark, no icons, flat vector, modern sans-serif aesthetic."
    }
  ],
  "colorPalettes": [
    {
      "name": "Palette name",
      "description": "Why these colors fit this brand personality",
      "primary": "#hexcode",
      "secondary": "#hexcode",
      "accent": "#hexcode",
      "background": "#hexcode",
      "text": "#hexcode"
    },
    {
      "name": "Palette name",
      "description": "Why these colors fit this brand personality",
      "primary": "#hexcode",
      "secondary": "#hexcode",
      "accent": "#hexcode",
      "background": "#hexcode",
      "text": "#hexcode"
    },
    {
      "name": "Palette name",
      "description": "Why these colors fit this brand personality",
      "primary": "#hexcode",
      "secondary": "#hexcode",
      "accent": "#hexcode",
      "background": "#hexcode",
      "text": "#hexcode"
    }
  ],
  "typography": {
    "heading": "Google Font name",
    "body": "Google Font name",
    "accent": "Google Font name",
    "rationale": "One sentence: why these fonts match the brand personality"
  }
}

STRICT RULES:
- All hex codes: valid 6-digit # format
- WCAG AA contrast between text and background colors
- Typography: only real Google Fonts
- fluxPrompt for each logo: minimum 4 sentences, highly specific, NO generic phrases like "a logo for a company"
- Brand names: 1-2 words max, no generic words like "Tech" or "Solutions"
- Return ONLY the JSON object`;
}

export async function POST(req: NextRequest) {
  try {
    const formData: BrandFormData = await req.json();

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
      return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 503 });
    }

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    const maxRetries = 3;
    const prompt = buildPrompt(formData);

    let lastErr: unknown;
    for (const modelName of models) {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 1.0,
          topP: 0.95,
          responseMimeType: "application/json",
        },
      });

      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          const result = await model.generateContent(prompt);
          const text = result.response.text();
          const parsed = JSON.parse(text);
          return NextResponse.json(parsed);
        } catch (err: unknown) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : "";
          const is503 = msg.includes("503") || msg.includes("Service Unavailable") || msg.includes("high demand");
          if (!is503) throw err; // non-transient error, bail immediately
          if (attempt < maxRetries - 1) {
            await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt)); // 1s, 2s, 4s
          }
        }
      }
      // all retries for this model exhausted, try next model
    }

    throw lastErr;
  } catch (err: unknown) {
    console.error("Gemini text generation error:", err);
    const message = err instanceof Error ? err.message : "Text generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
