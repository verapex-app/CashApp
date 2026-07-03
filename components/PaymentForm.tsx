"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { Shield } from "lucide-react";
import lightningLogo from "@/app/assets/cashapplogo.png";
import verifiedBadge from "@/app/assets/verifiedbadge.png";

const PRIMARY_PRESETS = [10, 25, 49.99];
const MORE_PRESETS = [5, 50, 100];
const POLL_INTERVAL_MS = 5000;

const AVATAR_COLORS = [
  ["#22c55e", "#16a34a"],
  ["#0ea5e9", "#0369a1"],
  ["#a855f7", "#7e22ce"],
  ["#f97316", "#c2410c"],
  ["#ef4444", "#b91c1c"],
];

function getAvatarGradient(username: string) {
  const index =
    username
      .split("")
      .reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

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
  const [showMore, setShowMore] = useState(false);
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

  const isPresetActive = (preset: number) =>
    Number(amount || 0).toFixed(2) === preset.toFixed(2);

  const [gradientFrom, gradientTo] = getAvatarGradient(username);
  const initial = username.charAt(0).toUpperCase();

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
    <div className="pp-page">
      <div className="pp-shell">
        <div className="pp-header">
          <h1 className="pp-header-title">
            Pay <span className="pp-username">{username}</span>
            <Image
              src={verifiedBadge}
              alt="Verified"
              width={20}
              height={20}
              className="pp-check-badge-img"
            />
          </h1>
          <span className="pp-secure-pill">
            <Shield size={14} /> Secure Payment
          </span>
        </div>

        <div className="pp-profile-card">
          <div className="pp-avatar-wrap">
            <div
              className="pp-avatar"
              style={{
                background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
              }}
            >
              {initial}
            </div>
            <Image
              src={verifiedBadge}
              alt="Verified"
              width={22}
              height={22}
              className="pp-avatar-badge-img"
            />
          </div>
          <div className="pp-profile-name">
            {username}
            <Image
              src={verifiedBadge}
              alt="Verified"
              width={18}
              height={18}
              className="pp-check-badge-img"
            />
          </div>
          <div className="pp-profile-sub">${username} • Bitcoin Lightning</div>

          <div className="pp-divider" />

          <div className="pp-method-row">
            <div className="pp-method-icon">
              <Image
                src={lightningLogo}
                alt="Lightning Network"
                width={32}
                height={32}
                className="pp-method-logo"
              />
            </div>
            <div className="pp-method-info">
              <div className="pp-method-title">Lightning Network</div>
              <div className="pp-method-sub">Instant</div>
            </div>
            <span className="pp-method-tag">Instant</span>
          </div>
        </div>

        {!invoiceData && (
          <>
            <div className="pp-amount-box">
              <div className="pp-amount-label">💲 Select amount</div>

              <div className="pp-amount-grid">
                {PRIMARY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`pp-amount-pill${
                      isPresetActive(preset) ? " active" : ""
                    }`}
                    onClick={() => setAmount(preset.toString())}
                  >
                    ${preset % 1 === 0 ? preset : preset.toFixed(2)}
                  </button>
                ))}
              </div>

              {showMore && (
                <div className="pp-amount-grid">
                  {MORE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`pp-amount-pill${
                        isPresetActive(preset) ? " active" : ""
                      }`}
                      onClick={() => setAmount(preset.toString())}
                    >
                      ${preset % 1 === 0 ? preset : preset.toFixed(2)}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="pp-more-btn"
                onClick={() => setShowMore((prev) => !prev)}
              >
                {showMore ? "Show fewer amounts ▴" : "Show more amounts ▾"}
              </button>

              <div className="pp-custom-input-wrap">
                <span className="pp-dollar">$</span>
                <input
                  className="pp-custom-input"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="Custom amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="pp-note-field">
              <input
                className="pp-note-input"
                type="text"
                placeholder="Add a note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
              />
            </div>

            {error && <p className="pp-error">{error}</p>}

            <button className="pp-pay-btn" onClick={handlePay} disabled={loading}>
              {loading ? (
                "Creating invoice..."
              ) : (
                <>🔒 Pay Now →</>
              )}
            </button>

            <div className="pp-footer">
              ⚡ Powered by <strong>Lightning</strong>
            </div>
          </>
        )}

        {invoiceData && (
          <div className="pp-invoice-card">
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
              />
            </div>

            <div className="invoice-box">
              <span className="invoice-text">{invoiceData.invoice}</span>
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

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
