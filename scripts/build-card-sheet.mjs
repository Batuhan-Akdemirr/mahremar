// Yazdırılabilir kart sayfasını üretir: docs/mahremar-kartlar.pdf (A4, 2 sayfa).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { CARDS } from "../src/content.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const img = (id) => `data:image/png;base64,${fs.readFileSync(path.join(ROOT, "assets", "cards", `${id}.png`)).toString("base64")}`;
const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; } body { margin: 0; font-family: Helvetica, Arial, sans-serif; color: #0b1020; }
.page { width: 210mm; height: 297mm; padding: 12mm 14mm; page-break-after: always; display: flex; flex-direction: column; }
h1 { font-size: 20pt; margin: 0; } h1 span { color: #0891b2; }
p { margin: 2mm 0 0; font-size: 10pt; line-height: 1.4; color: #334155; }
.grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 7mm 10mm; place-items: center; margin-top: 6mm; }
.cut { border: 0.3mm dashed #94a3b8; padding: 2mm; border-radius: 3mm; }
.cut img { display: block; width: 80mm; height: 112mm; }
.big { flex: 1; display: grid; place-items: center; }
.big img { width: 150mm; height: 210mm; }
ol { font-size: 10pt; color: #334155; margin: 2mm 0 0; padding-left: 5mm; line-height: 1.45; }
</style></head><body>
<section class="page">
  <h1>Mahrem<span>AR</span> · AR kartları</h1>
  <p>Kartları kesik çizgiden kesin ya da sayfayı olduğu gibi kullanın. Uygulamada <b>Kart Modu</b>'nu açıp bir kartı kameraya gösterin. Kartlar ekrandan gösterildiğinde de çalışır; parlak ışık yansımasından kaçının.</p>
  <div class="grid">${CARDS.map((c) => `<div class="cut"><img src="${img(c.id)}" alt="${c.title.tr}"></div>`).join("")}</div>
  <ol><li>Kartı düz tutun; tamamı kamerada görünsün.</li><li>Sahne belirince üç adımı izleyin: Toplanan, Çıkarılan, Korunma.</li><li>Soruyu yanıtlayıp sıradaki karta geçin.</li></ol>
</section>
${CARDS.map((c, i) => `<section class="page"><h1>Mahrem<span>AR</span> · Kart ${i + 1}: ${c.title.tr}</h1><p>Sınıfta ya da sunumda uzaktan göstermek için büyük boy kart.</p><div class="big"><img src="${img(c.id)}" alt="${c.title.tr}"></div></section>`).join("")}
</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
const out = path.join(ROOT, "docs", "mahremar-kartlar.pdf");
await page.pdf({ path: out, format: "A4", printBackground: true });
await browser.close();
console.log("kart sayfası:", out);
