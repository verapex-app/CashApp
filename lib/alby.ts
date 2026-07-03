import { nwc } from "@getalby/sdk";
const { NWCClient } = nwc;
type NWCClient = InstanceType<typeof NWCClient>;

let cachedClient: NWCClient | null = null;

function getNwcUrl(): string {
  const nwcUrl = process.env.NWC_URL;
  if (!nwcUrl) {
    throw new Error(
      "NWC_URL is not configured. Please add it to Replit Secrets."
    );
  }
  return nwcUrl;
}

function getClient(): NWCClient {
  if (cachedClient) {
    return cachedClient;
  }
  const nostrWalletConnectUrl = getNwcUrl();
  cachedClient = new NWCClient({ nostrWalletConnectUrl });
  return cachedClient;
}

export interface CreateInvoiceParams {
  amountSats: number;
  description: string;
  expirySeconds?: number;
}

export interface CreateInvoiceResult {
  invoice: string;
  paymentHash: string;
}

export async function createInvoice(
  params: CreateInvoiceParams
): Promise<CreateInvoiceResult> {
  const client = getClient();

  const transaction = await client.makeInvoice({
    amount: params.amountSats * 1000,
    description: params.description,
    expiry: params.expirySeconds ?? 600,
  });

  return {
    invoice: transaction.invoice,
    paymentHash: transaction.payment_hash,
  };
}

export type InvoiceStatus = "pending" | "paid" | "failed" | "expired";

export async function lookupInvoiceStatus(
  paymentHash: string,
  invoice: string
): Promise<InvoiceStatus> {
  const client = getClient();

  try {
    const transaction = await client.lookupInvoice({
      payment_hash: paymentHash,
      invoice,
    });

    if (transaction.state === "settled") {
      return "paid";
    }

    if (transaction.state === "failed") {
      return "failed";
    }

    if (transaction.expires_at && transaction.expires_at * 1000 < Date.now()) {
      return "expired";
    }

    return "pending";
  } catch (error) {
    console.error("Error looking up invoice:", error);
    throw new Error("Failed to check invoice status with wallet service.");
  }
}
