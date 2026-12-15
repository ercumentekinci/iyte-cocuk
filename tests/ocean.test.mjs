import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newestCreature } from '../src/apps/ocean/newest.js';

test('newestCreature çizim sırasına bakmadan en son ekleneni (en büyük numara) seçer', () => {
  // Dizi her karede derinliğe göre sıralanır; son eleman en son eklenen değildir
  const list = [{ id: 'c3' }, { id: 'c10' }, { id: 'c2' }, { id: 'c9' }];
  assert.equal(newestCreature(list).id, 'c10');
});

test('newestCreature boş listede undefined döner', () => {
  assert.equal(newestCreature([]), undefined);
});
