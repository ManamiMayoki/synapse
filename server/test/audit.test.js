const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const { app } = require('../src/server');
const AuditLog = require('../src/models/AuditLog');
const User = require('../src/models/User');
const getJwtSecret = require('../src/config/jwtSecret');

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

const signToken = (payload) => jwt.sign(payload, getJwtSecret(), { expiresIn: '1h' });

test('GET /api/audit is admin-only', async () => {
  const originalFindById = User.findById;
  // Stub Mongoose Query: protect calls User.findById(id).select(...)
  User.findById = (id) => ({
    select: async () => ({
      _id: String(id),
      name: 'Test User',
      email: 'test@synapse.edu',
      role: String(id) === 'admin_1' ? 'admin' : String(id) === 'staff_1' ? 'staff' : 'student',
    }),
  });

  try {
    const noToken = await fetch(`${baseUrl}/api/audit`);
    assert.equal(noToken.status, 401);

    const studentToken = signToken({ id: 'student_1', role: 'student' });
    const asStudent = await fetch(`${baseUrl}/api/audit`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(asStudent.status, 403);

    const staffToken = signToken({ id: 'staff_1', role: 'staff' });
    const asStaff = await fetch(`${baseUrl}/api/audit`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.equal(asStaff.status, 403);
  } finally {
    User.findById = originalFindById;
  }
});

test('recordAudit fails open and captures actor/action/target/details', async () => {
  const originalCreate = AuditLog.create;
  let captured = null;
  AuditLog.create = async (doc) => {
    captured = doc;
    return doc;
  };

  const { recordAudit } = require('../src/middleware/auditLog');
  try {
    await recordAudit({
      req: { user: { _id: 'admin_1', name: 'Dr. Evelyn Reed', email: 'admin@synapse.edu', role: 'admin' } },
      action: 'role.changed',
      targetType: 'user',
      targetId: 'student_1',
      details: 'student → staff',
    });
    assert.deepEqual(captured, {
      actorId: 'admin_1',
      actorName: 'Dr. Evelyn Reed',
      actorEmail: 'admin@synapse.edu',
      actorRole: 'admin',
      action: 'role.changed',
      targetType: 'user',
      targetId: 'student_1',
      details: 'student → staff',
    });

    // A DB failure must never throw into the primary request handler.
    AuditLog.create = async () => {
      throw new Error('Mongo unavailable');
    };
    await assert.doesNotReject(() =>
      recordAudit({ req: {}, action: 'seat.claimed', targetId: 'pc_01' })
    );
  } finally {
    AuditLog.create = originalCreate;
  }
});

test('GET /api/audit returns logs for an admin token', async () => {
  const originalFindById = User.findById;
  const originalFind = AuditLog.find;
  User.findById = () => ({
    select: async () => ({ _id: 'admin_1', name: 'Dr. Evelyn Reed', email: 'admin@synapse.edu', role: 'admin' }),
  });
  AuditLog.find = () => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [
          {
            _id: 'log_1',
            actorName: 'Dr. Evelyn Reed',
            action: 'role.changed',
            details: 'student → staff',
            createdAt: new Date().toISOString(),
          },
        ],
      }),
    }),
  });

  const adminToken = signToken({ id: 'admin_1', role: 'admin' });
  try {
    const res = await fetch(`${baseUrl}/api/audit?limit=10`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.logs.length, 1);
    assert.equal(body.logs[0].action, 'role.changed');
  } finally {
    AuditLog.find = originalFind;
    User.findById = originalFindById;
  }
});
