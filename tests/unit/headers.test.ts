import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// vercel.json sets the security headers in production. serve.json repeats them for the local server
// the browser tests run against, so a Content Security Policy that blocks something fails in CI first.
const headersOf = (file: string) => JSON.parse(readFileSync(file, "utf8")).headers[0].headers as { key: string; value: string }[];

describe("security headers", () => {
  const production = headersOf("vercel.json");

  it("are the same in production and in the browser tests", () => {
    expect(headersOf("serve.json")).toEqual(production);
  });

  it("set a Content Security Policy that only allows this site and Formspree", () => {
    const csp = production.find((h) => h.key === "Content-Security-Policy")?.value ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("connect-src 'self' https://formspree.io");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("stop MIME sniffing and limit the referrer", () => {
    const keys = production.map((h) => h.key);
    expect(keys).toEqual(expect.arrayContaining(["X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"]));
  });
});
