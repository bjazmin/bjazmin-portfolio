# Portfolio code review: senior engineer read

Dec 12, 2026 · @Jaz

## Verdict

This would pass a hiring screen, but a careful reviewer would flag it as "AI-built, not yet owned." The code itself is small and clean: about 1,000 lines of app code, 2 pages, 5 components, and everything is green (typecheck, build, 22 unit tests and 43 browser tests on desktop and phone, 4 skipped). The leftover cruft I was warned about (Ledger, the usage graph, the clock) is already gone, and `app/page.tsx` is 256 lines, not huge.

What would hurt you is not bugs. It is signals: a README written for a non-technical site owner, a contact form that ships unconnected with tests that quietly bend around it, a factual slip about Australian states on a page selling your Australian launch, no linter despite lint suppressions in the code, and a styling layer that bypasses its own design tokens.

Checked against the latest `jazmin-portfolio.zip`: read every file, ran `tsc`, `vitest`, `next build` and the full Playwright suite.

## Ranked findings

Ranked by how much each would cost you in a hiring review, worst first. Ranks 1 to 4 are the ones a reviewer sees in the first five minutes.

| # | Finding | Where | Why it hurts | Fix |
| --- | --- | --- | --- | --- |
| 1 | The README is a user manual for a non-technical owner ("Edit the text between the quotes"). No live link, screenshot, architecture, decisions, or trade-offs. Code comments do the same: they address "you" while calling you "Jazmin" in the third person ("forwards them to Jazmin's inbox", "Every figure comes from Jazmin's resume... Keep it that way"). | `README.md`, `app/content.ts:1-2`, `ContactForm.tsx:6` | It is the first file a reviewer opens, and it reads as if someone else built the site for you. | Rewrite the README for engineers: what it is, live link, stack, why static export, component map, test strategy, trade-offs, and an honest line on how you used AI. Move owner instructions to `docs/editing.md`. |
| 2 | The contact form ships unconnected (`formspreeId: ""`), so the main call to action shows "This form isn't connected yet" on the live site. The tests bend around it: the browser test titled "sends a message and confirms it" has an `if` branch that asserts the not-connected message instead, and the failed-send test is skipped forever. | `content.ts:20`, `home.spec.ts:99-129`, `content.test.ts:29` | A recruiter who tries it hits a dead end. A reviewer reads a test whose title lies and tests that change meaning based on config. | Connect Formspree (or an env var). Test both paths unconditionally by injecting the ID as a prop, which the unit tests already do. |
| 3 | "Six states checked and confirmed" and "in every Australian state" are wrong. The list includes the ACT, which is a territory, and leaves out WA and the NT. The "Six states" string is also hardcoded while the list comes from props, so it goes wrong the moment the list changes. | `SettlementRun.tsx:66`, `content.ts:85, 202` | You are selling an Australian launch. An Australian hiring manager will notice, and it undercuts the domain expertise. | Say "every NEM region" or "six jurisdictions". Derive the count from `states.length`. |
| 4 | No linter at all, yet the code carries two `eslint-disable` comments for rules that never run. One of them, `react-hooks/exhaustive-deps`, hides a real stale closure: `run` captures `states` but the effect runs once. CI has no lint or typecheck step, and the README says Vercel deploys even when tests fail. | `SettlementRun.tsx:39`, `ContactSheet.tsx:18`, `.github/workflows/test.yml` | Fossil suppressions are a tell that code was pasted, not reviewed. "Tests don't gate deploys" invites the question of why you have them. | Add ESLint (`eslint-config-next`) plus `lint` and `typecheck` scripts, run them in CI, and gate the Vercel deploy on the check. |
| 5 | `page.tsx` is one 256-line component. Boundaries are inconsistent: `WorkList` is extracted but the hero, case study, record and contact sections are inline. The footer is copy-pasted across both pages. The container string `mx-auto max-w-[1320px] px-5 md:px-10` appears 9 times, and the pill and underline link styles are duplicated too. | `app/page.tsx`, `app/beyond/page.tsx` | Reviewers look for whether you can draw component boundaries. This reads as one long JSX dump. | Extract `Hero`, `CaseStudy`, `Record`, `Contact`, `SiteFooter`, a `Container`, and `ButtonLink`/`TextLink` primitives. |
| 6 | The README promises that every word lives in `content.ts`, but many strings are hardcoded in JSX ("Tax invoice", "Market live", "SHIPPED", "Say hello", the employer and stack line, the work tagline). The same three numbers appear twice in `launch.receipt` and `launch.figures`, and "\~80%" appears in both `settlements` and `work[1]`. | `page.tsx:90-249`, `content.ts:28-38` | It is a stated contract that the code breaks, and the duplicated numbers will drift. | Either move all copy into content or drop the claim. Derive the receipt from `figures`. |
| 7 | The design tokens are bypassed. There are 80 arbitrary sizes like `text-[22px]` instead of a type scale, and hex colours (`#6a4ee0`, `#7a5cf0`, `#ffb4a8`) sit outside the theme. Global band-aids `* { min-width: 0 }` and `body { overflow-x: clip }` hide overflow rather than fix it. | `globals.css:28, 36, 91, 142`, every TSX file | A senior full stack candidate is expected to build a small system, not one-off values. | Add `--text-*` and colour tokens in `@theme`. Remove the global resets and fix the real overflow. |
| 8 | Dead attributes and CSS: `data-photos={JSON.stringify(photos)}` serialises every photo into the HTML for nothing. `data-chip`, `data-contact-form`, `data-settle-btn` and `data-settle-msg` are never read by the app or its tests. They exist only for the Claude preview's stand-in script, so preview plumbing leaks into production markup. The selector `.loupe [data-step]` matches nothing. | `ContactSheet.tsx:63`, `WorkList.tsx:16`, `ContactForm.tsx:49`, `SettlementRun.tsx:65, 70`, `globals.css:161` | Small, but a reviewer will see hooks that nothing in the repo uses. | Delete them, and have the preview read the RSC payload or its own markup instead. |
| 9 | Typing is loose where it matters. `photos: [...] as Photo[]` and `as Work` in tests are casts, so a missing field compiles. An empty string is a sentinel for "no photo". Tags are free strings, guarded by a runtime test instead of a type. The type is declared after its use, and some content is typed while some is inferred. | `content.ts:220-228, 63-71`, `WorkList.test.tsx:8` | TypeScript fluency is easy for a reviewer to probe. `as` where `satisfies` belongs is a classic flag. | Use `satisfies`, make `src` optional, add `const STACKS = [...] as const` and `type Stack`, and type every content export. |
| 10 | Images are unoptimised. Static export with `images.unoptimized` serves 1600px JPEGs (120 to 500 KB, about 1.5 MB total) into thumbnails about 200px wide, with no `srcset`, WebP or AVIF. There is no favicon, Open Graph image or canonical URL. | `next.config.ts`, `ContactSheet.tsx:19`, `layout.tsx` | Lighthouse will show it. When the link is shared on LinkedIn, it shows no preview card. | Pre-generate thumbnails with `srcset`, or drop `output: "export"` on Vercel. Add `app/icon.png`, `opengraph-image`, `metadataBase`. |
| 11 | Accessibility gaps. There is no navigation on phones (section links are `hidden md:inline`, and the test is skipped on mobile instead of fixed). There is no skip link. Focus is lost when the form swaps to "Message sent" and back. Arrow keys and close are wired with `addEventListener` although React supports `onKeyDown`/`onClose` on `<dialog>`. | `SiteHeader.tsx:20`, `ContactForm.tsx:33-43`, `ContactSheet.tsx:43-57` | Accessibility is a common senior frontend probe, and a skipped test is visible. | Add a mobile menu and a skip link. Move focus to the status heading. Use React's dialog events. |
| 12 | Tests are coupled to CSS classes (`.film`, `svg.pick`) and `data-*` hooks. They use real-time 8-second waits for the animation instead of fake timers. `networkidle` is discouraged by Playwright. There is no unit test for `SettlementRun` and no automated accessibility check. | `ContactSheet.test.tsx:54-59`, `home.spec.ts:24, 57-68` | It is the difference between "has tests" and "tests well". | Use `vi.useFakeTimers()` for `SettlementRun`, role-based queries, and `@axe-core/playwright`. |
| 13 | Naming. `ContactSheet` (the photo grid) sits next to `ContactForm`. Single-letter callbacks are used throughout (`r`, `d`, `f`, `q`, `t`, `si`, `pi`, `cur`). Content keys are whimsical (`quietly`, `did`, `record`). | `app/components`, `content.ts` | It is minor, but a reviewer skimming will trip on `ContactSheet`. | Rename to `PhotoContactSheet` or `FilmStrip`, and use descriptive names. |

## What to defend

These are real strengths. Be ready to explain them in your own words, because they are what separates this from a template.

- **Server and client boundaries.** Only the four interactive leaves are `"use client"` (`WorkList`, `ContactForm`, `ContactSheet`, `SettlementRun`). The pages, header and layout stay server components, so the shipped JavaScript stays small.
- **Progressive enhancement.** `SettlementRun` renders the finished state on the server, so it reads correctly with no JavaScript, then animates on the client.
- **Reduced motion is handled and tested.** Both the CSS and the animation logic honour `prefers-reduced-motion`, and there is a Playwright test for it.
- **Native `<dialog>`** for the photo viewer, with `showModal` giving you a focus trap, Escape and a backdrop for free.
- **Discriminated union for form state** (`idle | sending | sent | error`), so impossible states cannot be represented.
- **Behaviour-focused tests.** Testing Library queries by role and label, Formspree is mocked at the network layer in Playwright, both desktop and phone viewports run, and there is a layout-stability test for the viewer buttons.
- **Privacy by design.** No email in the markup, a honeypot field, and a test that asserts no address leaks into the page.

## Interview questions

Answer each one out loud in under a minute. The hard part is not the answer: it is showing you made the call, not the tool.

**Ownership and process**

1. A lot of this was written with AI. Walk me through one piece you rewrote or rejected, and why.
2. Your README says Vercel publishes even when tests fail. Why have CI at all? How would you gate the deploy?
3. There are `eslint-disable` comments but no ESLint. How did they get there, and what would the linter have told you?
4. Your contact form isn't connected. How did you decide that was OK to ship, and how would you have caught it?

**Architecture**

5. Why Next.js for a two-page static site? What does it give you over Astro or plain Vite and React, and what does it cost?
6. Why `output: "export"` if you deploy to Vercel? What did you give up (image optimisation, headers, a server route for the form)?
7. Why are some sections components and others inline in `page.tsx`? What is your rule for extracting a component?
8. Why is the content a TypeScript module rather than MDX, JSON or a headless CMS? Who is the intended editor?
9. Draw the server and client boundary for the home page. What would change if `SiteHeader` needed a mobile menu?

**React and TypeScript**

10. `SettlementRun` suppresses `exhaustive-deps`. What bug does that hide, and how would you restructure it (for example a reducer, or deriving state from elapsed time)?
11. Why `addEventListener` on the `<dialog>` instead of `onKeyDown` and `onClose`? What happens to focus when the dialog opens before its content renders?
12. Why `as Photo[]` and not `satisfies`? Show me a bug the cast lets through.
13. Tags are plain strings checked by a runtime test. How would you make an invalid filter a compile error?
14. When `ContactForm` swaps to "Message sent", where does keyboard focus go? What does a screen reader user hear?

**Testing**

15. Your browser test "sends a message and confirms it" passes without sending anything. Is that a good test?
16. Why do your Playwright tests wait up to 8 seconds for an animation? How would you test `SettlementRun` deterministically?
17. Which of your tests would break on a harmless refactor (a renamed CSS class), and is that acceptable?
18. What's your split between unit and end-to-end tests here, and how would it change for a real product?

**Performance and polish**

19. What is the Lighthouse score on the Beyond page on a phone, and what's the biggest item?
20. What does the link look like when a recruiter pastes it into LinkedIn or Slack?
21. Why `* { min-width: 0 }` and `overflow-x: clip` on `body`? What overflow were they hiding?

**Domain (expect this one from Australian interviewers)**

22. You say "every Australian state" and list the ACT. Which regions are in the NEM, and why aren't WA and the NT there?

## Next step

Fixing ranks 1 to 4 and 8 takes about half a day and removes most of the "AI-built" signal. Ranks 5, 7 and 9 are a solid refactor worth doing before you link the repo on applications.
