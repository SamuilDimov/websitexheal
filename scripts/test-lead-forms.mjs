import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";

// A separate export uses fake public form IDs; every form request is intercepted
// by Playwright. The normal deployable out/ remains unchanged.
const env = { ...process.env, NEXT_DIST_DIR: ".next-forms-export",
  NEXT_PUBLIC_HUBSPOT_PORTAL_ID: "12345",
  NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_ID: "test-newsletter",
  NEXT_PUBLIC_HUBSPOT_NEWSLETTER_SUBSCRIPTION_ID: "123",
  NEXT_PUBLIC_HUBSPOT_PROFESSIONAL_FORM_ID: "test-professional",
  NEXT_PUBLIC_HUBSPOT_CLINIC_FORM_ID: "test-clinic",
  NEXT_PUBLIC_NEWSLETTER_ENDPOINT: "",
  NEXT_PUBLIC_EARLY_ACCESS_ENDPOINT: "",
  NEXT_PUBLIC_CLINIC_REQUEST_ENDPOINT: "",
  NEXT_PUBLIC_XHEAL_APP_ORIGIN: "https://app.example.test",
  XHEAL_HANDOFF_FIXTURE: "1",
};
// The synthetic recipient route exists only during this isolated build. Fail if
// the path already exists, preserving unfamiliar work. Its module also rejects
// normal builds if the process is killed before finally can clean it up.
const fixture = "src/app/[locale]/validation-handoff";
mkdirSync(fixture);
try {
  copyFileSync("tests/fixtures/clinic-handoff-page.tsx", `${fixture}/page.tsx`);
  // Turbopack 16.1.6 misparses Google font asset URLs containing query strings
  // in this second, isolated build ("queries have exactly one entry"). Use
  // Next's supported webpack builder here; the production export stays intact.
  for (const [command, args] of [["npm", ["run", "build", "--", "--webpack"]], ["npx", ["playwright", "test", "--config=playwright.forms.config.ts", ...process.argv.slice(2)]]]) {
    const result = spawnSync(command, args, { env, stdio: "inherit" });
    if (result.status !== 0) { process.exitCode = result.status ?? 1; break; }
  }
} finally {
  rmSync(fixture, { recursive: true });
}
