"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

function SuccessVerifier() {
  const params = useSearchParams();
  const provider = params.get("provider") || "stripe";
  const packId = params.get("pack") || "creator";
  const sessionId =
    params.get("session_id") ||
    params.get("checkout_id") ||
    params.get("order_id") ||
    "";

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    "verifying"
  );
  const [message, setMessage] = useState<string>(
    "Confirming your payment and issuing AI Studio Credits..."
  );
  const [totalCredits, setTotalCredits] = useState<number>(0);
  const [addedCredits, setAddedCredits] = useState<number>(0);

  const verifyOrder = async () => {
    if (!sessionId) {
      setStatus("error");
      setMessage(
        "Missing order reference in URL. If you completed payment, please check your receipt email or contact support."
      );
      return;
    }

    setStatus("verifying");
    try {
      const res = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, sessionId, packId }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.ok && (json.verified || json.alreadyRedeemed)) {
        setStatus("success");
        setTotalCredits(json.credits ?? 0);
        setAddedCredits(json.addedCredits ?? 0);
        setMessage(
          json.alreadyRedeemed
            ? "Your credits for this order are already active in your wallet."
            : `Added ${json.addedCredits} AI Studio Credits to your wallet!`
        );
        window.dispatchEvent(new Event("bw-credits-updated"));
      } else {
        setStatus("error");
        setMessage(
          json.error ||
            "Could not confirm payment yet. Please click Retry in a few seconds."
        );
      }
    } catch {
      setStatus("error");
      setMessage("Network error verifying your payment. Please click Retry.");
    }
  };

  useEffect(() => {
    verifyOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-white/15 bg-zinc-950/90 p-8 text-center shadow-2xl">
      {status === "verifying" && (
        <>
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-white" />
          <h1 className="mt-5 font-serif text-3xl text-white">
            Verifying Your Order...
          </h1>
          <p className="mt-3 text-sm text-zinc-400">{message}</p>
        </>
      )}

      {status === "success" && (
        <>
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h1 className="mt-5 font-serif text-3xl text-white">
            Payment Confirmed!
          </h1>
          <p className="mt-3 text-sm text-zinc-300">{message}</p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-black/70 p-4">
            <div className="text-xs uppercase tracking-widest text-zinc-500">
              Current Balance
            </div>
            <div className="mt-1 font-serif text-4xl font-semibold text-white">
              {totalCredits} Credits
            </div>
            {addedCredits > 0 && (
              <div className="mt-1 text-xs text-emerald-400">
                +{addedCredits} credits added just now
              </div>
            )}
          </div>

          <Link
            href="/#studio"
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Start Creating AI Wet-Look Portraits
            <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <AlertCircle className="mx-auto h-12 w-12 text-amber-400" />
          <h1 className="mt-5 font-serif text-3xl text-white">
            Waiting for Confirmation
          </h1>
          <p className="mt-3 text-sm text-zinc-400">{message}</p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={verifyOrder}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Verification
            </button>
            <Link
              href="/pricing"
              className="text-xs text-zinc-400 underline hover:text-white"
            >
              Back to Pricing
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#08080a] film-grain-bg">
      <SiteHeader />
      <main className="px-4 py-20 sm:px-6">
        <Suspense
          fallback={
            <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center text-sm text-zinc-400">
              Loading order confirmation...
            </div>
          }
        >
          <SuccessVerifier />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
