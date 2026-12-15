import { defineConfig, devices } from "@playwright/test";

/**
 * Browser checks for the parts that only exist after hydration: the Discover
 * filter, the search, and the legacy redirect. The unit tests and the smoke
 * script cover the server output; this covers what a visitor actually clicks.
 */
// Another project on this machine also defaults to 3100, so the port is an
// override rather than a constant. CI and the default local run stay on 3100.
const port = process.env.E2E_PORT ?? "3100";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next start -p ${port}`,
    url: `${baseURL}/api/health`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
