"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  Copy,
  Download,
  Eye,
  ExternalLink,
  ImagePlus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Upload,
  Wand2,
  X,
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
import { renderMonochromePortrait, type RenderSettings } from "@/lib/canvas-engine";

type StudioTab = "editor" | "prompt";

const DEFAULT_PRESET = EDITORIAL_PRESETS[2]; // Name Magazine or TIME Editorial - let's default to TIME Editorial with sample loaded!

export default function MonochromeStudio() {
  const [activeTab, setActiveTab] = useState<StudioTab>("editor");

  // --- Photo Editor State ---
  const [imageSrc, setImageSrc] = useState<string>("/samples/sample-portrait.jpg");
  const [isSample, setIsSample] = useState<boolean>(true);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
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

  // Pro AI Relight modal state (future monetization hook)
  const [proModalOpen, setProModalOpen] = useState<boolean>(false);
  const [proLoading, setProLoading] = useState<boolean>(false);
  const [proStatus, setProStatus] = useState<string | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState<string>("");
  const [waitlistSaved, setWaitlistSaved] = useState<boolean>(false);

  // --- Viral Prompt Builder State ---
  const [promptStyle, setPromptStyle] = useState<PromptStyleId>("wet-look");
  const [promptName, setPromptName] = useState<string>("");
  const [promptSubtitle, setPromptSubtitle] = useState<string>("2026 EDITION");
  const [promptLighting, setPromptLighting] = useState<LightingId>("rembrandt");
  const [promptTargetAi, setPromptTargetAi] = useState<TargetAiId>("chatgpt");
  const [promptRatio, setPromptRatio] = useState<AspectRatioId>("4:5");
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Load image into HTMLImageElement & trigger render
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      if (canvasRef.current) {
        renderMonochromePortrait(canvasRef.current, img, settings, 1100);
      }
    };
    img.src = imageSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageSrc]);

  // Re-render whenever darkroom settings change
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

  const handleDownload = () => {
    if (!imgRef.current) return;
    // Render crisp 1600px HD export on an offscreen canvas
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

  const handleCopyPrompt = async (text = generatedPrompt) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Fallback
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

  const handleTriggerProAi = async () => {
    setProModalOpen(true);
    setProLoading(true);
    setProStatus(null);
    try {
      const res = await fetch("/api/ai-transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: activePreset,
          aspectRatio: settings.aspectRatio,
        }),
      });
      const json = await res.json();
      setProStatus(json.message || "AI Deep Relight API is ready to connect.");
    } catch {
      setProStatus("Ready to connect your AI image API key in production.");
    } finally {
      setProLoading(false);
    }
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    setWaitlistSaved(true);
    setWaitlistEmail("");
  };

  return (
    <section id="studio" className="relative mx-auto max-w-6xl px-4 sm:px-6">
      {/* Mode Switcher */}
      <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div
          role="tablist"
          aria-label="Studio Mode"
          className="inline-flex rounded-full border border-white/12 bg-zinc-900/90 p-1 backdrop-blur"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "editor"}
            onClick={() => setActiveTab("editor")}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
              activeTab === "editor"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Camera className="h-4 w-4" />
            Instant B&amp;W Studio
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
            aria-selected={activeTab === "prompt"}
            onClick={() => setActiveTab("prompt")}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
              activeTab === "prompt"
                ? "bg-white text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Wand2 className="h-4 w-4" />
            Viral Prompt Builder
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                activeTab === "prompt"
                  ? "bg-zinc-900 text-white"
                  : "bg-white/10 text-zinc-300"
              }`}
            >
              ChatGPT / Gemini
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          100% Private · Processed locally in your browser · No watermark
        </div>
      </div>

      {/* TAB 1: INSTANT MONOCHROME STUDIO */}
      {activeTab === "editor" ? (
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
              {/* Top stage toolbar */}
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

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />

              {/* Canvas / Original Image */}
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

              {/* Bottom sample badge / drag hint */}
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-500">
                <span>
                  {isSample
                    ? "Sample portrait loaded — drop your own selfie anywhere here"
                    : "Drop another photo anytime to replace"}
                </span>
                <span className="font-mono uppercase tracking-wider text-zinc-400">
                  {settings.aspectRatio}
                </span>
              </div>
            </div>

            {/* Primary Download & AI Pro Action Bar */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownload}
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
                onClick={handleTriggerProAi}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 px-5 py-3.5 text-sm font-medium text-white transition hover:border-white/45 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-zinc-200" />
                AI Wet-Look Studio Relight
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-zinc-200">
                  Pro
                </span>
              </button>
            </div>
          </div>

          {/* RIGHT: DARKROOM CONTROLS */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* 1. Editorial Presets */}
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
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-semibold">{preset.name}</span>
                      </div>
                      <span className="mt-0.5 inline-block text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Aspect Ratio */}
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

            {/* 3. Viral Name Typography Overlay */}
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

            {/* 4. Darkroom Fine-Tune */}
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

            {/* Quick cross-link to Prompt Builder */}
            <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-zinc-400">
              Want full AI background replacement or wet-hair droplets in ChatGPT /
              Gemini?{" "}
              <button
                type="button"
                onClick={() => setActiveTab("prompt")}
                className="font-medium text-white underline underline-offset-4 hover:text-zinc-200 cursor-pointer"
              >
                Open the Viral Prompt Builder →
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: VIRAL PROMPT BUILDER (Captures Breakout Prompt Search Traffic!) */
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

          {/* RIGHT: READY-TO-COPY PROMPT CARD */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-black p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                  Face-Locking Prompt Ready
                </span>
                <span className="rounded-full border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300">
                  Optimized for{" "}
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
                <strong className="text-zinc-200">How to use:</strong> Upload a clear,
                front-facing selfie in{" "}
                {promptTargetAi === "gemini" ? "Google Gemini" : "ChatGPT"}, paste this
                prompt, and hit send. The prompt explicitly locks your facial features so
                it stays unmistakably you.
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

      {/* PRO AI RELIGHT MODAL (Monetization & Lead Capture Ready) */}
      {proModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setProModalOpen(false)}
              className="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-zinc-200">
              <Sparkles className="h-3 w-3" />
              AI Deep Studio Relight · Early Access
            </div>

            <h3 className="font-serif text-2xl font-medium text-white">
              One-Click Wet-Look &amp; Pure Black Backdrop
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Our instant B&amp;W Studio above is 100% free forever. Need full AI studio
              relighting with realistic water droplets and pure-black backdrop removal
              without leaving the page?
            </p>

            {proLoading ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-zinc-900/70 p-3 text-xs text-zinc-400">
                Checking studio GPU queue...
              </div>
            ) : (
              proStatus && (
                <div className="mt-4 rounded-xl border border-white/10 bg-zinc-900/70 p-3 text-xs text-zinc-300">
                  {proStatus}
                </div>
              )
            )}

            {waitlistSaved ? (
              <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                You&apos;re on the early access list! We&apos;ll send 5 free AI studio
                credits when Pro opens.
              </div>
            ) : (
              <form onSubmit={handleWaitlistSubmit} className="mt-5 space-y-3">
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Enter your email for 5 free AI credits..."
                  className="w-full rounded-xl border border-white/15 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 cursor-pointer"
                >
                  Notify Me &amp; Claim 5 Free Credits
                </button>
              </form>
            )}

            <div className="mt-4 border-t border-white/10 pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setProModalOpen(false);
                  setActiveTab("prompt");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Or copy our free Wet-Look ChatGPT / Gemini prompt right now →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
