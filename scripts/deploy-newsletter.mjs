import { execFileSync } from "node:child_process";
import { packageNewsletter } from "./package-newsletter.mjs";

const name = "xheal-website-newsletter";
function aws(args) {
  return execFileSync("aws", [...args, "--region", "eu-central-1", "--output", "json"], { encoding: "utf8" });
}
const identity = JSON.parse(aws(["sts", "get-caller-identity"]));
if (identity.Account !== "569380617479") throw new Error("Unexpected AWS deployment account");
// Fetch only non-secret configuration; do not print the Lambda environment.
const config = JSON.parse(aws(["lambda", "get-function-configuration", "--function-name", name, "--query", "{provider:Environment.Variables.NEWSLETTER_PROVIDER,table:Environment.Variables.NEWSLETTER_LEDGER_TABLE}"]));
if (config.provider !== "hubspot" || config.table !== "xheal-newsletter-submissions") throw new Error("Bootstrap the newsletter stack before deploying the website");
const artifact = await packageNewsletter();
const version = JSON.parse(aws(["lambda", "update-function-code", "--function-name", name, "--zip-file", `fileb://${artifact.zip}`, "--publish", "--query", "Version"]));
aws(["lambda", "wait", "function-updated-v2", "--function-name", name]);
aws(["lambda", "update-alias", "--function-name", name, "--name", "live", "--function-version", version]);
console.log(`Newsletter Lambda live -> version ${version} (artifact ${artifact.sha})`);

// Non-sending probe: validation must reject before contacting HubSpot.
const response = await fetch("https://xheal.ai/api/newsletter", {
  method: "POST", headers: { "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(15000),
});
if (response.status !== 400 || (await response.json()).error !== "Invalid signup") throw new Error("Deployed newsletter API failed validation probe; stopping before website upload");
console.log("Newsletter API validation probe passed; no contact or email created.");
