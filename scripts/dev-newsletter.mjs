import http from "node:http";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { createNewsletterHandler } from "../infra/aws/lambda/newsletter/index.mjs";
import { createLocalStore } from "./newsletter-local-store.mjs";
import { createLocalLedger } from "./newsletter-local-ledger.mjs";
import { createLocalNewsletterProvider } from "./newsletter-local-provider.mjs";

const port = Number(process.env.NEWSLETTER_LOCAL_PORT ?? 3105);
const nextPort = port + 1;
const originToken = randomUUID();
const store = createLocalStore(resolve(".local/newsletter/preview.json"));
const live = process.argv.includes("--live");
const ledger = createLocalLedger(resolve(live ? ".local/newsletter/hubspot-live-test-ledger.json" : ".local/newsletter/hubspot-ledger.json"));
const provider = createLocalNewsletterProvider({ live, testEmail: process.env.NEWSLETTER_TEST_EMAIL, ledger, store });
const submit = createNewsletterHandler({ originToken, localPreview: !live, submit: provider.submit });
const next = spawn(process.execPath, ["scripts/serve-static-export.mjs"], {
  stdio: "inherit", env: { ...process.env, HOST: "127.0.0.1", PORT: String(nextPort) },
});

const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, `http://127.0.0.1:${port}`).pathname;
  if (path === "/__newsletter-mode") {
    if (req.method !== "GET") { res.writeHead(405); res.end(); return; }
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ mode: provider.mode, testEmail: provider.testEmail }));
    return;
  }
  if (path === "/__newsletter-preview") {
    if (live) { res.writeHead(404); res.end("Live mode: inspect the contact and workflow in HubSpot."); return; }
    if (req.method !== "GET") { res.writeHead(405); res.end(); return; }
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify(await store.read(), null, 2));
    return;
  }
  if (path === "/api/newsletter") {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > 4096) { res.writeHead(413); res.end(); return; }
    }
    // Localhost-only browser protection; Lambda uses CloudFront's origin token.
    const origin = req.headers.origin;
    if (origin && ![`http://localhost:${port}`, `http://127.0.0.1:${port}`].includes(origin)) {
      res.writeHead(403); res.end(); return;
    }
    const result = await submit({ body, headers: { ...req.headers, "x-xheal-origin-token": originToken }, requestContext: { http: { method: req.method } } });
    res.writeHead(result.statusCode, result.headers); res.end(result.body); return;
  }
  const proxy = http.request({ hostname: "127.0.0.1", port: nextPort, path: req.url, method: req.method, headers: req.headers }, (upstream) => {
    res.writeHead(upstream.statusCode, upstream.headers); upstream.pipe(res);
  });
  proxy.on("error", () => { res.writeHead(503); res.end("Local static server is starting. Refresh shortly."); });
  req.pipe(proxy);
});
server.on("error", (error) => { console.error(error.message); next.kill(); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => console.log(live
  ? `Newsletter LIVE HUBSPOT: http://localhost:${port}/#sign-up\nTest recipient: ${provider.testEmail}\nSubmissions create/update real HubSpot contacts and trigger the welcome email. Prior accepted addresses are not resubmitted.`
  : `Newsletter LOCAL PREVIEW: http://localhost:${port}/#sign-up\nRecords: http://localhost:${port}/__newsletter-preview\nNo HubSpot/ERPNext connection or email sending. Use synthetic addresses.`));
function stop() { server.close(); next.kill(); }
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", () => server.close());
