import { NextRequest, NextResponse } from "next/server";
import { lookupInvoiceStatus } from "@/lib/alby";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invoice, paymentHash } = body ?? {};

    if (typeof invoice !== "string" || typeof paymentHash !== "string") {
      return NextResponse.json(
        { error: "invoice and paymentHash are required." },
        { status: 400 }
      );
    }

    const status = await lookupInvoiceStatus(paymentHash, invoice);

    return NextResponse.json({ status });
  } catch (error) {
    console.error("Error checking invoice status:", error);
    return NextResponse.json(
      { error: "Failed to check invoice status." },
      { status: 500 }
    );
  }
}
