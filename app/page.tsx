import { siteUrl } from "./site";
import { profile, contact, launch, work, workFilters, record, education, toolkit, quietly, settlements } from "./content";
import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import SettlementRun from "./components/SettlementRun";
import WorkList from "./components/WorkList";
import ContactForm from "./components/ContactForm";

function Scribble() {
  return (
    <svg className="scribble absolute -bottom-2 left-0 w-full h-4 text-lilac" viewBox="0 0 400 24" preserveAspectRatio="none" fill="none" aria-hidden>
      <path d="M3 15 C 60 6, 120 20, 190 11 S 320 4, 396 13" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

// Structured data, so search engines can show a person card instead of guessing from the page text.
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: siteUrl.href,
  sameAs: [profile.linkedin],
  knowsAbout: ["Kotlin", "Spring Boot", "Camunda", "PostgreSQL", "Billing systems", "Energy markets"],
};

export default function Home() {
  const words = profile.headline.replace(/\.$/, "").split(" ");
  const lead = words.slice(0, -1).join(" ");
  const last = words[words.length - 1];
  return (
    <>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <SiteHeader page="home" />

      <main id="main">
        {/* HERO ---------------------------------------------------------- */}
        <section className="relative pt-16 lg:min-h-[100svh] overflow-hidden">
          <div aria-hidden className="gridlines absolute inset-0" />

          <div className="relative mx-auto max-w-[1320px] px-5 md:px-10 grid lg:grid-cols-12 gap-x-8 pt-16 md:pt-24 lg:pt-28 pb-20">
            <div className="lg:col-span-7 rise">
              <p className="note text-[22px] md:text-[26px] text-lilac mb-6 md:mb-10">
                {profile.name}, {profile.role.toLowerCase()}
              </p>
              <p className="inline-flex items-center gap-2 rounded-full border border-lilac/60 text-lilac text-[14px] px-3.5 py-1.5 -mt-3 mb-8">
                <i aria-hidden className="w-2 h-2 rounded-full bg-lilac animate-pulse" />
                {profile.status}
              </p>
              <h1 className="display text-[clamp(52px,7.4vw,108px)] max-w-[11ch]">
                {lead}{" "}
                <span className="relative inline-block cursor">
                  {last}
                  <Scribble />
                </span>
              </h1>

              <div className="mt-12 md:mt-16 grid md:grid-cols-7 gap-6">
                <p className="md:col-start-2 md:col-span-6 text-[18px] md:text-[19px] leading-relaxed max-w-[58ch] text-mist/90">
                  {profile.summary}
                </p>
                <div className="md:col-start-2 md:col-span-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <a href="#contact" className="rounded-full bg-lilac text-night font-medium px-6 py-3.5 text-[16px] hover:bg-mist transition-colors">
                    Get in touch
                  </a>
                  <a href={profile.resume} download className="text-[16px] underline decoration-lilac decoration-2 underline-offset-[6px] hover:text-lilac">
                    Download my resume (PDF)
                  </a>
                </div>
              </div>
            </div>

            {/* Network bills across every NEM jurisdiction, automated */}
            <div className="relative lg:col-span-5 mt-20 lg:mt-10">
              <div className="rise border border-hair bg-dusk/80 backdrop-blur-sm rounded-md p-6 md:p-8" style={{ animationDelay: "0.2s" }}>
                <div className="flex items-center justify-between mb-5 gap-4">
                  <p className="note text-[21px] text-lilac">{settlements.title}</p>
                  <span aria-hidden className="flex gap-1.5 shrink-0">
                    <i className="w-2.5 h-2.5 rounded-full bg-mist/20" />
                    <i className="w-2.5 h-2.5 rounded-full bg-mist/20" />
                    <i className="w-2.5 h-2.5 rounded-full bg-lilac" />
                  </span>
                </div>
                <SettlementRun states={settlements.states} />
                <div className="border-t border-hair pt-6 mt-4">
                  <p className="display text-[clamp(64px,7vw,104px)] text-lilac">{settlements.figure}</p>
                  <p className="note text-[20px] mt-1">{settlements.figureNote}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CASE STUDY ------------------------------------------------------ */}
        <section id="launch" className="relative bg-deep">
          <div className="mx-auto max-w-[1320px] px-5 md:px-10 pt-28 md:pt-36 pb-28">
            <div className="grid lg:grid-cols-12 gap-x-8 gap-y-14">
              <div className="lg:col-span-7">
                <p className="note text-[24px] text-lilac mb-4">Case study, {launch.year}</p>
                <h2 className="display text-[clamp(44px,6vw,88px)] max-w-[13ch]">{launch.title}</h2>
                <p className="mt-8 text-[19px] md:text-[20px] leading-relaxed max-w-[60ch] text-mist/90">{launch.lede}</p>
                <p className="mt-6 text-[15px] text-muted">Flo Energy · Finance and Invoicing Platform · Kotlin, Spring Boot, Camunda, PostgreSQL</p>
              </div>

              {/* The receipt from the launch */}
              <div className="lg:col-span-5 relative">
                <div className="relative slip-wrap rotate-[2deg] max-w-[420px] mx-auto lg:ml-auto">
                  <div className="slip px-7 pt-8 pb-14 md:px-9">
                    <div className="flex items-start justify-between gap-4 border-b-2 border-night pb-4">
                      <div>
                        <p className="display text-[30px]">Tax invoice</p>
                        <p className="text-[14px] opacity-70 mt-1">Invoice Engine · Australia</p>
                      </div>
                      <p className="text-right text-[14px] leading-tight">
                        Period
                        <br />
                        <span className="font-bold text-[20px]">{launch.year}</span>
                      </p>
                    </div>
                    <ul className="py-3 text-[15px]">
                      {launch.receipt.map((r) => (
                        <li key={r.item} className="flex items-end gap-2 py-2.5">
                          <span className="leading-snug">{r.item}</span>
                          <span aria-hidden className="dotted flex-1 h-3 min-w-6" />
                          <span className="font-bold text-[18px] whitespace-nowrap leading-none">{r.qty}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t-2 border-night pt-4 flex items-end justify-end">
                      <span className="display text-[28px] sm:text-[34px] text-violet">Market live</span>
                    </div>
                  </div>
                  <div className="stamp absolute left-7 bottom-9 md:left-9 rotate-[-9deg] px-3 py-1.5 rounded-sm text-center leading-none">
                    <span className="block font-bold text-[20px] tracking-wider">SHIPPED</span>
                    <span className="block text-[10px] mt-1">Singapore → Australia</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-20 grid sm:grid-cols-3 border-t border-mist/60">
              {launch.figures.map((f, i) => (
                <div key={f.unit} className={`pt-6 pb-8 sm:pr-6 ${i > 0 ? "sm:pl-8 sm:border-l border-hair border-t sm:border-t-0" : ""}`}>
                  <p className={`display text-[clamp(56px,6.4vw,96px)] ${i === 1 ? "text-lilac" : ""}`}>{f.value}</p>
                  <p className="note text-[22px] mt-2">{f.unit}</p>
                  <p className="text-[15px] text-muted mt-2 max-w-[28ch]">{f.note}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
              {launch.did.map((d) => (
                <div key={d.head} className="border-t border-hair pt-5">
                  <h3 className="font-display font-bold text-[22px] leading-tight">{d.head}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-muted">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SELECTED WORK --------------------------------------------------- */}
        <section id="work" className="mx-auto max-w-[1320px] px-5 md:px-10 pt-28 pb-32">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <h2 className="display text-[clamp(52px,8vw,120px)]">What I&apos;ve built</h2>
            <p className="note text-[22px] text-muted max-w-[24ch] md:text-right md:mb-4">
              The numbers are real. The late nights are not pictured.
            </p>
          </div>
          <WorkList work={work} filters={workFilters} />
        </section>

        {/* RECORD ---------------------------------------------------------- */}
        <section id="record" className="relative bg-dusk">
          <div className="mx-auto max-w-[1320px] px-5 md:px-10 py-28 md:py-36 grid lg:grid-cols-12 gap-x-8 gap-y-16">
            <div className="lg:col-span-7">
              <h2 className="display text-[clamp(52px,7vw,104px)] mb-12">The record</h2>
              <ol>
                {record.map((r) => (
                  <li key={r.when} className="grid sm:grid-cols-[11rem_1fr] gap-x-6 gap-y-1 border-t border-hair py-7">
                    <p className="text-[15px] text-muted pt-1">{r.when}</p>
                    <div>
                      <p className="font-display font-bold text-[26px] leading-tight">{r.role}</p>
                      <p className="note text-[20px] text-lilac mt-1">
                        {r.org}, {r.where}
                      </p>
                      <p className="mt-3 text-[16px] text-mist/75 max-w-[52ch]">{r.note}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <h3 className="note text-[26px] mt-16 mb-4">Education</h3>
              <ul>
                {education.map((e) => (
                  <li key={e.what} className="grid sm:grid-cols-[11rem_1fr] gap-x-6 border-t border-hair py-5">
                    <p className="text-[15px] text-muted">{e.when}</p>
                    <div>
                      <p className="text-[18px]">{e.what}</p>
                      <p className="text-[15px] text-muted">{e.where}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 lg:col-start-9 lg:pt-40">
              <h3 className="note text-[26px] mb-4">Toolkit</h3>
              <dl>
                {toolkit.map((t) => (
                  <div key={t.group} className="border-t border-hair py-4">
                    <dt className="text-[14px] text-muted">{t.group}</dt>
                    <dd className="text-[17px] mt-1">{t.items}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-14 rotate-[-1.5deg] bg-lilac text-night p-7 rounded-sm">
                <p className="font-display font-bold text-[24px] leading-none mb-4">Also, quietly</p>
                <ul className="space-y-2.5 text-[16px] leading-snug">
                  {quietly.map((q) => (
                    <li key={q} className="flex gap-3">
                      <span aria-hidden>✳</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT --------------------------------------------------------- */}
        <section id="contact" className="relative overflow-hidden">
          <div aria-hidden className="gridlines absolute inset-0" />
          <div className="relative mx-auto max-w-[1320px] px-5 md:px-10 pt-28 md:pt-40 pb-10">
            <p className="note text-[24px] md:text-[28px] text-lilac mb-6">I&apos;m open to new roles. Hiring, collaborating, or just curious?</p>
            <h2 className="display text-[clamp(72px,15vw,220px)] -ml-1">
              Say hello<span className="text-lilac">.</span>
            </h2>

            <div className="mt-14 grid lg:grid-cols-12 gap-x-10 gap-y-12 items-start">
              <div className="lg:col-span-8">
                <ContactForm formspreeId={contact.formspreeId} fallbackUrl={profile.linkedin} />
              </div>
              <div className="lg:col-span-4 flex flex-col gap-3 text-[18px] lg:pt-8">
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="flex justify-between border-t border-mist/60 pt-3 hover:text-lilac hover:pl-2 transition-all">
                  LinkedIn <span>{profile.linkedinLabel} ↗</span>
                </a>
                <a href={profile.resume} download className="flex justify-between border-t border-mist/60 pt-3 hover:text-lilac hover:pl-2 transition-all">
                  Resume <span>PDF ↓</span>
                </a>
                <Link href="/beyond/" className="flex justify-between border-t border-mist/60 pt-3 hover:text-lilac hover:pl-2 transition-all">
                  Beyond work <span className="note">photographs</span>
                </Link>
              </div>
            </div>

            <footer className="mt-28 pt-6 border-t border-hair flex flex-wrap justify-between gap-4 text-[14px] text-muted">
              <p>© {new Date().getFullYear()} {profile.name}</p>
              <p>Built with Next.js and Tailwind CSS. Set in Space Grotesk and Newsreader.</p>
            </footer>
          </div>
        </section>
      </main>
    </>
  );
}
