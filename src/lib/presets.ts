export type PresetId = "time-editorial" | "wet-dramatic" | "name-cover" | "film-noir";
export type AspectRatioId = "4:5" | "1:1" | "9:16" | "original";
export type TextLayoutId = "none" | "left-minimal" | "bottom-editorial" | "magazine-top";

export interface EditorialPreset {
  id: PresetId;
  name: string;
  badge: string;
  description: string;
  contrast: number; // -30 to 80
  exposure: number; // -40 to 40
  blacks: number; // 0 to 60 (shadow crush)
  spotlight: number; // 0 to 100 (Rembrandt directional lighting)
  vignette: number; // 0 to 100
  grain: number; // 0 to 60
  border: boolean;
  defaultTextLayout: TextLayoutId;
}

export const EDITORIAL_PRESETS: EditorialPreset[] = [
  {
    id: "time-editorial",
    name: "TIME Editorial",
    badge: "Most Viral",
    description: "Crisp studio monochrome headshot with sculpted cheekbones and velvety shadows.",
    contrast: 36,
    exposure: 4,
    blacks: 22,
    spotlight: 52,
    vignette: 58,
    grain: 14,
    border: false,
    defaultTextLayout: "none",
  },
  {
    id: "wet-dramatic",
    name: "Dramatic Noir",
    badge: "Facebook Trend",
    description: "Deep obsidian shadows, bright silver skin highlights, and intense side-key lighting.",
    contrast: 56,
    exposure: -4,
    blacks: 36,
    spotlight: 74,
    vignette: 76,
    grain: 20,
    border: false,
    defaultTextLayout: "none",
  },
  {
    id: "name-cover",
    name: "Name Magazine",
    badge: "With Your Name",
    description: "The viral Facebook & IG monochrome portrait featuring minimalist tracked typography.",
    contrast: 40,
    exposure: 2,
    blacks: 26,
    spotlight: 60,
    vignette: 66,
    grain: 12,
    border: false,
    defaultTextLayout: "left-minimal",
  },
  {
    id: "film-noir",
    name: "35mm Leica Film",
    badge: "Analog Grain",
    description: "Matte charcoal blacks, soft silver-halide grain, and timeless gallery framing.",
    contrast: 26,
    exposure: 6,
    blacks: 14,
    spotlight: 36,
    vignette: 45,
    grain: 32,
    border: true,
    defaultTextLayout: "bottom-editorial",
  },
];

export interface AspectRatioOption {
  id: AspectRatioId;
  label: string;
  platform: string;
  ratio: number | null; // width / height
}

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { id: "4:5", label: "4:5", platform: "FB / IG Post", ratio: 4 / 5 },
  { id: "1:1", label: "1:1", platform: "Profile Pic", ratio: 1 },
  { id: "9:16", label: "9:16", platform: "Story / TikTok", ratio: 9 / 16 },
  { id: "original", label: "Auto", platform: "Original", ratio: null },
];

export type PromptStyleId = "wet-look" | "time-editorial" | "name-cover" | "couple-pet";
export type LightingId = "rembrandt" | "chiaroscuro" | "flash-35mm";
export type TargetAiId = "chatgpt" | "gemini" | "midjourney";

export interface PromptConfig {
  style: PromptStyleId;
  name: string;
  subtitle: string;
  lighting: LightingId;
  targetAi: TargetAiId;
  aspectRatio: AspectRatioId;
}

const LIGHTING_DESCRIPTIONS: Record<LightingId, string> = {
  rembrandt:
    "dramatic single-source Rembrandt side lighting sculpting the cheekbones with deep velvety shadows",
  chiaroscuro:
    "high-contrast chiaroscuro studio lighting, half the face emerging from pure obsidian shadow, luminous catchlights in the eyes",
  "flash-35mm":
    "authentic direct 35mm editorial flash photography with crisp micro-contrast, subtle film grain, and rich silver tones",
};

const RATIO_DESCRIPTIONS: Record<AspectRatioId, string> = {
  "4:5": "vertical 4:5 portrait framing ideal for a Facebook and Instagram feed post",
  "1:1": "centered 1:1 square head-and-shoulders framing ideal for a profile picture",
  "9:16": "vertical 9:16 full-screen framing ideal for TikTok and Instagram Stories",
  original: "classic head-and-shoulders editorial portrait crop",
};

export function buildViralPrompt(cfg: PromptConfig): string {
  const cleanName = cfg.name.trim();
  const cleanSubtitle = cfg.subtitle.trim();
  const lighting = LIGHTING_DESCRIPTIONS[cfg.lighting];
  const framing = RATIO_DESCRIPTIONS[cfg.aspectRatio];

  let core = "";
  switch (cfg.style) {
    case "wet-look":
      core = `Without altering my facial features, bone structure, or likeness in any way, transform the attached reference photo into an ultra-realistic, high-contrast black-and-white close-up studio portrait. Shot on an 85mm portrait lens at f/2.0 with razor-sharp focus on the eyes and natural skin texture. Add realistic fine water droplets glistening on the skin and slightly damp, swept-back hair for a moody wet-look editorial feel. Use ${lighting}, set against a solid pure-black studio backdrop. Render in ${framing}, museum-grade monochrome 4K quality with subtle 35mm Leica Monochrom film grain.`;
      break;
    case "time-editorial":
      core = `Transform the attached photo into a timeless, high-contrast black-and-white studio portrait in the style of a TIME Magazine cover headshot. Strictly preserve my exact facial features, expression, hair, and identity so the result is unmistakably me. Use ${lighting}, sharp focus on the eyes, rich tonal depth from pure blacks to crisp silver highlights, and a seamless dark charcoal-to-black studio background. Compose as a ${framing}, with refined analog film grain and zero artificial airbrushing.`;
      break;
    case "name-cover":
      core = `Create a luxury high-contrast black-and-white editorial portrait based on the attached photo, keeping the person's exact face, eyes, and identity 100% unchanged. Set against a deep obsidian black background with ${lighting} and subtle 35mm monochrome grain. Leave clean dark negative space on the left side of the frame and add the name "${cleanName || "YOUR NAME"}"${
        cleanSubtitle ? ` with the smaller subtitle "${cleanSubtitle}" underneath` : ""
      } in ultra-clean, thin, widely-spaced white uppercase modern editorial typography. Compose in ${framing}.`;
      break;
    case "couple-pet":
      core = `Transform the attached photo into an intimate, museum-grade black-and-white fine-art studio portrait, preserving every subject's exact face, features, and expression faithfully. Use ${lighting} against a pure dark studio backdrop so the subjects emerge dramatically from shadow. Capture crisp textures, natural emotion, deep contrast, subtle silver-halide film grain, and compose in ${framing}.`;
      break;
  }

  if (cfg.style !== "name-cover" && cleanName) {
    core += ` Optionally place minimalist, widely-spaced thin white uppercase text reading "${cleanName}" subtly in the lower dark margin.`;
  }

  if (cfg.targetAi === "midjourney") {
    const arFlag =
      cfg.aspectRatio === "4:5"
        ? "--ar 4:5"
        : cfg.aspectRatio === "1:1"
        ? "--ar 1:1"
        : cfg.aspectRatio === "9:16"
        ? "--ar 9:16"
        : "--ar 4:5";
    return `${core} --style raw ${arFlag} --v 6.1`;
  }

  if (cfg.targetAi === "gemini") {
    return `${core} Keep the result photorealistic and completely faithful to the uploaded person—do not beautify or change facial proportions.`;
  }

  return core;
}
