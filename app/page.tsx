export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] bg-white text-[#16181d] rounded-[20px] px-7 py-8 shadow-[0_10px_40px_rgba(16,24,20,0.08)]">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-lightning-orange to-lightning-amber mx-auto mb-4 text-2xl">
          ⚡
        </div>
        <h1 className="text-[22px] font-bold text-center mb-1">
          Lightning Payment Links
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Visit a personal payment link like <strong>/james</strong> to send a
          Bitcoin Lightning payment.
        </p>
      </div>
    </div>
  );
}
