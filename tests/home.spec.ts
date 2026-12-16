import { test, expect, type Page } from "@playwright/test";
import { profile, contact, launch, work, workNote, settlements } from "../app/content";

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

  test("shows the case study, work aside and contact intro from content.ts", async ({ page }) => {
    const study = page.locator("#launch");
    await expect(study.getByText(`${launch.org} · ${launch.product} · ${launch.stack}`)).toBeVisible();
    for (const label of [launch.issuer, launch.outcome, launch.route]) {
      await expect(study.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.locator("#work").getByText(workNote)).toBeVisible();
    await expect(page.locator("#contact").getByText(contact.intro)).toBeVisible();
  });

  test("has no browser errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.reload();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("does not scroll sideways", async ({ page }) => {
    await noSideScroll(page);
  });

  test("menu links lead to sections that exist", async ({ page, isMobile }) => {
    test.skip(isMobile, "section links are hidden on phones");
    for (const id of ["launch", "work", "record", "contact"]) {
      await expect(page.locator(`header a[href="#${id}"]`)).toBeVisible();
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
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
    const panel = page.locator("[data-settle]");
    const status = panel.locator("[data-status]");
    await expect(status).toHaveCount(settlements.states.length);
    await expect(status.filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length, { timeout: 8000 });

    const again = page.getByRole("button", { name: "Run it again" });
    await again.click();
    await expect(page.getByRole("button", { name: "Running" })).toBeDisabled();
    await expect(status.filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length, { timeout: 8000 });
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

  test("Beyond work link opens the photo page", async ({ page }) => {
    await page.locator("header").getByRole("link", { name: "Beyond work" }).click();
    await expect(page).toHaveURL(/\/beyond\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Beyond work");
  });
});

test.describe("home page with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("states show as confirmed straight away", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-status]").filter({ hasText: "confirmed" })).toHaveCount(settlements.states.length, { timeout: 500 });
  });
});
