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
    <div className="page">
      <div className="card">
        <div className="result-icon">⚠️</div>
        <h1 className="result-title">
          Payment failed or expired. Please try again.
        </h1>
        {username && (
          <p className="result-detail">Recipient: <strong>{username}</strong></p>
        )}
        {amount && (
          <p className="result-detail">Amount: ${Number(amount).toFixed(2)}</p>
        )}
        <Link className="retry-btn" href={retryHref}>
          Try again
        </Link>
      </div>
    </div>
  );
}
