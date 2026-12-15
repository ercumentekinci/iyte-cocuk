// Anı kartı adresleri ve ön ayarları. Tarayıcıdan bağımsızdır (testlerde Node ile çalışır).

export const CARD_COLORS = ['turkuaz', 'mercan', 'mor'];

const dirOf = (pathname) => pathname.replace(/[^/]*$/, '');

/** Kartın QR kodunun açtığı anılar sayfası. */
export function memoriesUrl(origin, pathname, code) {
  return origin + dirOf(pathname) + 'anilar.html#g=' + code;
}

/** Etkinlik günü okyanus ekranının açılacağı adres. */
export function eventUrl(origin, pathname, code) {
  return origin + dirOf(pathname) + 'index.html#' + code;
}

/** Kartlar yalnızca yayımlanmış (https) bir adresten basılabilir; yoksa QR evde çalışmaz. */
export function canPrintCards(protocol, hostname) {
  return protocol === 'https:' && !['localhost', '127.0.0.1', ''].includes(hostname);
}

/** ?code=GUN1&title=…&count=15&color=turkuaz adres parametrelerinden kart ayarları. */
export function cardPreset(search) {
  const p = new URLSearchParams(search);
  const code = (p.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const title = (p.get('title') || '').slice(0, 40);
  const n = parseInt(p.get('count'), 10);
  const count = Number.isFinite(n) ? Math.max(1, Math.min(60, n)) : 15;
  const color = CARD_COLORS.includes(p.get('color')) ? p.get('color') : 'turkuaz';
  return { code, title, count, color };
}
