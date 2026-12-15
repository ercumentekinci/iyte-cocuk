// Okyanustaki en son eklenen canlı. Canlı dizisi her karede derinliğe göre sıralandığı için
// dizinin son elemanı en son eklenen değildir; kimlik numarası (c1, c2, …) esas alınır.

const num = (c) => parseInt(String(c.id).slice(1), 10) || 0;

export function newestCreature(creatures) {
  let best;
  for (const c of creatures) if (!best || num(c) > num(best)) best = c;
  return best;
}
