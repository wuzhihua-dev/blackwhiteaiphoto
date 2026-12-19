import React from "react";
import { ArrowDownRight, Sparkles } from "lucide-react";
import MonochromeStudio from "@/components/MonochromeStudio";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import TrendGuideAndFaq from "@/components/TrendGuideAndFaq";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#08080a] film-grain-bg">
      {/* Subtle monochrome top spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_65%_50%_at_50%_-10%,rgba(255,255,255,0.11),transparent)]"
      />

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#08080a]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/25 bg-white text-xs font-serif font-bold text-black">
              B
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">
              BlackWhite<span className="font-normal text-zinc-400">AIPhoto</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
            <a href="#studio" className="transition hover:text-white">
              Free Studio
            </a>
            <a href="#showcase" className="transition hover:text-white">
              Before &amp; After
            </a>
            <a href="#how-to" className="transition hover:text-white">
              Facebook Guide
            </a>
            <a href="#prompts" className="transition hover:text-white">
              Viral Prompts
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>

          <a
            href="#studio"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Create Now
            <ArrowDownRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="pb-24">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-4xl px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-white" />
            <span>Trending on Facebook &amp; Instagram · Dec 2026</span>
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-white sm:text-6xl">
            Black &amp; White AI Photo Trend
            <span className="block text-zinc-400">Studio &amp; Viral Prompts</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Turn any everyday selfie into a dramatic TIME-magazine monochrome portrait
            with Rembrandt lighting and minimalist name typography—instantly free in
            your browser, or copy our exact face-locking prompts for ChatGPT &amp;
            Gemini.
          </p>
        </section>

        {/* INTERACTIVE STUDIO (CORE PRODUCT ABOVE THE FOLD) */}
        <MonochromeStudio />

        {/* BEFORE & AFTER SHOWCASE */}
        <section
          id="showcase"
          className="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-6"
        >
          <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-zinc-950/70 p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
                Interactive Transformation
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                From Casual Daylight Selfie to Iconic Monochrome Editorial
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                Drag the slider to compare a regular indoor selfie with the viral
                high-contrast studio look. The secret is preserving your authentic
                likeness while crushing background distractions into deep obsidian
                shadow.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Price
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">100% Free</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Watermark
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">None</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Privacy
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">On-Device</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <BeforeAfterSlider />
            </div>
          </div>
        </section>

        {/* SEO / GEO GUIDE, PROMPT LIBRARY & FAQ */}
        <div className="mt-24">
          <TrendGuideAndFaq />
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-black/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-300">BlackWhiteAIPhoto</span>
            <span>·</span>
            <span>Editorial Monochrome Studio &amp; Prompt Builder</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#studio" className="hover:text-zinc-300">
              Studio
            </a>
            <a href="#how-to" className="hover:text-zinc-300">
              Facebook Guide
            </a>
            <a href="#prompts" className="hover:text-zinc-300">
              Prompts
            </a>
            <a href="#faq" className="hover:text-zinc-300">
              FAQ
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
