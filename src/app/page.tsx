import React from "react";
import { Sparkles } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MonochromeStudio from "@/components/MonochromeStudio";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import PricingCards from "@/components/PricingCards";
import TrendGuideAndFaq from "@/components/TrendGuideAndFaq";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#08080a] film-grain-bg">
      {/* Subtle monochrome top spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_65%_50%_at_50%_-10%,rgba(255,255,255,0.11),transparent)]"
      />

      <SiteHeader />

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
            with Rembrandt lighting and minimalist name typography—try our free instant
            darkroom filter, or upgrade to full AI Wet-Look studio relighting.
          </p>
        </section>

        {/* INTERACTIVE STUDIO (FREE FILTER + PAID AI STUDIO + VIRAL PROMPTS) */}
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
                high-contrast studio look. Our AI Studio replaces messy backgrounds with
                pure obsidian black while keeping your authentic likeness 100% intact.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Browser Filter
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">100% Free</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    AI Studio Pack
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">From $4.99</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Watermark
                  </dt>
                  <dd className="mt-1 font-serif text-2xl text-white">Never</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <BeforeAfterSlider />
            </div>
          </div>
        </section>

        {/* PRICING SECTION ON HOMEPAGE */}
        <section
          id="pricing"
          className="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-6"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
              Simple One-Time Pricing · No Subscription
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              AI Studio Credit Packs
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Our browser B&amp;W filter and prompt library are free forever. Grab a
              one-time credit pack when you want true AI Wet-Look raindrops, pure black
              studio backdrop replacement, and 2K editorial relighting.
            </p>
          </div>
          <PricingCards />
        </section>

        {/* SEO / GEO GUIDE, PROMPT LIBRARY & FAQ */}
        <div className="mt-24">
          <TrendGuideAndFaq />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
