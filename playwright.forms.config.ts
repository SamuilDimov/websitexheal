import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testMatch: "**/*.configured.spec.ts",
  testIgnore: [],
  use: { ...base.use, baseURL: "http://127.0.0.1:4180", viewport: { width: 390, height: 844 } },
  projects: base.projects?.map((project) => ({ ...project, use: { ...project.use, viewport: { width: 390, height: 844 } } })),
  webServer: {
    command: "HOST=127.0.0.1 PORT=4180 EXPORT_DIR=.next-forms-export npm start",
    url: "http://127.0.0.1:4180",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
