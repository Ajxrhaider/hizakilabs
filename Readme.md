# Hizaki Labs website

The public site is static HTML, CSS and JavaScript. GitHub Pages publishes it; the optional Node/Express server serves the same pages and a separate contact API. Voix ERP is **not integrated** into this repository.

## Develop and test

Use Node.js 24.15 or newer:

```sh
npm ci
npm start                  # http://localhost:3000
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

The GitHub Pages workflow builds and publishes only the explicit public-file allowlist from `scripts/build-test-site.js`; it does not publish the repository checkout. Run `npm run build:production-site` to inspect that package before deploying, and add new public assets to the allowlist deliberately. Legacy files outside the allowlist are not published by this workflow.

The homepage uses its existing Formspree form. The separate `/api/submit-form` endpoint stores submissions in Firestore only when `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` are configured; see `.env.example`. It returns an error when storage is unavailable. `/api/send-email` is not implemented and returns 501. Deploy the API behind a reverse proxy with TLS and rate limiting before exposing it publicly. GitHub Pages serves static files only and does not run the API. Never publish credentials or private archives.

## ERP integration status

[Voix ERP](https://github.com/Ajxrhaider/voix-erp) is a separate React/Express/SQLite application. Its production setup needs a persistent database, private secrets, administrator provisioning, TLS, backups and access-control verification. Its sample configuration enables a test-data reset in development; explicitly disable that on any real-data instance. Do not connect a production CRM until its deployment and security boundaries have been reviewed and tested. See `docs/upgrade-plan.md` for the current audit and outstanding work.

The optional contact API applies a per-process limit of 20 requests per 15 minutes per peer address, including invalid attempts. It is not a distributed limiter and does not trust forwarded client addresses; a reverse proxy may cause visitors to share one bucket. Configure a correctly scoped shared limiter at the proxy before public deployment. The browser form posts directly to Formspree and is not covered by this API limiter. If the form request times out, delivery is uncertain and visitors are advised to check before retrying. If a visitor edits the form while a submission is pending, those edits are kept as an unsent draft after the earlier submission succeeds.

The legal pages keep their navigation available at narrow widths and without JavaScript. The optional server permits only GET and HEAD for public static pages. Tailwind remains on v3 because v4 requires a separate build/configuration migration.

## Test hosting deployment

An opt-in GitHub Actions workflow can publish a curated static copy to the separate AfeesHost test subdomain. It is disabled until SSH and safety settings are configured; see [test deployment setup](docs/afeeshost-test-deployment.md).

For manual cPanel Git deployments to the separate staging site, see [cPanel Git test deployment](docs/cpanel-git-test-deployment.md).
