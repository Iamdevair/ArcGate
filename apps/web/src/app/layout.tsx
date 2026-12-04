import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArcGate — Programmable USDC Mandates & MCP Gateway on Arc",
  description:
    "Pay-per-call USDC monetization, bounded agent spending mandates, zero-hop verification, and instant MCP tool billing on Circle's Arc blockchain.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#05070C] font-sans text-[#E8EEF8] antialiased selection:bg-sky-400/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
