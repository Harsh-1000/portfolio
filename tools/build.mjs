// Build: node tools/build.mjs  ->  dist/
// - copies only public files (never server/, tests/, node_modules/)
// - pre-renders sections/*.html into index.html so crawlers and AI scrapers see the real text without running JS
// - fills %SITE_URL%, %LASTMOD%, %CONTACT_EMAIL% (read from config/site.config.js)
// - writes one real page per section address (/skills, /experience ...) with its own title, description and canonical link,
//   and generates sitemap.xml for those addresses from the same list
// - refuses to build if a section file has unbalanced <div> tags (one stray </div> once cut the sticky header in half)
// SITE_URL env var = the live address, e.g. https://harshwithai.com.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(fileURLToPath(new URL("..", import.meta.url))), out = path.join(root, "dist");
const SITE_URL = (process.env.SITE_URL || "https://harshwithai.com").replace(/\/+$/, "");
const cfg = fs.readFileSync(path.join(root, "config/site.config.js"), "utf8");
const SITE = new Function("window", cfg + "; return window.SITE_CONFIG;")({});
const CONTACT_EMAIL = SITE.email;
if (!CONTACT_EMAIL) throw new Error("email not found in config/site.config.js");
const LASTMOD = new Date().toISOString().slice(0, 10);
const fill = s => s.replaceAll("%SITE_URL%", SITE_URL).replaceAll("%CONTACT_EMAIL%", CONTACT_EMAIL).replaceAll("%LASTMOD%", LASTMOD);
const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// every section file must open and close the same number of <div>s
for (const f of fs.readdirSync(path.join(root, "sections"))) {
  const t = fs.readFileSync(path.join(root, "sections", f), "utf8");
  const open = (t.match(/<div\b/g) || []).length, close = (t.match(/<\/div>/g) || []).length;
  if (open !== close) throw new Error(`sections/${f}: ${open} <div> but ${close} </div>`);
}

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const d of ["assets", "config", "css", "data", "js", "resume", "sections", "theme"]) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "_headers"]) {
  let s = fs.readFileSync(path.join(root, f), "utf8");
  if (f === "index.html") s = s.replace(/<div([^>]*?) data-include="([^"]+)"([^>]*)><\/div>/g, (_, a, file, b) => `<div${a}${b}>${fs.readFileSync(path.join(root, file), "utf8")}</div>`);
  if (f === "sitemap.xml") s = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    SITE.sections.map((x, i) => `  <url><loc>%SITE_URL%${x.path === "/" ? "/" : x.path}</loc><lastmod>%LASTMOD%</lastmod><changefreq>monthly</changefreq><priority>${i ? "0.7" : "1.0"}</priority></url>`).join("\n") + "\n</urlset>\n";
  fs.writeFileSync(path.join(out, f), fill(s));
}
fs.copyFileSync(path.join(root, "favicon.ico"), path.join(out, "favicon.ico"));

// one page per section address
const home = fs.readFileSync(path.join(out, "index.html"), "utf8");
const set = (html, re, rep) => { if (!re.test(html)) throw new Error("template tag missing: " + re); return html.replace(re, rep); };
for (const sec of SITE.sections.filter(x => x.path !== "/")) {
  let h = home;
  const url = `${SITE_URL}${sec.path}`;
  h = set(h, /<title>.*?<\/title>/, `<title>${attr(sec.title)}</title>`);
  h = set(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${attr(sec.description)}">`);
  h = set(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  h = set(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  for (const k of ["og:title", "twitter:title"]) h = set(h, new RegExp(`<meta (property|name)="${k}" content="[^"]*">`), `<meta $1="${k}" content="${attr(sec.title)}">`);
  for (const k of ["og:description", "twitter:description"]) h = set(h, new RegExp(`<meta (property|name)="${k}" content="[^"]*">`), `<meta $1="${k}" content="${attr(sec.description)}">`);
  fs.writeFileSync(path.join(out, sec.path.slice(1) + ".html"), h); // skills.html is served at /skills (Pages strips the .html)
}

const left = fs.readFileSync(path.join(out, "index.html"), "utf8").match(/data-include=|%[A-Z_]+%/g);
if (left) throw new Error("unfilled placeholders in dist/index.html: " + [...new Set(left)]);
console.log("built dist/ with", SITE.sections.length, "addresses:", SITE.sections.map(x => x.path).join(" "));
