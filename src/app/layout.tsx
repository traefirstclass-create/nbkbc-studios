import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Manrope, Playfair_Display } from "next/font/google";
import { getSettings } from "@/lib/data";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", preload: false });
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: `${s.businessName} — ${s.tagline}`, template: `%s · ${s.businessName}` },
    description: s.heroHeadline,
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} ${manrope.variable} ${playfair.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
