import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Single-process local fixture store, not an ERPNext replacement or production DB.
export function createLocalStore(file, now = () => new Date()) {
  let pending = Promise.resolve();
  async function read() {
    try { return JSON.parse(await readFile(file, "utf8")); }
    catch (error) {
      if (error.code === "ENOENT") return { mode: "local-preview-no-email", contacts: {}, enrollments: {} };
      throw error;
    }
  }
  function submit(signup) {
    const job = pending.then(async () => {
      const data = await read();
      const id = createHash("sha256").update(signup.email).digest("hex");
      // Replays leave the original consent and enrollment untouched in this fixture.
      if (data.contacts[id]) return;
      const createdAt = now();
      data.contacts[id] = { ...signup, newsletterStatus: "opted-in", createdAt: createdAt.toISOString() };
      data.enrollments[id] = {
        contactId: id, sequence: "newsletter-welcome-v1", status: "preview-only",
        dueAt: new Date(createdAt.getTime() + 60_000).toISOString(),
        template: "Newsletter – Welcome", sendsEmail: false,
      };
      await mkdir(dirname(file), { recursive: true });
      await writeFile(`${file}.tmp`, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 });
      await rename(`${file}.tmp`, file);
    });
    pending = job.catch(() => {});
    return job;
  }
  return { submit, read };
}
