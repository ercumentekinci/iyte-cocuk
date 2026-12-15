// Anılar sayfasındaki bulma şeridinin yardımcıları (tarayıcıdan bağımsız).

/** Şeritte bir balığın altında yazan etiket: isim, yoksa tür adı, o da yoksa "Canlı". */
export function stripLabel(rec, creatureById) {
  const name = (rec.name || '').trim();
  if (name) return name;
  return creatureById(rec.type)?.name || 'Canlı';
}
