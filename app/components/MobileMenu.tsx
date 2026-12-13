"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

export type NavLink = { href: string; label: string; current?: boolean };

// Phones only (md:hidden). A disclosure button, not a modal: the page stays usable behind it.
// The header stays a server component and passes the links in, so only this button ships JavaScript.
export default function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus(); // Escape returns focus to the button that opened the menu
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="rounded-full border border-hair px-4 py-2 leading-none text-mist hover:border-lilac hover:text-lilac transition-colors"
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id={panelId} aria-label="Sections" hidden={!open} className="absolute inset-x-0 top-16 bg-night border-b border-hair">
        <ul className="px-5 py-3">
          {links.map((link) => (
            <li key={link.href} className="border-t border-hair first:border-t-0">
              <Link
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`block py-3.5 text-[18px] ${link.current ? "text-lilac" : "text-mist hover:text-lilac"}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
