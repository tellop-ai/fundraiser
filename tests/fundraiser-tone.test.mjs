import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { toneOf } from '../app/fundraiser-tone.ts';

function reading(overrides = {}) {
  return {
    ok: true,
    contractId: 'CONTRACT',
    goal: '250',
    total: '100',
    deadline: Date.UTC(2026, 10, 16) / 1000,
    state: 'running',
    paused: false,
    withdrawn: false,
    beneficiary: 'BENEFICIARY',
    ...overrides,
  };
}

const CASES = [
  [{ state: 'running', paused: false }, 'open'],
  [{ state: 'running', paused: true }, 'paused'],
  [{ state: 'succeeded', withdrawn: false }, 'reached'],
  [{ state: 'succeeded', withdrawn: true }, 'reached'],
  // Paused only matters while it runs: after the end, the result is what counts.
  [{ state: 'succeeded', paused: true }, 'reached'],
  [{ state: 'failed', paused: false }, 'ended'],
  [{ state: 'failed', paused: true }, 'ended'],
];

test('the colour a published fundraiser takes follows where it stands', () => {
  for (const [overrides, tone] of CASES) {
    assert.equal(toneOf(reading(overrides)), tone, JSON.stringify(overrides));
  }
});

test('the look has a colour of its own for every state but waiting, which is the one it starts from', () => {
  const look = readFileSync(new URL('../app/fundraiser-look.css', import.meta.url), 'utf8');
  assert.match(look, /\.fund-look \[data-fund-tone\] \{\s*--fund-mark: var\(--fund-wait\);/u);
  for (const tone of new Set(CASES.map(([, tone]) => tone))) {
    assert.ok(look.includes(`.fund-look [data-fund-tone="${tone}"]`), `no colour for ${tone}`);
  }
});
