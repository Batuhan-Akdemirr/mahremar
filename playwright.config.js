import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,               // sahte kamera ve WebGL aynı anda birden çok tarayıcıda kararsızlaşır
  retries: 0,
  reporter: [["list"]],
  webServer: { command: "node scripts/serve.mjs --port=8794", url: "http://localhost:8794/", reuseExistingServer: false },
  use: { baseURL: "http://localhost:8794/" },
});
