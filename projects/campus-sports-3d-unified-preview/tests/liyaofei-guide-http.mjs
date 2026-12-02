// 李垚飞 · 24001010723 · 2026-12-01 · 仅对独立 QA 实例执行写操作。
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const liyaofeiBase = 'http://127.0.0.1:8787';
const liyaofeiAdminPassword = process.env.MOTION_QA_ADMIN;
assert(liyaofeiAdminPassword, '请仅为本次验收进程注入 QA 管理员凭据');
const liyaofeiTag = randomBytes(5).toString('hex');
const liyaofeiLogin = (username, password) => liyaofeiRequest('POST', '/auth/login', 200, { username, password });
async function liyaofeiRequest(method, path, expected, body, auth) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${auth}`;
  const response = await fetch(liyaofeiBase + '/api' + path, { method, headers,
    body: body === undefined ? undefined : JSON.stringify(body) });
  const result = await response.json().catch(() => null);
  assert.equal(response.status, expected, `${method} ${path} HTTP`);
  assert.equal(result?.code, expected, `${method} ${path} envelope`);
  return result.data;
}
const liyaofeiPaths = ['/admin/venues/page', '/admin/users/page', '/admin/activities', '/admin/stats/overview'];
for (const path of liyaofeiPaths) await liyaofeiRequest('GET', path, 401);
const { accessToken: admin } = await liyaofeiLogin('campus_admin', liyaofeiAdminPassword);
const liyaofeiOverview = () => liyaofeiRequest('GET', liyaofeiPaths[3], 200, undefined, admin);
const before = await liyaofeiOverview();
assert.equal(before.bookings, before.confirmed + before.cancelled);
const liyaofeiGetPage = (path, query) => liyaofeiRequest('GET', `${path}?${query}`, 200, undefined, admin);
for (const path of liyaofeiPaths.slice(0, 3)) {
  const a = await liyaofeiGetPage(path, 'size=1&page=1');
  const b = await liyaofeiGetPage(path, 'size=1&page=2');
  assert.equal(a.page, 1); assert.equal(b.page, 2);
  assert.equal(a.size, 1); assert.equal(b.total, a.total);
  assert.equal(a.items.length, 1);
  assert.equal(b.items.length, a.total > 1 ? 1 : 0);
  if (b.items.length) assert.notEqual(a.items[0].id, b.items[0].id);
  await liyaofeiRequest('GET', `${path}?page=0&size=51`, 400, undefined, admin);
}
console.log('PASS three independent server-side pages, bounded parameters and unauthenticated rejection');

const username = `guide_${liyaofeiTag}`, password = randomBytes(19).toString('hex');
await liyaofeiRequest('POST', '/auth/register', 400, { username, password, displayName: 'QA student', email: 'bad@nodot' });
const user = await liyaofeiRequest('POST', '/admin/users', 201, { username, password, displayName: 'QA student', email: 'qa@example.test' }, admin);
assert.equal('email' in user, false);
const { accessToken: student } = await liyaofeiLogin(username, password);
assert.equal((await liyaofeiRequest('GET', '/me', 200, undefined, student)).email, 'qa@example.test');
assert.equal('email' in (await liyaofeiGetPage(liyaofeiPaths[1], `q=${username}`)).items[0], false);
for(const [email,expected] of [['changed@example.test','changed@example.test'],['','']]) {
  assert.equal((await liyaofeiRequest('PUT', '/me', 200, { displayName:'QA student', preferredSports:[], notifications:false, email }, student)).email,expected);
}
console.log('PASS optional email rejects incorrect format; owner-only read, update and clear');
for (const path of liyaofeiPaths) await liyaofeiRequest('GET', path, 403, undefined, student);
await liyaofeiRequest('POST', '/admin/activities', 403, {}, student);
await liyaofeiRequest('DELETE', `/admin/users/${user.id}`, 403, undefined, student);
assert.equal((await liyaofeiGetPage(liyaofeiPaths[1], `q=${username}`)).items[0].id, user.id);
const editedUser = await liyaofeiRequest('PUT', `/admin/users/${user.id}`, 200, { displayName: 'QA renamed', enabled: true }, admin);
assert.equal(editedUser.displayName, 'QA renamed');
assert.equal((await liyaofeiRequest('GET', `/admin/users/${user.id}`, 200, undefined, admin)).displayName, 'QA renamed');

const venueId = `qa-guide-${liyaofeiTag}`;
const venue = { name: `QA venue ${liyaofeiTag}`, location: 'QA campus', description: 'QA local only', category: '篮球', open: true, facilities: ['Basket'], rules: ['Training only'] };
await liyaofeiRequest('POST', '/venues', 201, { id: venueId, venue, capacity: 5 }, admin);
assert.equal((await liyaofeiGetPage(liyaofeiPaths[0], `q=${liyaofeiTag}`)).items[0].id, venueId);
await liyaofeiRequest('PUT', `/venues/${venueId}`, 200, { ...venue, description: 'QA changed' }, admin);
assert.equal((await liyaofeiRequest('GET', `/venues/${venueId}`, 200)).description, 'QA changed');

const { date } = await liyaofeiRequest('GET', '/config', 200);
const tomorrow = new Date(Date.parse(date) + 2 * 86400000).toISOString().slice(0, 10);
const activityId = `qa-act-${liyaofeiTag}`;
const activity = { venueId, title: `QA activity ${liyaofeiTag}`, category: '篮球', location: 'QA campus', capacity: 3,
  status: 'open', scheduledDate: tomorrow, startTime: '10:00', endTime: '11:00', description: 'QA event details', rules: ['Training only'] };
await liyaofeiRequest('POST', '/admin/activities', 400, { id: activityId, activity: { ...activity, endTime: '09:00' } }, admin);
await liyaofeiRequest('POST', '/admin/activities', 201, { id: activityId, activity }, admin);
assert.equal((await liyaofeiGetPage(liyaofeiPaths[2], `q=${liyaofeiTag}`)).items[0].id, activityId);
await liyaofeiRequest('PUT', `/admin/activities/${activityId}`, 200, { ...activity, description: 'QA updated details' }, admin);
assert.equal((await liyaofeiRequest('GET', `/activities/${activityId}`, 200)).description, 'QA updated details');
await liyaofeiRequest('DELETE', `/venues/${venueId}`, 409, undefined, admin);
await liyaofeiRequest('PUT', `/activities/${activityId}/favorite`, 200, { enabled: true }, student);
await liyaofeiRequest('PUT', `/activities/${activityId}/signup`, 200, { enabled: true }, student);
await liyaofeiRequest('DELETE', `/admin/activities/${activityId}`, 409, undefined, admin);
await liyaofeiRequest('PUT', `/activities/${activityId}/signup`, 200, { enabled: false }, student);

const booking = await liyaofeiRequest('POST', '/bookings', 201, { venueId, date: tomorrow, slotId: 'morning' }, student);
const during = await liyaofeiOverview();
for (const key of ['venues', 'activities', 'users', 'bookings', 'confirmed']) assert.equal(during[key], before[key] + 1, key);
await liyaofeiRequest('DELETE', `/admin/activities/${activityId}`, 200, undefined, admin);
await liyaofeiRequest('GET', `/activities/${activityId}`, 404);
assert.deepEqual((await liyaofeiGetPage(liyaofeiPaths[2], `q=${liyaofeiTag}`)).items, []);
assert.deepEqual((await liyaofeiRequest('GET', '/me/activities', 200, undefined, student)).favorites, []);
assert.equal((await liyaofeiRequest('GET', '/bookings', 200, undefined, student))[0].id, booking.id);
await liyaofeiRequest('DELETE', `/venues/${venueId}`, 409, undefined, admin);
await liyaofeiRequest('PATCH', `/bookings/${booking.id}/cancel`, 200, undefined, student);
await liyaofeiRequest('DELETE', `/venues/${venueId}`, 200, undefined, admin);
await liyaofeiRequest('GET', `/venues/${venueId}`, 404);
await liyaofeiRequest('DELETE', `/admin/users/${user.id}`, 200, undefined, admin);
await liyaofeiRequest('GET', '/me', 401, undefined, student);
const after = await liyaofeiOverview();
for (const key of ['venues', 'activities', 'users', 'confirmed']) assert.equal(after[key], before[key], key);
assert.equal(after.cancelled, before.cancelled + 1);
assert.equal(after.bookings, before.bookings + 1);
console.log('PASS venue, user and activity CRUD/search; current signup and active booking guards; MySQL counts and cancelled history');
