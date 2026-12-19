import type { AspectRatioId, TextLayoutId } from "./presets";
import { ASPECT_RATIOS } from "./presets";

export interface RenderSettings {
  contrast: number; // -30 to 80
  exposure: number; // -40 to 40
  blacks: number; // 0 to 60
  spotlight: number; // 0 to 100
  vignette: number; // 0 to 100
  grain: number; // 0 to 60
  border: boolean;
  aspectRatio: AspectRatioId;
  textLayout: TextLayoutId;
  overlayName: string;
  overlaySubtitle: string;
}

function clamp(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/**
 * Renders a studio-grade high-contrast monochrome editorial portrait directly in the browser.
 * Zero server/API cost, 100% private.
 */
export function renderMonochromePortrait(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  settings: RenderSettings,
  maxDimension = 1200
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return;

  // 1. Determine target crop rectangle (slight top bias for portraits)
  const ratioObj = ASPECT_RATIOS.find((r) => r.id === settings.aspectRatio);
  const targetRatio = ratioObj?.ratio ?? srcW / srcH;

  let cropW = srcW;
  let cropH = srcH;
  let cropX = 0;
  let cropY = 0;

  const srcRatio = srcW / srcH;
  if (Math.abs(srcRatio - targetRatio) > 0.01) {
    if (srcRatio > targetRatio) {
      cropW = srcH * targetRatio;
      cropX = (srcW - cropW) / 2;
    } else {
      cropH = srcW / targetRatio;
      // Slight upward bias (35% from top instead of 50%) so portrait heads aren't cropped
      cropY = Math.max(0, (srcH - cropH) * 0.32);
    }
  }

  // 2. Output dimensions
  let outW: number;
  let outH: number;
  if (targetRatio >= 1) {
    outW = Math.min(maxDimension, Math.round(cropW));
    outH = Math.round(outW / targetRatio);
  } else {
    outH = Math.min(maxDimension, Math.round(cropH));
    outW = Math.round(outH * targetRatio);
  }

  // Guarantee crisp resolution even for smaller selfies
  const minEdge = 720;
  if (Math.max(outW, outH) < minEdge) {
    const scale = minEdge / Math.max(outW, outH);
    outW = Math.round(outW * scale);
    outH = Math.round(outH * scale);
  }

  canvas.width = outW;
  canvas.height = outH;

  // 3. Draw cropped base image (with optional 35mm gallery border)
  const pad = settings.border ? Math.round(Math.min(outW, outH) * 0.045) : 0;
  const innerW = outW - pad * 2;
  const innerH = outH - pad * 2;

  ctx.fillStyle = "#08080a";
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(img, cropX, cropY, cropW, cropH, pad, pad, innerW, innerH);

  // 4. Pixel-level monochrome darkroom pipeline
  const imageData = ctx.getImageData(pad, pad, innerW, innerH);
  const data = imageData.data;

  // Build lookup table (LUT) for ultra-fast tonal curve (exposure + shadow crush + S-curve contrast)
  const lut = new Uint8ClampedArray(256);
  const contrastFactor = Math.pow((100 + settings.contrast * 1.15) / 100, 2);
  const exposureShift = settings.exposure * 1.6;
  const blackFloor = settings.blacks * 0.85;

  for (let i = 0; i < 256; i++) {
    // Lift / expose
    let v = i + exposureShift;
    // Crush deep blacks for velvet obsidian studio backdrop feel
    if (blackFloor > 0) {
      v = ((v - blackFloor) / (255 - blackFloor)) * 255;
    }
    v = clamp(v);

    // Classic film S-curve contrast around mid-gray (128)
    const normalized = v / 255;
    // Blend linear contrast with gentle S-curve
    const sCurve = normalized < 0.5
      ? 0.5 * Math.pow(2 * normalized, 1 + Math.max(0, settings.contrast) / 95)
      : 1 - 0.5 * Math.pow(2 * (1 - normalized), 1 + Math.max(0, settings.contrast) / 95);

    let out = ((normalized - 0.5) * contrastFactor + 0.5) * 255;
    out = out * 0.65 + sCurve * 255 * 0.35;

    // Slight silver selenium editorial tint handled below
    lut[i] = clamp(out);
  }

  // Deterministic pseudo-random silver-halide grain
  const grainStrength = settings.grain * 0.7;
  let seed = 1337;

  for (let i = 0; i < data.length; i += 4) {
    // Photographic B&W portrait red-biased channel mixer: flatters skin tones, deepens lips & dark backgrounds
    const lum = Math.round(data[i] * 0.38 + data[i + 1] * 0.5 + data[i + 2] * 0.12);
    let tone = lut[lum];

    if (grainStrength > 0) {
      seed = (seed * 16807) % 2147483647;
      const rand = ((seed / 2147483647) - 0.5) * 2;
      // Film grain is slightly stronger in midtones, softer in pure blacks
      const midWeight = 1 - Math.abs(tone / 255 - 0.5) * 1.1;
      tone = clamp(tone + rand * grainStrength * (0.45 + midWeight));
    }

    // Subtle cool-silver editorial split (barely perceptible Leica Monochrom crispness)
    data[i] = tone;
    data[i + 1] = tone;
    data[i + 2] = clamp(tone + (tone > 40 && tone < 220 ? 1 : 0));
  }

  ctx.putImageData(imageData, pad, pad);

  // 5. Rembrandt directional spotlight & darkroom vignette
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, innerW, innerH);
  ctx.clip();

  if (settings.spotlight > 0) {
    // Directional upper-left / upper-center face spotlight
    const cx = pad + innerW * 0.48;
    const cy = pad + innerH * 0.38;
    const maxR = Math.max(innerW, innerH) * 0.85;
    const grad = ctx.createRadialGradient(cx, cy, innerW * 0.06, cx, cy, maxR);
    const alpha = (settings.spotlight / 100) * 0.62;
    grad.addColorStop(0, "rgba(255, 255, 255, 0.06)");
    grad.addColorStop(0.36, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.74, `rgba(0, 0, 0, ${alpha * 0.68})`);
    grad.addColorStop(1, `rgba(0, 0, 0, ${Math.min(0.92, alpha * 1.25)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, innerW, innerH);
  }

  if (settings.vignette > 0) {
    const cx = pad + innerW * 0.5;
    const cy = pad + innerH * 0.45;
    const r0 = Math.min(innerW, innerH) * 0.34;
    const r1 = Math.max(innerW, innerH) * 0.78;
    const vig = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
    const vAlpha = (settings.vignette / 100) * 0.72;
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(0.65, `rgba(0,0,0,${vAlpha * 0.35})`);
    vig.addColorStop(1, `rgba(0,0,0,${vAlpha})`);
    ctx.fillStyle = vig;
    ctx.fillRect(pad, pad, innerW, innerH);
  }

  // 6. Editorial Name Typography Overlay (the viral Facebook/IG look!)
  const nameText = settings.overlayName.trim().toUpperCase();
  const subText = settings.overlaySubtitle.trim().toUpperCase();

  if (settings.textLayout !== "none" && nameText) {
    drawEditorialTypography(ctx, pad, innerW, innerH, settings.textLayout, nameText, subText);
  }

  ctx.restore();

  // Optional delicate gallery hairline border inside dark mat
  if (settings.border) {
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = Math.max(1, Math.round(outW * 0.002));
    ctx.strokeRect(pad + 0.5, pad + 0.5, innerW - 1, innerH - 1);
  }
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: "left" | "center" | "right"
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;

  let curX = x;
  if (align === "center") curX = x - totalWidth / 2;
  else if (align === "right") curX = x - totalWidth;

  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, y);
    curX += widths[i] + letterSpacing;
  }
}

function drawEditorialTypography(
  ctx: CanvasRenderingContext2D,
  pad: number,
  w: number,
  h: number,
  layout: TextLayoutId,
  nameText: string,
  subText: string
) {
  ctx.save();
  ctx.textBaseline = "alphabetic";

  if (layout === "left-minimal") {
    // Subtle dark gradient on left edge so white typography is always legible
    const sideGrad = ctx.createLinearGradient(pad, 0, pad + w * 0.52, 0);
    sideGrad.addColorStop(0, "rgba(0,0,0,0.68)");
    sideGrad.addColorStop(0.65, "rgba(0,0,0,0.22)");
    sideGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sideGrad;
    ctx.fillRect(pad, pad, w * 0.55, h);

    const fontSize = Math.round(w * (nameText.length > 10 ? 0.042 : 0.054));
    ctx.font = `300 ${fontSize}px Inter, -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 12;

    const x = pad + w * 0.075;
    const y = pad + h * 0.82;
    drawSpacedText(ctx, nameText, x, y, fontSize * 0.34, "left");

    // Thin editorial rule
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(x, y + fontSize * 0.32, w * 0.14, Math.max(1, Math.round(w * 0.0018)));

    if (subText) {
      const subSize = Math.round(w * 0.019);
      ctx.font = `400 ${subSize}px Inter, -apple-system, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      drawSpacedText(ctx, subText, x, y + fontSize * 0.82, subSize * 0.38, "left");
    }
  } else if (layout === "bottom-editorial") {
    const botGrad = ctx.createLinearGradient(0, pad + h * 0.68, 0, pad + h);
    botGrad.addColorStop(0, "rgba(0,0,0,0)");
    botGrad.addColorStop(0.55, "rgba(0,0,0,0.42)");
    botGrad.addColorStop(1, "rgba(0,0,0,0.82)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(pad, pad + h * 0.65, w, h * 0.35);

    const fontSize = Math.round(w * (nameText.length > 12 ? 0.044 : 0.058));
    ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 14;

    const cx = pad + w / 2;
    const y = pad + h * 0.895;
    drawSpacedText(ctx, nameText, cx, y, fontSize * 0.28, "center");

    if (subText) {
      const subSize = Math.round(w * 0.019);
      ctx.shadowBlur = 0;
      ctx.font = `400 ${subSize}px Inter, -apple-system, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.62)";
      drawSpacedText(ctx, subText, cx, y + fontSize * 0.62, subSize * 0.42, "center");
    }
  } else if (layout === "magazine-top") {
    const topGrad = ctx.createLinearGradient(0, pad, 0, pad + h * 0.28);
    topGrad.addColorStop(0, "rgba(0,0,0,0.72)");
    topGrad.addColorStop(0.6, "rgba(0,0,0,0.22)");
    topGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(pad, pad, w, h * 0.3);

    const fontSize = Math.round(w * (nameText.length > 10 ? 0.072 : 0.098));
    ctx.font = `500 ${fontSize}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 16;

    const cx = pad + w / 2;
    const y = pad + h * 0.145;
    drawSpacedText(ctx, nameText, cx, y, fontSize * 0.18, "center");

    if (subText) {
      const subSize = Math.round(w * 0.02);
      ctx.shadowBlur = 0;
      ctx.font = `400 ${subSize}px Inter, -apple-system, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      drawSpacedText(ctx, subText, cx, y + fontSize * 0.36, subSize * 0.4, "center");
    }
  }

  ctx.restore();
}
