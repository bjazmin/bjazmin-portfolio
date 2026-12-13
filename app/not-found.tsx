import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "./components/SiteHeader";

// Static export writes this to out/404.html, which Vercel serves for any unknown address.
export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader page="other" />
      <main id="main" className="pt-16">
        <section className="mx-auto max-w-[1320px] px-5 md:px-10 pt-24 md:pt-36 pb-28">
          <p className="note text-[24px] text-lilac mb-6">404, no invoice on file</p>
          <h1 className="display text-[clamp(56px,10vw,144px)] max-w-[12ch]">This page doesn&apos;t exist.</h1>
          <Link href="/" className="inline-block mt-12 rounded-full bg-lilac text-night font-medium px-6 py-3.5 text-[16px] hover:bg-mist transition-colors">
            Back to the home page
          </Link>
        </section>
      </main>
    </>
  );
}
