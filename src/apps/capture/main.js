// Telefon ekranı: kağıdı bulur, çizimi ayıklar, kağıdın üzerinde canlandırır (AR)
// ve okyanus ekranına yollar. Tüm işleme telefonda yapılır; hiçbir fotoğraf sunucuya gitmez.

import { theme } from '../../themes/ocean/index.js';
import { createClient, normalizeCode } from '../../core/net.js';
import { findMarks, warp, extractCreature, readCode, squareToQuad, mapPoint } from '../../core/vision.js';
import {
  makeCanvas,
  drawCover,
  readCanvas,
  cropToCanvas,
  encodeSprite,
  downloadBuffer,
  drawTexturedQuad,
  keepScreenAwake,
} from '../../core/browser.js';

const $ = (id) => document.getElementById(id);
const video = $('video');
const overlay = $('overlay');
const octx = overlay.getContext('2d');
const PAGE_W = 600;
const PAGE_H = Math.round((600 * 245) / 158);
const DPR = Math.min(2, window.devicePixelRatio || 1);
const MARGIN = 6;

const state = {
  mode: 'start',
  client: null,
  tracked: null,
  sprite: null,
  spriteImg: null,
  bbox: null,
  type: 'serbest',
  style: 'fish',
  ackWaiters: new Map(),
  torch: false,
  stream: null,
  reconnectTries: 0,
  cssW: 0,
  cssH: 0,
};

const els = {
  start: $('start'),
  processing: $('processing'),
  success: $('success'),
  error: $('error'),
  review: $('review'),
  bottom: $('bottom'),
  hint: $('hint'),
  picker: $('picker'),
};

const code = normalizeCode(location.hash.slice(1));

// ---------- Yardımcılar ----------

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function setStatus(text, kind) {
  $('statusText').textContent = text;
  $('dot').className = 'dot' + (kind ? ' ' + kind : '');
}

function setMode(mode) {
  state.mode = mode;
  for (const k of ['start', 'processing', 'success', 'error', 'review', 'picker']) els[k].classList.add('hidden');
  els.bottom.classList.toggle('hidden', mode !== 'idle');
  els.hint.classList.toggle('hidden', mode !== 'idle');
  const el = els[mode];
  if (el) el.classList.remove('hidden');
}

function showError(title, text, canRetry = true) {
  $('errorTitle').textContent = title;
  $('errorText').textContent = text;
  $('retryBtn').classList.toggle('hidden', !canRetry);
  setStatus(title, 'bad');
  setMode('error');
}

// ---------- Bağlantı ----------

function connect() {
  setStatus('Okyanusa bağlanıyor…');
  state.client?.close();
  state.client = createClient({
    code,
    onOpen() {
      state.reconnectTries = 0;
      setStatus('Okyanusa bağlı', 'ok');
      state.client.send({ t: 'hello' });
    },
    onMessage(m) {
      if (m.t === 'ack') {
        const w = state.ackWaiters.get(m.id);
        if (w) {
          state.ackWaiters.delete(m.id);
          w(!!m.ok);
        }
      }
    },
    onClose() {
      setStatus('Bağlantı koptu, tekrar bağlanıyor…', 'bad');
      scheduleReconnect();
    },
    onError(kind) {
      if (kind === 'unavailable') showError('Okyanus bulunamadı', 'Bilgisayardaki okyanus ekranının açık olduğunu ve kodun doğru olduğunu kontrol edin.');
      else if (kind === 'timeout') showError('Bağlantı kurulamadı', 'Telefonun ve bilgisayarın aynı Wi-Fi ağında ve internete bağlı olduğundan emin olun.');
      else if (kind !== 'peer-unavailable') setStatus('Bağlantı sorunu, tekrar deneleniyor…', 'bad');
    },
  });
}

function scheduleReconnect() {
  const delay = Math.min(10000, 2000 * (1 + state.reconnectTries++));
  setTimeout(() => {
    if (state.mode !== 'error') connect();
  }, delay);
}

function waitAck(id, ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      state.ackWaiters.delete(id);
      resolve(false);
    }, ms);
    state.ackWaiters.set(id, (ok) => {
      clearTimeout(timer);
      resolve(ok);
    });
  });
}

// ---------- Kamera ve izleme ----------

const work = makeCanvas(320, 320);
const wctx = work.getContext('2d', { willReadFrequently: true });

function resize() {
  state.cssW = window.innerWidth;
  state.cssH = window.innerHeight;
  overlay.width = Math.round(state.cssW * DPR);
  overlay.height = Math.round(state.cssH * DPR);
  octx.setTransform(DPR, 0, 0, DPR, 0, 0);
  work.width = 320;
  work.height = Math.max(1, Math.round((320 * state.cssH) / state.cssW));
}

function track() {
  if (!video.videoWidth) return null;
  drawCover(wctx, video, video.videoWidth, video.videoHeight, work.width, work.height);
  const img = wctx.getImageData(0, 0, work.width, work.height);
  const marks = findMarks(img);
  if (!marks) return null;
  const sx = state.cssW / work.width;
  const sy = state.cssH / work.height;
  return marks.quad.map(([x, y]) => [x * sx, y * sy]);
}

function updateHint() {
  const h = els.hint;
  const q = state.tracked;
  if (!q) {
    h.textContent = 'Dört köşedeki siyah kareleri görünüm içine alın';
    h.classList.remove('ready');
    return;
  }
  const edge = Math.min(dist(q[0], q[1]), dist(q[1], q[2]));
  const viewMin = Math.min(state.cssW, state.cssH);
  if (edge < viewMin * 0.4) {
    h.textContent = 'Biraz yaklaştırın';
    h.classList.remove('ready');
  } else if (edge > viewMin * 1.6) {
    h.textContent = 'Biraz uzaklaştırın';
    h.classList.remove('ready');
  } else {
    h.textContent = 'Hazır! Düğmeye basın';
    h.classList.add('ready');
  }
}

function strokeQuad(q, color) {
  octx.save();
  octx.lineWidth = 3;
  octx.strokeStyle = color;
  octx.setLineDash([]);
  octx.beginPath();
  q.forEach(([x, y], i) => (i ? octx.lineTo(x, y) : octx.moveTo(x, y)));
  octx.closePath();
  octx.stroke();
  octx.fillStyle = color;
  for (const [x, y] of q) {
    octx.beginPath();
    octx.arc(x, y, 6, 0, Math.PI * 2);
    octx.fill();
  }
  octx.restore();
}

function drawBubbles(cx, top, t) {
  octx.save();
  octx.strokeStyle = 'rgba(235, 250, 255, 0.85)';
  octx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const ph = (t * 0.45 + i / 7) % 1;
    const x = cx + Math.sin(t * 2 + i * 1.7) * 14 * (0.3 + ph) + (i - 3) * 9;
    const y = top - ph * 90;
    octx.globalAlpha = (1 - ph) * 0.8;
    octx.beginPath();
    octx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    octx.stroke();
  }
  octx.restore();
}

function drawOverlay(t) {
  octx.clearRect(0, 0, state.cssW, state.cssH);
  const q = state.tracked;
  if (state.mode === 'idle') {
    if (q) strokeQuad(q, 'rgba(74, 222, 128, 0.95)');
    else {
      octx.save();
      octx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      octx.lineWidth = 2;
      octx.setLineDash([10, 10]);
      const w = state.cssW * 0.78;
      const h = Math.min(state.cssH * 0.62, w * 1.414);
      octx.strokeRect((state.cssW - w) / 2, (state.cssH - h) / 2, w, h);
      octx.restore();
    }
  } else if (state.mode === 'review' && state.spriteImg) {
    const img = state.spriteImg;
    const pulse = 1 + 0.04 * Math.sin(t * 3);
    const bob = Math.sin(t * 2) * 3;
    if (q) {
      // Canlı, kağıdın üzerinde durduğu yerde kıpırdar
      const m = squareToQuad(q[0], q[1], q[2], q[3]);
      const b = state.bbox;
      const u0 = b.x / PAGE_W;
      const v0 = b.y / PAGE_H;
      const u1 = (b.x + b.w) / PAGE_W;
      const v1 = (b.y + b.h) / PAGE_H;
      const corners = [mapPoint(m, u0, v0), mapPoint(m, u1, v0), mapPoint(m, u1, v1), mapPoint(m, u0, v1)];
      drawTexturedQuad(octx, img, corners, pulse, [0, bob]);
      drawBubbles((corners[0][0] + corners[1][0]) / 2, Math.min(corners[0][1], corners[1][1]) + bob, t);
    } else {
      // İşaretler kaybolursa ekranda yumuşakça süzülür
      const w = Math.min(state.cssW * 0.62, 320);
      const h = (w * img.height) / img.width;
      octx.save();
      octx.translate(state.cssW / 2, state.cssH * 0.42 + bob);
      octx.scale(pulse, pulse);
      octx.drawImage(img, -w / 2, -h / 2, w, h);
      octx.restore();
      drawBubbles(state.cssW / 2, state.cssH * 0.42 - h / 2 + bob, t);
    }
  }
}

let lastTrack = 0;
function loop(now) {
  if (state.mode === 'idle' || state.mode === 'review') {
    if (now - lastTrack > 100) {
      lastTrack = now;
      state.tracked = track();
      updateHint();
    }
    drawOverlay(now / 1000);
  } else if (state.mode === 'processing' || state.mode === 'sending') {
    octx.clearRect(0, 0, state.cssW, state.cssH);
  }
  requestAnimationFrame(loop);
}

// ---------- Çekim ve işleme ----------

async function capture() {
  if (!video.videoWidth) return;
  setMode('processing');
  await nextFrame();
  const k = 1600 / Math.max(state.cssW, state.cssH);
  const cw = Math.round(state.cssW * k);
  const ch = Math.round(state.cssH * k);
  const cap = makeCanvas(cw, ch);
  const cctx = cap.getContext('2d', { willReadFrequently: true });
  drawCover(cctx, video, video.videoWidth, video.videoHeight, cw, ch);
  const img = cctx.getImageData(0, 0, cw, ch);
  await nextFrame();
  const marks = findMarks(img);
  if (!marks) {
    toast('Köşe işaretleri bulunamadı. Dört siyah kareyi de görünüm içine alın.');
    setMode('idle');
    return;
  }
  const page = warp(img, marks.quad, PAGE_W, PAGE_H);
  await nextFrame();
  const r = extractCreature(page);
  if (!r.bbox.w) {
    toast('Çizim bulunamadı. Biraz daha yaklaştırıp tekrar deneyin.');
    setMode('idle');
    return;
  }
  const info = theme.creatureByCode(readCode(page));
  state.bbox = { x: r.bbox.x - MARGIN, y: r.bbox.y - MARGIN, w: r.bbox.w + 2 * MARGIN, h: r.bbox.h + 2 * MARGIN };
  state.sprite = cropToCanvas(r, r.bbox, MARGIN, 640);
  state.spriteImg = await createImageBitmap(state.sprite);
  if (info) {
    state.type = info.id;
    state.style = info.style;
  } else {
    state.type = 'serbest';
  }
  updateChip();
  setMode('review');
  if (!info) openPicker();
}

function updateChip() {
  const info = theme.creatureById(state.type);
  const st = theme.styles.find((s) => s.id === state.style);
  $('typeChip').textContent = info ? info.name : `${theme.labels.freeDrawing} · ${st?.name || ''}`;
}

// ---------- Tür seçimi ----------

function buildPicker() {
  const mk = (label, svg, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (svg) {
      const im = document.createElement('img');
      im.alt = '';
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      b.appendChild(im);
    }
    const sp = document.createElement('span');
    sp.textContent = label;
    b.appendChild(sp);
    b.addEventListener('click', onClick);
    return b;
  };
  const sg = $('styleGrid');
  const cg = $('creatureGrid');
  for (const s of theme.styles)
    sg.appendChild(
      mk(s.name, theme.creatureById(s.example)?.svg, () => {
        state.type = 'serbest';
        state.style = s.id;
        updateChip();
        closePicker();
      }),
    );
  for (const c of theme.creatures)
    cg.appendChild(
      mk(c.name, c.svg, () => {
        state.type = c.id;
        state.style = c.style;
        updateChip();
        closePicker();
      }),
    );
}

function openPicker() {
  els.picker.classList.remove('hidden');
}
function closePicker() {
  if (state.mode === 'review') els.picker.classList.add('hidden');
}

// ---------- Gönderme ----------

async function send() {
  if (!state.client?.connected) {
    toast('Okyanusa bağlı değil. Görseli kaydedip bilgisayara aktarabilirsiniz.');
    return;
  }
  const btn = $('sendBtn');
  btn.disabled = true;
  btn.textContent = theme.labels.sending;
  try {
    const { buffer, mime } = await encodeSprite(state.sprite);
    const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const name = $('nameInput').value.trim();
    state.client.send({ t: 'add', id, type: state.type, style: state.style, name, mime });
    state.client.sendBinary(buffer);
    const ok = await waitAck(id, 10000);
    if (!ok) {
      toast('Okyanusa ulaşılamadı. "Görseli kaydet" ile kaydedin ve bilgisayara aktarın.');
      return;
    }
    $('successText').textContent = `${name || theme.creatureById(state.type)?.name || 'Canlın'} ${theme.labels.joined}.`;
    $('nameInput').value = '';
    setMode('success');
    setTimeout(() => {
      if (state.mode === 'success') setMode('idle');
    }, 2800);
  } finally {
    btn.disabled = false;
    btn.textContent = theme.labels.send;
  }
}

async function saveFallback() {
  const { buffer, mime } = await encodeSprite(state.sprite);
  downloadBuffer(buffer, `kagittan-okyanusa-${Date.now()}.${mime === 'image/webp' ? 'webp' : 'png'}`, mime);
  toast('Görsel kaydedildi. Bilgisayarda okyanus ekranına sürükleyin.');
}

// ---------- Kamera ----------

function setupTorch() {
  const track = state.stream.getVideoTracks()[0];
  const caps = track.getCapabilities?.();
  if (!caps || !caps.torch) return;
  const btn = $('torchBtn');
  btn.classList.remove('hidden');
  btn.addEventListener('click', async () => {
    state.torch = !state.torch;
    try {
      await track.applyConstraints({ advanced: [{ torch: state.torch }] });
      btn.classList.toggle('on', state.torch);
    } catch {
      state.torch = false;
    }
  });
}

$('startBtn').addEventListener('click', async () => {
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } },
      audio: false,
    });
    video.srcObject = state.stream;
    await video.play();
    keepScreenAwake();
    setupTorch();
    setMode('idle');
  } catch {
    showError("Kamera açılamadı", "Chrome'un kamerayı kullanmasına izin verin ve tekrar deneyin.");
  }
});

$('shutter').addEventListener('click', capture);
$('retakeBtn').addEventListener('click', () => {
  state.sprite = null;
  state.spriteImg = null;
  setMode('idle');
});
$('sendBtn').addEventListener('click', send);
$('saveBtn').addEventListener('click', saveFallback);
$('typeChip').addEventListener('click', openPicker);
$('pickerClose').addEventListener('click', closePicker);
$('success').addEventListener('click', () => {
  if (state.mode === 'success') setMode('idle');
});
$('retryBtn').addEventListener('click', () => connect());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.stream) {
    // Sekme arka plana alınınca ekran kilidi bırakılır; dönünce yeniden iste
    keepScreenAwake();
    if (video.paused) video.play().catch(() => {});
  }
});

// ---------- Başlat ----------

resize();
window.addEventListener('resize', resize);
buildPicker();
requestAnimationFrame(loop);

if (!code) {
  showError('Kod bulunamadı', 'Okyanus ekranındaki QR kodu telefonla okutun ya da adresin sonuna #KOD şeklinde oturum kodunu ekleyin.', false);
} else {
  $('codeHint').textContent = `Oturum kodu: ${code}`;
  connect();
}
