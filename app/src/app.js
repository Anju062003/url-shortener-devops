const express = require('express');
const client = require('prom-client');
const crypto = require('crypto');

client.collectDefaultMetrics();
const created = new client.Counter({ name: 'links_created_total', help: 'Links created' });
const redirects = new client.Counter({ name: 'redirects_total', help: 'Redirects served' });

module.exports = function createApp(db) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.send(await client.register.metrics());
  });

  app.post('/shorten', async (req, res) => {
    let u;
    try { u = new URL(req.body.url); } catch { return res.status(400).json({ error: 'invalid url' }); }
    if (!['http:', 'https:'].includes(u.protocol)) return res.status(400).json({ error: 'invalid url' });
    const code = crypto.randomBytes(5).toString('base64url').slice(0, 6);
    await db.query('INSERT INTO links(code, url) VALUES($1, $2)', [code, u.href]);
    created.inc();
    res.status(201).json({ code });
  });

  app.get('/:code', async (req, res) => {
    const r = await db.query('SELECT url FROM links WHERE code=$1', [req.params.code]);
    if (!r.rows.length) return res.status(404).json({ error: 'not found' });
    redirects.inc();
    res.redirect(302, r.rows[0].url);
  });
  return app;
};
