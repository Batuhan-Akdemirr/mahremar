import { test, expect } from "@playwright/test";
import { open, expectClean } from "./helpers.js";
import { similarity } from "../../src/signature.js";

async function startMirror(s, query = "rec=2") {
  await s.page.goto(`ayna.html?${query}`);
  await expect(s.page.locator("#intro")).toBeVisible();
  await s.page.locator("#btnStart").click();
  await expect(s.page.locator("body")).toHaveAttribute("data-ready", "1", { timeout: 60_000 });
  await expect(s.page.locator("body")).toHaveAttribute("data-face", "1", { timeout: 30_000 });
}

async function record(s) {
  await expect(s.page.locator("#btnRecord")).toBeEnabled();
  await s.page.locator("#btnRecord").click();
  await expect(s.page.locator("#recRow")).toBeVisible();
  await expect(s.page.locator("#sigModal")).toBeVisible({ timeout: 15_000 });
}

test("ayna modu: yüz izlenir, panel canlı değer üretir, başlık yüze oturur", async () => {
  const s = await open({ camera: "faceA" });
  try {
    await startMirror(s);
    await expect(s.page.locator("#statusText")).toHaveText("İzleniyor");
    await expect(s.page.locator("#noface")).toBeHidden();
    await s.page.waitForTimeout(1500);
    const st = await s.page.evaluate(() => { const m = window.__mahremar; return { values: m.values, yaw: m.last.yaw, pitch: m.last.pitch, roll: m.last.roll, scale: m.headset.scale.x, visible: m.headset.visible, history: m.history.length }; });
    expect(st.values).toBeGreaterThan(40);
    expect(st.history).toBeGreaterThan(10);
    for (const v of [st.yaw, st.pitch, st.roll]) { expect(Number.isFinite(v)).toBe(true); expect(Math.abs(v)).toBeLessThan(90); }
    expect(st.scale).toBeGreaterThan(0.5); expect(st.scale).toBeLessThan(3);
    expect(st.visible).toBe(true);
    await expect(s.page.locator("#sValues")).not.toHaveText("0");

    // Başlığı gizle / göster
    await s.page.locator("#btnHeadset").click();
    expect(await s.page.evaluate(() => window.__mahremar.headset.visible)).toBe(false);
    await expect(s.page.locator("#btnHeadset")).toHaveText("Başlığı göster");
    await s.page.locator("#btnHeadset").click();
    expect(await s.page.evaluate(() => window.__mahremar.headset.visible)).toBe(true);
    expectClean(s);
  } finally { await s.close(); }
});

test("ayna modu: kayıt, imza kartı, ikinci kayıt, karşılaştırma, indirme ve silme", async () => {
  const s = await open({ camera: "faceA" });
  try {
    await startMirror(s);
    await record(s);
    await expect(s.page.locator("#sigTitle")).toHaveText("Hareket imzan");
    await expect(s.page.locator("#sigCards canvas")).toHaveCount(1);
    await expect(s.page.locator("#cmpResult")).toBeHidden();
    await expect(s.page.locator("#sigFeat > div")).toHaveCount(7);
    const a = await s.page.evaluate(() => window.__mahremar.slots.A);
    expect(a.sampleCount).toBeGreaterThan(10);
    expect(a.duration).toBeGreaterThan(1.5);
    expect(a.ratios).toHaveLength(5);
    // Sahte kamerada baş yana eğiliyor: eğim açıklığı ölçülmüş olmalı
    expect(a.rangeRoll).toBeGreaterThan(3);
    // Ham örnekler saklanmaz
    expect(await s.page.evaluate(() => window.__mahremar.recording)).toBeNull();

    await s.page.locator("#btnAgain").click();
    await expect(s.page.locator("#sigModal")).toBeVisible({ timeout: 15_000 });
    await expect(s.page.locator("#sigTitle")).toHaveText("Aynı kişi mi?");
    await expect(s.page.locator("#sigCards canvas")).toHaveCount(2);
    await expect(s.page.locator("#cmpResult")).toBeVisible();
    const score = await s.page.evaluate(() => window.__mahremar.lastComparison.score);
    expect(score, "aynı yüzün iki kaydı benzer çıkmalı").toBeGreaterThanOrEqual(75);
    await expect(s.page.locator("#cmpLabel")).toHaveText("Büyük olasılıkla aynı kişi");

    const [download] = await Promise.all([s.page.waitForEvent("download"), s.page.locator("#btnSave").click()]);
    expect(download.suggestedFilename()).toBe("mahremar-hareket-imzasi.png");

    await s.page.locator("#btnClear").click();
    await expect(s.page.locator("#sigModal")).toBeHidden();
    expect(await s.page.evaluate(() => window.__mahremar.slots)).toEqual({ A: null, B: null });
    expectClean(s);
  } finally { await s.close(); }
});

test("ayna modu: kayıttan vazgeçilebilir ve Esc pencereyi kapatır", async () => {
  const s = await open({ camera: "faceA" });
  try {
    await startMirror(s, "rec=8");
    await s.page.locator("#btnRecord").click();
    await expect(s.page.locator("#recRow")).toBeVisible();
    await s.page.locator("#btnCancel").click();
    await expect(s.page.locator("#idleRow")).toBeVisible();
    await expect(s.page.locator("#sigModal")).toBeHidden();
    expect(await s.page.evaluate(() => window.__mahremar.slots.A)).toBeNull();
    expectClean(s);
  } finally { await s.close(); }
});

test("ayna modu: farklı iki yüzün benzerliği, aynı yüzün iki kaydından düşüktür", async () => {
  const feats = {};
  for (const cam of ["faceA", "faceB"]) {
    const s = await open({ camera: cam });
    try {
      await startMirror(s);
      await record(s);
      feats[cam] = await s.page.evaluate(() => window.__mahremar.slots.A);
      if (cam === "faceA") {
        await s.page.locator("#btnAgain").click();
        await expect(s.page.locator("#cmpResult")).toBeVisible({ timeout: 15_000 });
        feats.faceA2 = await s.page.evaluate(() => window.__mahremar.slots.B);
      }
    } finally { await s.close(); }
  }
  const same = similarity(feats.faceA, feats.faceA2), diff = similarity(feats.faceA, feats.faceB);
  console.log(`benzerlik: aynı yüz %${same.score} (yüz oranları %${same.shape}), farklı yüz %${diff.score} (yüz oranları %${diff.shape})`);
  expect(diff.shape).toBeLessThan(same.shape);
  expect(diff.score).toBeLessThan(same.score);
  expect(same.score, "aynı yüz 'aynı kişi' eşiğinin üstünde").toBeGreaterThanOrEqual(75);
  expect(diff.score, "farklı yüz 'aynı kişi' eşiğinin altında").toBeLessThan(75);
});

test("ayna modu: yüz yokken uyarı gösterilir ve kayıt başlatılamaz", async () => {
  const s = await open({ camera: "blank" });
  try {
    await s.page.goto("ayna.html");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "1", { timeout: 60_000 });
    await expect(s.page.locator("#statusText")).toHaveText("Yüzünü kameraya göster");
    await expect(s.page.locator("#btnRecord")).toBeDisabled();
    await s.page.waitForTimeout(1500);
    expect(await s.page.evaluate(() => window.__mahremar.values)).toBe(0);
    expectClean(s);
  } finally { await s.close(); }
});

test("ayna modu İngilizce ve yatay ekranda da çalışır", async () => {
  const s = await open({ camera: "faceA", viewport: { width: 844, height: 390 } });
  try {
    await s.page.goto("ayna.html?lang=en&rec=2");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-face", "1", { timeout: 60_000 });
    await expect(s.page.locator("#statusText")).toHaveText("Tracking");
    const box = await s.page.locator("#panel").boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(390);
    expectClean(s);
  } finally { await s.close(); }
});
