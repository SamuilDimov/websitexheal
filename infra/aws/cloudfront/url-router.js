// Set per deployment from PROVIDER_SITE_MODE by scripts/url-router.mjs.
var PROVIDER_SHOWCASE = false;

var HISTORICAL_REDIRECTS = {
  "/blog/how-xheal-guided-me-to-the-right-lab-tests":
    "/blog/how-to-know-which-lab-tests-to-order",
  "/en/blog/how-xheal-guided-me-to-the-right-lab-tests":
    "/blog/how-to-know-which-lab-tests-to-order",
  "/bg/blog/how-xheal-guided-me-to-the-right-lab-tests":
    "/blog/how-to-know-which-lab-tests-to-order",
};

function querySuffix(querystring) {
  var parts = [];

  for (var key in querystring) {
    if (!Object.prototype.hasOwnProperty.call(querystring, key)) {
      continue;
    }

    var entry = querystring[key];
    var values = entry.multiValue || [entry];

    for (var index = 0; index < values.length; index += 1) {
      parts.push(
        encodeURIComponent(key) +
          "=" +
          encodeURIComponent(values[index].value || ""),
      );
    }
  }

  return parts.length ? "?" + parts.join("&") : "";
}

function redirect(location, temporary) {
  return {
    statusCode: temporary ? 307 : 308,
    statusDescription: temporary ? "Temporary Redirect" : "Permanent Redirect",
    headers: {
      location: { value: location },
      "cache-control": { value: "public, max-age=300" },
    },
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var query = querySuffix(request.querystring);
  var hostHeader = request.headers.host;
  var host = hostHeader ? hostHeader.value.toLowerCase() : "";

  if (host === "www.xheal.ai") {
    return redirect("https://xheal.ai" + uri + query);
  }

  if (uri.indexOf("/api/") === 0) {
    return request;
  }

  if (uri === "/google9d80d9bffb68e2b1.html") {
    return request;
  }

  var normalizedUri = uri.length > 1 ? uri.replace(/\/+$/, "") : uri;

  if (
    Object.prototype.hasOwnProperty.call(
      HISTORICAL_REDIRECTS,
      normalizedUri,
    )
  ) {
    return redirect(HISTORICAL_REDIRECTS[normalizedUri] + query);
  }

  // Provider guides moved to the provider web app for good.
  if (/^\/professionals\/guides(?:[/.]|$)/.test(normalizedUri)) {
    return redirect("/professionals" + query);
  }

  // Without the showcase, /professionals is the only practice page, so its
  // subpages and the Provider Workspace article land there. Temporary, since
  // switching back to the full site restores them. RSC payloads (.txt),
  // including /professionals' own segment files, use the static lookup below.
  if (
    !PROVIDER_SHOWCASE &&
    ((normalizedUri.indexOf("/professionals/") === 0 && !normalizedUri.endsWith(".txt")) ||
      /^\/blog\/xheal-provider-workspace(?:\.html)?$/.test(normalizedUri))
  ) {
    return redirect("/professionals" + query, true);
  }

  // The error document is an implementation detail of the static export.
  // CloudFront generates custom error responses on the origin-response path, so
  // this viewer-request redirect never runs for a genuine 404; it only affects
  // clients and crawlers that request the artifact directly. Redirecting them to
  // a real page keeps `/404.html` from being indexed as an HTTP 200.
  var errorDocument = normalizedUri.replace(/\.html$/, "");

  if (errorDocument === "/404" || errorDocument === "/en/404" || errorDocument === "/bg/404") {
    return redirect("/" + query);
  }

  // Retired Bulgarian URLs resolve to the corresponding English page.
  if (normalizedUri === "/bg" || normalizedUri === "/bg.html") {
    return redirect("/" + query);
  }

  if (normalizedUri === "/bg.txt") {
    return redirect("/en.txt" + query);
  }

  if (normalizedUri.indexOf("/bg/") === 0) {
    var englishUri = normalizedUri.slice(3).replace(/\.html$/, "");
    return redirect((englishUri === "/index" ? "/" : englishUri) + query);
  }

  if (normalizedUri === "/en") {
    return redirect("/" + query);
  }

  if (
    normalizedUri.indexOf("/en/") === 0 &&
    !normalizedUri.endsWith(".html")
  ) {
    return redirect(normalizedUri.slice(3) + query);
  }

  if (normalizedUri !== uri) {
    return redirect(normalizedUri + query);
  }

  if (uri === "/index.html" || uri === "/en.html") {
    return redirect("/" + query);
  }

  if (uri.endsWith(".html")) {
    var cleanUri = uri.slice(0, -5);

    if (cleanUri.indexOf("/en/") === 0) {
      cleanUri = cleanUri.slice(3);
    }

    return redirect((cleanUri || "/") + query);
  }

  if (uri.indexOf("/.well-known/") === 0) {
    return request;
  }

  if (uri.endsWith(".txt")) {
    if (
      uri === "/robots.txt" ||
      uri === "/llms.txt" ||
      uri === "/llms-full.txt" ||
      uri === "/404.txt"
    ) {
      return request;
    }

    if (uri === "/index.txt") {
      request.uri = "/en.txt";
      return request;
    }

    if (
      uri === "/en.txt" ||
      uri.indexOf("/en/") === 0
    ) {
      return request;
    }

    request.uri = "/en" + uri;
    return request;
  }

  if (/\.[^/]+$/.test(uri)) {
    return request;
  }

  if (uri === "/") {
    request.uri = "/en.html";
  } else {
    request.uri = "/en" + uri + ".html";
  }

  return request;
}
