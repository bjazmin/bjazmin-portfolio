# jazmin-portfolio

My portfolio site: a two-page, statically exported Next.js app. The home page covers my work on billing, invoicing and network settlement for energy retail in Singapore and Australia. `/beyond/` is a small photo gallery.

## Stack

- **Next.js 16** (App Router) with `output: "export"`, so the build is plain HTML, CSS and JS that any static host can serve
- **React 19**, **TypeScript** (strict)
- **Tailwind CSS 4**, with the colour tokens defined in `app/globals.css` (`@theme`)
- **Vitest** and **Testing Library** for component and content tests, **Playwright** for browser tests
- **ESLint** (`eslint-config-next`, core web vitals and TypeScript rules)
- **Formspree** for the contact form, so no email address appears in the markup

## Structure

```
app/
  layout.tsx            fonts, metadata, shared SVG filter
  page.tsx              home: hero, case study, work, record, contact
  beyond/page.tsx       photo gallery
  content.ts            all copy and data, typed; components only render it
  components/
    SiteHeader.tsx      server component
    WorkList.tsx        client: filter projects by stack
    SettlementRun.tsx   client: animated network-bill run in the hero
    ContactForm.tsx     client: Formspree submit with idle / sending / sent / error states
    ContactSheet.tsx    client: film-strip grid and a <dialog> photo viewer
tests/
  unit/                 Vitest (jsdom)
  *.spec.ts             Playwright against the built static site, desktop and phone viewports
docs/editing.md         how to change copy, photos, the resume and the contact form
```

## Decisions and trade-offs

- **Server components by default.** Only the four interactive pieces are client components. The pages, the header and the layout ship no component JavaScript.
- **Progressive enhancement.** `SettlementRun` renders its finished state on the server, so the hero reads correctly without JavaScript. It animates on the client, and stays still when the visitor prefers reduced motion.
- **Content as a typed module.** `app/content.ts` keeps copy out of the layout code without the weight of a CMS. `tests/unit/content.test.ts` guards it: every filter matches a project, every listed photo file exists, and no email address is present.
- **Static export.** The site has no server code, so it can be hosted anywhere. The cost is no Next.js image optimisation (`images.unoptimized`). Photos are pre-sized JPEGs instead.
- **Native `<dialog>`** for the photo viewer, which provides focus trapping, Escape to close and a backdrop without a library.
- **The contact form ships unconnected until a Formspree form ID is set.** Until then, submitting tells the visitor the form isn't connected yet and links to LinkedIn. Unit tests cover all four states by passing the ID as a prop. The browser tests check whichever mode the build is in, with a separate, honestly named test for each.

## Run it

Requires Node.js 22 or later.

```
npm install
npm run dev          # http://localhost:3000
npm run build        # static site in out/
```

## Checks

```
npm run lint
npm run typecheck
npm run test:unit                  # about 2 seconds
npx playwright install chromium    # once
npm run test:browser               # builds, serves out/, runs on desktop and phone
npm run check                      # all of the above
```

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, unit and browser tests on every push and pull request. In Vercel, the job "Lint, typecheck and test" is a required [Deployment Check](https://vercel.com/docs/deployment-checks), so a failing build is never promoted to production.

## How I built it

I built this with Claude Code as an AI pair programmer. I chose the stack and the design, reviewed the code, and I'm responsible for every line of it.
