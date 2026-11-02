import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { renderUrlRouter } from "../../../scripts/url-router.mjs";

async function load(mode) {
  return vm.runInContext(`${await renderUrlRouter(mode)}\nhandler;`, vm.createContext({}));
}

const handlers = { minimal: await load("minimal"), full: await load("full") };

function request(uri, { host = "xheal.ai", querystring = {} } = {}) {
  return {
    uri,
    headers: { host: { value: host } },
    querystring,
  };
}

function route(uri, options, mode = "minimal") {
  const viewerRequest = request(uri, options);
  return {
    input: viewerRequest,
    output: handlers[mode]({ request: viewerRequest }),
  };
}

test("maps public pages to exported locale objects", () => {
  assert.equal(route("/").output.uri, "/en.html");
  assert.equal(route("/about").output.uri, "/en/about.html");
  assert.equal(route("/professionals").output.uri, "/en/professionals.html");
  assert.equal(route("/smart-devices").output.uri, "/en/smart-devices.html");
});

test("maps Next client-navigation payloads", () => {
  assert.equal(route("/index.txt").output.uri, "/en.txt");
  assert.equal(route("/about.txt").output.uri, "/en/about.txt");
  assert.equal(route("/professionals.txt").output.uri, "/en/professionals.txt");
});

test("leaves public files and Next assets unchanged", () => {
  for (const uri of [
    "/robots.txt",
    "/llms.txt",
    "/llms-full.txt",
    "/sitemap.xml",
    "/google9d80d9bffb68e2b1.html",
    "/images/logo.svg",
    "/_next/static/app.js",
    "/.well-known/security.txt",
  ]) {
    assert.equal(route(uri).output.uri, uri);
  }
});

test("leaves paths owned by non-S3 origins unchanged", () => {
  assert.equal(route("/api/preorder").output.uri, "/api/preorder");
});

test("preserves query objects during internal rewrites", () => {
  const querystring = { utm_source: { value: "deploy" } };
  const result = route("/about", { querystring });

  assert.equal(result.output.uri, "/en/about.html");
  assert.equal(result.output.querystring, querystring);
});

test("canonicalizes locale, trailing slash, and physical export URLs", () => {
  assert.equal(route("/en").output.headers.location.value, "/");
  assert.equal(route("/en/about").output.headers.location.value, "/about");
  assert.equal(route("/about/").output.headers.location.value, "/about");
  assert.equal(route("/en/about.html").output.headers.location.value, "/about");
});

test("preserves duplicate query values on redirects", () => {
  const result = route("/en/about", {
    querystring: {
      campaign: {
        value: "one",
        multiValue: [{ value: "one" }, { value: "two" }],
      },
      empty: { value: "" },
    },
  });

  assert.equal(
    result.output.headers.location.value,
    "/about?campaign=one&campaign=two&empty=",
  );
});

test("redirects the error document away from an indexable 200", () => {
  for (const uri of ["/404.html", "/404", "/404/", "/en/404.html", "/en/404"]) {
    const result = route(uri);
    assert.equal(result.output.statusCode, 308, uri);
    assert.equal(result.output.headers.location.value, "/", uri);
  }

  for (const uri of ["/bg/404.html", "/bg/404", "/bg/404/"]) {
    const result = route(uri);
    assert.equal(result.output.statusCode, 308, uri);
    assert.equal(result.output.headers.location.value, "/", uri);
  }
});

test("preserves the query string on error-document redirects", () => {
  const result = route("/404.html", {
    querystring: { from: { value: "crawler" } },
  });

  assert.equal(result.output.headers.location.value, "/?from=crawler");
});

test("does not mistake real routes for the error document", () => {
  assert.equal(route("/blog/404-errors").output.uri, "/en/blog/404-errors.html");
  assert.equal(route("/404-not-found").output.uri, "/en/404-not-found.html");
});

test("redirects the historical blog route", () => {
  const result = route("/blog/how-xheal-guided-me-to-the-right-lab-tests", {
    querystring: { source: { value: "email" } },
  });

  assert.equal(result.output.statusCode, 308);
  assert.equal(
    result.output.headers.location.value,
    "/blog/how-to-know-which-lab-tests-to-order?source=email",
  );
});

test("redirects retired Bulgarian URLs to English without losing queries", () => {
  for (const [source, destination] of [
    ["/bg", "/"],
    ["/bg/", "/"],
    ["/bg.html", "/"],
    ["/bg/about/", "/about"],
    ["/bg/professionals.html", "/professionals"],
    ["/bg/guides/getting-started/welcome", "/guides/getting-started/welcome"],
    ["/bg/blog/how-xheal-guided-me-to-the-right-lab-tests", "/blog/how-to-know-which-lab-tests-to-order"],
    ["/bg/about.txt", "/about.txt"],
  ]) {
    const result = route(source, { querystring: { source: { value: "old-link" } } });
    assert.equal(result.output.statusCode, 308, source);
    assert.equal(result.output.headers.location.value, `${destination}?source=old-link`, source);
  }
});

test("redirects www to the canonical apex domain", () => {
  const result = route("/about", {
    host: "www.xheal.ai",
    querystring: { source: { value: "email" } },
  });

  assert.equal(result.output.statusCode, 308);
  assert.equal(
    result.output.headers.location.value,
    "https://xheal.ai/about?source=email",
  );
});

// Follows viewer-request redirects, as a browser would, to the final location.
function follow(uri, mode) {
  for (let hops = 0; hops < 4; hops += 1) {
    const output = route(uri, {}, mode).output;
    if (output.statusCode !== 308 && output.statusCode !== 307) return uri;
    uri = output.headers.location.value;
  }
  throw new Error(`redirect loop from ${uri}`);
}

test("retired provider guides redirect to the practice page in both modes", () => {
  for (const mode of ["minimal", "full"]) {
    for (const uri of ["/professionals/guides", "/professionals/guides/", "/professionals/guides/patients/sharing-and-access", "/en/professionals/guides.html", "/bg/professionals/guides/getting-started/welcome"]) {
      assert.equal(follow(uri, mode), "/professionals", `${mode} ${uri}`);
    }
  }
  const result = route("/professionals/guides/getting-started/welcome", { querystring: { source: { value: "old-link" } } }, "full");
  assert.equal(result.output.statusCode, 308);
  assert.equal(result.output.headers.location.value, "/professionals?source=old-link");
});

test("the minimal provider site redirects feature pages and the launch article; the full site serves them", () => {
  const minimal = route("/professionals/xheal-ai", { querystring: { ref: { value: "nav" } } });
  // Temporary: switching back to the full site restores the page.
  assert.equal(minimal.output.statusCode, 307);
  assert.equal(minimal.output.headers.location.value, "/professionals?ref=nav");
  assert.equal(route("/professionals/xheal-ai", {}, "full").output.uri, "/en/professionals/xheal-ai.html");
  assert.equal(follow("/blog/xheal-provider-workspace", "minimal"), "/professionals");
  assert.equal(route("/blog/xheal-provider-workspace", {}, "full").output.uri, "/en/blog/xheal-provider-workspace.html");

  for (const mode of ["minimal", "full"]) {
    assert.equal(route("/professionals", {}, mode).output.uri, "/en/professionals.html", mode);
    assert.equal(route("/professionals.txt", {}, mode).output.uri, "/en/professionals.txt", mode);
    // Segment payloads for /professionals itself are never redirected.
    assert.equal(route("/professionals/__next._tree.txt", {}, mode).output.uri, "/en/professionals/__next._tree.txt", mode);
  }
  assert.equal(route("/professionals-other").output.uri, "/en/professionals-other.html");
});

test("the rendered router only differs in the provider flag", async () => {
  const [minimal, full] = await Promise.all([renderUrlRouter("minimal"), renderUrlRouter("full")]);
  assert.match(minimal, /^var PROVIDER_SHOWCASE = false;$/m);
  assert.match(full, /^var PROVIDER_SHOWCASE = true;$/m);
  assert.equal(full.replace("PROVIDER_SHOWCASE = true;", "PROVIDER_SHOWCASE = false;"), minimal);
  await assert.rejects(renderUrlRouter("everything"), /PROVIDER_SITE_MODE/);
});
