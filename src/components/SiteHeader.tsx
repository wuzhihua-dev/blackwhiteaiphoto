"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, Zap } from "lucide-react";

export default function SiteHeader() {
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const loadCredits = async () => {
      try {
        const res = await fetch("/api/credits", { cache: "no-store" });
        const data = await res.json();
        if (active && typeof data.credits === "number") {
          setCredits(data.credits);
        }
      } catch {
        // ignore
      }
    };

    loadCredits();
    const onCreditEvent = () => loadCredits();
    window.addEventListener("bw-credits-updated", onCreditEvent);
    return () => {
      active = false;
      window.removeEventListener("bw-credits-updated", onCreditEvent);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#08080a]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/25 bg-white text-xs font-serif font-bold text-black">
            B
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            BlackWhite<span className="font-normal text-zinc-400">AIPhoto</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
          <Link href="/#studio" className="transition hover:text-white">
            AI Studio
          </Link>
          <Link href="/#showcase" className="transition hover:text-white">
            Before &amp; After
          </Link>
          <Link href="/#prompts" className="transition hover:text-white">
            Viral Prompts
          </Link>
          <Link href="/pricing" className="transition hover:text-white">
            Pricing
          </Link>
          <Link href="/#faq" className="transition hover:text-white">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-900/90 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/40 hover:text-white"
          >
            <Zap className="h-3.5 w-3.5 text-amber-300" />
            <span>{credits === null ? "Credits" : `${credits} Credits`}</span>
          </Link>

          <Link
            href="/#studio"
            className="hidden items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200 sm:inline-flex"
          >
            Create Now
            <ArrowDownRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
