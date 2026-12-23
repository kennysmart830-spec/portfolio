// Database access for the analytics functions (Neon Postgres over HTTP).
// Everything returns null / does nothing when DATABASE_URL isn't set, so the site keeps working.
// Files in api/_lib are helpers, not endpoints (Vercel skips names starting with "_").
let impl = null;

function connect() {
  if (impl) return impl;
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const { neon } = require("@neondatabase/serverless");
  const sql = neon(url);
  impl = (text, params = []) => sql.query(text, params);
  return impl;
}

module.exports = {
  // run a query; returns rows, or null when there is no database configured
  async query(text, params) {
    const q = connect();
    if (!q) return null;
    return q(text, params);
  },
  configured() {
    return !!(impl || process.env.DATABASE_URL);
  },
  // tests swap in a local Postgres
  _setImpl(fn) { impl = fn; },
};
