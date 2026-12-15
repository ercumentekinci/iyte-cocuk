# Anılar: evde kendi balığını bulma — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Hedef:** Okyanus ekranında grup kodunun kendiliğinden değişmesini önlemek, iki grubun anı kartlarını
yeniden tasarlayıp basılmaya hazır hale getirmek, anılar sayfasına bulma şeridi eklemek ve
yarın sabahki sunum için bir anlatım sayfası hazırlamak.

**Mimari:** Derleme adımı olmayan düz HTML ve ES modülleri kullanılıyor. Saf (tarayıcıdan bağımsız)
yardımcı fonksiyonlar ayrı dosyalara alınıp `node --test` ile sınanıyor. Arayüz davranışı yerel
sunucu ve Chrome üzerinden doğrulanıyor. Yayın GitHub Pages'ten (`main` / kök dizin) yapılıyor.

**Teknoloji:** Vanilla JS (ES modülleri), Canvas 2D, IndexedDB, `vendor/qrcode.js`, Node 20+ test çalıştırıcısı.

**Tasarım belgesi:** `docs/superpowers/specs/2026-12-15-anilar-bulma-design.md`

## Genel kısıtlar

- Yeni bağımlılık ve derleme adımı eklenmez. Arayüz metinleri Türkçe olur.
- Grup kodları dört karakterdir: `[A-Z0-9]{4}`. 1. grubun kodu `GUN1`, kart yazısı "1. Grup · 16 Aralık 2026".
  2. grubun kodu `GUN2`, kart yazısı "2. Grup · 17 Aralık 2026".
- Yayın adresi `https://ercumentekinci.github.io/iyte-cocuk/`. Kart QR'ları bu adresin
  `anilar.html#g=KOD` sayfasına gider.
- İsim vermek isteğe bağlıdır. Çocukların kendi adları istenmez ve yayımlanmaz.
- Hiçbir işlem kayıtları dolaylı yoldan silmez. Kalıcı silme yalnızca `H` panelindeki "Kayıtları sil"
  düğmesiyle (iki kez basarak) ve `⌫` ile tek canlı çıkarılırken yapılır.
- Çalışma `anilar-tamamla` dalında yapılır. Commit'ler o dala gider. `main` dalına birleştirme ve
  push yalnızca kullanıcı onay verirse yapılır.

## Dikkat edilecek durumlar

1. **Etkinlik sırasında okyanus sayfası yenilenir ve bağlantı servisi kodu hâlâ dolu görür.** Kod
   aynı kalmalı ve canlılar geri gelmeli. Bunu Görev 1'deki iki sekme testi ve yenileme testi kapsıyor.
2. **Bir balığın ismi yoktur ya da iki balığın ismi aynıdır.** Şeritte isim yerine tür adı görünmeli.
   Seçim isimle değil kimlikle (id) yapılmalı. Bunu Görev 3'teki `stripLabel` testi ve tarayıcı kontrolü kapsıyor.
3. **Kartlar yerel adresten (localhost) basılır.** Yazdırma engellenmeli. Bunu Görev 2'deki `canPrintCards` testi kapsıyor.
4. **Anılar sayfası 360 px genişliğinde bir telefonda 15 balıkla açılır.** Şerit yatay kaydırılabilmeli
   ve okyanusun en fazla dörtte birini kaplamalı. Bunu Görev 3'teki 360×740 tarayıcı kontrolü kapsıyor.
5. **Etkinlik günü okyanus yanlış kodla açılır.** Dosyanın adı kart koduna çevrilince sayfa açılmalı;
   dosyanın içindeki `group` alanına bakılmamalı. Bunu Görev 3'teki `validateExport` testi kapsıyor.

---

### Görev 0: Çalışma dalı

- [ ] `git checkout -b anilar-tamamla`
- [ ] Tasarım belgesini ve bu planı commit'le:
  `git add docs/superpowers && git commit -m "Anılar: tasarım ve uygulama planı"`

### Görev 1: Okyanus ekranı — kodun sabit kalması ve uyarı metinleri

**Dosyalar:**
- Değişecek: `src/apps/ocean/main.js` (`startHost` içindeki `onStatus`, `addDemo`, `addCreature`,
  `Backspace` dalı), `index.html` (yardım tablosu)

**Arayüzler:** Dışarıya yeni bir şey açılmıyor. `window.__oceanDebug` içindeki `count()` ve
`session()` kullanılmaya devam ediyor.

- [ ] **Adım 1: Yerel sunucuyu aç ve hatayı gözle gör.** `npm run serve` ile sunucuyu başlat.
  Chrome'da `http://localhost:8080/index.html?nostart#TST1` adresini iki ayrı sekmede aç.
  Beklenen (hata): ikinci sekmenin adresi rastgele bir koda geçiyor.
- [ ] **Adım 2: Kod "kullanımda" hatası.** `e.type === 'unavailable-id'` olduğunda kod
  değiştirilmeyecek. Bunun yerine `state.host.destroy()` çağrılacak, durum çubuğuna
  `setStatus('Kod hâlâ kullanımda (başka bir sekme açık olabilir), yeniden deneniyor…', 'bad')`
  yazılacak ve 4000 ms sonra `startHost(code)` aynı kodla yeniden çağrılacak. `randomCode`
  yalnızca adreste hiç kod olmadığında kullanılacak (`sessionCode()` içinde, değişmiyor).
- [ ] **Adım 3: Demo canlılar.** `addCreature` fonksiyonuna `demo = false` parametresi eklenecek.
  `addDemo` bu parametreyi `demo: true` olarak geçecek. Demo canlıda uyarı metni
  `Demo canlı eklendi (kaydedilmez)` olacak. `index.html` yardım tablosundaki satır da
  "Demo canlı ekle (kaydedilmez)" olarak güncellenecek.
- [ ] **Adım 4: `Shift+⌫` ile temizleme.** İlk basışta `Ekranı temizlemek için bir kez daha basın`,
  ikinci basışta `Ekran temizlendi; kayıtlar duruyor (silmek için H paneli)` yazacak. Kayıtlara dokunulmayacak.
- [ ] **Adım 5: Tarayıcıda doğrula.**
  - İki sekme testi: İkinci sekmenin adresi `#TST1` olarak kalmalı ve yeniden deneme mesajı görünmeli.
    Birinci sekme kapatılınca ikinci sekme 15 saniye içinde "Telefon bekleniyor" durumuna geçmeli.
  - Yenileme testi: `anilar/ORNE.json` içindeki iki kaydın `data` alanından PNG `File` nesneleri
    üret, bunları `DataTransfer` ile `window`'a `drop` olayı olarak gönder. `__oceanDebug.count()`
    2 dönmeli. Sayfayı yenile; `count()` yine 2 dönmeli, `session()` de `TST1` dönmeli.
  - Temizlik: `H` panelindeki "Kayıtları sil" düğmesine iki kez basarak TST1 kayıtlarını sil.
- [ ] **Adım 6: Commit.** `git commit -am "Okyanus: kod kullanımdaysa aynı kodla yeniden dene; demo ve temizleme uyarıları"`

### Görev 2: Anı kartı — yeni tasarım, hazır grup bağlantıları ve adres koruması

**Dosyalar:**
- Oluşturulacak: `src/apps/cards/links.js`, `tests/cards.test.mjs`
- Değişecek: `kart.html`, `src/apps/cards/main.js`, `src/styles/cards.css`

**Arayüzler (`src/apps/cards/links.js`, bu dosya tarayıcıya bağımlı olmayacak):**
- `memoriesUrl(origin: string, pathname: string, code: string): string` →
  `origin + <pathname'in dizini> + 'anilar.html#g=' + code`
- `eventUrl(origin, pathname, code): string` → `... + 'index.html#' + code`
- `canPrintCards(protocol: string, hostname: string): boolean` → yalnızca `protocol === 'https:'` ve
  hostname `localhost`, `127.0.0.1` ya da `''` dışında bir değerse `true` döner.
- `cardPreset(search: string): { code: string, title: string, count: number, color: 'turkuaz'|'mercan'|'mor' }`
  Adres parametreleri: `code` (büyük harfe çevrilir, `[A-Z0-9]` dışı karakterler atılır, 4 karaktere
  kısaltılır), `title` (en fazla 40 karakter), `count` (1 ile 60 arasına sıkıştırılır, varsayılan 15),
  `color` (geçersizse `turkuaz`).

- [ ] **Adım 1: Başarısız testleri yaz** (`tests/cards.test.mjs`):
  - `memoriesUrl('https://ercumentekinci.github.io', '/iyte-cocuk/kart.html', 'GUN1')` ===
    `'https://ercumentekinci.github.io/iyte-cocuk/anilar.html#g=GUN1'`
  - `eventUrl(` aynı girdiler `)` === `'https://ercumentekinci.github.io/iyte-cocuk/index.html#GUN1'`
  - `canPrintCards('https:', 'ercumentekinci.github.io')` === true; `('http:', 'localhost')`,
    `('https:', 'localhost')`, `('http:', '127.0.0.1')`, `('file:', '')` === false
  - `cardPreset('?code=gun1&title=1.%20Grup&count=15&color=mercan')` deepEqual
    `{ code: 'GUN1', title: '1. Grup', count: 15, color: 'mercan' }`
  - `cardPreset('?count=500&color=yesil').count === 60` ve `.color === 'turkuaz'`; `cardPreset('').count === 15`
- [ ] **Adım 2:** `npm test` çalıştır. Beklenen: `links.js` bulunamadığı için BAŞARISIZ.
- [ ] **Adım 3:** `links.js` dosyasını yaz. `main.js` bu fonksiyonları kullanacak; sayfadaki alanlar
  `cardPreset(location.search)` ile doldurulacak (eski `?code=` desteği de bu şekilde sürüyor).
- [ ] **Adım 4:** `npm test` çalıştır. Beklenen: GEÇER.
- [ ] **Adım 5: Kart tasarımı.** A4 sayfaya 4 kart (104×146 mm) düzeni korunacak, kartlar tek yüzlü olacak.
  Yukarıdan aşağıya:
  - Vurgu renginde, alt kenarı dalgalı (SVG) bir üst bant. İçinde 🐟, **Kâğıttan Okyanusa** başlığı ve
    "Dijital Deniz Dünyası" alt yazısı.
  - Grup yazısını taşıyan bir hap etiket (örn. "1. Grup · 16 Aralık 2026").
  - Çocuğun kendi eliyle dolduracağı bir satır: `Balığımın adı: ____________`.
  - Metin: "Balığın seni evde bekliyor! Telefonunun kamerasıyla kodu okut, grubunun okyanusu açılsın.
    Alttaki şeritte balığına dokun, o parlasın."
  - 40 mm boyutunda QR kod ve altında küçük puntoyla adres.
  - Altbilgi: "İYTE Çocuk Üniversitesi".

  Vurgu renkleri: turkuaz `#0f8a9d`, mercan `#e0674f`, mor `#7a5cc2`. Araç çubuğuna "Kart rengi"
  seçimi eklenecek. Arka plan renklerinin baskıya çıkması için `print-color-adjust: exact` kullanılacak.
- [ ] **Adım 6: Adres koruması.** `canPrintCards(location.protocol, location.hostname)` false dönerse
  araç çubuğunda kırmızı bir uyarı görünecek ve "Yazdır" düğmesi kapalı kalacak. Uyarı metni:
  "Bu sayfa bilgisayardaki yerel bir adresten açıldı. Buradan basılan kartlardaki QR kod evde çalışmaz.
  Kartları GitHub Pages adresinden açıp basın."
- [ ] **Adım 7: Tarayıcıda doğrula.** `http://localhost:8080/kart.html?code=GUN1&title=1.%20Grup%20·%2016%20Aralık%202026&color=turkuaz`
  adresini aç. Uyarı görünmeli, Yazdır kapalı olmalı ve 15 kart 4 sayfaya dağılmalı. Baskı
  önizlemesinde (`Cmd+P`) bant renkleri görünmeli. QR kodu telefonla ya da çözücüyle okutunca
  `https://…/anilar.html#g=GUN1` değil, `http://localhost:8080/anilar.html#g=GUN1` çıkmalı;
  yerel adreste bu beklenen sonuç ve korumanın neden gerektiğini gösteriyor.
- [ ] **Adım 8: Commit.** `git add -A src/apps/cards src/styles/cards.css kart.html tests/cards.test.mjs && git commit -m "Anı kartı: yeni tasarım, grup ön ayarları, yerel adres koruması"`

### Görev 3: Anılar sayfası — bulma şeridi ve vurgu

**Dosyalar:**
- Oluşturulacak: `src/apps/memories/strip.js`, `tests/memories.test.mjs`
- Değişecek: `anilar.html`, `src/apps/memories/main.js`, `src/styles/memories.css`, `src/themes/ocean/movement.js`

**Arayüzler:**
- `strip.js`: `stripLabel(rec: {name?: string, type?: string}, creatureById: (id) => ({name}|undefined)): string`
  → önce kırpılmış isim, yoksa tür adı, o da yoksa `'Canlı'` döner.
- `movement.js`: canlı nesnesine `highlight: boolean` (varsayılan false) ve `hl: number` (0 ile 1
  arası, yumuşak geçiş için) alanları eklenecek. `updateCreature` her karede şunu yapacak:
  `c.hl += ((c.highlight ? 1 : 0) - c.hl) * Math.min(1, dt * 4)`. `drawCreature` ölçeği
  `(1 + 0.3 * c.hl)` ile çarpacak, `hl > 0.01` iken altın sarısı bir parıltı çizecek
  (`shadowColor 'rgba(255,220,120,0.95)'`, `shadowBlur 28 * K * hl`) ve vurgulanan canlının ismini sürekli gösterecek.
- `memories/main.js`: `select(id: string | null)` fonksiyonu tek seçimi yönetir (aynı id'ye tekrar
  basmak seçimi kaldırır). Çizim sırası `(a.highlight - b.highlight) || (a.depth - b.depth)` olur,
  böylece seçili balık en önde çizilir. Hata ayıklama nesnesi `window.__memoriesDebug` şöyle olur:
  `{ count(), selected() }`.

- [ ] **Adım 1: Başarısız testleri yaz** (`tests/memories.test.mjs`):
  - `stripLabel({ name: '  Mavi  ', type: 'balik' }, byId)` === `'Mavi'`
  - `stripLabel({ name: '', type: 'ahtapot' }, byId)` === `'Ahtapot'` (byId: `ahtapot` için `{ name: 'Ahtapot' }` dönen sahte bir fonksiyon)
  - `stripLabel({ type: 'bilinmez' }, byId)` === `'Canlı'`
  - `validateExport({ version: 1, group: 'XXXX', creatures: [{ id: 'c1', mime: 'image/png', data: 'AA' }] })` === null
    (`src/core/store.js` dosyasından içe aktarılıyor; grup alanına bakılmamalı)
- [ ] **Adım 2:** `npm test` çalıştır. Beklenen: BAŞARISIZ.
- [ ] **Adım 3:** `strip.js` dosyasını yaz. Ardından `npm test` çalıştır. Beklenen: GEÇER.
- [ ] **Adım 4: Şerit.** `anilar.html` sayfasına `<nav id="strip" aria-label="Balıklar">` eklenecek. Her
  kayıt için bir `<button>` oluşturulacak: içinde kaydın verisinden üretilen bir `<img>` (data URL)
  ve `stripLabel` ile yazılan etiket olacak. Basılınca `select(rec.id)` çağrılacak ve düğmenin
  `aria-pressed` değeri güncellenecek. Okyanusta bir balığa dokununca da `select(c.id)` çağrılacak
  ve o balığın düğmesi `scrollIntoView({ inline: 'center' })` ile görünür yapılacak. Adresteki
  `&c=` parametresi de `select` ile çalışacak; mevcut "İşte senin balığın" bandı korunacak.
- [ ] **Adım 5: İpucu.** `<p class="hint">` öğesine `id="hint"` verilecek; böylece ipucu 7 saniye sonra
  kaybolacak. Metin "Aşağıdan balığını seç ya da bir balığa dokun." olacak.
- [ ] **Adım 6: Şerit stili.** Şerit sayfanın altına sabitlenecek, `overflow-x: auto` ile yatay
  kayacak ve `env(safe-area-inset-bottom)` boşluğuna uyacak. Küçük resimler 56 px olacak,
  etiketler 12 px yazıyla tek satıra sığacak (`text-overflow: ellipsis`). Seçili düğme altın
  sarısı çerçeveyle gösterilecek. Şerit, ekran yüksekliğinin en fazla %25'ini kaplayacak.
- [ ] **Adım 7: Tarayıcıda doğrula.** Pencereyi 360×740 boyutuna getirip
  `http://localhost:8080/anilar.html#g=ORNE` adresini aç. Şeritte 4 düğme görünmeli. "Lacivert"
  düğmesine basınca `__memoriesDebug.selected()` `'c3'` dönmeli ve o balık büyüyüp parlamalı.
  Aynı düğmeye tekrar basınca `null` dönmeli. Konsolda hata olmamalı. 7 saniye sonra ipucu kaybolmalı.
- [ ] **Adım 8: Commit.** `git add -A anilar.html src/apps/memories src/styles/memories.css src/themes/ocean/movement.js tests/memories.test.mjs && git commit -m "Anılar sayfası: bulma şeridi ve seçili balığı vurgulama"`

### Görev 4: Belgeler

**Dosyalar:** `README.md`, `docs/kolaylastirici-kilavuzu.md`, `docs/facilitator-guide.md`

- [ ] **Gizlilik bölümü** (README TR/EN ve iki kılavuzun gizlilik bölümleri): "isim hiçbir yere
  kaydedilmez" ve "yenilerseniz tüm canlılar silinir" cümleleri kaldırılacak. Yerine şu bilgi
  yazılacak: isimler ve çizimler dizüstüne kaydedilir; dışa aktarılan anı dosyasında herkese açık
  yayımlanır; çocuk adı istenmez.
- [ ] **Kart basımı:** Kartların GitHub Pages adresinden basılacağı ve hazır bağlantılar
  (`kart.html?code=GUN1&title=…&color=turkuaz`, `…GUN2…&color=mercan`) yazılacak.
- [ ] **Yeni davranışlar:** `Shift+⌫` temizlemesinin kayıtları silmediği, demo canlıların
  kaydedilmediği ve kodun kullanımdaysa aynı kodla yeniden denendiği anlatılacak.
- [ ] **Yanlış kod:** Okyanus yanlış kodla açıldıysa indirilen dosyanın adının kart koduna
  (`GUN1.json`) çevrileceği yazılacak. Evdeki şerit de anlatılacak.
- [ ] **Commit:** `git commit -am "Belgeler: anılar gizliliği, kart basımı, yeni davranışlar"`

### Görev 5: Etkinlik anlatım sayfası (yarın sabahki sunum için)

**Dosyalar:** `docs/etkinlik-anlatimi.html` oluşturulacak. Tek dosya olacak, dışarıdan hiçbir şey
yüklemeyecek: CSS sayfanın içinde, QR'lar satır içi SVG, görseller küçültülüp JPEG base64 olarak gömülecek.
Ardından özel (yalnızca kullanıcıya açık) bir artifact olarak yayımlanacak.

- [ ] **Adım 1:** Artifact rehberini oku: `guide(intent: "other")`, ardından `pages`, `design` ve
  `diagrams` konuları.
- [ ] **Adım 2: Bölümler** (yukarıdan aşağıya):
  1. Başlık ve tek cümlelik özet.
  2. Bir bakışta: çocuğun üç adımı (seç ve boya, çek ve canlandır, gönder) ve evde dördüncü adım
     (QR'ı okut, balığını bul). Yanına `docs/images` klasöründeki ekran görüntüleri konacak.
  3. Zaman çizelgesi: Etkinlikten önce (şablonları ve kartları bas) → Sabah kurulum
     (`index.html#GUN1` adresini aç, Wi-Fi ve telefonla dene) → Etkinlik → Kapanış (kartları dağıt) →
     Aynı akşam (dışa aktar, GitHub'a yükle, bir kartı okutarak kontrol et) → Evde.
  4. Kartlar: 1. Grup (turkuaz, `GUN1`) ve 2. Grup (mercan, `GUN2`) kartları, Görev 2'deki tasarımın
     birebir aynısı olarak gösterilecek. QR SVG'leri gerçek Pages adresleriyle üretilecek: Node ile
     `vendor/qrcode.js` kullanılacak; QR içeriği `https://ercumentekinci.github.io/iyte-cocuk/anilar.html#g=GUN1` / `GUN2`.
     Her kartın yanında "Yazdır" bağlantısı olacak (Pages'teki `kart.html` ön ayarlı adresine gider).
  5. Balıklar nerede saklanıyor: şema (telefon → dizüstü tarayıcısı → JSON dosyası → GitHub deposu →
     GitHub Pages → ailenin telefonu) ve gizlilik notları.
  6. Sorun olursa: beş satırlık tablo (sayfa yenilendi, kod kullanımda, internet yok, yanlış kod,
     balık şeritte yok).
  7. Sabah kontrol listesi.
- [ ] **Adım 3: Doğrula.** Sayfayı Chrome'da aç. Konsolda hata olmamalı. QR'lar bir QR çözücüyle
  okutulunca doğru adresleri vermeli. Sayfa 1440 px ve 390 px genişlikte düzgün görünmeli.
- [ ] **Adım 4:** `publish_files` ile artifact olarak yayımla (başlık: "Kâğıttan Okyanusa – Etkinlik
  Anlatımı") ve bağlantıyı kullanıcıya ver. Commit:
  `git add docs/etkinlik-anlatimi.html && git commit -m "Etkinlik anlatım sayfası"`

### Görev 6: Son doğrulama ve yayın

- [ ] `npm test` çalıştır. Beklenen: bütün testler geçer (vision, cards, memories).
- [ ] Görev 1, 2 ve 3'teki tarayıcı kontrollerini birlikte bir kez daha çalıştır.
- [ ] **Kullanıcı onay verirse:** `git checkout main && git merge --ff-only anilar-tamamla && git push origin main`.
  Birkaç dakika sonra şu adresleri kontrol et: Pages'teki `kart.html?code=GUN1…` adresinde uyarı
  görünmemeli ve Yazdır açık olmalı; `anilar.html#g=ORNE` adresinde şerit görünmeli.
