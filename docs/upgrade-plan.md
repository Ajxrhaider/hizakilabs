# Website upgrade audit and plan

- **Current architecture:** static HTML, Tailwind CDN and vanilla JavaScript, served by GitHub Pages; optional Node/Express contact API backed by Firestore. No application build is currently required. Existing URLs and static hosting should remain intact.
- **Brand tokens:** indigo `#6366f1`, dark indigo `#4f46e5`, emerald `#10b981`, secondary `#e5e7eb`, white surface, slate text/background (`#334155`, `#0f172a`, `#1e293b`). Centralize these before layout changes.
- **Approach:** enhance the current site in place rather than introducing a framework and deployment migration for a searchable portfolio. Keep content and interactions separate and progressive; test the catalog and server delivery.
- **Constraints:** external sites cannot be fetched from this environment, so project names and classifications cannot be verified. Use domain names as honest labels and flag metadata for follow-up. Voix ERP is a separate React/Express/SQLite application with authentication, role-scoped modules, customers, subscriptions, queries, deployments and accounting. Integrating it requires careful security, deployment and data isolation review; do not expose a public unauthenticated imitation or claim integration is complete.
- **Existing bottlenecks:** CDN-dependent styling, no UI automation, unverified external links, a separate unintegrated API and an interruptive timed announcement. Further work: authenticated ERP integration, full cross-page accessibility and mobile review, dependency/CI review and a production asset pipeline.

## Interaction audit

The automatic release popup previously interrupted navigation, could overlap the mobile menu and lacked complete modal focus management. It is now a persistent, non-modal release link. Mobile navigation uses explicit open/close state, restores focus when dismissed with Escape or the close button, and clears its scroll lock when the viewport switches to desktop. The contact form now validates whitespace and email correctly, clears stale feedback, prevents duplicate in-flight submissions and reports failures. DOM-level regression tests exercise these paths; they do not substitute for real browser, screen reader or live Formspree testing.

## Responsive and offline smoke checks

Chromium smoke tests run the homepage with third-party requests blocked at 320, 390 and 1440 pixels, covering catalog search/filter/view, details and mobile menu. A JavaScript-disabled pass checks the generated catalog links. These do not verify external project availability, Formspree, screen readers or the full site. The homepage now ships a locally generated Tailwind 3 stylesheet; fonts/icons and other pages may still rely on external resources. The no-JavaScript catalog is generated from `js/projects.js` and CI checks both generated files for drift.

The upstream Voix ERP `.env.example` configures SQLite and a separately hosted frontend/API and defaults its test-data reset to enabled in development; disable that feature on real data and independently provision persistent storage, secrets, backups, TLS, and role access before any integration. No ERP connection has been enabled here.
