import Link from "next/link";

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: { username?: string; amount?: string };
}) {
  const username = searchParams?.username;
  const amount = searchParams?.amount;

  return (
    <div className="page">
      <div className="card">
        <div className="result-icon">✅</div>
        <h1 className="result-title">Payment received. Thank you!</h1>
        {username && (
          <p className="result-detail">Paid to <strong>{username}</strong></p>
        )}
        {amount && (
          <p className="result-detail">Amount: ${Number(amount).toFixed(2)}</p>
        )}
        {username && (
          <Link className="back-link" href={`/${username}`}>
            ← Back to payment page
          </Link>
        )}
      </div>
    </div>
  );
}
