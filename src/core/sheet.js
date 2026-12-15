// Şablon sayfasının iç dikdörtgenini tuvale çizer (baskı sayfasının tuval karşılığı).
// Hata ayıklama ve şablon denetimi için kullanılır.

import { LAYOUT, codeBits } from './pagelayout.js';
import { CONTENT } from './pagelayout.js';

/**
 * @param canvas hedef tuval; boyutu pxPerMm * (158 x 245) olur
 * @param {{ img?: HTMLImageElement | null, name: string, code: number, pxPerMm?: number }} sheet
 */
export function renderPage(canvas, { img = null, name = '', code = 0, pxPerMm = 3.8 }) {
  const W = Math.round(CONTENT.widthMM * pxPerMm);
  const H = Math.round(CONTENT.heightMM * pxPerMm);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  if (img) {
    const d = LAYOUT.draw;
    ctx.drawImage(img, d.u0 * W, d.v0 * H, (d.u1 - d.u0) * W, (d.v1 - d.v0) * H);
  }
  // Basılı güvenli alan çerçevesi (templates.html ile aynı)
  const f = LAYOUT.frame;
  ctx.strokeStyle = '#3b8fd4';
  ctx.lineWidth = 0.7 * pxPerMm;
  ctx.setLineDash([4 * pxPerMm, 3 * pxPerMm]);
  ctx.strokeRect(f.u0 * W, f.v0 * H, (f.u1 - f.u0) * W, (f.v1 - f.v0) * H);
  ctx.setLineDash([]);
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${(7.5 * pxPerMm).toFixed(1)}px "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
  ctx.fillText(name, W / 2, LAYOUT.name.vCenter * H);
  codeBits(code).forEach((bit, i, arr) => {
    const c = LAYOUT.code;
    const total = arr.length * c.cellW + (arr.length - 1) * c.gapW;
    const x = ((1 - total) / 2 + i * (c.cellW + c.gapW)) * W;
    const y = (c.v1 - c.cellH) * H;
    ctx.lineWidth = Math.max(1, 0.4 * pxPerMm);
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x, y, c.cellW * W, c.cellH * H);
    if (bit) ctx.fillRect(x, y, c.cellW * W, c.cellH * H);
  });
  return { width: W, height: H };
}
