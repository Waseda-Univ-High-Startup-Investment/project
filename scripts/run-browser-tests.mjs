import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parsePreviewUrl } from './preview-url.mjs';

// Start Vite directly: no shell, visible console window, or orphaned npm child.
const server = spawn(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'preview', '--host', '127.0.0.1', '--port', '0'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
let output = '';
let origin;
let serverError;
server.on('error', (error) => { serverError = error; });
server.stdout.on('data', (chunk) => {
  output += chunk.toString();
  origin = parsePreviewUrl(output);
});
server.stderr.on('data', (chunk) => { output += chunk.toString(); });

try {
  const deadline = Date.now() + 20000;
  while (!origin && Date.now() < deadline && server.exitCode === null && !serverError) await delay(100);
  if (!origin) throw new Error(`Preview failed: ${serverError?.message || output}`);
  console.log(`Local browser tests: ${origin}`);
  const runner = spawn('uv', ['run', '--locked', '--script', 'tests/browser_smoke.py', origin], { windowsHide: true, stdio: 'inherit' });
  runner.on('error', () => console.error('uvが必要です。READMEのブラウザテスト手順を確認してください。'));
  const [code] = await once(runner, 'exit');
  process.exitCode = code ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (server.exitCode === null && server.pid) {
    const closed = once(server, 'exit');
    server.kill();
    await closed;
  }
}
