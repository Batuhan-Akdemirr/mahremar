// Kısa tanıtım kayıtları üretir: docs/demo-ayna.webm ve docs/demo-kart.webm
//   node scripts/build-demo.mjs      (önce: npm run build:fixtures)
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8796, BASE = `http://localhost:${PORT}/`, SIZE = { width: 390, height: 844 };
const TMP = path.join(ROOT, "tests", ".tmp", "video");
const server = spawn(process.execPath, [path.join(ROOT, "scripts", "serve.mjs"), `--port=${PORT}`], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));

async function record(camera, out, fn) {
  fs.rmSync(TMP, { recursive: true, force: true });
  const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${path.join(ROOT, "tests", ".tmp", camera + ".mjpeg")}`] });
  const context = await browser.newContext({ viewport: SIZE, locale: "tr-TR", recordVideo: { dir: TMP, size: SIZE } });
  const page = await context.newPage();
  await fn(page);
  await context.close(); await browser.close();
  const file = fs.readdirSync(TMP).find((f) => f.endsWith(".webm"));
  fs.copyFileSync(path.join(TMP, file), path.join(ROOT, "docs", out));
  console.log("kayıt:", out);
}
const wait = (page, ms) => page.waitForTimeout(ms);

try {
  await record("faceA", "demo-ayna.webm", async (page) => {
    await page.goto(BASE + "index.html"); await wait(page, 1500);
    await page.locator("#goMirror").click(); await wait(page, 1500);
    await page.locator("#btnStart").click();
    await page.waitForSelector("body[data-face='1']", { timeout: 60000 }); await wait(page, 4000);
    await page.locator("#btnRecord").click();
    await page.waitForSelector("#sigModal:not([hidden])", { timeout: 20000 }); await wait(page, 3500);
    await page.locator("#btnAgain").click();
    await page.waitForSelector("#cmpResult:not([hidden])", { timeout: 20000 }); await wait(page, 4000);
  });
  await record("card-goz", "demo-kart.webm", async (page) => {
    await page.goto(BASE + "kart.html"); await wait(page, 1500);
    await page.locator("#btnStart").click();
    await page.waitForSelector("body[data-target=goz]", { timeout: 60000 }); await wait(page, 3000);
    await page.locator("#btnNext").click(); await wait(page, 3500);
    await page.locator("#ar").click({ position: { x: 195, y: 250 } }); await wait(page, 1200);
    await page.locator("#btnNext").click(); await wait(page, 3500);
    await page.locator("#btnNext").click(); await wait(page, 1500);
    await page.locator("#quizOpts .btn").nth(1).click(); await wait(page, 3000);
  });
} finally { server.kill(); }
