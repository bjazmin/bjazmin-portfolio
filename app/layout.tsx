import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";

const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-grotesk" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["italic"], weight: ["400"], variable: "--font-newsreader" });

export const metadata: Metadata = {
  title: "Jazmin Buenaventura · Senior Full Stack Engineer, backend-focused",
  description:
    "Backend-focused senior full stack engineer building billing, invoicing and settlement systems for energy markets in Singapore and Australia.",
};

export const viewport: Viewport = { themeColor: "#17121c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${newsreader.variable}`}>
      <body>
        {/* Rough-edge filter used by the rubber stamp and the grease-pencil circles */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
