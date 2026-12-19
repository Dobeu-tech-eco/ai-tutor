import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  globalIgnores([
    ".harness/**",
    "coverage/**",
    "docs/t16-inputs/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
