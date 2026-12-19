import type { Metadata } from "next";
import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PricingCards from "@/components/PricingCards";

export const metadata: Metadata = {
  title: "Pricing — AI Studio Credit Packs",
  description:
    "Simple one-time credit packs for AI Wet-Look & TIME-style monochrome studio portrait relighting. No recurring subscriptions.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#08080a] film-grain-bg">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
            Transparent One-Time Pricing
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-white sm:text-5xl">
            Pay Only for the AI Portraits You Create
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            No monthly traps. Buy a one-time pack of AI Studio Credits for true Wet-Look
            raindrops, pure black studio backdrop replacement, and sculpted Rembrandt
            lighting. Credits never expire.
          </p>
        </div>

        <PricingCards />

        {/* Free vs Pro Comparison Table */}
        <section className="mx-auto mt-20 max-w-3xl rounded-3xl border border-white/10 bg-zinc-950/75 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-medium text-white">
            Free Browser Filter vs. Paid AI Studio Redraw
          </h2>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-zinc-400">
                  <th className="py-3 pr-4 font-medium">Feature</th>
                  <th className="px-4 py-3 font-medium">Free Studio ($0)</th>
                  <th className="py-3 pl-4 font-medium text-white">
                    AI Studio Credits (From $4.99)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-zinc-300">
                <tr>
                  <td className="py-3 pr-4 text-zinc-400">B&amp;W Contrast, Film Grain &amp; Name Overlay</td>
                  <td className="px-4 py-3">Unlimited Free</td>
                  <td className="py-3 pl-4 text-white">Included</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-zinc-400">Background Replaced with Pure Studio Black</td>
                  <td className="px-4 py-3 text-zinc-500">Vignette only</td>
                  <td className="py-3 pl-4 text-white">Full AI Backdrop Removal</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-zinc-400">Wet-Look Raindrops &amp; Damp Hair Texture</td>
                  <td className="px-4 py-3 text-zinc-500">—</td>
                  <td className="py-3 pl-4 text-white">Photorealistic AI Relight</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-zinc-400">Export Resolution &amp; Watermark</td>
                  <td className="px-4 py-3">HD · No watermark</td>
                  <td className="py-3 pl-4 text-white">2K Studio PNG · No watermark</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-zinc-400">Failed Generation Protection</td>
                  <td className="px-4 py-3">Instant local</td>
                  <td className="py-3 pl-4 text-white">Credits only deducted on success</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
