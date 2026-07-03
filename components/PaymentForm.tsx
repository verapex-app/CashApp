"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";

const PRESET_AMOUNTS = [10, 25, 49.99];
const POLL_INTERVAL_MS = 5000;

interface InvoiceData {
  invoice: string;
  paymentHash: string;
  amountUSD: number;
  amountSats: number;
  btcUsdPrice: number;
}

export default function PaymentForm({
  username,
  initialAmount,
}: {
  username: string;
  initialAmount: string;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState(initialAmount);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [status, setStatus] = useState<
    "pending" | "paid" | "failed" | "expired" | null
  >(null);
  const [copied, setCopied] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }
    };
  }, []);

  const activePreset = PRESET_AMOUNTS.find(
    (preset) => preset.toFixed(2) === Number(amount || 0).toFixed(2)
  );

  async function handlePay() {
    setError(null);
    const amountNumber = Number(amount);

    if (!amount || Number.isNaN(amountNumber) || amountNumber <= 0) {
      setError("Please enter an amount greater than 0.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/invoice/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          amountUSD: amountNumber,
          note,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to create invoice.");
      }

      setInvoiceData(data);
      setStatus("pending");
      startPolling(data.invoice, data.paymentHash, amountNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function startPolling(
    invoice: string,
    paymentHash: string,
    amountUSD: number
  ) {
    if (pollRef.current) {
      clearInterval(pollRef.current);
    }

    pollRef.current = setInterval(async () => {
      try {
        const response = await fetch("/api/invoice/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ invoice, paymentHash }),
        });
        const data = await response.json();

        if (!response.ok) {
          return;
        }

        if (data.status === "paid") {
          if (pollRef.current) clearInterval(pollRef.current);
          setStatus("paid");
          router.push(
            `/payment/success?username=${encodeURIComponent(
              username
            )}&amount=${encodeURIComponent(amountUSD)}`
          );
        } else if (data.status === "failed" || data.status === "expired") {
          if (pollRef.current) clearInterval(pollRef.current);
          setStatus(data.status);
          router.push(
            `/payment/failed?username=${encodeURIComponent(
              username
            )}&amount=${encodeURIComponent(amountUSD)}`
          );
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, POLL_INTERVAL_MS);
  }

  async function handleCopy() {
    if (!invoiceData) return;
    try {
      await navigator.clipboard.writeText(invoiceData.invoice);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <div className="bolt">⚡</div>
        <h1 className="title">Pay {username}</h1>
        <p className="subtitle">Send a Bitcoin Lightning payment</p>

        {!invoiceData && (
          <>
            <div className="field">
              <label className="label" htmlFor="amount">
                Amount in USD
              </label>
              <div className="amount-input-wrap">
                <span className="amount-prefix">$</span>
                <input
                  id="amount"
                  className="amount-input"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="10.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="preset-row">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-btn${
                    activePreset === preset ? " active" : ""
                  }`}
                  onClick={() => setAmount(preset.toString())}
                >
                  ${preset % 1 === 0 ? preset : preset.toFixed(2)}
                </button>
              ))}
            </div>

            <div className="field">
              <label className="label" htmlFor="note">
                Optional note
              </label>
              <input
                id="note"
                className="text-input"
                type="text"
                placeholder="Thanks"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <button
              className="pay-btn"
              onClick={handlePay}
              disabled={loading}
            >
              {loading ? "Creating invoice..." : "⚡ Pay with Lightning"}
            </button>
          </>
        )}

        {invoiceData && (
          <div className="invoice-section">
            <div className="amount-summary">
              <div className="usd">${invoiceData.amountUSD.toFixed(2)}</div>
              <div className="sats">
                {invoiceData.amountSats.toLocaleString()} sats
              </div>
            </div>

            <div className="qr-wrap">
              <QRCodeSVG
                value={invoiceData.invoice.toUpperCase()}
                size={220}
                includeMargin={false}
                level="M"
                imageSettings={{
                  src: "/lightning-mark.svg",
                  height: 44,
                  width: 44,
                  excavate: true,
                }}
              />
            </div>

            <div className="invoice-box">
              <span className="invoice-text">{invoiceData.invoice}</span>
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <a
              className="cashapp-btn"
              href={`https://cash.app/launch/lightning/${invoiceData.invoice}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Cash App
            </a>

            <div className="status-text">
              {status === "pending" && (
                <>
                  <span className="spinner" />
                  Waiting for payment...
                </>
              )}
              {status === "paid" && "Payment received!"}
              {(status === "failed" || status === "expired") &&
                "Payment failed or expired."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
