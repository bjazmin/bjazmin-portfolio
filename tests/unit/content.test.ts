import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import * as content from "../../app/content";
import { profile, contact, launch, work, workFilters, workNote, beyond } from "../../app/content";

// Checks on the words in content.ts, so an edit can't quietly break the site.
describe("content.ts", () => {
  it("every stack filter matches at least one project", () => {
    for (const f of workFilters) {
      expect(work.some((w) => w.tags.includes(f)), `no project is tagged ${f}`).toBe(true);
    }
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

  it("every photo with a file name points to a real file in public/photos", () => {
    for (const p of beyond.photos.filter((p) => p.src)) {
      expect(p.src, `${p.caption}: put photos in /photos/`).toMatch(/^\/photos\//);
      expect(existsSync(join("public", p.src)), `missing file for "${p.caption}": public${p.src}`).toBe(true);
    }
  });

  it("the case study's company, product, stack and receipt labels are filled in", () => {
    for (const key of ["org", "product", "stack", "issuer", "route", "outcome"] as const) {
      expect(launch[key].trim(), `launch.${key} is empty`).not.toBe("");
    }
  });

  it("the contact intro and the work aside are filled in", () => {
    expect(contact.intro.trim(), "contact.intro is empty").not.toBe("");
    expect(workNote.trim(), "workNote is empty").not.toBe("");
  });

  it("every photo has a caption", () => {
    for (const p of beyond.photos) expect(p.caption.trim()).not.toBe("");
  });
});
