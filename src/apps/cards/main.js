// Anı kartı hazırlama sayfası: bir grup kodu için basılacak kartları üretir.

const $ = (id) => document.getElementById(id);
const base = location.pathname.replace(/[^/]*$/, '');

function currentCode() {
  return $('code').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
}

function qrSvg(url) {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  } catch {
    return '';
  }
}

function render() {
  const code = currentCode();
  const ok = /^[A-Z0-9]{4}$/.test(code);
  $('warn').classList.toggle('hidden', ok);
  $('printBtn').disabled = !ok;
  const memoriesUrl = ok ? location.origin + base + 'anilar.html#g=' + code : '';
  const eventUrl = ok ? location.origin + base + 'index.html#' + code : '';
  $('eventUrl').textContent = eventUrl;
  $('eventUrl').href = eventUrl;

  const pages = $('pages');
  pages.innerHTML = '';
  if (!ok) return;
  const title = $('title').value.trim();
  const count = Math.max(1, Math.min(60, parseInt($('count').value, 10) || 1));
  const svg = qrSvg(memoriesUrl);
  const shortUrl = memoriesUrl.replace(/^https?:\/\//, '');
  for (let i = 0; i < count; i++) {
    if (i % 4 === 0) {
      const page = document.createElement('section');
      page.className = 'page';
      pages.appendChild(page);
    }
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="logo">🐟</div>
      <h2>Kâğıttan Okyanusa</h2>
      <div class="group"></div>
      <p class="text">Balığın seni evde bekliyor! Telefonunun kamerasıyla bu kodu okut ve grubunuzun okyanusunu aç.</p>
      <div class="qr">${svg}</div>
      <div class="url"></div>
      <div class="footer">Dijital Deniz Dünyası · İYTE Çocuk Üniversitesi</div>`;
    card.querySelector('.group').textContent = title;
    card.querySelector('.url').textContent = 'Kod okutmak yerine: ' + shortUrl;
    pages.lastElementChild.appendChild(card);
  }
}

for (const id of ['code', 'title', 'count']) $(id).addEventListener('input', render);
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
// ?code=GUN1 ile doğrudan açılabilir
const preset = new URLSearchParams(location.search).get('code');
if (preset) $('code').value = preset;
render();
