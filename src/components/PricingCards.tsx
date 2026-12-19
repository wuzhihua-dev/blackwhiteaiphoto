"use client";

import React, { useState } from "react";
import { Check, Loader2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CREDIT_PACKS, type CreditPackId } from "@/lib/plans";

interface PricingCardsProps {
  compact?: boolean;
}

export default function PricingCards({ compact = false }: PricingCardsProps) {
  const [loadingPack, setLoadingPack] = useState<CreditPackId | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCheckout = async (packId: CreditPackId) => {
    setLoadingPack(packId);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.ok && json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
        return;
      }

      setErrorMsg(
        json.error ||
          "Checkout is temporarily unavailable. Please try again in a moment."
      );
    } catch {
      setErrorMsg("Network error starting checkout. Please try again.");
    } finally {
      setLoadingPack(null);
    }
  };

  return (
    <div>
      {errorMsg && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-center text-xs leading-relaxed text-amber-200">
          {errorMsg}
        </div>
      )}

      <div
        className={`grid gap-5 ${
          compact ? "md:grid-cols-3" : "lg:grid-cols-3"
        }`}
      >
        {CREDIT_PACKS.map((pack) => {
          const isPopular = Boolean(pack.badge);
          const isLoading = loadingPack === pack.id;

          return (
            <div
              key={pack.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 transition ${
                isPopular
                  ? "border-white/40 bg-gradient-to-b from-zinc-900 to-zinc-950 shadow-2xl shadow-white/[0.04]"
                  : "border-white/10 bg-zinc-950/85 hover:border-white/25"
              }`}
            >
              {pack.badge && (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-950">
                  <Sparkles className="h-3 w-3" />
                  {pack.badge}
                </span>
              )}

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-2xl font-medium text-white">
                    {pack.name}
                  </h3>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-zinc-300">
                    {pack.credits} Credits
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-zinc-400">{pack.tagline}</p>

                <div className="mt-5 flex items-baseline gap-2 border-b border-white/10 pb-5">
                  <span className="font-serif text-4xl font-semibold text-white">
                    ${pack.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-xs text-zinc-400">
                    USD · one-time ({pack.pricePerPortrait})
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                  {pack.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={Boolean(loadingPack)}
                onClick={() => handleCheckout(pack.id)}
                className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${
                  isPopular
                    ? "bg-white text-zinc-950 hover:bg-zinc-200"
                    : "border border-white/20 bg-zinc-900 text-white hover:bg-white hover:text-zinc-950"
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to Checkout...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" />
                    Buy {pack.credits} Credits — ${pack.priceUsd.toFixed(2)}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
          Encrypted checkout · No recurring subscription
        </span>
        <span>7-day unused credit refund guarantee</span>
        <span>Instant credit delivery after payment</span>
      </div>
    </div>
  );
}
