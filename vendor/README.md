# Üçüncü taraf kitaplıklar

Bu klasördeki dosyalar ilgili projelerin dağıtım dosyalarıdır ve kendi lisanslarına tabidir.

| Klasör | Proje | Sürüm | Lisans | Kaynak |
|---|---|---|---|---|
| `three/` | three.js | 0.149.0 | MIT | https://github.com/mrdoob/three.js |
| `mindar/` | MindAR (mind-ar-js) | 1.2.5 | MIT | https://github.com/hiukim/mind-ar-js |
| `mediapipe/wasm/` | MediaPipe Tasks Vision | 0.10.9 | Apache 2.0 | https://github.com/google-ai-edge/mediapipe |
| `mediapipe/face_landmarker.task` | MediaPipe Face Landmarker modeli (float16, v1) | 1 | Apache 2.0 | https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker |

## Yapılan değişiklik

`mindar/controller-d1-OMKPY.js` dosyasında, MediaPipe çalışma dosyalarının ve yüz modelinin indirildiği iki dış adres
(`cdn.jsdelivr.net` ve `storage.googleapis.com`) bu klasördeki yerel kopyalara yönlendirilmiştir. Değişen satırlar
`MahremAR: yerel kopya` açıklamasıyla işaretlidir. Başka değişiklik yapılmamıştır.
