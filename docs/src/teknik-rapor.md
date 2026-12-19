---
title: "MahremAR Teknik Raporu"
subtitle: "Sanal gerçeklik verisini görünür kılan web tabanlı artırılmış gerçeklik uygulaması"
author: "Batuhan Akdemir"
lang: tr
---

# 1. Amaç ve kapsam

MahremAR, Sanal Gerçeklik dersinin dönem sonu uygulama projesidir. Uygulamanın amacı, sanal gerçeklik (VR) başlıklarının çalışabilmek için topladığı hareket ve bakış verisinin mahremiyet açısından ne anlama geldiğini, kullanıcının kendi bedeni ve kendi verisi üzerinden deneyimletmektir. Proje, ara sınav bildirisinde ("Sanal Gerçeklikte Mahremiyet Sorunları: Kullanıcı Verilerinin Güvenliği Üzerine Literatür Odaklı Bir Çalışma") sentezlenen bulguların uygulamaya dönüştürülmüş hâlidir: bildirideki tehdit taksonomisinin satırları Kart Modu'nun dört kartına, "hareket verisi kişiyi ayırt eder" bulgusu ise Ayna Modu'na karşılık gelir.

Uygulama tarayıcıda çalışır, kurulum gerektirmez ve iki artırılmış gerçeklik tekniğini birlikte kullanır: yüz izleme (Ayna Modu) ve görüntü izleme (Kart Modu).

# 2. Özgün yön

- **Konu ile aracın örtüşmesi.** Uygulama, mahremiyeti anlatmak için kullanıcının verisini işler ve bunu yaparken anlattığı ilkeye uyar: her şey cihazda işlenir, hiçbir ağ isteği yapılmaz. Bu özellik bir iddia olarak bırakılmamış, otomatik testle doğrulanmıştır (bkz. Bölüm 8).
- **Kişinin kendi verisiyle öğrenme.** Kullanıcı hazır bir canlandırma izlemez; kendi baş hareketinin derece derece ölçüldüğünü görür, on saniyelik kayıttan kendi "hareket imzasını" üretir ve bunu ikinci bir kayıtla ya da bir arkadaşınınkiyle karşılaştırır.
- **Literatüre dayalı içerik.** Kartlardaki her sayısal bilgi hakemli bir yayına dayanır ve uygulama içinde kaynağıyla gösterilir.
- **Dış varlık kullanılmaması.** 3B modellerin tamamı kodla üretilmiştir; kart görselleri özgün tasarımdır.

# 3. Kullanılan teknolojiler

| Bileşen | Sürüm | Görev | Lisans |
|---|---|---|---|
| MindAR (mind-ar-js) | 1.2.5 | Yüz ve görüntü izleme | MIT |
| three.js | 0.149.0 | 3B çizim | MIT |
| MediaPipe Tasks Vision (Face Landmarker) | 0.10.9 | Yüz ağı ve yüz ifadesi katsayıları (MindAR tarafından kullanılır) | Apache 2.0 |
| Playwright | geliştirme bağımlılığı | Uçtan uca test, kart ve belge üretimi | Apache 2.0 |

Uygulama derleme adımı olmayan statik bir sitedir: HTML, CSS ve ES modülleri. three.js sürümü, MindAR 1.2.5'in kullandığı `sRGBEncoding` sabitini uyarısız desteklediği için 0.149.0 olarak seçilmiştir. Tüm kitaplıklar `vendor/` klasöründe sabit sürümle tutulur.

MindAR'ın yüz izleme modülü, MediaPipe çalışma dosyalarını ve yüz modelini çalışma anında iki dış adresten indirir. Uygulamanın hiç dış istek yapmaması için bu iki adres `vendor/mindar/controller-d1-OMKPY.js` dosyasında yerel kopyalara yönlendirilmiştir. Kitaplıkta yapılan tek değişiklik budur ve dosyada işaretlenmiştir.

# 4. Mimari

```
index.html      Karşılama sayfası
ayna.html       Ayna Modu
kart.html       Kart Modu
src/
  face-mode.js  Yüz izleme, canlı panel, kayıt ve imza akışı
  card-mode.js  Görüntü izleme, kart sayfası, soru akışı, kamerasız gösterim
  scenes.js     Dört kartın 3B sahneleri
  models.js     Kodla üretilen modeller: başlık, etiket, parçacık akışı, kalkan
  signature.js  Hareket imzası hesabı (saf fonksiyonlar)
  camera.js     Kamera ön denetimi ve hata sınıflandırması
  content.js    Kart metinleri, sorular, kaynaklar (Türkçe ve İngilizce)
  i18n.js       Arayüz metinleri ve dil seçimi
  ui.js         Ortak arayüz yardımcıları
assets/         Kart görselleri ve derlenmiş hedef dosyası (targets.mind)
vendor/         three.js, MindAR, MediaPipe (sabit sürümler)
scripts/        Kart, hedef, sahte kamera videosu, ekran görüntüsü ve belge üretimi; yerel sunucu
tests/          Birim ve uçtan uca testler
```

Uygulama kodu yaklaşık 1.800 satırdır. Tasarımda üç ilke gözetilmiştir:

1. **Hesap ile arayüzün ayrılması.** `signature.js` DOM'a ve three.js'e bağımlı değildir; Node üzerinde birim testleriyle doğrulanır.
2. **İçeriğin koddan ayrılması.** Kart metinleri ve sorular `content.js` içindedir; yeni bir kart eklemek için içerik, sahne ve görsel eklemek yeterlidir.
3. **Hata durumlarının birinci sınıf ele alınması.** MindAR kamera açılamadığında nedenini bildirmez ve bazı durumlarda beklemede kalır. Bu yüzden başlatma öncesinde ayrı bir kamera ön denetimi yapılır, başlatma adımı zaman aşımıyla korunur.

# 5. İzleme hatları

## 5.1 Ayna Modu: yüz izleme

1. Ön kamera görüntüsü MediaPipe Face Landmarker'a verilir; 478 noktalı yüz ağı ve 52 yüz ifadesi katsayısı elde edilir.
2. MindAR, yüz ağını ölçülü bir yüz modeline oturtarak 4×4 yüz dönüşüm matrisini ve yüz ölçeğini hesaplar; sonuçlar One Euro süzgeciyle yumuşatılır.
3. Uygulama her karede bu matristen başın üç açısını çıkarır (`eulerFromMatrix`, YXZ sırası; eksenler önce normalize edildiği için ölçekten etkilenmez).
4. Göz kırpma düzeyi `eyeBlinkLeft` ve `eyeBlinkRight` katsayılarının ortalamasıdır; kırpmalar histerezisli eşikle (0,5 üstü kapalı, 0,3 altı açık) sayılır.
5. Sanal başlık, iki gözün arasındaki 168 numaralı noktaya bağlanır ve yüz genişliğine (234 ve 454 numaralı noktalar arası uzaklık) göre ölçeklenir. Başın arkasında kalan bantları gizlemek için renk yazmayan bir yüz ağı örtücü olarak kullanılır.

## 5.2 Kart Modu: görüntü izleme

1. Dört kart görseli `scripts/build-cards.mjs` ile üretilir. Her kartın arka planı tohumlu rastgele sayı üreteciyle çizilen, tekrarsız çokgen, çizgi ve noktalardan oluşur; bu desen izleme için gereken köşe ve kontrast zenginliğini sağlar.
2. `scripts/build-targets.mjs`, MindAR derleyicisini başsız Chrome'da çalıştırarak dört görselden tek bir hedef dosyası (`targets.mind`, 2,5 MB) üretir.
3. Çalışma anında MindAR kamera görüntüsünde öznitelik eşleştirmesi yapar, bulunan kartın konumunu ve yönelimini izler. Aynı anda tek kart izlenir (`maxTrack: 1`).
4. Her kart için bir çapa vardır; ilgili 3B sahne bu çapaya bağlıdır. Kart birim genişliktedir; sahne kartın üzerinde, izleyiciye doğru konumlanır.

# 6. Hareket imzası

Kayıt sırasında her karede bir örnek alınır: zaman damgası, üç baş açısı ve göz kırpma düzeyi. Kayıt bitince ham örnekler atılır, yalnızca aşağıdaki özet ölçüler saklanır.

| Ölçü | Tanım |
|---|---|
| Sağa-sola, yukarı-aşağı, yana eğim açıklığı | İlgili açının kayıt boyunca en büyük ve en küçük değeri arasındaki fark (derece) |
| Ortalama hız | Ardışık örnekler arasındaki açısal yer değiştirmenin süreye oranının ortalaması (derece/saniye) |
| Tempo | Sağa-sola dönüş hızının yön değiştirme sıklığı (Hz); titreşimi elemek için ±8°/sn ölü bölge kullanılır |
| Akıcılık | Hız değişiminin ortalama hıza oranı |
| Sağa-sola payı | Toplam açısal yolun sağa-sola eksenine düşen bölümü |
| Göz kırpma hızı | Dakikadaki kırpma sayısı |
| Yüz oranları | Yüz ağından alınan beş oran: dış ve iç göz köşeleri arası / yüz eni, burun uzunluğu / yüz boyu, ağız genişliği / yüz eni, yüz boyu / yüz eni |

Yüz oranları, VR telemetrisinden boy ve kol açıklığı gibi beden ölçülerinin çıkarılabilmesinin yüzdeki karşılığı olarak eklenmiştir.

**Benzerlik.** İki imzanın her ölçüsü için yakınlık `exp(−((a−b)/s)²)` ile hesaplanır; burada `s` o ölçü için "belirgin fark" sayılan büyüklüktür (örneğin sağa-sola açıklık için 25°, yüz oranları için 0,02). Puan, yakınlıkların ağırlıklı ortalamasının yüzdesidir. 75 ve üzeri "büyük olasılıkla aynı kişi", 50–74 "emin değilim", 50 altı "büyük olasılıkla farklı kişiler" olarak gösterilir.

**Sınır.** Bu ölçü eğitilmiş bir sınıflandırıcı değildir ve doğruluğu ölçülmemiştir. Eşikler ve ölçekler elle belirlenmiştir. Amaç kimlik doğrulamak değil, kısa bir kaydın bile kişiye özgü örüntüler taşıdığını somutlaştırmaktır; uygulama bunu sonuç ekranında açıkça belirtir.

**İmza deseni.** Ölçüler belirlenimci bir fonksiyonla (`glyphValues`) üç halkalı bir desene dönüştürülür; aynı ölçüler her zaman aynı deseni verir.

# 7. Mahremiyet tasarımı

| Karar | Uygulama |
|---|---|
| Cihazda işleme | Kamera görüntüsü yalnızca tarayıcı içinde işlenir; sunucu tarafı yoktur |
| Dış istek yok | Kitaplıklar, model ve yazı tipleri yereldir; sistem yazı tipi kullanılır |
| Veri asgarileştirme | Ham hareket örnekleri kayıt bitince atılır; yalnızca özet ölçüler bellekte kalır |
| Saklama yok | Çerez yok; kalıcı depoya yalnızca dil tercihi yazılır |
| Kullanıcı denetimi | "Kayıtları sil" düğmesi; kamera izni reddedildiğinde kamerasız gösterim |
| Şeffaflık | Ayna Modu panelinde "Cihazda işleniyor · 0 bayt gönderildi" bildirimi; karşılama sayfasında açık beyan |

# 8. Kullanıcı deneyimi kararları

- **Giriş ekranı.** Kamera izni, kullanıcı ne olacağını okuyup düğmeye dokunduktan sonra istenir; sayfa açılır açılmaz izin penceresi çıkmaz.
- **Hata iletileri.** Beş ayrı durum ayırt edilir ve her biri için ne yapılacağı söylenir: izin reddi, kamera yok, kamera meşgul, güvensiz bağlantı, desteklenmeyen tarayıcı.
- **Kamerasız gösterim.** Kart ya da kamera yoksa aynı sahneler ekranda gösterilir; böylece uygulama her cihazda ve sunum sırasında çalışır.
- **Kart kaybolunca içerik kapanmaz.** Kullanıcı kartı indirip metni okumaya devam edebilir.
- **Dil.** Türkçe ve İngilizce; tarayıcı diline göre seçilir, elle değiştirilebilir.
- **Erişilebilirlik.** En az 40 piksel dokunma alanı, klavye odağı göstergesi, durum bildirimleri için `role="status"`, hareketi azaltma tercihine uyum, dikey ve yatay ekran düzeni.

# 9. Test

## 9.1 Yöntem

Kameraya dayalı bir uygulamayı otomatik sınamak için Chrome'un sahte kamera özelliği kullanılmıştır: `--use-file-for-fake-video-capture` ile tarayıcıya kamera görüntüsü olarak bir video dosyası verilir. `scripts/build-fixtures.mjs` bu videoları üretir: dört kartın her biri için hafif el titremesi eklenmiş bir masa görüntüsü, NASA'nın kamu malı iki astronot portresinden üretilmiş, başın yana eğildiği iki yüz videosu ve boş bir sahne.

## 9.2 Kapsam

| Tür | Sayı | Kapsam |
|---|---|---|
| Birim testi (`node --test`) | 15 | Açı çıkarımı, yüz oranları, göz kırpma sayımı, öznitelik hesabı, benzerlik, eşikler, imza deseni, hata sınıflandırması |
| Uçtan uca (Playwright) | 27 | Karşılama sayfası ve dil değişimi; Ayna Modu'nda izleme, kayıt, imza, karşılaştırma, indirme, silme, vazgeçme; Kart Modu'nda dört kartın her birinin doğru tanınması, üç adım ve soru; kamerasız gösterimde tam akış ve özet; kamera hata durumları; eksik hedef dosyası; yatay ekran ve İngilizce |

Her uçtan uca test iki ek koşulu denetler: konsolda uygulamadan kaynaklanan hata ya da uyarı olmaması ve uygulamanın kendi adresi dışına hiçbir ağ isteği yapmaması.

## 9.3 Sonuçlar

Tüm testler geçmektedir. Test sırasında bir hata bulunmuş ve düzeltilmiştir: hedef dosyası yüklenemediğinde MindAR hata bildirmeden beklemede kalıyor, kullanıcı "yükleniyor" ekranında bırakılıyordu. Hedef dosyasının varlığı artık başlatmadan önce denetlenmekte ve başlatma adımı 60 saniyelik zaman aşımıyla korunmaktadır.

Sahte kamerayla yapılan karşılaştırma testinde aynı yüzün iki kaydı %99–100, farklı iki yüzün kayıtları %67–68 benzerlik vermiştir (değer koşudan koşuya bir puan oynamaktadır). Bu iki videoda baş hareketi aynı olduğundan fark yalnızca yüz oranlarından kaynaklanmaktadır.

## 9.4 Gerçek cihaz denemesi

Otomatik testler masaüstü Chrome'da, sahte kamera görüntüsüyle yapılmıştır. Bu testler gerçek ışık koşullarını, el titremesini, kamera odaklamasını ve mobil tarayıcı farklarını kapsamaz. Bu nedenle uygulama ayrıca gerçek bir telefonda, yerel ağ üzerinden https ile açılarak denenmiştir.

| Cihaz ve tarayıcı | Ayna Modu | Kart Modu (basılı kart) | Kart Modu (ekrandan kart) | Not |
|---|---|---|---|---|
| iPhone 15, Chrome (iOS) | Çalıştı | Denenmedi | Çalıştı, dört kart da tanındı | Aynı kişinin iki kaydı %75 benzerlik verdi ("büyük olasılıkla aynı kişi") |

Gerçek kamerada aynı kişinin iki kaydı arasındaki benzerlik (%75), sahte kamerayla elde edilen %99–100'den düşüktür. Bunun nedeni, gerçek kullanımda baş hareketinin iki kayıtta birebir aynı olmaması ve ışık ile kamera açısının değişmesidir; sonuç yine "aynı kişi" eşiğinin içinde kalmıştır. iOS'ta Chrome, Safari ile aynı WebKit motorunu kullandığından bu deneme iOS Safari için de büyük ölçüde geçerlidir.

# 10. Sınırlılıklar

- Benzerlik ölçüsü gösterim amaçlıdır; doğruluğu ölçülmemiştir.
- Yüz izleme başın yalnızca yönelimini ölçer; gerçek bir VR başlığı konumu ve el denetçilerini de izler.
- İzleme modeli eski ya da düşük güçlü cihazlarda yavaş çalışabilir.
- Uygulamanın toplam boyutu yaklaşık 30 MB'tır; bunun 21 MB'ı MediaPipe çalışma dosyalarıdır. İlk açılış yavaş bağlantıda zaman alabilir.
- Kart Modu aynı anda tek kart izler.

# 11. Çalıştırma

```
npm install            # yalnızca test ve üretim betikleri için
npm start              # http://localhost:8080
npm run https          # yerel ağda https (telefonla deneme), QR kod yazdırır
npm test               # birim testleri
npm run build:fixtures # sahte kamera videoları
npm run test:e2e       # uçtan uca testler
```

Uygulama statik dosyalardan oluştuğu için herhangi bir statik barındırma hizmetinde (örneğin GitHub Pages) yayımlanabilir.

# Kaynakça

Asish, S. M., Kulshreshth, A. K., & Borst, C. W. (2022). User identification utilizing minimal eye-gaze features in virtual reality applications. *Virtual Worlds, 1*(1), 42–61. https://doi.org/10.3390/virtualworlds1010004

David-John, B., Hosfelt, D., Butler, K., & Jain, E. (2021). A privacy-preserving approach to streaming eye-tracking data. *IEEE Transactions on Visualization and Computer Graphics, 27*(5), 2555–2565. https://doi.org/10.1109/tvcg.2021.3067787

Guo, H., Dai, H.-N., Luo, X., Xu, G., He, F., & Zheng, Z. (2025). An empirical study on Meta virtual reality applications: Security and privacy perspectives. *IEEE Transactions on Software Engineering, 51*(5), 1437–1454. https://doi.org/10.1109/tse.2025.3553283

Kröger, J. L., Lutz, O. H.-M., & Müller, F. (2020). What does your gaze reveal about you? On the privacy implications of eye tracking. *Privacy and identity management. Data for better living: AI and privacy* içinde (ss. 226–241). Springer. https://doi.org/10.1007/978-3-030-42504-3_15

Meng, Y., Huo, Y., Zhan, Y., Zhou, L., Ma, L., Chen, G., Pei, Q., & Zhu, H. (2026). Vetting privacy policies in virtual reality platforms with longitudinal analysis. *IEEE Transactions on Networking, 34*, 1254–1269. https://doi.org/10.1109/ton.2025.3618730

Meng, Y., Zhan, Y., Li, J., Du, S., Zhu, H., & Shen, X. (2024). De-anonymizing avatars in virtual reality: Attacks and countermeasures. *IEEE Transactions on Mobile Computing, 23*(12), 13342–13357. https://doi.org/10.1109/tmc.2024.3426046

Miller, M. R., Herrera, F., Jun, H., Landay, J. A., & Bailenson, J. N. (2020). Personal identifiability of user tracking data during observation of 360-degree VR video. *Scientific Reports, 10*, Article 17404. https://doi.org/10.1038/s41598-020-74486-y

Nair, V., Guo, W., Mattern, J., Wang, R., O'Brien, J. F., Rosenberg, L., & Song, D. (2023). Unique identification of 50,000+ virtual reality users from head & hand motion data. *Proceedings of the 32nd USENIX Security Symposium* içinde (ss. 895–910). USENIX Association.

Nair, V., Munilla-Garrido, G., & Song, D. (2023). Going incognito in the metaverse: Achieving theoretically optimal privacy-usability tradeoffs in VR. *Proceedings of the 36th Annual ACM Symposium on User Interface Software and Technology* içinde. ACM. https://doi.org/10.1145/3586183.3606754

Yuen, H. K. (t.y.). *MindAR: Web augmented reality for image tracking and face tracking* (Sürüm 1.2.5) [Bilgisayar yazılımı]. https://github.com/hiukim/mind-ar-js
