const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { app } = require('../src/server');
const User = require('../src/models/User');
const AuditLog = require('../src/models/AuditLog');
const getJwtSecret = require('../src/config/jwtSecret');
const { protect, authorize } = require('../src/middleware/authMiddleware');
const { authLimiter } = require('../src/middleware/rateLimiters');
const authRoutes = require('../src/routes/authRoutes');
const seatingRoutes = require('../src/routes/seatingRoutes');
const inventoryRoutes = require('../src/routes/inventoryRoutes');
const roomRoutes = require('../src/routes/roomRoutes');
const ticketRoutes = require('../src/routes/ticketRoutes');

let server;
let baseUrl;

const originalAuditCreate = AuditLog.create;

test.before(async () => {
  // Audit writes are fail-open; stub them so these DB-free tests don't wait on Mongo buffering.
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

const signToken = (payload) => jwt.sign(payload, getJwtSecret(), { expiresIn: '1h' });

const routeHandlers = (router, method, path) => {
  const layer = router.stack.find(
    (l) => l.route && l.route.path === path && l.route.methods[method]
  );
  assert.ok(layer, `Route ${method.toUpperCase()} ${path} not found`);
  return layer.route.stack.map((s) => s.handle);
};

test('authorize middleware allows permitted roles and rejects others', async () => {
  const post = (req, res) => res.json({ ok: true });
  const guard = authorize('admin', 'staff');
  const call = (user) =>
    new Promise((resolve) => {
      const req = user ? { user } : {};
      const res = {
        statusCode: 200,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(body) {
          resolve({ status: this.statusCode, body });
        },
      };
      guard(req, res, () => post(req, res));
    });

  const allowed = await call({ role: 'admin' });
  assert.equal(allowed.status, 200);
  assert.deepEqual(allowed.body, { ok: true });

  const forbidden = await call({ role: 'student' });
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.body.error, 'Forbidden');

  const unauthenticated = await call(null);
  assert.equal(unauthenticated.status, 401);
});

test('protect rejects missing, invalid, and production demo tokens', async () => {
  const noToken = await jsonRequest('/api/auth/me');
  assert.equal(noToken.status, 401);

  const badToken = await jsonRequest('/api/auth/me', {
    headers: { Authorization: 'Bearer not-a-valid-jwt' },
  });
  assert.equal(badToken.status, 401);

  const originalEnv = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    const demoToken = await jsonRequest('/api/auth/me', {
      headers: { Authorization: 'Bearer synapse_jwt_admin_12345' },
    });
    assert.equal(demoToken.status, 401, 'Demo tokens must be blocked in production');
  } finally {
    process.env.NODE_ENV = originalEnv;
  }
});

test('public registration always creates a student role, ignoring client-supplied role', async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  let createdDoc = null;

  User.findOne = async () => null;
  User.create = async (doc) => {
    createdDoc = doc;
    return {
      _id: 'stub_user_id',
      ...doc,
      matchPassword: async () => true,
    };
  };

  try {
    const res = await jsonRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Role Test',
        email: 'roletest@synapse.edu',
        password: 'Student@2026',
        role: 'admin',
      }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.user.role, 'student');
    assert.equal(createdDoc.role, 'student', 'Server must ignore req.body.role');
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});

test('PATCH /api/auth/users/:id/role is admin-only with self-demotion guard', async () => {
  const originalFindById = User.findById;
  const originalCountDocuments = User.countDocuments;

  const adminUser = {
    _id: 'admin_1',
    name: 'Dr. Evelyn Reed',
    email: 'admin@synapse.edu',
    role: 'admin',
    select() {
      return Promise.resolve(this);
    },
  };
  const studentUser = {
    _id: 'student_1',
    name: 'Alex Vance',
    email: 'student@synapse.edu',
    role: 'student',
    saved: false,
    select() {
      return Promise.resolve(this);
    },
    async save() {
      this.saved = true;
    },
  };

  // Mimic a Mongoose Query: chainable .select() and awaitable (thenable).
  User.findById = (id) => {
    const target =
      String(id) === 'admin_1' ? adminUser : String(id) === 'student_1' ? studentUser : null;
    return {
      select: () => Promise.resolve(target),
      then: (resolve, reject) => Promise.resolve(target).then(resolve, reject),
    };
  };
  User.countDocuments = async () => 1;

  const adminToken = signToken({ id: 'admin_1', role: 'admin' });
  const studentToken = signToken({ id: 'student_1', role: 'student' });
  const auth = (token) => ({ Authorization: `Bearer ${token}` });

  try {
    const noToken = await jsonRequest('/api/auth/users/student_1/role', {
      method: 'PATCH',
      body: JSON.stringify({ role: 'staff' }),
    });
    assert.equal(noToken.status, 401);

    const asStudent = await jsonRequest('/api/auth/users/admin_1/role', {
      method: 'PATCH',
      headers: auth(studentToken),
      body: JSON.stringify({ role: 'staff' }),
    });
    assert.equal(asStudent.status, 403);

    const selfChange = await jsonRequest('/api/auth/users/admin_1/role', {
      method: 'PATCH',
      headers: auth(adminToken),
      body: JSON.stringify({ role: 'student' }),
    });
    assert.equal(selfChange.status, 400);

    const invalidRole = await jsonRequest('/api/auth/users/student_1/role', {
      method: 'PATCH',
      headers: auth(adminToken),
      body: JSON.stringify({ role: 'superuser' }),
    });
    assert.equal(invalidRole.status, 400);

    studentUser.role = 'admin';
    const lastAdminDemotion = await jsonRequest('/api/auth/users/student_1/role', {
      method: 'PATCH',
      headers: auth(adminToken),
      body: JSON.stringify({ role: 'student' }),
    });
    assert.equal(lastAdminDemotion.status, 400, 'Cannot demote the last administrator');

    studentUser.role = 'student';
    studentUser.saved = false;
    const promote = await jsonRequest('/api/auth/users/student_1/role', {
      method: 'PATCH',
      headers: auth(adminToken),
      body: JSON.stringify({ role: 'staff' }),
    });
    assert.equal(promote.status, 200);
    assert.equal(studentUser.role, 'staff');
    assert.equal(studentUser.saved, true);
  } finally {
    User.findById = originalFindById;
    User.countDocuments = originalCountDocuments;
  }
});

test('privileged mutating routes are guarded by protect/authorize', () => {
  const isAuthorizeGuard = (handler) => {
    let forbidden = false;
    handler(
      { headers: {}, user: { role: 'student' } },
      {
        status(code) {
          forbidden = code === 403;
          return this;
        },
        json() {
          return this;
        },
      },
      () => {}
    );
    return forbidden;
  };

  const assertProtected = (router, method, path, requiresRoles) => {
    const handlers = routeHandlers(router, method, path);
    assert.equal(handlers[0], protect, `${method.toUpperCase()} ${path} must use protect`);
    if (requiresRoles) {
      assert.ok(
        handlers.some(isAuthorizeGuard),
        `${method.toUpperCase()} ${path} must use authorize`
      );
    }
  };

  assertProtected(authRoutes, 'patch', '/users/:id/role', ['admin']);
  assert.deepEqual(routeHandlers(authRoutes, 'post', '/login')[0], authLimiter);
  assert.deepEqual(routeHandlers(authRoutes, 'post', '/register')[0], authLimiter);

  assertProtected(seatingRoutes, 'post', '/claim');
  assertProtected(seatingRoutes, 'post', '/vacate');
  assertProtected(seatingRoutes, 'post', '/exam-reallocate', ['teacher', 'staff', 'admin']);
  assertProtected(seatingRoutes, 'post', '/manual-allocate', ['teacher', 'staff', 'admin']);
  assertProtected(seatingRoutes, 'post', '/reset/:roomId', ['teacher', 'staff', 'admin']);

  assertProtected(inventoryRoutes, 'post', '/', ['staff', 'admin']);
  assertProtected(inventoryRoutes, 'put', '/ec-lab/table/:tableId', ['staff', 'teacher', 'admin']);
  assertProtected(roomRoutes, 'post', '/seed', ['admin']);
  assertProtected(ticketRoutes, 'post', '/pc/:pcId/status', ['staff', 'teacher', 'admin']);
  assertProtected(ticketRoutes, 'post', '/pc/:pcId/note');
});
