import { NextResponse } from "next/server";
import { getCurrentCredits, getSystemSecurityStatus } from "@/lib/credits";

export async function GET() {
  try {
    const credits = await getCurrentCredits();
    const status = getSystemSecurityStatus();

    return NextResponse.json({
      credits,
      ...status,
    });
  } catch {
    return NextResponse.json({
      credits: 0,
      paymentsLive: false,
      aiLive: false,
      ledgerReady: false,
    });
  }
}
