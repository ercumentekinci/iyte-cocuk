// Uçtan uca test: sahte kamera dosyası → telefon akışı → gerçek PeerJS bağlantısı → okyanus ekranı.
// Kullanım: node tests/e2e/run.cjs <kamera.y4m> <etiket> [oturum-kodu]
// Gereksinimler: Google Chrome, puppeteer-core (npm i --no-save puppeteer-core), çalışan bir yerel sunucu.
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const cam = process.argv[2];
const tag = process.argv[3] || 'run';
const code = process.argv[4] || 'E2E1';
const base = process.env.BASE_URL || 'http://localhost:8080';
const outDir = path.join(__dirname, 'out');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  if (!cam) throw new Error('kamera dosyası (.y4m) verilmelidir');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      `--use-file-for-fake-video-capture=${cam}`,
      '--autoplay-policy=no-user-gesture-required',
      '--window-size=1280,800',
    ],
  });
  const logs = [];
  const shot = (page, name) => page.screenshot({ path: path.join(outDir, `${tag}_${name}.png`) });

  const ocean = await browser.newPage();
  ocean.on('console', (m) => logs.push(`[ocean ${m.type()}] ${m.text()}`));
  await ocean.setViewport({ width: 1280, height: 720 });
  await ocean.goto(`${base}/index.html?nostart#${code}`, { waitUntil: 'networkidle2' });
  await ocean.waitForFunction(() => document.getElementById('statusText').textContent.includes('bekleniyor'), { timeout: 30000 });
  await shot(ocean, '1_ocean_waiting');

  const phone = await browser.newPage();
  phone.on('console', (m) => logs.push(`[phone ${m.type()}] ${m.text()}`));
  await phone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await phone.goto(`${base}/capture.html#${code}`, { waitUntil: 'networkidle2' });
  await phone.waitForFunction(() => document.getElementById('statusText').textContent.includes('bağlı'), { timeout: 30000 });

  await phone.tap('#startBtn');
  await phone.waitForFunction(() => document.getElementById('hint').textContent.includes('Hazır'), { timeout: 15000 });
  await shot(phone, '3_phone_tracking');

  await phone.tap('#shutter');
  await phone.waitForSelector('#review:not(.hidden)', { timeout: 15000 });
  await sleep(1000);
  const chip = await phone.$eval('#typeChip', (e) => e.textContent);
  await shot(phone, '4_phone_review');

  await phone.type('#nameInput', 'Test Canlısı');
  await phone.tap('#sendBtn');
  await phone.waitForSelector('#success:not(.hidden)', { timeout: 20000 });
  await shot(phone, '5_phone_success');

  await sleep(2500);
  const toast = await ocean.$eval('#toast', (e) => e.textContent);
  await shot(ocean, '6_ocean_added');
  fs.writeFileSync(path.join(outDir, `${tag}_console.log`), logs.join('\n'));

  console.log(JSON.stringify({ chip, toast, ok: /katıldı/.test(toast) }));
  await browser.close();
  if (!/katıldı/.test(toast)) process.exit(2);
})().catch((e) => {
  console.error('E2E FAILED', e);
  process.exit(1);
});
