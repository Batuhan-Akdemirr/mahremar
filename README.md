# MahremAR

**VR başlığı senin hakkında ne görüyor?** MahremAR, sanal gerçeklik başlıklarının çalışırken topladığı veriyi
artırılmış gerçeklikle görünür kılan, tarayıcıda çalışan bir uygulamadır. [MindAR](https://github.com/hiukim/mind-ar-js)
ve [three.js](https://threejs.org) ile geliştirilmiştir.

Tokat Gaziosmanpaşa Üniversitesi Sanal Gerçeklik dersi dönem sonu uygulama projesi.

| Ayna Modu | Hareket imzası | Kart Modu | Soru |
|---|---|---|---|
| ![](docs/img/03-ayna-canli.png) | ![](docs/img/05b-karsilastirma.png) | ![](docs/img/07-kart-3-avatar.png) | ![](docs/img/08-soru.png) |

## Özellikler

- **Ayna Modu (yüz izleme):** yüze oturan sanal VR başlığı, canlı baş hareketi paneli, 10 saniyelik kayıttan
  hareket imzası ve iki kaydın karşılaştırması.
- **Kart Modu (görüntü izleme):** dört AR kartı; her kart bir veri türünü üç adımda anlatır
  (Toplanan → Çıkarılan → Korunma) ve bir soru sorar.
- **Kamerasız gösterim:** kart ya da kamera yoksa aynı sahneler ekranda gösterilir.
- **Tasarımdan itibaren mahremiyet:** her şey cihazda işlenir, uygulama hiçbir dış adrese istek yapmaz.
- Türkçe ve İngilizce arayüz, dikey ve yatay ekran, anlaşılır hata iletileri.

## Çalıştırma

Uygulamanın kendisi derleme gerektirmez; statik dosyalardan oluşur.

```bash
npm start          # http://localhost:8080 (bilgisayarın kamerasıyla denemek için)
```

Telefonla denemek için kamera `https` ister:

```bash
npm install        # bir kez; QR kod ve test araçları için
npm run https      # yerel ağda https sunucusu açar, adresi ve QR kodu yazdırır
```

Telefon ve bilgisayar aynı Wi-Fi ağında olmalıdır. Sertifika bu bilgisayarda üretildiği için tarayıcı bir uyarı
gösterir; "Gelişmiş" > "Siteye ilerle" seçilir.

AR kartları: [`docs/mahremar-kartlar.pdf`](docs/mahremar-kartlar.pdf) (yazdırın ya da başka bir ekranda açın).

## Testler

```bash
npm test                 # 15 birim testi
npm run build:fixtures   # sahte kamera videolarını üretir (bir kez; internet gerekir)
npm run test:e2e         # 27 uçtan uca test (sistemde Google Chrome kurulu olmalı)
```

Uçtan uca testler Chrome'un sahte kamera özelliğini kullanır: tarayıcıya kamera görüntüsü olarak bir video verilir.
Her test ayrıca konsolun temiz olduğunu ve uygulamanın dış adrese istek yapmadığını denetler.

## Yeniden üretim betikleri

```bash
npm run build:cards               # kart görselleri (assets/cards)
npm run build:targets             # MindAR hedef dosyası (assets/targets.mind)
node scripts/build-card-sheet.mjs # yazdırılabilir kart PDF'i
node scripts/build-screenshots.mjs# belgelerdeki ekran görüntüleri
node scripts/build-docs.mjs       # kullanım kılavuzu, teknik rapor, sunum (pandoc gerekir)
```

## Yayımlama (GitHub Pages)

Depo kökü doğrudan yayımlanabilir:

```bash
gh repo create mahremar --public --source=. --push
gh api -X POST "repos/{owner}/mahremar/pages" -f "source[branch]=main" -f "source[path]=/"
```

Birkaç dakika sonra uygulama `https://<kullanıcı-adı>.github.io/mahremar/` adresinde açılır.

## Belgeler

- [Kullanım kılavuzu](docs/mahremar-kullanim-kilavuzu.pdf)
- [Teknik rapor](docs/mahremar-teknik-rapor.pdf)
- [Sunum](docs/mahremar-sunum.pdf)

## Klasör yapısı

```
index.html, ayna.html, kart.html   sayfalar
src/        uygulama kodu (ES modülleri)
css/        stil
assets/     kart görselleri ve hedef dosyası
vendor/     three.js, MindAR, MediaPipe (sabit sürümler; bkz. vendor/README.md)
scripts/    üretim betikleri ve yerel sunucu
tests/      birim ve uçtan uca testler
docs/       belgeler ve kaynakları
```

## Lisans

Uygulama kodu MIT lisanslıdır (bkz. `LICENSE`). Üçüncü taraf kitaplıklar kendi lisanslarına tabidir (bkz. `vendor/README.md`).
