import { cp, mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

export async function packageNewsletter() {
  const directory = await mkdtemp(path.join(tmpdir(), "xheal-newsletter-release-"));
  const source = path.resolve("infra/aws/lambda/newsletter");
  for (const file of ["index.mjs", "hubspot.mjs", "dynamo-ledger.mjs", "package.json", "node_modules"]) {
    await cp(path.join(source, file), path.join(directory, file), { recursive: true });
  }
  const zip = path.join(directory, "newsletter.zip");
  execFileSync("zip", ["-qr", zip, "index.mjs", "hubspot.mjs", "dynamo-ledger.mjs", "package.json", "node_modules"], { cwd: directory });
  const sha = createHash("sha256").update(await readFile(zip)).digest("hex");
  return { zip, sha };
}
