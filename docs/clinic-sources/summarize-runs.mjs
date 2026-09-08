// Read a saved `monid runs list --json` response. No new paid calls.
import { readFile, writeFile } from "node:fs/promises";

if (!process.argv[2]) throw new Error("Pass a saved Monid runs-list JSON file.");
const { items } = JSON.parse(await readFile(process.argv[2], "utf8"));
const runs = items.filter((run) => run.createdAt >= "2026-09-07T21:29:31.000Z" && run.createdAt <= "2026-09-07T21:31:33.000Z")
  .map(({ runId, provider, endpoint, status, cost, resultCount, createdAt, completedAt }) => ({ runId, provider, endpoint, status, cost, resultCount, createdAt, completedAt }));
if (runs.length !== 21 || runs.some((run) => run.status !== "COMPLETED")) throw new Error("Incomplete clinic-research run ledger.");
const summary = { runs: runs.length, cost_usd: Number(runs.reduce((sum, run) => sum + run.cost.value, 0).toFixed(5)), by_endpoint: {} };
for (const run of runs) { const key = run.provider + run.endpoint; summary.by_endpoint[key] = (summary.by_endpoint[key] ?? 0) + 1; }
await writeFile(new URL("monid-run-ledger.json", import.meta.url), JSON.stringify({ summary, runs }, null, 2) + "\n");
console.log(summary);
