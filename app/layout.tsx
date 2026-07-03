import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CashApp Payment",
  description: "Send a CashApp payment.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
