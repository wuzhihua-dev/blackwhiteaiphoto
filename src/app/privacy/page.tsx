import type { Metadata } from "next";
import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for BlackWhiteAIPhoto.",
};

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@blackwhiteaiphoto.com";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#08080a]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-medium text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-zinc-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-300">
          <section>
            <h2 className="text-base font-semibold text-white">
              1. Free Browser Studio — Local Processing
            </h2>
            <p className="mt-2 text-zinc-400">
              Photos edited in our free Instant B&amp;W Filter run 100% locally inside
              your browser using HTML5 Canvas. Those photos are never uploaded to or
              stored on our servers.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              2. Paid AI Studio — Transient Image Processing
            </h2>
            <p className="mt-2 text-zinc-400">
              When you explicitly trigger a Paid AI Studio generation, your portrait is
              transmitted over encrypted HTTPS to our inference provider (fal.ai or
              OpenAI) solely to generate your requested monochrome image. We do not
              permanently store user selfies or use your photos to train AI models.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              3. Payment &amp; Cookie Data
            </h2>
            <p className="mt-2 text-zinc-400">
              Payment card information is handled directly by our PCI-compliant
              payment processor (Stripe or Creem) and never touches our servers. We
              store a single encrypted, HTTP-only wallet cookie (`bw_studio_wallet`)
              solely to remember your remaining AI Studio Credits.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">4. Contact</h2>
            <p className="mt-2 text-zinc-400">
              For privacy or data inquiries, email{" "}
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
