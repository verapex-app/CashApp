import Link from "next/link";

export default function PaymentFailedPage({
  searchParams,
}: {
  searchParams: { username?: string; amount?: string };
}) {
  const username = searchParams?.username;
  const amount = searchParams?.amount;

  const retryHref = username
    ? `/${username}${amount ? `?amount=${encodeURIComponent(amount)}` : ""}`
    : "/";

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] bg-white text-[#16181d] rounded-[20px] px-7 py-8 shadow-[0_10px_40px_rgba(16,24,20,0.08)]">
        <div className="text-5xl text-center mb-3">⚠️</div>
        <h1 className="text-xl font-bold text-center mb-2">
          Payment failed or expired. Please try again.
        </h1>
        {username && (
          <p className="text-sm text-gray-500 text-center mb-1">
            Recipient: <strong>{username}</strong>
          </p>
        )}
        {amount && (
          <p className="text-sm text-gray-500 text-center mb-1">
            Amount: ${Number(amount).toFixed(2)}
          </p>
        )}
        <Link
          className="block w-full text-center mt-5 py-3.5 rounded-xl bg-[#16181d] text-white font-bold no-underline hover:bg-[#2b2f38]"
          href={retryHref}
        >
          Try again
        </Link>
      </div>
    </div>
  );
}
