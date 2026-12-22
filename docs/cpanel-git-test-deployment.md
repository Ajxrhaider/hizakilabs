# cPanel Git deployment for the test site

This configuration is specific to the existing cPanel checkout at `/home/hizakila/hizakilabs-reporepositories/hizakilabs` and the separate test document root `/home/hizakila/test-site`. It must never be pointed at the live site's document root. The account owner initiates updates through cPanel; a GitHub push **does not automatically trigger** a cPanel pull or deployment.

Before using it, verify both paths and make a backup of the test document root. The checkout must be outside every web-accessible directory. Keep `main` checked out and do not edit files within the checkout in File Manager: cPanel requires a clean checkout. The deployment uses checked-in generated files; it does not install npm packages, run a full production build or start a Node server. CI verifies generated files on PRs. It requires `node` (the packaging script uses built-in APIs and has been checked on Node 22) and `rsync` to be available in cPanel's noninteractive deployment PATH. A Node selector in cPanel does not guarantee this. If either is missing or the job fails, it stops; do not replace the commands with a full repository copy.

1. In **Git Version Control → Manage → Pull or Deploy**, choose **Update from Remote** after changes have merged into `main`.
2. Confirm the HEAD commit updated and that cPanel says it can deploy. Then choose **Deploy HEAD Commit**. If unavailable, check the deployment requirements and the status message. Do not change the branch or bypass errors.
3. Read the deployment result and test the HTTPS homepage, clean links, assets, and mobile/desktop navigation. Confirm the contact form is disabled. The configuration does not change DNS or production hosting.

Deployment preserves files not in the package: it does not delete old files. In particular, an old contact page or other sensitive file may remain reachable and must be inspected and removed separately by the owner. Transfer is not an atomic release; a visitor may briefly see a mixture of versions. `robots.txt` and `noindex` are not access control. Set up hosting-side access restrictions for private staging if needed. To roll back, restore a verified backup or deploy a reviewed revert merged into `main`.

If the checkout path changes, `.cpanel.yml` must be updated in Git and reviewed. If cPanel reports Node or rsync unavailable, ask the host about the cPanel deployment environment, or use the separate documented GitHub Actions method after its prerequisites are met. No credentials should be added to the repository or shared in chat.
