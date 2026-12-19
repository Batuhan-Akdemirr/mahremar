// Geliştirme yardımcısı: bir sayfayı sahte kamerayla açar, konsolu yazar, ekran görüntüsü alır.
//   node tests/probe.mjs "ayna.html?autostart=1" faceA out.png [bekleme_ms] [genişlik] [yükseklik] [headed]
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [url, fixture, out, wait = "6000", w = "390", h = "844", headed] = process.argv.slice(2);
const PORT = 8792;
const server = spawn(process.execPath, [path.join(ROOT, "scripts/serve.mjs"), `--port=${PORT}`], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));
const browser = await chromium.launch({ channel: "chrome", headless: !headed, args: [
  "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  `--use-file-for-fake-video-capture=${path.join(ROOT, "tests/.tmp", fixture + ".mjpeg")}`,
  "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-gpu" ] });
try {
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  page.on("console", (m) => console.log(`[${m.type()}]`, m.text().slice(0, 300)));
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  page.on("requestfailed", (r) => console.log("[requestfailed]", r.url()));
  page.on("response", (r) => { if (r.status() >= 400) console.log("[http", r.status() + "]", r.url()); });
  await page.goto(`http://localhost:${PORT}/${url}`);
  await page.waitForTimeout(+wait);
  console.log("dataset:", JSON.stringify(await page.evaluate(() => ({ ...document.body.dataset }))));
  console.log("state:", JSON.stringify(await page.evaluate(() => { const s = window.__mahremar; if (!s) return null; return { hasFace: s.hasFace, values: s.values, last: s.last, speed: s.speed, scale: s.headset && s.headset.scale.x, active: s.active, step: s.step }; })));
  await page.screenshot({ path: out });
} finally { await browser.close(); server.kill(); }
