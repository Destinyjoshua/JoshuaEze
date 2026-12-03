import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Navbar from "@/components/Navbar";
import { socialImage } from "@/lib/social-image";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Joshua Eze • Business Strategist | @mrjoshuaeze",
    template: "%s | Joshua Eze",
  },
  description:
    "MSc-qualified business strategist helping Africans think bigger about business, money, and building from nothing. Honest. Direct. Practical.",
  metadataBase: new URL("https://www.joshuaeze.com"),
  icons: {
    icon: "/favicon.ico",
  },
  alternates: {
    canonical: "https://www.joshuaeze.com",
  },
  openGraph: {
    title: "Joshua Eze • Business Strategist",
    description:
      "MSc-qualified business strategist helping Africans think bigger about business, money, and building from nothing.",
    url: "https://www.joshuaeze.com",
    siteName: "Joshua Eze",
    locale: "en_GB",
    type: "website",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    site: "@mrjoshuaeze",
    creator: "@mrjoshuaeze",
    images: [socialImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-[#0a0a0a] text-[#e5e5e5] antialiased">
        <Navbar />
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
