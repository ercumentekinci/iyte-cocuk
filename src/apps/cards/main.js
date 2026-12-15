// Anı kartı hazırlama sayfası: bir grup kodu için basılacak kartları üretir.
// Hazır bağlantı: kart.html?code=GUN1&title=1.%20Grup&count=15&color=turkuaz

import { memoriesUrl, eventUrl, canPrintCards, cardPreset } from './links.js';

const $ = (id) => document.getElementById(id);
const printable = canPrintCards(location.protocol, location.hostname);

const FISH_SVG = `<svg class="fish" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 32c9-12 23-14 34-5l10-9v28l-10-9c-11 9-25 7-34-5z" fill="#ffd27a"/><circle cx="22" cy="29" r="3" fill="#072a45"/></svg>`;
const WAVE_SVG = `<svg class="wave" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8V4C10 0 22 0 34 4S58 8 70 4 90 0 100 4V8Z"/></svg>`;

function currentCode() {
  return $('code').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

function qrSvg(url) {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    // 3 modül beyaz kenar + kutunun iç boşluğu ≈ 4.7 modül: telefonların rahat okuyacağı standart sessiz bölge
    return qr.createSvgTag({ cellSize: 4, margin: 12, scalable: true });
  } catch {
    return '';
  }
}

function cardHtml(svg) {
  return `
    <div class="band">
      <span class="bubble b1"></span><span class="bubble b2"></span><span class="bubble b3"></span>
      ${FISH_SVG}
      <h2>Kâğıttan Okyanusa</h2>
      <p class="sub">Dijital Deniz Dünyası</p>
      ${WAVE_SVG}
    </div>
    <div class="group"></div>
    <div class="name-line"><span>Balığımın adı:</span><i></i></div>
    <p class="text">Balığın seni evde bekliyor! Telefonunun kamerasıyla kodu okut, grubunun okyanusu açılsın. Alttaki şeritte balığına dokun, o parlasın.</p>
    <div class="qr">${svg}</div>
    <div class="url"></div>
    <div class="footer">İYTE Çocuk Üniversitesi</div>`;
}

function render() {
  const code = currentCode();
  const ok = /^[A-Z0-9]{4}$/.test(code);
  $('warn').classList.toggle('hidden', ok);
  $('originWarn').classList.toggle('hidden', printable);
  $('printBtn').disabled = !ok || !printable;
  const memories = ok ? memoriesUrl(location.origin, location.pathname, code) : '';
  const event = ok ? eventUrl(location.origin, location.pathname, code) : '';
  $('eventUrl').textContent = event;
  $('eventUrl').href = event;

  const pages = $('pages');
  pages.innerHTML = '';
  if (!ok) return;
  const title = $('title').value.trim();
  const color = $('color').value;
  const count = Math.max(1, Math.min(60, parseInt($('count').value, 10) || 1));
  const svg = qrSvg(memories);
  const shortUrl = memories.replace(/^https?:\/\//, '');
  for (let i = 0; i < count; i++) {
    if (i % 4 === 0) {
      const page = document.createElement('section');
      page.className = 'page';
      pages.appendChild(page);
    }
    const card = document.createElement('div');
    card.className = `card c-${color}`;
    card.innerHTML = cardHtml(svg);
    card.querySelector('.group').textContent = title;
    card.querySelector('.group').classList.toggle('hidden', !title);
    card.querySelector('.url').textContent = shortUrl;
    pages.lastElementChild.appendChild(card);
  }
}

const preset = cardPreset(location.search);
if (preset.code) $('code').value = preset.code;
if (preset.title) $('title').value = preset.title;
$('count').value = preset.count;
$('color').value = preset.color;

for (const id of ['code', 'title', 'count', 'color']) $(id).addEventListener('input', render);
$('printBtn').addEventListener('click', () => window.print());
$('copyBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('eventUrl').textContent);
    $('copyBtn').textContent = 'Kopyalandı';
    setTimeout(() => ($('copyBtn').textContent = 'Adresi kopyala'), 1500);
  } catch {
    /* panoya erişilemedi */
  }
});
render();
// Testler için salt okunur erişim
window.__cardsDebug = { printable, cards: () => document.querySelectorAll('.card').length, pages: () => document.querySelectorAll('.page').length };
