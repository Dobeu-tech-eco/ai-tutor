import { defineConfig } from "@playwright/test";

import { base } from "./e2e/local";

// Use an already installed Chromium instead of the one Playwright downloads.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./e2e",
  use: {
    launchOptions: {
      // Resolve nothing but this machine, so a test can never reach live checkout.
      args: ["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost, EXCLUDE [::1]"],
      ...(executablePath ? { executablePath } : {}),
    },
  },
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
