import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCorsHeaders,
  buildRawEmail,
  isOriginAllowed,
  resolveCorsOrigin,
  splitCsv,
} from '../workers/contact-shared.js';

test('splitCsv removes empty values and trims', () => {
  const result = splitCsv('https://a.com, https://b.com , ,');
  assert.deepEqual(result, ['https://a.com', 'https://b.com']);
});

test('isOriginAllowed supports exact and wildcard rules', () => {
  assert.equal(isOriginAllowed('https://marv.lat', 'https://marv.lat'), true);
  assert.equal(isOriginAllowed('https://preview.marv.pages.dev', 'https://*.marv.pages.dev'), true);
  assert.equal(isOriginAllowed('https://foo.com', 'https://*.marv.pages.dev'), false);
});

test('resolveCorsOrigin returns request origin when allowed', () => {
  const allowlist = ['https://marv.lat', 'https://*.marv.pages.dev'];
  assert.equal(resolveCorsOrigin('https://marv.lat', allowlist), 'https://marv.lat');
  assert.equal(resolveCorsOrigin('https://a.marv.pages.dev', allowlist), 'https://a.marv.pages.dev');
  assert.equal(resolveCorsOrigin('https://evil.example', allowlist), '');
});

test('buildCorsHeaders returns expected CORS set', () => {
  const headers = buildCorsHeaders('https://marv.lat');
  assert.equal(headers['Access-Control-Allow-Origin'], 'https://marv.lat');
  assert.equal(headers['Access-Control-Allow-Methods'], 'POST, OPTIONS');
});

test('buildRawEmail creates MIME payload with mandatory headers', () => {
  const raw = buildRawEmail({
    from: 'web@marv.lat',
    to: 'miguel.rodriguez.vivanco@gmail.com',
    replyTo: 'contact@example.com',
    subject: 'Test',
    textBody: 'Hello world',
  });

  assert.match(raw, /Subject: Test/i);
  assert.match(raw, /Message-ID:/i);
  assert.match(raw, /From:/i);
  assert.match(raw, /Hello world/i);
});
