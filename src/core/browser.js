// Tarayıcı yardımcıları: tuval işlemleri, videoyu tuvale çizme, üçgen bazlı doku çizimi.

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** "cover" biçiminde yerleştirme dikdörtgeni. */
export function coverRect(sw, sh, dw, dh) {
  const s = Math.max(dw / sw, dh / sh);
  return { x: (dw - sw * s) / 2, y: (dh - sh * s) / 2, w: sw * s, h: sh * s };
}

/** Kaynağı (video, tuval ya da resim) hedef boyuta "cover" biçiminde çizer. */
export function drawCover(ctx, source, sw, sh, dw, dh) {
  const r = coverRect(sw, sh, dw, dh);
  ctx.drawImage(source, r.x, r.y, r.w, r.h);
}

export function readCanvas(canvas) {
  return canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
}

export function imageToCanvas(img) {
  const c = makeCanvas(img.width, img.height);
  c.getContext('2d').putImageData(new ImageData(img.data, img.width, img.height), 0, 0);
  return c;
}

/** Görüntünün bbox ile verilen bölgesini (kenar boşluklu) yeni bir tuvale kopyalar. */
export function cropToCanvas(img, bbox, margin = 6, maxSide = 640) {
  const x0 = Math.max(0, bbox.x - margin);
  const y0 = Math.max(0, bbox.y - margin);
  const x1 = Math.min(img.width, bbox.x + bbox.w + margin);
  const y1 = Math.min(img.height, bbox.y + bbox.h + margin);
  let w = x1 - x0;
  let h = y1 - y0;
  const k = Math.min(1, maxSide / Math.max(w, h));
  w = Math.max(1, Math.round(w * k));
  h = Math.max(1, Math.round(h * k));
  const c = makeCanvas(w, h);
  const tmp = imageToCanvas(img);
  c.getContext('2d').drawImage(tmp, x0, y0, x1 - x0, y1 - y0, 0, 0, w, h);
  return c;
}

/** Tuvali saydamlığı koruyarak en küçük biçimde kodlar (WebP destekleniyorsa WebP, yoksa PNG). */
export async function encodeSprite(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
  if (blob && blob.type === 'image/webp') return { buffer: await blob.arrayBuffer(), mime: 'image/webp' };
  const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { buffer: await png.arrayBuffer(), mime: 'image/png' };
}

export function decodeSprite(buffer) {
  return createImageBitmap(new Blob([buffer], { type: 'image/png' }));
}

/** İndirilebilir dosya olarak kaydeder. */
export function downloadBuffer(buffer, filename, mime = 'image/png') {
  const url = URL.createObjectURL(new Blob([buffer], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Üçgen doku eşleme: görüntüdeki (u0,v0),(u1,v1),(u2,v2) üçgenini tuvaldeki
 * (x0,y0),(x1,y1),(x2,y2) üçgenine affine dönüşümle çizer.
 */
export function drawTexturedTriangle(ctx, img, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
  const denom = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
  if (Math.abs(denom) < 1e-9) return;
  const a = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / denom;
  const c = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / denom;
  const b = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / denom;
  const d = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / denom;
  const e = (x0 * (u1 * v2 - u2 * v1) + x1 * (u2 * v0 - u0 * v2) + x2 * (u0 * v1 - u1 * v0)) / denom;
  const f = (y0 * (u1 * v2 - u2 * v1) + y1 * (u2 * v0 - u0 * v2) + y2 * (u0 * v1 - u1 * v0)) / denom;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, c, b, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/** Görüntüyü dört köşesi verilen dörtgene çizer (iki üçgen halinde). */
export function drawTexturedQuad(ctx, img, p, scale = 1, offset = [0, 0]) {
  const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4;
  const cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
  const q = p.map(([x, y]) => [cx + (x - cx) * scale + offset[0], cy + (y - cy) * scale + offset[1]]);
  const w = img.width;
  const h = img.height;
  drawTexturedTriangle(ctx, img, ...q[0], ...q[1], ...q[2], 0, 0, w, 0, w, h);
  drawTexturedTriangle(ctx, img, ...q[0], ...q[2], ...q[3], 0, 0, w, h, 0, h);
}

/** SVG metnini resme çevirir. */
export function svgToImage(svg) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

/** Ekranın kapanmasını engeller (desteklenmiyorsa sessizce geçer). */
export async function keepScreenAwake() {
  try {
    if ('wakeLock' in navigator) return await navigator.wakeLock.request('screen');
  } catch {
    /* yok say */
  }
  return null;
}

/** Dosya seçici ya da sürükle-bırak ile gelen dosyayı tuvale çevirir. */
export function fileToCanvas(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, 1800 / Math.max(img.width, img.height));
      const c = makeCanvas(img.width * k, img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('resim okunamadı'));
    };
    img.src = url;
  });
}
