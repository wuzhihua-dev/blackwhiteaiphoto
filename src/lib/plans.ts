export type CreditPackId = "starter" | "creator" | "studio";

export interface CreditPack {
  id: CreditPackId;
  name: string;
  priceUsd: number;
  priceCents: number;
  credits: number;
  badge?: string;
  tagline: string;
  pricePerPortrait: string;
  features: string[];
  creemEnvKey: string;
}

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: "starter",
    name: "Starter Pack",
    priceUsd: 4.99,
    priceCents: 499,
    credits: 20,
    tagline: "Perfect for trying the viral Facebook & IG trend",
    pricePerPortrait: "$0.25 / AI portrait",
    features: [
      "20 AI Studio Credits (1 credit = 1 HD AI redraw)",
      "Wet-Look raindrops & pure black studio backdrop",
      "Strict facial likeness preservation",
      "No watermark · Commercial & social rights",
      "One-time payment · Credits never expire",
    ],
    creemEnvKey: "CREEM_PRODUCT_STARTER_ID",
  },
  {
    id: "creator",
    name: "Creator Pack",
    priceUsd: 9.99,
    priceCents: 999,
    credits: 60,
    badge: "Most Popular",
    tagline: "Best value for multiple selfies, couples & pets",
    pricePerPortrait: "$0.16 / AI portrait",
    features: [
      "60 AI Studio Credits (3x more value)",
      "All 4 AI Studio styles (Wet-Look, TIME, Chiaroscuro, Cover)",
      "Ultra-crisp 2K editorial export",
      "Priority GPU generation queue",
      "One-time payment · Credits never expire",
    ],
    creemEnvKey: "CREEM_PRODUCT_CREATOR_ID",
  },
  {
    id: "studio",
    name: "Studio Bundle",
    priceUsd: 19.99,
    priceCents: 1999,
    credits: 150,
    tagline: "For photographers, creators & friend groups",
    pricePerPortrait: "$0.13 / AI portrait",
    features: [
      "150 AI Studio Credits",
      "All 4 AI Studio styles + future viral presets",
      "Ultra-crisp 2K editorial export",
      "Priority GPU queue + email support",
      "One-time payment · Credits never expire",
    ],
    creemEnvKey: "CREEM_PRODUCT_STUDIO_ID",
  },
];

export type AiStudioStyleId =
  | "wet-look"
  | "time-cover"
  | "chiaroscuro"
  | "editorial-name";

export interface AiStudioStyle {
  id: AiStudioStyleId;
  name: string;
  badge: string;
  creditsCost: number;
  description: string;
  buildPrompt: (customName?: string) => string;
}

export const AI_STUDIO_STYLES: AiStudioStyle[] = [
  {
    id: "wet-look",
    name: "Wet-Look Raindrops",
    badge: "Facebook #1 Viral",
    creditsCost: 1,
    description:
      "AI studio redraw with realistic water droplets on skin, damp hair, Rembrandt side key light, and pure obsidian black background.",
    buildPrompt: () =>
      "Transform this reference photo into an ultra-realistic, high-contrast black-and-white close-up studio portrait while keeping the person's exact facial features, eyes, bone structure, and identity 100% unchanged. Add subtle realistic fine water droplets glistening on the skin and slightly damp hair for a moody wet-look editorial aesthetic. Sculpted single-source Rembrandt side lighting, deep shadows, crisp catchlights in the eyes, solid pure-black studio backdrop, shot on 85mm portrait lens with refined 35mm Leica Monochrom film grain. No text, no watermark.",
  },
  {
    id: "time-cover",
    name: "TIME Magazine Studio",
    badge: "Iconic Headshot",
    creditsCost: 1,
    description:
      "Replaces cluttered backgrounds with a velvety dark studio backdrop, sculpted magazine lighting, and natural skin texture.",
    buildPrompt: () =>
      "Transform this photo into a timeless, museum-grade black-and-white studio headshot in the style of a TIME Magazine cover portrait. Strictly preserve the subject's exact facial features, expression, hair, and likeness so they are unmistakably recognizable. Replace the background with a clean seamless dark charcoal-to-black studio backdrop. Dramatic directional softbox lighting from one side, razor-sharp focus on the eyes, authentic skin texture, rich silver tonal range, subtle analog film grain. No text, no watermark.",
  },
  {
    id: "chiaroscuro",
    name: "Chiaroscuro Shadow",
    badge: "Fine-Art Noir",
    creditsCost: 1,
    description:
      "Dramatic half-shadow gallery lighting where your face emerges from deep obsidian darkness with luminous silver highlights.",
    buildPrompt: () =>
      "Transform the attached portrait into a dramatic high-contrast chiaroscuro fine-art black-and-white studio photograph, keeping the person's exact face, eyes, and features completely faithful to the original. Half the face emerges from deep obsidian shadow under a tight single directional spotlight, luminous silver highlights on cheekbones and eyes, pure black studio background, Leica Monochrom film look. No text, no watermark.",
  },
  {
    id: "editorial-name",
    name: "Editorial Cover + Name",
    badge: "Magazine Typography",
    creditsCost: 1,
    description:
      "Full AI studio lighting redraw paired with clean editorial negative space and your name in minimalist white uppercase letters.",
    buildPrompt: (customName?: string) => {
      const clean = (customName || "").trim().toUpperCase();
      return `Create a luxury high-contrast black-and-white editorial studio portrait based on the attached photo, keeping the person's exact face, eyes, and identity 100% unchanged. Replace the background with a deep obsidian studio black backdrop and dramatic Rembrandt side lighting with subtle 35mm film grain. ${
        clean
          ? `Leave clean dark negative space on the left margin and render the name "${clean}" in thin, widely-spaced modern white uppercase sans-serif typography.`
          : "Compose with generous dark editorial negative space along the left margin."
      }`;
    },
  },
];

export function getCreditPack(id: string): CreditPack | undefined {
  return CREDIT_PACKS.find((p) => p.id === id);
}

export function getAiStyle(id: string): AiStudioStyle {
  return AI_STUDIO_STYLES.find((s) => s.id === id) ?? AI_STUDIO_STYLES[0];
}
