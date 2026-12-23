import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Handshake — 30-Second Proof of Agreement for Everyday Deals",
    template: "%s · Handshake",
  },
  description:
    "Put everyday informal deals in writing in thirty seconds. Share via WhatsApp, seal with mutual OTP & voice proof, and track payments with a tamper-evident SHA-256 ledger.",
  keywords: [
    "informal agreement",
    "digital handshake",
    "proof of agreement",
    "Zambia",
    "Africa",
    "WhatsApp contract",
    "loan tracker",
    "deposit agreement",
  ],
  openGraph: {
    title: "Handshake — Put Everyday Deals in Writing in 30 Seconds",
    description:
      "Tamper-evident digital handshakes for friendly loans, artisan deposits, freelance work, and installment sales. Share on WhatsApp and seal with mutual proof.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
