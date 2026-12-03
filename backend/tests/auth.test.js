const { api, connect, disconnect, clear, registerCustomer, createAdmin, auth } = require('./helpers');

beforeAll(connect);
afterAll(disconnect);
beforeEach(clear);

describe('auth', () => {
  test('registers a customer, hashes the password and never exposes it', async () => {
    const { res } = await registerCustomer();
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('customer');
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|Passw0rdX/);
    const User = require('../src/models/User');
    const u = await User.findOne({}).select('+passwordHash');
    expect(u.passwordHash).not.toBe('Passw0rdX');
  });

  test('ignores a role sent by the client', async () => {
    const { res } = await registerCustomer({ role: 'admin' });
    expect(res.body.data.user.role).toBe('customer');
  });

  test('duplicate email -> 409', async () => {
    const { body } = await registerCustomer({ email: 'dup@example.com' });
    const res = await api().post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });

  test('login success and wrong password', async () => {
    const { body } = await registerCustomer({ email: 'a@example.com' });
    expect((await api().post('/api/auth/login').send({ email: body.email, password: body.password })).status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: body.email, password: 'WrongPass1' })).status).toBe(401);
  });

  test('/me returns the current user', async () => {
    const { token } = await registerCustomer();
    const res = await api().get('/api/auth/me').set(auth(token));
    expect(res.status).toBe(200);
  });

  test('customer gets 403 on admin APIs, anonymous gets 401', async () => {
    const { token } = await registerCustomer();
    expect((await api().get('/api/admin/dashboard').set(auth(token))).status).toBe(403);
    expect((await api().get('/api/catering/equipment').set(auth(token))).status).toBe(403);
    expect((await api().get('/api/admin/dashboard')).status).toBe(401);
  });

  test('admin login rejects customers; admin can reach admin APIs', async () => {
    const { body } = await registerCustomer({ email: 'c@example.com' });
    expect((await api().post('/api/auth/admin/login').send({ email: body.email, password: body.password })).status).toBe(401);
    const adminToken = await createAdmin();
    expect((await api().get('/api/admin/dashboard').set(auth(adminToken))).status).toBe(200);
  });

  test('forgot password gives the same answer for unknown emails and sets no token', async () => {
    const User = require('../src/models/User');
    const known = await registerCustomer({ email: 'known@example.com' });
    const a = await api().post('/api/auth/forgot-password').send({ email: 'known@example.com' });
    const b = await api().post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body.message).toBe(b.body.message);
    const u = await User.findOne({ email: known.body.email }).select('+resetPasswordHash +resetPasswordExpires');
    expect(u.resetPasswordHash).toBeTruthy();
    expect(JSON.stringify(a.body)).not.toMatch(/token|resetPasswordHash/);
  });

  test('reset password: valid token works once, new password logs in, old one does not', async () => {
    const User = require('../src/models/User');
    const authService = require('../src/services/authService');
    const { body } = await registerCustomer({ email: 'reset@example.com' });
    const token = await authService.issueResetToken(await User.findOne({ email: body.email }));
    const res = await api().post('/api/auth/reset-password').send({ token, password: 'NewPassw0rd' });
    expect(res.status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: body.email, password: 'NewPassw0rd' })).status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: body.email, password: body.password })).status).toBe(401);
    expect((await api().post('/api/auth/reset-password').send({ token, password: 'AnotherPass1' })).status).toBe(400);
  });

  test('reset password rejects expired, bad and weak input', async () => {
    const User = require('../src/models/User');
    const authService = require('../src/services/authService');
    const { body } = await registerCustomer({ email: 'exp@example.com' });
    const user = await User.findOne({ email: body.email });
    const token = await authService.issueResetToken(user);
    await User.updateOne({ _id: user._id }, { resetPasswordExpires: new Date(Date.now() - 1000) });
    expect((await api().post('/api/auth/reset-password').send({ token, password: 'NewPassw0rd' })).status).toBe(400);
    expect((await api().post('/api/auth/reset-password').send({ token: 'a'.repeat(64), password: 'NewPassw0rd' })).status).toBe(400);
    expect((await api().post('/api/auth/reset-password').send({ token, password: 'short' })).status).toBe(400);
  });
});
