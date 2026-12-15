// Sayfa düzenü: şablon baskısı, telefonun okuması ve hata ayıklama sayfası
// aynı bu ölçüleri kullanır. Tüm oranlar, dört köşe işaretinin İÇ köşeleri
// arasında kalan "iç dikdörtgen"e göredir (u: soldan sağa, v: yukarıdan aşağı).

export const SHEET = {
  widthMM: 210,
  heightMM: 297,
  markSizeMM: 14, // köşe işaretinin bir kenarı
  markInsetMM: 12, // işaretin kenardan uzaklığı (yazıcıların boşluğu için)
};

// İç dikdörtgenin boyutları (mm)
export const CONTENT = {
  widthMM: SHEET.widthMM - 2 * (SHEET.markInsetMM + SHEET.markSizeMM), // 158
  heightMM: SHEET.heightMM - 2 * (SHEET.markInsetMM + SHEET.markSizeMM), // 245
};

export const mmU = (mm) => mm / CONTENT.widthMM;
export const mmV = (mm) => mm / CONTENT.heightMM;

export const LAYOUT = {
  // Çizim alanı: şablon çizimi buraya oturur
  draw: { u0: mmU(11), v0: mmV(7), u1: 1 - mmU(11), v1: mmV(197) },
  // Canlı olarak sayılacak bölge (çizim alanının biraz dışı; ad ve kod hariç)
  clip: { u0: mmU(4), v0: 0, u1: 1 - mmU(4), v1: mmV(203) },
  // Basılı güvenli alan (kesik çizgi): çocuklar çizerken ve boyarken bunun içinde kalır. Köşe
  // işaretlerinden ve kağıt rengi şeritlerinden uzaktır; şablon çizimleri tamamen içindedir.
  // Çizginin kendisi canlı sayılmaz: extractCreature, çizginin iki yanındaki bandı yok sayar.
  frame: { u0: mmU(8), v0: mmV(5.5), u1: 1 - mmU(8), v1: mmV(200), bandU: mmU(1.5), bandV: mmV(1.5) },
  // Çerçevenin altındaki kısa hatırlatma yazısı (çizim alanının dışında)
  frameNote: { vCenter: mmV(208) },
  // Canlının adı
  name: { vCenter: mmV(224) },
  // Tür kodu: 5 karelik şerit. Kod 1..30 = şablon, 31 = serbest çizim.
  code: {
    cells: 5,
    cellW: mmU(5.5),
    cellH: mmV(5.5),
    gapW: mmU(3),
    v1: 1 - mmV(5),
  },
  // Kağıt rengini örneklemek için kullanılan, her şablonda boş kalan kenar şeritleri
  paperRef: [
    { u0: 0.01, u1: 0.06, rows: [0.08, 0.45, 0.82] },
    { u0: 0.94, u1: 0.99, rows: [0.08, 0.45, 0.82] },
  ],
  rowHalfHeight: 0.035,
};

export const FREE_CODE = 31;
export const MAX_TEMPLATE_CODE = 30;

/** Kod şeridindeki karelerin iç dikdörtgendeki konumları. */
export function codeCells() {
  const { cells, cellW, cellH, gapW, v1 } = LAYOUT.code;
  const total = cells * cellW + (cells - 1) * gapW;
  const u0 = (1 - total) / 2;
  const out = [];
  for (let i = 0; i < cells; i++) {
    const x = u0 + i * (cellW + gapW);
    out.push({ u0: x, u1: x + cellW, v0: v1 - cellH, v1 });
  }
  return out;
}

/** Bir kodun 5 bitlik dizisi (soldan sağa, en anlamlı bit solda). */
export function codeBits(code) {
  const bits = [];
  for (let i = 0; i < LAYOUT.code.cells; i++) {
    bits.push((code >> (LAYOUT.code.cells - 1 - i)) & 1);
  }
  return bits;
}
