import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Roboto } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TubeOutlier — YouTube Feed Thumbnail Tester & Outlier Finder",
    template: "%s · TubeOutlier",
  },
  description:
    "Preview YouTube thumbnails in pixel-authentic 390px Mobile, Desktop Grid, and Sidebar feeds. Check title truncation, squint contrast, and spot breakout niche outliers.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "TubeOutlier",
    title: "TubeOutlier — Test YouTube Thumbnails in Real Feeds",
    description:
      "Unpublished thumbnails never leave your device. Benchmark A/B variants against real YouTube feed density and find outlier videos.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TubeOutlier — YouTube Feed Thumbnail Tester & Outlier Finder",
    description:
      "Test thumbnails in real 390px mobile and desktop YouTube feeds before publishing.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${roboto.variable} dark`}
      suppressHydrationWarning
    >
      <body>
        <AppShell>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
