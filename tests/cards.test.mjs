import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoriesUrl, eventUrl, canPrintCards, cardPreset } from '../src/apps/cards/links.js';

const ORIGIN = 'https://ercumentekinci.github.io';
const PATH = '/iyte-cocuk/kart.html';

test('memoriesUrl kartın QR adresini sayfanın dizininden üretir', () => {
  assert.equal(memoriesUrl(ORIGIN, PATH, 'GUN1'), 'https://ercumentekinci.github.io/iyte-cocuk/anilar.html#g=GUN1');
});

test('eventUrl okyanus ekranının grup adresini üretir', () => {
  assert.equal(eventUrl(ORIGIN, PATH, 'GUN1'), 'https://ercumentekinci.github.io/iyte-cocuk/index.html#GUN1');
});

test('canPrintCards yalnızca yayımlanmış https adresinde izin verir', () => {
  assert.equal(canPrintCards('https:', 'ercumentekinci.github.io'), true);
  assert.equal(canPrintCards('http:', 'localhost'), false);
  assert.equal(canPrintCards('https:', 'localhost'), false);
  assert.equal(canPrintCards('http:', '127.0.0.1'), false);
  assert.equal(canPrintCards('file:', ''), false);
});

test('cardPreset adres parametrelerini okur ve kodu düzeltir', () => {
  assert.deepEqual(cardPreset('?code=gun1&title=1.%20Grup&count=15&color=mercan'), { code: 'GUN1', title: '1. Grup', count: 15, color: 'mercan' });
});

test('cardPreset sınır dışı sayıyı ve bilinmeyen rengi düzeltir', () => {
  const p = cardPreset('?count=500&color=yesil');
  assert.equal(p.count, 60);
  assert.equal(p.color, 'turkuaz');
  assert.equal(cardPreset('').count, 15);
});
