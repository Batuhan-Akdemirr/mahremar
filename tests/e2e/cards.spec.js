import { test, expect } from "@playwright/test";
import { open, expectClean } from "./helpers.js";
import { CARDS } from "../../src/content.js";

for (const [index, card] of CARDS.entries()) {
  test(`kart modu: "${card.id}" kartı tanınır, üç adım ve soru tamamlanır`, async () => {
    const s = await open({ camera: `card-${card.id}` });
    try {
      await s.page.goto("kart.html");
      await s.page.locator("#btnStart").click();
      await expect(s.page.locator("body")).toHaveAttribute("data-ready", "ar", { timeout: 60_000 });
      // Doğru hedef: gösterilen kart hangisiyse o tanınmalı
      await expect(s.page.locator("body")).toHaveAttribute("data-target", card.id, { timeout: 30_000 });
      await expect(s.page.locator("#scan")).toBeHidden();
      await expect(s.page.locator("#cardTitle")).toHaveText(card.title.tr);
      await expect(s.page.locator("#cardNum")).toHaveText(String(index + 1));
      await expect(s.page.locator("#statusText")).toHaveText(card.title.tr);

      for (let k = 0; k < 3; k++) {
        await expect(s.page.locator("#cardText")).toHaveText(card.steps[k].tr);
        await expect(s.page.locator("#steps .step").nth(k)).toHaveAttribute("aria-selected", "true");
        if (k < 2) await s.page.locator("#btnNext").click();
      }
      // Sahneye dokunmak hata üretmemeli
      await s.page.locator("#ar").click({ position: { x: 195, y: 250 } });
      await s.page.locator("#btnPrev").click();
      await expect(s.page.locator("#cardText")).toHaveText(card.steps[1].tr);
      await s.page.locator("#steps .step").nth(2).click();
      await expect(s.page.locator("#btnNext")).toHaveText("Soruya geç");
      await s.page.locator("#btnNext").click();

      await expect(s.page.locator("#quizQ")).toHaveText(card.quiz.q.tr);
      await s.page.locator("#quizOpts .btn").nth(card.quiz.answer).click();
      await expect(s.page.locator("body")).toHaveAttribute("data-answered", "right");
      await expect(s.page.locator("#quizFb")).toContainText("Doğru!");
      await expect(s.page.locator("body")).toHaveAttribute("data-done", "1");
      await expect(s.page.locator("#progress i.done")).toHaveCount(1);

      // Sıradaki karta geçince sayfa kapanır; aynı kart hâlâ görünür ama tamamlandığı için yeniden açılmaz
      await s.page.locator("#btnNextCard").click();
      await expect(s.page.locator("#sheet")).toBeHidden();
      await expect(s.page.locator("#scan")).toBeVisible();
      expectClean(s);
    } finally { await s.close(); }
  });
}

test("kart modu: kart yokken tarama ipucu görünür, hiçbir kart tanınmaz", async () => {
  const s = await open({ camera: "blank" });
  try {
    await s.page.goto("kart.html");
    await s.page.locator("#btnStart").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "ar", { timeout: 60_000 });
    await expect(s.page.locator("#scan")).toBeVisible();
    await s.page.waitForTimeout(4000);
    expect(await s.page.evaluate(() => document.body.dataset.target)).toBeUndefined();
    await expect(s.page.locator("#sheet")).toBeHidden();
    expectClean(s);
  } finally { await s.close(); }
});

test("kamerasız gösterim: dört kart, yanlış ve doğru yanıtlar, özet ve baştan başlama", async () => {
  const s = await open();
  try {
    await s.page.goto("kart.html");
    await s.page.locator("#btnDemo").click();
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "demo");
    await expect(s.page.locator("#picker .btn")).toHaveCount(4);
    await expect(s.page.locator("#statusText")).toHaveText("Kamerasız gösterim");

    for (const [i, card] of CARDS.entries()) {
      await expect(s.page.locator("body")).toHaveAttribute("data-card", card.id);
      await s.page.locator("#btnNext").click(); await s.page.locator("#btnNext").click(); await s.page.locator("#btnNext").click();
      // İlk kartta bilerek yanlış yanıt
      const pick = i === 0 ? (card.quiz.answer + 1) % 3 : card.quiz.answer;
      await s.page.locator("#quizOpts .btn").nth(pick).click();
      await expect(s.page.locator("body")).toHaveAttribute("data-answered", i === 0 ? "wrong" : "right");
      if (i === 0) await expect(s.page.locator("#quizFb")).toContainText(card.quiz.options[card.quiz.answer].tr);
      // Yanıt değiştirilemez
      await expect(s.page.locator("#quizOpts .btn").first()).toBeDisabled();
      await expect(s.page.locator("#btnNextCard")).toHaveText(i === 3 ? "Tamamlandı" : "Sıradaki kart");
      await s.page.locator("#btnNextCard").click();
    }
    await expect(s.page.locator("#summary")).toBeVisible();
    await expect(s.page.locator("#sumScore")).toHaveText("3 / 4 doğru");
    await expect(s.page.locator("#sumSources li")).not.toHaveCount(0);

    await s.page.locator("#btnRestart").click();
    await expect(s.page.locator("#summary")).toBeHidden();
    await expect(s.page.locator("body")).toHaveAttribute("data-done", "0");
    await expect(s.page.locator("body")).toHaveAttribute("data-card", CARDS[0].id);

    // Kart seçici ve sürükleyerek döndürme
    await s.page.locator("#picker .btn").nth(2).click();
    await expect(s.page.locator("#cardTitle")).toHaveText(CARDS[2].title.tr);
    await s.page.mouse.move(195, 250); await s.page.mouse.down(); await s.page.mouse.move(260, 280, { steps: 4 }); await s.page.mouse.up();
    expect(await s.page.evaluate(() => window.__mahremar.demo.auto)).toBe(false);
    expectClean(s);
  } finally { await s.close(); }
});

test("kamerasız gösterim İngilizce içerikle açılır", async () => {
  const s = await open();
  try {
    await s.page.goto("kart.html?demo=1&card=4&lang=en");
    await expect(s.page.locator("body")).toHaveAttribute("data-ready", "demo");
    await expect(s.page.locator("#cardTitle")).toHaveText(CARDS[3].title.en);
    await expect(s.page.locator("#cardText")).toHaveText(CARDS[3].steps[0].en);
    await expect(s.page.locator("#btnNext")).toHaveText("Next");
    expectClean(s);
  } finally { await s.close(); }
});
