'use strict';
// Preserve the operating system's localized packet-loss summary.
const { spawnSync } = require('node:child_process');
const { isIP } = require('node:net');
const { join } = require('node:path');

function validHost(host) {
  return (
    typeof host === 'string' &&
    (isIP(host) !== 0 ||
      (host.length <= 253 &&
        host.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))))
  );
}
if (require.main === module) {
  const host = process.argv[2];
  if (!validHost(host) || process.argv.length !== 3) {
    console.error('Usage: node tools/loss.js <your-server-hostname>');
    process.exitCode = 2;
  } else {
    const win = process.platform === 'win32';
    const exe = win ? join(process.env.SystemRoot, 'System32', 'PING.EXE') : 'ping';
    const run = spawnSync(exe, [win ? '-n' : '-c', '10', host], {
      stdio: 'inherit',
      timeout: 65000,
      shell: false,
    });
    if (run.error) console.error(run.error.message);
    process.exitCode = run.status ?? 1;
  }
}
module.exports = { validHost };
