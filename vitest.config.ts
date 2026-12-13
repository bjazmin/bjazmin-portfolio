import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Component and content tests in jsdom. Browser tests live in tests/*.spec.ts (Playwright).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/unit/setup.ts"],
  },
});
