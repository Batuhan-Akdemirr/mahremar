// Dört AR kartını (SVG + PNG) üretir. Desenler tohumlu rastgele sayı üreteciyle çizilir;
// her kartın deseni farklıdır ve MindAR'ın öznitelik bulabilmesi için köşe ve kontrast bakımından zengindir.
//   node scripts/build-cards.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { CARDS } from "../src/content.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "assets", "cards");
export const CARD_W = 720, CARD_H = 1008;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ICONS = {
  // 200x200 kutuya çizilmiş simgeler
  hareket: (c) => `
    <rect x="30" y="70" width="140" height="70" rx="26" fill="${c}"/>
    <rect x="48" y="84" width="104" height="40" rx="14" fill="#0b1020"/>
    <circle cx="76" cy="104" r="11" fill="${c}"/><circle cx="124" cy="104" r="11" fill="${c}"/>
    <path d="M30 96 Q8 100 10 124" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M170 96 Q192 100 190 124" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M56 40 Q100 10 144 40" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M132 26 L146 41 L126 46" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60 168 L100 184 L140 168" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  goz: (c) => `
    <path d="M12 100 Q100 14 188 100 Q100 186 12 100 Z" fill="#fff"/>
    <circle cx="100" cy="100" r="44" fill="${c}"/>
    <circle cx="100" cy="100" r="20" fill="#0b1020"/>
    <circle cx="116" cy="84" r="9" fill="#fff"/>
    <path d="M40 40 L24 18 M100 26 L100 2 M160 40 L176 18" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  avatar: (c) => `
    <circle cx="100" cy="46" r="30" fill="${c}"/>
    <path d="M52 186 L62 104 Q100 78 138 104 L148 186 Z" fill="${c}"/>
    <rect x="76" y="34" width="48" height="18" rx="9" fill="#0b1020"/>
    <path d="M62 112 L22 150 M138 112 L178 150" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="22" cy="150" r="9" fill="#fff"/><circle cx="178" cy="150" r="9" fill="#fff"/>`,
  uygulama: (c) => `
    <rect x="18" y="18" width="72" height="72" rx="16" fill="${c}"/>
    <rect x="110" y="18" width="72" height="72" rx="16" fill="#fff"/>
    <rect x="18" y="110" width="72" height="72" rx="16" fill="#fff"/>
    <rect x="110" y="110" width="72" height="72" rx="16" fill="${c}"/>
    <path d="M40 54 L50 66 L70 42" stroke="#0b1020" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="146" cy="54" r="16" fill="#0b1020"/>
    <path d="M36 146 H72 M54 128 V164" stroke="#0b1020" stroke-width="9" stroke-linecap="round"/>
    <path d="M128 164 L146 128 L164 164 Z" fill="#0b1020"/>`,
};

function pattern(seed, color) {
  const r = rng(seed);
  const tones = [color, "#ffffff", "#93a4c7", color, "#ffffff", "#3b4b74"];
  const out = [];
  // Kartın tamamına dağılmış, tekrarsız çokgenler ve çizgiler
  for (let i = 0; i < 210; i++) {
    const x = r() * CARD_W, y = r() * CARD_H, s = 10 + r() * 46, rot = r() * 360;
    const fill = tones[Math.floor(r() * tones.length)];
    const kind = r();
    if (kind < 0.3) {
      const p = [0, 1, 2].map(() => `${(x + (r() - 0.5) * s * 2).toFixed(1)},${(y + (r() - 0.5) * s * 2).toFixed(1)}`).join(" ");
      out.push(`<polygon points="${p}" fill="${fill}"/>`);
    } else if (kind < 0.55) {
      out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${(s * (0.3 + r())).toFixed(1)}" fill="${fill}" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
    } else if (kind < 0.75) {
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s * 0.35).toFixed(1)}" fill="none" stroke="${fill}" stroke-width="${(2 + r() * 5).toFixed(1)}"/>`);
    } else {
      const x2 = x + (r() - 0.5) * 220, y2 = y + (r() - 0.5) * 220;
      out.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${fill}" stroke-width="${(1.5 + r() * 4).toFixed(1)}"/>`);
    }
  }
  // Küçük noktalar (ince ölçekli öznitelik)
  for (let i = 0; i < 260; i++) {
    out.push(`<rect x="${(r() * CARD_W).toFixed(1)}" y="${(r() * CARD_H).toFixed(1)}" width="${(3 + r() * 6).toFixed(1)}" height="${(3 + r() * 6).toFixed(1)}" fill="${tones[Math.floor(r() * tones.length)]}"/>`);
  }
  return out.join("\n");
}

export function cardSvg(card, index) {
  const c = card.color;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}">
  <rect width="${CARD_W}" height="${CARD_H}" fill="#0b1020"/>
  ${pattern(1000 + index * 7919, c)}
  <rect x="14" y="14" width="${CARD_W - 28}" height="${CARD_H - 28}" rx="34" fill="none" stroke="${c}" stroke-width="10"/>
  <rect x="150" y="250" width="420" height="420" rx="60" fill="#0b1020" stroke="${c}" stroke-width="8"/>
  <g transform="translate(210 310) scale(1.5)">${ICONS[card.id](c)}</g>
  <rect x="60" y="60" width="120" height="120" rx="28" fill="${c}"/>
  <text x="120" y="150" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="92" fill="#0b1020">${index + 1}</text>
  <rect x="${CARD_W - 340}" y="56" width="296" height="124" rx="26" fill="#0b1020"/>
  <text x="${CARD_W - 60}" y="112" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="44" fill="#ffffff">Mahrem<tspan fill="${c}">AR</tspan></text>
  <text x="${CARD_W - 60}" y="158" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="24" fill="#c7d2fe">AR kartı ${index + 1} / ${CARDS.length}</text>
  <rect x="50" y="742" width="${CARD_W - 100}" height="200" rx="34" fill="#0b1020" stroke="#ffffff" stroke-width="5"/>
  <text x="${CARD_W / 2}" y="832" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="62" fill="#ffffff">${card.title.tr}</text>
  <text x="${CARD_W / 2}" y="894" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="600" font-size="34" fill="${c}">${card.tagline.tr}</text>
</svg>`;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: CARD_W, height: CARD_H }, deviceScaleFactor: 1 });
  for (const [i, card] of CARDS.entries()) {
    const svg = cardSvg(card, i);
    fs.writeFileSync(path.join(OUT, `${card.id}.svg`), svg);
    await page.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    await page.screenshot({ path: path.join(OUT, `${card.id}.png`), clip: { x: 0, y: 0, width: CARD_W, height: CARD_H } });
    console.log("kart üretildi:", card.id);
  }
  await browser.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
