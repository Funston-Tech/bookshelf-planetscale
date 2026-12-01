import { defineConfig } from "@playwright/test";
import { TEST_DATABASE_URL } from "./tests/test-database";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  globalSetup: "./tests/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    env: {
      DATABASE_URL: TEST_DATABASE_URL,
      DATABASE_SSL: "false",
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
