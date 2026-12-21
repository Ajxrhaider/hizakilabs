# Launch, URLs and service setup

## Clean URLs

React renders the pages, but the host controls URL routing. The build writes directory indexes such as `/studio/` and `/privacy-policy/` for static hosting, while the Node server serves the same clean paths. Old `.html` URLs remain available as compatibility aliases; existing bookmarks are not redirected. The generated links assume the site is hosted at the domain root, not under a subdirectory.

After editing page components, run `npm ci`, `npm run build:catalog`, `npm run build:css`, `npm run build:studio`, `npm run build:site`, and `npm run build:urls`, then `npm test` and `npm run test:browser`. Commit the generated files along with the sources.

## Contact form (Formspree)

The homepage currently posts directly to an existing Formspree endpoint. No API key is required in the browser. The endpoint's ownership, activation, delivery address, domain restrictions and delivery have not been independently verified.

1. Sign in at https://formspree.io/ and find the form matching the endpoint configured in `index.html`. If it is not yours, create a form, verify your email and configure your notification address and allowed domains in Formspree.
2. Put the **public form endpoint URL** in the contact form's `action` in `index.html`; do not put a private token in the HTML or chat.
3. After deployment, send a test submission and confirm it arrives in Formspree and the intended mailbox. Review spam protection, account limits and the service's data-processing terms. A successful browser message means Formspree accepted the submission, not necessarily that email reached an inbox.

## Optional Node/Firestore API

The website contact form does **not** currently call the separate Node `/api/submit-form` endpoint. Static hosting such as GitHub Pages does not run that API. Do not create a Firebase project merely for the current form. If you specifically want the Node/Firestore alternative, it needs a separate Node hosting deployment and frontend integration first. Firestore stores messages but this code does not send email. Never paste API keys, service-account JSON or private keys into chat or commit them; use the hosting provider's secret/environment-variable settings if an API deployment is chosen.

## Legal review

The existing legal text has been reorganized, not certified for any jurisdiction. Confirm the business/operator details, actual contact data flows, vendors, retention practices, governing law and any required notices with qualified counsel before relying on it. Do not add details that have not been verified.
