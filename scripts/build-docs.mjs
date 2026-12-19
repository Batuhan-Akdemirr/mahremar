// Belgeleri üretir: Markdown -> DOCX (pandoc) ve Markdown -> HTML -> PDF (Chrome).
//   node scripts/build-docs.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "docs", "src"), OUT = path.join(ROOT, "docs");
const DOCS = [["kullanim-kilavuzu", "mahremar-kullanim-kilavuzu"], ["teknik-rapor", "mahremar-teknik-rapor"]];

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [src, out] of DOCS) {
    const md = path.join(SRC, `${src}.md`), html = path.join(SRC, `.${src}.html`);
    execFileSync("pandoc", [md, "-o", path.join(OUT, `${out}.docx`), "--resource-path", SRC], { cwd: SRC });
    execFileSync("pandoc", [md, "-s", "-o", html, "--css", "belge.css", "--metadata", "pagetitle=" + out], { cwd: SRC });
    const page = await browser.newPage();
    await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
    await page.pdf({
      path: path.join(OUT, `${out}.pdf`), format: "A4", printBackground: true, displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: '<div style="width:100%;font-size:8pt;color:#64748b;text-align:center;font-family:Helvetica,Arial,sans-serif">MahremAR · <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      margin: { top: "20mm", bottom: "20mm", left: "18mm", right: "18mm" },
    });
    await page.close();
    fs.rmSync(html);
    console.log("belge:", `${out}.docx`, `${out}.pdf`);
  }
  // Sunum: 16:9 slaytlar
  const slides = path.join(SRC, "sunum.html");
  if (fs.existsSync(slides)) {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(slides).href, { waitUntil: "load" });
    await page.pdf({ path: path.join(OUT, "mahremar-sunum.pdf"), width: "338.67mm", height: "190.5mm", printBackground: true });
    await page.close();
    console.log("sunum: mahremar-sunum.pdf");
  }
} finally { await browser.close(); }
