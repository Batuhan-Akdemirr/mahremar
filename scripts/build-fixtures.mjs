// Uçtan uca testler için sahte kamera videoları üretir (tests/.tmp/*.mjpeg).
// Chrome, --use-file-for-fake-video-capture ile bu dosyaları kamera görüntüsü olarak oynatır.
//   node scripts/build-fixtures.mjs
// Yüz testleri için NASA'nın kamu malı iki astronot portresi Wikimedia Commons'tan indirilir;
// bu görseller depoya ve yayımlanan siteye dahil edilmez.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { CARDS } from "../src/content.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TMP = path.join(ROOT, "tests", ".tmp");
const W = 640, H = 480, FRAMES = 60;

const FACES = {
  faceA: "https://commons.wikimedia.org/wiki/Special:FilePath/Chris_Hadfield_2011.jpg?width=640",
  faceB: "https://commons.wikimedia.org/wiki/Special:FilePath/Mae_Carol_Jemison.jpg?width=640",
};

async function download(url, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 10000) return;
  const res = await fetch(url, { headers: { "User-Agent": "test-fixture-fetch/1.0" } });
  if (!res.ok) throw new Error(`indirilemedi (${res.status}): ${url}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

const dataUrl = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;

fs.mkdirSync(TMP, { recursive: true });
for (const [name, url] of Object.entries(FACES)) await download(url, path.join(TMP, `${name}.jpg`));

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(`<canvas id="c" width="${W}" height="${H}"></canvas>`);

/** Tarayıcıda kareleri çizer ve JPEG olarak döndürür. */
async function render(src, kind) {
  return page.evaluate(async ({ src, kind, W, H, FRAMES }) => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = src; });
    const c = document.getElementById("c"), ctx = c.getContext("2d");
    const out = [];
    for (let f = 0; f < FRAMES; f++) {
      const ph = (f / FRAMES) * Math.PI * 2;
      if (kind === "card") {
        // Masa üstünde duran kart: hafif el titremesi
        ctx.fillStyle = "#8a8f98"; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? "#7d828b" : "#979ca5"; ctx.fillRect((i * 97) % W, (i * 53) % H, 60, 6); }
        const h = 430, w = h * (img.width / img.height);
        ctx.save();
        ctx.translate(W / 2 + Math.sin(ph) * 10, H / 2 + Math.cos(ph) * 6);
        ctx.rotate(Math.sin(ph) * 0.04);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
      } else if (kind === "blank") {
        ctx.fillStyle = "#8a8f98"; ctx.fillRect(0, 0, W, H);
      } else {
        // Yüz: baş sağa-sola eğiliyor ve hafifçe kayıyor
        ctx.fillStyle = "#30343c"; ctx.fillRect(0, 0, W, H);
        const scale = Math.max(W / img.width, H / img.height) * 1.05;
        const w = img.width * scale, h = img.height * scale;
        ctx.save();
        ctx.translate(W / 2 + Math.sin(ph) * 22, H / 2 + Math.cos(ph * 2) * 8);
        ctx.rotate(Math.sin(ph) * 0.16);
        ctx.drawImage(img, -w / 2, -h * 0.42, w, h);
        ctx.restore();
      }
      out.push(c.toDataURL("image/jpeg", 0.9).split(",")[1]);
    }
    return out;
  }, { src, kind, W, H, FRAMES });
}

async function write(name, src, kind) {
  const frames = await render(src, kind);
  fs.writeFileSync(path.join(TMP, `${name}.mjpeg`), Buffer.concat(frames.map((b) => Buffer.from(b, "base64"))));
  console.log("üretildi:", `${name}.mjpeg`);
}

for (const card of CARDS) await write(`card-${card.id}`, dataUrl(path.join(ROOT, "assets", "cards", `${card.id}.png`), "image/png"), "card");
for (const name of Object.keys(FACES)) await write(name, dataUrl(path.join(TMP, `${name}.jpg`), "image/jpeg"), "face");
await write("blank", dataUrl(path.join(ROOT, "assets", "cards", `${CARDS[0].id}.png`), "image/png"), "blank");
await browser.close();
