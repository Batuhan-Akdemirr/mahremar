// Uçtan uca testlerin ortak yardımcıları.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const BASE = "http://localhost:8794/";
const GL = ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

// MediaPipe'ın kendi bilgi satırları (hata değildir, kütüphane konsola yazar)
const LIBRARY_NOISE = [/XNNPACK delegate/, /gl_context\.cc/, /face_landmarker_graph\.cc/, /Graph successfully started/, /GL version/];

/**
 * Sahte kamerayla (ya da kamerasız) bir tarayıcı açar ve sayfayı izlemeye alır.
 * @param {{camera?:string|null, permission?:boolean, viewport?:{width:number,height:number}}} o
 *   camera: tests/.tmp içindeki .mjpeg dosyasının adı; null ise kamera izni verilmez
 */
export async function open(o = {}) {
  const { camera = null, viewport = { width: 390, height: 844 } } = o;
  const args = [...GL];
  if (camera) {
    const file = path.join(ROOT, "tests", ".tmp", `${camera}.mjpeg`);
    if (!fs.existsSync(file)) throw new Error(`Sahte kamera videosu yok: ${file}. Önce "npm run build:fixtures" çalıştırın.`);
    args.push("--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${file}`);
  }
  const browser = await chromium.launch({ channel: "chrome", args });
  const context = await browser.newContext({ viewport, baseURL: BASE, acceptDownloads: true, locale: o.locale || "tr-TR" });
  const page = await context.newPage();
  const problems = [], external = [];
  page.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const text = m.text();
    if (LIBRARY_NOISE.some((re) => re.test(text))) return;
    problems.push(`[${m.type()}] ${text}`);
  });
  page.on("pageerror", (e) => problems.push(`[pageerror] ${e.message}`));
  page.on("request", (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith("data:") && !u.startsWith("blob:")) external.push(u); });
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`[http ${r.status()}] ${r.url()}`); });
  return { browser, context, page, problems, external, close: () => browser.close() };
}

/** Konsol temiz ve dışarıya istek yok. */
export function expectClean(session, allow = []) {
  const left = session.problems.filter((p) => !allow.some((re) => re.test(p)));
  expect(left, "konsol hatası ya da uyarısı olmamalı").toEqual([]);
  expect(session.external, "uygulama dış adrese istek yapmamalı").toEqual([]);
}
