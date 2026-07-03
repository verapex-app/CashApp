import { NextRequest, NextResponse } from "next/server";
import { createInvoice } from "@/lib/alby";
import { getBtcUsdPrice, usdToSats } from "@/lib/rates";
import {
  buildInvoiceDescription,
  sanitizeNote,
  validateAmountUSD,
  validateUsername,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const username = validateUsername(body?.username);
    const amountUSD = validateAmountUSD(body?.amountUSD);
    const note = sanitizeNote(body?.note);

    const btcUsdPrice = await getBtcUsdPrice();
    const amountSats = usdToSats(amountUSD, btcUsdPrice);

    if (!Number.isFinite(amountSats) || amountSats < 1) {
      return NextResponse.json(
        { error: "Calculated sats amount is too small. Please increase the amount." },
        { status: 400 }
      );
    }

    const description = buildInvoiceDescription(username, note);

    const { invoice, paymentHash } = await createInvoice({
      amountSats,
      description,
    });

    return NextResponse.json({
      invoice,
      paymentHash,
      amountUSD,
      amountSats,
      btcUsdPrice,
    });
  } catch (error) {
    console.error("Error creating invoice:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create invoice.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
