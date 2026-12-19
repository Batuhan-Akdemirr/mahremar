// Belgelerde kullanılan ekran görüntülerini üretir (docs/img/*.png).
//   node scripts/build-screenshots.mjs      (önce: npm run build:fixtures)
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs", "img");
const PORT = 8795, BASE = `http://localhost:${PORT}/`;
const PHONE = { width: 390, height: 844 };
fs.mkdirSync(OUT, { recursive: true });

const server = spawn(process.execPath, [path.join(ROOT, "scripts", "serve.mjs"), `--port=${PORT}`], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));

async function session(camera, viewport, fn) {
  const args = ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
  if (camera) args.push("--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${path.join(ROOT, "tests", ".tmp", camera + ".mjpeg")}`);
  const browser = await chromium.launch({ channel: "chrome", args });
  try {
    const page = await (await browser.newContext({ viewport, locale: "tr-TR", deviceScaleFactor: 2 })).newPage();
    await fn(page, (name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }));
  } finally { await browser.close(); }
}

try {
  await session(null, PHONE, async (page, shot) => {
    await page.goto(BASE + "index.html"); await page.waitForSelector("body[data-ready=home]"); await shot("01-ana-sayfa");
    await page.goto(BASE + "ayna.html"); await page.waitForSelector("#intro"); await shot("02-ayna-giris");
    await page.goto(BASE + "kart.html"); await page.waitForSelector("#intro"); await shot("06-kart-giris");
    await page.addInitScript('navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error("x"), { name: "NotAllowedError" }));');
    await page.goto(BASE + "kart.html"); await page.locator("#btnStart").click(); await page.waitForSelector("#error:not([hidden])"); await shot("12-hata-izin");
  });
  await session(null, { width: 1280, height: 800 }, async (page, shot) => {
    await page.goto(BASE + "index.html"); await page.waitForSelector("body[data-ready=home]"); await shot("01b-ana-sayfa-genis");
    await page.goto(BASE + "kart.html?demo=1&card=3"); await page.waitForSelector("body[data-ready=demo]");
    await page.locator("#steps .step").nth(1).click(); await page.waitForTimeout(1500); await shot("11-kamerasiz-genis");
  });
  await session("faceA", PHONE, async (page, shot) => {
    await page.goto(BASE + "ayna.html?rec=4"); await page.locator("#btnStart").click();
    await page.waitForSelector("body[data-face='1']", { timeout: 60000 }); await page.waitForTimeout(5000); await shot("03-ayna-canli");
    await page.locator("#btnRecord").click(); await page.waitForTimeout(1800); await shot("04-ayna-kayit");
    await page.waitForSelector("#sigModal:not([hidden])", { timeout: 20000 }); await page.waitForTimeout(300); await shot("05-imza-karti");
    await page.locator("#btnAgain").click(); await page.waitForSelector("#cmpResult:not([hidden])", { timeout: 20000 }); await page.waitForTimeout(300); await shot("05b-karsilastirma");
  });
  for (const [i, id] of ["hareket", "goz", "avatar", "uygulama"].entries()) {
    await session(`card-${id}`, PHONE, async (page, shot) => {
      await page.goto(BASE + "kart.html"); await page.locator("#btnStart").click();
      await page.waitForSelector(`body[data-target=${id}]`, { timeout: 60000 });
      await page.locator("#steps .step").nth(i % 3).click(); await page.waitForTimeout(2200); await shot(`07-kart-${i + 1}-${id}`);
      if (i === 0) {
        await page.locator("#steps .step").nth(2).click(); await page.locator("#btnNext").click();
        await page.locator("#quizOpts .btn").first().click(); await page.waitForTimeout(400); await shot("08-soru");
      }
    });
  }
  await session(null, PHONE, async (page, shot) => {
    await page.goto(BASE + "kart.html?demo=1"); await page.waitForSelector("body[data-ready=demo]");
    await page.waitForTimeout(1500); await shot("09-kamerasiz");
    for (let c = 0; c < 4; c++) {
      for (let k = 0; k < 3; k++) await page.locator("#btnNext").click();
      await page.locator("#quizOpts .btn").nth([0, 1, 1, 1][c]).click();
      await page.locator("#btnNextCard").click();
    }
    await page.waitForSelector("#summary:not([hidden])"); await shot("10-ozet");
  });
  console.log("ekran görüntüleri:", fs.readdirSync(OUT).length, "dosya ->", OUT);
} finally { server.kill(); }
