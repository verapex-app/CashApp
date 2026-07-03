const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd";

let cachedRate: { price: number; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 30_000;

export async function getBtcUsdPrice(): Promise<number> {
  if (cachedRate && Date.now() - cachedRate.fetchedAt < CACHE_TTL_MS) {
    return cachedRate.price;
  }

  const response = await fetch(COINGECKO_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch BTC/USD price from CoinGecko.");
  }

  const data = await response.json();
  const price = data?.bitcoin?.usd;

  if (typeof price !== "number" || !isFinite(price) || price <= 0) {
    throw new Error("Received an invalid BTC/USD price from CoinGecko.");
  }

  cachedRate = { price, fetchedAt: Date.now() };
  return price;
}

export function usdToSats(amountUSD: number, btcUsdPrice: number): number {
  const btcAmount = amountUSD / btcUsdPrice;
  return Math.round(btcAmount * 100_000_000);
}
