import Link from "next/link";
import { profile } from "../content";

// On the home page the links scroll; on other pages they lead back home first.
export default function SiteHeader({ page }: { page: "home" | "beyond" }) {
  const home = page === "home" ? "" : "/";
  const nav = [
    { href: `${home}#launch`, label: "Case study" },
    { href: `${home}#work`, label: "Work" },
    { href: `${home}#record`, label: "Record" },
    { href: `${home}#contact`, label: "Contact" },
  ];
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-night/80 backdrop-blur-md border-b border-hair">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10 h-16 flex items-center justify-between gap-6">
        <Link href={page === "home" ? "#top" : "/"} className="font-display font-bold text-[19px] tracking-tight">
          jaz
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 md:gap-8 text-[15px]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hidden md:inline text-muted hover:text-mist transition-colors">
              {n.label}
            </Link>
          ))}
          <Link
            href="/beyond/"
            aria-current={page === "beyond" ? "page" : undefined}
            className={`note text-[17px] transition-colors ${page === "beyond" ? "text-lilac" : "text-mist hover:text-lilac"}`}
          >
            Beyond work
          </Link>
          <a
            href={profile.resume}
            download
            className="rounded-full border border-lilac text-lilac px-4 py-2 leading-none hover:bg-lilac hover:text-night transition-colors"
          >
            Resume <span aria-hidden>↓</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
