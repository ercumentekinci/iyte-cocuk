import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportFileName } from '../src/core/store.js';

test('exportFileName anılar sayfasının aradığı adı verir (anilar/GUN1.json)', () => {
  assert.equal(exportFileName('GUN1'), 'GUN1.json');
});
