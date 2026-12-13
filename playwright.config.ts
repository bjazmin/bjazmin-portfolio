import { defineConfig, devices } from "@playwright/test";

// End-to-end tests against the static export (next build + serve), on a desktop and a phone viewport.
const chrome = process.env.PW_CHROME_PATH; // optional: point at an installed Chrome instead of Playwright's bundled one

export default defineConfig({
  testDir: "./tests",
  testIgnore: "unit/**", // Vitest owns tests/unit
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4173",
    launchOptions: chrome ? { executablePath: chrome } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // serve.json repeats the security headers from vercel.json, so the tests run under the production CSP
    command: "npm run build && npx serve out -l 4173 --no-clipboard --config ../serve.json",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
