import { expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// On phones the section links live behind the Menu button.
export async function openMenuOnPhone(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
}

// Automated WCAG 2.2 AA check. It catches about a third of accessibility issues (contrast, names, roles);
// the keyboard and focus tests cover the behaviour it can't see.
export async function expectNoAxeViolations(page: Page) {
  // Let entrance fades finish first: mid-fade text is partly transparent, which axe reads as low contrast.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

// Collects uncaught errors and console errors, which include Content Security Policy violations.
// Vercel's analytics scripts only exist on Vercel, so their 404 on the local server is expected.
export function collectBrowserErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    const fromVercelScripts = m.text().includes("/_vercel/") || m.location().url.includes("/_vercel/");
    if (m.type() === "error" && !fromVercelScripts) errors.push(m.text());
  });
  return errors;
}
