// Görüntü işleme (DOM'a bağımlı değil): köşe işaretlerini bulma, sayfayı
// düzleştirme, canlıyı kağıttan ayıklama ve tür kodunu okuma.
// Tüm işlevler { data: Uint8ClampedArray, width, height } biçiminde görüntülerle çalışır.

import { LAYOUT, codeCells } from './pagelayout.js';

export function makeImage(width, height, rgba) {
  const data = new Uint8ClampedArray(width * height * 4);
  if (rgba) for (let i = 0; i < width * height; i++) data.set(rgba, i * 4);
  return { data, width, height };
}

export function luma(r, g, b) {
  return (r * 299 + g * 587 + b * 114) / 1000;
}

/** Belirli bir parlaklığın altındaki pikselleri 1 yapar. */
export function darkMask(img, thr = 0.36, out) {
  const { data, width: w, height: h } = img;
  const m = out || new Uint8Array(w * h);
  const t = thr * 255000; // luma 0..255 ölçeğinde, ağırlıklar toplamı 1000
  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    m[i] = data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114 < t ? 1 : 0;
  }
  return m;
}

/** Bağlantılı bileşenleri (8 komşu) etiketler. */
export function components(mask, w, h) {
  const labels = new Int32Array(w * h).fill(-1);
  const stack = new Int32Array(w * h);
  const comps = [];
  for (let start = 0; start < w * h; start++) {
    if (!mask[start] || labels[start] !== -1) continue;
    const id = comps.length;
    let sp = 0;
    stack[sp++] = start;
    labels[start] = id;
    let area = 0;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    while (sp > 0) {
      const p = stack[--sp];
      const x = p % w;
      const y = (p - x) / w;
      area++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const q = ny * w + nx;
          if (mask[q] && labels[q] === -1) {
            labels[q] = id;
            stack[sp++] = q;
          }
        }
      }
    }
    comps.push({ id, area, minX, minY, maxX, maxY });
  }
  return { labels, comps };
}

// ---------- Köşe işaretleri ----------

function isMarkLike(c, w, h) {
  const bw = c.maxX - c.minX + 1;
  const bh = c.maxY - c.minY + 1;
  const aspect = bw / bh;
  if (aspect < 0.55 || aspect > 1.8) return false;
  const fill = c.area / (bw * bh);
  if (fill < 0.55) return false;
  const size = Math.max(bw, bh) / Math.max(w, h);
  if (size < 0.012 || size > 0.3 || Math.min(bw, bh) < 4) return false;
  return true;
}

/** Dört noktayı saat yönünde sıralar: sol üst, sağ üst, sağ alt, sol alt. */
function orderQuad(pts) {
  const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
  const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
  const sorted = pts.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  let best = 0;
  let bestV = Infinity;
  sorted.forEach((p, i) => {
    const v = p.x + p.y;
    if (v < bestV) {
      bestV = v;
      best = i;
    }
  });
  return sorted.slice(best).concat(sorted.slice(0, best));
}

function quadScore(pts) {
  // Dış bükey ve kendini kesmeyen olmalı
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    const c = pts[(i + 2) % 4];
    const cr = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cr) < 1e-6) return 0;
    const s = Math.sign(cr);
    if (sign === 0) sign = s;
    else if (s !== sign) return 0;
  }
  // Alan
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    area += a.x * b.y - b.x * a.y;
  }
  area = Math.abs(area) / 2;
  const minX = Math.min(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
  const maxX = Math.max(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
  const minY = Math.min(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
  const maxY = Math.max(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
  const rect = area / ((maxX - minX) * (maxY - minY) || 1);
  if (rect < 0.72) return 0;
  // Kenarlar
  const edge = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const e = [edge(pts[0], pts[1]), edge(pts[1], pts[2]), edge(pts[2], pts[3]), edge(pts[3], pts[0])];
  const topBottom = Math.min(e[0], e[2]) / Math.max(e[0], e[2]);
  const leftRight = Math.min(e[1], e[3]) / Math.max(e[1], e[3]);
  if (topBottom < 0.6 || leftRight < 0.6) return 0;
  const aspect = (e[0] + e[2]) / (e[1] + e[3]);
  if (aspect < 0.4 || aspect > 2.5) return 0;
  // İç açılar 90 dereceye yakın olmalı
  let dev = 0;
  for (let i = 0; i < 4; i++) {
    const p = pts[(i + 3) % 4];
    const v = pts[i];
    const n = pts[(i + 1) % 4];
    const a1 = Math.atan2(p.y - v.y, p.x - v.x);
    const a2 = Math.atan2(n.y - v.y, n.x - v.x);
    let ang = Math.abs(a1 - a2);
    if (ang > Math.PI) ang = 2 * Math.PI - ang;
    dev += Math.abs(ang - Math.PI / 2);
  }
  const angleScore = Math.max(0, 1 - dev / 4 / (50 * Math.PI / 180));
  return area * rect * topBottom * leftRight * angleScore;
}

/**
 * Görüntüdeki dört köşe işaretini bulur.
 * Dönen değer: { quad: [[x,y] x4], marks } ya da null. quad, işaretlerin iç köşeleridir
 * (sol üst, sağ üst, sağ alt, sol alt sırasıyla).
 */
export function findMarks(img, opts = {}) {
  const w = img.width;
  const h = img.height;
  const mask = darkMask(img, opts.dark ?? 0.36);
  const { comps } = components(mask, w, h);
  const cands = [];
  for (const c of comps) {
    if (!isMarkLike(c, w, h)) continue;
    const bw = c.maxX - c.minX + 1;
    const bh = c.maxY - c.minY + 1;
    const aspect = bw / bh;
    cands.push({
      ...c,
      x: (c.minX + c.maxX) / 2,
      y: (c.minY + c.maxY) / 2,
      quality: (c.area / (bw * bh)) * (1 - Math.abs(Math.log(aspect))),
    });
  }
  if (cands.length < 4) return null;
  cands.sort((a, b) => b.quality - a.quality);
  const n = Math.min(cands.length, 10);
  let best = null;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++)
        for (let d = c + 1; d < n; d++) {
          const pts = orderQuad([cands[a], cands[b], cands[c], cands[d]]);
          const score = quadScore(pts);
          if (score > 0 && (!best || score > best.score)) best = { pts, score };
        }
  if (!best) return null;
  const ordered = best.pts;
  const cx = ordered.reduce((s, p) => s + p.x, 0) / 4;
  const cy = ordered.reduce((s, p) => s + p.y, 0) / 4;
  const quad = ordered.map((m) => {
    const corners = [
      [m.minX, m.minY],
      [m.maxX, m.minY],
      [m.maxX, m.maxY],
      [m.minX, m.maxY],
    ];
    let bestC = corners[0];
    let bestD = Infinity;
    for (const p of corners) {
      const dd = (p[0] - cx) ** 2 + (p[1] - cy) ** 2;
      if (dd < bestD) {
        bestD = dd;
        bestC = p;
      }
    }
    return bestC;
  });
  return { quad, marks: ordered };
}

// ---------- Düzleştirme ----------

/**
 * Birim kareyi dörtgene taşıyan izdüşüm dönüşümü (Heckbert).
 * (0,0) -> p0, (1,0) -> p1, (1,1) -> p2, (0,1) -> p3
 * x = (a u + b v + c) / (g u + h v + 1), y = (d u + e v + f) / (g u + h v + 1)
 */
export function squareToQuad(p0, p1, p2, p3) {
  const [x0, y0] = p0;
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  const [x3, y3] = p3;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) {
    return { a: x1 - x0, b: x2 - x1, c: x0, d: y1 - y0, e: y2 - y1, f: y0, g: 0, h: 0 };
  }
  const dx1 = x1 - x2;
  const dy1 = y1 - y2;
  const dx2 = x3 - x2;
  const dy2 = y3 - y2;
  const det = dx1 * dy2 - dx2 * dy1;
  // Payda: g u + h v + 1. g ve h, (1,1) köşesinin eşitliklerinden çözülür.
  const g = (sx * dy2 - sy * dx2) / det;
  const h = (dx1 * sy - dy1 * sx) / det;
  return {
    a: x1 - x0 + g * x1,
    b: x3 - x0 + h * x3,
    c: x0,
    d: y1 - y0 + g * y1,
    e: y3 - y0 + h * y3,
    f: y0,
    g,
    h,
  };
}

export function mapPoint(m, u, v) {
  const w = m.g * u + m.h * v + 1;
  return [(m.a * u + m.b * v + m.c) / w, (m.d * u + m.e * v + m.f) / w];
}

/** Görüntünün dörtgenle sınırlı bölgesini outW x outH boyutunda bir sayfaya düzleştirir. */
export function warp(img, quad, outW, outH) {
  const m = squareToQuad(quad[0], quad[1], quad[2], quad[3]);
  const src = img.data;
  const sw = img.width;
  const sh = img.height;
  const out = new Uint8ClampedArray(outW * outH * 4);
  let o = 0;
  for (let y = 0; y < outH; y++) {
    const v = (y + 0.5) / outH;
    for (let x = 0; x < outW; x++, o += 4) {
      const u = (x + 0.5) / outW;
      const [sx, sy] = mapPoint(m, u, v);
      if (sx < 0 || sy < 0 || sx >= sw - 1 || sy >= sh - 1) {
        out[o] = out[o + 1] = out[o + 2] = 255;
        out[o + 3] = 255;
        continue;
      }
      const x0 = sx | 0;
      const y0 = sy | 0;
      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = (y0 * sw + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + sw * 4;
      const i11 = i01 + 4;
      for (let c = 0; c < 3; c++) {
        const top = src[i00 + c] * (1 - fx) + src[i10 + c] * fx;
        const bot = src[i01 + c] * (1 - fx) + src[i11 + c] * fx;
        out[o + c] = top * (1 - fy) + bot * fy;
      }
      out[o + 3] = 255;
    }
  }
  return { data: out, width: outW, height: outH };
}

// ---------- Tür kodu ----------

/** Sayfadaki kod şeridini okur. 0 = okunamadı, 1..30 = şablon, 31 = serbest çizim. */
export function readCode(page) {
  const means = [];
  for (const c of codeCells()) {
    const x0 = Math.round((c.u0 + (c.u1 - c.u0) * 0.25) * page.width);
    const x1 = Math.round((c.u0 + (c.u1 - c.u0) * 0.75) * page.width);
    const y0 = Math.round((c.v0 + (c.v1 - c.v0) * 0.25) * page.height);
    const y1 = Math.round((c.v0 + (c.v1 - c.v0) * 0.75) * page.height);
    let sum = 0;
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const p = (y * page.width + x) * 4;
        sum += luma(page.data[p], page.data[p + 1], page.data[p + 2]);
        n++;
      }
    means.push(sum / n);
  }
  // Eşik, kağıt parlaklığına göre belirlenir (böylece tamamen siyah şerit de okunur)
  const ref = medianColor(page, LAYOUT.paperRef[0].u0, 0.3, LAYOUT.paperRef[0].u1, 0.6);
  const paper = luma(...ref) || 255;
  const thr = paper * 0.55;
  let code = 0;
  for (const m of means) {
    if (Math.abs(m - thr) < paper * 0.08) return 0; // belirsiz kare
    code = code * 2 + (m < thr ? 1 : 0);
  }
  return code;
}

// ---------- Canlıyı ayıklama ----------

// Ayrılabilir biçimde genişletme (maksimum) ve aşındırma (minimum).
// Yatay geçiş erken çıkışlı, dikey geçiş satır satır çalışır (önbellek dostu).
function dilate(src, W, H, r) {
  const tmp = new Uint8Array(W * H);
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(W - 1, x + r);
      for (let k = x0; k <= x1; k++)
        if (src[row + k]) {
          tmp[row + x] = 1;
          break;
        }
    }
  }
  for (let y = 0; y < H; y++) {
    const row = y * W;
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(H - 1, y + r);
    for (let k = y0; k <= y1; k++) {
      const krow = k * W;
      for (let x = 0; x < W; x++) out[row + x] |= tmp[krow + x];
    }
  }
  return out;
}

function erode(src, W, H, r) {
  const tmp = new Uint8Array(W * H);
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      if (!src[row + x]) continue;
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(W - 1, x + r);
      let m = 1;
      for (let k = x0; k <= x1; k++)
        if (!src[row + k]) {
          m = 0;
          break;
        }
      tmp[row + x] = m;
    }
  }
  for (let y = 0; y < H; y++) {
    const row = y * W;
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(H - 1, y + r);
    out.set(tmp.subarray(y0 * W, y0 * W + W), row);
    for (let k = y0 + 1; k <= y1; k++) {
      const krow = k * W;
      for (let x = 0; x < W; x++) out[row + x] &= tmp[krow + x];
    }
  }
  return out;
}

function blur3(src, W, H) {
  const tmp = new Float32Array(W * H);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const a = src[row + Math.max(0, x - 1)];
      const b = src[row + x];
      const c = src[row + Math.min(W - 1, x + 1)];
      tmp[row + x] = (a + b + c) / 3;
    }
  }
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(H - 1, y + 1);
    for (let x = 0; x < W; x++) {
      out[y * W + x] = (tmp[y0 * W + x] + tmp[y * W + x] + tmp[y1 * W + x]) / 3;
    }
  }
  return out;
}

function medianColor(page, u0, v0, u1, v1) {
  const x0 = Math.max(0, Math.round(u0 * page.width));
  const x1 = Math.min(page.width, Math.round(u1 * page.width));
  const y0 = Math.max(0, Math.round(v0 * page.height));
  const y1 = Math.min(page.height, Math.round(v1 * page.height));
  const rs = [];
  const gs = [];
  const bs = [];
  for (let y = y0; y < y1; y += 2)
    for (let x = x0; x < x1; x += 2) {
      const p = (y * page.width + x) * 4;
      rs.push(page.data[p]);
      gs.push(page.data[p + 1]);
      bs.push(page.data[p + 2]);
    }
  const med = (arr) => {
    if (!arr.length) return 0;
    arr.sort((a, b) => a - b);
    return arr[arr.length >> 1];
  };
  return [med(rs), med(gs), med(bs)];
}

/**
 * Düzleştirilmiş sayfadan canlıyı ayıklar: renkleri düzeltir, kağıdı saydam yapar,
 * canlının içindeki beyazlıkları korur. Dönen değer tam sayfa boyutundadır;
 * bbox canlının sayfadaki yerini verir.
 */
export function extractCreature(page, opts = {}) {
  const W = page.width;
  const H = page.height;
  const d = page.data;
  const N = W * H;
  const inkThr = opts.ink ?? 0.2;
  const closeR = opts.close ?? 3;
  const wantDebug = !!opts.debug;

  // 1) Kağıt rengini kenar şeritlerinden ölç (altı örnek: sol/sağ x üst/orta/alt)
  const refs = LAYOUT.paperRef;
  const samples = [];
  for (const ref of refs)
    for (const v of ref.rows)
      samples.push({
        u: (ref.u0 + ref.u1) / 2,
        v,
        rgb: medianColor(page, ref.u0, v - LAYOUT.rowHalfHeight, ref.u1, v + LAYOUT.rowHalfHeight),
      });
  const medChan = (i) => {
    const arr = samples.map((s) => s.rgb[i]).sort((a, b) => a - b);
    return arr[arr.length >> 1];
  };
  const globalPaper = [medChan(0), medChan(1), medChan(2)];
  for (const s of samples) {
    const ok = luma(...s.rgb) > 110 && s.rgb.every((c, i) => c > globalPaper[i] * 0.7 && c < globalPaper[i] * 1.3 + 20);
    if (!ok) s.rgb = globalPaper.slice();
  }

  // 2) Kazançları kaba bir ızgaraya yay (yerel aydınlatma farkını düzeltir)
  const GX = 8;
  const GY = 16;
  const gains = new Float32Array(GX * GY * 3);
  const rows = refs[0].rows;
  const clampGain = (g) => Math.min(1.6, Math.max(0.7, g));
  for (let gy = 0; gy < GY; gy++) {
    const v = (gy + 0.5) / GY;
    // dikey interpolasyon (parçalı doğrusal)
    let r0 = 0;
    while (r0 < rows.length - 2 && v > rows[r0 + 1]) r0++;
    const t = rows[r0 + 1] === rows[r0] ? 0 : Math.min(1, Math.max(0, (v - rows[r0]) / (rows[r0 + 1] - rows[r0])));
    const L = samples.slice(0, rows.length);
    const R = samples.slice(rows.length);
    for (let gx = 0; gx < GX; gx++) {
      const u = (gx + 0.5) / GX;
      for (let c = 0; c < 3; c++) {
        const lc = L[r0].rgb[c] * (1 - t) + L[r0 + 1].rgb[c] * t;
        const rc = R[r0].rgb[c] * (1 - t) + R[r0 + 1].rgb[c] * t;
        const paper = lc * (1 - u) + rc * u;
        gains[(gy * GX + gx) * 3 + c] = clampGain(255 / Math.max(40, paper));
      }
    }
  }

  // 3) Renk düzeltmesi + kağıttan uzaklık
  const corr = new Uint8ClampedArray(N * 4);
  const dist = new Float32Array(N);
  const ink = new Uint8Array(N);
  for (let y = 0; y < H; y++) {
    const gy = Math.min(GY - 1, (y * GY / H) | 0);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const gi = (gy * GX + Math.min(GX - 1, (x * GX / W) | 0)) * 3;
      const p = i * 4;
      const r = d[p] * gains[gi];
      const gg = d[p + 1] * gains[gi + 1];
      const b = d[p + 2] * gains[gi + 2];
      corr[p] = r;
      corr[p + 1] = gg;
      corr[p + 2] = b;
      corr[p + 3] = 255;
      const m = Math.max(255 - r, 255 - gg, 255 - b) / 255;
      dist[i] = m;
      ink[i] = m > inkThr ? 1 : 0;
    }
  }

  // 3b) Basılı güvenli alan çerçevesi canlının parçası değildir: çizginin iki yanındaki bant
  // mürekkep sayılmaz. Yoksa kapalı çerçeve kağıdın içeri taşmasını keser, içi canlı sanılır.
  const f = LAYOUT.frame;
  if (f) {
    const clearInk = (u0, v0, u1, v1) => {
      const xa = Math.max(0, Math.floor(u0 * W));
      const xb = Math.min(W, Math.ceil(u1 * W));
      const ya = Math.max(0, Math.floor(v0 * H));
      const yb = Math.min(H, Math.ceil(v1 * H));
      for (let y = ya; y < yb; y++) ink.fill(0, y * W + xa, y * W + Math.max(xa, xb));
    };
    clearInk(f.u0 - f.bandU, f.v0 - f.bandV, f.u0 + f.bandU, f.v1 + f.bandV);
    clearInk(f.u1 - f.bandU, f.v0 - f.bandV, f.u1 + f.bandU, f.v1 + f.bandV);
    clearInk(f.u0 - f.bandU, f.v0 - f.bandV, f.u1 + f.bandU, f.v0 + f.bandV);
    clearInk(f.u0 - f.bandU, f.v1 - f.bandV, f.u1 + f.bandU, f.v1 + f.bandV);
  }

  // 4) Çizgideki küçük boşlukları kapat
  const closed = closeR > 0 ? erode(dilate(ink, W, H, closeR), W, H, closeR) : ink;

  // 5) Kenardan içeri "kağıt" taşı; ulaşamadığı yerler canlının parçasıdır
  const bg = new Uint8Array(N);
  const stack = new Int32Array(N);
  let sp = 0;
  for (let x = 0; x < W; x++) {
    if (!closed[x]) {
      bg[x] = 1;
      stack[sp++] = x;
    }
    const b = (H - 1) * W + x;
    if (!closed[b]) {
      bg[b] = 1;
      stack[sp++] = b;
    }
  }
  for (let y = 0; y < H; y++) {
    const l = y * W;
    if (!closed[l]) {
      bg[l] = 1;
      stack[sp++] = l;
    }
    const rr = l + W - 1;
    if (!closed[rr]) {
      bg[rr] = 1;
      stack[sp++] = rr;
    }
  }
  while (sp > 0) {
    const i = stack[--sp];
    const x = i % W;
    if (x > 0) {
      const j = i - 1;
      if (!bg[j] && !closed[j]) {
        bg[j] = 1;
        stack[sp++] = j;
      }
    }
    if (x < W - 1) {
      const j = i + 1;
      if (!bg[j] && !closed[j]) {
        bg[j] = 1;
        stack[sp++] = j;
      }
    }
    if (i >= W) {
      const j = i - W;
      if (!bg[j] && !closed[j]) {
        bg[j] = 1;
        stack[sp++] = j;
      }
    }
    if (i + W < N) {
      const j = i + W;
      if (!bg[j] && !closed[j]) {
        bg[j] = 1;
        stack[sp++] = j;
      }
    }
  }
  const fg = new Uint8Array(N);
  let fgCount = 0;
  // Yalnızca çizim alanı içinde kalanlar canlı sayılır; alttaki ad ve tür kodu dışarıda kalır.
  const clipY0 = Math.floor(LAYOUT.clip.v0 * H);
  const clipY1 = Math.ceil(LAYOUT.clip.v1 * H);
  const clipX0 = Math.floor(LAYOUT.clip.u0 * W);
  const clipX1 = Math.ceil(LAYOUT.clip.u1 * W);
  for (let y = clipY0; y < clipY1; y++)
    for (let x = clipX0; x < clipX1; x++) {
      const i = y * W + x;
      if (!bg[i]) {
        fg[i] = 1;
        fgCount++;
      }
    }

  // 6) Uçta kalan lekeleri (toz, leke) at; canlıyla ilişkili bileşenleri tut
  let bbox = { x: 0, y: 0, w: 0, h: 0 };
  if (fgCount > 0) {
    const { labels, comps } = components(fg, W, H);
    let main = comps[0];
    for (const c of comps) if (c.area > main.area) main = c;
    const margin = Math.max(main.maxX - main.minX, main.maxY - main.minY) * 0.15 + 4;
    const keep = new Uint8Array(comps.length);
    let minX = W;
    let minY = H;
    let maxX = 0;
    let maxY = 0;
    for (const c of comps) {
      const near =
        c.minX < main.maxX + margin &&
        c.maxX > main.minX - margin &&
        c.minY < main.maxY + margin &&
        c.maxY > main.minY - margin;
      if (c === main || near || c.area >= main.area * 0.03) {
        keep[c.id] = 1;
        minX = Math.min(minX, c.minX);
        minY = Math.min(minY, c.minY);
        maxX = Math.max(maxX, c.maxX);
        maxY = Math.max(maxY, c.maxY);
      }
    }
    for (let i = 0; i < N; i++) if (fg[i] && !keep[labels[i]]) fg[i] = 0;
    bbox = { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  }

  // 7) Kenarı biraz daraltıp yumuşat
  const solid = erode(fg, W, H, 1);
  const alpha = blur3(blur3(solid, W, H), W, H);

  const out = new Uint8ClampedArray(N * 4);
  for (let i = 0; i < N; i++) {
    const p = i * 4;
    out[p] = corr[p];
    out[p + 1] = corr[p + 1];
    out[p + 2] = corr[p + 2];
    out[p + 3] = Math.round(alpha[i] * 255);
  }

  const result = { data: out, width: W, height: H, bbox, paper: globalPaper, coverage: fgCount / N };
  if (wantDebug) result.debug = { ink, closed, fg, gains: gains.slice() };
  return result;
}
