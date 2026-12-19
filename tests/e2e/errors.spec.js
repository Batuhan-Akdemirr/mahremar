import { test, expect } from "@playwright/test";
import { open, expectClean } from "./helpers.js";

const failWith = (name) => `navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error("test"), { name: "${name}" }));`;

const CASES = [
  ["NotAllowedError", "denied", "Kamera izni verilmedi."],
  ["NotFoundError", "nocamera", "kamera bulunamadı"],
  ["NotReadableError", "busy", "başka bir uygulama"],
  ["TypeError", "unknown", "Beklenmeyen bir sorun"],
];

for (const pageName of ["ayna.html", "kart.html"]) {
  for (const [errorName, reason, text] of CASES) {
    test(`${pageName}: kamera hatası ${errorName} anlaşılır biçimde gösterilir`, async () => {
      const s = await open();
      try {
        await s.page.addInitScript(failWith(errorName));
        await s.page.goto(pageName);
        await s.page.locator("#btnStart").click();
        await expect(s.page.locator("#error")).toBeVisible();
        await expect(s.page.locator("body")).toHaveAttribute("data-error", reason);
        await expect(s.page.locator("#errorText")).toContainText(text);
        await expect(s.page.locator("#hud")).toBeHidden();
        expectClean(s);
      } finally { await s.close(); }
    });
  }
}

test("kamera izni gerçekten reddedilince hata paneli çıkar, yeniden dene çalışır", async () => {
  const s = await open();   // sahte kamera yok, izin verilmemiş
  try {
    await s.page.goto("ayna.html");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("#error")).toBeVisible();
    const reason = await s.page.evaluate(() => document.body.dataset.error);
    expect(["denied", "nocamera"]).toContain(reason);
    await s.page.locator("#btnRetry").click();
    await expect(s.page.locator("#error")).toBeVisible();
    expectClean(s);
  } finally { await s.close(); }
});

test("kart modu: kamera açılamayınca kamerasız gösterime geçilebilir", async () => {
  const s = await open();
  try {
    await s.page.addInitScript(failWith("NotAllowedError"));
    await s.page.goto("kart.html");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("#error")).toBeVisible();
    await s.page.locator("#btnErrDemo").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "demo");
    await expect(s.page.locator("#error")).toBeHidden();
    await expect(s.page.locator("#sheet")).toBeVisible();
    expectClean(s);
  } finally { await s.close(); }
});

test("kamera API'si olmayan tarayıcıda uyumluluk iletisi gösterilir", async () => {
  const s = await open();
  try {
    await s.page.addInitScript("Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true });");
    await s.page.goto("kart.html");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-error", "unsupported");
    await expect(s.page.locator("#errorText")).toContainText("Safari");
    expectClean(s);
  } finally { await s.close(); }
});

test("kart modu: hedef dosyası yüklenemezse çökmez, hata paneli gösterir", async () => {
  const s = await open({ camera: "blank" });
  try {
    await s.page.goto("kart.html?targets=assets/yok.mind");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("#error")).toBeVisible({ timeout: 60_000 });
    await expect(s.page.locator("body")).toHaveAttribute("data-error", "unknown");
    // Kamera serbest bırakılmış olmalı
    expect(await s.page.evaluate(() => document.querySelectorAll("#ar video").length)).toBe(0);
    // Bu durumda 404 ve yakalanan hata beklenir
    expectClean(s, [/yok\.mind/, /Kart modu başlatılamadı/, /404/]);
  } finally { await s.close(); }
});
