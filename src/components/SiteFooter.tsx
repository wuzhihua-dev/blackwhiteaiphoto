import React from "react";
import Link from "next/link";

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@blackwhiteaiphoto.com";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/70 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 text-xs text-zinc-500 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="font-semibold">BlackWhiteAIPhoto</span>
            <span>·</span>
            <span>Editorial Monochrome Studio &amp; AI Portrait Relighting</span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Support:{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-zinc-400 underline underline-offset-2 hover:text-white"
            >
              {SUPPORT_EMAIL}
            </a>{" "}
            · © {new Date().getFullYear()} BlackWhiteAIPhoto. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/#studio" className="hover:text-zinc-200">
            Studio
          </Link>
          <Link href="/pricing" className="hover:text-zinc-200">
            Pricing
          </Link>
          <Link href="/terms" className="hover:text-zinc-200">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-zinc-200">
            Privacy
          </Link>
          <Link href="/refund" className="hover:text-zinc-200">
            Refund Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
