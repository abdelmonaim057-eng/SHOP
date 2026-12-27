import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ND SHOP 22 — The Boutique Edit",
  description:
    "Discover scarves, hijabs, coats and women's clothing selected by ND SHOP 22 in Sidi Bel Abbès, Algeria.",
  applicationName: "ND SHOP 22",
  openGraph: {
    title: "ND SHOP 22 — The Boutique Edit",
    description: "A considered edit for everyday elegance.",
    type: "website",
    locale: "en_DZ",
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f1e9",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
