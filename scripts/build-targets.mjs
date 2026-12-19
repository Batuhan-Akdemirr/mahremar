// Kart görsellerinden MindAR hedef dosyasını (assets/targets.mind) derler.
// MindAR derleyicisi tarayıcıda çalıştığı için başsız Chrome kullanılır.
//   node scripts/build-targets.mjs
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { CARDS } from "../src/content.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8791;

const server = spawn(process.execPath, [path.join(ROOT, "scripts", "serve.mjs"), `--port=${PORT}`], { stdio: "ignore" });
try {
  await new Promise((r) => setTimeout(r, 600));
  const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.on("console", (m) => { if (m.type() === "error") console.log("[tarayıcı]", m.text()); });
  await page.goto(`http://localhost:${PORT}/scripts/blank.html`);
  const b64 = await page.evaluate(async (ids) => {
    const { Compiler } = await import("/vendor/mindar/mindar-image.prod.js");
    const images = await Promise.all(ids.map((id) => new Promise((res, rej) => {
      const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = `/assets/cards/${id}.png`;
    })));
    const compiler = new Compiler();
    await compiler.compileImageTargets(images, () => {});
    const buf = await compiler.exportData();
    let bin = ""; const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }, CARDS.map((c) => c.id));
  const out = path.join(ROOT, "assets", "targets.mind");
  fs.writeFileSync(out, Buffer.from(b64, "base64"));
  console.log("hedef dosyası yazıldı:", out, fs.statSync(out).size, "bayt");
  await browser.close();
} finally {
  server.kill();
}
