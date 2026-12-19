// Ayna Modu: MindAR yüz izleme ile sanal VR başlığı, canlı baş hareketi paneli ve hareket imzası.
// Tüm hesaplama bu cihazda yapılır; hiçbir veri kaydedilmez ya da gönderilmez.
import * as THREE from "three";
import { MindARThree } from "../vendor/mindar/mindar-face-three.prod.js";
import { t, num, applyI18n } from "./i18n.js";
import { $, show, toast, cover, showError, param } from "./ui.js";
import { checkCamera, hasWebGL, withTimeout } from "./camera.js";
import { makeHeadset, animateHeadset, addLights } from "./models.js";
import { eulerFromMatrix, faceRatios, computeFeatures, similarity, verdict, glyphValues } from "./signature.js";

const RECORD_SECONDS = Math.min(30, Math.max(1, Number(param("rec")) || 10));
const WINDOW_MS = 8000;          // canlı grafikte gösterilen süre
const LOST_ABORT_MS = 1200;      // kayıt sırasında yüz bu kadar kaybolursa kayıt iptal edilir
const ANCHOR_LANDMARK = 168;     // iki gözün arası

const state = {
  mindar: null, headset: null, running: false, headsetOn: true,
  hasFace: false, lastSeen: 0, last: null, speed: 0, blinks: 0, blinkClosed: false, values: 0,
  history: [],                    // canlı grafik için son örnekler
  recording: null,                // { start, samples, ratioSum, ratioN }
  slots: { A: null, B: null },
};
window.__mahremar = state;        // otomatik testler için

applyI18n();
$("btnHeadset").textContent = t("mirror.headset.on");
$("statusText").textContent = t("mirror.noface");
$("btnStart").addEventListener("click", start);
$("btnRetry").addEventListener("click", start);
$("btnRecord").addEventListener("click", beginRecording);
$("btnCancel").addEventListener("click", () => endRecording(false));
$("btnHeadset").addEventListener("click", toggleHeadset);
$("btnClose").addEventListener("click", () => show($("sigModal"), false));
$("btnAgain").addEventListener("click", () => { show($("sigModal"), false); beginRecording(); });
$("btnClear").addEventListener("click", clearSlots);
$("btnSave").addEventListener("click", saveCard);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") show($("sigModal"), false); });
// Sayfa arka plana alınınca kayıt yarıda kalmasın
document.addEventListener("visibilitychange", () => { if (document.hidden && state.recording) endRecording(false); });

if (param("autostart") === "1") start();

async function start() {
  if (state.running) return;
  if (!hasWebGL()) { showError("unsupported"); return; }
  cover("loading", t("cam.starting"));
  const cam = await checkCamera("user");
  if (!cam.ok) { showError(cam.reason); return; }
  cover("loading", t("cam.loading"));
  try {
    const mindar = new MindARThree({ container: $("ar"), uiLoading: "no", uiScanning: "no", uiError: "no" });
    state.mindar = mindar;
    addLights(mindar.scene);

    // Yüzün arkasında kalan bantları gizlemek için görünmez yüz ağı
    const occluder = mindar.addFaceMesh();
    occluder.material = new THREE.MeshBasicMaterial({ colorWrite: false });
    occluder.renderOrder = -1;
    mindar.scene.add(occluder);

    const anchor = mindar.addAnchor(ANCHOR_LANDMARK);
    state.headset = makeHeadset("#22d3ee");
    state.headset.visible = state.headsetOn;
    anchor.group.add(state.headset);

    await withTimeout(mindar.start(), 60000, "İzleme zamanında başlamadı");
    state.running = true;
    cover(null);
    show($("hud"));
    delete document.body.dataset.error;
    document.body.dataset.ready = "1";
    mindar.renderer.setAnimationLoop(frame);
  } catch (e) {
    console.error("Ayna modu başlatılamadı", e);
    try { state.mindar && state.mindar.video && state.mindar.stop(); } catch { /* zaten durmuş */ }
    $("ar").replaceChildren();
    state.mindar = null;
    showError("unknown");
  }
}

function toggleHeadset() {
  state.headsetOn = !state.headsetOn;
  if (state.headset) state.headset.visible = state.headsetOn;
  $("btnHeadset").textContent = t(state.headsetOn ? "mirror.headset.on" : "mirror.headset.off");
}

function frame() {
  const { mindar } = state;
  const now = performance.now();
  const est = mindar.getLatestEstimate();
  const time = now / 1000;

  if (est && est.faceMatrix) {
    const e = eulerFromMatrix(est.faceMatrix);
    const blink = blinkLevel(est.blendshapes);
    const sample = { t: now, yaw: e.yaw, pitch: e.pitch, roll: e.roll, blink };
    if (state.last) {
      const dt = (now - state.last.t) / 1000;
      if (dt > 0 && dt < 0.5) {
        const inst = Math.hypot(e.yaw - state.last.yaw, e.pitch - state.last.pitch, e.roll - state.last.roll) / dt;
        state.speed += (inst - state.speed) * 0.2;
      }
    }
    if (!state.blinkClosed && blink > 0.5) { state.blinkClosed = true; state.blinks++; }
    else if (state.blinkClosed && blink < 0.3) state.blinkClosed = false;
    state.last = sample;
    state.values += 4;
    state.history.push(sample);
    while (state.history.length && now - state.history[0].t > WINDOW_MS) state.history.shift();
    state.lastSeen = now;
    if (!state.hasFace) setFace(true);

    // Başlığı yüz genişliğine göre ölçekle (çapa birimi = yüz ölçeği)
    if (state.headset && est.metricLandmarks && est.faceScale) {
      const lm = est.metricLandmarks;
      const w = Math.hypot(lm[234][0] - lm[454][0], lm[234][1] - lm[454][1], lm[234][2] - lm[454][2]) / est.faceScale;
      const target = w * 1.12;
      const cur = state.headset.scale.x;
      state.headset.scale.setScalar(cur === 1 && !state.headset.userData.sized ? target : cur + (target - cur) * 0.2);
      state.headset.userData.sized = true;
      state.headset.position.set(0, -0.02 * target, 0.1 * target);
    }

    if (state.recording) {
      const r = state.recording;
      r.samples.push(sample);
      if (r.samples.length % 5 === 0) {
        const ratios = faceRatios(est.metricLandmarks);
        if (ratios) { ratios.forEach((v, i) => { r.ratioSum[i] += v; }); r.ratioN++; }
      }
    }
  } else if (state.hasFace && now - state.lastSeen > 350) {
    setFace(false);
  }

  if (state.recording) {
    const r = state.recording, elapsed = (now - r.start) / 1000;
    $("recFill").style.width = `${Math.min(100, (elapsed / RECORD_SECONDS) * 100)}%`;
    if (now - state.lastSeen > LOST_ABORT_MS) { endRecording(false); toast(t("mirror.lost"), 3500); }
    else if (elapsed >= RECORD_SECONDS) endRecording(true);
  }

  if (state.headset) animateHeadset(state.headset, time);
  renderHud(now);
  mindar.renderer.render(mindar.scene, mindar.camera);
}

function blinkLevel(bs) {
  if (!bs || !bs.categories) return 0;
  let l = 0, r = 0;
  for (const c of bs.categories) {
    if (c.categoryName === "eyeBlinkLeft") l = c.score;
    else if (c.categoryName === "eyeBlinkRight") r = c.score;
  }
  return (l + r) / 2;
}

function setFace(on) {
  state.hasFace = on;
  if (!on) { state.last = null; state.speed = 0; }
  $("status").classList.toggle("on", on);
  $("statusText").textContent = t(on ? "mirror.tracking" : "mirror.noface");
  show($("noface"), !on && !state.recording);
  $("btnRecord").disabled = !on;
  document.body.dataset.face = on ? "1" : "0";
}

let lastText = 0;
function renderHud(now) {
  const s = state.last;
  const set = (fillId, valId, v, lim) => {
    const pct = Math.max(-1, Math.min(1, v / lim)) * 50;
    const el = $(fillId);
    el.style.left = `${pct >= 0 ? 50 : 50 + pct}%`;
    el.style.width = `${Math.abs(pct)}%`;
    if (now - lastText > 100) $(valId).textContent = `${num(v)}°`;
  };
  set("gYaw", "vYaw", s ? s.yaw : 0, 60);
  set("gPitch", "vPitch", s ? s.pitch : 0, 45);
  set("gRoll", "vRoll", s ? s.roll : 0, 45);
  if (now - lastText > 100) {
    $("sSpeed").textContent = `${num(state.speed)}°/s`;
    $("sBlinks").textContent = num(state.blinks);
    $("sValues").textContent = num(state.values);
    lastText = now;
  }
  drawSpark(now);
}

function drawSpark(now) {
  const c = $("spark"), ctx = c.getContext("2d"), w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  const series = [["yaw", "#22d3ee", 60], ["pitch", "#fbbf24", 45], ["roll", "#f472b6", 45]];
  for (const [key, color, lim] of series) {
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.beginPath();
    let started = false, prevT = 0;
    for (const s of state.history) {
      const x = w - ((now - s.t) / WINDOW_MS) * w;
      const y = h / 2 - Math.max(-1, Math.min(1, s[key] / lim)) * (h / 2 - 4);
      if (!started || s.t - prevT > 400) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      prevT = s.t;
    }
    ctx.stroke();
  }
}

// ---------- Kayıt ve imza ----------

function beginRecording() {
  if (!state.hasFace || state.recording) return;
  state.recording = { start: performance.now(), samples: [], ratioSum: [0, 0, 0, 0, 0], ratioN: 0 };
  show($("idleRow"), false); show($("recRow"), true);
  $("recFill").style.width = "0%";
  document.body.dataset.recording = "1";
}

function endRecording(completed) {
  const r = state.recording;
  if (!r) return;
  state.recording = null;
  show($("recRow"), false); show($("idleRow"), true);
  delete document.body.dataset.recording;
  if (!completed) return;
  const ratios = r.ratioN ? r.ratioSum.map((v) => v / r.ratioN) : null;
  const features = computeFeatures(r.samples, ratios);
  // İlk kayıt A'ya, sonrakiler B'ye yazılır; ham örnekler saklanmaz.
  if (!state.slots.A) state.slots.A = features; else state.slots.B = features;
  showSignature();
}

function clearSlots() {
  state.slots.A = null; state.slots.B = null;
  show($("sigModal"), false);
  toast(t("cmp.cleared"));
}

function featureRows(f) {
  return [
    ["sig.rangeYaw", `${num(f.rangeYaw)}${t("sig.unit.deg")}`],
    ["sig.rangePitch", `${num(f.rangePitch)}${t("sig.unit.deg")}`],
    ["sig.rangeRoll", `${num(f.rangeRoll)}${t("sig.unit.deg")}`],
    ["sig.meanSpeed", `${num(f.meanSpeed)} ${t("sig.unit.dps")}`],
    ["sig.tempo", `${num(f.tempo, 1)} ${t("sig.unit.hz")}`],
    ["sig.yawShare", `${t("sig.unit.pct")}${num(f.yawShare * 100)}`],
    ["sig.blinkRate", `${num(f.blinkRate)} ${t("sig.unit.bpm")}`],
  ];
}

function showSignature() {
  const { A, B } = state.slots;
  const latest = B || A;
  $("sigTitle").textContent = B ? t("cmp.title") : t("sig.title");
  $("sigSub").textContent = t("sig.subtitle", { n: num(latest.valueCount), s: num(Math.round(latest.duration)) });

  const cards = $("sigCards");
  cards.replaceChildren();
  for (const [slot, f] of [["A", A], ["B", B]]) {
    if (!f) continue;
    const div = document.createElement("div");
    div.className = "sig-card";
    const canvas = document.createElement("canvas");
    canvas.width = 380; canvas.height = 380;
    drawGlyph(canvas, f, slot);
    const label = document.createElement("b");
    label.textContent = t(`sig.slot${slot}`);
    div.append(canvas, label);
    cards.append(div);
  }

  const feat = $("sigFeat");
  feat.replaceChildren();
  const rowsA = featureRows(A), rowsB = B ? featureRows(B) : null;
  rowsA.forEach(([key, val], i) => {
    const row = document.createElement("div"), k = document.createElement("span"), v = document.createElement("span");
    k.textContent = t(key);
    v.textContent = rowsB ? `${val}  ·  ${rowsB[i][1]}` : val;
    row.append(k, v); feat.append(row);
  });

  const res = $("cmpResult");
  if (B) {
    const s = similarity(A, B), v = verdict(s.score);
    res.className = `result ${v}`;
    $("cmpScore").textContent = `%${s.score}`;
    $("cmpLabel").textContent = t(`cmp.${v}`);
    $("cmpMotion").textContent = `${t("cmp.motion")}: %${s.motion}`;
    $("cmpShape").textContent = s.shape === null ? "" : `${t("cmp.shape")}: %${s.shape}`;
    show(res, true);
    $("sigExplain").textContent = t("cmp.note");
    state.lastComparison = s;
  } else {
    show(res, false);
    $("sigExplain").textContent = `${t("sig.explain")} ${t("sig.compare.hint")}`;
  }
  $("btnAgain").textContent = t("sig.again");
  show($("sigModal"), true);
  $("btnAgain").focus({ preventScroll: true });
}

/** İmzayı halka biçiminde çizer: her çubuk bir öznitelik bileşimidir. */
function drawGlyph(canvas, f, slot, cx = canvas.width / 2, cy = canvas.height / 2, R = canvas.width / 2 - 8, clear = true) {
  const ctx = canvas.getContext("2d");
  if (clear) { ctx.fillStyle = "#0a1128"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  const vals = glyphValues(f, 64);
  const hue = Math.round(((f.ratios ? f.ratios[0] * 997 : 0) + f.rangeYaw * 3 + f.tempo * 90) % 360);
  for (let ring = 0; ring < 3; ring++) {
    const r0 = R * (0.3 + ring * 0.23), span = R * 0.2;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[(i + ring * 21) % vals.length];
      const a0 = (i / vals.length) * Math.PI * 2 - Math.PI / 2, a1 = a0 + (Math.PI * 2 / vals.length) * 0.62;
      ctx.beginPath();
      ctx.arc(cx, cy, r0 + span * v, a0, a1);
      ctx.arc(cx, cy, r0, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = `hsl(${(hue + ring * 38 + v * 40) % 360} 85% ${48 + v * 22}%)`;
      ctx.fill();
    }
  }
  ctx.fillStyle = "#f1f5ff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `800 ${Math.round(R * 0.36)}px -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
  ctx.fillText(slot, cx, cy + R * 0.01);
}

/** İmza kartını PNG olarak indirir. Görüntü cihazda üretilir. */
function saveCard() {
  const { A, B } = state.slots;
  if (!A) return;
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b1020"; ctx.fillRect(0, 0, W, H);
  const font = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = "#f1f5ff"; ctx.font = `800 64px ${font}`; ctx.fillText("Mahrem", 70, 120);
  const mw = ctx.measureText("Mahrem").width;
  ctx.fillStyle = "#22d3ee"; ctx.fillText("AR", 70 + mw, 120);
  ctx.fillStyle = "#b6c2e2"; ctx.font = `600 34px ${font}`;
  ctx.fillText(B ? t("cmp.title") : t("sig.title"), 70, 176);

  if (B) { drawGlyph(c, A, "A", 290, 470, 220, false); drawGlyph(c, B, "B", 790, 470, 220, false); }
  else drawGlyph(c, A, "A", W / 2, 480, 260, false);

  let y = 800;
  ctx.textAlign = "left";
  if (B) {
    const s = similarity(A, B), v = verdict(s.score);
    ctx.fillStyle = v === "same" ? "#fda4af" : v === "unsure" ? "#fbbf24" : "#4ade80";
    ctx.font = `800 96px ${font}`; ctx.fillText(`%${s.score}`, 70, y + 40);
    ctx.font = `700 40px ${font}`; ctx.fillText(t(`cmp.${v}`), 330, y + 30);
    y += 110;
  }
  const rowsA = featureRows(A), rowsB = B ? featureRows(B) : null;
  ctx.font = `600 32px ${font}`;
  rowsA.forEach(([key, val], i) => {
    ctx.fillStyle = "#b6c2e2"; ctx.textAlign = "left"; ctx.fillText(t(key), 70, y);
    ctx.fillStyle = "#f1f5ff"; ctx.textAlign = "right"; ctx.fillText(rowsB ? `${val}  ·  ${rowsB[i][1]}` : val, W - 70, y);
    y += 52;
  });
  ctx.fillStyle = "#4ade80"; ctx.textAlign = "left"; ctx.font = `600 28px ${font}`;
  ctx.fillText(t("mirror.local"), 70, H - 60);

  c.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mahremar-hareket-imzasi.png";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    state.savedCard = true;
  }, "image/png");
}
