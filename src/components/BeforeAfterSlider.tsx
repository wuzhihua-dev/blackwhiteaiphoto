"use client";

import React, { useState } from "react";
import { MoveHorizontal } from "lucide-react";

export default function BeforeAfterSlider() {
  const [position, setPosition] = useState<number>(54);

  return (
    <div className="relative mx-auto w-full max-w-md select-none overflow-hidden rounded-3xl border border-white/15 bg-zinc-950 shadow-2xl shadow-black/80">
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {/* AFTER (Full B&W Dramatic Studio Portrait) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/samples/hero-editorial.jpg"
          alt="Black and White AI Editorial Portrait Result"
          className="h-full w-full object-cover"
          draggable={false}
        />

        {/* BEFORE (Original Color Portrait Clipped) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/samples/sample-portrait.jpg"
            alt="Original Everyday Selfie Before B&W Transformation"
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* Vertical Divider Line & Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-white/90 shadow-[0_0_16px_rgba(0,0,0,0.9)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/85 text-white shadow-xl backdrop-blur">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-zinc-200 backdrop-blur">
          Original Selfie
        </span>
        <span className="pointer-events-none absolute top-3.5 right-3.5 rounded-full border border-white/25 bg-white/90 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-950">
          B&amp;W Editorial
        </span>

        {/* Invisible Range Input for Smooth Mouse + Touch Dragging */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Compare before and after portrait"
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
