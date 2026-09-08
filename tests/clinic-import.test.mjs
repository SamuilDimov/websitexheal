import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

const generator = fileURLToPath(new URL("../scripts/generate-clinic-data.mjs", import.meta.url));
const catalog = JSON.parse(await readFile(new URL("../src/data/clinics.json", import.meta.url), "utf8"));

async function sandbox(t) {
  const base = path.join(tmpdir(), "opencode");
  await mkdir(base, { recursive: true });
  const cwd = await mkdtemp(path.join(base, "xheal-clinic-import-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await mkdir(path.join(cwd, "src/data"), { recursive: true });
  const write = (name, data) => writeFile(path.join(cwd, name), JSON.stringify(data));
  const read = async (name) => JSON.parse(await readFile(path.join(cwd, name), "utf8"));
  await write("src/data/clinics.json", catalog);
  await write("src/data/clinic-connections.json", {});
  return { cwd, write, read, run: (batch = false) => spawnSync(process.execPath, [generator, ...(batch ? ["batch.json"] : [])], { cwd, encoding: "utf8" }) };
}

test("reviewed imports update a stable listing and keep full source records out of discovery shards", async (t) => {
  const s = await sandbox(t);
  const updated = { ...catalog[0], summary: "A reviewed listing summary for this import test." };
  await s.write("batch.json", [updated]);
  const result = s.run(true);
  assert.equal(result.status, 0, result.stderr);
  assert.equal((await s.read("src/data/clinics.json")).length, catalog.length);
  const shard = await s.read(`public/data/clinics/${updated.countrySlug}.json`);
  const listing = shard.find((clinic) => clinic.id === updated.id);
  assert.equal(listing.summary, updated.summary);
  assert.equal(listing.connection, null);
  assert.equal("sourceUrls" in listing, false);
  assert.equal((await s.read("public/data/clinics/index.json")).total, catalog.length);
});

test("invalid or ambiguous imports cannot overwrite existing listings or generated discovery data", async (t) => {
  const s = await sandbox(t);
  assert.equal(s.run().status, 0);
  const before = await s.read("public/data/clinics/united-kingdom.json");
  for (const [batch, error] of [
    [[{ ...catalog[0], slug: "silently-renamed" }], /Keep the stable slug/],
    [[{ ...catalog[0], id: "duplicate-location", slug: "duplicate-location" }], /Possible duplicate location/],
    [[{ ...catalog[0], coordinates: [NaN, 52] }], /Invalid coordinates/],
    [[{ ...catalog[0], sourceUrls: [] }], /Missing sources/],
    [[{ ...catalog[0], connection: { providerId: "unverified" } }], /Store connections separately/],
    [[{ ...catalog[0], credentials: [{ name: "Unverified claim" }] }], /Credentials need/],
    [[catalog[0], catalog[0]], /Duplicate ID within import/],
  ]) {
    await s.write("batch.json", batch);
    const result = s.run(true);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, error);
    assert.deepEqual(await s.read("src/data/clinics.json"), catalog);
    assert.deepEqual(await s.read("public/data/clinics/united-kingdom.json"), before);
  }
});

test("removing a region retires its shard and stale connection IDs block generation", async (t) => {
  const s = await sandbox(t);
  assert.equal(s.run().status, 0);
  const remaining = catalog.filter((clinic) => clinic.countrySlug !== "germany");
  await s.write("src/data/clinics.json", remaining);
  assert.equal(s.run().status, 0);
  assert.equal((await readdir(path.join(s.cwd, "public/data/clinics"))).includes("germany.json"), false);
  await s.write("src/data/clinic-connections.json", { retired: { providerId: "old-provider", checkedAt: "2026-01-01", validUntil: "2026-01-15" } });
  const result = s.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid connection identity/);
});
