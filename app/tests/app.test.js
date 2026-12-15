const request = require('supertest');
const createApp = require('../src/app');
const db = { query: jest.fn().mockResolvedValue({ rows: [{ url: 'https://example.com' }] }) };

test('health returns ok', async () => {
  const r = await request(createApp(db)).get('/health');
  expect(r.status).toBe(200);
});

test('rejects a bad url', async () => {
  const r = await request(createApp(db)).post('/shorten').send({ url: 'nope' });
  expect(r.status).toBe(400);
});
