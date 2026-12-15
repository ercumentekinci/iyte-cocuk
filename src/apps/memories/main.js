// Anılar sayfası: bir grubun kayıtlı balıklarını yükler ve aynı okyanusta yüzdürür.
// Evden açılır; kamera ya da cihazlar arası bağlantı gerekmez, her tarayıcıda çalışır.
// Adres: anilar.html#g=GRUPKODU (isteğe bağlı &c=CANLIKODU ile bir balık öne çıkar)
// Alttaki şeritte her balığın küçük resmi ve ismi durur; dokunulan balık büyür ve parlar.

import { theme } from '../../themes/ocean/index.js';
import { validateExport, imageFromRecord } from '../../core/store.js';
import { stripLabel } from './strip.js';

const $ = (id) => document.getElementById(id);
const canvas = $('ocean');
const ctx = canvas.getContext('2d');
const DPR = Math.min(2, window.devicePixelRatio || 1);
const params = new URLSearchParams(location.hash.replace(/^#/, ''));
const group = (params.get('g') || '').toUpperCase();
const focusId = params.get('c') || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = { scene: null, creatures: [], names: true, selected: null };

/** Okyanus, alttaki şeridin üstünde kalan alanı kaplar; dipteki canlılar şeridin altında kalmaz. */
function resize() {
  const strip = $('strip');
  const stripH = strip.classList.contains('hidden') ? 0 : strip.offsetHeight;
  document.documentElement.style.setProperty('--strip-h', stripH + 'px');
  const w = window.innerWidth;
  const h = Math.max(200, window.innerHeight - stripH);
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
  // Şeritte balık henüz eklenmeden seçilmiş olabilir
  c.highlight = c.id === state.selected;
  state.creatures.push(c);
  return c;
}

function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.remove('hidden', 'fade');
  setTimeout(() => el.classList.add('fade'), 6000);
}

// ---------- Bulma şeridi ----------

function buildStrip(records) {
  const strip = $('strip');
  strip.innerHTML = '';
  for (const rec of records) {
    const btn = document.createElement('button');
    btn.className = 'fishbtn';
    btn.dataset.id = rec.id;
    btn.setAttribute('aria-pressed', 'false');
    const img = document.createElement('img');
    img.alt = '';
    img.src = `data:${rec.mime || 'image/png'};base64,${rec.data}`;
    const label = document.createElement('span');
    label.textContent = stripLabel(rec, theme.creatureById);
    btn.append(img, label);
    btn.addEventListener('click', () => select(rec.id));
    strip.appendChild(btn);
  }
  strip.classList.remove('hidden');
}

/** Tek bir balığı seçer; aynı balığa yeniden dokunmak seçimi kaldırır. */
function select(id) {
  const next = id && id !== state.selected ? id : null;
  state.selected = next;
  for (const c of state.creatures) {
    c.highlight = c.id === next;
    if (c.highlight) c.greet = 2;
  }
  for (const btn of $('strip').children) {
    const on = btn.dataset.id === next;
    btn.setAttribute('aria-pressed', String(on));
    if (on) btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

async function start() {
  const payload = await load();
  if (!payload) return;
  const title = payload.title || 'Okyanus Anıları';
  $('title').textContent = title;
  $('subtitle').textContent = `${payload.creatures.length} balık · Kâğıttan Okyanusa`;
  document.title = `${title} – Kâğıttan Okyanusa`;
  $('loading').classList.add('hidden');
  buildStrip(payload.creatures);
  resize();

  // Öne çıkarılan balık (varsa) ilk gelir, sonra diğerleri
  const list = payload.creatures.slice().sort((a, b) => (a.id === focusId ? -1 : 0) - (b.id === focusId ? -1 : 0));
  for (const rec of list) {
    try {
      add(rec, await imageFromRecord(rec));
    } catch {
      /* bozuk kayıt: atla */
    }
    if (rec.id === focusId && state.creatures.some((c) => c.id === focusId)) select(focusId);
    await sleep(260);
  }
  const focus = state.creatures.find((c) => c.id === focusId);
  if (focus) banner(`İşte senin balığın: ${focus.name || theme.creatureById(focus.type)?.name || 'Canlın'}`);
  setTimeout(() => $('hint').classList.add('fade'), 7000);
}

// ---------- Etkileşim ----------

canvas.addEventListener('pointerdown', (e) => {
  const c = theme.movement.creatureAt(state.creatures, e.clientX, e.clientY);
  if (c) select(c.id);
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
  const t = now / 1000;
  const w = world();
  const m = theme.movement;
  state.scene.drawBack(ctx, t);
  // Seçili balık en önde çizilir
  state.creatures.sort((a, b) => a.highlight - b.highlight || a.depth - b.depth);
  for (const c of state.creatures) m.updateCreature(c, dt, w, t);
  for (let i = 0; i < state.creatures.length; i++)
    for (let j = i + 1; j < state.creatures.length; j++) m.separate(state.creatures[i], state.creatures[j], dt);
  for (const c of state.creatures) m.drawCreature(ctx, c, t, w);
  state.scene.drawFront(ctx, t, dt);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
// Testler için salt okunur erişim
window.__memoriesDebug = { count: () => state.creatures.length, selected: () => state.selected, highlighted: () => state.creatures.filter((c) => c.highlight).map((c) => c.id) };
start();
