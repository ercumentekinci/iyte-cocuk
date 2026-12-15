# Anılar: çocuk evde kendi balığını bulur — kısa tasarım

Tarih: 2026-12-15 · Boyut: küçük değişiklik (mevcut "Anılar" özelliğinin tamamlanması)

## Amaç

İki farklı günde 15'er çocuklu iki grup katılacak. Her çocuğa anı olarak grubun QR kodunu taşıyan
bir etkinlik kartı verilecek. Çocuk evde kodu okutup grubunun okyanusunu telefonda açacak, kendi
balığını bulacak ve ailesine gösterecek. Bunun için sunucu kullanılmayacak.

Mevcut durum (87f2072): okyanus ekranı balıkları grup koduna göre dizüstü bilgisayarın tarayıcısına
(IndexedDB) kaydediyor. Kolaylaştırıcı panelinden JSON dosyası olarak dışa aktarılıyor, dosya
`anilar/` klasörüne konunca GitHub Pages'ten yayımlanıyor. `kart.html` grup QR'lı kartları,
`anilar.html` ise grubun okyanusunu üretiyor. Eksik kalanlar: bulma kolaylığı, kodun kendiliğinden
değişmesi hatası, bazı tutarsızlıklar ve belgeler.

## Hedefler

- Okyanus ekranı yenilense de grubun balıkları kaybolmamalı. Grup kodu hiçbir durumda kendiliğinden değişmemeli.
- Anılar sayfasında çocuk, isim vermemiş olsa bile kendi balığını kolayca bulabilmeli.
- Belgeler doğru bilgi vermeli: balık isimleri ve çizimleri artık herkese açık yayımlanıyor.

## Kapsam dışı

- Çocuğa özel kart ya da balık başına QR (B seçeneği).
- Dizüstü bilgisayardan GitHub'a otomatik yükleme. İki grup için dosyayı elle eklemek yeterli.

## Olmaması gerekenler

- Çocuğu balığına isim vermeye zorlamak.
- Bir grubun balıklarının yanlışlıkla kalıcı olarak silinmesi.
- Çocuğun adı ya da fotoğrafı gibi kişisel verilerin yayımlanması.

## Yaklaşımlar

**Balığı bulma**
- **A) Herkese aynı grup kartı ve sayfada bulma şeridi (seçildi).** Kartlar hemen basılabilir,
  etkinlikte fazladan bir adım yok, isim vermek zorunlu değil. Çocuk kendi boyamasını tanır.
- B) Numaralı, kişiye özel kart. Telefondan gönderirken kart numarası sorulur. Daha kişisel ama
  en kalabalık anda bir adım ekliyor ve numaralar karışabilir.

**Saklama**
- **1) Etkinlikte dizüstü tarayıcısında saklamak, sonra JSON dosyasını repoya elle ekleyip GitHub
  Pages'ten yayımlamak (seçildi, zaten var).** Sunucu gerektirmiyor. İki grup için iki dakikalık elle iş.
- 2) Dizüstünden GitHub'a erişim anahtarıyla (token) otomatik yüklemek. Anahtar dizüstünde
  duruyor; iki grup için gereğinden karmaşık.
- 3) Firebase ya da Supabase gibi bir hizmet kullanmak. Çocukların çizimleri üçüncü bir tarafa
  gidiyor ve "sunucusuz" isteğine aykırı.

## Değişiklikler

1. **Kodun kendiliğinden değişmesi** (`src/apps/ocean/main.js`): Bağlantı servisi kodu "kullanımda"
   derse sayfa yeni bir koda geçmez. Aynı kodla birkaç saniyede bir yeniden dener ve durum
   çubuğunda "Kod hâlâ kullanımda (başka bir sekme açık olabilir), yeniden deneniyor…" yazar.
   Kayıtlar her zaman adresteki koda gider.
2. **Ekranı temizleme** (`Shift+⌫` iki kez): Kayıtlar korunur. Uyarı metni durumu açıkça söyler:
   "Ekran temizlendi; kayıtlar duruyor, silmek için H paneli." *(Builder'ın kararı: yanlışlıkla
   kalıcı silmeyi önlemek için.)*
3. **Demo canlılar** kaydedilmemeye devam eder, böylece anılara karışmazlar. Eklendiklerinde
   "Demo canlı (kaydedilmez)" uyarısı çıkar; yardım tablosunda da belirtilir.
4. **Bulma şeridi** (`anilar.html`, `src/apps/memories/main.js`, `src/styles/memories.css`): Sayfanın
   altında yatay kaydırılabilen bir şerit olur. Her balık için küçük resmi ve ismi görünür; ismi
   yoksa türünün adı yazar. Şeritte bir balığa dokunulunca o balık parlar, biraz büyür, öne geçer ve
   ismi sürekli görünür; şeritte de seçili olarak işaretlenir. Aynı balığa ya da başka bir balığa
   dokunulunca seçim değişir. Okyanustaki bir balığa dokunmak da onu şeritte seçer.
5. **Küçük hata:** Anılar sayfasındaki "Bir balığa dokun" ipucu hiç kaybolmuyor, çünkü koddaki
   `$('hint')` öğesi sayfada yok. Bu düzeltilir.
6. **Kart sayfası koruması** (`kart.html`): Sayfa bilgisayardan (http ya da dosya adresi) açılırsa
   QR yanlış adrese gider. Bu durumda kırmızı bir uyarı çıkar ve Yazdır düğmesi devre dışı kalır.
   Kartlar GitHub Pages adresinden basılmalı.
7. **Belgeler** (`README.md`, `docs/kolaylastirici-kilavuzu.md`, `docs/facilitator-guide.md`): Gizlilik
   bölümü düzeltilir; balık isimlerinin ve çizimlerinin anılar dosyasında herkese açık olduğu yazılır.
   Okyanus yanlış kodla açılmışsa ne yapılacağı da eklenir: indirilen dosyanın adı kart koduna
   çevrilir (`GUN1.json`), çünkü anılar sayfası dosyayı adından buluyor.

## Doğrulama

- `npm test` geçmeli.
- Tarayıcıda okyanus ekranını `index.html#TST1` adresiyle açıp sürükle-bırakla 2-3 canlı ekle,
  sayfayı yenile; canlılar geri gelmeli. Ardından dışa aktar, dosyayı `anilar/` klasörüne koy ve
  `anilar.html#g=TST1` sayfasında şeritten bir balık seç. Test dosyası işten sonra silinir.
- Repoda GitHub Pages'in açık olduğu ve `anilar.html#g=ORNE` adresinin çalıştığı kontrol edilir.
- Telefon kamerasıyla yapılacak gerçek uçtan uca deneme kullanıcıya kalır.

## Builder'a kalanlar

Şeridin görünüm ayrıntıları, vurgulama efekti, yeniden deneme aralığı.
