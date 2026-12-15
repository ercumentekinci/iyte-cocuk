// Anılar sayfası: bir grubun kayıtlı balıklarını yükler ve aynı okyanusta yüzdürür.
// Evden açılır; kamera ya da cihazlar arası bağlantı gerekmez, her tarayıcıda çalışır.
// Adres: anilar.html#g=GRUPKODU (isteğe bağlı &c=CANLIKODU ile bir balık öne çıkar)

import { theme } from '../../themes/ocean/index.js';
import { validateExport, imageFromRecord } from '../../core/store.js';

const $ = (id) => document.getElementById(id);
const canvas = $('ocean');
const ctx = canvas.getContext('2d');
const DPR = Math.min(2, window.devicePixelRatio || 1);
const params = new URLSearchParams(location.hash.replace(/^#/, ''));
const group = (params.get('g') || '').toUpperCase();
const focusId = params.get('c') || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = { scene: null, creatures: [], names: true };

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * DPR);
  canvas.height = Math.round(h * DPR);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (state.scene) state.scene.resize(w, h);
  else state.scene = theme.scene.create(w, h);
}

function world() {
  const s = state.scene;
  return { width: s.width, height: s.height, sandTop: s.sandTop, persistentNames: state.names };
}

function fail(detail) {
  $('loading').classList.add('hidden');
  $('errorDetail').textContent = detail || '';
  $('error').classList.remove('hidden');
}

async function load() {
  if (!/^[A-Z0-9]{4}$/.test(group)) {
    fail('Adreste grup kodu bulunamadı. Kartınızdaki kodu tekrar okutun.');
    return null;
  }
  const url = location.pathname.replace(/[^/]*$/, '') + 'anilar/' + group + '.json';
  let res;
  try {
    res = await fetch(url, { cache: 'no-cache' });
  } catch {
    fail('İnternet bağlantınızı kontrol edin.');
    return null;
  }
  if (!res.ok) {
    fail('');
    return null;
  }
  let payload;
  try {
    payload = await res.json();
  } catch {
    fail('Dosya okunamadı.');
    return null;
  }
  const err = validateExport(payload);
  if (err) {
    fail(err);
    return null;
  }
  return payload;
}

function add(rec, img) {
  const c = theme.movement.createCreature({ id: rec.id, type: rec.type, style: rec.style, name: rec.name, img, world: world() });
  state.creatures.push(c);
  return c;
}

function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.remove('hidden', 'fade');
  setTimeout(() => el.classList.add('fade'), 6000);
}

async function start() {
  const payload = await load();
  if (!payload) return;
  const title = payload.title || 'Okyanus Anıları';
  $('title').textContent = title;
  $('subtitle').textContent = `${payload.creatures.length} balık · Kâğıttan Okyanusa`;
  document.title = `${title} – Kâğıttan Okyanusa`;
  $('loading').classList.add('hidden');

  // Öne çıkarılan balık (varsa) ilk gelir, sonra diğerleri
  const list = payload.creatures.slice().sort((a, b) => (a.id === focusId ? -1 : 0) - (b.id === focusId ? -1 : 0));
  for (const rec of list) {
    try {
      add(rec, await imageFromRecord(rec));
    } catch {
      /* bozuk kayıt: atla */
    }
    await sleep(260);
  }
  const focus = state.creatures.find((c) => c.id === focusId);
  if (focus) {
    banner(`İşte senin balığın: ${focus.name || theme.creatureById(focus.type)?.name || 'Canlın'}`);
    focus.showNameUntil = Infinity;
  }
  setTimeout(() => $('hint').classList.add('fade'), 7000);
  window.__memoriesDebug = { count: () => state.creatures.length };
}

// ---------- Etkileşim ----------

let nowT = 0;
canvas.addEventListener('pointerdown', (e) => {
  const c = theme.movement.creatureAt(state.creatures, e.clientX, e.clientY);
  if (c) {
    c.greet = 2;
    if (Number.isFinite(c.showNameUntil)) c.showNameUntil = nowT + 4;
  }
});

$('namesBtn').addEventListener('click', () => {
  state.names = !state.names;
  $('namesBtn').classList.toggle('on', state.names);
  $('namesBtn').setAttribute('aria-pressed', String(state.names));
});

// ---------- Çizim ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  nowT = now / 1000;
  const w = world();
  const m = theme.movement;
  state.scene.drawBack(ctx, nowT);
  state.creatures.sort((a, b) => a.depth - b.depth);
  for (const c of state.creatures) m.updateCreature(c, dt, w, nowT);
  for (let i = 0; i < state.creatures.length; i++)
    for (let j = i + 1; j < state.creatures.length; j++) m.separate(state.creatures[i], state.creatures[j], dt);
  for (const c of state.creatures) m.drawCreature(ctx, c, nowT, w);
  state.scene.drawFront(ctx, nowT, dt);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
start();
