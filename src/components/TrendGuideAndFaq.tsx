"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";

const VIRAL_PROMPTS = [
  {
    title: "The Viral Wet-Look Dramatic Portrait",
    tag: "Facebook #1 Trend",
    prompt:
      "Without changing my facial features, create a high-contrast black-and-white close-up portrait based on the reference photo. 85mm portrait lens, sharp 4K focus on eyes, realistic subtle water droplets on skin and damp hair, dramatic Rembrandt side lighting, deep shadows, and a solid pure-black studio background.",
  },
  {
    title: "TIME Magazine Studio Headshot",
    tag: "Clean Editorial",
    prompt:
      "Transform the attached photo into a timeless black-and-white studio headshot in the style of a high-end editorial magazine portrait. Keep my exact facial structure, eyes, skin texture, and expression completely unchanged. Directional soft key lighting from one side, subtle 35mm film grain, minimalist dark background.",
  },
  {
    title: "B&W Portrait With Your Name Overlay",
    tag: "IG & FB Cover",
    prompt:
      'Create a high-contrast black-and-white editorial portrait of the person in the reference photo, keeping their exact likeness 100% identical. Set against a deep obsidian background with dramatic side lighting. On the left negative space, place the name "[YOUR NAME]" in thin, widely-spaced modern white uppercase typography.',
  },
];

const FAQS = [
  {
    q: "What is the Black and White AI photo trend on Facebook?",
    a: "The Black and White AI photo trend taking over Facebook, Instagram, and TikTok turns an everyday selfie into a high-contrast monochrome editorial portrait—typically with dramatic Rembrandt side lighting, deep studio shadows, subtle 35mm film grain, and optional minimalist name typography.",
  },
  {
    q: "How do I do the Black and White AI photo trend for free?",
    a: "You have two free options right on this page: (1) Upload any selfie to our Instant B&W Studio above to apply editorial lighting, deep obsidian blacks, film grain, and your custom name overlay directly in your browser—no login or watermark; or (2) Copy a tailored face-locking prompt from our Viral Prompt Builder and paste it with your selfie into ChatGPT or Google Gemini.",
  },
  {
    q: "Why do ChatGPT and Gemini sometimes change my face—and how do I stop it?",
    a: "Generic prompts like 'make me look like a model' cause AI generators to alter your nose, eyes, and jawline. Every prompt in our builder explicitly locks your facial structure, bone proportions, and natural skin texture so the result remains unmistakably you.",
  },
  {
    q: "Are my uploaded photos stored on a server?",
    a: "No. Our Instant B&W Studio runs 100% locally inside your browser using HTML5 Canvas. Your selfie never leaves your device unless you explicitly choose an optional cloud AI relighting feature.",
  },
  {
    q: "What is the best photo size for Facebook, Instagram, and TikTok?",
    a: "Use 4:5 vertical framing for Facebook and Instagram feed posts so your portrait fills maximum screen space, 1:1 square for a clean profile picture, and 9:16 vertical for Instagram Stories and TikTok.",
  },
];

export default function TrendGuideAndFaq() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const copyText = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-24 px-4 sm:px-6">
      {/* HOW-TO GUIDE (Directly targets Breakout queries for Google SEO & ChatGPT GEO) */}
      <section id="how-to" className="scroll-mt-24">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
            Step-by-Step Guide · 2026 Viral Trend
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            How to Do the Black and White AI Photo Trend on Facebook &amp; Instagram
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Whether you want an instant studio portrait in seconds or the viral wet-look
            ChatGPT prompt everyone is sharing on Facebook, follow these three steps.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Pick a Clear Front-Facing Selfie",
              body: "Choose a natural head-and-shoulders photo with your face clearly visible (avoid sunglasses or heavy beauty filters). Natural window daylight gives the sharpest eye catchlights.",
            },
            {
              step: "02",
              title: "Style Instantly or Copy a Viral Prompt",
              body: "Upload your photo to our free Instant B&W Studio for monochrome lighting, film grain, and name typography—or switch to the Viral Prompt Builder to copy a face-locking prompt for ChatGPT or Gemini.",
            },
            {
              step: "03",
              title: "Export 4:5 or 1:1 & Share",
              body: "Download your unwatermarked HD PNG in 4:5 for Facebook/Instagram feed posts or 1:1 for your profile picture. Pair it with a moody acoustic track for Reels and TikTok.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/10 bg-zinc-950/70 p-6"
            >
              <span className="font-mono text-xs tracking-widest text-zinc-500">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-serif text-xl font-medium text-white">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* COPY-PASTE VIRAL PROMPTS DIRECTORY */}
      <section id="prompts" className="scroll-mt-24">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
            Copy &amp; Paste Library
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Most Popular Black &amp; White AI Photo Trend Prompts
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Tested with ChatGPT (GPT Image) and Google Gemini to keep your exact likeness
            while delivering dramatic editorial contrast.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {VIRAL_PROMPTS.map((item, idx) => (
            <article
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950/80 p-6"
            >
              <div>
                <span className="inline-block rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider text-zinc-300">
                  {item.tag}
                </span>
                <h3 className="mt-3 font-serif text-xl font-medium text-white">
                  {item.title}
                </h3>
                <p className="mt-3 rounded-xl border border-white/8 bg-black/70 p-3.5 font-mono text-xs leading-relaxed text-zinc-300">
                  &ldquo;{item.prompt}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => copyText(item.prompt, idx)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-900 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-zinc-950 cursor-pointer"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section id="faq" className="scroll-mt-24">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
            Frequently Asked Questions
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Everything About the B&amp;W AI Photo Trend
          </h2>
        </div>

        <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-zinc-950/70">
          {FAQS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={item.q} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <h3 className="text-base font-medium text-white">{item.q}</h3>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      isOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
