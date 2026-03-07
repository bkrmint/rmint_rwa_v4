import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  timeout: 60_000,
  retries: 1,
  workers: 2,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: "http://localhost:3000",
    navigationTimeout: 45_000,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "cd .. && bun dev",
    port: 3000,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    {
      name: "security",
      testDir: "./security",
    },
    {
      name: "webapp",
      testDir: "./webapp",
    },
    {
      name: "blockchain",
      testDir: "./blockchain",
    },
    {
      name: "journeys",
      testDir: "./journeys",
    },
  ],
});
