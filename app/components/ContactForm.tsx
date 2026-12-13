"use client";
import { useState } from "react";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

// Messages go through Formspree, which forwards them to my inbox, so no email address is ever in the markup.
// With no form ID configured, submitting shows a "not connected yet" message and a LinkedIn link instead.
export default function ContactForm({ formspreeId, fallbackUrl }: { formspreeId: string; fallbackUrl: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!formspreeId) {
      setState({ kind: "error", message: "This form isn't connected yet. Please message me on LinkedIn instead." });
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setState({ kind: "sent" });
    } catch {
      setState({ kind: "error", message: "Your message didn't send. Check your connection and try again, or message me on LinkedIn." });
    }
  }

  if (state.kind === "sent") {
    return (
      <div role="status" className="border-t border-mist/60 pt-6">
        <p className="display text-[clamp(28px,3.4vw,44px)]">Message sent.</p>
        <p className="mt-3 text-[17px] text-mist/80">Thanks for writing. I&apos;ll reply to the email address you gave.</p>
        <button type="button" onClick={() => setState({ kind: "idle" })} className="mt-6 text-[16px] underline decoration-lilac decoration-2 underline-offset-[6px] hover:text-lilac">
          Write another message
        </button>
      </div>
    );
  }

  const field =
    "w-full bg-dusk/70 border border-hair rounded-[3px] px-4 py-3 text-[17px] text-mist placeholder:text-muted/70 focus:outline-none focus:border-lilac focus-visible:outline-2 focus-visible:outline-lilac focus-visible:outline-offset-2";

  return (
    <form onSubmit={submit} data-contact-form className="grid sm:grid-cols-2 gap-x-5 gap-y-5">
      <label className="block">
        <span className="block text-[15px] text-muted mb-2">Your name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="block">
        <span className="block text-[15px] text-muted mb-2">Your email, so I can reply</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="block sm:col-span-2">
        <span className="block text-[15px] text-muted mb-2">Message</span>
        <textarea name="message" required rows={5} className={`${field} resize-y min-h-[140px]`} />
      </label>
      {/* Left empty by people; bots that fill every field get filtered out */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <input type="hidden" name="_subject" value="New message from your portfolio" />
      <div className="sm:col-span-2 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="rounded-full bg-lilac text-night font-medium px-7 py-3.5 text-[16px] hover:bg-mist disabled:opacity-60 transition-colors"
        >
          {state.kind === "sending" ? "Sending" : "Send message"}
        </button>
        <p aria-live="polite" data-form-status className={`text-[15px] ${state.kind === "error" ? "text-[#ffb4a8]" : "text-muted"}`}>
          {state.kind === "error" ? (
            <>
              {state.message}{" "}
              <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                Open LinkedIn
              </a>
            </>
          ) : (
            "I usually reply within a couple of days."
          )}
        </p>
      </div>
    </form>
  );
}
