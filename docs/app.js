'use strict';
const $ = (id) => document.getElementById(id);
const words = {
  test: ['تست سرعت', 'Speed test'],
  history: ['تاریخچه', 'History'],
  compare: ['مقایسه', 'Compare'],
  title: ['تست سرعت اینترنت', 'Internet speed test'],
  ready: ['آمادهٔ تست', 'Ready'],
  running: ['در حال تست', 'Testing'],
  done: ['تکمیل شد', 'Completed'],
  start: ['شروع تست', 'Start test'],
  stop: ['توقف تست', 'Stop test'],
  again: ['تست مجدد', 'Test again'],
  cap: ['حداکثر ۲۴ مگابایت برای هر تست', 'Up to 24 MB per test'],
  chart: ['نمودار سرعت', 'Live speed'],
  down: ['دانلود', 'Download'],
  up: ['آپلود', 'Upload'],
  ping: ['پینگ', 'Latency'],
  jitter: ['جیتر', 'Jitter'],
  waiting: ['منتظر شروع تست', 'Waiting for test'],
  how: ['روش اندازه‌گیری', 'How it works'],
  save: ['ذخیرهٔ تصویر', 'Save PNG'],
  clear: ['پاک کردن تاریخچه', 'Clear history'],
  confirm: ['همهٔ نتایج ذخیره‌شده پاک شوند؟', 'Clear all saved results?'],
  local: [
    '۳۰ نتیجهٔ آخر فقط در همین مرورگر ذخیره می‌شوند.',
    'The last 30 results stay in this browser.',
  ],
  target: ['سرور تست', 'Test server'],
  address: ['آدرس سرور', 'Server address'],
  customHint: [
    'از Cloudflare یا سرور شخصی خودت با نرم‌افزار NetScope استفاده کن. هر تست فقط به سرور انتخابی درخواست می‌فرستد.',
    'Use Cloudflare or your own NetScope endpoint. Each test contacts only the selected server.',
  ],
  reset: ['استفاده از Cloudflare', 'Use Cloudflare'],
  apply: ['انتخاب سرور', 'Select server'],
  details: [
    'پینگ، میانهٔ زمان رفت‌وبرگشت ۱۰ درخواست HTTP پس از گرم شدن اتصال است. جیتر، میانگین اختلاف مطلق بین زمان‌های متوالی موفق است. سرعت هر جهت از تقسیم کل بیت‌های منتقل‌شده بر مجموع زمان درخواست‌ها به دست می‌آید. تأخیر سرور و VPN روی نتیجه اثر دارند. برای سنجش افت بستهٔ ICMP از ابزار خط فرمان پروژه استفاده کن.',
    'Latency is the median of 10 HTTP round trips after warm-up. Jitter is the mean absolute difference between consecutive successful timings. Throughput divides transferred bits by total request time in each direction. Server delay and VPNs affect the result. For ICMP packet loss, use the separate CLI.',
  ],
  privacy: [
    'سرور تست، آدرس IP اتصال را می‌بیند. آپلود از دادهٔ تصادفی استفاده می‌کند. نشانی سرور، زمان و نتایج در مرورگر ذخیره می‌شوند و نام سرور روی تصویر گزارش می‌آید.',
    'The test server sees your connection IP. Uploads use random bytes. The browser stores server addresses, timestamps and results. PNG reports include the server name.',
  ],
  invalid: [
    'آدرس HTTPS بدون مسیر وارد کن. برای localhost می‌توانی از HTTP استفاده کنی.',
    'Enter an HTTPS origin without a path. HTTP works on localhost.',
  ],
  error: [
    'تست کامل نشد. اتصال و دسترسی به سرور انتخابی را بررسی کن یا سرور دیگری انتخاب کن.',
    'Test failed. Check your connection and server access, or select another server.',
  ],
  noStore: [
    'ذخیره در مرورگر ممکن نیست. نتیجه در همین صفحه در دسترس است.',
    'Storage is unavailable. Results will last only for this session.',
  ],
  none: ['هنوز تستی ذخیره نشده است.', 'No saved tests yet.'],
  two: ['برای مقایسه، دو تست کامل انجام بده.', 'Complete two tests to compare results.'],
  failed: ['خطای درخواست HTTP', 'Failed HTTP probes'],
  result: ['نتیجهٔ تست', 'Test result'],
  speed: ['سرعت اتصال', 'Speed'],
  sample: ['نمونه', 'Sample'],
  serverName: ['سرور', 'Server'],
  stopped: ['متوقف شد', 'Stopped'],
  best: ['عدد سبز نتیجهٔ بهتر را نشان می‌دهد.', 'Green marks the better result.'],
};
const paths = {
  meter: 'M3 19a10 10 0 1 1 18 0H3ZM12 14l5-6 M7 11h.1 M12 7h.1',
  history: 'M3 10a9 9 0 1 1 1 7 M3 4v6h6 M12 7v6l4 2',
  compare: 'M3 21v-8h4v8z M10 21V3h4v18z M17 21V8h4v13z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  code: 'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18',
  server:
    'M4 3h16q2 0 2 2v3q0 2-2 2H4q-2 0-2-2V5q0-2 2-2M4 14h16q2 0 2 2v3q0 2-2 2H4q-2 0-2-2v-3q0-2 2-2 M6 6.5h1 M6 17.5h1',
  chevron: 'M6 9l6 6 6-6',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  stop: 'M5 5h14v14H5z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.2',
  image: 'M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M17 7a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  pulse: 'M1 12h5l4-9 4 18 4-9h5',
  down: 'M12 3v17m-7-7 7 7 7-7',
  up: 'M12 21V4m-7 7 7-7 7 7',
  ping: 'M3 9a14 14 0 0 1 18 0 M6 13a9 9 0 0 1 12 0 M9 17a5 5 0 0 1 6 0 M12 20h.1',
  jitter: 'M2 10v4 M6 6v11 M10 3v18 M14 8v8 M18 6v12 M22 11v2',
};
const keys = ['down', 'up', 'ping', 'jitter'];
const colors = ['#45ebc6', '#9995ff', '#60baff', '#f7b76b'];
const unit = (k) => (['ping', 'jitter'].includes(k) ? 'ms' : 'Mbps');
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('netscope.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, data) => {
  try {
    localStorage.setItem('netscope.' + key, JSON.stringify(data));
  } catch {
    notice('noStore');
  }
};
let lang = read('en', false) === true ? 1 : 0;
let origin = NetMeasure.edge;
try {
  origin = NetMeasure.endpoint(read('origin', NetMeasure.edge));
} catch {}
let records = read('runs', []);
if (!Array.isArray(records)) records = [];
records = records
  .filter(
    (r) =>
      r &&
      keys.every((k) => Number.isFinite(r[k])) &&
      typeof r.origin === 'string' &&
      Number.isFinite(r.time),
  )
  .slice(0, 30);
let controller,
  current,
  page = 'test',
  state = 'ready',
  phase = 'speed',
  alertKey;
const t = (key) => words[key][lang];
const icon = (name) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
const nameOf = (url) => (url === NetMeasure.edge ? 'Cloudflare' : url.replace(/^https?:\/\//, ''));
const formatted = (x) => (Number.isFinite(x) ? x.toFixed(x >= 10000 ? 0 : 2) : '– –');
const stamp = (r) =>
  new Date(r.time).toLocaleString(lang ? 'en-GB' : 'fa-IR', {
    dateStyle: 'short',
    timeStyle: 'medium',
  });
function notice(key) {
  alertKey = key;
  $('notice').hidden = !key;
  $('notice').textContent = key ? t(key) : '';
}

function gauge() {
  const pos = (i, r) => {
    const a = ((140 + i * 2.6) * Math.PI) / 180;
    return [200 + r * Math.cos(a), 190 + r * Math.sin(a)];
  };
  const arc = (r) => 'M' + pos(0, r) + ' A' + r + ' ' + r + ' 0 1 1 ' + pos(100, r);
  let svg =
    '<defs><linearGradient id="rain"><stop stop-color="#43f2be"/><stop offset=".46" stop-color="#36ccef"/><stop offset="1" stop-color="#9d82ff"/></linearGradient></defs>';
  svg +=
    '<path d="' +
    arc(176) +
    '" stroke="#344458" stroke-width="1" stroke-dasharray="2 6" fill="none"/>';
  svg +=
    '<path d="' +
    arc(161) +
    '" stroke="url(#rain)" stroke-width="10" stroke-linecap="round" fill="none"/>';
  svg +=
    '<path d="' +
    arc(161) +
    '" stroke="url(#rain)" stroke-width="14" opacity=".34" style="filter:blur(11px)" fill="none"/>';
  for (let i = 0; i <= 100; i++) {
    svg +=
      '<path d="M' +
      pos(i, 146) +
      ' L' +
      pos(i, i % 10 ? 139 : 131) +
      '" stroke="' +
      (i % 10 ? '#455a73' : '#9aafc9') +
      '" stroke-width="2"/>';
  }
  const ticks = [0, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  ticks.forEach((value, i) => {
    const [x, y] = pos(i * 10, 112);
    svg +=
      '<text x="' +
      x +
      '" y="' +
      (y + 5) +
      '" text-anchor="middle" fill="#9eb0c8" font-size="13">' +
      value +
      '</text>';
  });
  const [x, y] = pos(0, 161);
  $('gauge').innerHTML =
    svg +
    '<g id="needle" style="transform-origin:200px 190px;transition:transform .35s ease"><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="14" fill="#ffffff38"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="8" fill="#081827" stroke="white" stroke-width="4"/></g>';
  return (value) => {
    const n = ticks.findIndex((x) => x > value);
    const f = n < 0 ? 10 : n - 1 + (value - ticks[n - 1]) / (ticks[n] - ticks[n - 1]);
    $('needle').style.transform = 'rotate(' + f * 26 + 'deg)';
  };
}
const turn = gauge();
$('metrics').innerHTML = keys
  .map(
    (k) =>
      '<article class="metric ' +
      k +
      '"><div class="label"><i>' +
      icon(k) +
      '</i><span data-t="' +
      k +
      '"></span></div><div class="value" dir="ltr"><bdi id="' +
      k +
      '"></bdi><small>' +
      unit(k) +
      '</small></div><svg class="spark" width="68" height="24" viewBox="0 0 68 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></article>',
  )
  .join('');
document.querySelectorAll('[data-i]').forEach((i) => (i.innerHTML = icon(i.dataset.i)));

function chart() {
  const c = $('chart'),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h) return;
  const scale = window.devicePixelRatio || 1;
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  const series = current?.series || { down: [], up: [] };
  const max = Math.max(1, ...series.down, ...series.up) * 1.12;
  const active = series.down.length > 0;
  $('blank').hidden = active;
  ctx.font = '12px Space, sans-serif';
  ctx.fillStyle = '#95a6be';
  ctx.setLineDash([3, 5]);
  ctx.strokeStyle = '#2c3a50';
  const base = h - 24,
    left = active ? 45 : 0;
  for (let i = 0; i <= 4; i++) {
    const y = base - ((base - 13) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    if (active) ctx.fillText(((max * i) / 4).toFixed(max > 10 ? 0 : 1), 0, y + 4);
  }
  if (!active) return;
  ctx.setLineDash([]);
  const count = Math.max(2, series.down.length, series.up.length);
  const x = (i) => left + (i * (w - left - 6)) / (count - 1);
  for (let i = 0; i < count; i++) ctx.fillText(i + 1, x(i) - 4, h - 4);
  [series.down, series.up].forEach((xs, n) => {
    if (!xs.length) return;
    ctx.beginPath();
    xs.forEach((v, i) => ctx.lineTo(x(i), base - ((base - 13) * v) / max));
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = colors[n];
    ctx.stroke();
    ctx.lineTo(x(xs.length - 1), base);
    ctx.lineTo(left, base);
    const g = ctx.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, colors[n] + '42');
    g.addColorStop(1, colors[n] + '00');
    ctx.fillStyle = g;
    ctx.fill();
    xs.forEach((v, i) => {
      ctx.fillStyle = colors[n];
      ctx.beginPath();
      ctx.arc(x(i), base - ((base - 13) * v) / max, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}
function display() {
  $('status').textContent = t(state);
  $('host').textContent = nameOf(origin);
  const speed = current?.[phase] ?? 0;
  $('phase').textContent =
    t(phase) + (phase === 'ping' ? '  ' + current.samples.length + '/10' : '');
  $('phase').style.color = colors[keys.indexOf(phase)] || colors[0];
  $('rate').textContent = formatted(speed);
  $('rate').style.fontSize =
    speed >= 1000
      ? 'min(10vw, 49px)'
      : speed >= 100
        ? 'min(11vw, 57px)'
        : speed >= 10
          ? 'min(13vw, 69px)'
          : '';
  $('rate').nextElementSibling.textContent = unit(phase);
  turn(phase === 'ping' ? 0 : speed);
  $('start').innerHTML =
    icon(controller ? 'stop' : 'bolt') +
    '<span>' +
    t(controller ? 'stop' : current?.time ? 'again' : 'start') +
    '</span>';
  $('start').classList.toggle('busy', !!controller);
  $('export').disabled = !current?.time;
  $('server').disabled = !!controller;
  document
    .querySelectorAll('nav button')
    .forEach((b) => (b.disabled = !!controller && b.dataset.page !== 'test'));
  keys.forEach((k) => {
    $(k).textContent = formatted(current?.[k]);
    const samples = current?.samples.filter(Number.isFinite) || [];
    const xs =
      current?.series[k] ||
      (k === 'ping' ? samples : samples.slice(1).map((v, i) => Math.abs(v - samples[i])));
    const path = $(k).closest('article').querySelector('.spark path');
    path.setAttribute(
      'd',
      xs.length > 1
        ? xs
            .map(
              (v, i) =>
                (i ? 'L' : 'M') +
                (2 + (64 * i) / (xs.length - 1)) +
                ' ' +
                (22 - (20 * v) / Math.max(1, ...xs)),
            )
            .join(' ')
        : 'M1 12h65',
    );
    path.setAttribute('stroke-dasharray', xs.length > 1 ? 'none' : '1 5');
  });
  chart();
}

function element(parent, tag, content, cls) {
  const el = document.createElement(tag);
  if (content != null) el.textContent = content;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function list() {
  const box = $(page === 'history' ? 'records' : 'pairs');
  box.replaceChildren();
  $('clear').disabled = !records.length;
  if (records.length < (page === 'history' ? 1 : 2)) {
    const empty = element(box, 'article', null, 'empty');
    element(empty, 'p', t(page === 'history' ? 'none' : 'two'));
    element(empty, 'button', t('test'), 'primary').onclick = () => navigate('test');
    return;
  }
  if (page === 'history') {
    for (const r of records) {
      const row = element(box, 'div', null, 'record');
      const info = element(row, 'div');
      element(info, 'bdi', nameOf(r.origin));
      element(info, 'small', stamp(r));
      for (const k of [...keys, 'failed']) {
        const col = element(row, 'div');
        element(col, 'small', t(k));
        element(
          col,
          'bdi',
          k === 'failed' ? r.failed + '/10' : formatted(r[k]) + ' ' + unit(k),
        ).dir = 'ltr';
      }
      element(row, 'button', t('save'), 'secondary').onclick = () => save(r);
    }
    return;
  }
  element(box, 'p', t('best'));
  const table = element(box, 'div', null, 'table');
  const head = element(table, 'div', null, 'row');
  element(head, 'small', t('serverName'));
  const selectors = [0, 1].map((n) => {
    const select = element(head, 'select');
    select.setAttribute('aria-label', t('result') + ' ' + (n + 1));
    records.forEach((r, i) => select.add(new Option(nameOf(r.origin) + ' · ' + stamp(r), i)));
    select.value = n;
    select.onchange = render;
    return select;
  });
  const body = element(table, 'div');
  function render() {
    body.replaceChildren();
    const [a, b] = selectors.map((el) => records[el.value]);
    for (const k of [...keys, 'failed']) {
      const row = element(body, 'div', null, 'row');
      element(row, 'span', t(k));
      const best = (k === 'up' || k === 'down' ? Math.max : Math.min)(a[k], b[k]);
      for (const r of [a, b]) {
        const val = element(
          row,
          'b',
          k === 'failed' ? r.failed + '/10' : formatted(r[k]),
          best === r[k] && a[k] !== b[k] ? 'win' : '',
        );
        val.dir = 'ltr';
        if (k !== 'failed') element(val, 'small', ' ' + unit(k));
      }
    }
  }
  render();
}
function navigate(name) {
  page = name;
  document.querySelectorAll('main section').forEach((s) => (s.hidden = s.id !== page));
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.page === name));
  if (page === 'test') display();
  else list();
}
function translate() {
  document.documentElement.lang = lang ? 'en' : 'fa';
  document.documentElement.dir = lang ? 'ltr' : 'rtl';
  document.title = 'NetScope • ' + t('title');
  $('lang').lastElementChild.textContent = lang ? 'فارسی' : 'EN';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  notice(alertKey);
  navigate(page);
}
async function save(r) {
  await document.fonts.ready;
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 720;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0a111e';
  ctx.fillRect(0, 0, 1200, 720);
  function label(str, x, y, size, color = '#f2f6ff', weight = 600, max = 1050) {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px Space, Vazir, sans-serif';
    ctx.fillText(str, x, y, max);
  }
  ctx.direction = 'ltr';
  label('NetScope', 65, 97, 51, colors[0], 700);
  ctx.textAlign = 'right';
  label(nameOf(r.origin), 1135, 88, 30, '#c3d1e4', 500, 730);
  ctx.textAlign = 'left';
  keys.forEach((k, i) => {
    const x = 65 + (i % 2) * 550,
      y = 145 + Math.floor(i / 2) * 211;
    ctx.fillStyle = '#152135';
    ctx.beginPath();
    ctx.roundRect(x, y, 520, 190, 20);
    ctx.fill();
    label(t(k), x + 34, y + 57, 30, colors[i]);
    label(formatted(r[k]) + ' ' + unit(k), x + 34, y + 138, 56, 'white', 650, 455);
  });
  label(stamp(r), 65, 627, 26, '#a5b4cf');
  label('github.com/mahdifp1/NetScope', 65, 673, 23, '#a5b4cf');
  ctx.textAlign = 'right';
  label(t('failed') + '   ' + r.failed + '/10', 1135, 627, 25, '#a5b4cf');
  const link = document.createElement('a');
  link.download = 'NetScope-' + r.time + '.png';
  link.href = c.toDataURL();
  link.click();
}
$('start').onclick = async () => {
  if (controller) {
    controller.abort();
    return;
  }
  notice();
  state = 'running';
  controller = new AbortController();
  try {
    current = await NetMeasure.run(origin, controller.signal, (k, r) => {
      phase = k;
      current = r;
      display();
    });
    state = 'done';
    phase = 'down';
    records = [current, ...records].slice(0, 30);
    write('runs', records);
  } catch {
    state = controller.signal.aborted ? 'stopped' : 'ready';
    if (state === 'ready') notice('error');
    current = null;
    phase = 'speed';
  } finally {
    controller = null;
    display();
  }
};
$('lang').onclick = () => {
  lang = 1 - lang;
  write('en', !!lang);
  translate();
};
$('server').onclick = () => {
  $('url').value = origin;
  $('url').setCustomValidity('');
  $('settings').showModal();
};
$('url').oninput = () => $('url').setCustomValidity('');
$('default').onclick = () => {
  $('url').value = NetMeasure.edge;
  $('url').setCustomValidity('');
};
$('form').onsubmit = (e) => {
  e.preventDefault();
  let next;
  try {
    next = NetMeasure.endpoint($('url').value);
  } catch {
    $('url').setCustomValidity(t('invalid'));
    $('url').reportValidity();
    return;
  }
  if (next !== origin) {
    origin = next;
    current = null;
    state = 'ready';
    phase = 'speed';
    notice();
    write('origin', origin);
    display();
  }
  $('settings').close();
};
$('help').onclick = () => $('about').showModal();
$('clear').onclick = () => {
  if (!confirm(t('confirm'))) return;
  records = [];
  current = null;
  phase = 'speed';
  state = 'ready';
  write('runs', []);
  list();
};
$('export').onclick = () => save(current);
document.querySelectorAll('.close').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
document
  .querySelectorAll('nav button')
  .forEach((b) => (b.onclick = () => navigate(b.dataset.page)));
new ResizeObserver(chart).observe($('chart'));
translate();
document.fonts.ready.then(chart);
