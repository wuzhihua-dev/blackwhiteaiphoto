import { NextResponse } from "next/server";
import { getAiStyle } from "@/lib/plans";
import { readWallet, writeWallet } from "@/lib/credits";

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
  try {
    const body = await req.json().catch(() => ({}));
    const imageDataUrl = typeof body?.image === "string" ? body.image : "";
    const styleId = typeof body?.style === "string" ? body.style : "wet-look";
    const aspectRatio =
      typeof body?.aspectRatio === "string" ? body.aspectRatio : "4:5";
    const customName =
      typeof body?.customName === "string" ? body.customName : "";

    if (!imageDataUrl || !imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a portrait photo first." },
        { status: 400 }
      );
    }

    // Protect function memory against oversized payloads (~8MB base64 cap)
    if (imageDataUrl.length > 10_000_000) {
      return NextResponse.json(
        { error: "Image is too large. Please use a photo under 6 MB." },
        { status: 413 }
      );
    }

    const style = getAiStyle(styleId);
    const wallet = await readWallet();

    // 1. Require sufficient credits before calling paid GPU APIs
    if (wallet.credits < style.creditsCost) {
      return NextResponse.json(
        {
          code: "INSUFFICIENT_CREDITS",
          credits: wallet.credits,
          required: style.creditsCost,
          error:
            "You need at least 1 AI Studio Credit for cloud Wet-Look & Studio Relighting. Top up a one-time credit pack to continue.",
        },
        { status: 402 }
      );
    }

    const prompt = style.buildPrompt(customName);
    const falKey = process.env.FAL_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;

    if (!falKey && !openAiKey) {
      return NextResponse.json(
        {
          code: "AI_NOT_CONFIGURED",
          credits: wallet.credits,
          error:
            "Cloud AI GPU provider is not configured yet. Add FAL_KEY (recommended) or OPENAI_API_KEY in Vercel environment variables.",
        },
        { status: 503 }
      );
    }

    let generatedImageUrl: string | null = null;
    let usedProvider: "fal" | "openai" = "fal";

    // 2A. Primary Provider: fal.ai FLUX Kontext Pro (fast, ~$0.04/img, top face preservation)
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
        return NextResponse.json(
          {
            error:
              falJson?.detail ||
              falJson?.message ||
              "AI studio rendering failed on fal.ai. Your credit was NOT deducted.",
          },
          { status: 502 }
        );
      }

      generatedImageUrl = falJson.images[0].url;
    } else if (openAiKey) {
      // 2B. Secondary Provider: OpenAI gpt-image-1 image editing
      usedProvider = "openai";
      const parsed = parseDataUrl(imageDataUrl);
      if (!parsed) {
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
        return NextResponse.json(
          {
            error:
              oaiJson?.error?.message ||
              "AI studio rendering failed on OpenAI. Your credit was NOT deducted.",
          },
          { status: 502 }
        );
      }

      generatedImageUrl = b64 ? `data:image/png;base64,${b64}` : url;
    }

    if (!generatedImageUrl) {
      return NextResponse.json(
        { error: "No image returned from AI studio. Your credit was NOT deducted." },
        { status: 502 }
      );
    }

    // 3. Deduct credits ONLY after confirmed successful generation
    const remainingCredits = Math.max(0, wallet.credits - style.creditsCost);
    await writeWallet({
      ...wallet,
      credits: remainingCredits,
      updatedAt: Date.now(),
    });

    return NextResponse.json({
      ok: true,
      imageUrl: generatedImageUrl,
      provider: usedProvider,
      style: style.id,
      remainingCredits,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Unexpected error while generating AI portrait. Your credit was NOT deducted.",
      },
      { status: 500 }
    );
  }
}
