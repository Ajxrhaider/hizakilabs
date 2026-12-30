# Hizaki Labs website

The public site is static HTML, CSS and JavaScript. GitHub Pages publishes it; the optional Node/Express server serves the same pages and a separate contact API. Voix ERP is **not integrated** into this repository.

## Develop and test

Install Node.js 24.15 or newer (including npm), then open a terminal in the repository folder:

```sh
cd /path/to/hizakilabs     # replace with your checkout path
npm ci                     # install the locked dependencies; run again after they change
npm start                  # leave this terminal running
```

Open **http://localhost:3000/** on the same computer. Press **Ctrl+C** in the terminal to stop the server. On Windows, use `cd C:\path\to\hizakilabs` in PowerShell instead. If port 3000 is occupied, set `PORT` before starting, for example `PORT=3001 npm start` on macOS/Linux or `$env:PORT=3001; npm start` in PowerShell. The server listens on all network interfaces, so other devices on the same network may be able to access it; use a trusted network or a firewall.

The site can be viewed without Firebase credentials. Its homepage contact form uses the configured external Formspree endpoint, so submitting it may send a real message. The separate Node API requires Firestore configuration to save messages; without it, it reports storage unavailable rather than pretending to succeed.

To run checks from the same folder:

```sh
npm test                   # server, catalog and DOM tests
npm run test:browser       # Chromium responsive and no-JavaScript smoke tests
npm audit
```

The browser suite uses the Linux Chromium binary bundled by `@sparticuz/chromium`; Linux systems need its standard shared libraries, including NSS and NSPR. It blocks third-party requests and does not verify external links, Formspree delivery, screen readers or every page.

The project catalog lives in `js/projects.js`. Search matches every entered word across the project name, slug, URL and description, regardless of order. After editing its entries, regenerate the static no-JavaScript fallback and CSS:

```sh
npm run build:catalog
npm run build:css
```

Commit `index.html` and `styles/tailwind.css` when their generated content changes. CI regenerates both and checks for drift. The homepage uses a checked-in Tailwind 3 stylesheet, so its layout is not dependent on the Tailwind CDN. Fonts, icons and some other pages still use external resources. Serve the site over HTTP rather than opening `index.html` directly: browser module security may prevent the catalog loading from a `file:` URL. The portfolio and selected works share one catalog; domain-only project labels and most domain-to-repository associations remain unverified. Supplied repositories are listed separately until matches are confirmed.

## Contact and deployment

The GitHub Pages workflow builds and publishes only the explicit public-file allowlist from `scripts/build-test-site.js`; it does not publish the repository checkout. Run `npm run build:production-site` to inspect that package before deploying, and add new public assets to the allowlist deliberately. The optional Node server uses the same allowlist and does not expose unrelated files in the images or source directories. Legacy files outside the allowlist are not published by this workflow.

The homepage uses its existing Formspree form. The separate `/api/submit-form` endpoint stores submissions in Firestore only when `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` are configured; see `.env.example`. It returns an error when storage is unavailable. `/api/send-email` is not implemented and returns 501. Deploy the API behind a reverse proxy with TLS and rate limiting before exposing it publicly. GitHub Pages serves static files only and does not run the API. Never publish credentials or private archives.

## ERP integration status

[Voix ERP](https://github.com/Ajxrhaider/voix-erp) is a separate React/Express/SQLite application. Its production setup needs a persistent database, private secrets, administrator provisioning, TLS, backups and access-control verification. Its sample configuration enables a test-data reset in development; explicitly disable that on any real-data instance. Do not connect a production CRM until its deployment and security boundaries have been reviewed and tested. See `docs/upgrade-plan.md` for the current audit and outstanding work.

The optional contact API applies a per-process limit of 20 requests per 15 minutes per peer address, including invalid attempts. It is not a distributed limiter and does not trust forwarded client addresses; a reverse proxy may cause visitors to share one bucket. Configure a correctly scoped shared limiter at the proxy before public deployment. The browser form posts directly to Formspree and is not covered by this API limiter. If the form request times out, delivery is uncertain and visitors are advised to check before retrying. If a visitor edits the form while a submission is pending, those edits are kept as an unsent draft after the earlier submission succeeds.

The legal pages keep their navigation available at narrow widths and without JavaScript. The optional server permits only GET and HEAD for public static pages. Tailwind remains on v3 because v4 requires a separate build/configuration migration.

## Test hosting deployment

An opt-in GitHub Actions workflow can publish a curated static copy to the separate AfeesHost test subdomain. It is disabled until SSH and safety settings are configured; see [test deployment setup](docs/afeeshost-test-deployment.md).

For manual cPanel Git deployments to the separate staging site, see [cPanel Git test deployment](docs/cpanel-git-test-deployment.md).

## Vercel deployment

`vercel.json` builds `build/vercel` using the same curated allowlist as the other static deployments. Production retains the Formspree form; preview and other environments use the test package with the form disabled, a noindex homepage and a disallowing robots.txt. These crawl directives are not access controls. These are static sites and do not run the optional Node API. A successful build does not delete historical Vercel deployments or files on a separate host; review public URLs and hosting access separately.
