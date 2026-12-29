# iziker-website

iziker.com: the studio website (branding, motion websites, workflow automation, systems)

**Live:** https://iziker.com (Cloudflare Worker, settings in `wrangler.jsonc`)

## Structure
- `tools/build.mjs`: **edit here.** All text, prices, services and projects. Run `node tools/build.mjs` to rebuild the pages
- `tools/legal/`: text of the impresszum, privacy and cookies pages
- `site/`: everything that gets published. The HTML is generated; `css/`, `js/`, `img/`, `films/` are edited directly
  - `js/wall.js`: hero background, a wall of switches that draws pictures
  - `js/site.js`: header, prices, moving banner, demos, contact form and the reactive footer
- `worker/index.js`: serves the site and emails the contact form (`POST /api/contact`)
- `.github/`: CI/CD workflows, Dependabot and the pull request template

Preview: `python3 -m http.server -d site 8000`, then open http://localhost:8000. With the contact form: `npx wrangler dev`.

After changing `css/` or `js/`, raise `V` in `tools/build.mjs` so visitors get the new files.

## Prices
Set in `P` at the top of `tools/build.mjs`, in euro and forint. Forint amounts are rounded, not converted live.

## Publishing
Every merge into `main` runs CI, then `.github/workflows/deploy.yml` publishes to Cloudflare. It needs two repo secrets:
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## Branches
`main` is production, `develop` is integration, and every change starts on its own `feature/…` or `fix/…` branch.
See [CONTRIBUTING.md](CONTRIBUTING.md).
