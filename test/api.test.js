const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { createApp } = require('../server');
const courses = require('../data/courses');

describe('BT_TrienKhaiWeb - Kiểm thử 5 API Backend Trung tâm Tin học', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = http.createServer(createApp());
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  async function getJson(path, headers = {}) {
    const res = await fetch(`${baseUrl}${path}`, { headers });
    const body = await res.json();
    return { status: res.status, headers: res.headers, body };
  }

  it('Chức năng 1: GET /health và GET / trả về trạng thái đang hoạt động + bật CORS', async () => {
    const root = await getJson('/', { Origin: 'https://example.com' });
    assert.equal(root.status, 200);
    assert.equal(root.body.status, 'running');
    assert.equal(root.headers.get('access-control-allow-origin'), '*');

    const health = await getJson('/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');
    assert.match(health.body.message, /hoạt động/i);
  });

  it('Chức năng 2: GET /api/center trả về đủ thông tin trung tâm', async () => {
    const res = await getJson('/api/center');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    const { data } = res.body;
    assert.ok(data.name && data.address && data.phone && data.email);
  });

  it('Chức năng 3: GET /api/courses trả về toàn bộ danh sách đúng schema và lọc khóa đang mở', async () => {
    const all = await getJson('/api/courses');
    assert.equal(all.status, 200);
    assert.equal(all.body.success, true);
    assert.equal(all.body.total, courses.length);
    assert.equal(all.body.data.length, courses.length);

    for (const item of all.body.data) {
      assert.equal(typeof item.id, 'number');
      assert.equal(typeof item.courseName, 'string');
      assert.equal(typeof item.duration, 'number');
      assert.equal(typeof item.tuition, 'number');
      assert.equal(typeof item.description, 'string');
      assert.equal(typeof item.status, 'boolean');
    }

    const openStatus = await getJson('/api/courses?status=true');
    assert.equal(openStatus.status, 200);
    assert.ok(openStatus.body.data.length > 0);
    assert.ok(openStatus.body.data.length < all.body.data.length);
    assert.ok(openStatus.body.data.every((c) => c.status === true));

    const openAlias = await getJson('/api/courses?open=true');
    assert.equal(openAlias.status, 200);
    assert.equal(openAlias.body.total, openStatus.body.total);

    const closedStatus = await getJson('/api/courses?status=false');
    assert.equal(closedStatus.status, 200);
    assert.ok(closedStatus.body.data.length > 0);
    assert.ok(closedStatus.body.data.every((c) => c.status === false));

    const badFilter = await getJson('/api/courses?status=abc');
    assert.equal(badFilter.status, 400);
    assert.equal(badFilter.body.success, false);
  });

  it('Chức năng 4: GET /api/courses/:id trả chi tiết, xử lý 404 khi không thấy và 400 khi sai định dạng', async () => {
    const found = await getJson('/api/courses/2');
    assert.equal(found.status, 200);
    assert.equal(found.body.success, true);
    assert.equal(found.body.data.id, 2);

    const notFound = await getJson('/api/courses/999');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
    assert.match(notFound.body.message, /Không tìm thấy khóa học/i);

    const invalidId = await getJson('/api/courses/abc');
    assert.equal(invalidId.status, 400);
    assert.equal(invalidId.body.success, false);
  });

  it('Chức năng 5: GET /api/courses/search?name=... tìm không phân biệt hoa thường và xử lý rỗng/không khớp', async () => {
    const upper = await getJson('/api/courses/search?name=React');
    const lower = await getJson('/api/courses/search?name=react');
    const allCaps = await getJson('/api/courses/search?name=REACT');

    assert.equal(upper.status, 200);
    assert.equal(lower.status, 200);
    assert.equal(allCaps.status, 200);
    assert.equal(upper.body.total, 3);
    assert.equal(lower.body.total, upper.body.total);
    assert.equal(allCaps.body.total, upper.body.total);
    assert.ok(upper.body.data.every((c) => c.courseName.toLowerCase().includes('react')));

    const noMatch = await getJson('/api/courses/search?name=KhongTonTai');
    assert.equal(noMatch.status, 200);
    assert.equal(noMatch.body.total, 0);
    assert.deepEqual(noMatch.body.data, []);
    assert.match(noMatch.body.message, /Không tìm thấy/i);

    const emptyQuery = await getJson('/api/courses/search');
    assert.equal(emptyQuery.status, 400);
    assert.equal(emptyQuery.body.success, false);
  });

  it('Route không tồn tại trả về JSON 404 rõ ràng', async () => {
    const missing = await getJson('/api/unknown');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
  });
});
