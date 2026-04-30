export interface BrandFormData {
  startupDescription: string;
  targetAudience: string;
  brandPersonality: string[];
  preferredColors: string[];
  logoStyle: string;
  brandName: string;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  name: string;
  description: string;
}

export interface LogoConcept {
  style: string;
  conceptName: string;
  description: string;
  reasoning: string;
  suggestedUsage: string;
  fluxPrompt: string;
}

export interface LogoVariation {
  id: string;
  prompt: string;
  imageUrl: string;
  style: string;
  conceptName: string;
  description: string;
  reasoning: string;
  suggestedUsage: string;
  revised_prompt?: string;
}

export interface BrandResult {
  brandNames: string[];
  taglines: string[];
  colorPalettes: ColorPalette[];
  logoVariations: LogoVariation[];
  typography: {
    heading: string;
    body: string;
    accent: string;
    rationale: string;
  };
  brandStory: string;
  tagline: string;
}

export type GenerationStatus =
  | "idle"
  | "thinking"
  | "naming"
  | "theming"
  | "logo_1"
  | "logo_2"
  | "logo_3"
  | "logo_4"
  | "done"
  | "error";
