require('dotenv').config();
const express = require('express'), cors = require('cors'), bcrypt = require('bcryptjs'),
  jwt = require('jsonwebtoken'), multer = require('multer'), path = require('path'), fs = require('fs');
const app = express();
const PROD = process.env.NODE_ENV === 'production';
const SECURE = process.env.COOKIE_SECURE === 'true';      // set true once the site is served over HTTPS
const FORCE_HTTPS = process.env.FORCE_HTTPS === 'true';   // redirect http -> https (behind a proxy/host that terminates TLS)
if (SECURE || FORCE_HTTPS) app.set('trust proxy', 1);
if (FORCE_HTTPS) app.use((q, r, n) => { r.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains'); q.secure ? n() : r.redirect(301, 'https://' + q.headers.host + q.originalUrl); });
// Same-origin by default (Vite proxy / Express serving the build). Set CLIENT_ORIGIN only if the client is on another origin.
app.use(cors({ origin: process.env.CLIENT_ORIGIN || false, credentials: true }), express.json());
const CONSENT_VERSION = '1.0';
let db; // set at startup: SQLite (default) or MySQL (DB_MODE=mysql)
// Serverless-friendly: the DB is opened once per instance, before the first request is handled.
let initP = null;
const ensureReady = () => (initP ||= init().catch((e) => { initP = null; throw e; }));
app.use((q, r, n) => ensureReady().then(() => n(), (e) => { console.error('DB init failed:', e.message); r.status(500).json({ error: 'Server error' }); }));
// Photos: stored in the database in cloud mode (DB_MODE=mysql, e.g. Vercel has a read-only disk); on local SQLite they go to server/uploads.
const CLOUD = process.env.DB_MODE === 'mysql';
const UP = path.join(__dirname, 'uploads');
if (!CLOUD) { fs.mkdirSync(UP, { recursive: true }); app.use('/uploads', express.static(UP)); }
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Vercel rejects request bodies above ~4.5 MB; the client also shrinks big photos
  fileFilter: (q, f, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(f.mimetype)),
});
const SECRET = process.env.JWT_SECRET || 'change-me';
if (PROD && (!process.env.JWT_SECRET || SECRET === 'change-me' || SECRET === 'change-this-secret')) { console.error('Set a strong JWT_SECRET in .env before running in production.'); process.exit(1); }

// Session = signed JWT in an httpOnly cookie (not readable by JavaScript, so XSS cannot steal it). SameSite=Lax blocks cross-site POSTs (CSRF).
const COOKIE = 'findit_token';
const cookieOpts = { httpOnly: true, sameSite: 'lax', secure: SECURE, path: '/' };
const readCookie = (req, name) => {
  const c = (req.headers.cookie || '').split(';').map((x) => x.trim()).find((x) => x.startsWith(name + '='));
  return c ? decodeURIComponent(c.slice(name.length + 1)) : '';
};
const setSession = (res, u) => res.cookie(COOKIE, token(u), { ...cookieOpts, maxAge: 7 * 24 * 3600 * 1000 });
const clearSession = (res) => res.clearCookie(COOKIE, cookieOpts);
// Always re-reads the user from the DB, so deleted accounts / changed roles take effect immediately.
const getUser = async (req) => {
  try {
    const p = jwt.verify(readCookie(req, COOKIE), SECRET);
    const [[u]] = await db.query('SELECT id,name,role FROM users WHERE id=?', [p.id]);
    return u || null;
  } catch { return null; }
};
const auth = (adminOnly) => async (req, res, next) => {
  const u = await getUser(req);
  if (!u) return res.status(401).json({ error: 'Please log in' });
  if (adminOnly && u.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
  req.user = u; next();
};
const h = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Server error' }); });
const token = (u) => jwt.sign({ id: u.id }, SECRET, { expiresIn: '7d' });
const must = (res, ...vals) => vals.every(Boolean) || (res.status(400).json({ error: 'Missing required fields' }), false);

// auth
const recordConsent = (userId, types) => Promise.all(types.map((t) =>
  db.query('INSERT INTO consents(user_id,consent_type,version) VALUES(?,?,?)', [userId, t, CONSENT_VERSION])));
app.post('/api/register', h(async (req, res) => {
  const { name, email, password, consent, accept_terms } = req.body;
  if (!must(res, name, email, password)) return;
  if (!accept_terms) return res.status(400).json({ error: 'You must accept the terms and privacy policy' });
  if (!consent) return res.status(400).json({ error: 'You must accept the data consent' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
  if (ex.length) return res.status(409).json({ error: 'Email already registered' });
  const [r] = await db.query('INSERT INTO users(name,email,password) VALUES(?,?,?)', [name, email, await bcrypt.hash(password, 10)]);
  // Informed consent is stored with a timestamp (accepted_at) and the policy version the user accepted.
  await recordConsent(r.insertId, ['terms_of_service', 'privacy_policy', 'data_collection']);
  const u = { id: r.insertId, role: 'user', name };
  setSession(res, u); res.json({ user: u });
}));
app.post('/api/login', h(async (req, res) => {
  const { email, password } = req.body;
  const [[u]] = await db.query('SELECT * FROM users WHERE email=?', [email]);
  if (!u || !(await bcrypt.compare(password || '', u.password))) return res.status(401).json({ error: 'Wrong email or password' });
  setSession(res, u); res.json({ user: { id: u.id, role: u.role, name: u.name } });
}));
app.post('/api/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });
app.get('/api/session', h(async (req, res) => { const u = await getUser(req); if (!u) clearSession(res); res.json({ user: u }); }));

// self-service account (view / correct / export / delete own data)
const purgeUser = async (id) => {
  const [imgs] = await db.query('SELECT image FROM items WHERE user_id=? AND image IS NOT NULL', [id]);
  await db.query('DELETE FROM users WHERE id=?', [id]); // ON DELETE CASCADE removes items, claims and consent records
  imgs.forEach(({ image }) => {
    const m = /^\/api\/images\/(\d+)$/.exec(image);
    if (m) db.query('DELETE FROM images WHERE id=?', [m[1]]).catch(() => {});
    else fs.unlink(path.join(UP, path.basename(image)), () => {});
  });
};
app.get('/api/me', auth(), h(async (req, res) => {
  const [[u]] = await db.query('SELECT id,name,email,role,created_at FROM users WHERE id=?', [req.user.id]);
  const [consents] = await db.query('SELECT consent_type,version,accepted_at FROM consents WHERE user_id=? ORDER BY id', [req.user.id]);
  res.json({ user: u, consents });
}));
app.put('/api/me', auth(), h(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2 || name.length > 100) return res.status(400).json({ error: 'Name must be 2-100 characters' });
  await db.query('UPDATE users SET name=? WHERE id=?', [name, req.user.id]);
  res.json({ user: { id: req.user.id, role: req.user.role, name } });
}));
app.get('/api/me/export', auth(), h(async (req, res) => {
  const [[u]] = await db.query('SELECT id,name,email,role,created_at FROM users WHERE id=?', [req.user.id]);
  const [items] = await db.query('SELECT * FROM items WHERE user_id=?', [req.user.id]);
  const [claims] = await db.query('SELECT id,item_id,proof,status,created_at FROM claims WHERE user_id=?', [req.user.id]);
  const [consents] = await db.query('SELECT consent_type,version,accepted_at FROM consents WHERE user_id=?', [req.user.id]);
  res.setHeader('Content-Disposition', 'attachment; filename="findit-my-data.json"');
  res.json({ exported_at: new Date().toISOString(), user: u, items, claims, consents });
}));
app.delete('/api/me', auth(), h(async (req, res) => {
  const [[u]] = await db.query('SELECT * FROM users WHERE id=?', [req.user.id]);
  if (!(await bcrypt.compare(String(req.body.password || ''), u.password))) return res.status(403).json({ error: 'Wrong password' });
  if (u.role === 'admin') {
    const [[c]] = await db.query("SELECT COUNT(*) AS n FROM users WHERE role='admin'");
    if (c.n <= 1) return res.status(400).json({ error: 'You are the only admin. Promote another admin first.' });
  }
  await purgeUser(u.id); clearSession(res); res.json({ ok: true });
}));

// image upload
app.post('/api/upload', auth(), (req, res) => upload.single('image')(req, res, async (err) => {
  if (err) return res.status(400).json({ error: 'Image must be under 4MB' });
  if (!req.file) return res.status(400).json({ error: 'Only JPG, PNG, WEBP or GIF images are allowed' });
  try {
    if (CLOUD) {
      const [r] = await db.query('INSERT INTO images(mime,data) VALUES(?,?)', [req.file.mimetype, req.file.buffer]);
      return res.json({ url: '/api/images/' + r.insertId });
    }
    const name = Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(req.file.originalname).toLowerCase();
    await fs.promises.writeFile(path.join(UP, name), req.file.buffer);
    res.json({ url: '/uploads/' + name });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
}));
app.get('/api/images/:id', h(async (req, res) => {
  const [[r]] = await db.query('SELECT mime,data FROM images WHERE id=?', [req.params.id]);
  if (!r) return res.status(404).end();
  res.set('Content-Type', r.mime).set('Cache-Control', 'public, max-age=31536000, immutable').send(Buffer.from(r.data));
}));

// items
app.get('/api/items', h(async (req, res) => {
  const { q, type, category } = req.query; const w = [], p = [];
  if (q) { w.push('(title LIKE ? OR description LIKE ? OR location LIKE ?)'); p.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (type) { w.push('type=?'); p.push(type); }
  if (category) { w.push('category=?'); p.push(category); }
  const [rows] = await db.query(`SELECT * FROM items ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY created_at DESC`, p);
  res.json(rows);
}));
app.get('/api/items/:id', h(async (req, res) => {
  const [[row]] = await db.query('SELECT i.*, u.name AS reporter FROM items i JOIN users u ON u.id=i.user_id WHERE i.id=?', [req.params.id]);
  row ? res.json(row) : res.status(404).json({ error: 'Item not found' });
}));
app.post('/api/items', auth(), h(async (req, res) => {
  const { type, title, description, category, location, event_date, image } = req.body;
  if (!must(res, ['lost', 'found'].includes(type), title)) return;
  const [r] = await db.query('INSERT INTO items(user_id,type,title,description,category,location,event_date,image) VALUES(?,?,?,?,?,?,?,?)',
    [req.user.id, type, title, description, category, location, event_date || null, image || null]);
  res.json({ id: r.insertId });
}));
const ownerOrAdmin = async (req, res) => {
  const [[it]] = await db.query('SELECT user_id FROM items WHERE id=?', [req.params.id]);
  if (!it) return res.status(404).json({ error: 'Item not found' }), false;
  if (it.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Not allowed' }), false;
  return true;
};
app.put('/api/items/:id', auth(), h(async (req, res) => {
  if (!(await ownerOrAdmin(req, res))) return;
  const { title, description, category, location, event_date, image } = req.body;
  await db.query('UPDATE items SET title=?,description=?,category=?,location=?,event_date=?,image=? WHERE id=?',
    [title, description, category, location, event_date || null, image || null, req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/items/:id', auth(), h(async (req, res) => {
  if (!(await ownerOrAdmin(req, res))) return;
  await db.query('DELETE FROM items WHERE id=?', [req.params.id]); res.json({ ok: true });
}));
app.get('/api/my/items', auth(), h(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM items WHERE user_id=? ORDER BY created_at DESC', [req.user.id]); res.json(rows);
}));

// claims
app.post('/api/claims', auth(), h(async (req, res) => {
  const { item_id, proof } = req.body;
  if (!must(res, item_id, proof)) return;
  const [[it]] = await db.query('SELECT * FROM items WHERE id=?', [item_id]);
  if (!it || it.status !== 'open') return res.status(400).json({ error: 'This item is not available' });
  if (it.user_id === req.user.id) return res.status(400).json({ error: 'You cannot claim your own report' });
  const [dup] = await db.query("SELECT id FROM claims WHERE item_id=? AND user_id=? AND status='pending'", [item_id, req.user.id]);
  if (dup.length) return res.status(409).json({ error: 'You already have a pending request for this item' });
  await db.query('INSERT INTO claims(item_id,user_id,proof) VALUES(?,?,?)', [item_id, req.user.id, proof]);
  res.json({ ok: true });
}));
app.get('/api/my/claims', auth(), h(async (req, res) => {
  const [rows] = await db.query('SELECT c.*, i.title FROM claims c JOIN items i ON i.id=c.item_id WHERE c.user_id=? ORDER BY c.created_at DESC', [req.user.id]);
  res.json(rows);
}));

// admin
app.get('/api/admin/stats', auth(true), h(async (req, res) => {
  const [[s]] = await db.query(`SELECT (SELECT COUNT(*) FROM items) items, (SELECT COUNT(*) FROM items WHERE type='lost') lost,
    (SELECT COUNT(*) FROM items WHERE type='found') found, (SELECT COUNT(*) FROM items WHERE status='returned') returned,
    (SELECT COUNT(*) FROM claims WHERE status='pending') pending, (SELECT COUNT(*) FROM users) users`);
  res.json(s);
}));
app.get('/api/admin/claims', auth(true), h(async (req, res) => {
  const [rows] = await db.query(`SELECT c.*, i.title, u.name AS claimant, u.email FROM claims c
    JOIN items i ON i.id=c.item_id JOIN users u ON u.id=c.user_id ORDER BY c.status='pending' DESC, c.created_at DESC`);
  res.json(rows);
}));
app.put('/api/admin/claims/:id', auth(true), h(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const [[c]] = await db.query('SELECT * FROM claims WHERE id=?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Not found' });
  await db.query('UPDATE claims SET status=? WHERE id=?', [status, c.id]);
  if (status === 'approved') {
    await db.query("UPDATE items SET status='returned' WHERE id=?", [c.item_id]);
    await db.query("UPDATE claims SET status='rejected' WHERE item_id=? AND id<>? AND status='pending'", [c.item_id, c.id]);
  }
  res.json({ ok: true });
}));
app.get('/api/admin/users', auth(true), h(async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,role,created_at, (SELECT MIN(accepted_at) FROM consents WHERE user_id=users.id AND consent_type=\'data_collection\') AS consent_at FROM users ORDER BY id'); res.json(rows);
}));
app.put('/api/admin/users/:id', auth(true), h(async (req, res) => {
  if (!['user', 'admin'].includes(req.body.role)) return res.status(400).json({ error: 'Invalid role' });
  await db.query('UPDATE users SET role=? WHERE id=?', [req.body.role, req.params.id]); res.json({ ok: true });
}));
app.delete('/api/admin/users/:id', auth(true), h(async (req, res) => {
  if (+req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot delete yourself' });
  await purgeUser(+req.params.id); res.json({ ok: true });
}));

// Serve the built client (npm run build in /client) so the whole app is one HTTPS-able origin when deployed
const DIST = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(DIST)) { app.use(express.static(DIST)); app.get(/^\/(?!api|uploads).*/, (q, r) => r.sendFile(path.join(DIST, 'index.html'))); }

async function init() {
  db = await require('./db')();
  try { await db.query('ALTER TABLE items ADD COLUMN image VARCHAR(255)'); } catch {} // auto-migrate old DBs
  const [a] = await db.query("SELECT id FROM users WHERE role='admin' LIMIT 1");
  if (!a.length) {
    await db.query("INSERT INTO users(name,email,password,role) VALUES('Admin','admin@findit.com',?, 'admin')", [await bcrypt.hash('Admin@123', 10)]);
    console.log('Created admin: admin@findit.com / Admin@123  (change this password!)');
  }
}

module.exports = app; // used by Vercel (api/index.js)
if (require.main === module) {
  ensureReady().catch((e) => console.error('DB error:', e.message))
    .then(() => app.listen(process.env.PORT || 5000, () => console.log('API on port ' + (process.env.PORT || 5000))));
}
