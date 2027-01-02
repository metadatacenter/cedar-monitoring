import { defineConfig } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// macOS 27 refuses Firefox its Application Support folder unless the app that started the run
// has been granted access, and Firefox then exits with "Could not find profile folder". On macOS
// it gets a home folder of its own; the profile Playwright gives it is unchanged. Firefox marks
// the Downloads and Library folders it creates there undeletable, so the home is a fixed folder
// beside Playwright's browser cache, never one a build's temporary directory would remove.
const firefoxHome = join(homedir(), "Library", "Caches", "playwright-firefox-home");
if (process.platform === "darwin") mkdirSync(firefoxHome, { recursive: true });
const firefoxLaunch = process.platform === "darwin"
  ? { env: { ...process.env, CFFIXED_USER_HOME: firefoxHome } }
  : {};
const port = Number(process.env.PORT || 4795);
// Firefox alone applies text-only zoom on request.
const FIREFOX_ONLY = "**/text-zoom.spec.mjs";
// Hermetic: the built application, signed in through a stubbed Keycloak, with the monitor API
// answered from fixtures.

export default defineConfig({
  reporter: [[process.env.CI ? "line" : "list"], ["json", { outputFile: `test-reports/cedar-playwright-${process.pid}.json` }]],
  testDir: "./tests",
  // Every functional/accessibility spec runs in all engines by default.
  projects: [
    { name: "", testIgnore: FIREFOX_ONLY, use: { browserName: "chromium" } },
    ...["firefox", "webkit"].map((browserName) => ({
      name: browserName,
      testIgnore: browserName === "firefox" ? [] : FIREFOX_ONLY,
      use: { browserName, ...(browserName === "firefox" ? { launchOptions: firefoxLaunch } : {}) },
    })),
  ],
  fullyParallel: true,
  workers: process.env.CEDAR_TEST_WORKERS
    ? Number(process.env.CEDAR_TEST_WORKERS)
    : undefined,
  forbidOnly: !!process.env.CI,
  // A retry must not hide an unreliable case.
  retries: 0,
  // Every case runs, in CI too, so one run shows everything that is broken.
  maxFailures: 0,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    trace: process.env.CEDAR_TEST_TRACE === "on" ? "retain-on-failure" : "off",
    screenshot: process.env.CI ? "only-on-failure" : "off",
  },
  webServer: {
    command: "node serve.mjs",
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  },
});
