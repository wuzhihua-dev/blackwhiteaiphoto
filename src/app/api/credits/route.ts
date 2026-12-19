import { NextResponse } from "next/server";
import { getPaymentProviderStatus, readWallet } from "@/lib/credits";

export async function GET() {
  const wallet = await readWallet();
  const status = getPaymentProviderStatus();

  return NextResponse.json({
    credits: wallet.credits,
    paymentsLive: status.paymentsLive,
    aiLive: status.aiLive,
    paymentProvider: status.paymentProvider,
  });
}
