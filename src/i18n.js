// Türkçe / İngilizce arayüz metinleri.
const STR = {
  tr: {
    "app.tagline": "VR başlığı senin hakkında ne görüyor?",
    "app.lead": "Sanal gerçeklik başlıkları çalışabilmek için bedenini sürekli ölçer. MahremAR bu görünmeyen veriyi artırılmış gerçeklikle gözünün önüne getirir.",
    "nav.home": "Ana sayfa", "nav.lang": "English", "nav.back": "Geri",
    "home.mirror.title": "Ayna Modu", "home.mirror.desc": "Ön kamerayla yüzüne sanal bir VR başlığı tak. Baş hareketinin nasıl ölçüldüğünü canlı izle, kendi hareket imzanı çıkar.",
    "home.mirror.cta": "Aynayı aç", "home.mirror.badge": "Yüz izleme",
    "home.cards.title": "Kart Modu", "home.cards.desc": "Dört AR kartını kameraya göster. Her kart bir veri türünü üç katmanda anlatır: ne toplanıyor, ne çıkarılabiliyor, nasıl korunur.",
    "home.cards.cta": "Kartları tara", "home.cards.badge": "Görüntü izleme",
    "home.cards.get": "Kartları indir (PDF)", "home.cards.demo": "Kartım yok, kamerasız göster",
    "home.privacy.title": "Bu uygulama ne toplar?",
    "home.privacy.body": "Hiçbir şey. Kamera görüntüsü ve tüm ölçümler yalnızca bu cihazda işlenir, hiçbir sunucuya gönderilmez ve sayfa kapanınca silinir. Uygulama çerez kullanmaz, dışarıdan dosya yüklemez.",
    "home.how.title": "Nasıl kullanılır?",
    "home.how.1": "Telefonunda ya da kameralı bir bilgisayarda bir mod seç.", "home.how.2": "Tarayıcı kamera izni isteyince izin ver.", "home.how.3": "Ayna modunda yüzünü, kart modunda AR kartını kameraya göster.",
    "home.about.title": "Proje hakkında",
    "home.about.body": "MahremAR, Tokat Gaziosmanpaşa Üniversitesi Sanal Gerçeklik dersi dönem projesi olarak geliştirilmiştir. İçerik, sanal gerçeklikte kullanıcı verisinin güvenliği üzerine yapılan literatür çalışmasına dayanır.",
    "home.sources": "Kaynaklar", "home.docs": "Kullanım kılavuzu", "home.made": "MindAR ve three.js ile geliştirildi.",
    "cam.starting": "Kamera açılıyor…", "cam.loading": "İzleme modeli yükleniyor…",
    "err.title": "Kamera açılamadı",
    "err.denied": "Kamera izni verilmedi. Tarayıcının adres çubuğundaki kamera simgesinden bu siteye izin verip sayfayı yenile.",
    "err.nocamera": "Bu cihazda kullanılabilir bir kamera bulunamadı.",
    "err.busy": "Kamera başka bir uygulama tarafından kullanılıyor. O uygulamayı kapatıp yeniden dene.",
    "err.insecure": "Tarayıcılar kamerayı yalnızca güvenli (https) bağlantıda açar. Sayfayı https adresinden aç.",
    "err.unsupported": "Bu tarayıcı kamera erişimini desteklemiyor. iPhone'da Safari, Android'de Chrome kullan.",
    "err.unknown": "Beklenmeyen bir sorun oluştu. Sayfayı yenileyip yeniden dene.",
    "err.retry": "Yeniden dene", "err.demo": "Kamerasız göster",
    "mirror.title": "Ayna Modu",
    "mirror.intro.title": "Başlığı tak",
    "mirror.intro.body": "Yüzünü kameraya göster. Sanal başlık yüzüne oturduğunda, gerçek bir VR başlığının ölçtüğü baş hareketlerini canlı göreceksin.",
    "mirror.intro.privacy": "Görüntün bu cihazdan çıkmaz.",
    "mirror.intro.start": "Kamerayı aç",
    "mirror.noface": "Yüzünü kameraya göster", "mirror.tracking": "İzleniyor",
    "mirror.yaw": "Sağa-sola", "mirror.pitch": "Yukarı-aşağı", "mirror.roll": "Yana eğim",
    "mirror.speed": "Hız", "mirror.blinks": "Göz kırpma", "mirror.values": "Ölçülen değer",
    "mirror.local": "Cihazda işleniyor · 0 bayt gönderildi",
    "mirror.record": "10 sn kayıt başlat", "mirror.recording": "Kaydediliyor… başını doğal biçimde hareket ettir",
    "mirror.cancel": "Vazgeç", "mirror.lost": "Yüz kayboldu, kayıt durdu. Yeniden dene.",
    "mirror.headset.on": "Başlığı gizle", "mirror.headset.off": "Başlığı göster",
    "sig.title": "Hareket imzan", "sig.subtitle": "{s} saniyede {n} ölçüm toplandı",
    "sig.rangeYaw": "Sağa-sola açıklık", "sig.rangePitch": "Yukarı-aşağı açıklık", "sig.rangeRoll": "Yana eğim açıklığı",
    "sig.meanSpeed": "Ortalama hız", "sig.tempo": "Tempo", "sig.blinkRate": "Göz kırpma", "sig.yawShare": "Sağa-sola payı",
    "sig.unit.deg": "°", "sig.unit.dps": "°/sn", "sig.unit.hz": "Hz", "sig.unit.bpm": "/dk", "sig.unit.pct": "%",
    "sig.slotA": "Kayıt A", "sig.slotB": "Kayıt B",
    "sig.explain": "Bu desen, yalnızca birkaç saniyelik baş hareketinden ve yüz oranlarından üretildi. Gerçek VR başlıkları aynı türden veriyi saatlerce, çok daha ayrıntılı toplar.",
    "sig.again": "İkinci kaydı al", "sig.compare.hint": "İkinci bir kayıt al: yine sen dene ya da telefonu bir arkadaşına ver. İki imza karşılaştırılacak.",
    "sig.save": "Kartı indir", "sig.clear": "Kayıtları sil", "sig.close": "Kapat",
    "cmp.title": "Aynı kişi mi?", "cmp.score": "Benzerlik",
    "cmp.same": "Büyük olasılıkla aynı kişi", "cmp.unsure": "Emin değilim", "cmp.different": "Büyük olasılıkla farklı kişiler",
    "cmp.motion": "Hareket biçimi", "cmp.shape": "Yüz oranları",
    "cmp.note": "Bu basit bir gösterimdir, bir kimlik doğrulama sistemi değildir. Araştırmalarda 100 saniyelik VR hareket verisiyle 55.541 kişi arasından doğru kişi %94 oranında bulunmuştur (Nair vd., 2023).",
    "cmp.cleared": "Kayıtlar silindi",
    "cards.title": "Kart Modu", "cards.scan": "Bir AR kartını kameraya göster", "cards.scan.sub": "Kartı düz tut, tamamı görünsün",
    "cards.intro.title": "Kartları tara", "cards.intro.body": "Dört AR kartından birini kameraya göster. Kartın üzerinde beliren sahneyi üç adımda keşfet ve soruyu yanıtla.",
    "cards.intro.start": "Kamerayı aç", "cards.intro.demo": "Kamerasız göster", "cards.intro.get": "Kartları indir (PDF)",
    "cards.next": "İleri", "cards.prev": "Geri", "cards.toquiz": "Soruya geç", "cards.done": "Tamamlandı",
    "cards.correct": "Doğru!", "cards.wrong": "Doğru yanıt:", "cards.nextcard": "Sıradaki kart", "cards.progress": "{n} / {total} kart",
    "cards.tap": "Sahneye dokun", "cards.demo.badge": "Kamerasız gösterim", "cards.demo.pick": "Kart seç",
    "cards.summary.title": "Dört kart da tamam", "cards.summary.score": "{n} / {total} doğru",
    "cards.summary.body": "VR'de üretilen veri kişiyi ayırt edebiliyor, hakkında çıkarım yapmaya izin veriyor; korunma yolları ise henüz yaygın değil. Sıra sende: kendi hareket imzana bak.",
    "cards.summary.mirror": "Ayna modu", "cards.summary.restart": "Baştan başla", "cards.summary.sources": "Kaynaklar",
  },
  en: {
    "app.tagline": "What does a VR headset see about you?",
    "app.lead": "Virtual reality headsets measure your body all the time in order to work. MahremAR uses augmented reality to make that invisible data visible.",
    "nav.home": "Home", "nav.lang": "Türkçe", "nav.back": "Back",
    "home.mirror.title": "Mirror Mode", "home.mirror.desc": "Put a virtual VR headset on your face with the front camera. Watch how your head motion is measured live and build your own motion signature.",
    "home.mirror.cta": "Open the mirror", "home.mirror.badge": "Face tracking",
    "home.cards.title": "Card Mode", "home.cards.desc": "Show the four AR cards to the camera. Each card explains one data type in three layers: what is collected, what can be inferred, how to protect it.",
    "home.cards.cta": "Scan the cards", "home.cards.badge": "Image tracking",
    "home.cards.get": "Download the cards (PDF)", "home.cards.demo": "No cards, show without camera",
    "home.privacy.title": "What does this app collect?",
    "home.privacy.body": "Nothing. The camera image and all measurements are processed only on this device, never sent to any server, and discarded when the page closes. The app uses no cookies and loads no external files.",
    "home.how.title": "How to use it",
    "home.how.1": "Pick a mode on your phone or on a computer with a camera.", "home.how.2": "Allow camera access when the browser asks.", "home.how.3": "Show your face in Mirror Mode, or an AR card in Card Mode.",
    "home.about.title": "About the project",
    "home.about.body": "MahremAR was developed as a term project for the Virtual Reality course at Tokat Gaziosmanpaşa University. Its content is based on a literature study on the security of user data in virtual reality.",
    "home.sources": "Sources", "home.docs": "User guide", "home.made": "Built with MindAR and three.js.",
    "cam.starting": "Starting the camera…", "cam.loading": "Loading the tracking model…",
    "err.title": "The camera could not be started",
    "err.denied": "Camera permission was not granted. Allow this site from the camera icon in the address bar and reload the page.",
    "err.nocamera": "No usable camera was found on this device.",
    "err.busy": "The camera is in use by another application. Close it and try again.",
    "err.insecure": "Browsers open the camera only on a secure (https) connection. Open the page from its https address.",
    "err.unsupported": "This browser does not support camera access. Use Safari on iPhone or Chrome on Android.",
    "err.unknown": "Something unexpected went wrong. Reload the page and try again.",
    "err.retry": "Try again", "err.demo": "Show without camera",
    "mirror.title": "Mirror Mode",
    "mirror.intro.title": "Put the headset on",
    "mirror.intro.body": "Show your face to the camera. Once the virtual headset sits on your face you will see, live, the head movements a real VR headset measures.",
    "mirror.intro.privacy": "Your image never leaves this device.",
    "mirror.intro.start": "Open the camera",
    "mirror.noface": "Show your face to the camera", "mirror.tracking": "Tracking",
    "mirror.yaw": "Left-right", "mirror.pitch": "Up-down", "mirror.roll": "Tilt",
    "mirror.speed": "Speed", "mirror.blinks": "Blinks", "mirror.values": "Values measured",
    "mirror.local": "Processed on device · 0 bytes sent",
    "mirror.record": "Record 10 s", "mirror.recording": "Recording… move your head naturally",
    "mirror.cancel": "Cancel", "mirror.lost": "Face lost, recording stopped. Try again.",
    "mirror.headset.on": "Hide headset", "mirror.headset.off": "Show headset",
    "sig.title": "Your motion signature", "sig.subtitle": "{n} measurements collected in {s} seconds",
    "sig.rangeYaw": "Left-right range", "sig.rangePitch": "Up-down range", "sig.rangeRoll": "Tilt range",
    "sig.meanSpeed": "Mean speed", "sig.tempo": "Tempo", "sig.blinkRate": "Blinks", "sig.yawShare": "Left-right share",
    "sig.unit.deg": "°", "sig.unit.dps": "°/s", "sig.unit.hz": "Hz", "sig.unit.bpm": "/min", "sig.unit.pct": "%",
    "sig.slotA": "Recording A", "sig.slotB": "Recording B",
    "sig.explain": "This pattern was produced from only a few seconds of head motion and face proportions. Real VR headsets collect the same kind of data for hours, in far more detail.",
    "sig.again": "Take a second recording", "sig.compare.hint": "Take a second recording: try again yourself or hand the phone to a friend. The two signatures will be compared.",
    "sig.save": "Download card", "sig.clear": "Delete recordings", "sig.close": "Close",
    "cmp.title": "Same person?", "cmp.score": "Similarity",
    "cmp.same": "Most likely the same person", "cmp.unsure": "Not sure", "cmp.different": "Most likely different people",
    "cmp.motion": "Movement style", "cmp.shape": "Face proportions",
    "cmp.note": "This is a simple demonstration, not an authentication system. In research, the right person was found among 55,541 people 94% of the time from 100 seconds of VR motion data (Nair et al., 2023).",
    "cmp.cleared": "Recordings deleted",
    "cards.title": "Card Mode", "cards.scan": "Show an AR card to the camera", "cards.scan.sub": "Hold the card flat with all of it in view",
    "cards.intro.title": "Scan the cards", "cards.intro.body": "Show one of the four AR cards to the camera. Explore the scene that appears on the card in three steps and answer the question.",
    "cards.intro.start": "Open the camera", "cards.intro.demo": "Show without camera", "cards.intro.get": "Download the cards (PDF)",
    "cards.next": "Next", "cards.prev": "Back", "cards.toquiz": "Go to the question", "cards.done": "Completed",
    "cards.correct": "Correct!", "cards.wrong": "Correct answer:", "cards.nextcard": "Next card", "cards.progress": "{n} / {total} cards",
    "cards.tap": "Tap the scene", "cards.demo.badge": "Camera-free preview", "cards.demo.pick": "Pick a card",
    "cards.summary.title": "All four cards done", "cards.summary.score": "{n} / {total} correct",
    "cards.summary.body": "Data produced in VR can single a person out and allows inferences about them, while protections are not yet widespread. Your turn: look at your own motion signature.",
    "cards.summary.mirror": "Mirror Mode", "cards.summary.restart": "Start over", "cards.summary.sources": "Sources",
  },
};

let lang = "tr";
try {
  const q = new URLSearchParams(location.search).get("lang");
  const saved = localStorage.getItem("mahremar.lang");
  const pick = q || saved || ((navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en");
  lang = pick === "en" ? "en" : "tr";
} catch { /* depolama kapalı olabilir */ }

export const getLang = () => lang;

/** Anahtara karşılık gelen metni döndürür; {n} gibi yer tutucuları doldurur. */
export function t(key, vars) {
  let s = STR[lang][key] ?? STR.tr[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** { tr, en } biçimindeki içerik nesnesinden geçerli dili seçer. */
export const L = (obj) => (obj ? obj[lang] ?? obj.tr : "");

/** Sayıyı geçerli dile göre biçimler. */
export const num = (v, digits = 0) => Number(v).toLocaleString(lang === "tr" ? "tr-TR" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** data-i18n özniteliği taşıyan öğeleri çevirir. */
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
}

export function toggleLang() {
  lang = lang === "tr" ? "en" : "tr";
  try { localStorage.setItem("mahremar.lang", lang); } catch { /* yok say */ }
  const u = new URL(location.href);
  u.searchParams.delete("lang");
  location.replace(u.toString());
}

/** Dil düğmesini bağlar. */
export function bindLangButton(btn) {
  if (!btn) return;
  btn.textContent = t("nav.lang");
  btn.addEventListener("click", toggleLang);
}
