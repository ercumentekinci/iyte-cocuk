// Okyanus ekranı (projeksiyon): telefonlardan gelen canlıları karşılar, yüzdürür ve
// kolaylaştırıcıya kısayollarla kontrol verir.

import { theme } from '../../themes/ocean/index.js';
import { createHost, randomCode, normalizeCode } from '../../core/net.js';
import { findMarks, warp, extractCreature, readCode } from '../../core/vision.js';
import { fileToCanvas, readCanvas, cropToCanvas, svgToImage, makeCanvas, downloadBuffer } from '../../core/browser.js';
import { renderPage } from '../../core/sheet.js';
import { createAmbience } from '../../core/sound.js';
import { newestCreature } from './newest.js';
import { saveCreature, deleteCreature, loadSession, clearSession, imageFromRecord, buildExport, exportFileName } from '../../core/store.js';

const $ = (id) => document.getElementById(id);
const canvas = $('ocean');
const ctx = canvas.getContext('2d');
const DPR = Math.min(2, window.devicePixelRatio || 1);
const PAGE_W = 600;
const PAGE_H = Math.round((600 * 245) / 158);
const DEMO_COLORS = ['#f28c28', '#e05a6b', '#6fb1e0', '#7bc47f', '#c084d6', '#f2c14e', '#5fb3a1'];

const state = { scene: null, creatures: [], pending: null, host: null, clearArmed: 0, nextId: 1, session: '', saved: 0, deleteArmed: 0, hostStarts: 0 };

/** Dosya içeriğini (görsel) kaydedilebilir base64 metnine çevirir. */
function base64FromBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(new Blob([buffer]));
  });
}

function recordFromCanvas(canvas) {
  const url = canvas.toDataURL('image/png');
  return { mime: 'image/png', data: url.split(',')[1] };
}
const sound = createAmbience();

// ---------- Oturum ve bağlantı ----------

function sessionCode() {
  const fromUrl = normalizeCode(location.hash.slice(1));
  const code = fromUrl || randomCode();
  if (!fromUrl) history.replaceState(null, '', '#' + code);
  return code;
}

function captureUrl(code) {
  return location.origin + location.pathname.replace(/[^/]*$/, '') + 'capture.html#' + code;
}

function setStatus(text, kind) {
  $('statusText').textContent = text;
  $('status').querySelector('.dot').className = 'dot' + (kind ? ' ' + kind : '');
}

function showQr(code) {
  const url = captureUrl(code);
  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    $('qrCode').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  } catch {
    $('qrCode').textContent = url;
  }
  $('sessionCode').textContent = code;
  $('sessionUrl').textContent = url.replace(/^https?:\/\//, '');
  $('qr').classList.remove('hidden');
}

// Tek bir yeniden başlatma zamanlayıcısı: arka arkaya gelen hatalar (Wi-Fi kopunca önce 'network',
// ardından 'unavailable-id') iki ayrı bağlantı zinciri başlatmasın. Yeni bağlantı kurulmadan önce
// eskisi her zaman kapatılır.
let restartTimer = null;
function restartHost(code, delay, retrying) {
  clearTimeout(restartTimer);
  restartTimer = setTimeout(() => {
    restartTimer = null;
    if (state.host) state.host.destroy();
    state.host = null;
    startHost(code, retrying);
  }, delay);
}

function startHost(code, retrying = false) {
  state.hostStarts++;
  if (!retrying) setStatus('Buluşma servisine bağlanıyor…');
  const host = createHost({
    code,
    onStatus(s, e) {
      if (state.host !== host) return; // kapatılmış eski bağlantının olayları
      if (s === 'online') {
        setStatus('Telefon bekleniyor');
        showQr(code);
      } else if (e && e.type === 'unavailable-id') {
        // Kod hâlâ kullanımda (az önce yenilenen sayfa ya da açık başka bir sekme). Kod asla
        // kendiliğinden değişmez: kayıtlar ve kartlar bu koda bağlıdır. Aynı kodla yeniden denenir.
        setStatus('Kod hâlâ kullanımda (başka bir sekme açık olabilir), yeniden deneniyor…', 'bad');
        restartHost(code, 4000, true);
      } else {
        setStatus('Bağlantı servisine ulaşılamadı. İnterneti kontrol edin; yeniden deneniyor…', 'bad');
        restartHost(code, 5000, false);
      }
    },
    onPhone() {
      setStatus('Telefon bağlı', 'ok');
      $('qr').classList.add('hidden');
      toast('Telefon bağlandı');
    },
    onPhoneLost() {
      if (state.host && state.host.phoneCount === 0) {
        setStatus('Telefon bekleniyor');
        showQr(code);
      }
    },
    onMessage(m, conn) {
      if (m.t === 'hello') {
        try {
          conn.send({ t: 'welcome', theme: theme.id });
        } catch {
          /* kapandı */
        }
        return;
      }
      if (m.t === 'add') state.pending = { ...m, conn };
    },
    onBinary(buffer) {
      handleIncoming(buffer);
    },
  });
  state.host = host;
}

async function handleIncoming(buffer) {
  const m = state.pending;
  state.pending = null;
  if (!m) return;
  try {
    const img = await createImageBitmap(new Blob([buffer]));
    const sprite = { mime: m.mime || 'image/png', data: await base64FromBuffer(buffer) };
    addCreature({ type: m.type, style: m.style, name: m.name, img, sprite });
    m.conn?.send({ t: 'ack', id: m.id, ok: true });
  } catch {
    try {
      m.conn?.send({ t: 'ack', id: m.id, ok: false });
    } catch {
      /* kapandı */
    }
  }
}

// ---------- Canlılar ----------

function addCreature({ type, style, name, img, sprite, id, restored = false, save = true, demo = false }) {
  const info = theme.creatureById(type);
  const c = theme.movement.createCreature({
    id: id || 'c' + state.nextId++,
    type: type || 'serbest',
    style: style || info?.style || 'fish',
    name: (name || '').trim().slice(0, 24),
    img,
    world: { width: state.scene.width, height: state.scene.height, sandTop: state.scene.sandTop },
  });
  const n = parseInt(c.id.slice(1), 10);
  if (n >= state.nextId) state.nextId = n + 1;
  state.creatures.push(c);
  sound.bloop();
  if (demo) toast('Demo canlı eklendi (kaydedilmez)');
  else if (!restored) toast(`${c.name || info?.name || theme.labels.freeDrawing} ${theme.labels.joined}`);
  // Kalıcı kayıt: sayfa yenilense de canlı geri gelir, sonra anı olarak dışa aktarılabilir
  if (sprite && state.session && save) {
    saveCreature(state.session, { id: c.id, name: c.name, type: c.type, style: c.style, mime: sprite.mime, data: sprite.data, saved: Date.now() })
      .then(() => updateSavedCount())
      .catch(() => {});
  }
  return c;
}

/** Düzleştirilmiş sayfadan canlı çıkarır (telefonla aynı işlem). */
function processPage(page) {
  const r = extractCreature(page);
  const code = readCode(page);
  const info = theme.creatureByCode(code);
  return { canvas: cropToCanvas(r, r.bbox), type: info ? info.id : 'serbest', style: info ? info.style : null, code };
}

async function handleFile(file) {
  try {
    const c = await fileToCanvas(file);
    const img = readCanvas(c);
    // Saydam piksel oranı yüksekse bu zaten işlenmiş bir spritetır
    let transparent = 0;
    let n = 0;
    for (let i = 3; i < img.data.length; i += 4 * 97) {
      n++;
      if (img.data[i] < 128) transparent++;
    }
    let sprite = c;
    let type = 'serbest';
    let style = null;
    if (transparent / Math.max(1, n) <= 0.05) {
      const marks = findMarks(img);
      if (!marks) throw new Error('Köşe işaretleri bulunamadı. Dört köşedeki siyah karelerin görünür olduğu bir fotoğraf deneyin.');
      ({ canvas: sprite, type, style } = processPage(warp(img, marks.quad, PAGE_W, PAGE_H)));
    }
    addCreature({ type, style, name: '', img: await createImageBitmap(sprite), sprite: recordFromCanvas(sprite) });
  } catch (e) {
    toast(e.message || 'Görsel eklenemedi');
  }
}

async function addDemo() {
  const c = theme.creatures[Math.floor(Math.random() * theme.creatures.length)];
  const color = DEMO_COLORS[Math.floor(Math.random() * DEMO_COLORS.length)];
  const img = await svgToImage(c.svg.replace(/fill="#fff"/g, `fill="${color}"`));
  const pageCanvas = makeCanvas(10, 10);
  renderPage(pageCanvas, { img, name: c.name, code: c.code, pxPerMm: 3.8 });
  const { canvas, type, style } = processPage(readCanvas(pageCanvas));
  addCreature({ type, style, name: '', img: await createImageBitmap(canvas), sprite: recordFromCanvas(canvas), save: false, demo: true });
}

// ---------- Kalıcı kayıtlar ve anılar ----------

async function updateSavedCount() {
  try {
    const rows = await loadSession(state.session);
    state.saved = rows.length;
  } catch {
    state.saved = 0;
  }
  $('savedCount').textContent = state.saved ? `${state.saved} canlı kayıtlı.` : 'Henüz kayıt yok.';
}

/** Sayfa açılınca bu oturumun kayıtlı canlılarını geri getirir. */
async function restoreSession() {
  if (!state.session) return;
  let rows;
  try {
    rows = await loadSession(state.session);
  } catch {
    return;
  }
  if (!rows.length) return;
  for (const r of rows) {
    try {
      addCreature({ id: r.id, type: r.type, style: r.style, name: r.name, img: await imageFromRecord(r), restored: true });
    } catch {
      /* bozuk kayıt: atla */
    }
  }
  toast(`${rows.length} canlı geri yüklendi`);
  updateSavedCount();
}

/** Grubun anılarını tek bir JSON dosyası olarak indirir; dosya depodaki anilar/ klasörüne konur. */
async function exportMemories() {
  const rows = await loadSession(state.session).catch(() => []);
  if (!rows.length) {
    toast('Dışa aktarılacak kayıtlı canlı yok');
    return;
  }
  const payload = buildExport(state.session, $('groupTitle').value, rows);
  const file = exportFileName(state.session);
  downloadBuffer(JSON.stringify(payload), file, 'application/json');
  toast(`${file} indirildi. Adını değiştirmeden depodaki anilar klasörüne yükleyin.`);
}

function changeSessionCode() {
  const input = prompt('Yeni oturum (grup) kodu: 4 harf ya da rakam, örneğin GUN1', state.session);
  if (input === null) return;
  const code = normalizeCode(input);
  if (!code) {
    toast('Kod 4 harf ya da rakamdan oluşmalı');
    return;
  }
  if (code === state.session) return;
  location.hash = '#' + code;
  location.reload();
}

// ---------- Arayüz ----------

let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
}

function toggleSound() {
  const on = sound.toggle();
  $('soundBtn').textContent = on ? '🔊' : '🔇';
}

window.addEventListener('keydown', (e) => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  switch (e.key) {
    case 'f':
    case 'F':
      toggleFullscreen();
      break;
    case 'h':
    case 'H':
      $('help').classList.toggle('hidden');
      break;
    case 's':
    case 'S':
      $('qr').classList.toggle('hidden');
      break;
    case 'm':
    case 'M':
      toggleSound();
      break;
    case 'D':
      if (e.shiftKey) addDemo();
      break;
    case 'Backspace': {
      e.preventDefault();
      if (e.shiftKey) {
        const now = Date.now();
        if (now - state.clearArmed < 3000) {
          // Yalnızca ekran temizlenir; kayıtlar bilerek korunur (kalıcı silme H panelinden)
          state.creatures = [];
          state.clearArmed = 0;
          toast('Ekran temizlendi; kayıtlar duruyor (silmek için H paneli)');
        } else {
          state.clearArmed = now;
          toast('Ekranı temizlemek için bir kez daha basın');
        }
      } else {
        // Dizi derinliğe göre sıralı: en son eklenen canlı kimlik numarasından bulunur
        const c = newestCreature(state.creatures);
        if (c) {
          state.creatures = state.creatures.filter((x) => x !== c);
          toast(`${c.name || theme.creatureById(c.type)?.name || 'Canlı'} okyanustan çıktı`);
          // Ekrandan çıkarılan canlının kaydı da silinir; yoksa yenilemede geri gelirdi
          if (state.session) deleteCreature(state.session, c.id).then(updateSavedCount).catch(() => {});
        }
      }
      break;
    }
    case 'Escape':
      $('help').classList.add('hidden');
      break;
    default:
  }
});

canvas.addEventListener('click', (e) => {
  const c = theme.movement.creatureAt(state.creatures, e.clientX, e.clientY);
  if (c) {
    c.greet = 2;
    c.showNameUntil = performance.now() / 1000 + 4;
    sound.bloop();
  }
});

let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragDepth++;
  $('drop').classList.remove('hidden');
});
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('dragleave', () => {
  if (--dragDepth <= 0) {
    dragDepth = 0;
    $('drop').classList.add('hidden');
  }
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  $('drop').classList.add('hidden');
  for (const f of e.dataTransfer.files) handleFile(f);
});

$('startBtn').addEventListener('click', () => {
  $('start').classList.add('hidden');
  toggleFullscreen();
});
$('soundBtn').addEventListener('click', toggleSound);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) $('help').classList.add('hidden');
});

// ---------- Çizim ----------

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

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  const scene = state.scene;
  scene.drawBack(ctx, t);
  const world = { width: scene.width, height: scene.height, sandTop: scene.sandTop };
  const m = theme.movement;
  state.creatures.sort((a, b) => a.depth - b.depth);
  for (const c of state.creatures) m.updateCreature(c, dt, world, t);
  for (let i = 0; i < state.creatures.length; i++)
    for (let j = i + 1; j < state.creatures.length; j++) m.separate(state.creatures[i], state.creatures[j], dt);
  for (const c of state.creatures) m.drawCreature(ctx, c, t, world);
  scene.drawFront(ctx, t, dt);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
state.session = sessionCode();
startHost(state.session);
// Adres çubuğunda yalnızca kod değiştirilirse (#GUN1 → #GUN2) tarayıcı sayfayı yenilemez;
// kayıtlar eski koda gitmesin diye sayfa yeni kodla baştan açılır.
window.addEventListener('hashchange', () => {
  const code = normalizeCode(location.hash.slice(1));
  if (code && code !== state.session) location.reload();
});
$('groupCode').textContent = state.session;
$('exportBtn').addEventListener('click', exportMemories);
$('changeCodeBtn').addEventListener('click', changeSessionCode);
$('clearSavedBtn').addEventListener('click', async () => {
  const now = Date.now();
  if (now - state.deleteArmed < 3000) {
    state.deleteArmed = 0;
    await clearSession(state.session).catch(() => {});
    toast('Bu oturumun kayıtları silindi');
    updateSavedCount();
  } else {
    state.deleteArmed = now;
    toast('Kayıtları silmek için bir kez daha basın');
  }
});
restoreSession();
// Testler için salt okunur erişim
window.__oceanDebug = { count: () => state.creatures.length, session: () => state.session, hostStarts: () => state.hostStarts };

// Test ve ekran görüntüsü için: ?nostart başlangıç ekranını atlar, ?demo=N N adet demo canlı ekler
const params = new URLSearchParams(location.search);
if (params.has('nostart')) $('start').classList.add('hidden');
const demoCount = +params.get('demo') || 0;
if (demoCount) setTimeout(async () => {
  for (let i = 0; i < demoCount; i++) {
    await addDemo();
    await new Promise((r) => setTimeout(r, 120));
  }
}, 300);
