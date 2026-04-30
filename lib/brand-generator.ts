import { BrandFormData, BrandResult, ColorPalette, LogoConcept, LogoVariation, GenerationStatus } from "@/types/brand";
import { generateLogoSVG, svgToDataUrl } from "./utils";

export type ProgressCallback = (status: GenerationStatus, partial?: Partial<BrandResult>) => void;

function makeFallbackLogo(
  name: string,
  palette: ColorPalette,
  concept: LogoConcept,
  index: number
): LogoVariation {
  const svg = generateLogoSVG(
    name,
    { primary: palette.primary, secondary: palette.secondary, accent: palette.accent },
    concept.style.toLowerCase(),
    index
  );
  return {
    id: `logo-${index}`,
    prompt: concept.fluxPrompt,
    imageUrl: svgToDataUrl(svg),
    style: concept.style,
    conceptName: concept.conceptName,
    description: concept.description,
    reasoning: concept.reasoning,
    suggestedUsage: concept.suggestedUsage,
  };
}

// Fallback concepts if Gemini doesn't return logoConcepts
function buildFallbackConcepts(name: string, personality: string): LogoConcept[] {
  return [
    {
      style: "Lettermark",
      conceptName: "Initial Mark",
      description: `Bold geometric lettermark using initials of ${name}`,
      reasoning: "Initials create a memorable, scalable mark that works across all touchpoints",
      suggestedUsage: "App icon, favicon, embossed packaging",
      fluxPrompt: `Bold geometric lettermark logo using the first letter of "${name}". The letter is constructed from clean geometric shapes — circles and rectangles intersecting. ${personality} aesthetic. Flat vector, white background, single brand color fill, sharp edges, no decorations.`,
    },
    {
      style: "Icon + Wordmark",
      conceptName: "Symbol & Name",
      description: `Abstract icon paired with the ${name} wordmark`,
      reasoning: "Combines recognisability of a symbol with clarity of the full name",
      suggestedUsage: "Website header, email signature, social media",
      fluxPrompt: `A minimal abstract icon on the left — a simple geometric shape suggesting forward motion — next to the word "${name}" in clean bold sans-serif. ${personality} aesthetic. Flat vector, white background, professional startup logo, balanced horizontal composition.`,
    },
    {
      style: "Pure Brandmark",
      conceptName: "Icon Only",
      description: `Standalone iconic symbol for ${name}`,
      reasoning: "A single powerful symbol creates instant recognition at any size",
      suggestedUsage: "App icon, social avatar, merchandise",
      fluxPrompt: `A single iconic abstract symbol representing innovation and growth. Simple geometric form — two overlapping shapes creating a unified mark. ${personality} aesthetic. No text, no letters. Flat 2D, white background, bold silhouette, scalable vector art.`,
    },
    {
      style: "Modern Wordmark",
      conceptName: "Type Mark",
      description: `Custom typographic treatment of the ${name} name`,
      reasoning: "Typography-forward identity puts the brand name front and center",
      suggestedUsage: "Website hero, print materials, sponsorship",
      fluxPrompt: `The word "${name}" as a custom typographic wordmark. Clean geometric sans-serif letterforms with subtle unique details — slightly adjusted letter spacing, one letter with a distinctive cut or curve. ${personality} aesthetic. White background, flat vector, modern startup wordmark style.`,
    },
  ];
}

export async function generateBrandWithProgress(
  formData: BrandFormData,
  onProgress: ProgressCallback
): Promise<BrandResult> {
  onProgress("thinking");

  const textRes = await fetch("/api/generate-text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  if (!textRes.ok) {
    const err = await textRes.json().catch(() => ({}));
    throw new Error(err.error || "Text generation failed");
  }

  const textData = await textRes.json();

  const brandNames: string[] = textData.brandNames?.length
    ? textData.brandNames
    : [formData.brandName || "Nova"];

  const taglines: string[] = textData.taglines?.length
    ? textData.taglines
    : ["Built for what's next."];

  const colorPalettes: ColorPalette[] = textData.colorPalettes?.length
    ? textData.colorPalettes
    : [{
        primary: "#0F172A", secondary: "#1E293B", accent: "#3B82F6",
        background: "#F8FAFC", text: "#0F172A", name: "Default", description: "Clean and professional",
      }];

  const typography = textData.typography || {
    heading: "Inter", body: "Inter", accent: "Space Grotesk", rationale: "Clean and readable.",
  };

  const brandStory = textData.brandStory || "";
  const displayName = formData.brandName || brandNames[0];
  const primaryPalette = colorPalettes[0];

  // Use Gemini's logoConcepts if available, otherwise build fallbacks
  const logoConcepts: LogoConcept[] = textData.logoConcepts?.length === 4
    ? textData.logoConcepts
    : buildFallbackConcepts(displayName, formData.brandPersonality.join(", ") || "modern");

  // Emit text data immediately — UI shows names/palettes while logos generate
  onProgress("naming", {
    brandNames, taglines, colorPalettes, typography, brandStory,
    tagline: taglines[0], logoVariations: [],
  });

  const VARIANT_STATUSES: GenerationStatus[] = ["logo_1", "logo_2", "logo_3", "logo_4"];
  const logoVariations: LogoVariation[] = [];

  for (let i = 0; i < 4; i++) {
    onProgress(VARIANT_STATUSES[i], { logoVariations: [...logoVariations] });

    const concept = logoConcepts[i];

    try {
      const logoRes = await fetch("/api/generate-logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantIndex: i,
          fluxPrompt: concept.fluxPrompt,
          style: concept.style,
          description: concept.description,
        }),
      });

      if (logoRes.ok) {
        const { imageUrl, prompt } = await logoRes.json();
        logoVariations.push({
          id: `logo-${i}`,
          prompt: prompt || concept.fluxPrompt,
          imageUrl: imageUrl || "",
          style: concept.style,
          conceptName: concept.conceptName,
          description: concept.description,
          reasoning: concept.reasoning,
          suggestedUsage: concept.suggestedUsage,
        });
      } else {
        logoVariations.push(makeFallbackLogo(displayName, primaryPalette, concept, i));
      }
    } catch {
      logoVariations.push(makeFallbackLogo(displayName, primaryPalette, concept, i));
    }

    onProgress(VARIANT_STATUSES[i], { logoVariations: [...logoVariations] });
  }

  const finalResult: BrandResult = {
    brandNames, taglines, colorPalettes, logoVariations,
    typography, brandStory, tagline: taglines[0],
  };

  onProgress("done", finalResult);
  return finalResult;
}
