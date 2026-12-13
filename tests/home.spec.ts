import { test, expect, type Page } from "@playwright/test";
import { profile, contact, work, settlements } from "../app/content";
import { collectBrowserErrors, expectNoAxeViolations, openMenuOnPhone } from "./helpers";

async function fillContactForm(page: Page, name: string, email: string, message: string) {
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel(/Your email/).fill(email);
  await page.getByLabel("Message").fill(message);
}

async function noSideScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "the page is wider than the screen").toBeLessThanOrEqual(0);
}

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows the headline, status and title", async ({ page }) => {
    await expect(page).toHaveTitle(/Jazmin Buenaventura/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.headline.replace(/\.$/, ""));
    await expect(page.getByText(profile.status).first()).toBeVisible();
  });

  test("has no browser errors or security policy violations", async ({ page }) => {
    const errors = collectBrowserErrors(page);
    await page.reload();
    await expect(page.getByRole("button", { name: "Run it again" })).toBeEnabled(); // the page is hydrated and settled
    expect(errors).toEqual([]);
  });

  test("passes an automated accessibility check", async ({ page }) => {
    await expectNoAxeViolations(page);
  });

  test("the first Tab stop is a skip link to the main content", async ({ page }) => {
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await skip.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("has a description, canonical link and social preview card", async ({ page, request }) => {
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /billing, invoicing and settlement/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/$/);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toMatch(/\/og\.png$/);
    const res = await request.get(new URL(image!).pathname);
    expect(res.headers()["content-type"]).toBe("image/png");
  });

  test("is served with the security headers", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["content-security-policy"]).toContain("default-src 'self'");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  });

  test("does not scroll sideways", async ({ page }) => {
    await noSideScroll(page);
  });

  test("menu links lead to sections that exist, on desktop and phone", async ({ page, isMobile }) => {
    await openMenuOnPhone(page, isMobile);
    for (const id of ["launch", "work", "record", "contact"]) {
      await expect(page.locator(`header a[href="#${id}"]:visible`)).toBeVisible();
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await page.locator(`header a[href="#record"]:visible`).click();
    await expect(page.locator("#record")).toBeInViewport();
  });

  test("resume download works", async ({ page, request }) => {
    const link = page.getByRole("link", { name: /Download my resume/ });
    await expect(link).toHaveAttribute("href", profile.resume);
    const res = await request.get(profile.resume);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });

  test("clicking Resume downloads the PDF", async ({ page }) => {
    for (const link of await page.locator(`a[href="${profile.resume}"]`).all()) {
      if (!(await link.isVisible())) continue;
      const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
      expect(download.suggestedFilename()).toBe("Jazmin-Buenaventura-Resume.pdf");
      expect(await download.failure()).toBeNull();
    }
  });

  test("the grid bills panel finishes with every state confirmed, and can run again", async ({ page }) => {
    // A fake clock drives the animation's timers, so the test fast-forwards instead of waiting in real time
    await page.clock.install();
    await page.reload();
    const status = page.locator("[data-settle] [data-status]");
    await expect(status).toHaveCount(settlements.states.length);
    await page.clock.runFor(5_000);
    await expect(status.filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length);

    const again = page.getByRole("button", { name: "Run it again" });
    await again.click();
    await expect(page.getByRole("button", { name: "Running" })).toBeDisabled();
    await page.clock.runFor(5_000);
    await expect(status.filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length);
    await expect(again).toBeEnabled();
  });

  test("filtering by stack shows only matching projects", async ({ page }) => {
    const rows = page.locator("#work li[data-tags]");
    await expect(rows).toHaveCount(work.length);

    const kotlin = page.getByRole("button", { name: "Kotlin", exact: true });
    await kotlin.click();
    await expect(kotlin).toHaveAttribute("aria-pressed", "true");
    const expected = work.filter((w) => w.tags.includes("Kotlin"));
    await expect(rows).toHaveCount(expected.length);
    for (const w of expected) await expect(page.getByRole("heading", { name: w.title })).toBeVisible();
    await expect(page.locator("[data-count]")).toHaveText(`${expected.length} of ${work.length} projects use Kotlin`);

    await page.getByRole("button", { name: "Everything" }).click();
    await expect(rows).toHaveCount(work.length);
  });

  test("no email address or mailto link appears on the page", async ({ page }) => {
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/[\w.+-]+@[\w-]+\.(com|net|org|io|sg)\b/);
  });

  test("the contact form won't send until every field is filled in", async ({ page }) => {
    let sent = false;
    await page.route("https://formspree.io/**", (r) => ((sent = true), r.fulfill({ status: 200, body: "{}" })));
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByLabel("Your name")).toBeFocused();
    expect(sent).toBe(false);
  });

  // The form ships unconnected until a Formspree ID is set in app/content.ts (see docs/editing.md).
  // Each mode has its own test, so a test's title always describes what it actually checked.
  test("while the form isn't connected, it points to LinkedIn and sends nothing", async ({ page }) => {
    test.skip(!!contact.formspreeId, "the form is connected to Formspree");
    let sent = false;
    await page.route("https://formspree.io/**", (r) => ((sent = true), r.fulfill({ status: 200, body: "{}" })));
    await fillContactForm(page, "Recruiter Test", "recruiter@example.com", "Hello from the tests");
    await page.getByRole("button", { name: "Send message" }).click();
    const status = page.locator("[data-form-status]");
    await expect(status).toContainText("isn't connected yet");
    await expect(status.getByRole("link", { name: "Open LinkedIn" })).toHaveAttribute("href", profile.linkedin);
    expect(sent).toBe(false);
  });

  test("once connected, the form sends a message and confirms it", async ({ page }) => {
    test.skip(!contact.formspreeId, "needs a Formspree form ID in app/content.ts");
    let body = "";
    await page.route("https://formspree.io/**", async (r) => {
      body = r.request().postData() ?? "";
      await r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
    });
    await fillContactForm(page, "Recruiter Test", "recruiter@example.com", "Hello from the tests");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Message sent.")).toBeVisible();
    expect(body).toContain("Hello from the tests");
    expect(body).toContain("recruiter@example.com");
  });

  test("once connected, the form explains a failed send and keeps the message", async ({ page }) => {
    test.skip(!contact.formspreeId, "needs a Formspree form ID in app/content.ts");
    await page.route("https://formspree.io/**", (r) => r.fulfill({ status: 500, body: "{}" }));
    await fillContactForm(page, "A", "a@example.com", "Hi");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("[data-form-status]")).toContainText("didn't send");
    await expect(page.getByLabel("Message")).toHaveValue("Hi");
  });

  test("LinkedIn opens in a new tab", async ({ page }) => {
    const link = page.getByRole("link", { name: /LinkedIn/ });
    await expect(link).toHaveAttribute("href", profile.linkedin);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  });

  test("Beyond work link opens the photo page", async ({ page, isMobile }) => {
    await openMenuOnPhone(page, isMobile);
    await page.locator("header").getByRole("link", { name: "Beyond work" }).click();
    await expect(page).toHaveURL(/\/beyond\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Beyond work");
  });
});

test("unknown addresses show the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn't exist.");
  await page.getByRole("link", { name: "Back to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("robots.txt and the sitemap list the site's pages", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/beyond/</loc>");
});

test.describe("home page with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("states show as confirmed straight away", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-status]").filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length, { timeout: 500 });
  });
});
