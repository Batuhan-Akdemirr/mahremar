// Kart modunun içeriği: dört kart, her kartta üç katman ve bir soru.
// Sayısal bilgiler vize bildirisinde atıf yapılan yayınlardan alınmıştır (bkz. docs/teknik-rapor).

export const CARDS = [
  {
    id: "hareket",
    color: "#22d3ee",
    title: { tr: "Hareket Verisi", en: "Motion Data" },
    tagline: { tr: "Baş ve el hareketi", en: "Head and hand motion" },
    steps: [
      {
        tr: "Başlık, görüntüyü bakış açına göre çizebilmek için başının ve ellerinin konumunu saniyede onlarca kez ölçer. Bu ölçüm olmadan VR çalışmaz.",
        en: "To draw the image from your point of view, the headset measures the position of your head and hands dozens of times per second. VR cannot work without it.",
      },
      {
        tr: "55.541 oyuncunun kayıtlarıyla eğitilen bir model, 100 saniyelik baş ve el hareketinden kişiyi %94 doğrulukla ayırt etti (Nair vd., 2023). Aynı veriden boy ve kol açıklığı gibi ölçüler de çıkarılabiliyor.",
        en: "A model trained on recordings of 55,541 players singled out a person with 94% accuracy from 100 seconds of head and hand motion (Nair et al., 2023). Height and wingspan can be inferred from the same data.",
      },
      {
        tr: "Hareket verisine ölçülü gürültü ekleyen \"gizli mod\" yaklaşımı, uygulama çalışmaya devam ederken ayırt edilmeyi zorlaştırır (Nair vd., 2023).",
        en: "An \"incognito mode\" that adds calibrated noise to motion data makes you harder to single out while the app keeps working (Nair et al., 2023).",
      },
    ],
    quiz: {
      q: { tr: "Bir kullanıcıyı on binlerce kişi arasından ayırt etmek için ne kadar hareket verisi yeterli oldu?", en: "How much motion data was enough to single out one user among tens of thousands?" },
      options: [
        { tr: "Yaklaşık 100 saniye", en: "About 100 seconds" },
        { tr: "Yaklaşık 10 saat", en: "About 10 hours" },
        { tr: "En az bir ay", en: "At least a month" },
      ],
      answer: 0,
      why: { tr: "100 saniyelik kayıt %94, 10 saniyelik kayıt bile %73 doğruluk verdi.", en: "100 seconds gave 94% accuracy; even 10 seconds gave 73%." },
    },
  },
  {
    id: "goz",
    color: "#fbbf24",
    title: { tr: "Göz İzleme", en: "Eye Tracking" },
    tagline: { tr: "Bakış ve göz bebeği", en: "Gaze and pupil" },
    steps: [
      {
        tr: "Yeni başlıklar nereye baktığını, göz bebeğinin çapını ve göz kırpmanı ölçer. Bu bilgi, görüntüyü baktığın yerde keskinleştirmek için kullanılır.",
        en: "Newer headsets measure where you look, your pupil size and your blinks. This is used to sharpen the image where you are looking.",
      },
      {
        tr: "Bakış verisi yaş, cinsiyet, duygu durumu, ilgi alanları ve bazı sağlık göstergeleri hakkında ipucu taşır (Kröger vd., 2020). Altı basit bakış özelliğiyle %98'in üzerinde tanıma bildirilmiştir (Asish vd., 2022).",
        en: "Gaze data carries hints about age, gender, emotional state, interests and some health indicators (Kröger et al., 2020). Identification above 98% was reported with six simple gaze features (Asish et al., 2022).",
      },
      {
        tr: "Uygulamaya ham bakış akışı yerine yalnızca gereken bilgi verilir ve veriye gürültü eklenirse tanıma oranı %85'ten %30'a düşürülebiliyor (David-John vd., 2021).",
        en: "If apps receive only what they need instead of the raw gaze stream, and noise is added, identification can drop from 85% to 30% (David-John et al., 2021).",
      },
    ],
    quiz: {
      q: { tr: "Göz izleme verisinden aşağıdakilerden hangisi çıkarılabilir?", en: "Which of the following can be inferred from eye-tracking data?" },
      options: [
        { tr: "Yalnızca nereye bakıldığı", en: "Only where someone looks" },
        { tr: "Yaş, duygu durumu ve ilgi alanları gibi özellikler", en: "Attributes such as age, emotional state and interests" },
        { tr: "Hiçbir kişisel bilgi", en: "No personal information at all" },
      ],
      answer: 1,
      why: { tr: "Bakış örüntüleri, kişinin söylemediği pek çok özelliği açığa çıkarabilir.", en: "Gaze patterns can reveal many attributes a person never stated." },
    },
  },
  {
    id: "avatar",
    color: "#f472b6",
    title: { tr: "Avatar ve Beden", en: "Avatar and Body" },
    tagline: { tr: "Yürüyüş ve duruş", en: "Gait and posture" },
    steps: [
      {
        tr: "Sosyal VR'de bedenin bir avatara aktarılır: yürüyüşün, duruşun ve jestlerin diğer kullanıcılara canlı olarak gösterilir.",
        en: "In social VR your body drives an avatar: your gait, posture and gestures are shown live to other users.",
      },
      {
        tr: "Avatarın görünüşünü değiştirmek seni gizlemez. Bir çalışmada yalnızca avatarın yürüyüşü izlenerek kullanıcılar %92 oranında yeniden tanındı (Meng vd., 2024).",
        en: "Changing how your avatar looks does not hide you. In one study users were re-identified 92% of the time just by watching the avatar walk (Meng et al., 2024).",
      },
      {
        tr: "Hareket avatara aktarılırken hafifçe karartılırsa yürüyüş imzası bozulur ve tanıma zorlaşır (Meng vd., 2024).",
        en: "If motion is slightly obfuscated while it is rendered on the avatar, the gait signature breaks and re-identification gets harder (Meng et al., 2024).",
      },
    ],
    quiz: {
      q: { tr: "Avatarını değiştirmek seni tanınmaz yapar mı?", en: "Does changing your avatar make you unrecognisable?" },
      options: [
        { tr: "Evet, tamamen", en: "Yes, completely" },
        { tr: "Hayır, hareket biçimin seni ele verebilir", en: "No, the way you move can give you away" },
        { tr: "Yalnızca mikrofon kapalıysa", en: "Only if the microphone is off" },
      ],
      answer: 1,
      why: { tr: "Görünüş değişse de yürüyüş ve jestler aynı kalır.", en: "The look changes, but gait and gestures stay the same." },
    },
  },
  {
    id: "uygulama",
    color: "#4ade80",
    title: { tr: "Uygulamalar", en: "Applications" },
    tagline: { tr: "İzinler ve politikalar", en: "Permissions and policies" },
    steps: [
      {
        tr: "VR uygulamaları hareket ve bakışın yanında ses, ortam taraması, cihaz kimliği ve kullanım alışkanlıklarını da toplayabilir.",
        en: "Besides motion and gaze, VR apps can also collect audio, room scans, device identifiers and usage habits.",
      },
      {
        tr: "900 popüler VR uygulamasını inceleyen bir çalışma, toplanan veri ile gizlilik politikasında yazanlar arasında tutarsızlıklar buldu (Guo vd., 2025). 11.923 politikayı inceleyen başka bir çalışma ciddi eksikler saptadı (Meng vd., 2026).",
        en: "A study of 900 popular VR apps found inconsistencies between the data collected and what privacy policies state (Guo et al., 2025). Another study of 11,923 policies found serious gaps (Meng et al., 2026).",
      },
      {
        tr: "İzinleri denetle, kullanmadığın sensörleri kapat, politikayı oku. KVKK'ya göre verinin işlenip işlenmediğini öğrenme ve bilgi isteme hakkın var.",
        en: "Review permissions, switch off sensors you do not use, read the policy. Data protection law gives you the right to learn whether your data is processed and to request information.",
      },
    ],
    quiz: {
      q: { tr: "Bir uygulamanın gizlilik politikası, gerçekte topladığı veriyi her zaman doğru anlatır mı?", en: "Does an app's privacy policy always describe the data it actually collects?" },
      options: [
        { tr: "Evet, her zaman", en: "Yes, always" },
        { tr: "Hayır, araştırmalar tutarsızlıklar buldu", en: "No, studies found inconsistencies" },
        { tr: "Politikası olmayan uygulama yoktur", en: "Every app has a policy" },
      ],
      answer: 1,
      why: { tr: "Politikada yazan ile uygulamanın davranışı her zaman örtüşmüyor.", en: "What the policy says and what the app does do not always match." },
    },
  },
];

export const STEP_LABELS = [
  { tr: "Toplanan", en: "Collected" },
  { tr: "Çıkarılan", en: "Inferred" },
  { tr: "Korunma", en: "Protection" },
];

export const SOURCES = [
  "Asish, S. M., Kulshreshth, A. K., & Borst, C. W. (2022). Virtual Worlds, 1(1), 42–61. https://doi.org/10.3390/virtualworlds1010004",
  "David-John, B., Hosfelt, D., Butler, K., & Jain, E. (2021). IEEE TVCG, 27(5), 2555–2565. https://doi.org/10.1109/tvcg.2021.3067787",
  "Guo, H., Dai, H.-N., Luo, X., Xu, G., He, F., & Zheng, Z. (2025). IEEE TSE, 51(5), 1437–1454. https://doi.org/10.1109/tse.2025.3553283",
  "Kröger, J. L., Lutz, O. H.-M., & Müller, F. (2020). Privacy and Identity Management, 226–241. https://doi.org/10.1007/978-3-030-42504-3_15",
  "Meng, Y., Zhan, Y., Li, J., Du, S., Zhu, H., & Shen, X. (2024). IEEE TMC, 23(12), 13342–13357. https://doi.org/10.1109/tmc.2024.3426046",
  "Meng, Y., Huo, Y., Zhan, Y., et al. (2026). IEEE Transactions on Networking, 34, 1254–1269. https://doi.org/10.1109/ton.2025.3618730",
  "Miller, M. R., Herrera, F., Jun, H., Landay, J. A., & Bailenson, J. N. (2020). Scientific Reports, 10, 17404. https://doi.org/10.1038/s41598-020-74486-y",
  "Nair, V., Guo, W., Mattern, J., Wang, R., O'Brien, J. F., Rosenberg, L., & Song, D. (2023). USENIX Security '23, 895–910.",
  "Nair, V., Munilla-Garrido, G., & Song, D. (2023). ACM UIST '23. https://doi.org/10.1145/3586183.3606754",
];
