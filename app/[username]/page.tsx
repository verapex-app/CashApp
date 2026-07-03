import PaymentForm from "@/components/PaymentForm";

export default function UsernamePaymentPage({
  params,
  searchParams,
}: {
  params: { username: string };
  searchParams: { amount?: string };
}) {
  const initialAmount = searchParams?.amount ?? "";

  return (
    <PaymentForm
      username={params.username}
      initialAmount={initialAmount}
    />
  );
}
