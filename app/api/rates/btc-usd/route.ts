import { NextResponse } from "next/server";
import { getBtcUsdPrice } from "@/lib/rates";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const btcUsdPrice = await getBtcUsdPrice();
    return NextResponse.json({ btcUsdPrice });
  } catch (error) {
    console.error("Error fetching BTC/USD rate:", error);
    return NextResponse.json(
      { error: "Unable to fetch BTC/USD price right now. Please try again." },
      { status: 502 }
    );
  }
}
