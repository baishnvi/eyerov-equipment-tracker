import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { io as createSocketClient } from 'socket.io-client';
import supertest from 'supertest';

// Configure an isolated test environment before any application module is loaded.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/eyerov_equipment_tracker_test';
process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { default: app } = await import('../app.js');
const { connectDatabase, disconnectDatabase } = await import('../config/db.js');
const { initSocket, closeSocket } = await import('../sockets/index.js');

const request = supertest(app);

const account = {
  name: 'Test Operator',
  email: `test.${Date.now()}.${crypto.randomBytes(3).toString('hex')}@eyerov.test`,
  password: 'TestPass123',
};

let httpServer;
let baseUrl;
let token;
let socketA;
let socketB;
const openSockets = [];

function connectSocket(authToken) {
  return new Promise((resolve, reject) => {
    const socket = createSocketClient(baseUrl, {
      auth: authToken ? { token: authToken } : {},
      transports: ['websocket'],
      reconnection: false,
      forceNew: true,
      timeout: 4000,
    });

    // Attach before the handshake completes so the server's first event cannot be missed.
    const ready = new Promise((resolveReady) => {
      socket.once('socket:ready', resolveReady);
    });

    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error('Socket connection timed out.'));
    }, 4000);

    socket.once('connect', () => {
      clearTimeout(timer);
      openSockets.push(socket);
      resolve({ socket, ready });
    });

    socket.once('connect_error', (error) => {
      clearTimeout(timer);
      socket.disconnect();
      reject(error);
    });
  });
}

function waitForEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, handler);
      reject(new Error(`Timed out waiting for "${eventName}".`));
    }, timeoutMs);

    function handler(payload) {
      clearTimeout(timer);
      socket.off(eventName, handler);
      resolve(payload);
    }

    socket.on(eventName, handler);
  });
}

async function expectNoEvent(socket, eventName, action, waitMs = 300) {
  let received = false;
  const listener = () => {
    received = true;
  };

  socket.on(eventName, listener);
  await action();
  await new Promise((resolve) => setTimeout(resolve, waitMs));
  socket.off(eventName, listener);

  assert.equal(received, false, `Did not expect "${eventName}" to be emitted.`);
}

function withAuth(req) {
  return req.set('Authorization', `Bearer ${token}`);
}

before(async () => {
  await connectDatabase(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();

  httpServer = http.createServer(app);
  initSocket(httpServer);
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

after(async () => {
  for (const socket of openSockets) {
    socket.disconnect();
  }

  await new Promise((resolve) => closeSocket(resolve));

  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }

  await disconnectDatabase();
});

describe('Health and authentication', () => {
  it('returns a healthy status from GET /api/health', async () => {
    const response = await request.get('/api/health').expect(200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.status, 'ok');
  });

  it('blocks equipment endpoints without a token', async () => {
    const response = await request.get('/api/equipment').expect(401);
    assert.equal(response.body.success, false);
  });

  it('validates registration fields', async () => {
    const response = await request
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'short' })
      .expect(400);

    assert.equal(response.body.success, false);
    const fields = response.body.errors.map((item) => item.field);
    assert.ok(fields.includes('name'));
    assert.ok(fields.includes('email'));
    assert.ok(fields.includes('password'));
  });

  it('registers a new account and returns a JWT', async () => {
    const response = await request.post('/api/auth/register').send(account).expect(201);

    assert.equal(response.body.success, true);
    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.email, account.email);
    assert.equal(response.body.data.user.password, undefined);
    token = response.body.data.token;
  });

  it('rejects duplicate email registration with 409', async () => {
    const response = await request.post('/api/auth/register').send(account).expect(409);
    assert.equal(response.body.success, false);
  });

  it('rejects an incorrect password with 401', async () => {
    await request
      .post('/api/auth/login')
      .send({ email: account.email, password: 'WrongPass123' })
      .expect(401);
  });

  it('signs in with valid credentials', async () => {
    const response = await request
      .post('/api/auth/login')
      .send({ email: account.email, password: account.password })
      .expect(200);

    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.name, account.name);
    token = response.body.data.token;
  });

  it('returns the current user from GET /api/auth/me', async () => {
    const response = await withAuth(request.get('/api/auth/me')).expect(200);
    assert.equal(response.body.data.user.email, account.email);
  });
});

describe('Socket.IO authentication', () => {
  it('rejects socket handshakes without a JWT', async () => {
    await assert.rejects(() => connectSocket(null), /Unauthorized/);
  });

  it('accepts authenticated sockets and emits socket:ready', async () => {
    const first = await connectSocket(token);
    socketA = first.socket;
    const readyA = await first.ready;

    const second = await connectSocket(token);
    socketB = second.socket;

    assert.ok(socketA.connected);
    assert.ok(socketB.connected);
    assert.equal(readyA.user.email, account.email);
    assert.equal(readyA.user.name, account.name);
  });
});

describe('Equipment CRUD and real-time events', () => {
  let equipmentId;

  it('starts with an empty register', async () => {
    const response = await withAuth(request.get('/api/equipment')).expect(200);
    assert.equal(response.body.count, 0);
    assert.deepEqual(response.body.data, []);
  });

  it('validates create payloads without emitting an event', async () => {
    await expectNoEvent(socketA, 'equipment:created', async () => {
      const response = await withAuth(request.post('/api/equipment'))
        .send({ name: 'X', type: 'Submarine', status: 'Lost' })
        .expect(400);
      const fields = response.body.errors.map((item) => item.field);
      assert.ok(fields.includes('name'));
      assert.ok(fields.includes('type'));
      assert.ok(fields.includes('status'));
    });
  });

  it('creates equipment, persists it, and broadcasts equipment:created to all clients', async () => {
    const eventA = waitForEvent(socketA, 'equipment:created');
    const eventB = waitForEvent(socketB, 'equipment:created');

    const response = await withAuth(request.post('/api/equipment'))
      .set('X-Socket-Id', socketA.id)
      .send({ name: 'Falcon ROV Unit 01', type: 'ROV System', status: 'Available' })
      .expect(201);

    const created = response.body.data;
    equipmentId = created.id;

    assert.equal(created.name, 'Falcon ROV Unit 01');
    assert.equal(created.type, 'ROV System');
    assert.equal(created.status, 'Available');
    assert.ok(created.id);
    assert.equal(created._id, undefined);
    assert.ok(created.createdAt);
    assert.ok(created.updatedAt);

    const [receivedA, receivedB] = await Promise.all([eventA, eventB]);

    for (const received of [receivedA, receivedB]) {
      assert.equal(received.equipment.id, equipmentId);
      assert.equal(received.meta.originSocketId, socketA.id);
      assert.equal(received.meta.actor.name, account.name);
    }

    const list = await withAuth(request.get('/api/equipment')).expect(200);
    assert.equal(list.body.count, 1);
    assert.equal(list.body.data[0].id, equipmentId);

    const single = await withAuth(request.get(`/api/equipment/${equipmentId}`)).expect(200);
    assert.equal(single.body.data.name, 'Falcon ROV Unit 01');
  });

  it('defaults status to Available when omitted', async () => {
    const response = await withAuth(request.post('/api/equipment'))
      .send({ name: 'Spare Tether Spool', type: 'Tether & Umbilical' })
      .expect(201);

    assert.equal(response.body.data.status, 'Available');
    await withAuth(request.delete(`/api/equipment/${response.body.data.id}`)).expect(200);
  });

  it('returns 404 for a missing equipment id and 400 for a malformed id', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    await withAuth(request.get(`/api/equipment/${missingId}`)).expect(404);
    const invalid = await withAuth(request.get('/api/equipment/not-an-id')).expect(400);
    assert.equal(invalid.body.success, false);
  });

  it('changes status, updates the database, and broadcasts equipment:updated', async () => {
    const eventA = waitForEvent(socketA, 'equipment:updated');
    const eventB = waitForEvent(socketB, 'equipment:updated');

    const response = await withAuth(request.put(`/api/equipment/${equipmentId}`))
      .set('X-Socket-Id', socketB.id)
      .send({ status: 'In Use' })
      .expect(200);

    assert.equal(response.body.data.status, 'In Use');
    assert.equal(response.body.data.name, 'Falcon ROV Unit 01');

    const [receivedA, receivedB] = await Promise.all([eventA, eventB]);

    for (const received of [receivedA, receivedB]) {
      assert.equal(received.equipment.id, equipmentId);
      assert.equal(received.equipment.status, 'In Use');
      assert.equal(received.meta.change, 'status');
      assert.equal(received.meta.originSocketId, socketB.id);
    }

    const persisted = await withAuth(request.get(`/api/equipment/${equipmentId}`)).expect(200);
    assert.equal(persisted.body.data.status, 'In Use');
  });

  it('updates equipment details and broadcasts equipment:updated with change=details', async () => {
    const event = waitForEvent(socketA, 'equipment:updated');

    const response = await withAuth(request.put(`/api/equipment/${equipmentId}`))
      .send({ name: 'Falcon ROV Unit 01 — Refurbished', type: 'ROV System', status: 'In Use' })
      .expect(200);

    assert.equal(response.body.data.name, 'Falcon ROV Unit 01 — Refurbished');

    const received = await event;
    assert.equal(received.meta.change, 'details');
    assert.equal(received.equipment.name, 'Falcon ROV Unit 01 — Refurbished');
  });

  it('rejects invalid or empty updates without emitting an event', async () => {
    await expectNoEvent(socketA, 'equipment:updated', async () => {
      await withAuth(request.put(`/api/equipment/${equipmentId}`))
        .send({ status: 'Broken' })
        .expect(400);
      await withAuth(request.put(`/api/equipment/${equipmentId}`)).send({}).expect(400);
    });
  });

  it('rejects unknown fields on create and update without emitting an event', async () => {
    await expectNoEvent(socketA, 'equipment:created', async () => {
      const response = await withAuth(request.post('/api/equipment'))
        .send({ name: 'Unexpected Payload', type: 'Other', serialNumber: 'ABC-123' })
        .expect(400);

      assert.equal(response.body.success, false);
      assert.deepEqual(
        response.body.errors.map((item) => item.field),
        ['serialNumber'],
      );
    });

    await expectNoEvent(socketA, 'equipment:updated', async () => {
      const response = await withAuth(request.put(`/api/equipment/${equipmentId}`))
        .send({ stat: 'Available' })
        .expect(400);

      assert.deepEqual(
        response.body.errors.map((item) => item.field),
        ['stat'],
      );
    });

    const persisted = await withAuth(request.get(`/api/equipment/${equipmentId}`)).expect(200);
    assert.equal(persisted.body.data.name, 'Falcon ROV Unit 01 — Refurbished');
  });

  it('skips the database write and event when an update changes nothing', async () => {
    await expectNoEvent(socketA, 'equipment:updated', async () => {
      const response = await withAuth(request.put(`/api/equipment/${equipmentId}`))
        .send({ status: 'In Use' })
        .expect(200);
      assert.equal(response.body.message, 'No changes were needed.');
    });
  });

  it('supports search, type, and status filters', async () => {
    await withAuth(request.post('/api/equipment'))
      .send({ name: '4K Low-Light Camera', type: 'Camera', status: 'Maintenance' })
      .expect(201);

    const search = await withAuth(request.get('/api/equipment?search=falcon')).expect(200);
    assert.equal(search.body.count, 1);

    const type = await withAuth(request.get('/api/equipment?type=Camera')).expect(200);
    assert.equal(type.body.count, 1);
    assert.equal(type.body.data[0].type, 'Camera');

    const status = await withAuth(request.get('/api/equipment?status=Maintenance')).expect(200);
    assert.equal(status.body.count, 1);

    const combined = await withAuth(
      request.get('/api/equipment?search=low-light&type=Camera&status=Maintenance'),
    ).expect(200);
    assert.equal(combined.body.count, 1);

    await withAuth(request.get('/api/equipment?status=Broken')).expect(400);
  });

  it('deletes equipment and broadcasts equipment:deleted to all clients', async () => {
    const eventA = waitForEvent(socketA, 'equipment:deleted');
    const eventB = waitForEvent(socketB, 'equipment:deleted');

    const response = await withAuth(request.delete(`/api/equipment/${equipmentId}`))
      .set('X-Socket-Id', socketA.id)
      .expect(200);

    assert.equal(response.body.data.id, equipmentId);

    const [receivedA, receivedB] = await Promise.all([eventA, eventB]);

    for (const received of [receivedA, receivedB]) {
      assert.equal(received.equipment.id, equipmentId);
      assert.equal(received.meta.originSocketId, socketA.id);
    }

    await withAuth(request.get(`/api/equipment/${equipmentId}`)).expect(404);
    await withAuth(request.delete(`/api/equipment/${equipmentId}`)).expect(404);
  });
});
