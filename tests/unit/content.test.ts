import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import * as content from "../../app/content";
import { profile, contact, work, workFilters, beyond } from "../../app/content";
import { thumbnailOf } from "../../app/components/ContactSheet";

// Checks on the words in content.ts, so an edit can't quietly break the site.
describe("content.ts", () => {
  it("every stack filter matches at least one project", () => {
    for (const f of workFilters) {
      expect(work.some((w) => w.tags.includes(f)), `no project is tagged ${f}`).toBe(true);
    }
  });

  it("no stack filter is listed twice", () => {
    expect(new Set(workFilters).size).toBe(workFilters.length);
  });

  it("project titles are unique", () => {
    const titles = work.map((w) => w.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("LinkedIn link is a full web address", () => {
    expect(profile.linkedin).toMatch(/^https:\/\//);
  });

  it("no email address is written anywhere in content.ts", () => {
    expect(JSON.stringify(content)).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  // Skipped until you add your Formspree form ID (see the README)
  it.skipIf(!contact.formspreeId)("the contact form is connected to Formspree", () => {
    expect(contact.formspreeId, "paste only the ID, not the whole address").toMatch(/^[A-Za-z0-9]{6,12}$/);
  });

  it("the resume file exists", () => {
    expect(existsSync(join("public", profile.resume))).toBe(true);
  });

  it("every photo with a file name points to a real file in public/photos, with a thumbnail", () => {
    for (const { src, caption } of beyond.photos) {
      if (!src) continue;
      expect(src, `${caption}: put photos in /photos/`).toMatch(/^\/photos\//);
      expect(existsSync(join("public", src)), `missing file for "${caption}": public${src}`).toBe(true);
      expect(existsSync(join("public", thumbnailOf(src))), `no thumbnail for "${caption}": run npm run photos`).toBe(true);
    }
  });

  it("every photo has a caption", () => {
    for (const p of beyond.photos) expect(p.caption.trim()).not.toBe("");
  });
});
