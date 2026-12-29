# iziker-website

iziker.com: the studio website (branding, motion websites, workflow automation, systems)

**Live:** https://iziker.com (Cloudflare Worker, settings in `wrangler.jsonc`)

## Structure
- `tools/build.mjs`: **edit here.** All text, prices, services and projects. Run `node tools/build.mjs` to rebuild the pages
- `tools/service-pages.mjs`: text of the service pages (`/services/workflow-automation/` and so on)
- `docs/seo.md`: which page answers which search, and what to do outside the website
- `tools/legal/`: text of the impresszum, privacy and cookies pages
- `site/`: everything that gets published. The HTML is generated; `css/`, `js/`, `img/`, `films/` are edited directly
  - `js/wall.js`: hero background, a wall of switches that draws pictures (made with `tools/pictures.html`)
  - `js/site.js`: header, prices, moving banner, demos, contact form and the reactive footer
  - `js/motion.js`: section changes, buttons, links, pictures and the page change curtain
  - `js/backgrounds.js`: the animated background of every section
  - `js/portfolio.js`: the ball of screenshots and the sliding strips on the work page
  - `js/systems.js`: the systems board that follows the cursor or a finger
- `worker/index.js`: serves the site and emails the contact form (`POST /api/contact`)
- `.github/`: CI/CD workflows, Dependabot and the pull request template

Preview: double-click `preview.command`. Do not open `site/index.html` directly: without a web server it has no styling. With the contact form: `npx wrangler dev`.

After changing `css/` or `js/`, run `node tools/build.mjs`: the version in the page links changes by itself, so visitors get the new files.

**Screenshots** need a small copy next to the original, or the build stops:
`npx sharp-cli -i site/img/work/NAME-1.webp -o 'site/img/work/{name}-s.webp' -f webp -q 78 resize 720` (use `320` for phone shots, `-m` and `-m2`).

## Handling many visitors
- Pages, images and scripts are static files served from Cloudflare's cache. They do not run the Worker.
- The contact form stores each message in the queue `iziker-contact` and answers at once. Failed emails are retried for about 10 hours, then moved to `iziker-contact-failed`, where nothing reads them: check it in the Cloudflare dashboard under Queues.
- One visitor can send about 5 messages a minute. Bodies over 64 KB are refused.
- There is no database. If one is added: load related rows in one query, index every column used to filter or sort, select only the columns shown, page long lists, cache public reads, and connect through a pool (Hyperdrive for Postgres).
- Load test a local copy, never the live site: `npx wrangler dev`, then `npx autocannon -c 50 -d 10 http://localhost:8787/`.

## Prices
Set in `P` at the top of `tools/build.mjs`, in euro and forint. Forint amounts are rounded, not converted live.

## Being found
The build writes `sitemap.xml`, `llms.txt` and `pricing.md`, and stops when a title or description is too long for Google. After publishing new pages, run `node tools/indexnow.mjs` to tell Bing and the other IndexNow search engines. Google finds them through the sitemap in Search Console.

## Publishing
Every merge into `main` runs CI, then `.github/workflows/deploy.yml` publishes to Cloudflare. It needs two repo secrets:
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Token: the "Edit Cloudflare Workers" template plus Account > Queues > Edit.

## Branches
`main` is production, `develop` is integration, and every change starts on its own `feature/…` or `fix/…` branch.
See [CONTRIBUTING.md](CONTRIBUTING.md).
