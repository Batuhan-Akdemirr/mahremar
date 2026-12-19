---
title: "MahremAR Kullanım Kılavuzu"
subtitle: "Sürüm 1.0"
author: "Batuhan Akdemir"
lang: tr
---

# 1. MahremAR nedir?

MahremAR, sanal gerçeklik (VR) başlıklarının çalışırken topladığı veriyi artırılmış gerçeklikle görünür kılan bir web uygulamasıdır. Kurulum gerektirmez; telefonun ya da bilgisayarın tarayıcısında açılır. İki modu vardır:

- **Ayna Modu:** Ön kamerayla yüzünüze sanal bir VR başlığı takar, baş hareketinizin nasıl ölçüldüğünü canlı gösterir ve 10 saniyelik kayıttan bir "hareket imzası" üretir.
- **Kart Modu:** Dört AR kartını kameraya gösterdiğinizde her kartın üzerinde üç adımlı bir 3B sahne belirir ve kısa bir soru sorulur.

Uygulama hiçbir veri toplamaz. Kamera görüntüsü ve ölçümler yalnızca cihazınızda işlenir, sunucuya gönderilmez, sayfa kapanınca silinir.

# 2. Gereksinimler

| Gereksinim | Ayrıntı |
|---|---|
| Cihaz | Kameralı telefon, tablet ya da bilgisayar |
| Tarayıcı | iPhone/iPad: Safari (iOS 16.4 ve sonrası) · Android: Chrome · Bilgisayar: Chrome, Edge ya da Safari'nin güncel sürümü |
| Bağlantı | Sayfa `https` adresinden açılmalıdır (tarayıcılar kamerayı yalnızca güvenli bağlantıda açar) |
| Kart Modu için | Yazdırılmış AR kartları ya da kartların başka bir ekranda açılmış hâli (`mahremar-kartlar.pdf`) |

# 3. Başlarken

1. Uygulamanın adresini tarayıcıda açın. Karşılama sayfası görünür.
2. Sağ üstteki düğmeyle dili Türkçe ya da İngilizce yapabilirsiniz.
3. **Aynayı aç** ya da **Kartları tara** düğmesine dokunun.
4. Tarayıcı kamera izni istediğinde **İzin ver**'i seçin.

![Karşılama sayfası](../img/01-ana-sayfa.png){width=32%} ![Ayna Modu giriş ekranı](../img/02-ayna-giris.png){width=32%} ![Kart Modu giriş ekranı](../img/06-kart-giris.png){width=32%}

# 4. Ayna Modu

1. **Kamerayı aç**'a dokunun ve yüzünüzü kameraya gösterin. Sağ üstteki gösterge "İzleniyor" olduğunda sanal başlık yüzünüze oturur.
2. Alttaki panelde üç çubuk başınızın sağa-sola dönüşünü, yukarı-aşağı eğimini ve yana yatışını derece cinsinden gösterir. Grafik son sekiz saniyeyi çizer.
3. **Hız**, **Göz kırpma** ve **Ölçülen değer** kutuları anlık hareket hızını, sayılan göz kırpmalarını ve o ana kadar ölçülen toplam değer sayısını verir.
4. **10 sn kayıt başlat**'a dokunun ve başınızı doğal biçimde hareket ettirin. Kayıt bitince **hareket imzanız** açılır: yedi ölçü ve bu ölçülerden üretilen halka biçiminde bir desen.
5. **İkinci kaydı al**'a dokunup kaydı yineleyin ya da telefonu bir arkadaşınıza verin. Uygulama iki imzayı karşılaştırır ve bir benzerlik puanı gösterir.
6. **Kartı indir** imzayı PNG olarak kaydeder. **Kayıtları sil** her şeyi temizler.
7. **Başlığı gizle** düğmesi sanal başlığı kapatıp açar.

![Canlı ölçüm paneli](../img/03-ayna-canli.png){width=23%} ![Kayıt sırasında](../img/04-ayna-kayit.png){width=23%} ![Hareket imzası](../img/05-imza-karti.png){width=23%} ![İki kaydın karşılaştırması](../img/05b-karsilastirma.png){width=23%}

> Benzerlik puanı bir kimlik doğrulama sonucu değildir. Amacı, birkaç saniyelik hareketin ve yüz oranlarının bile kişiye özgü olabildiğini göstermektir.

# 5. Kart Modu

1. Kartları yazdırın (`mahremar-kartlar.pdf`) ya da başka bir ekranda açın.
2. **Kamerayı aç**'a dokunun ve bir kartı kameraya gösterin. Kartın tamamı görünmeli, kart düz durmalıdır.
3. Kart tanındığında üzerinde 3B sahne belirir ve alt bölümde kartın sayfası açılır.
4. Üç adımı sırayla izleyin: **Toplanan** (hangi veri ölçülüyor), **Çıkarılan** (bu veriden ne anlaşılabiliyor), **Korunma** (ne yapılabilir). Adımlar arasında düğmelerle ya da sekmelere dokunarak geçebilirsiniz.
5. Sahneye dokunursanız canlandırma hızlanır.
6. **Soruya geç**'e dokunup soruyu yanıtlayın. Doğru yanıt ve kısa açıklama gösterilir.
7. **Sıradaki kart**'a dokunun ve yeni kartı gösterin. Sağ üstteki dört nokta ilerlemenizi gösterir. Dört kart tamamlanınca özet ekranı açılır.

![Göz İzleme kartı](../img/07-kart-2-goz.png){width=23%} ![Avatar kartı](../img/07-kart-3-avatar.png){width=23%} ![Soru ekranı](../img/08-soru.png){width=23%} ![Özet](../img/10-ozet.png){width=23%}

Kart kameradan çıksa bile açık olan sayfa kapanmaz; okumaya devam edebilirsiniz.

## Kamerasız gösterim

Kartınız ya da kameranız yoksa giriş ekranında **Kamerasız göster**'i seçin. Aynı sahneler ekranda döner bir kartın üzerinde gösterilir; üstteki düğmelerle kart seçebilir, parmağınızla ya da fareyle kartı çevirebilirsiniz.

![Kamerasız gösterim](../img/09-kamerasiz.png){width=28%} ![Geniş ekranda kamerasız gösterim](../img/11-kamerasiz-genis.png){width=62%}

# 6. Sorun giderme

| Belirti | Çözüm |
|---|---|
| "Kamera izni verilmedi" | Adres çubuğundaki kamera simgesinden siteye izin verin ve sayfayı yenileyin. iPhone'da Ayarlar > Safari > Kamera bölümünden de izin verilebilir. |
| "Güvenli (https) bağlantı" uyarısı | Sayfayı `https://` ile başlayan adresinden açın. |
| "Kamera başka bir uygulama tarafından kullanılıyor" | Görüntülü görüşme ve kamera uygulamalarını kapatıp **Yeniden dene**'ye dokunun. |
| Kart tanınmıyor | Kartın tamamını çerçeveye alın, 20–40 cm uzaklıktan düz tutun, ışığı artırın, ekrandan gösteriyorsanız parlaklığı yükseltin ve yansımayı azaltın. |
| Başlık yüze oturmuyor | Yüzünüz iyi aydınlatılmış olsun, kameraya dönük durun, gözlük yansıması varsa açıyı değiştirin. |
| Görüntü takılıyor | Diğer sekmeleri kapatın. Eski cihazlarda izleme modeli yavaş çalışabilir. |
| Hiçbiri işe yaramadı | Kart Modu'nda **Kamerasız göster** her cihazda çalışır. |

# 7. Gizlilik

- Kamera görüntüsü cihazdan çıkmaz; uygulama hiçbir sunucuya veri göndermez.
- Uygulama çerez kullanmaz. Yalnızca seçtiğiniz dil tarayıcıda saklanır.
- Hareket kayıtlarının ham örnekleri saklanmaz; yalnızca özet ölçüler sayfa açıkken bellekte tutulur ve sayfa kapanınca silinir.
- İzleme modeli ve tüm kitaplıklar uygulamayla birlikte gelir; dış adreslerden dosya yüklenmez.

# 8. Sık sorulan sorular

**Benzerlik puanı neden bazen yanılıyor?** Uygulama, on saniyelik kayıttan çıkarılan yedi hareket ölçüsü ile beş yüz oranını karşılaştıran basit bir yöntem kullanır. Araştırmalardaki modeller çok daha fazla veriyle eğitilir.

**Uygulama internet olmadan çalışır mı?** Sayfa bir kez yüklendikten sonra izleme için internet gerekmez; tüm dosyalar uygulamanın içindedir.

**Kartları kendi yazıcımda farklı boyutta basabilir miyim?** Evet. Kart oranı korunduğu sürece boyut önemli değildir.
