import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stripLabel } from '../src/apps/memories/strip.js';
import { validateExport } from '../src/core/store.js';

const byId = (id) => (id === 'ahtapot' ? { name: 'Ahtapot' } : undefined);

test('stripLabel önce kırpılmış ismi gösterir', () => {
  assert.equal(stripLabel({ name: '  Mavi  ', type: 'balik' }, byId), 'Mavi');
});

test('stripLabel isim yoksa tür adını gösterir', () => {
  assert.equal(stripLabel({ name: '', type: 'ahtapot' }, byId), 'Ahtapot');
});

test('stripLabel tür de bilinmiyorsa "Canlı" der', () => {
  assert.equal(stripLabel({ type: 'bilinmez' }, byId), 'Canlı');
});

test('validateExport dosyanın içindeki grup koduna bakmaz (dosya adı esastır)', () => {
  assert.equal(validateExport({ version: 1, group: 'XXXX', creatures: [{ id: 'c1', mime: 'image/png', data: 'AA' }] }), null);
});
