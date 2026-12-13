import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile } from "./content";
import { openGraphImage, siteUrl } from "./site";
import "./globals.css";

const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-grotesk" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["italic"], weight: ["400"], variable: "--font-newsreader" });

const description =
  "Backend-focused senior full stack engineer building billing, invoicing and settlement systems for energy markets in Singapore and Australia.";

// Pages inherit this and override only what differs.
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${profile.name} · Senior Full Stack Engineer, backend-focused`,
    template: `%s · ${profile.name}`,
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: profile.name,
    url: "/",
    title: `${profile.name} · Senior Full Stack Engineer`,
    description,
    locale: "en_SG",
    images: [openGraphImage],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#17121c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${newsreader.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {/* Rough-edge filter used by the rubber stamp and the grease-pencil circles */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
          </filter>
        </svg>
        {children}
        {/* Both load a small script from the same origin on Vercel, and do nothing elsewhere */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
