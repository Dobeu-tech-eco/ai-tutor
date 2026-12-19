export const base = new URL(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3103");
if (!["http:", "https:"].includes(base.protocol) ||
    !["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Run these checks against a local production build.");
}
