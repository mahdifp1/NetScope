'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { stats, run, edge, endpoint, budgets } = require('../docs/measure');
const { createServer } = require('../server');
const { validHost } = require('../tools/loss');

test('median and jitter skip missing HTTP requests', () => {
  assert.deepEqual(stats([38, null, 34, 50, 42]), { ping: 40, jitter: 9.33, failed: 1 });
  assert.deepEqual(stats([]), { ping: null, jitter: null, failed: 0 });
  assert.deepEqual(stats([5]), { ping: 5, jitter: null, failed: 0 });
});
test('custom servers must be clean origins', () => {
  for (const bad of [
    'https://u:p@foo.bar',
    'file:///x',
    'http://example.org',
    'https://foo/bar',
    'https://foo?x=3',
  ]) {
    assert.throws(() => endpoint(bad));
  }
  assert.equal(endpoint('http://localhost:8787/'), 'http://localhost:8787');
  assert.equal(endpoint(edge), edge);
});
test('the ICMP tool accepts a single host without command options', () => {
  for (const host of ['127.0.0.1', '::1', 'my-server.example.org']) assert.ok(validHost(host));
  for (const host of ['-c', 'hi;echo', '', undefined, 'bad name', 'x/y'])
    assert.equal(validHost(host), false);
});
test('transfers respect both budgets and measure weighted throughput', async () => {
  const counts = { ping: 0, down: 0, up: 0 };
  const fake = async (url, k, n) => {
    if (k === 'ping') {
      counts.ping++;
      return 25;
    }
    counts[k] += n;
    return n / 10000;
  };
  const result = await run(edge, new AbortController().signal, () => {}, fake);
  assert.deepEqual(counts, { ping: 11, ...budgets });
  assert.equal(result.down, 80);
  assert.equal(result.up, 80);
  assert.equal(result.jitter, 0);
});
test('abort and unavailable servers cannot create a completed result', async () => {
  const c = new AbortController();
  await assert.rejects(
    run(
      edge,
      c.signal,
      () => {},
      async () => {
        throw new Error('offline');
      },
    ),
    /offline/,
  );
  await assert.rejects(
    run(
      edge,
      c.signal,
      () => {},
      async () => {
        c.abort();
        return 5;
      },
    ),
    { name: 'AbortError' },
  );
});
test('live server, file boundaries, origin policy and transfer limits', async (t) => {
  const s = createServer('https://ui.example.org');
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  const url = 'http://127.0.0.1:' + s.address().port;
  const get = (path, options) => fetch(url + path, options);
  assert.equal((await get('/')).status, 200);
  assert.equal((await get('/.git/config')).status, 404);
  assert.equal((await get('/__down?bytes=4000001')).status, 400);
  assert.equal((await get('/__down?bytes=-1')).status, 400);
  assert.equal(
    (await get('/__down?bytes=1', { headers: { Origin: 'https://other.example.org' } })).status,
    403,
  );
  const remote = await get('/__down?bytes=11', { headers: { Origin: 'https://ui.example.org' } });
  assert.equal(remote.headers.get('access-control-allow-origin'), 'https://ui.example.org');
  assert.equal((await remote.arrayBuffer()).byteLength, 11);
  const large = await get('/__up', { method: 'POST', body: new Uint8Array(2000001) });
  assert.equal(large.status, 413);
  const result = await run(url, new AbortController().signal, () => {});
  assert.ok(result.down > 0 && result.up > 0 && result.failed === 0);
});
