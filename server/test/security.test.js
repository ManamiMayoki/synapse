const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');

// Pin the allowed origin before loading the app so CORS tests are deterministic.
process.env.CORS_ALLOWED_ORIGINS = 'https://maorii.me';
process.env.NODE_ENV = 'test';

const { app } = require('../src/server');
const sanitizeInput = require('../src/middleware/sanitizeInput');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('Helmet sets security headers and global rate-limit headers are present', async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    headers: { 'X-Forwarded-For': '198.51.100.10' },
  });
  assert.equal(res.status, 200);

  for (const header of [
    'content-security-policy',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'strict-transport-security',
    'cross-origin-opener-policy',
    'cross-origin-resource-policy',
  ]) {
    assert.ok(res.headers.get(header), `Missing security header: ${header}`);
  }
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('ratelimit-policy') || '', /\d+;w=\d+/);
});

test('CORS only allows whitelisted origins', async () => {
  const allowed = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://maorii.me' },
  });
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://maorii.me');
  assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');

  const dev = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(dev.headers.get('access-control-allow-origin'), 'http://localhost:5173');

  const blocked = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://evil.example.com' },
  });
  assert.equal(blocked.headers.get('access-control-allow-origin'), null);

  const noOrigin = await fetch(`${baseUrl}/api/health`);
  assert.equal(noOrigin.status, 200);
});

test('Authentication endpoints enforce a stricter rate limit', async () => {
  // Isolated forwarded IP so this test never affects other requests.
  const ip = `198.51.100.${Math.floor(Math.random() * 180) + 20}`;
  const headers = { 'X-Forwarded-For': ip, 'Content-Type': 'application/json' };
  // Invalid payloads fail validation before any DB call, so this suite needs no MongoDB.
  const body = JSON.stringify({ email: '', password: '' });

  for (let attempt = 1; attempt <= 10; attempt += 1) {
    const res = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST', headers, body });
    assert.equal(res.status, 400, `Attempt ${attempt} should be rejected as invalid input`);
  }

  const blocked = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST', headers, body });
  assert.equal(blocked.status, 429, '11th failed attempt should be rate limited');

  const registerBlocked = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: '', email: '', password: '' }),
  });
  assert.equal(registerBlocked.status, 429, 'Register shares the auth limiter');

  const health = await fetch(`${baseUrl}/api/health`, { headers: { 'X-Forwarded-For': ip } });
  assert.equal(health.status, 200, 'General API endpoints must remain available');
});

test('mongo-sanitize strips MongoDB operator and dotted keys from user input', async () => {
  const probe = express();
  probe.use(express.json({ limit: '10kb' }));
  probe.use(sanitizeInput);
  probe.post('/echo', (req, res) => res.json({ body: req.body, query: req.query }));

  const probeServer = probe.listen(0);
  await new Promise((resolve) => probeServer.once('listening', resolve));
  const probeUrl = `http://127.0.0.1:${probeServer.address().port}`;

  try {
    const res = await fetch(`${probeUrl}/echo?safe=ok&$gt=1&a.b=evil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice',
        $ne: null,
        'user.role': 'admin',
        nested: { $where: 'evil()', keep: 1 },
        password: 'p$ssword',
      }),
    });
    assert.equal(res.status, 200);
    const out = await res.json();

    assert.deepEqual(out.body, {
      name: 'Alice',
      nested: { keep: 1 },
      password: 'p$ssword',
    });
    assert.equal(out.query.safe, 'ok');
    assert.equal(out.query.$gt, undefined);
    assert.equal(out.query['a.b'], undefined);
  } finally {
    await new Promise((resolve) => probeServer.close(resolve));
  }
});
