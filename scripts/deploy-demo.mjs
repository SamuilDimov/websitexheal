import { execFileSync } from "node:child_process";
import { packageDemo } from "./package-demo.mjs";

const name = "xheal-website-demo";
function aws(args) {
  return execFileSync("aws", [...args, "--region", "eu-central-1", "--output", "json"], { encoding: "utf8" });
}
if (JSON.parse(aws(["sts", "get-caller-identity"])).Account !== "569380617479") throw new Error("Unexpected AWS deployment account");
// Query only non-secret configuration.
const config = JSON.parse(aws(["lambda", "get-function-configuration", "--function-name", name, "--query",
  "{provider:Environment.Variables.DEMO_PROVIDER,table:Environment.Variables.DEMO_LEDGER_TABLE}",
]));
if (config.provider !== "ses" || config.table !== "xheal-demo-requests") throw new Error("Bootstrap the demo email service before deploying the website");
const artifact = await packageDemo();
const version = JSON.parse(aws(["lambda", "update-function-code", "--function-name", name, "--zip-file", `fileb://${artifact.zip}`, "--publish", "--query", "Version"]));
aws(["lambda", "wait", "function-updated-v2", "--function-name", name]);
aws(["lambda", "update-alias", "--function-name", name, "--name", "live", "--function-version", version]);
console.log(`Demo Lambda live -> version ${version} (artifact ${artifact.sha})`);

// Validation rejects this probe before any email can be sent.
const response = await fetch("https://xheal.ai/api/demo", {
  method: "POST", headers: { "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(15000),
});
if (response.status !== 400 || (await response.json()).error !== "Invalid demo request") throw new Error("Deployed demo API failed its validation probe");
console.log("Demo API validation probe passed");
