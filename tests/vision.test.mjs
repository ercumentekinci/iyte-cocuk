import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeImage, findMarks, squareToQuad, mapPoint, warp, readCode, extractCreature } from '../src/core/vision.js';
import { codeCells, codeBits, LAYOUT } from '../src/core/pagelayout.js';

function fillRect(img, x0, y0, x1, y1, [r, g, b]) {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const p = (y * img.width + x) * 4;
      img.data[p] = r;
      img.data[p + 1] = g;
      img.data[p + 2] = b;
      img.data[p + 3] = 255;
    }
}

test('squareToQuad birim köşeleri dörtgen köşelerine taşır', () => {
  const q = [
    [40, 20],
    [360, 60],
    [340, 280],
    [60, 240],
  ];
  const m = squareToQuad(...q);
  const corners = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  corners.forEach(([u, v], i) => {
    const [x, y] = mapPoint(m, u, v);
    assert.ok(Math.abs(x - q[i][0]) < 1e-6 && Math.abs(y - q[i][1]) < 1e-6, `${i}. köşe ${x},${y}`);
  });
});

test('warp dörtgeni dikdörtgene çevirir', () => {
  const img = makeImage(400, 300, [255, 255, 255, 255]);
  for (let y = 0; y < 300; y++)
    for (let x = 0; x < 400; x++) img.data[(y * 400 + x) * 4] = (x / 400) * 255;
  const out = warp(img, [
    [40, 20],
    [360, 60],
    [340, 280],
    [60, 240],
  ], 100, 100);
  const red = (x, y) => out.data[(y * 100 + x) * 4];
  // Sol üst köşe kaynağın (40,20) noktasına, sağ alt (340,280) noktasına denk gelir
  assert.ok(Math.abs(red(0, 0) - 25) < 12, `sol üst ${red(0, 0)}`);
  assert.ok(Math.abs(red(99, 99) - 217) < 12, `sağ alt ${red(99, 99)}`);
  assert.ok(red(0, 50) < 70, `sol kenar ${red(0, 50)}`);
  assert.ok(red(99, 50) > 190, `sağ kenar ${red(99, 50)}`);
  assert.ok(red(50, 50) > 100 && red(50, 50) < 160, `orta ${red(50, 50)}`);
});

test('findMarks dört köşe işaretini bulur, ortadaki karıştırmayı saymaz', () => {
  const img = makeImage(400, 300, [255, 255, 255, 255]);
  const s = 20;
  fillRect(img, 30, 30, 30 + s, 30 + s, [0, 0, 0]);
  fillRect(img, 350, 30, 350 + s, 30 + s, [0, 0, 0]);
  fillRect(img, 350, 250, 350 + s, 250 + s, [0, 0, 0]);
  fillRect(img, 30, 250, 30 + s, 250 + s, [0, 0, 0]);
  // Ortada büyük koyu bir şekil (örneğin siyaha boyanmış bir çizim)
  fillRect(img, 160, 100, 240, 200, [0, 0, 0]);
  const res = findMarks(img);
  assert.ok(res, 'işaretler bulunmalı');
  const expect = [
    [49, 49],
    [350, 49],
    [350, 250],
    [49, 250],
  ];
  res.quad.forEach(([x, y], i) => {
    assert.ok(Math.abs(x - expect[i][0]) <= 1 && Math.abs(y - expect[i][1]) <= 1, `${i}. iç köşe ${x},${y}`);
  });
});

test('findMarks işaret yoksa null döner', () => {
  const img = makeImage(200, 200, [255, 255, 255, 255]);
  fillRect(img, 10, 10, 40, 40, [0, 0, 0]);
  assert.equal(findMarks(img), null);
});

test('readCode şeridi okur', () => {
  for (const code of [1, 13, 30, 31]) {
    const page = makeImage(600, 930, [255, 255, 255, 255]);
    const bits = codeBits(code);
    codeCells().forEach((c, i) => {
      if (bits[i]) {
        fillRect(page, Math.round(c.u0 * 600), Math.round(c.v0 * 930), Math.round(c.u1 * 600), Math.round(c.v1 * 930), [0, 0, 0]);
      }
    });
    assert.equal(readCode(page), code, `kod ${code}`);
  }
  assert.equal(readCode(makeImage(600, 930, [255, 255, 255, 255])), 0, 'boş şerit okunamaz');
});

test('extractCreature kağıdı saydam yapar, içi korur, lekeyi atar', () => {
  const page = makeImage(600, 930, [255, 255, 255, 255]);
  // Kapalı siyah kontur, içinde kırmızı
  fillRect(page, 200, 300, 400, 600, [0, 0, 0]);
  fillRect(page, 206, 306, 394, 594, [220, 30, 30]);
  // İçinde beyaz bir göz
  fillRect(page, 250, 350, 270, 370, [255, 255, 255]);
  // Uzakta küçük bir leke
  fillRect(page, 20, 20, 26, 26, [0, 0, 0]);
  const r = extractCreature(page);
  const px = (x, y) => {
    const p = (y * 600 + x) * 4;
    return [r.data[p], r.data[p + 1], r.data[p + 2], r.data[p + 3]];
  };
  assert.ok(r.bbox.x >= 195 && r.bbox.x <= 202, `bbox.x ${r.bbox.x}`);
  assert.ok(r.bbox.w > 190 && r.bbox.w < 210, `bbox.w ${r.bbox.w}`);
  assert.equal(px(300, 450)[3], 255, 'iç kısmı saydam olmamalı');
  assert.ok(px(300, 450)[0] > 180 && px(300, 450)[1] < 80, 'kırmızı korunmalı');
  assert.equal(px(260, 360)[3], 255, 'içteki beyazlık korunmalı');
  assert.ok(px(260, 360)[0] > 230, 'içteki beyazlık beyaz kalmalı');
  assert.equal(px(100, 100)[3], 0, 'dışarısı saydam olmalı');
  assert.equal(px(23, 23)[3], 0, 'uzaktaki leke atılmalı');
});

test('extractCreature sarı ışıkta renkleri düzeltir', () => {
  const page = makeImage(600, 930, [255, 250, 210, 255]); // sarımsı kağıt
  fillRect(page, 200, 300, 400, 600, [40, 30, 10]);
  fillRect(page, 210, 310, 390, 590, [255, 255, 255]); // boyasız beyaz iç kısım
  const r = extractCreature(page);
  const p = (450 * 600 + 300) * 4;
  const [rr, gg, bb] = [r.data[p], r.data[p + 1], r.data[p + 2]];
  assert.ok(rr > 235 && gg > 235 && bb > 235, `iç kısım beyaz olmalı: ${rr},${gg},${bb}`);
  assert.ok(Math.abs(rr - bb) < 12, 'renk dengesi düzeltilmalı');
});

// Basılı güvenli alan çerçevesini (en kötü durum: kesiksiz, kapalı) sayfaya çizer; dx/dy piksel kaydırır.
function drawFrame(page, dx = 0, dy = 0, t = 3) {
  const f = LAYOUT.frame;
  const x0 = Math.round(f.u0 * page.width) + dx;
  const x1 = Math.round(f.u1 * page.width) + dx;
  const y0 = Math.round(f.v0 * page.height) + dy;
  const y1 = Math.round(f.v1 * page.height) + dy;
  const blue = [59, 143, 212];
  fillRect(page, x0 - 1, y0 - 1, x1 + 2, y0 - 1 + t, blue);
  fillRect(page, x0 - 1, y1 - 1, x1 + 2, y1 - 1 + t, blue);
  fillRect(page, x0 - 1, y0 - 1, x0 - 1 + t, y1 + 2, blue);
  fillRect(page, x1 - 1, y0 - 1, x1 - 1 + t, y1 + 2, blue);
}

function creaturePage() {
  const page = makeImage(600, 930, [255, 255, 255, 255]);
  fillRect(page, 200, 300, 400, 600, [0, 0, 0]);
  fillRect(page, 206, 306, 394, 594, [220, 30, 30]);
  return page;
}

for (const [label, dx, dy] of [
  ['yerinde', 0, 0],
  ['1 mm kaymış', 4, 4],
  ['1 mm ters yöne kaymış', -4, -4],
]) {
  test(`extractCreature basılı güvenli alan çerçevesini canlı saymaz (${label})`, () => {
    const page = creaturePage();
    drawFrame(page, dx, dy);
    const r = extractCreature(page);
    assert.ok(r.bbox.x >= 195 && r.bbox.x <= 202, `bbox.x ${r.bbox.x}`);
    assert.ok(r.bbox.w > 190 && r.bbox.w < 210, `bbox.w ${r.bbox.w}`);
    assert.ok(r.bbox.h > 290 && r.bbox.h < 310, `bbox.h ${r.bbox.h}`);
    const alpha = (x, y) => r.data[(y * 600 + x) * 4 + 3];
    assert.equal(alpha(100, 450), 0, 'çerçeveyle canlı arası saydam olmalı');
    assert.equal(alpha(Math.round(LAYOUT.frame.u0 * 600) + dx, 450), 0, 'çerçeve çizgisi saydam olmalı');
  });
}

test('güvenli alan çerçevesi köşe işaretlerinden, ad ve koddan uzak durur', () => {
  const f = LAYOUT.frame;
  const mm = (u, v) => [u * 158, v * 245];
  const [fx0, fy0] = mm(f.u0, f.v0);
  // İç dikdörtgenin köşesi, köşe işaretinin iç köşesidir: çocuğun çizimi (çerçevenin içi) oradan en az 8 mm uzak kalır
  assert.ok(Math.hypot(fx0, fy0) >= 8, `köşe uzaklığı ${Math.hypot(fx0, fy0).toFixed(1)} mm`);
  // Bant, şablon çizim alanının içine 1.5 mm'den fazla girmez
  assert.ok(f.u0 + f.bandU <= LAYOUT.draw.u0 + 1e-9 && f.u1 - f.bandU >= LAYOUT.draw.u1 - 1e-9, 'yatay bant çizim alanına girmez');
  assert.ok(f.v0 + f.bandV <= LAYOUT.draw.v0 + 1e-9 && f.v1 - f.bandV >= LAYOUT.draw.v1 - 1e-9, 'dikey bant çizim alanına girmez');
  // Çerçeve, ad ve tür kodundan önce biter; hatırlatma yazısı ise canlı bölgesinin dışındadır
  assert.ok(f.v1 + f.bandV < LAYOUT.clip.v1 + 1e-9, 'çerçeve canlı bölgesi içinde biter');
  assert.ok(LAYOUT.frameNote.vCenter * 245 - 2.5 > LAYOUT.clip.v1 * 245, 'hatırlatma canlı bölgesinin dışında');
  assert.ok(LAYOUT.frameNote.vCenter * 245 + 2.5 < LAYOUT.name.vCenter * 245 - 4, 'hatırlatma addan önce biter');
});
