# cPanel Git deployment for the test site

This configuration is specific to the existing cPanel checkout at `/home/hizakila/hizakilabs-reporepositories/hizakilabs` and the separate test document root `/home/hizakila/test-site`. It must never be pointed at the live site's document root. The account owner initiates updates through cPanel; a GitHub push **does not automatically trigger** a cPanel pull or deployment.

Before using it, verify both paths and make a backup of the test document root. The checkout must be outside every web-accessible directory. Keep `main` checked out and do not edit files within the checkout in File Manager: cPanel requires a clean checkout. The deployment uses checked-in generated files; it does not install npm packages, run a full production build or start a Node server. CI verifies generated files on PRs. It requires `node` (the packaging script uses built-in APIs and has been checked on Node 22) and `rsync` to be available in cPanel's noninteractive deployment PATH. A Node selector in cPanel does not guarantee this. If either is missing or the job fails, it stops; do not replace the commands with a full repository copy.

1. In **Git Version Control → Manage → Pull or Deploy**, choose **Update from Remote** after changes have merged into `main`.
2. Confirm the HEAD commit updated and that cPanel says it can deploy. Then choose **Deploy HEAD Commit**. If unavailable, check the deployment requirements and the status message. Do not change the branch or bypass errors.
3. Read the deployment result and test the HTTPS homepage, clean links, assets, and mobile/desktop navigation. Confirm the contact form is disabled. The configuration does not change DNS or production hosting.

Deployment preserves files not in the package: it does not delete old files. In particular, an old contact page or other sensitive file may remain reachable and must be inspected and removed separately by the owner. Transfer is not an atomic release; a visitor may briefly see a mixture of versions. `robots.txt` and `noindex` are not access control. Set up hosting-side access restrictions for private staging if needed. To roll back, restore a verified backup or deploy a reviewed revert merged into `main`.

If the checkout path changes, `.cpanel.yml` must be updated in Git and reviewed. If cPanel reports Node or rsync unavailable, ask the host about the cPanel deployment environment, or use the separate documented GitHub Actions method after its prerequisites are met. No credentials should be added to the repository or shared in chat.

## Separate production deployment

The same `.cpanel.yml` dispatches according to the checkout's exact physical path. The existing `/home/hizakila/hizakilabs-reporepositories/hizakilabs` checkout **only** deploys test-site. An additional checkout at `/home/hizakila/hizakilabs-production-repo` **only** deploys `public_html`. Any other checkout path fails without deploying. cPanel runs `.cpanel.yml` tasks in the repository working directory; do not clone into any web root. Don't manually edit the checkout: cPanel requires a clean working tree. Both checkouts track `main` independently, so deploy the existing test checkout and verify first; production is a separate explicit pull and Deploy HEAD Commit action. GitHub pushes do not automatically trigger this cPanel pull deployment.

To create the production checkout in cPanel Git Version Control, clone the public HTTPS repository to the exact physical path above, using a distinct display name such as `Hizaki Labs Production`. Verify the path and checked-out `main` before doing anything else. After confirming the production backup and cutover status, **Update from Remote** if needed and select **Deploy HEAD Commit** on the production checkout only when ready to publish. That action updates the live site immediately. Verify the deployment output and production site, including HTTPS, routes, assets and a contact message. Never assume a successful Git pull means a deployment succeeded. A new checkout or unexpected path must not be used until the dispatcher is reviewed and updated in Git.

Production requires Node and rsync in cPanel's noninteractive deployment PATH. It packages checked-in generated files and uses the existing Formspree form, robots policy and sitemap. The production build runs no npm install and does not execute the Firestore service. The transfer is not atomic and intentionally uses no `--delete`: old files may remain reachable. Preserve `.htaccess`, `.well-known`, `php.ini`, cgi-bin and unrelated host files; verify a recent backup before every live deployment. If any step fails, check the deployment log and don't manually copy the entire repository. For rollback, restore a verified backup or deploy a reviewed revert merged to `main`. Do not store backups in public web directories. This setup does not change DNS, certificate configuration or Vercel.

## Rebrand verification and cached artwork

The replacement artwork uses new URLs, including `/images/hizaki-rebrand-wide.png`, `/images/hizaki-rebrand-icon-512.png`, `/images/hizaki-rebrand-favicon-32.png`, and `/favicon-hizaki-rebrand.ico`. These names avoid reusing browser or CDN cache entries from the old artwork. The build also includes replacement content under several older URLs for compatibility; this does not remove unrelated old files already present on the host.

After the reviewed change is merged, update and deploy the **separate production checkout** as described above. Confirm the deployment succeeded and that the new files exist in the actual production document root; a merge or test deployment alone does not publish them. Then purge affected HTML, CSS, manifest and image URLs from the CDN/cache, and check the homepage, legal pages, studio, worlds and capabilities in a private browser window on desktop and mobile. Close and reopen old tabs to refresh favicons. If the old artwork remains, inspect the response URL and origin/document-root configuration before changing files. Back up first, and remove or block only individually identified obsolete public image files after checking for other uses; never run a blanket delete on the document root. Hosting caches and files outside the curated package are not cleared by this deployment.

On a computer with network access, the following checks can help identify a stale or missing replacement file (a matching digest verifies the downloaded bytes, not that every visitor or cache sees them):

```sh
curl -fsSL https://www.hizakilabs.com/images/hizaki-rebrand-wide.png -o /tmp/hizaki-rebrand-wide.png
sha256sum /tmp/hizaki-rebrand-wide.png
# Expected: 78e403a90593c209a7d911c25db1bdca1b3aabde9fed8bda0d187c77520d9517
curl -fsSL https://www.hizakilabs.com/images/hizaki-rebrand-icon-512.png -o /tmp/hizaki-rebrand-icon-512.png
sha256sum /tmp/hizaki-rebrand-icon-512.png
# Expected: db4cc74c95671f8e5f31627c49bf9b22e5a99e8d76fe9c1afea1adefc5196385
```
