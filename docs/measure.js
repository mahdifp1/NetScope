'use strict';

// The browser and the unit tests share the same calculations.
const NetMeasure = (() => {
  const edge = 'https://speed.cloudflare.com';
  const budgets = { down: 16_000_000, up: 8_000_000 };
  const average = (xs) => xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const round = (x) => Math.round(x * 100) / 100;

  function stats(samples) {
    const times = samples.filter(Number.isFinite);
    const sorted = [...times].sort((a, b) => a - b);
    const mid = Math.floor(times.length / 2);
    const differences = times.slice(1).map((t, i) => Math.abs(t - times[i]));
    return {
      ping: times.length ? round((sorted[mid] + sorted[times.length - 1 - mid]) / 2) : null,
      jitter: differences.length ? round(average(differences)) : null,
      failed: samples.length - times.length,
    };
  }

  function endpoint(str) {
    const url = new URL(str);
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
    if (
      (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== '/'
    ) {
      throw new Error('address');
    }
    return url.origin;
  }

  function payload(n) {
    const b = new Uint8Array(n);
    for (let i = 0; i < n; i += 65536) crypto.getRandomValues(b.subarray(i, i + 65536));
    return b;
  }

  async function request(origin, kind, n, signal) {
    const upload = kind === 'up';
    const body = upload ? payload(n) : undefined;
    const url = origin + (upload ? '/__up?' : '/__down?bytes=' + n + '&') + 't=' + Math.random();
    const timeout = new AbortController();
    const stop = () => timeout.abort();
    signal.throwIfAborted();
    signal.addEventListener('abort', stop, { once: true });
    const timer = setTimeout(stop, kind === 'ping' ? 3500 : 14000);
    try {
      const start = performance.now();
      const response = await fetch(url, {
        method: upload ? 'POST' : 'GET',
        body,
        signal: timeout.signal,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.arrayBuffer();
      const ms = performance.now() - start;
      const accepted = response.headers.get('cf-meta-upload-bytes');
      if ((!upload && data.byteLength !== n) || (upload && accepted !== null && +accepted !== n)) {
        throw new Error('Size mismatch');
      }
      return Math.max(ms, 0.1);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    }
  }

  async function run(url, signal, notify, send = request) {
    const origin = endpoint(url);
    const record = { origin, samples: [], down: null, up: null, series: { down: [], up: [] } };
    notify('ping', record);
    // Warm up DNS and TLS before measuring request latency.
    await send(origin, 'ping', 0, signal);
    for (let i = 0; i < 10; i++) {
      signal.throwIfAborted();
      try {
        record.samples.push(await send(origin, 'ping', 0, signal));
      } catch {
        signal.throwIfAborted();
        record.samples.push(null);
        if (
          record.samples.slice(-3).length === 3 &&
          record.samples.slice(-3).every((x) => x === null)
        ) {
          throw new Error('Unreachable');
        }
      }
      Object.assign(record, stats(record.samples));
      notify('ping', record);
    }
    for (const kind of ['down', 'up']) {
      notify(kind, record);
      let used = 0,
        elapsed = 0,
        size = 64000;
      const max = budgets[kind];
      while (used < max && elapsed < 6200 && record.series[kind].length < 9) {
        signal.throwIfAborted();
        const ms = await send(origin, kind, size, signal);
        used += size;
        elapsed += ms;
        record[kind] = round((used * 8) / (1000 * elapsed));
        record.series[kind].push(round((size * 8) / (1000 * ms)));
        notify(kind, record);
        // Aim for ~850 ms per request while limiting the cost on fast links.
        size = Math.min(max - used, max / 4, Math.max(16000, Math.round((size * 850) / ms)));
      }
    }
    signal.throwIfAborted();
    record.time = Date.now();
    return record;
  }
  return { edge, endpoint, stats, run, budgets };
})();
if (typeof module !== 'undefined') module.exports = NetMeasure;
