// The Zinn® Deploy starter for Node.js. No packages to install: this file is the whole server.
//
//   text.json          the words on the page, one block per language
//   public/style.css   how it looks
//   server.js          what it does (add your own addresses in `routes`)
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const TEXT = JSON.parse(read("./text.json"));
const CSS = read("./public/style.css");
const RIGHT_TO_LEFT = new Set(["ar", "fa", "he", "ps", "ur"]);

const LINKS = {
  copy: "https://github.com/Zinn-Digital/deploy-starter-node/fork",
  dashboard: "https://app.zinndigital.com/deploy",
  help: "https://zinndeploy.com/docs",
};

const HEADERS = {
  "content-security-policy":
    "default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
};

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/** The visitor's language, from what the browser asks for. English when we have no match. */
export function language(acceptLanguage = "") {
  const wanted = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...rest] = part.trim().split(";");
      const q = rest.map((r) => /^\s*q=([\d.]+)/.exec(r)?.[1]).find(Boolean);
      return { tag: tag.trim(), q: q === undefined ? 1 : Number(q) };
    })
    .filter(({ tag, q }) => tag && q > 0)
    .sort((a, b) => b.q - a.q);
  const known = Object.keys(TEXT);
  for (const { tag } of wanted) {
    const lower = tag.toLowerCase();
    const base = lower.split("-")[0];
    const names = [lower];
    if (base === "pt") names.push(lower === "pt" || lower === "pt-br" ? "pt-br" : "pt-pt");
    if (base === "tl") names.push("fil");
    names.push(base);
    for (const name of names) {
      const found = known.find((k) => k.toLowerCase() === name);
      if (found) return found;
    }
  }
  return "en";
}

/** The page itself. Make it yours. */
export function page(lang) {
  const t = Object.fromEntries(Object.entries(TEXT[lang]).map(([k, v]) => [k, escape(v)]));
  return `<!doctype html>
<html lang="${lang}" dir="${RIGHT_TO_LEFT.has(lang) ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${t.title}</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main>
<p class="live"><span aria-hidden="true"></span>${t.live}</p>
<h1>${t.title}</h1>
<p class="lead">${t.lead}</p>
<ol>
<li><h2>${t.step1Title}</h2><p>${t.step1Body}</p></li>
<li><h2>${t.step2Title}</h2><p>${t.step2Body}</p></li>
<li><h2>${t.step3Title}</h2><p>${t.step3Body}</p></li>
</ol>
<p class="actions"><a class="main" href="${LINKS.copy}">${t.copy}</a>
<a href="${LINKS.dashboard}">${t.dashboard}</a></p>
<p class="own">${t.own}</p>
</main>
<footer><a href="${LINKS.help}">${t.help}</a></footer>
</body>
</html>
`;
}

const send = (res, status, type, body, extra = {}) =>
  res.writeHead(status, { ...HEADERS, "content-type": type, ...extra }).end(body);

const routes = {
  "/": (req, res) =>
    send(res, 200, "text/html; charset=utf-8", page(language(req.headers["accept-language"])), {
      "cache-control": "no-store",
      vary: "accept-language",
    }),
  "/style.css": (_req, res) => send(res, 200, "text/css; charset=utf-8", CSS),
  "/healthz": (_req, res) => send(res, 200, "text/plain; charset=utf-8", "ok\n"),
};

export const server = createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "text/plain; charset=utf-8", "Method not allowed\n", {
      allow: "GET, HEAD",
    });
  }
  const route = routes[req.url.split("?")[0]];
  return Object.hasOwn(routes, req.url.split("?")[0])
    ? route(req, res)
    : send(res, 404, "text/plain; charset=utf-8", "Not found\n");
});

// Started with `npm start` (not when the tests import this file).
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const port = Number(process.env.PORT || 8080);
  server.listen(port, () => console.log(`Listening on port ${port}`));
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}
