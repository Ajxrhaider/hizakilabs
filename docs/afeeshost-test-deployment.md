# Automatic AfeesHost test deployment

This is an **opt-in test-only** workflow, not a production deployment. It runs for pushes to `main` or manual runs on `main` only when repository variable `AFEES_TEST_DEPLOY_ENABLED` equals `true`. It builds the static site on Node 24, runs tests, responsive browser checks and the production dependency audit, then transfers an explicit allowlist. The homepage contact form is removed in this copy. `robots.txt` and the homepage noindex tag are requests to crawlers, **not privacy or security controls**; use host-side access protection for private staging.

The workflow is disabled until configured. It does not change DNS, deploy the optional Node API, or modify Vercel. It requires the hosting provider to support noninteractive SSH, rsync and file writes to the test document root. It does **not** delete files from the host; stale files from older deployments may remain. Review and clean stale files manually in the test folder, and never rely on this workflow to remove sensitive files already on the host. In-place transfer is not a fully atomic release; visitors may briefly see mixed versions. The public-file allowlist is maintained in `scripts/build-test-site.js`; update it and its tests when adding assets.

## Setup, performed by the account owner

1. Confirm the separate `test-site` document root, SSH hostname and port, and rsync availability with AfeesHost. Ask for a dedicated, restricted deployment identity limited to the test document root; standard cPanel SSH accounts may have access to all sites in the account. Do not use a broad account unless you accept that risk. Ensure the test path is an existing real directory of the form `/home/ACCOUNT/test-site`, not a symlink. The workflow deliberately refuses other locations. Keep unrelated files outside that directory where possible.
2. Set up an SSH key for this identity according to the hosting provider's instructions. The private key used by unattended CI must not require an interactive passphrase. Protect it as a GitHub secret, limit the server account's access, and rotate it if compromised. Never paste credentials into chat or commit them.
3. Obtain the SSH server's host public key and fingerprint **through an independently trusted AfeesHost channel** and verify that they match. `ssh-keyscan` without independent verification does not establish trust. The `known_hosts` entry must match the connection hostname; for a non-default port use the OpenSSH `[hostname]:port` format. The workflow refuses unknown or changed host keys.
4. In GitHub repository **Settings → Secrets and variables → Actions → Secrets**, add:
   - `AFEES_TEST_HOST`: SSH server hostname (without protocol or port).
   - `AFEES_TEST_USER`: SSH login user.
   - `AFEES_TEST_SSH_KEY`: complete private key for that deployment identity.
   - `AFEES_TEST_KNOWN_HOSTS`: independently verified OpenSSH known_hosts entry or entries.
   - `AFEES_TEST_PATH`: exact test document root, e.g. `/home/ACCOUNT/test-site` (replace `ACCOUNT` with the actual cPanel account directory). Do not use a production document root.
5. In **Variables**, optionally set `AFEES_TEST_SSH_PORT` if not 22. Once all details are independently verified, set `AFEES_TEST_DEPLOY_ENABLED` to `true`. Never put credentials in a variable or commit.
6. From GitHub **Actions → Deploy AfeesHost test site → Run workflow**, choose `main` and run it. Future pushes to `main` will deploy automatically. Check the run result, then verify the test site over HTTPS on mobile and desktop. To pause deployment, set the enabled variable to `false` or remove it. A disabled run is skipped; it is not a successful deployment.

If SSH, rsync, host-key verification or write permissions fail, leave the workflow disabled and ask AfeesHost for help. The workflow will not fall back to FTP, disable host-key checking, deploy to the live root, or change the DNS. To roll back, disable deployment and restore an independently verified backup or re-run the workflow from a reviewed revert merged to `main`. Verify hosting backups before relying on them.
