// Hareket imzası: saf fonksiyonlar. DOM'a ve three.js'e bağımlı değildir, Node'da test edilir.
//
// Bir örnek (sample): { t, yaw, pitch, roll, blink }
//   t      : milisaniye cinsinden zaman damgası
//   yaw    : başın sağa-sola dönüşü (derece)
//   pitch  : başın yukarı-aşağı eğimi (derece)
//   roll   : başın omuza doğru yatışı (derece)
//   blink  : göz kapanma düzeyi, 0 (açık) – 1 (kapalı)

const RAD2DEG = 180 / Math.PI;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * 4x4 dönüşüm matrisinden (satır öncelikli 16 eleman) baş açılarını çıkarır.
 * Ölçek içeren matrislerde de çalışır: eksen vektörleri önce normalize edilir.
 * @param {ArrayLike<number>} m
 * @returns {{yaw:number,pitch:number,roll:number}} derece
 */
export function eulerFromMatrix(m) {
  const sx = Math.hypot(m[0], m[4], m[8]) || 1;
  const sy = Math.hypot(m[1], m[5], m[9]) || 1;
  const sz = Math.hypot(m[2], m[6], m[10]) || 1;
  const m13 = m[2] / sz, m23 = m[6] / sz, m33 = m[10] / sz;
  const m21 = m[4] / sx, m22 = m[5] / sy;
  const m11 = m[0] / sx, m31 = m[8] / sx;
  const pitch = Math.asin(-clamp(m23, -1, 1));
  let yaw, roll;
  if (Math.abs(m23) < 0.9999999) {
    yaw = Math.atan2(m13, m33);
    roll = Math.atan2(m21, m22);
  } else {
    yaw = Math.atan2(-m31, m11);
    roll = 0;
  }
  return { yaw: yaw * RAD2DEG, pitch: pitch * RAD2DEG, roll: roll * RAD2DEG };
}

/** İki nokta arasındaki uzaklık. */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * Yüz oranları: yüz ağından alınan, ölçekten bağımsız beş oran.
 * VR'de boy ve kol açıklığı gibi beden ölçülerinin telemetriden çıkarılabilmesinin yüzdeki karşılığıdır.
 * @param {ArrayLike<ArrayLike<number>>} lm MediaPipe yüz ağı noktaları (en az 455 nokta)
 * @returns {number[]|null}
 */
export function faceRatios(lm) {
  if (!lm || lm.length < 455) return null;
  const faceW = dist(lm[234], lm[454]);
  const faceH = dist(lm[10], lm[152]);
  if (!(faceW > 0) || !(faceH > 0)) return null;
  return [
    dist(lm[33], lm[263]) / faceW,   // dış göz köşeleri arası
    dist(lm[133], lm[362]) / faceW,  // iç göz köşeleri arası
    dist(lm[168], lm[2]) / faceH,    // burun uzunluğu
    dist(lm[61], lm[291]) / faceW,   // ağız genişliği
    faceH / faceW,                   // yüz boyu / eni
  ];
}

const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const range = (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0);

/** Göz kırpma sayısı: histerezisli eşik (0,5 üstü kapalı, 0,3 altı açık). */
export function countBlinks(samples) {
  let closed = false, n = 0;
  for (const s of samples) {
    const b = s.blink ?? 0;
    if (!closed && b > 0.5) { closed = true; n++; }
    else if (closed && b < 0.3) closed = false;
  }
  return n;
}

/**
 * Bir kayıttan özet öznitelikleri hesaplar.
 * @param {Array<{t:number,yaw:number,pitch:number,roll:number,blink?:number}>} samples
 * @param {number[]|null} [ratios] faceRatios çıktısı (kayıt boyunca ortalaması)
 */
export function computeFeatures(samples, ratios = null) {
  const n = samples.length;
  const empty = {
    sampleCount: n, valueCount: n * 4, duration: 0, rate: 0,
    rangeYaw: 0, rangePitch: 0, rangeRoll: 0, meanSpeed: 0, peakSpeed: 0,
    tempo: 0, smoothness: 0, yawShare: 0, blinkRate: 0, blinks: 0, ratios,
  };
  if (n < 3) return empty;
  const duration = (samples[n - 1].t - samples[0].t) / 1000;
  if (!(duration > 0)) return empty;

  const yaw = samples.map((s) => s.yaw), pitch = samples.map((s) => s.pitch), roll = samples.map((s) => s.roll);
  const speeds = [], vyaw = [];
  let pathYaw = 0, pathPitch = 0, pathRoll = 0;
  for (let i = 1; i < n; i++) {
    const dt = (samples[i].t - samples[i - 1].t) / 1000;
    if (!(dt > 0)) continue;
    const dy = yaw[i] - yaw[i - 1], dp = pitch[i] - pitch[i - 1], dr = roll[i] - roll[i - 1];
    speeds.push(Math.hypot(dy, dp, dr) / dt);
    vyaw.push(dy / dt);
    pathYaw += Math.abs(dy); pathPitch += Math.abs(dp); pathRoll += Math.abs(dr);
  }
  // Tempo: sağa-sola dönüş hızının yön değiştirme sıklığı (ölü bölgeyle titreşim elenir)
  let flips = 0, sign = 0;
  for (const v of vyaw) {
    const s = v > 8 ? 1 : v < -8 ? -1 : 0;
    if (s !== 0 && sign !== 0 && s !== sign) flips++;
    if (s !== 0) sign = s;
  }
  // Akıcılık: hız değişiminin ortalama hıza oranı (küçük değer = akıcı hareket)
  let jerk = 0;
  for (let i = 1; i < speeds.length; i++) jerk += Math.abs(speeds[i] - speeds[i - 1]);
  const meanSpeed = mean(speeds);
  const totalPath = pathYaw + pathPitch + pathRoll;
  const blinks = countBlinks(samples);

  return {
    sampleCount: n,
    valueCount: n * 4,
    duration,
    rate: (n - 1) / duration,
    rangeYaw: range(yaw),
    rangePitch: range(pitch),
    rangeRoll: range(roll),
    meanSpeed,
    peakSpeed: speeds.length ? Math.max(...speeds) : 0,
    tempo: flips / 2 / duration,
    smoothness: speeds.length > 1 && meanSpeed > 0 ? jerk / (speeds.length - 1) / meanSpeed : 0,
    yawShare: totalPath > 0 ? pathYaw / totalPath : 0,
    blinkRate: (blinks / duration) * 60,
    blinks,
    ratios,
  };
}

// Benzerlik hesabında kullanılan öznitelikler: [anahtar, ölçek, ağırlık]
// Ölçek, iki değer arasındaki farkın "belirgin" sayıldığı büyüklüktür.
export const MOTION_KEYS = [
  ["rangeYaw", 25, 1], ["rangePitch", 18, 1], ["rangeRoll", 12, 1],
  ["meanSpeed", 20, 1], ["tempo", 0.5, 1], ["smoothness", 0.5, 0.5],
  ["yawShare", 0.2, 1], ["blinkRate", 15, 0.5],
];
const RATIO_SCALE = 0.02;
const RATIO_WEIGHT = 2;

/**
 * İki imzanın benzerliği. 0 (tamamen farklı) – 100 (aynı).
 * Bu bir sınıflandırıcı değildir; hareket ve yüz oranlarının kişiye özgü olabildiğini gösteren basit bir ölçüdür.
 * @returns {{score:number, motion:number, shape:number|null, parts:Array<{key:string,a:number,b:number,closeness:number}>}}
 */
export function similarity(fa, fb) {
  const parts = [];
  let mSum = 0, mW = 0;
  for (const [key, scale, w] of MOTION_KEYS) {
    const a = fa[key] ?? 0, b = fb[key] ?? 0;
    const closeness = Math.exp(-(((a - b) / scale) ** 2));
    parts.push({ key, a, b, closeness });
    mSum += closeness * w; mW += w;
  }
  const motion = mW ? mSum / mW : 0;
  let shape = null;
  if (fa.ratios && fb.ratios && fa.ratios.length === fb.ratios.length && fa.ratios.length) {
    let s = 0;
    for (let i = 0; i < fa.ratios.length; i++) s += Math.exp(-(((fa.ratios[i] - fb.ratios[i]) / RATIO_SCALE) ** 2));
    shape = s / fa.ratios.length;
  }
  const total = shape === null ? motion : (motion * mW + shape * RATIO_WEIGHT * fa.ratios.length) / (mW + RATIO_WEIGHT * fa.ratios.length);
  return { score: Math.round(clamp(total, 0, 1) * 100), motion: Math.round(motion * 100), shape: shape === null ? null : Math.round(shape * 100), parts };
}

/** Benzerlik puanını üç düzeye ayırır. */
export function verdict(score) {
  return score >= 75 ? "same" : score >= 50 ? "unsure" : "different";
}

/**
 * İmza kartındaki halka deseni için 0–1 aralığında değerler üretir.
 * Aynı öznitelikler her zaman aynı deseni verir.
 */
export function glyphValues(f, count = 48) {
  const base = [
    f.rangeYaw / 90, f.rangePitch / 60, f.rangeRoll / 45, f.meanSpeed / 80,
    f.tempo / 2, f.smoothness / 2, f.yawShare, f.blinkRate / 40,
    ...(f.ratios ? f.ratios.map((r) => (r * 3) % 1) : []),
  ].map((v) => clamp(Number.isFinite(v) ? v : 0, 0, 1));
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = base[i % base.length], b = base[(i * 7 + 3) % base.length];
    const wave = 0.5 + 0.5 * Math.sin(i * (1.3 + a * 2.1) + b * 6.283);
    out.push(clamp(0.25 + 0.75 * (0.55 * a + 0.45 * wave), 0, 1));
  }
  return out;
}
