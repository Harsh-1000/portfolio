// Build: node tools/build.mjs  ->  dist/
// - copies only public files (never server/, tests/, node_modules/)
// - pre-renders sections/*.html into index.html so crawlers and AI scrapers see the real text without running JS
// - fills %SITE_URL%, %LASTMOD%, %CONTACT_EMAIL% (read from config/site.config.js)
// SITE_URL env var = the live address, e.g. https://harshwithai.com.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(fileURLToPath(new URL("..", import.meta.url))), out = path.join(root, "dist");
const SITE_URL = (process.env.SITE_URL || "https://harshwithai.com").replace(/\/+$/, "");
const cfg = fs.readFileSync(path.join(root, "config/site.config.js"), "utf8");
const CONTACT_EMAIL = (cfg.match(/email:\s*"([^"]+)"/) || [])[1];
if (!CONTACT_EMAIL) throw new Error("email not found in config/site.config.js");
const fill = s => s.replaceAll("%SITE_URL%", SITE_URL).replaceAll("%CONTACT_EMAIL%", CONTACT_EMAIL).replaceAll("%LASTMOD%", new Date().toISOString().slice(0, 10));

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const d of ["assets", "config", "css", "data", "js", "resume", "sections", "theme"]) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "_headers"]) {
  let s = fs.readFileSync(path.join(root, f), "utf8");
  if (f === "index.html") s = s.replace(/<div([^>]*?) data-include="([^"]+)"([^>]*)><\/div>/g, (_, a, file, b) => `<div${a}${b}>${fs.readFileSync(path.join(root, file), "utf8")}</div>`);
  fs.writeFileSync(path.join(out, f), fill(s));
}
fs.copyFileSync(path.join(root, "favicon.ico"), path.join(out, "favicon.ico"));
const left = fs.readFileSync(path.join(out, "index.html"), "utf8").match(/data-include=|%[A-Z_]+%/g);
if (left) throw new Error("unfilled placeholders in dist/index.html: " + [...new Set(left)]);
console.log(`built dist/ for ${SITE_URL}`);
