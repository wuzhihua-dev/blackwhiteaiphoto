import type { Metadata } from "next";
import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for BlackWhiteAIPhoto.",
};

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@blackwhiteaiphoto.com";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#08080a]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-medium text-white">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-zinc-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-300">
          <section>
            <h2 className="text-base font-semibold text-white">
              1. Service Overview
            </h2>
            <p className="mt-2 text-zinc-400">
              BlackWhiteAIPhoto provides a free browser-based monochrome photo editor,
              viral AI prompt builder, and optional paid cloud AI portrait relighting
              powered by one-time credit packs.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              2. Acceptable Use &amp; Image Rights
            </h2>
            <p className="mt-2 text-zinc-400">
              You confirm that you own or have permission to upload and edit any
              photograph submitted to BlackWhiteAIPhoto. You may not upload unlawful,
              non-consensual, abusive, or explicit content. You retain full ownership
              and commercial usage rights to portraits you generate using our tools.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              3. AI Credits &amp; Payments
            </h2>
            <p className="mt-2 text-zinc-400">
              Paid AI Studio Credits are sold as one-time packs with no automatic
              renewal or recurring subscription. Credits never expire and are deducted
              only when an AI image generation succeeds. Payments are securely
              processed by our third-party payment provider (Stripe or Creem).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">4. Contact</h2>
            <p className="mt-2 text-zinc-400">
              Questions regarding these terms may be directed to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-white underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
