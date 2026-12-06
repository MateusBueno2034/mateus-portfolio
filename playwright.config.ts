import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:4173/mateus-portfolio/",
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: [
    {
      command: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
      url: "http://127.0.0.1:4173/mateus-portfolio/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 4174 --strictPort",
      url: "http://127.0.0.1:4174/mateus-portfolio/",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
