import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { CartProvider } from "@/lib/cart-context";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Riya Naturals — Pure Care, Naturally Yours",
    template: "%s | Riya Naturals",
  },
  description:
    "Handmade 100% natural skincare soaps and pure caffeine-free herbal teas crafted with gentle botanicals. Pure Care, Naturally Yours.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Riya Naturals",
    title: "Riya Naturals — Pure Care, Naturally Yours",
    description:
      "Handmade 100% natural skincare soaps and pure herbal teas. Nature's Care for Soft & Glowing Skin.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] text-[#1F241F] antialiased selection:bg-[#2D5A27]/15 selection:text-[#2D5A27]">
        <ToastProvider>
          <CartProvider>{children}</CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
