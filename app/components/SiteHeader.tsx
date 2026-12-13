import Link from "next/link";
import { profile } from "../content";
import MobileMenu from "./MobileMenu";

// On the home page the links scroll; on other pages they lead back home first.
export default function SiteHeader({ page }: { page: "home" | "beyond" | "other" }) {
  const home = page === "home" ? "" : "/";
  const sections = [
    { href: `${home}#launch`, label: "Case study" },
    { href: `${home}#work`, label: "Work" },
    { href: `${home}#record`, label: "Record" },
    { href: `${home}#contact`, label: "Contact" },
  ];
  const onBeyond = page === "beyond";
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-night/80 backdrop-blur-md border-b border-hair">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10 h-16 flex items-center justify-between gap-6">
        <Link href={page === "home" ? "#main" : "/"} className="font-display font-bold text-[19px] tracking-tight">
          jaz
        </Link>
        <div className="flex items-center gap-3 md:gap-8 text-[15px]">
          <nav aria-label="Main" className="hidden md:flex items-center gap-8">
            {sections.map((section) => (
              <Link key={section.href} href={section.href} className="text-muted hover:text-mist transition-colors">
                {section.label}
              </Link>
            ))}
            <Link
              href="/beyond/"
              aria-current={onBeyond ? "page" : undefined}
              className={`note text-[17px] transition-colors ${onBeyond ? "text-lilac" : "text-mist hover:text-lilac"}`}
            >
              Beyond work
            </Link>
          </nav>
          <a
            href={profile.resume}
            download
            className="rounded-full border border-lilac text-lilac px-4 py-2 leading-none hover:bg-lilac hover:text-night transition-colors"
          >
            Resume <span aria-hidden>↓</span>
          </a>
          <MobileMenu links={[...sections, { href: "/beyond/", label: "Beyond work", current: onBeyond }]} />
        </div>
      </div>
    </header>
  );
}
