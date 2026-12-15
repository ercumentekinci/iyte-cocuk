# Kâğıttan Okyanusa – Dijital Deniz Dünyası

Çocukların kâğıt üzerinde boyadıkları ya da çizdikleri deniz canlılarını telefondan çekip,
büyük ekrandaki ortak bir dijital okyanusta canlandıran, tarayıcı tabanlı ve kendi sunucusu
olmayan bir kapsayıcı teknoloji atölyesi. İYTE Çocuk Üniversitesi için geliştirilmiştir;
otistik çocuklar da dahil olmak üzere hiçbir katılımcının bir şey öğrenmek, başarmak ya da
ispatlamak zorunda olmadığı bir deneyim olarak tasarlanmıştır.

![Okyanus ekranı](docs/images/okyanus.png)

## Nasıl çalışır?

1. **Deniz canlısını seç.** Katılımcı 30 hazır şablondan birini seçip boyar ya da "Serbest Çizim"
   sayfasına kendi canlısını çizer.
2. **Dijital dünyaya aktar.** Telefonun Chrome tarayıcısıyla sayfanın fotoğrafı çekilir. Çizim,
   renkleri ve biçimiyle birlikte bilgisayardaki okyanusa aktarılır. Telefon ekranında canlı,
   kâğıdın üzerinde kıpırdayarak canlanır (artırılmış gerçeklik).
3. **Ortak okyanusta buluş.** "Okyanusa Gönder" ile canlı büyük ekrana yüzer; tüm katılımcıların
   canlıları sakin bir su altı ortamında birlikte yüzmeye başlar.

| Telefon: izleme | Telefon: önizleme | Telefon: gönderildi |
|---|---|---|
| ![izleme](docs/images/telefon-izleme.png) | ![önizleme](docs/images/telefon-onizleme.png) | ![başarı](docs/images/telefon-basari.png) |

Her canlı kendi tarzında yüzer: balık kuyruğunu sallar, ahtapot sıkışıp gevşeyerek ilerler,
denizanası yukarı süzülür, vatoz kanat çırpar, yengeç kumun üzerinde yürür. Şablonla çizilen
canlıların türü sayfadaki koddan otomatik tanınır; kendi çizimini yapan katılımcı ise
"Canlın nasıl yüzsün?" sorusunu yanıtlayarak seçimini kendisi yapar.

## Neler gerekiyor?

- Bir dizüstü bilgisayar, Chrome ve ona bağlı bir projeksiyon ya da büyük ekran
- Arka kameralı bir telefon (Android ya da iPhone) ve telefonun Chrome tarayıcısı
- Telefondan ve bilgisayardan erişilebilen bir Wi-Fi ağı (internet bağlantılı)
- Yazıcı: [docs/sablonlar.pdf](docs/sablonlar.pdf) dosyasını A4 kağıda basın
- Boya kalemleri

## Kurulum

### GitHub Pages ile yayınlama

Proje düz HTML ve JavaScript dosyalarından oluşur; derleme adımı yoktur.

1. Bu depoyu kendi hesabınıza kopyalayın ya da dosyaları yeni bir depoya yükleyin.
2. GitHub'da **Settings → Pages** altında **Source** olarak *Deploy from a branch*, dal olarak
   `main` ve klasör olarak `/ (root)` seçin.
3. Birkaç dakika sonra okyanus ekranı `https://<kullanici>.github.io/<repo>/` adresinden açılır.

QR kodundaki adres sayfanın kendi konumundan üretilir; hangi hesapta yayınlarsanız yayınlayın
ayar gerektirmez.

### Etkinlik günü

1. Bilgisayarda okyanus sayfasını açın ve **Başla** düğmesine basın (ekran tam ekran olur).
2. Sol üstteki durum düğmesine basın: QR kod ve dört harfli oturum kodu açılır. Bu pencere kendiliğinden
   açılmaz; telefon bağlanınca kendiliğinden kapanır, düğmeye yeniden basınca da kapanır.
3. Telefondan QR kodu okutun (ya da `capture.html#KOD` adresini elle yazın), **Kamerayı Aç** düğmesine basın.
4. Kağıdı masaya koyun. Telefon ekranındaki kılavuz "Hazır!" deyince büyük düğmeye basın.
5. Çocuk isterse canlıya bir isim verir ve **Okyanusa Gönder** düğmesine kendisi basar.

Ayrıntılı adımlar, ipuçları ve olası sorunların çözümleri için
[kolaylaştırıcı kılavuzuna](docs/kolaylastirici-kilavuzu.md) bakın.

### Kolaylaştırıcı kısayolları (okyanus ekranı)

| Tuş | İşlev |
|---|---|
| `F` | Tam ekran aç / kapat |
| `H` | Yardım panelini aç / kapat |
| `S` | Telefon bağlama kodunu aç / kapat (sol üstteki durum düğmesi de aynısını yapar) |
| `⌫` | Son eklenen canlıyı çıkar (kaydı da kalıcı olarak silinir) |
| `Shift` + `⌫` (iki kez) | Ekranı temizle (kayıtlar silinmez) |
| `Shift` + `D` | Demo canlı ekle (telefon olmadan deneme; kaydedilmez) |
| Fare ile tıklama | Canlıyı selamla |
| Dosya sürükleyip bırakma | Fotoğraf ya da işlenmiş görsel ekle (yedek yol) |

## Anılar: çocuklar evden kendi balıklarına ulaşır

Etkinlik bittikten sonra çocuklar, kartlarındaki QR kodu okutarak grubun okyanusunu telefonlarından
açabilir ve kendi balıklarını ailesine gösterebilir. Bu bölüm de sunucu gerektirmez; grupların
dosyaları depoda saklanır ve GitHub Pages üzerinden sunulur.

1. **Etkinlik öncesi:** Kartları **GitHub Pages adresinden** açılan `kart.html` sayfasından basın;
   bilgisayardaki yerel bir adresten açılırsa sayfa uyarır ve yazdırmaz (QR evde çalışmazdı).
   Hazır bağlantılar: [1. Grup – 16 Aralık](https://ercumentekinci.github.io/iyte-cocuk/kart.html?code=GUN1&title=1.%20Grup%20%C2%B7%2016%20Aral%C4%B1k%202026&color=turkuaz), [2. Grup – 17 Aralık](https://ercumentekinci.github.io/iyte-cocuk/kart.html?code=GUN2&title=2.%20Grup%20%C2%B7%2017%20Aral%C4%B1k%202026&color=mercan).
   Sayfa, etkinlik günü okyanus ekranını açmanız gereken adresi de verir (`index.html#GUN1`).
   Her grubun kendi kodu olmalıdır.
2. **Etkinlikte:** Okyanus ekranına eklenen her canlı, ismi ve görseliyle bu bilgisayarın tarayıcısına
   otomatik kaydedilir. Sayfa yenilense de aynı kodla açıldığı için canlılar geri gelir. Kod o anda
   "kullanımda" görünürse (az önce yenilenen sayfa ya da açık kalmış başka bir sekme) ekran kodu
   değiştirmez, aynı kodla birkaç saniyede bir yeniden dener. Demo canlılar (`Shift` + `D`) kaydedilmez.
3. **Etkinlik sonrası:** Kolaylaştırıcı panelini (`H`) açın, grup adını yazın ve **Anıları dışa aktar**
   düğmesiyle `GUN1.json` dosyasını indirin. Dosyayı **adını değiştirmeden** depodaki `anilar/`
   klasörüne yükleyin (GitHub'da **Add file → Upload files**). Birkaç dakika sonra kartlardaki kod çalışır.
   Okyanus yanlışlıkla başka bir kodla açıldıysa, inen dosyanın adını kart koduna çevirin (`GUN1.json`);
   anılar sayfası dosyayı adından bulur.
4. **Evde:** QR kodu `anilar.html#g=GUN1` adresini açar; grubun bütün balıkları isimleriyle birlikte
   yüzer. Alttaki şeritte her balığın küçük resmi ve ismi (isim yoksa türü) durur; çocuk kendi
   çizimine dokununca balığı okyanusta büyür ve parlar. Bu sayfa kamera ve bağlantı gerektirmez.

Grup dosyaları herkese açıktır; bu yüzden yalnızca canlıların isimlerini kaydedin, çocukların adını
istemeyin. Bir balığı yayımdan kaldırmak için ilgili kaydı JSON dosyasından çıkarıp depoyu güncellemeniz
yeterlidir. Örnek: [anilar/ORNE.json](anilar/ORNE.json) → `anilar.html#g=ORNE`.

## Gizlilik

- Fotoğrafın işlenmesi tamamen telefonun tarayıcısında yapılır. Hiçbir fotoğraf ya da çizim
  bir sunucuya yüklenmez; proje kendi sunucusunu içermez.
- Cihazları birbirine bağlayan WebRTC bağlantısı yalnızca iki cihazın birbirini bulması için
  PeerJS'in ücretsiz genel buluşma servisini kullanır. Bu servis yalnızca bağlantı bilgisi
  görür; görüntüler doğrudan telefonla bilgisayar arasında, Wi-Fi üzerinden gider.
- İsim alanı isteğe bağlıdır. Canlıların isimleri ve çizimleri okyanus ekranındaki bilgisayarın
  tarayıcısına kaydedilir. Kolaylaştırıcı anıları dışa aktarıp depoya eklediğinde bu isimler ve çizimler
  anılar sayfasında **herkese açık** yayımlanır. Bu yüzden çocukların kendi adları istenmez; yalnızca
  balığa isim verilir. Fotoğrafın kendisi hiçbir yere kaydedilmez.

## Nasıl çalışıyor? (teknik bakış)

```
index.html              Okyanus ekranı (projeksiyon): fon, hareket stilleri, bağlantı, QR kod, kayıt
capture.html            Telefon ekranı: kamera, kağıt bulma, canlı ayıklama, AR, gönderme
anilar.html             Anılar sayfası: bir grubun kayıtlı balıkları (evden açılır)
kart.html               Anı kartı hazırlama: grup koduyla basılacak kartlar
templates.html          31 sayfalık şablon baskısı (PDF olarak kaydedilebilir)
debug.html              Ayar ve test sayfası: şablon denetimi, fotoğraf aşamaları
src/core/               Çekirdek: görüntü işleme, bağlantı, kalıcı kayıt, sayfa düzeni, ses
src/themes/ocean/       Okyanus tema paketi: 30 şablon, hareket stilleri, fon
anilar/                 Grupların dışa aktarılmış anı dosyaları (GRUPKODU.json)
vendor/                 PeerJS ve qrcode-generator (MIT)
tests/                  Birim testleri ve uçtan uca test
docs/                   Kılavuzlar ve şablon PDF'i
```

- **Kağıdı bulma:** Her sayfanın dört köşesindeki kalın siyah kareler aranır. Sayfanın eğik
  durması dört noktalı izdüşüm dönüşümüyle düzeltilir.
- **Renk düzeltme:** Kenar boşluklarındaki kağıt rengi ölçülerek sarı ışıkta bile renkler doğrumuş
  gibi çıkar.
- **Canlıyı ayıklama:** Kenarlardan içeri doğru "kağıt rengi" taşınır; ulaşılamayan bölgeler canlı
  sayılır. Böylece canlının içindeki beyazlıklar (göz, karın) korunur, çizgideki küçük boşluklar
  kapatılır.
- **Tür kodu:** Her şablonun altında beş karelik bir şerit vardır; telefon bu şeridi okuyarak türü
  ve hareket stilini belirler.
- **Tema paketleri:** Çekirdek temadan bağımsızdır. Uzay, orman ya da geleceğin şehri,
  `src/themes/` altına aynı arayüze sahip yeni bir paket olarak eklenebilir (bkz. `src/themes/ocean/index.js`).

Bağlantı için iki cihazın da internete açık olması gerekir; bunun nedeni tarayıcıların birbirini
bulabilmesidir. Bazı misafir ağları cihazların birbirini görmesini engeller; bu durumda telefonun
hotspot'u ya da sürükle-bırak yedek yolu kullanılır. Ayrıntılar kılavuzdadır.

## Test

```bash
npm test            # Görüntü işleme birim testleri (Node 20+)
```

`debug.html` sayfası şablonları telefonun kullandığı işlem hattından geçirir ve gerçek bir
fotoğrafın tüm aşamalarını gösterir. Telefonu sahte bir kamerayla sınamak için
[tests/e2e](tests/e2e/README.md) klasörüne bakın.

## Katkı ve lisans

- Yazılım: [MIT Lisansı](LICENSE)
- Şablon çizimleri: [CC BY 4.0](LICENSE-TEMPLATES) — istediğiniz gibi basabilir, paylaşabilir, uyarlayabilirsiniz.
- PeerJS ve qrcode-generator MIT lisanslıdır (`vendor/`).

Kavram, QuiverVision'ın Digital Aquarium ürününden esinlenmiştir.

---

# Paper to Ocean – Digital Sea World (English)

A browser-based, serverless inclusive technology workshop: children color or draw a sea
creature on paper, a phone photographs it, and the drawing comes alive on a big shared
digital aquarium. Built for the İYTE Children's University (Türkiye) and designed so that
no participant has to learn, achieve, or prove anything.

1. **Pick a creature** from 30 printable templates, or draw your own on the blank sheet.
2. **Bring it to the digital world** by photographing the sheet with Chrome on a phone. The
   drawing is extracted with its colors and shape and appears on the laptop's aquarium; on the
   phone it animates on top of the paper (AR).
3. **Meet in the shared ocean:** every participant's creature swims together on the big screen,
   each in its own style.

## Requirements

Laptop with Chrome and a projector, a phone with Chrome (Android or iPhone), a Wi-Fi network
with internet access on both devices, and a printer for [the template sheets](docs/sablonlar.pdf).
See the [facilitator guide](docs/facilitator-guide.md) for the full run of show.

## Deploy on GitHub Pages

No build step. Push the repository to GitHub, then **Settings → Pages → Deploy from a branch →
`main` / `(root)**. The aquarium runs at `https://<user>.github.io/<repo>/`; the QR code URL is
derived from the page's own address, so nothing needs configuring.

## Privacy

Photos are processed entirely on the phone; nothing is uploaded and the project has no server
of its own. WebRTC peer discovery uses PeerJS's free public signaling service, which only sees
connection metadata; images travel directly between the phone and the laptop. Creature names and
drawings are saved in the aquarium laptop's browser; once a facilitator exports them and adds the
file to the repository they are **public** on the memories page. Never ask for children's names.

## Memories: children revisit their fish at home

After the event, each group's creatures can be published as a static file in this repository so
children can open the group's aquarium from a QR code on a keepsake card.

1. **Before:** open `kart.html` **from the GitHub Pages address** (on a local address the page warns
   and disables printing, because the QR code would not work at home), enter a 4-character group code
   (e.g. `GUN1`) and print the cards. Presets: `kart.html?code=GUN1&title=…&count=15&color=turkuaz`.
   The page also shows the address to open on event day (`index.html#GUN1`).
2. **During:** every creature added to the aquarium is saved automatically in the laptop's browser
   and survives a page reload. If the code is still "in use" (a page that was just reloaded, or another
   open tab), the aquarium keeps the code and retries every few seconds. Demo creatures are not saved.
3. **After:** in the facilitator panel (`H`), type the group title and press **Anıları dışa aktar**
   (export); upload the downloaded `GUN1.json` **without renaming it** to the `anilar/` folder and commit.
   If the aquarium was opened with a different code, rename the file to the card's code.
4. **At home:** the QR code opens `anilar.html#g=GUN1`, where the whole group swims with names. A strip
   at the bottom shows each fish's picture and name; tapping one makes that fish grow and glow.

Group files are public: record creature names only, never children's names. To remove a fish,
delete its entry from the JSON file and update the repository.

## License

MIT for the software, CC BY 4.0 for the template artwork. See `LICENSE` and
`LICENSE-TEMPLATES`. Concept inspired by QuiverVision's Digital Aquarium.
