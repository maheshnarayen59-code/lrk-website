#!/usr/bin/env node
/**
 * Minimal static preview server for the exported `out/` directory.
 *
 * Why this exists instead of `npx serve out`:
 * Next.js static export (App Router + trailingSlash) writes client-navigation
 * RSC payloads into nested folders such as
 *   out/catalogue/__next.catalogue/__PAGE__.txt
 * while the client requests
 *   /catalogue/__next.catalogue.__PAGE__.txt
 * Next's own server maps dotted segments to nested folders. Plain static hosts
 * 404 those requests and Next falls back to a full page load. This server
 * mirrors that mapping locally so client-side navigation can be previewed.
 *
 * Usage: node scripts/serve-export.mjs [port]
 *        PORT=3000 node scripts/serve-export.mjs
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
};

if (!fs.existsSync(OUT)) {
  console.error("No out/ directory found. Run `npm run build` first.");
  process.exit(1);
}

/** Resolve a URL pathname to a file inside OUT, or null. Never escapes OUT. */
function resolveFile(pathname) {
  let clean;
  try {
    clean = decodeURIComponent(pathname.split("?")[0]);
  } catch {
    return null; // malformed percent-encoding
  }
  const candidates = [];
  const pushed = new Set();
  const push = (rel) => {
    const abs = path.resolve(OUT, `.${rel.startsWith("/") ? rel : `/${rel}`}`);
    if (abs !== OUT && !abs.startsWith(OUT + path.sep)) return; // never escape out/
    if (pushed.has(abs)) return;
    pushed.add(abs);
    candidates.push(abs);
  };

  push(clean);

  // Map dotted RSC payload names to the nested files Next emits:
  //   /catalogue/__next.catalogue.__PAGE__.txt -> /catalogue/__next.catalogue/__PAGE__.txt
  //   /products/x/__next.products.$d$slug.__PAGE__.txt -> nested folder
  const segments = clean.split("/");
  const last = segments[segments.length - 1] ?? "";
  if (/^__next\..*\.txt$/.test(last)) {
    const parts = last.slice(0, -4).split("."); // __next.catalogue.__PAGE__ -> [__next, catalogue, __PAGE__]
    if (parts.length >= 3) {
      const [first, second, ...rest] = parts;
      const dir = `${first}.${second}`;
      const tail = rest.slice(0, -1);
      const file = rest[rest.length - 1];
      push([...segments.slice(0, -1), dir, ...tail, `${file}.txt`].join("/"));
    }
  }

  for (const abs of candidates) {
    let stat;
    try {
      stat = fs.statSync(abs);
    } catch {
      continue;
    }
    if (stat.isFile()) return { file: abs, status: 200 };
    if (stat.isDirectory()) {
      const index = path.join(abs, "index.html");
      if (fs.existsSync(index)) return { file: index, status: 200 };
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "content-type": "text/plain; charset=utf-8", allow: "GET, HEAD" });
    res.end("Method Not Allowed");
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");
  let found = resolveFile(url.pathname);

  // Allow extensionless URLs like /about -> /about/ (redirect for clean canonical).
  if (!found && !url.pathname.endsWith("/") && !path.extname(url.pathname)) {
    const withSlash = `${url.pathname}/${url.search}`;
    res.writeHead(308, { location: withSlash });
    res.end();
    return;
  }

  let status = 200;
  if (!found) {
    status = 404;
    const notFound = path.join(OUT, "404.html");
    found = fs.existsSync(notFound) ? { file: notFound, status: 404 } : null;
  }

  if (!found) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(found.file).toLowerCase();
  const type = MIME[ext] ?? "application/octet-stream";
  const stat = fs.statSync(found.file);
  const headers = {
    "content-type": type,
    "content-length": stat.size,
    "cache-control": found.file.includes(`${path.sep}_next${path.sep}`)
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  };
  if (ext === ".html" && status === 200) headers["x-content-type-options"] = "nosniff";

  res.writeHead(status, headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(found.file).pipe(res);
});

server.listen(PORT, () => {
  console.log(`LRK static preview: http://localhost:${PORT}/  (serving out/)`);
});
