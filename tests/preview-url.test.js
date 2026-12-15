import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePreviewUrl } from '../scripts/preview-url.mjs';

test('recognizes the preview URL in plain and GitHub Actions colored Vite logs', () => {
  assert.equal(parsePreviewUrl('Local: http://127.0.0.1:4173/'), 'http://127.0.0.1:4173');
  const colored = '\u001b[32m➜\u001b[39m  \u001b[1mLocal\u001b[22m:   \u001b[36mhttp://127.0.0.1:\u001b[1m32825\u001b[22m/\u001b[39m';
  assert.equal(parsePreviewUrl(colored), 'http://127.0.0.1:32825');
  assert.equal(parsePreviewUrl('Starting preview…'), undefined);
  assert.equal(parsePreviewUrl('http://example.com:4173/'), undefined);
  assert.equal(parsePreviewUrl('http://127.0.0.1:0/'), undefined);
});
