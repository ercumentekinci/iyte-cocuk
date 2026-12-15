// Bilgisayarın tarayıcısında kalıcı saklama (IndexedDB). Her canlı; ismi, türü ve görseliyle
// birlikte oturum (grup) koduna göre kaydedilir. Hiçbir veri buradan dışarı gönderilmez.

const DB_NAME = 'kagittan-okyanusa';
const DB_VERSION = 1;
const STORE = 'creatures';

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const s = db.createObjectStore(STORE, { keyPath: 'key' });
        s.createIndex('session', 'session');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
}

/**
 * @param {string} session oturum (grup) kodu
 * @param {{ id: string, name: string, type: string, style: string, mime: string, data: string, saved: number }} record
 */
export function saveCreature(session, record) {
  return run('readwrite', (s) => s.put({ ...record, session, key: `${session}:${record.id}` }));
}

export function deleteCreature(session, id) {
  return run('readwrite', (s) => s.delete(`${session}:${id}`));
}

/** Bir oturumun kayıtlı canlıları (kayıt sırasına göre). */
export async function loadSession(session) {
  const rows = (await run('readonly', (s) => s.index('session').getAll(session))) || [];
  return rows.sort((a, b) => a.saved - b.saved);
}

/** Kayıtlı oturumların listesi. */
export async function listSessions() {
  const all = (await run('readonly', (s) => s.getAll())) || [];
  const map = new Map();
  for (const r of all) {
    const e = map.get(r.session) || { session: r.session, count: 0, updated: 0 };
    e.count++;
    e.updated = Math.max(e.updated, r.saved || 0);
    map.set(r.session, e);
  }
  return [...map.values()].sort((a, b) => b.updated - a.updated);
}

export async function clearSession(session) {
  const keys = (await run('readonly', (s) => s.index('session').getAllKeys(session))) || [];
  return run('readwrite', (s) => {
    for (const k of keys) s.delete(k);
    return null;
  });
}

/** Dosyadan okunan base64 görselden resim üretir (eski tarayıcılarda da çalışır). */
export function imageFromRecord(record) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('görsel okunamadı'));
    img.src = `data:${record.mime || 'image/png'};base64,${record.data}`;
  });
}

/** İndirilen dosyanın adı: anılar sayfası anilar/GRUPKODU.json dosyasını arar, ad değiştirmeden yüklenir. */
export function exportFileName(session) {
  return `${session}.json`;
}

/** Okyanus ekranından indirilen dosyanın biçimi. */
export function buildExport(session, title, rows) {
  return {
    version: 1,
    group: session,
    title: (title || '').trim().slice(0, 60),
    exported: new Date().toISOString(),
    theme: 'ocean',
    creatures: rows.map((r) => ({ id: r.id, name: r.name, type: r.type, style: r.style, mime: r.mime, data: r.data })),
  };
}

export function validateExport(payload) {
  if (!payload || payload.version !== 1 || !Array.isArray(payload.creatures)) return 'Dosya biçimi tanınmadı';
  for (const c of payload.creatures) if (!c.data || !c.mime || !c.id) return 'Dosyada eksik kayıt var';
  return null;
}
