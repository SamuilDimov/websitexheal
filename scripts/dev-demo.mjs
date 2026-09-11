import http from "node:http";
import { spawn } from "node:child_process";
import { appendFile, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createDemoHandler, createProviderHandler, demoEmail, providerEmail, MAX_BODY_BYTES } from "../infra/aws/lambda/demo/index.mjs";

const port = Number(process.env.DEMO_LOCAL_PORT ?? 3110);
const staticPort = Number(process.env.DEMO_STATIC_PORT ?? port + 1);
const originToken = randomUUID();
const live = process.argv.includes("--live");
const submit = createDemoHandler({
  originToken,
  localPreview: true,
  submit: async details => {
    await mkdir(".local/demo", { recursive: true });
    await appendFile(".local/demo/requests.jsonl", `${JSON.stringify({ savedAt: new Date().toISOString(), ...demoEmail(details) })}\n`, { mode: 0o600 });
  },
});
const submitProvider = createProviderHandler({
  originToken,
  localPreview: true,
  submit: async details => {
    await mkdir(".local/providers", { recursive: true });
    await appendFile(".local/providers/requests.jsonl", `${JSON.stringify({ savedAt: new Date().toISOString(), ...providerEmail(details) })}\n`, { mode: 0o600 });
  },
});
const child = spawn(process.execPath, ["scripts/serve-static-export.mjs"], {
  stdio: "inherit", env: { ...process.env, HOST: "127.0.0.1", PORT: String(staticPort) },
});

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    if (url.pathname === "/api/demo" || url.pathname === "/api/provider-request") {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) { res.writeHead(413); res.end(); return; }
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks).toString("utf8");
      if (live) {
        const result = await fetch(`https://xheal.ai${url.pathname}`, {
          method: req.method, headers: { "content-type": req.headers["content-type"] ?? "" },
          ...(req.method !== "GET" && req.method !== "HEAD" ? { body } : {}), signal: AbortSignal.timeout(15000),
        });
        res.writeHead(result.status, { "content-type": result.headers.get("content-type") ?? "application/json", "cache-control": "no-store" });
        res.end(await result.text());
        return;
      }
      const result = await (url.pathname === "/api/provider-request" ? submitProvider : submit)({
        body,
        headers: { ...req.headers, "x-xheal-origin-token": originToken },
        requestContext: { http: { method: req.method } },
      });
      res.writeHead(result.statusCode, result.headers);
      res.end(result.body);
      return;
    }
    const proxy = http.request({ hostname: "127.0.0.1", port: staticPort, path: `${url.pathname}${url.search}`, method: req.method, headers: req.headers }, upstream => {
      res.writeHead(upstream.statusCode, upstream.headers);
      upstream.pipe(res);
    });
    proxy.on("error", () => { res.writeHead(502); res.end("Static preview unavailable"); });
    req.pipe(proxy);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end("Demo preview unavailable");
  }
});

function stop() { server.close(); child.kill(); }
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
child.on("exit", code => { server.close(); process.exitCode = code ?? 0; });
server.on("error", error => { console.error(error.message); child.kill(); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => {
  console.log(`Demo preview: http://127.0.0.1:${port}/professionals#book-demo`);
  console.log(`Provider requests: http://127.0.0.1:${port}/clinics/submit`);
  console.log(live ? "Live email delivery to support@xheal.ai." : "Local mode: requests are saved under .local/demo and .local/providers. No email is sent.");
});
