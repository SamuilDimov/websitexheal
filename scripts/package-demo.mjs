import { cp, mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

export async function packageDemo() {
  const directory = await mkdtemp(path.join(tmpdir(), "xheal-demo-release-"));
  const files = ["index.mjs", "ses.mjs", "dynamo-ledger.mjs", "package.json", "node_modules"];
  for (const file of files) await cp(path.resolve("infra/aws/lambda/demo", file), path.join(directory, file), { recursive: true });
  const zip = path.join(directory, "demo.zip");
  execFileSync("zip", ["-qr", zip, ...files], { cwd: directory });
  const sha = createHash("sha256").update(await readFile(zip)).digest("hex");
  return { zip, sha };
}
