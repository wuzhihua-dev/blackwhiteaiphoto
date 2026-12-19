import { NextResponse } from "next/server";
import { getAiStyle } from "@/lib/plans";
import {
  getClientIp,
  getWalletId,
  isSameOriginRequest,
  isWalletSecretConfigured,
} from "@/lib/credits";
import {
  atomicRefundCredit,
  atomicReserveCredit,
  isRedisConfigured,
} from "@/lib/redis";

export const maxDuration = 60;

function mapFalAspectRatio(ar: string): string {
  switch (ar) {
    case "1:1":
      return "1:1";
    case "9:16":
      return "9:16";
    case "4:5":
    default:
      return "3:4";
  }
}

function mapOpenAiSize(ar: string): string {
  if (ar === "1:1") return "1024x1024";
  return "1024x1536";
}

function parseDataUrl(dataUrl: string): { mime: string; buffer: Buffer } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mime: match[1],
    buffer: Buffer.from(match[2], "base64"),
  };
}

export async function POST(req: Request) {
  let reservedWalletId: string | null = null;
  let reservedCost = 0;

  try {
    // 1. CSRF / Origin protection
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
    }

    // 2. Fail closed if server-side anti-replay Redis ledger is not connected!
    if (!isRedisConfigured() || !isWalletSecretConfigured()) {
      return NextResponse.json(
        {
          code: "LEDGER_NOT_CONFIGURED",
          error:
            "AI Studio security ledger is finishing setup. Please try again shortly.",
        },
        { status: 503 }
      );
    }

    const falKey = process.env.FAL_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;
    if (!falKey && !openAiKey) {
      return NextResponse.json(
        {
          code: "AI_NOT_CONFIGURED",
          error:
            "Cloud AI GPU provider is not configured yet. Add FAL_KEY in Vercel environment variables.",
        },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const imageDataUrl = typeof body?.image === "string" ? body.image : "";
    const styleId = typeof body?.style === "string" ? body.style : "wet-look";
    const aspectRatio =
      typeof body?.aspectRatio === "string" ? body.aspectRatio : "4:5";
    const customName =
      typeof body?.customName === "string" ? body.customName.slice(0, 30) : "";

    if (!imageDataUrl || !imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a portrait photo first." },
        { status: 400 }
      );
    }

    if (imageDataUrl.length > 8_000_000) {
      return NextResponse.json(
        { error: "Image is too large. Please use a photo under 5 MB." },
        { status: 413 }
      );
    }

    const walletId = await getWalletId();
    const style = getAiStyle(styleId);

    if (!walletId) {
      return NextResponse.json(
        {
          code: "INSUFFICIENT_CREDITS",
          credits: 0,
          required: style.creditsCost,
          error:
            "You need at least 1 AI Studio Credit for cloud Wet-Look relighting.",
        },
        { status: 402 }
      );
    }

    // 3. ATOMIC server-side check & debit BEFORE calling fal.ai:
    //    - Per-IP rate limit (6/min)
    //    - Global daily spend circuit breaker (default 100/day ≈ $4 max/day)
    //    - Atomic wallet credit balance check + DECRBY (zero concurrent race condition!)
    const ip = getClientIp(req);
    const reservation = await atomicReserveCredit({
      walletId,
      ip,
      cost: style.creditsCost,
      maxPerMinutePerIp: 6,
    });

    if (!reservation.ok) {
      if (reservation.reason === "RATE_LIMITED") {
        return NextResponse.json(
          {
            error:
              "You're generating a bit too fast—please wait 30 seconds and try again.",
          },
          { status: 429 }
        );
      }
      if (reservation.reason === "DAILY_CAP_REACHED") {
        return NextResponse.json(
          {
            error:
              "Daily GPU studio capacity reached for today to protect service quality. Your credits are safe—please try again later.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        {
          code: "INSUFFICIENT_CREDITS",
          credits: reservation.credits,
          required: style.creditsCost,
          error:
            "You need at least 1 AI Studio Credit. Grab a one-time credit pack to continue.",
        },
        { status: 402 }
      );
    }

    // Credit is now safely reserved server-side; refund automatically if upstream fails
    reservedWalletId = walletId;
    reservedCost = style.creditsCost;

    const prompt = style.buildPrompt(customName);
    let generatedImageUrl: string | null = null;
    let usedProvider: "fal" | "openai" = "fal";

    if (falKey) {
      usedProvider = "fal";
      const falRes = await fetch("https://fal.run/fal-ai/flux-pro/kontext", {
        method: "POST",
        headers: {
          Authorization: `Key ${falKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          image_url: imageDataUrl,
          aspect_ratio: mapFalAspectRatio(aspectRatio),
          output_format: "png",
          guidance_scale: 3.5,
          safety_tolerance: "2",
        }),
      });

      const falJson = await falRes.json().catch(() => ({}));
      if (!falRes.ok || !falJson?.images?.[0]?.url) {
        const refundedBal = await atomicRefundCredit(walletId, style.creditsCost);
        reservedWalletId = null;
        return NextResponse.json(
          {
            credits: refundedBal,
            error:
              falJson?.detail ||
              falJson?.message ||
              "AI studio rendering failed. Your credit was automatically refunded.",
          },
          { status: 502 }
        );
      }
      generatedImageUrl = falJson.images[0].url;
    } else if (openAiKey) {
      usedProvider = "openai";
      const parsed = parseDataUrl(imageDataUrl);
      if (!parsed) {
        await atomicRefundCredit(walletId, style.creditsCost);
        reservedWalletId = null;
        return NextResponse.json(
          { error: "Invalid image format." },
          { status: 400 }
        );
      }

      const ext = parsed.mime.includes("png") ? "png" : "jpg";
      const formData = new FormData();
      formData.append("model", "gpt-image-1");
      formData.append("prompt", prompt);
      formData.append("size", mapOpenAiSize(aspectRatio));
      formData.append("quality", "high");
      formData.append(
        "image",
        new Blob([new Uint8Array(parsed.buffer)], { type: parsed.mime }),
        `portrait.${ext}`
      );

      const oaiRes = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
        },
        body: formData,
      });

      const oaiJson = await oaiRes.json().catch(() => ({}));
      const b64 = oaiJson?.data?.[0]?.b64_json;
      const url = oaiJson?.data?.[0]?.url;

      if (!oaiRes.ok || (!b64 && !url)) {
        const refundedBal = await atomicRefundCredit(walletId, style.creditsCost);
        reservedWalletId = null;
        return NextResponse.json(
          {
            credits: refundedBal,
            error:
              oaiJson?.error?.message ||
              "AI studio rendering failed. Your credit was automatically refunded.",
          },
          { status: 502 }
        );
      }
      generatedImageUrl = b64 ? `data:image/png;base64,${b64}` : url;
    }

    if (!generatedImageUrl) {
      await atomicRefundCredit(walletId, style.creditsCost);
      reservedWalletId = null;
      return NextResponse.json(
        { error: "No image returned. Your credit was automatically refunded." },
        { status: 502 }
      );
    }

    // Success — keep credit deducted!
    reservedWalletId = null;
    return NextResponse.json({
      ok: true,
      imageUrl: generatedImageUrl,
      provider: usedProvider,
      style: style.id,
      remainingCredits: reservation.remainingCredits,
    });
  } catch {
    if (reservedWalletId && reservedCost > 0) {
      await atomicRefundCredit(reservedWalletId, reservedCost).catch(() => {});
    }
    return NextResponse.json(
      {
        error:
          "Unexpected error while generating AI portrait. Your credit was automatically refunded.",
      },
      { status: 500 }
    );
  }
}
