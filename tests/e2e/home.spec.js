import { test, expect } from "@playwright/test";
import { open, expectClean } from "./helpers.js";

test("karşılama sayfası açılır, bağlantılar ve dil değişimi çalışır", async () => {
  const s = await open();
  try {
    await s.page.goto("index.html");
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "home");
    await expect(s.page.locator("h1")).toHaveText("VR başlığı senin hakkında ne görüyor?");
    await expect(s.page.locator("#goMirror")).toHaveAttribute("href", "ayna.html");
    await expect(s.page.locator("#goCards")).toHaveAttribute("href", "kart.html");
    await expect(s.page.locator("html")).toHaveAttribute("lang", "tr");
    // Çevrilmemiş anahtar kalmamalı
    const raw = await s.page.locator("[data-i18n]").evaluateAll((els) => els.filter((e) => !e.textContent.trim() || e.textContent === e.dataset.i18n).map((e) => e.dataset.i18n));
    expect(raw).toEqual([]);

    await s.page.locator("#btnLang").click();
    await expect(s.page.locator("h1")).toHaveText("What does a VR headset see about you?");
    await expect(s.page.locator("html")).toHaveAttribute("lang", "en");
    await s.page.locator("#btnLang").click();
    await expect(s.page.locator("h1")).toHaveText("VR başlığı senin hakkında ne görüyor?");

    // Belgeler yerinde
    for (const href of ["docs/mahremar-kartlar.pdf", "docs/mahremar-kullanim-kilavuzu.pdf"]) {
      const res = await s.page.request.get(href);
      expect(res.status(), href).toBe(200);
    }
    expectClean(s);
  } finally { await s.close(); }
});

test("karşılama sayfası dar ve geniş ekranda yatay taşma yapmaz", async () => {
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const s = await open({ viewport });
    try {
      await s.page.goto("index.html");
      await expect(s.page.locator("body")).toHaveAttribute("data-ready", "home");
      const overflow = await s.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${viewport.width}px`).toBeLessThanOrEqual(0);
    } finally { await s.close(); }
  }
});
