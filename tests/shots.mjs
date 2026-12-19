// Geliştirme yardımcısı: kamerasız gösterimde 4 kart x 3 adımın ekran görüntülerini tek görselde toplar.
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8793, W = 390, H = 720;
const server = spawn(process.execPath, [path.join(ROOT, "scripts/serve.mjs"), `--port=${PORT}`], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log(`[${m.type()}]`, m.text().slice(0, 200)); });
  const shots = [];
  for (let c = 1; c <= 4; c++) {
    await page.goto(`http://localhost:${PORT}/kart.html?demo=1&card=${c}${process.argv[2] ? "&lang=" + process.argv[2] : ""}`);
    await page.waitForSelector("body[data-ready=demo]");
    for (let s = 0; s < 3; s++) {
      await page.locator("#steps .step").nth(s).click();
      await page.waitForTimeout(1500);
      shots.push((await page.screenshot({ clip: { x: 0, y: 40, width: W, height: 400 } })).toString("base64"));
    }
  }
  const sheet = await browser.newPage({ viewport: { width: W * 3, height: 400 * 4 } });
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,${W}px)">${shots.map((b) => `<img src="data:image/png;base64,${b}" width="${W}" height="400">`).join("")}</body>`);
  await sheet.screenshot({ path: path.join(ROOT, "tests/.tmp/shots/scenes.png") });
} finally { await browser.close(); server.kill(); }
