import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mzansi Admin",
  description: "Mzansi Greetings Admin Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
