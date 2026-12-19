import type { Metadata } from "next";
import React from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "7-day unused credit refund guarantee for BlackWhiteAIPhoto.",
};

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@blackwhiteaiphoto.com";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-[#08080a]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl font-medium text-white">
          Refund Policy
        </h1>
        <p className="mt-2 text-xs text-zinc-500">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-300">
          <section>
            <h2 className="text-base font-semibold text-white">
              7-Day Unused Credit Refund Guarantee
            </h2>
            <p className="mt-2 text-zinc-400">
              Because AI portrait generation incurs immediate cloud GPU costs, credits
              that have already been successfully used to generate images are
              non-refundable. However, if you are unsatisfied or purchased by mistake,
              we offer a full refund on any unused credit pack within 7 days of
              purchase.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              Failed Generation Protection
            </h2>
            <p className="mt-2 text-zinc-400">
              If an AI generation fails due to a technical error or timeout, your
              credit is automatically preserved and not deducted.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-white">
              How to Request a Refund
            </h2>
            <p className="mt-2 text-zinc-400">
              Email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-white underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              with your order receipt or checkout email within 7 days of purchase.
              Approved refunds are issued back to your original payment method within
              3–5 business days.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
