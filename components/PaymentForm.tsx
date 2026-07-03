"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { Shield, Lock, LoaderCircle, CircleDollarSign } from "lucide-react";
import cashAppLogo from "@/app/assets/cashapplogo.png";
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
    <div className="min-h-screen flex items-start justify-center px-5 py-10">
      <div className="w-full max-w-[420px] bg-white rounded-[24px] shadow-[0_10px_40px_rgba(16,24,20,0.08)] px-5 py-6">
        <div className="text-center mb-4">
          <h1 className="text-[26px] font-extrabold text-[#16181d] flex items-center justify-center gap-1.5 mb-3">
            Pay <span className="text-[#22c55e]">{username}</span>
            <Image
              src={verifiedBadge}
              alt="Verified"
              width={20}
              height={20}
              className="flex-shrink-0 w-5 h-5 object-contain"
            />
          </h1>
          <span className="inline-flex items-center gap-1.5 px-4 py-[7px] rounded-full bg-[#e8f8ee] text-[#16a34a] text-[13px] font-semibold">
            <Shield size={14} /> Secure Payment
          </span>
        </div>

        <div className="border border-[#e9ebe9] rounded-[18px] px-5 py-[22px] mt-[18px] text-center">
          <div className="relative w-[84px] h-[84px] mx-auto mb-3">
            <div
              className="w-[84px] h-[84px] rounded-full flex items-center justify-center text-[32px] font-bold text-white"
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
              className="absolute bottom-0.5 right-0.5 w-[22px] h-[22px] rounded-full bg-white border-2 border-white object-contain"
            />
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[19px] font-bold text-[#16181d] mb-1">
            {username}
          </div>
          <div className="text-[13px] text-[#8a9089] mb-4">
            ${username} • CashApp
          </div>

          <div className="h-px bg-[#edefec] mb-4" />

          <div className="flex items-center gap-3 text-left">
            <div className="w-[42px] h-[42px] flex items-center justify-center text-xl flex-shrink-0">
              <Image
                src={cashAppLogo}
                alt="CashApp"
                width={32}
                height={32}
                className="w-8 h-8 object-contain rounded-lg"
              />
            </div>
            <div className="flex-1">
              <div className="text-[15px] font-bold text-[#16181d]">
                CashApp
              </div>
              <div className="text-[12.5px] text-[#8a9089]">Instant</div>
            </div>
            <span className="text-xs font-bold text-[#16a34a] bg-[#e8f8ee] px-3 py-[5px] rounded-full">
              Instant
            </span>
          </div>
        </div>

        {!invoiceData && (
          <>
            <div className="bg-[#e8f8ee] rounded-[18px] px-4 py-[18px] mt-[18px]">
              <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-wide text-[#16a34a] uppercase mb-3.5">
                <CircleDollarSign size={14} /> Select amount
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-3">
                {PRIMARY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`py-3.5 rounded-full border-none text-base font-bold cursor-pointer transition-colors ${
                      isPresetActive(preset)
                        ? "bg-[#22c55e] text-white"
                        : "bg-white text-[#16181d] hover:bg-[#dff5e6]"
                    }`}
                    onClick={() => setAmount(preset.toString())}
                  >
                    ${preset % 1 === 0 ? preset : preset.toFixed(2)}
                  </button>
                ))}
              </div>

              {showMore && (
                <div className="grid grid-cols-3 gap-2.5 mb-3">
                  {MORE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`py-3.5 rounded-full border-none text-base font-bold cursor-pointer transition-colors ${
                        isPresetActive(preset)
                          ? "bg-[#22c55e] text-white"
                          : "bg-white text-[#16181d] hover:bg-[#dff5e6]"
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
                className="w-full py-[13px] rounded-full border-none bg-[#dcf3e3] text-[#16a34a] text-sm font-bold cursor-pointer mb-3 hover:bg-[#cfeed9]"
                onClick={() => setShowMore((prev) => !prev)}
              >
                {showMore ? "Show fewer amounts ▴" : "Show more amounts ▾"}
              </button>

              <div className="relative">
                <span className="absolute left-[18px] top-1/2 -translate-y-1/2 text-[15px] font-semibold text-[#8a9089]">
                  $
                </span>
                <input
                  className="w-full py-[15px] pr-[18px] pl-8 rounded-full border-none bg-white text-[15px] font-semibold text-[#16181d] outline-none placeholder:text-[#8a9089] placeholder:font-medium"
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

            <div className="mt-4">
              <input
                className="w-full py-[13px] px-[18px] rounded-full border-[1.5px] border-[#e9ebe9] bg-white text-sm text-[#16181d] outline-none focus:border-[#22c55e]"
                type="text"
                placeholder="Add a note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
              />
            </div>

            {error && (
              <p className="text-[#dc2626] text-[13px] mt-2.5 text-center">
                {error}
              </p>
            )}

            <button
              className="w-full mt-[18px] py-[17px] border-none rounded-full bg-gradient-to-br from-[#22c55e] to-[#16a34a] text-white text-base font-bold cursor-pointer flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
              onClick={handlePay}
              disabled={loading}
            >
              {loading ? (
                "Creating invoice..."
              ) : (
                <>
                  <Lock size={14} /> Pay Now →
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 mt-5 text-[12.5px] text-[#9aa19a]">
              <LoaderCircle size={14} /> Powered by{" "}
              <strong className="text-[#16181d]">CashApp</strong>
            </div>
          </>
        )}

        {invoiceData && (
          <div className="border border-[#e9ebe9] rounded-[18px] px-5 py-6 mt-[18px] text-center">
            <div className="mb-4">
              <div className="text-[28px] font-bold mb-0.5">
                ${invoiceData.amountUSD.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">
                {invoiceData.amountSats.toLocaleString()} sats
              </div>
            </div>

            <div className="flex justify-center p-4 bg-white border-[1.5px] border-gray-200 rounded-2xl mb-4">
              <QRCodeSVG
                value={invoiceData.invoice.toUpperCase()}
                size={220}
                includeMargin={false}
              />
            </div>

            <div className="flex items-center gap-2 bg-gray-50 border-[1.5px] border-gray-200 rounded-xl px-3 py-2.5 mb-4">
              <span className="flex-1 font-mono text-[11px] text-gray-700 overflow-hidden text-ellipsis whitespace-nowrap text-left">
                {invoiceData.invoice}
              </span>
              <button
                className="flex-shrink-0 px-3.5 py-2 rounded-lg border-none bg-[#16181d] text-white text-[13px] font-semibold cursor-pointer hover:bg-[#2b2f38]"
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="text-sm font-semibold text-gray-500 flex items-center justify-center gap-2">
              {status === "pending" && (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-gray-200 border-t-[#f7931a] rounded-full animate-spin" />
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
