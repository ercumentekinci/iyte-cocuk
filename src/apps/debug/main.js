// Ayar ve test sayfası: şablon denetimi + fotoğraf işlem hattının aşamaları.

import { creatures } from '../../themes/ocean/templates.js';
import { findMarks, warp, extractCreature, readCode, makeImage } from '../../core/vision.js';
import { renderPage } from '../../core/sheet.js';
import { svgToImage, makeCanvas, readCanvas, fileToCanvas, cropToCanvas } from '../../core/browser.js';
import { FREE_CODE } from '../../core/pagelayout.js';

const $ = (id) => document.getElementById(id);

function maskToCanvas(mask, w, h, color = [255, 60, 60]) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const out = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue;
    out.data[i * 4] = color[0];
    out.data[i * 4 + 1] = color[1];
    out.data[i * 4 + 2] = color[2];
    out.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function drawQuad(canvas, quad) {
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = Math.max(2, canvas.width / 300);
  ctx.strokeStyle = '#00e676';
  ctx.beginPath();
  quad.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = Math.max(1, canvas.width / 600);
  ctx.stroke();
}

function spriteCanvas(r) {
  const c = cropToCanvas(r, r.bbox, 4);
  c.className = 'sprite';
  return c;
}

function fillRatio(r) {
  let n = 0;
  const { x, y, w, h } = r.bbox;
  for (let yy = y; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) if (r.data[(yy * r.width + xx) * 4 + 3] > 128) n++;
  return n / (w * h || 1);
}

function countOpaque(r) {
  let n = 0;
  for (let i = 3; i < r.data.length; i += 4) if (r.data[i] > 128) n++;
  return n;
}

// ---------- 1. Şablon denetimi ----------

async function runLint() {
  const pxPerMm = +$('lintppm').value;
  const only = new URLSearchParams(location.search).get('only');
  const list = [...creatures, { id: 'serbest', name: 'Serbest Çizim', code: FREE_CODE, svg: null }].filter(
    (c) => !only || only.split(',').includes(c.id),
  );
  const grid = $('lintResults');
  grid.innerHTML = '';
  const summary = $('lintSummary');
  summary.textContent = 'Çalışıyor…';
  let fails = 0;
  for (const c of list) {
    const img = c.svg ? await svgToImage(c.svg) : null;
    const pageCanvas = makeCanvas(10, 10);
    renderPage(pageCanvas, { img, name: c.name, code: c.code, pxPerMm });
    const page = readCanvas(pageCanvas);
    const t0 = performance.now();
    const r = extractCreature(page, { debug: true });
    const dt = performance.now() - t0;
    const code = readCode(page);
    // Bağımsız denetim: tüm kapalı şekiller siyah boyanırsa oluşması gereken dolu alan
    let solid = 1;
    if (c.svg) {
      const blackImg = await svgToImage(c.svg.replace(/fill="#fff"/g, 'fill="#000"'));
      const blackCanvas = makeCanvas(10, 10);
      renderPage(blackCanvas, { img: blackImg, name: '', code: 0, pxPerMm });
      const blackPage = readCanvas(blackCanvas);
      let expected = 0;
      for (let i = 0; i < blackPage.width * blackPage.height; i++) {
        const p = i * 4;
        if (blackPage.data[p] < 100 && blackPage.data[p + 1] < 100) expected++;
      }
      solid = countOpaque(r) / (expected || 1);
    }
    const codeOk = code === c.code;
    const solidOk = !c.svg || (solid > 0.85 && solid < 1.2);
    const pass = codeOk && solidOk;
    if (!pass) fails++;

    const card = document.createElement('div');
    card.className = 'card' + (pass ? '' : ' fail');
    const pageThumb = makeCanvas(pageCanvas.width / 3, pageCanvas.height / 3);
    pageThumb.getContext('2d').drawImage(pageCanvas, 0, 0, pageThumb.width, pageThumb.height);
    const sprite = c.svg ? spriteCanvas(r) : null;
    const info = document.createElement('div');
    info.innerHTML = `<strong>${c.name}</strong> · kod ${c.code} → <span style="color:${codeOk ? '#0a7a3d' : '#b00020'}">${code}</span>` +
      (c.svg ? ` · dolgu %${Math.round(solid * 100)}` : '') + ` · ${dt.toFixed(0)} ms` + (pass ? '' : ' · SORUN');
    const thumbs = document.createElement('div');
    thumbs.className = 'thumbs';
    thumbs.appendChild(pageThumb);
    if (sprite) thumbs.appendChild(sprite);
    card.appendChild(thumbs);
    card.appendChild(info);
    grid.appendChild(card);
  }
  summary.textContent = fails ? `${fails} şablonda sorun var` : 'Tüm şablonlar geçti';
  summary.className = 'summary ' + (fails ? 'bad' : 'good');
}

// ---------- 2. Fotoğraf denetimi ----------

let photo = null;

async function runPhoto() {
  if (!photo) return;
  const stages = $('stages');
  stages.innerHTML = '';
  const dark = +$('dark').value;
  const ink = +$('ink').value;
  const close = +$('close').value;
  const W = photo.width;
  const H = photo.height;

  const t0 = performance.now();
  const marks = findMarks(photo, { dark });
  const t1 = performance.now();
  const stage = (title, canvas) => {
    const d = document.createElement('div');
    d.className = 'stage';
    d.innerHTML = `<div>${title}</div>`;
    canvas.style.maxWidth = '420px';
    canvas.style.width = 'min(420px, 100%)';
    d.appendChild(canvas);
    stages.appendChild(d);
  };
  const show = (img) => {
    const c = makeCanvas(img.width, img.height);
    c.getContext('2d').putImageData(new ImageData(img.data, img.width, img.height), 0, 0);
    return c;
  };
  const input = show(photo);
  if (marks) drawQuad(input, marks.quad);
  stage(`1. Köşe işaretleri (${(t1 - t0).toFixed(0)} ms)${marks ? '' : ' – bulunamadı'}`, input);
  $('timing').textContent = marks ? '' : 'İşaretler bulunamadı: koyu eşiğini değiştirin ya da daha iyi ışıklı bir fotoğraf deneyin.';
  $('timing').className = 'summary ' + (marks ? '' : 'bad');
  if (!marks) return;

  const PAGE_W = 600;
  const PAGE_H = Math.round((600 * 245) / 158);
  const quad = marks.quad.map(([x, y]) => [x * 1, y * 1]);
  const page = warp(photo, quad, PAGE_W, PAGE_H);
  stage('2. Düzleştirilmiş sayfa', show(page));

  const r = extractCreature(page, { ink, close, debug: true });
  stage('3. Mürekkep (kağıttan farklı pikseller)', maskToCanvas(r.debug.ink, PAGE_W, PAGE_H, [40, 40, 40]));
  stage('4. Canlı (kenardan ulaşılamayan bölge)', maskToCanvas(r.debug.fg, PAGE_W, PAGE_H, [0, 230, 118]));
  const sprite = spriteCanvas(r);
  stage('5. Sonuç', sprite);
  const code = readCode(page);
  const c = creatures.find((x) => x.code === code);
  $('timing').textContent = `Kod: ${code}${c ? ` (${c.name})` : ''} · ayıklama ${(performance.now() - t1).toFixed(0)} ms · dolgu %${Math.round(fillRatio(r) * 100)}`;
  $('timing').className = 'summary good';
}

$('lint').addEventListener('click', runLint);
$('lintppm').addEventListener('change', runLint);
if (location.search.includes('auto')) runLint();
$('photo').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  photo = readCanvas(await fileToCanvas(f));
  runPhoto();
});
for (const id of ['dark', 'ink', 'close']) {
  $(id).addEventListener('input', () => {
    $(id + 'Out').textContent = $(id).value;
  });
  $(id).addEventListener('change', runPhoto);
}
