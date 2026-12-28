import { defineConfig } from "@playwright/test";

import { base } from "./e2e/local";

// Use an already installed Chromium instead of the one Playwright downloads.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./e2e",
  use: executablePath ? { launchOptions: { executablePath } } : {},
  // Serve the production build (run `npm run build` first). A server already on
  // the port is reused. Setting PLAYWRIGHT_BASE_URL means you serve it yourself.
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: `npm start -- -H 127.0.0.1 -p ${base.port}`,
        url: base.href,
        reuseExistingServer: true,
      },
});
