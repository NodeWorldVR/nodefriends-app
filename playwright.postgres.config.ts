import { defineConfig, devices } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

export default defineConfig({
  testDir: "./tests/e2e-db",
  timeout: 30_000,
  use: {
    ...devices["Desktop Chrome"],
    launchOptions: executablePath ? { executablePath } : undefined,
    trace: "retain-on-failure",
  },
});
