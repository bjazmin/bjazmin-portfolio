import type { Metadata } from "next";
import Link from "next/link";
import { beyond, profile } from "../content";
import SiteHeader from "../components/SiteHeader";
import ContactSheet from "../components/ContactSheet";
import { openGraphImage } from "../site";

const description = `Photographs by ${profile.name}, taken away from the keyboard.`;

export const metadata: Metadata = {
  title: "Beyond work", // the layout's title template adds the name
  description,
  alternates: { canonical: "/beyond/" },
  openGraph: { type: "website", url: "/beyond/", title: `Beyond work · ${profile.name}`, description, images: [openGraphImage] },
};

export default function Beyond() {
  return (
    <>
      <SiteHeader page="beyond" />
      <main id="main" className="pt-16">
        <section className="relative overflow-hidden">
          <div aria-hidden className="gridlines absolute inset-0" />
          <div className="relative mx-auto max-w-[1320px] px-5 md:px-10 pt-16 md:pt-24 pb-14 md:pb-20 grid lg:grid-cols-12 gap-x-8 gap-y-8 items-end">
            <h1 className="lg:col-span-7 display text-[clamp(64px,11vw,168px)] rise">{beyond.title}</h1>
            <div className="lg:col-span-5 lg:pb-4 rise" style={{ animationDelay: "0.15s" }}>
              <p className="text-[19px] md:text-[20px] leading-relaxed text-mist/90 max-w-[42ch]">{beyond.intro}</p>
              <p className="note text-[21px] text-lilac mt-4">{beyond.picksNote}</p>
            </div>
          </div>
        </section>

        <section aria-label="Photographs" className="mx-auto max-w-[1320px] px-3 sm:px-5 md:px-10 pb-28">
          <ContactSheet photos={beyond.photos} />
        </section>

        <section className="mx-auto max-w-[1320px] px-5 md:px-10 pb-12">
          <div className="border-t border-hair pt-10 grid md:grid-cols-2 gap-8 items-end">
            <p className="display text-[clamp(32px,4vw,56px)] max-w-[16ch]">Back to the day job?</p>
            <div className="flex flex-wrap md:justify-end gap-x-8 gap-y-3 text-[18px]">
              <Link href="/#work" className="underline decoration-lilac decoration-2 underline-offset-[6px] hover:text-lilac">See my selected work</Link>
              <Link href="/#contact" className="underline decoration-lilac decoration-2 underline-offset-[6px] hover:text-lilac">Send me a message</Link>
            </div>
          </div>
          <footer className="mt-20 pt-6 border-t border-hair flex flex-wrap justify-between gap-4 text-[14px] text-muted">
            <p>© {new Date().getFullYear()} {profile.name}</p>
            <p>Photographs are my own. Please ask before reusing them.</p>
          </footer>
        </section>
      </main>
    </>
  );
}
