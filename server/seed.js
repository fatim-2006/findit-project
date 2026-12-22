// Loads the sample data from schema.sql into the database you are running (SQLite by default, MySQL if DB_MODE=mysql).
//   npm run seed            -> only on an (almost) empty database
//   npm run seed -- --force -> insert anyway (existing rows with the same ids are kept)
require('dotenv').config();
const fs = require('fs'), path = require('path');
(async () => {
  const db = await require('./db')();
  const [[c]] = await db.query('SELECT COUNT(*) AS n FROM users');
  if (c.n > 1 && !process.argv.includes('--force')) { console.log('Database already has users. Use "npm run seed -- --force" to insert the sample data anyway.'); process.exit(0); }
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8').split('-- ===================== SAMPLE DATA')[1].split('\n').slice(1).join('\n');
  const stmts = sql.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').split(/;\s*\n/).map((s) => s.trim()).filter(Boolean);
  for (let s of stmts) { if (process.env.DB_MODE !== 'mysql') s = s.replace(/^INSERT IGNORE/i, 'INSERT OR IGNORE'); await db.query(s); }
  console.log('Sample data loaded: 4 users, 8 reports, 4 claims.\nLogins: admin@findit.com / Admin@123   |   sara@example.com / Test@1234 (also omar@, lama@)');
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
