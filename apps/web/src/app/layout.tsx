import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "ArcGate — The gateway for the agent economy",
  description: "Connect agents to protected APIs with bounded USDC spending and pay-per-call settlement on Arc Testnet.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className="bg-background"><body className={`${geist.variable} ${geistMono.variable} bg-background text-foreground font-sans antialiased`}>{children}</body></html>;
}
