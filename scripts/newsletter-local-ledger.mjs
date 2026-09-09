import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Persistent, single-process local analogue of DynamoDB's conditional writes.
export function createLocalLedger(file) {
  let pending = Promise.resolve();
  function transaction(fn) {
    const result = pending.then(async () => {
      let data;
      try { data = JSON.parse(await readFile(file, "utf8")); }
      catch (error) { if (error.code !== "ENOENT") throw error; data = {}; }
      const value = fn(data);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 });
      await rename(`${file}.tmp`, file);
      return value;
    });
    pending = result.catch(() => {});
    return result;
  }
  function owned(data, key, owner) {
    if (data[key]?.owner !== owner || data[key]?.status !== "SUBMITTING") throw new Error("Claim no longer owned");
  }
  return {
    claim: (key, owner) => transaction(data => {
      if (data[key]) return data[key].status;
      data[key] = { owner, status: "SUBMITTING" };
      return "CLAIMED";
    }),
    accept: (key, owner) => transaction(data => { owned(data, key, owner); data[key].status = "ACCEPTED"; }),
    unknown: (key, owner) => transaction(data => { owned(data, key, owner); data[key].status = "UNKNOWN"; }),
    release: (key, owner) => transaction(data => { owned(data, key, owner); delete data[key]; }),
  };
}
