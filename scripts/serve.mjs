// MahremAR yerel geliştirme sunucusu. Bağımlılığı yoktur.
//   node scripts/serve.mjs            -> http://localhost:8080
//   node scripts/serve.mjs --https    -> yerel ağda HTTPS (telefonla deneme için) + QR kod
import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const useHttps = args.includes("--https");
const portArg = args.find((a) => a.startsWith("--port="));
const PORT = portArg ? Number(portArg.split("=")[1]) : useHttps ? 8443 : 8080;

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".wasm": "application/wasm", ".mind": "application/octet-stream", ".task": "application/octet-stream",
  ".pdf": "application/pdf", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8",
};

function handler(req, res) {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end("Bad request"); return; }
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403).end("Forbidden"); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("404 – bulunamadı"); return; }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
      "Cache-Control": "no-cache",
    });
    if (req.method === "HEAD") { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
}

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list || []) if (i.family === "IPv4" && !i.internal) return i.address;
  return null;
}

function ensureCert(ip) {
  const dir = path.join(ROOT, ".cert");
  const key = path.join(dir, "key.pem"), cert = path.join(dir, "cert.pem"), stamp = path.join(dir, "ip.txt");
  if (fs.existsSync(key) && fs.existsSync(cert) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === String(ip)) return { key, cert };
  fs.mkdirSync(dir, { recursive: true });
  const san = `subjectAltName=DNS:localhost,IP:127.0.0.1${ip ? ",IP:" + ip : ""}`;
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "30", "-keyout", key, "-out", cert,
    "-subj", "/CN=MahremAR yerel", "-addext", san], { stdio: "ignore" });
  fs.writeFileSync(stamp, String(ip));
  return { key, cert };
}

if (useHttps) {
  const ip = lanAddress();
  const { key, cert } = ensureCert(ip);
  https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, handler).listen(PORT, "0.0.0.0", async () => {
    const url = `https://${ip || "localhost"}:${PORT}/`;
    console.log(`\nMahremAR HTTPS sunucusu çalışıyor: ${url}`);
    console.log("Telefon ve bilgisayar aynı Wi-Fi ağında olmalı.");
    console.log("Sertifika bu bilgisayarda üretildiği için tarayıcı uyarı gösterir: 'Gelişmiş' > 'Siteye ilerle' seç.\n");
    try { const qr = (await import("qrcode-terminal")).default; qr.generate(url, { small: true }); } catch { /* QR isteğe bağlı */ }
  });
} else {
  http.createServer(handler).listen(PORT, "127.0.0.1", () => console.log(`MahremAR çalışıyor: http://localhost:${PORT}/`));
}
