const { Pool } = require('pg');
const createApp = require('./app');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.query(`CREATE TABLE IF NOT EXISTS links (
  id SERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now())`)
  .then(() => createApp(pool).listen(3000, () => console.log('up on 3000')));
