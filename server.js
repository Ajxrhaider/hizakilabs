/** HTTP API and local site server. Contact submissions require configured Firestore. */
import express from 'express';
import admin from 'firebase-admin';
import { rateLimit } from 'express-rate-limit';
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

// Export an app factory so requests can be tested without opening a production listener.
export function createApp({ store = null } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  // Keep API responses out of shared caches. The per-instance limiter is a
  // fallback, not a replacement for a shared edge limiter behind a proxy.
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again later.' }
  });
  // Only submissions consume the contact quota; probes and unsupported methods do not.
  app.post('/api/submit-form', contactLimiter);
  // Avoid decompressing compressed request bodies on this small JSON-only API.
  app.use('/api', express.json({ limit: '16kb', strict: true, inflate: false }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok', contactStorage: store ? 'configured' : 'unavailable' }));
  app.post('/api/submit-form', async (req, res) => {
    if (!req.is('application/json')) return res.status(415).json({ success: false, message: 'Expected application/json.' });
    const limits = { name: [2, 100], email: [3, 254], subject: [3, 200], message: [10, 5000] };
    const input = {};
    for (const [key, [min, max]] of Object.entries(limits)) {
      if (typeof req.body?.[key] !== 'string') return res.status(400).json({ success: false, message: `Invalid ${key}.` });
      // Check the original value before trimming, so leading/trailing controls cannot be hidden.
      // Reject control bytes that can corrupt downstream logs or stored records;
      // messages may contain normal line breaks and tabs.
      const controls = key === 'message' ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/;
      if (controls.test(req.body[key])) return res.status(400).json({ success: false, message: `Invalid ${key}.` });
      input[key] = req.body[key].trim();
      if (input[key].length < min || input[key].length > max) return res.status(400).json({ success: false, message: `Invalid ${key} length.` });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return res.status(400).json({ success: false, message: 'Invalid email format.' });
    // Email domains are case-insensitive; preserve the potentially case-sensitive local part.
    const at = input.email.lastIndexOf('@');
    input.email = `${input.email.slice(0, at)}@${input.email.slice(at + 1).toLowerCase()}`;
    if (!store) return res.status(503).json({ success: false, message: 'Contact storage is unavailable. Please use another contact method.' });
    try {
      await store(input);
      return res.status(201).json({ success: true, message: 'Your message has been received.' });
    } catch (error) {
      // Do not log provider error messages, which can contain submitted data.
      console.error('Contact storage failed');
      return res.status(503).json({ success: false, message: 'Could not save your message. Please try again later.' });
    }
  });
  // Never report delivery for the old endpoint: no mail provider is configured here.
  app.post('/api/send-email', (req, res) => res.status(501).json({ success: false, message: 'Email delivery is not configured.' }));
  app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'Not found.' }));
  // Keep the identified superseded artwork out of the optional Node site's public URLs.
  // Originals remain in the checkout/history for recovery, but are not public assets.
  const retiredArtwork = new Set([
    'ajxrhaider.jpg','ajxrhaider.png','asura.png','favicon.svg',
    'hizaki labs.png','hizaki labs wide.png','icon.ico','icon.jpg','icon.png','icon.svg','icon.webp',
    'john hizaki.ico','john hizaki.jpg','john hizaki.png','john hizaki.svg','john hizaki.webp','john hizaki. webp',
    'labs.ico','labs.jpg','labs.png','labs.svg','mini.jpg','mini.png','mini 2.jpg','mini 2.png',
    'new me.jpg','new me.png','new me (1).jpg','old.jpg','old.png','old.svg','bg.png'
  ]);
  // Explicit routes avoid exposing source files in similarly named directories.
  const cleanPages = new Set(['home','all-projects','privacy-policy','terms-of-service','legal-notice','cook','track','wait','worlds','studio','capabilities','links','labs-links','john-hizaki']);
  app.use((req, res, next) => {
    const match = req.path.match(/^\/([a-z-]+)(\/)?$/);
    if (!match || !cleanPages.has(match[1])) return next();
    if (!['GET', 'HEAD'].includes(req.method)) return res.set('Allow', 'GET, HEAD').sendStatus(405);
    if (!match[2]) return res.redirect(308, `${req.path}/${new URL(req.originalUrl, 'http://localhost').search}`);
    res.set('Cache-Control', 'no-cache');
    return res.sendFile(path.join(root, `${match[1]}.html`));
  });
  // Revalidate HTML and scripts so deployments do not retain mismatched catalog code.
  app.use((req, res, next) => {
    if (req.path === '/' || /\.(?:html|js|css)$/i.test(req.path)) res.set('Cache-Control', 'no-cache');
    next();
  });
  // Only public assets are served; repository files, credentials and archives stay private.
  app.use((req, res, next) => {
    const safe = /^\/(?:index\.html|style\.css|script\.js|main\.css|main\.js|favicon\.ico|robots\.txt|sitemap\.xml|site\.webmanifest|(?:privacy-policy|terms-of-service|legal-notice|track|wait|cook|home|all-projects|worlds|studio|capabilities|links|labs-links|john-hizaki)\.html|(?:images|styles|js|outnow|outofpucket|uv-oc|out now)\/[a-zA-Z0-9_./% -]*)$/i;
    // Static documents are read-only: never serve HTML for an accidental POST.
    if (!['GET', 'HEAD'].includes(req.method)) return res.set('Allow', 'GET, HEAD').sendStatus(405);
    if (req.path === '/') return res.sendFile(path.join(root, 'index.html'));
    // express.static decodes the URL before resolving it. Validate the same
    // decoded path so encoded separators or dot segments cannot escape an
    // allowed asset directory and expose private files elsewhere in the repo.
    let decodedPath;
    try { decodedPath = decodeURIComponent(req.path); } catch { return res.sendStatus(404); }
    if (decodedPath.includes('\\') || !safe.test(decodedPath) || decodedPath.split('/').some(part => part.startsWith('.'))) return res.sendStatus(404);
    const parts = decodedPath.toLowerCase().split('/');
    if (parts.at(-2) === 'images' && retiredArtwork.has(parts.at(-1))) return res.sendStatus(404);
    return next();
  }, express.static(root, { dotfiles: 'deny', index: 'index.html', fallthrough: false }));
  app.use((err, req, res, next) => {
    if (err.status && err.status < 500) return res.status(err.status).json({ success: false, message: 'Invalid request.' });
    console.error('Server error');
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  });
  return app;
}

function firebaseStore() {
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: privateKey } = process.env;
  if (!projectId || !clientEmail || !privateKey) return null;
  try {
    const firebase = admin.initializeApp({ credential: admin.credential.cert({ projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, '\n') }) });
    const db = firebase.firestore();
    return input => db.collection('form_submissions').add({ ...input, timestamp: admin.firestore.FieldValue.serverTimestamp() });
  } catch (error) {
    console.error('Firebase initialization failed; verify the server configuration.');
    return null;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createApp({ store: firebaseStore() }).listen(port, '0.0.0.0', () => console.log(`Hizaki Labs listening on port ${port}`));
}
