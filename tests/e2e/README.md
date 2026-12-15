# Uçtan uca test (sahte kamera)

Telefon akışını gerçek bir telefon olmadan, Chrome'un sahte kamera aygıtıyla sınar.
Uygulamanın bir parçası değildir; yalnızca geliştiriciler içindir.

## Gereksinimler

- Google Chrome, Node 20+, Python 3 (Pillow, numpy), ffmpeg
- `npm i --no-save puppeteer-core`
- İnternet bağlantısı (cihazları buluşturma servisi için)

## Çalıştırma

```bash
# 1) Yerel sunucu
python3 -m http.server 8080

# 2) Renklendirilmiş bir şablon sayfasının ekran görüntüsü
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --hide-scrollbars --window-size=800,1130 --screenshot=tests/e2e/out/sheet.png \
  "http://localhost:8080/templates.html?bare=1&only=ahtapot&color=%23c084d6"

# 3) Sahte kamera çerçevesi ve video dosyası
python3 tests/e2e/makeframe.py tests/e2e/out/sheet.png tests/e2e/out/frame.png
ffmpeg -y -loop 1 -i tests/e2e/out/frame.png -t 1 -r 10 -pix_fmt yuv420p \
  -f yuv4mpegpipe tests/e2e/out/cam.y4m

# 4) Test
node tests/e2e/run.cjs tests/e2e/out/cam.y4m deneme E2E1
```

Test, okyanus sayfasını ve telefon sayfasını aynı tarayıcıda açar, kamerayı başlatır,
çekim yapar, gönderir ve okyanus ekranında canlının belirdiğini doğrular. Ekran görüntüleri
`tests/e2e/out/` klasörüne yazılır.
