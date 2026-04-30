import { NextRequest, NextResponse } from "next/server";

const HF_MODEL = "black-forest-labs/FLUX.1-schnell";
const HF_API_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}`;

// Quality booster appended to every Gemini-written prompt
const QUALITY_SUFFIX =
  " STYLE: Flat 2D vector logo. Solid pure white background (#FFFFFF). " +
  "Logo centered with generous padding — occupies roughly 60% of the canvas, centered. " +
  "Crisp, hard edges — no anti-aliasing halos, no feathering. " +
  "Colors from the brand palette only — no additional colors. " +
  "PROHIBITIONS: No photorealism. No 3D, extrusion, or perspective. " +
  "No drop shadows, outer glows, inner glows. No bevels or emboss. " +
  "No gradients on the background — background is solid white only. " +
  "No clip art, no stock illustration, no literal objects (no cameras, phones, buildings). " +
  "No borders, frames, or decorative containers around the logo. " +
  "No watermarks, no text other than the brand name if specified. " +
  "No lens flares, sparkles, stars, or decorative elements. " +
  "QUALITY: Every shape mathematically precise — circles perfectly round, lines perfectly straight. " +
  "The logo should look hand-crafted by a senior designer at a world-class agency. " +
  "Think: how Pentagram would design it. Tension between simplicity and personality. " +
  "Negative space used intentionally. Strong silhouette readable at thumbnail size. " +
  "REFERENCES: Study these logos for quality bar — Figma (geometric multi-ring), " +
  "Linear (angled line rhythm), Vercel (triangle with negative space), " +
  "Notion (tilted square), Stripe (diagonal bands), Scapia (path + letterform fusion), " +
  "Airbnb (Bélo — organic continuous line), Slack (rotated hash marks), " +
  "FedEx (negative space hidden arrow). " +
  "OUTPUT: Single logo mark centered on white canvas. Nothing else.";

export async function POST(req: NextRequest) {
  try {
    const {
      variantIndex,
      fluxPrompt,      // Gemini-written prompt — used directly
      style,
      description,
    } = await req.json();

    const hfKey = process.env.HUGGINGFACE_API_KEY;
    if (!hfKey || hfKey === "your_huggingface_token_here") {
      return NextResponse.json({ error: "HUGGINGFACE_API_KEY not configured" }, { status: 503 });
    }

    if (!fluxPrompt) {
      return NextResponse.json({ error: "fluxPrompt is required" }, { status: 400 });
    }

    const fullPrompt = fluxPrompt + QUALITY_SUFFIX;

    const response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfKey}`,
        "Content-Type": "application/json",
        "x-wait-for-model": "true",
      },
      body: JSON.stringify({
        inputs: fullPrompt,
        parameters: {
          width: 1024,
          height: 1024,
          num_inference_steps: 4,
          guidance_scale: 0.0,
          seed: Math.floor(Math.random() * 2147483647),
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`HF API error (${response.status}) for variant ${variantIndex}:`, errText);
      return NextResponse.json(
        { error: `HuggingFace API error: ${response.status}` },
        { status: response.status }
      );
    }

    const imageBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(imageBuffer).toString("base64");
    const imageUrl = `data:image/jpeg;base64,${base64}`;

    return NextResponse.json({ imageUrl, prompt: fullPrompt, style, description });
  } catch (err: unknown) {
    console.error("Logo generation error:", err);
    const message = err instanceof Error ? err.message : "Logo generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
