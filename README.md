# Harsh Sharma · portfolio (one scrolling site)

> © 2026 Harsh Sharma. All rights reserved. Proprietary design and code, see LICENSE. Do not copy or reuse.

Full explanation of everything (design, AI, database, mail, SEO, tests, CI/CD, Cloudflare): **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**

Run like production: `node tools/build.mjs && npx wrangler pages dev dist --port 8030`, open http://localhost:8030 (quick raw preview: `python3 -m http.server 8030`, but `/skills` style addresses need the first way)

Sections (each is its own file in `sections/`, loaded by `js/include.js`):
hero · terminal (big CRT) · projects (6 cards, scraping card shows a mini spider on hover) · agent workshop · journey · skills · proof hall (lanterns) · contact

```
theme/      colors.css (all colors), typography.css (fonts), art.css (scene animations), animations.css, base.css
css/        scene.css, work.css, kage.css (ninja + chat), resume.css
sections/   the page content, one file per section
config/     site.config.js (contact, resume), bot.config.js (plug in your embedding / small-model APIs)
data/       knowledge.js (what Kage may say), kage-lines.js (his personality), proof.js (lanterns)
js/         ninja.js (run/jump/hang), kage.js (chat), terminal.js, proof.js, workshop.js, work.js, scene.js, resume.js, bot/
tests/      node tests/bot.test.mjs  ·  node tests/ui.mjs (needs Chrome + the server running)
```
Ninja perches: add `data-perch` to any element (or `data-perch="text"` for a heading) and Kage can stand on it.

## Mail: `sudo hire harsh`
Visitors can email you from the terminal, the Kage chat (type `sudo hire harsh`) or the contact form. `server/server.js` sends it **from account A to account B with the visitor in CC** (Reply-To is the visitor).
```
npm install
cp server/.env.example server/.env     # SMTP_USER/SMTP_PASS = account A (Gmail app password), MAIL_TO = account B
npm start                              # serves the site AND /api/hire on http://localhost:8030
```
No server / no `.env`? The visitor's own mail app opens instead (mailto fallback), so nothing breaks on static hosting.
Limits: 3 mails per IP per 10 min, 40 per hour. The `server/` folder, `.env` and `package.json` are never served.

## Resume "ask about this line"
On desktop, text in the resume pop-up is selectable (`data/resume-text.js`, an invisible text layer over the image). Selecting shows an **Ask** icon that sends the line to Kage. After changing the resume PDF/JPG run `python3 tools/build-resume-text.py`.
