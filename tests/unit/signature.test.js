import test from "node:test";
import assert from "node:assert/strict";
import { eulerFromMatrix, faceRatios, countBlinks, computeFeatures, similarity, verdict, glyphValues } from "../../src/signature.js";

const D = Math.PI / 180;
// three.js 'YXZ' sırasıyla dönme matrisi (satır öncelikli), isteğe bağlı ölçek ve öteleme ile
function matrix(yawDeg, pitchDeg, rollDeg, scale = 1) {
  const y = yawDeg * D, x = pitchDeg * D, z = rollDeg * D;
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  const ce = c * e, cf = c * f, de = d * e, df = d * f;
  const r = [ce + df * b, de * b - cf, a * d, a * f, a * e, -b, cf * b - de, df + ce * b, a * c];
  return [r[0] * scale, r[1] * scale, r[2] * scale, 5, r[3] * scale, r[4] * scale, r[5] * scale, -3, r[6] * scale, r[7] * scale, r[8] * scale, -40, 0, 0, 0, 1];
}
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

// Sinüs biçiminde baş hareketi üreten yardımcı
function record({ seconds = 10, hz = 30, yawAmp = 20, pitchAmp = 8, rollAmp = 3, freq = 0.5, blinkEvery = 0 } = {}) {
  const out = [];
  for (let i = 0; i <= seconds * hz; i++) {
    const t = i / hz;
    out.push({
      t: t * 1000,
      yaw: yawAmp * Math.sin(2 * Math.PI * freq * t),
      pitch: pitchAmp * Math.sin(2 * Math.PI * freq * 0.7 * t),
      roll: rollAmp * Math.sin(2 * Math.PI * freq * 1.3 * t),
      blink: blinkEvery && Math.abs((t % blinkEvery) - blinkEvery / 2) < 0.08 ? 0.9 : 0.05,
    });
  }
  return out;
}

test("eulerFromMatrix: birim matris sıfır açı verir", () => {
  const e = eulerFromMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  close(e.yaw, 0); close(e.pitch, 0); close(e.roll, 0);
});

test("eulerFromMatrix: verilen açıları geri kazanır", () => {
  for (const [y, p, r] of [[30, 0, 0], [0, 20, 0], [0, 0, 15], [25, -12, 8], [-40, 18, -22]]) {
    const e = eulerFromMatrix(matrix(y, p, r));
    close(e.yaw, y, 1e-6); close(e.pitch, p, 1e-6); close(e.roll, r, 1e-6);
  }
});

test("eulerFromMatrix: ölçek ve öteleme sonucu değiştirmez", () => {
  const a = eulerFromMatrix(matrix(25, -12, 8, 1));
  const b = eulerFromMatrix(matrix(25, -12, 8, 7.3));
  close(a.yaw, b.yaw); close(a.pitch, b.pitch); close(a.roll, b.roll);
});

test("eulerFromMatrix: ±90° eğimde NaN üretmez", () => {
  const e = eulerFromMatrix(matrix(10, 90, 0));
  assert.ok(Number.isFinite(e.yaw) && Number.isFinite(e.pitch) && Number.isFinite(e.roll));
  close(e.pitch, 90, 1e-3);
});

test("faceRatios: eksik veri için null, geçerli veri için ölçekten bağımsız oranlar", () => {
  assert.equal(faceRatios(null), null);
  assert.equal(faceRatios(new Array(10).fill([0, 0, 0])), null);
  const lm = Array.from({ length: 478 }, (_, i) => [Math.sin(i) * 5, Math.cos(i * 1.7) * 7, Math.sin(i * 0.3)]);
  const r1 = faceRatios(lm);
  const r2 = faceRatios(lm.map((p) => p.map((v) => v * 3.5)));
  assert.equal(r1.length, 5);
  r1.forEach((v, i) => close(v, r2[i], 1e-9));
});

test("faceRatios: sıfır genişlikte yüz için null", () => {
  assert.equal(faceRatios(new Array(478).fill([1, 1, 1])), null);
});

test("countBlinks: histerezis tek kırpmayı bir kez sayar", () => {
  const b = [0, 0.2, 0.6, 0.9, 0.55, 0.45, 0.6, 0.2, 0, 0.7, 0.1].map((blink, i) => ({ t: i, blink }));
  assert.equal(countBlinks(b), 2);
  assert.equal(countBlinks([]), 0);
  assert.equal(countBlinks([{ t: 0 }, { t: 1 }]), 0);
});

test("computeFeatures: boş ve çok kısa kayıtlar güvenli sonuç verir", () => {
  for (const s of [[], [{ t: 0, yaw: 0, pitch: 0, roll: 0 }], [{ t: 0, yaw: 0, pitch: 0, roll: 0 }, { t: 0, yaw: 1, pitch: 1, roll: 1 }, { t: 0, yaw: 2, pitch: 2, roll: 2 }]]) {
    const f = computeFeatures(s);
    assert.equal(f.duration, 0);
    for (const v of Object.values(f)) if (typeof v === "number") assert.ok(Number.isFinite(v));
  }
});

test("computeFeatures: bilinen bir sinüs hareketinin ölçüleri", () => {
  const f = computeFeatures(record({ yawAmp: 20, pitchAmp: 8, rollAmp: 3, freq: 0.5, blinkEvery: 2 }));
  close(f.duration, 10, 1e-9);
  close(f.rate, 30, 1e-9);
  assert.equal(f.sampleCount, 301);
  assert.equal(f.valueCount, 1204);
  close(f.rangeYaw, 40, 0.1);
  close(f.rangePitch, 16, 0.2);
  close(f.tempo, 0.5, 0.06);          // 0,5 Hz salınım
  assert.equal(f.blinks, 5);
  close(f.blinkRate, 30, 1e-9);
  assert.ok(f.yawShare > 0.5 && f.yawShare < 1);
  assert.ok(f.meanSpeed > 0 && f.peakSpeed >= f.meanSpeed);
});

test("computeFeatures: hareketsiz kayıtta hız ve tempo sıfırdır", () => {
  const still = Array.from({ length: 100 }, (_, i) => ({ t: i * 33, yaw: 2, pitch: -1, roll: 0.5, blink: 0 }));
  const f = computeFeatures(still);
  assert.equal(f.meanSpeed, 0); assert.equal(f.tempo, 0); assert.equal(f.smoothness, 0); assert.equal(f.yawShare, 0);
});

test("similarity: aynı imza 100, simetrik, farklı imza daha düşük", () => {
  const ratios = [0.62, 0.24, 0.33, 0.36, 1.31];
  const a = computeFeatures(record({ yawAmp: 20, freq: 0.5 }), ratios);
  const same = similarity(a, a);
  assert.equal(same.score, 100); assert.equal(same.motion, 100); assert.equal(same.shape, 100);

  const b = computeFeatures(record({ yawAmp: 55, pitchAmp: 25, rollAmp: 15, freq: 1.4 }), [0.55, 0.3, 0.4, 0.44, 1.5]);
  const ab = similarity(a, b), ba = similarity(b, a);
  assert.equal(ab.score, ba.score);
  assert.ok(ab.score < 50, `farklı kişi puanı düşük olmalı: ${ab.score}`);

  // Aynı kişinin biraz farklı ikinci kaydı
  const a2 = computeFeatures(record({ yawAmp: 22, pitchAmp: 9, freq: 0.52 }), ratios.map((r) => r + 0.004));
  assert.ok(similarity(a, a2).score > ab.score + 25);
});

test("similarity: yüz oranı yoksa yalnızca hareket kullanılır", () => {
  const a = computeFeatures(record()), b = computeFeatures(record({ yawAmp: 21 }));
  const s = similarity(a, b);
  assert.equal(s.shape, null);
  assert.equal(s.score, s.motion);
  assert.ok(s.score >= 0 && s.score <= 100);
});

test("verdict: eşikler", () => {
  assert.equal(verdict(100), "same"); assert.equal(verdict(75), "same");
  assert.equal(verdict(74), "unsure"); assert.equal(verdict(50), "unsure");
  assert.equal(verdict(49), "different"); assert.equal(verdict(0), "different");
});

test("glyphValues: belirlenimci, istenen uzunlukta ve 0–1 aralığında", () => {
  const f = computeFeatures(record(), [0.62, 0.24, 0.33, 0.36, 1.31]);
  const g1 = glyphValues(f, 48), g2 = glyphValues(f, 48);
  assert.deepEqual(g1, g2);
  assert.equal(g1.length, 48);
  assert.ok(g1.every((v) => v >= 0 && v <= 1));
  const g3 = glyphValues(computeFeatures(record({ yawAmp: 60, freq: 1.5 })), 48);
  assert.notDeepEqual(g1, g3);
  // Boş kayıt da çizilebilir olmalı
  assert.ok(glyphValues(computeFeatures([]), 12).every((v) => Number.isFinite(v)));
});

// ---- camera.js: hata sınıflandırması (DOM gerektirmez) ----
import { classify } from "../../src/camera.js";

test("classify: tarayıcı hata adları kullanıcıya gösterilecek nedene çevrilir", () => {
  assert.equal(classify({ name: "NotAllowedError" }), "denied");
  assert.equal(classify({ name: "SecurityError" }), "denied");
  assert.equal(classify({ name: "NotFoundError" }), "nocamera");
  assert.equal(classify({ name: "OverconstrainedError" }), "nocamera");
  assert.equal(classify({ name: "NotReadableError" }), "busy");
  assert.equal(classify({ name: "AbortError" }), "busy");
  assert.equal(classify({ name: "TypeError" }), "unknown");
  assert.equal(classify(undefined), "unknown");
  assert.equal(classify(null), "unknown");
});
