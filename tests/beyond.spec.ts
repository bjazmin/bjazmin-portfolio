import { test, expect } from "@playwright/test";
import { beyond } from "../app/content";
import { collectBrowserErrors, expectNoAxeViolations, openMenuOnPhone } from "./helpers";

test.describe("Beyond work page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/beyond/");
  });

  test("shows the title, intro and every frame", async ({ page }) => {
    await expect(page).toHaveTitle(/Beyond work/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(beyond.title);
    await expect(page.getByText(beyond.intro)).toBeVisible();
    await expect(page.locator("[data-frame]")).toHaveCount(beyond.photos.length);
    await expect(page.getByText(`${beyond.photos.length} frames.`)).toBeVisible();
  });

  test("marks the menu link as the current page", async ({ page, isMobile }) => {
    await openMenuOnPhone(page, isMobile);
    await expect(page.locator("header").getByRole("link", { name: "Beyond work" })).toHaveAttribute("aria-current", "page");
  });

  test("marks exactly the favourite frames, in their accessible names too", async ({ page }) => {
    await expect(page.getByRole("button", { name: /\(a favourite\)$/ })).toHaveCount(beyond.photos.filter((p) => p.pick).length);
  });

  test("has no browser errors and passes an automated accessibility check, with the viewer closed and open", async ({ page }) => {
    const errors = collectBrowserErrors(page);
    await page.reload();
    await expectNoAxeViolations(page);
    await page.locator("[data-frame]").first().click();
    await expect(page.getByRole("dialog", { name: "Photo viewer" })).toBeVisible();
    await expectNoAxeViolations(page);
    expect(errors).toEqual([]);
  });

  test("thumbnails are small WebP files, not the full photos", async ({ page }) => {
    const first = page.locator("[data-frame] img").first();
    await expect(first).toHaveAttribute("src", /\/photos\/thumbs\/.+\.webp$/);
    // On a desktop the frame is about 200px wide, so the browser should pick the 480w thumbnail
    const chosen = await first.evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(chosen).toMatch(/\.webp$/);
  });

  test("keyboard users land on Close when the viewer opens, and back on their frame when it closes", async ({ page }) => {
    const viewer = page.getByRole("dialog", { name: "Photo viewer" });
    await page.locator("[data-frame]").nth(1).focus();
    await page.keyboard.press("Enter");
    await expect(viewer.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(page.locator("[data-frame]").nth(2)).toBeFocused();
  });

  test("frames are portrait unless marked landscape", async ({ page }) => {
    const frames = page.locator("[data-frame]");
    for (let i = 0; i < beyond.photos.length; i++) {
      const box = await frames.nth(i).boundingBox();
      expect(box).not.toBeNull();
      if (beyond.photos[i].landscape) expect(box!.width).toBeGreaterThan(box!.height);
      else expect(box!.height).toBeGreaterThan(box!.width);
    }
  });

  test("does not scroll sideways", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the viewer opens, steps with buttons and arrow keys, wraps around, and closes", async ({ page }) => {
    const n = beyond.photos.length;
    const viewer = page.getByRole("dialog", { name: "Photo viewer" });

    await page.locator("[data-frame]").first().click();
    await expect(viewer).toBeVisible();
    await expect(viewer.getByText(`Frame 1 of ${n}`)).toBeVisible();
    await expect(viewer.getByText(beyond.photos[0].caption)).toBeVisible();

    await viewer.getByRole("button", { name: /Next/ }).click();
    await expect(viewer.getByText(`Frame 2 of ${n}`)).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(viewer.getByText(`Frame ${n} of ${n}`)).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(viewer.getByText(`Frame 1 of ${n}`)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();

    await page.locator("[data-frame]").nth(2).click();
    await viewer.getByRole("button", { name: "Close" }).click();
    await expect(viewer).toBeHidden();
  });

  test("Previous and Next stay in the same place on every frame", async ({ page }) => {
    const n = beyond.photos.length;
    const viewer = page.getByRole("dialog", { name: "Photo viewer" });
    await page.emulateMedia({ reducedMotion: "reduce" }); // measure without the opening zoom animation
    await page.locator("[data-frame]").first().click();
    const where = async () => {
      const p = await viewer.getByRole("button", { name: /Previous/ }).boundingBox();
      const x = await viewer.getByRole("button", { name: /Next/ }).boundingBox();
      return [p!.x, p!.y, x!.x, x!.y].map(Math.round).join(",");
    };
    const first = await where();
    for (let i = 2; i <= n; i++) {
      await viewer.getByRole("button", { name: /Next/ }).click();
      await expect(viewer.getByText(`Frame ${i} of ${n}`)).toBeVisible();
      expect(await where(), `buttons moved on frame ${i}`).toBe(first);
    }
  });

  test("links lead back to the work and to the contact form", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Send me a message" })).toHaveAttribute("href", "/#contact");
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    await page.getByRole("link", { name: "See my selected work" }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await expect(page.locator("#work")).toBeInViewport();
  });
});
