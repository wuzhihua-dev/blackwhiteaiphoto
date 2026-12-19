"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  ExternalLink,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Upload,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import {
  ASPECT_RATIOS,
  EDITORIAL_PRESETS,
  buildViralPrompt,
  type AspectRatioId,
  type LightingId,
  type PresetId,
  type PromptStyleId,
  type TargetAiId,
  type TextLayoutId,
} from "@/lib/presets";
import {
  AI_STUDIO_STYLES,
  type AiStudioStyleId,
} from "@/lib/plans";
import { renderMonochromePortrait, type RenderSettings } from "@/lib/canvas-engine";
import PricingCards from "@/components/PricingCards";

type StudioTab = "ai-pro" | "editor" | "prompt";

/** Resize any uploaded photo or sample URL to a clean JPEG data URL <= 1400px for fast AI API upload */
async function imageToCompressedDataUrl(src: string, maxDim = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const outW = Math.round(w * scale);
      const outH = Math.round(h * scale);
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.drawImage(img, 0, 0, outW, outH);
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

export default function MonochromeStudio() {
  // Default to Instant B&W Studio so free visitors get instant zero-friction magic,
  // with AI Pro Studio highlighted right alongside it!
  const [activeTab, setActiveTab] = useState<StudioTab>("editor");

  // --- Shared Photo & Wallet State ---
  const [imageSrc, setImageSrc] = useState<string>("/samples/sample-portrait.jpg");
  const [isSample, setIsSample] = useState<boolean>(true);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [credits, setCredits] = useState<number>(0);
  const [topUpModalOpen, setTopUpModalOpen] = useState<boolean>(false);

  // --- Paid AI Pro Studio State ---
  const [aiStyle, setAiStyle] = useState<AiStudioStyleId>("wet-look");
  const [aiAspectRatio, setAiAspectRatio] = useState<AspectRatioId>("4:5");
  const [aiCustomName, setAiCustomName] = useState<string>("");
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [aiResultUrl, setAiResultUrl] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCompareOriginal, setAiCompareOriginal] = useState<boolean>(false);

  // --- Free Instant Filter State ---
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<PresetId>("time-editorial");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [downloaded, setDownloaded] = useState<boolean>(false);

  const [settings, setSettings] = useState<RenderSettings>({
    contrast: EDITORIAL_PRESETS[0].contrast,
    exposure: EDITORIAL_PRESETS[0].exposure,
    blacks: EDITORIAL_PRESETS[0].blacks,
    spotlight: EDITORIAL_PRESETS[0].spotlight,
    vignette: EDITORIAL_PRESETS[0].vignette,
    grain: EDITORIAL_PRESETS[0].grain,
    border: EDITORIAL_PRESETS[0].border,
    aspectRatio: "4:5",
    textLayout: "none",
    overlayName: "ELENA VANCE",
    overlaySubtitle: "EDITION 2026",
  });

  // --- Viral Prompt Builder State ---
  const [promptStyle, setPromptStyle] = useState<PromptStyleId>("wet-look");
  const [promptName, setPromptName] = useState<string>("");
  const [promptSubtitle] = useState<string>("2026 EDITION");
  const [promptLighting, setPromptLighting] = useState<LightingId>("rembrandt");
  const [promptTargetAi, setPromptTargetAi] = useState<TargetAiId>("chatgpt");
  const [promptRatio, setPromptRatio] = useState<AspectRatioId>("4:5");
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchCredits = async () => {
    try {
      const res = await fetch("/api/credits", { cache: "no-store" });
      const data = await res.json();
      if (typeof data.credits === "number") {
        setCredits(data.credits);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCredits();
    const onUpdate = () => fetchCredits();
    window.addEventListener("bw-credits-updated", onUpdate);
    return () => window.removeEventListener("bw-credits-updated", onUpdate);
  }, []);

  const generatedPrompt = useMemo(
    () =>
      buildViralPrompt({
        style: promptStyle,
        name: promptName,
        subtitle: promptSubtitle,
        lighting: promptLighting,
        targetAi: promptTargetAi,
        aspectRatio: promptRatio,
      }),
    [promptStyle, promptName, promptSubtitle, promptLighting, promptTargetAi, promptRatio]
  );

  // Load image into HTMLImageElement & trigger free darkroom canvas render
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      if (canvasRef.current && activeTab === "editor") {
        renderMonochromePortrait(canvasRef.current, img, settings, 1100);
      }
    };
    img.src = imageSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageSrc]);

  useEffect(() => {
    if (imgRef.current && canvasRef.current && activeTab === "editor") {
      const raf = requestAnimationFrame(() => {
        if (imgRef.current && canvasRef.current) {
          renderMonochromePortrait(canvasRef.current, imgRef.current, settings, 1100);
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [settings, activeTab]);

  const applyPreset = (presetId: PresetId) => {
    const p = EDITORIAL_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    setActivePreset(presetId);
    setSettings((prev) => ({
      ...prev,
      contrast: p.contrast,
      exposure: p.exposure,
      blacks: p.blacks,
      spotlight: p.spotlight,
      vignette: p.vignette,
      grain: p.grain,
      border: p.border,
      textLayout: p.defaultTextLayout,
    }));
  };

  const handleFileSelected = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);
        setIsSample(false);
        setShowOriginal(false);
        setAiResultUrl(null);
        setAiError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleDownloadFree = () => {
    if (!imgRef.current) return;
    const exportCanvas = document.createElement("canvas");
    renderMonochromePortrait(exportCanvas, imgRef.current, settings, 1600);
    const dataUrl = exportCanvas.toDataURL("image/png", 1.0);
    const link = document.createElement("a");
    link.download = `bw-editorial-${activePreset}-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  const handleDownloadAiResult = async () => {
    if (!aiResultUrl) return;
    try {
      const res = await fetch(aiResultUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `ai-studio-${aiStyle}-${Date.now()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    } catch {
      window.open(aiResultUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleGenerateAiPortrait = async () => {
    setAiError(null);

    // If user has 0 credits, immediately open the sleek Credit Top-Up modal!
    if (credits < 1) {
      setTopUpModalOpen(true);
      return;
    }

    setAiGenerating(true);
    try {
      const compressed = await imageToCompressedDataUrl(imageSrc, 1400);
      const res = await fetch("/api/ai-transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: compressed,
          style: aiStyle,
          aspectRatio: aiAspectRatio,
          customName: aiCustomName,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 402 || json.code === "INSUFFICIENT_CREDITS") {
        setCredits(json.credits ?? 0);
        setTopUpModalOpen(true);
        return;
      }

      if (!res.ok || !json.imageUrl) {
        setAiError(json.error || "Generation failed. Your credit was not deducted.");
        return;
      }

      setAiResultUrl(json.imageUrl);
      setAiCompareOriginal(false);
      if (typeof json.remainingCredits === "number") {
        setCredits(json.remainingCredits);
        window.dispatchEvent(new Event("bw-credits-updated"));
      }
    } catch {
      setAiError("Network error while rendering AI portrait. Please retry.");
    } finally {
      setAiGenerating(false);
    }
  };

  const handleCopyPrompt = async (text = generatedPrompt) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    applyPreset("time-editorial");
    setSettings((prev) => ({
      ...prev,
      aspectRatio: "4:5",
      overlayName: "ELENA VANCE",
      overlaySubtitle: "EDITION 2026",
    }));
  };

  const selectedAiStyleObj =
    AI_STUDIO_STYLES.find((s) => s.id === aiStyle) ?? AI_STUDIO_STYLES[0];

  return (
    <section id="studio" className="relative mx-auto max-w-6xl px-4 sm:px-6">
      {/* Shared hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />

      {/* Mode Switcher */}
      <div className="mb-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
        <div
          role="tablist"
          aria-label="Studio Mode"
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/12 bg-zinc-900/90 p-1 backdrop-blur sm:rounded-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "editor"}
            onClick={() => setActiveTab("editor")}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer ${
              activeTab === "editor"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Camera className="h-4 w-4" />
            Instant B&amp;W Filter
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                activeTab === "editor"
                  ? "bg-zinc-900 text-white"
                  : "bg-white/10 text-zinc-300"
              }`}
            >
              Free
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ai-pro"}
            onClick={() => setActiveTab("ai-pro")}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer ${
              activeTab === "ai-pro"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            AI Wet-Look Studio
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                activeTab === "ai-pro"
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-amber-400/20 text-amber-300"
              }`}
            >
              Pro
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "prompt"}
            onClick={() => setActiveTab("prompt")}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all sm:px-5 sm:py-2.5 sm:text-sm cursor-pointer ${
              activeTab === "prompt"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Wand2 className="h-4 w-4" />
            Viral Prompts
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <button
            type="button"
            onClick={() => setTopUpModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-200 transition hover:border-white/40 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 text-amber-300" />
            <span>{credits} AI Credits</span>
            <span className="text-zinc-500">·</span>
            <span className="text-white underline underline-offset-2">Top Up</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PAID AI STUDIO RELIGHT (THE CORE MONETIZATION ENGINE) */}
      {activeTab === "ai-pro" && (
        <div className="grid gap-6 rounded-3xl border border-white/15 bg-zinc-950/95 p-4 shadow-2xl shadow-black/70 backdrop-blur sm:p-6 lg:grid-cols-12">
          {/* LEFT: AI PREVIEW / RESULT STAGE */}
          <div className="flex flex-col lg:col-span-7">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDrop}
              className={`relative flex min-h-[430px] flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border transition-all sm:min-h-[540px] ${
                isDraggingFile
                  ? "border-white bg-zinc-900/90"
                  : "border-white/10 bg-[#050506]"
              }`}
            >
              <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-white hover:text-black cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {isSample ? "Upload Your Selfie" : "Change Selfie"}
                </button>

                {aiResultUrl && (
                  <button
                    type="button"
                    onClick={() => setAiCompareOriginal((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur transition cursor-pointer ${
                      aiCompareOriginal
                        ? "border-white bg-white text-black"
                        : "border-white/15 bg-black/75 text-zinc-200"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {aiCompareOriginal ? "Showing Original" : "Compare Original"}
                  </button>
                )}
              </div>

              {/* Image stage */}
              <div className="relative flex h-full w-full items-center justify-center p-4 pt-14 pb-12">
                {aiGenerating ? (
                  <div className="flex flex-col items-center justify-center px-6 text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-white" />
                    <p className="mt-4 font-serif text-xl text-white">
                      Sculpting Studio Lighting...
                    </p>
                    <p className="mt-1.5 max-w-xs text-xs text-zinc-400">
                      Locking your facial likeness, removing background, and rendering
                      high-contrast editorial monochrome (~10 seconds).
                    </p>
                  </div>
                ) : aiResultUrl && !aiCompareOriginal ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={aiResultUrl}
                    alt="AI generated monochrome studio portrait"
                    className="max-h-[470px] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                  />
                ) : (
                  <div className="relative flex flex-col items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageSrc}
                      alt="Uploaded selfie ready for AI studio redraw"
                      className="max-h-[440px] w-auto max-w-full rounded-lg object-contain opacity-90 shadow-2xl"
                    />
                    {!aiResultUrl && (
                      <div className="mt-3 rounded-full border border-white/12 bg-zinc-900/90 px-3.5 py-1 text-[11px] text-zinc-300">
                        Ready for AI Studio Redraw · {selectedAiStyleObj.name}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Face-locking GPU model · Pure obsidian studio backdrop</span>
                <span className="font-mono uppercase tracking-wider text-zinc-400">
                  1 Credit / HD Render
                </span>
              </div>
            </div>

            {aiError && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                {aiError}
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={aiGenerating}
                onClick={handleGenerateAiPortrait}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200 cursor-pointer disabled:opacity-60"
              >
                {aiGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating HD Portrait...
                  </>
                ) : credits > 0 ? (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate AI Portrait (1 Credit)
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Unlock AI Wet-Look — From $4.99
                  </>
                )}
              </button>

              {aiResultUrl ? (
                <button
                  type="button"
                  onClick={handleDownloadAiResult}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-zinc-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white hover:text-zinc-950 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download 2K AI Portrait
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTopUpModalOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-900 px-5 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-white/40 hover:text-white cursor-pointer"
                >
                  <Zap className="h-4 w-4 text-amber-300" />
                  View Credit Packs (20 for $4.99)
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: AI PRO STYLE CONTROLS */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-3.5 text-xs leading-relaxed text-zinc-300">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">
                  True AI Studio Redraw vs. Free Filter
                </span>
                <span className="font-mono text-[11px] text-amber-300">
                  {credits} credits left
                </span>
              </div>
              <p className="mt-1 text-zinc-400">
                Replaces messy room backgrounds with pure obsidian black, sculpts real
                Rembrandt side lighting, and adds realistic wet-hair water droplets while
                keeping your exact face.
              </p>
            </div>

            <div>
              <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                1. Choose AI Studio Style (1 Credit)
              </span>
              <div className="space-y-2.5">
                {AI_STUDIO_STYLES.map((style) => {
                  const selected = aiStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setAiStyle(style.id)}
                      className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        selected
                          ? "border-white bg-white/[0.08] text-white"
                          : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{style.name}</span>
                        <span className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                          {style.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {style.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {aiStyle === "editorial-name" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Name Printed on Cover
                </label>
                <input
                  type="text"
                  value={aiCustomName}
                  onChange={(e) => setAiCustomName(e.target.value)}
                  placeholder="e.g. ELENA VANCE"
                  maxLength={24}
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                2. Output Aspect Ratio
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ASPECT_RATIOS.filter((r) => r.id !== "original").map((ar) => (
                  <button
                    key={ar.id}
                    type="button"
                    onClick={() => setAiAspectRatio(ar.id)}
                    className={`rounded-xl border px-2 py-2 text-center transition cursor-pointer ${
                      aiAspectRatio === ar.id
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="text-xs font-semibold">{ar.label}</div>
                    <div
                      className={`text-[10px] ${
                        aiAspectRatio === ar.id ? "text-zinc-700" : "text-zinc-500"
                      }`}
                    >
                      {ar.platform}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto text-center text-xs text-zinc-500">
              One-time packs · No subscription ·{" "}
              <Link href="/refund" className="underline hover:text-zinc-300">
                7-day unused credit refund guarantee
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FREE INSTANT MONOCHROME STUDIO */}
      {activeTab === "editor" && (
        <div className="grid gap-6 rounded-3xl border border-white/10 bg-zinc-950/90 p-4 shadow-2xl shadow-black/70 backdrop-blur sm:p-6 lg:grid-cols-12">
          {/* LEFT: LIVE PREVIEW STAGE */}
          <div className="flex flex-col lg:col-span-7">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDrop}
              className={`relative flex min-h-[430px] flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border transition-all sm:min-h-[540px] ${
                isDraggingFile
                  ? "border-white bg-zinc-900/90"
                  : "border-white/10 bg-[#050506]"
              }`}
            >
              <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-white hover:text-black cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {isSample ? "Upload Your Selfie" : "Change Photo"}
                  </button>
                  {!isSample && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageSrc("/samples/sample-portrait.jpg");
                        setIsSample(true);
                      }}
                      className="rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-xs text-zinc-400 backdrop-blur hover:text-white cursor-pointer"
                    >
                      Use Sample
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onMouseDown={() => setShowOriginal(true)}
                  onMouseUp={() => setShowOriginal(false)}
                  onMouseLeave={() => setShowOriginal(false)}
                  onTouchStart={() => setShowOriginal(true)}
                  onTouchEnd={() => setShowOriginal(false)}
                  onClick={() => setShowOriginal((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur transition cursor-pointer ${
                    showOriginal
                      ? "border-white bg-white text-black"
                      : "border-white/15 bg-black/70 text-zinc-200 hover:border-white/40"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showOriginal ? "Showing Original" : "Compare Original"}
                </button>
              </div>

              <div className="relative flex h-full w-full items-center justify-center p-4 pt-14 pb-12">
                <canvas
                  ref={canvasRef}
                  className={`max-h-[470px] w-auto max-w-full rounded-lg shadow-2xl shadow-black/90 transition-opacity duration-150 ${
                    showOriginal ? "hidden" : "block"
                  }`}
                />
                {showOriginal && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageSrc}
                    alt="Original uploaded photo"
                    className="max-h-[470px] w-auto max-w-full rounded-lg object-contain shadow-2xl"
                  />
                )}
              </div>

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-500">
                <span>
                  {isSample
                    ? "Sample portrait loaded — drop your own selfie anywhere here"
                    : "100% private · processed locally in your browser"}
                </span>
                <span className="font-mono uppercase tracking-wider text-zinc-400">
                  {settings.aspectRatio}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadFree}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200 cursor-pointer"
              >
                {downloaded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Downloaded HD PNG!
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download Free HD Portrait
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ai-pro")}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 px-5 py-3.5 text-sm font-medium text-white transition hover:border-amber-300 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                Upgrade: AI Wet-Look Studio
                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                  Pro
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT: DARKROOM CONTROLS */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  1. Viral Style Preset
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {EDITORIAL_PRESETS.map((preset) => {
                  const selected = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className={`group rounded-xl border p-3 text-left transition cursor-pointer ${
                        selected
                          ? "border-white bg-white/[0.08] text-white"
                          : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25 hover:bg-zinc-900"
                      }`}
                    >
                      <div className="text-sm font-semibold">{preset.name}</div>
                      <span className="mt-0.5 inline-block text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                2. Platform Framing
              </span>
              <div className="grid grid-cols-4 gap-2">
                {ASPECT_RATIOS.map((ar) => {
                  const selected = settings.aspectRatio === ar.id;
                  return (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, aspectRatio: ar.id }))
                      }
                      className={`rounded-xl border px-2 py-2 text-center transition cursor-pointer ${
                        selected
                          ? "border-white bg-white text-zinc-950"
                          : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      <div className="text-xs font-semibold">{ar.label}</div>
                      <div
                        className={`text-[10px] ${
                          selected ? "text-zinc-700" : "text-zinc-500"
                        }`}
                      >
                        {ar.platform}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/45 p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-300">
                  <Type className="h-3.5 w-3.5" />
                  3. Name Overlay (FB Trend)
                </span>
              </div>

              <div className="mb-3 grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: "none", label: "Off" },
                    { id: "left-minimal", label: "Side" },
                    { id: "bottom-editorial", label: "Bottom" },
                    { id: "magazine-top", label: "Cover" },
                  ] as { id: TextLayoutId; label: string }[]
                ).map((layout) => (
                  <button
                    key={layout.id}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, textLayout: layout.id }))
                    }
                    className={`rounded-lg border py-1.5 text-xs font-medium transition cursor-pointer ${
                      settings.textLayout === layout.id
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/10 bg-zinc-950 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {layout.label}
                  </button>
                ))}
              </div>

              {settings.textLayout !== "none" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={settings.overlayName}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, overlayName: e.target.value }))
                    }
                    placeholder="Your Name"
                    maxLength={24}
                    className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={settings.overlaySubtitle}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        overlaySubtitle: e.target.value,
                      }))
                    }
                    placeholder="Subtitle (optional)"
                    maxLength={26}
                    className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/45 p-3.5">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-zinc-300 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  4. Darkroom Fine-Tune
                </span>
                <span className="text-[11px] font-normal normal-case tracking-normal text-zinc-500">
                  {showAdvanced ? "Hide sliders" : "Adjust contrast & light"}
                </span>
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-3.5">
                  {[
                    {
                      label: "Editorial Contrast",
                      key: "contrast" as const,
                      min: -20,
                      max: 80,
                    },
                    {
                      label: "Rembrandt Spotlight",
                      key: "spotlight" as const,
                      min: 0,
                      max: 100,
                    },
                    {
                      label: "Deep Obsidian Blacks",
                      key: "blacks" as const,
                      min: 0,
                      max: 55,
                    },
                    {
                      label: "35mm Film Grain",
                      key: "grain" as const,
                      min: 0,
                      max: 55,
                    },
                    {
                      label: "Exposure",
                      key: "exposure" as const,
                      min: -35,
                      max: 35,
                    },
                  ].map((slider) => (
                    <div key={slider.key}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-zinc-400">{slider.label}</span>
                        <span className="font-mono text-zinc-300">
                          {settings[slider.key]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        value={settings[slider.key]}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            [slider.key]: Number(e.target.value),
                          }))
                        }
                        className="noir-slider"
                      />
                    </div>
                  ))}

                  <label className="flex items-center justify-between pt-1 text-xs text-zinc-300 cursor-pointer">
                    <span>Gallery 35mm Frame Border</span>
                    <input
                      type="checkbox"
                      checked={settings.border}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, border: e.target.checked }))
                      }
                      className="h-4 w-4 accent-white"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VIRAL PROMPT BUILDER */}
      {activeTab === "prompt" && (
        <div className="grid gap-6 rounded-3xl border border-white/10 bg-zinc-950/90 p-5 shadow-2xl shadow-black/70 backdrop-blur sm:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <span className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                1. Choose Viral Look
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      id: "wet-look",
                      title: "Wet-Look Dramatic",
                      sub: "Water droplets & black studio",
                    },
                    {
                      id: "time-editorial",
                      title: "TIME Magazine",
                      sub: "Classic B&W cover headshot",
                    },
                    {
                      id: "name-cover",
                      title: "Name Typography",
                      sub: "Your name in thin white caps",
                    },
                    {
                      id: "couple-pet",
                      title: "Couple / Pet",
                      sub: "Multi-subject fine art B&W",
                    },
                  ] as { id: PromptStyleId; title: string; sub: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPromptStyle(item.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      promptStyle === item.id
                        ? "border-white bg-white/[0.09] text-white"
                        : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                2. Target AI Tool
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "chatgpt", label: "ChatGPT" },
                    { id: "gemini", label: "Gemini" },
                    { id: "midjourney", label: "Midjourney" },
                  ] as { id: TargetAiId; label: string }[]
                ).map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setPromptTargetAi(tool.id)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                      promptTargetAi === tool.id
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                3. Lighting Mood
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "rembrandt", label: "Rembrandt Side" },
                    { id: "chiaroscuro", label: "Deep Shadow" },
                    { id: "flash-35mm", label: "35mm Flash" },
                  ] as { id: LightingId; label: string }[]
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setPromptLighting(l.id)}
                    className={`rounded-xl border py-2 text-xs font-medium transition cursor-pointer ${
                      promptLighting === l.id
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  value={promptName}
                  onChange={(e) => setPromptName(e.target.value)}
                  placeholder="e.g. ALEX MERCER"
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Framing
                </label>
                <select
                  value={promptRatio}
                  onChange={(e) => setPromptRatio(e.target.value as AspectRatioId)}
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                >
                  {ASPECT_RATIOS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label} — {r.platform}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-black p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                  Face-Locking Prompt Ready
                </span>
                <span className="rounded-full border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300">
                  {promptTargetAi === "chatgpt"
                    ? "ChatGPT (GPT Image)"
                    : promptTargetAi === "gemini"
                    ? "Google Gemini"
                    : "Midjourney v6.1"}
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-zinc-950 p-4 font-mono text-sm leading-relaxed text-zinc-100">
                {generatedPrompt}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                <strong className="text-zinc-200">Tip:</strong> Don&apos;t want to pay
                for ChatGPT Plus? Generate the exact wet-look studio portrait directly on
                this site in{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("ai-pro")}
                  className="text-white underline underline-offset-4 cursor-pointer"
                >
                  AI Wet-Look Studio
                </button>{" "}
                starting at $0.16/photo.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleCopyPrompt(generatedPrompt)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 cursor-pointer"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied Prompt!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Viral Prompt
                  </>
                )}
              </button>

              <a
                href="https://chatgpt.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-4 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-white/40 hover:text-white"
              >
                Open ChatGPT
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <a
                href="https://gemini.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-4 py-3.5 text-sm font-medium text-zinc-200 transition hover:border-white/40 hover:text-white"
              >
                Open Gemini
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* IN-STUDIO CREDIT TOP-UP MODAL */}
      {topUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <div className="relative my-8 w-full max-w-4xl rounded-3xl border border-white/15 bg-[#09090b] p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setTopUpModalOpen(false)}
              className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close credit packs modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-7 text-center">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-amber-300">
                <Zap className="h-3 w-3" />
                One-Time Credit Packs · No Subscription
              </div>
              <h3 className="font-serif text-3xl font-medium text-white">
                Unlock AI Wet-Look &amp; Obsidian Studio Relighting
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
                Each credit generates 1 ultra-crisp, face-preserving AI monochrome studio
                portrait with pure black backdrop and dramatic lighting. Credits never
                expire.
              </p>
            </div>

            <PricingCards compact />
          </div>
        </div>
      )}
    </section>
  );
}
