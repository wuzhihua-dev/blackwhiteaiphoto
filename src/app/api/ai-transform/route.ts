import { NextResponse } from "next/server";

/**
 * Pre-wired API endpoint for future paid AI Studio Relighting (e.g. fal.ai FLUX / OpenAI GPT Image).
 * Out of the box (without FAL_KEY or OPENAI_API_KEY), it runs at $0 cost and informs the UI
 * to collect early-access leads or guide users to the free prompt builder.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const hasFal = Boolean(process.env.FAL_KEY);
    const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);

    if (!hasFal && !hasOpenAi) {
      return NextResponse.json(
        {
          mode: "mvp_waitlist",
          ready: false,
          requestedStyle: body?.style ?? "wet-dramatic",
          message:
            "Cloud AI Deep Relight is currently in early access. Join the waitlist below for 5 free credits—or use our free Instant Studio & Viral Prompt Builder right now!",
        },
        { status: 200 }
      );
    }

    // Future paid AI image-to-image call goes here once FAL_KEY / OPENAI_API_KEY is added
    return NextResponse.json({
      mode: "live_api",
      ready: true,
      message: "API key detected. Ready to connect your preferred image-to-image endpoint.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
