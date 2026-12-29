const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const express = require('express');

process.env.NODE_ENV = 'test';

const { app } = require('../src/server');
const User = require('../src/models/User');
const AuditLog = require('../src/models/AuditLog');
const seedTrustedAccounts = require('../src/config/seedUsers');
const sanitizeInput = require('../src/middleware/sanitizeInput');
const authRoutes = require('../src/routes/authRoutes');
const { passwordResetLimiter } = require('../src/middleware/rateLimiters');

let server;
let baseUrl;

const originalAuditCreate = AuditLog.create;

test.before(async () => {
  AuditLog.create = async () => ({});
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  AuditLog.create = originalAuditCreate;
  await new Promise((resolve) => server.close(resolve));
});

const jsonRequest = (path, options = {}) =>
  fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });

test('seedTrustedAccounts idempotently seeds Marufa, Sonchita, Farjana, Beauty, and @juniv.edu role accounts', async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const store = new Map();

  User.findOne = async ({ email }) => store.get(email) || null;
  User.create = async (doc) => {
    store.set(doc.email, { ...doc });
    return doc;
  };

  try {
    const firstRun = await seedTrustedAccounts();
    assert.equal(firstRun.created, 7);
    assert.equal(firstRun.skipped, 0);

    for (const [email, name, role] of [
      ['marufa@synapse.edu', 'Marufa', 'admin'],
      ['sonchita@synapse.edu', 'Sonchita', 'student'],
      ['farjana@synapse.edu', 'Farjana', 'student'],
      ['beauty@synapse.edu', 'Beauty', 'student'],
      ['admin@juniv.edu', 'Admin', 'admin'],
      ['staff@juniv.edu', 'Staff', 'staff'],
      ['student@juniv.edu', 'Student', 'student'],
    ]) {
      const account = store.get(email);
      assert.ok(account, `Missing seeded account ${email}`);
      assert.equal(account.name, name);
      assert.equal(account.role, role);
    }

    const secondRun = await seedTrustedAccounts();
    assert.equal(secondRun.created, 0);
    assert.equal(secondRun.skipped, 7);
    assert.equal(store.size, 7);
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});

test('POST /api/auth/signup blocks direct admin registration and enforces student role', async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  let createdDoc = null;

  User.findOne = async () => null;
  User.create = async (doc) => {
    createdDoc = doc;
    return { _id: 'signup_id', ...doc };
  };

  try {
    const res = await jsonRequest('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Signup Test',
        email: 'signuptest@synapse.edu',
        password: 'Password@2026',
        role: 'admin',
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.user.role, 'student');
    assert.equal(createdDoc.role, 'student');
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});

test('forgot-password and reset-password issue hashed time-limited tokens and update password', async () => {
  const originalFindOne = User.findOne;
  const originalConsoleInfo = console.info;
  let capturedResetUrl = '';
  console.info = (msg) => {
    if (typeof msg === 'string' && msg.includes('/reset-password?token=')) {
      capturedResetUrl = msg;
    }
  };

  const userRecord = {
    _id: 'usr_reset_1',
    name: 'Sonchita',
    email: 'sonchita@synapse.edu',
    password: 'OldPassword@2026',
    role: 'student',
    resetPasswordToken: null,
    resetPasswordExpires: null,
    async save() {
      return this;
    },
  };

  User.findOne = async (query) => {
    if (query.email === userRecord.email) return userRecord;
    if (
      query.resetPasswordToken &&
      query.resetPasswordToken === userRecord.resetPasswordToken &&
      userRecord.resetPasswordExpires > new Date()
    ) {
      return userRecord;
    }
    return null;
  };

  try {
    const ip = `198.51.100.${Math.floor(Math.random() * 100) + 100}`;
    const forgotRes = await jsonRequest('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: JSON.stringify({ email: 'sonchita@synapse.edu' }),
    });
    assert.equal(forgotRes.status, 200);
    assert.ok(userRecord.resetPasswordToken, 'Hashed token must be saved');
    assert.ok(userRecord.resetPasswordExpires > new Date(), 'Expiry must be in the future');

    const tokenMatch = capturedResetUrl.match(/token=([a-f0-9]+)/);
    assert.ok(tokenMatch, 'Dev reset link should include raw token');
    const rawToken = tokenMatch[1];
    assert.notEqual(rawToken, userRecord.resetPasswordToken, 'DB must store hashed token, not raw');
    const expectedHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    assert.equal(userRecord.resetPasswordToken, expectedHash);

    // Unknown emails still return generic 200 to prevent enumeration
    const unknownRes = await jsonRequest('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: JSON.stringify({ email: 'nobody@synapse.edu' }),
    });
    assert.equal(unknownRes.status, 200);

    // Wrong token is rejected
    const badReset = await jsonRequest('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: JSON.stringify({ token: '0'.repeat(64), password: 'NewPassword@2026' }),
    });
    assert.equal(badReset.status, 400);

    // Valid token updates password and clears reset token fields
    const okReset = await jsonRequest('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: JSON.stringify({ token: rawToken, password: 'NewPassword@2026' }),
    });
    assert.equal(okReset.status, 200);
    assert.equal(userRecord.password, 'NewPassword@2026');
    assert.equal(userRecord.resetPasswordToken, null);
    assert.equal(userRecord.resetPasswordExpires, null);
  } finally {
    User.findOne = originalFindOne;
    console.info = originalConsoleInfo;
  }
});

test('forgot-password route enforces passwordResetLimiter', async () => {
  const layer = authRoutes.stack.find(
    (l) => l.route && l.route.path === '/forgot-password' && l.route.methods.post
  );
  assert.ok(layer);
  assert.equal(layer.route.stack[0].handle, passwordResetLimiter);

  const ip = `203.0.113.${Math.floor(Math.random() * 150) + 10}`;
  const headers = { 'X-Forwarded-For': ip, 'Content-Type': 'application/json' };
  const originalFindOne = User.findOne;
  User.findOne = async () => null;

  try {
    for (let i = 1; i <= 10; i += 1) {
      const res = await jsonRequest('/api/auth/forgot-password', {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: 'nobody@synapse.edu' }),
      });
      assert.equal(res.status, 200);
    }

    const blocked = await jsonRequest('/api/auth/forgot-password', {
      method: 'POST',
      headers,
      body: JSON.stringify({ email: 'nobody@synapse.edu' }),
    });
    assert.equal(blocked.status, 429);
  } finally {
    User.findOne = originalFindOne;
  }
});

test('sanitizeInput strips XSS payloads while preserving secret password characters', async () => {
  const probe = express();
  probe.use(express.json({ limit: '10kb' }));
  probe.use(sanitizeInput);
  probe.post('/echo', (req, res) => res.json({ body: req.body, query: req.query }));

  const probeServer = probe.listen(0);
  await new Promise((resolve) => probeServer.once('listening', resolve));
  const probeUrl = `http://127.0.0.1:${probeServer.address().port}`;

  try {
    const res = await fetch(`${probeUrl}/echo?q=<script>alert(1)</script>hello`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '<script>evil()</script>Marufa<img src=x onerror=alert(1)>',
        bio: 'javascript:alert(1) safe text',
        password: 'P@ss<word>$1',
      }),
    });
    assert.equal(res.status, 200);
    const out = await res.json();
    assert.equal(out.body.name, 'Marufa');
    assert.equal(out.body.bio.includes('javascript:'), false);
    assert.equal(out.body.password, 'P@ss<word>$1');
    assert.equal(out.query.q, 'hello');
  } finally {
    await new Promise((resolve) => probeServer.close(resolve));
  }
});
