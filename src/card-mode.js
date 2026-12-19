// Kart Modu: MindAR görüntü izleme ile dört AR kartı. Kamera yoksa aynı sahneler kamerasız gösterilir.
import * as THREE from "three";
import { MindARThree } from "../vendor/mindar/mindar-image-three.prod.js";
import { t, L, applyI18n } from "./i18n.js";
import { $, show, cover, showError, param } from "./ui.js";
import { checkCamera, hasWebGL, withTimeout } from "./camera.js";
import { addLights } from "./models.js";
import { createScene } from "./scenes.js";
import { CARDS, STEP_LABELS, SOURCES } from "./content.js";

const CARD_ASPECT = 1008 / 720;

const state = {
  mode: null,                 // "ar" | "demo"
  mindar: null, renderer: null, camera: null, scene: null,
  scenes: [],                 // her kart için { group, setStep, update, pulse }
  active: null,               // sayfada gösterilen kartın sırası
  visible: null,              // kamerada şu an görünen kartın sırası (AR)
  step: 0,
  progress: CARDS.map(() => ({ step: 0, answered: null })),
  demo: { yaw: 0.35, pitch: -0.45, dragging: false, auto: true },
};
window.__mahremar = state;

applyI18n();
$("statusText").textContent = t("cards.scan");
$("btnStart").addEventListener("click", startAR);
$("btnRetry").addEventListener("click", startAR);
$("btnDemo").addEventListener("click", startDemo);
$("btnErrDemo").addEventListener("click", startDemo);
$("btnPrev").addEventListener("click", () => setStep(state.step - 1));
$("btnNext").addEventListener("click", () => (state.step < 2 ? setStep(state.step + 1) : showQuiz()));
$("btnReview").addEventListener("click", () => { show($("quizView"), false); show($("stepView"), true); setStep(2); });
$("btnNextCard").addEventListener("click", nextCard);
$("btnRestart").addEventListener("click", restart);
$("ar").addEventListener("pointerdown", (e) => {
  if (state.mode === "demo") { state.demo.dragging = true; state.demo.auto = false; state.demo.x = e.clientX; state.demo.y = e.clientY; }
  const i = state.mode === "ar" ? state.visible : state.active;
  if (i !== null && state.scenes[i]) state.scenes[i].pulse();
});
window.addEventListener("pointermove", (e) => {
  const d = state.demo;
  if (!d.dragging) return;
  d.yaw = Math.max(-1.2, Math.min(1.2, d.yaw + (e.clientX - d.x) * 0.008));
  d.pitch = Math.max(-1.2, Math.min(0.1, d.pitch + (e.clientY - d.y) * 0.008));
  d.x = e.clientX; d.y = e.clientY;
});
window.addEventListener("pointerup", () => { state.demo.dragging = false; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") show($("summary"), false); });

for (const src of SOURCES) { const li = document.createElement("li"); li.textContent = src; $("sumSources").append(li); }

if (param("demo") === "1") startDemo();
else if (param("autostart") === "1") startAR();

function buildScenes() {
  state.scenes = CARDS.map((card) => createScene(card));
}

// ---------- Artırılmış gerçeklik ----------
async function startAR() {
  if (state.mode) return;
  if (!hasWebGL()) { showError("unsupported"); return; }
  cover("loading", t("cam.starting"));
  const cam = await checkCamera("environment");
  if (!cam.ok) { showError(cam.reason); return; }
  cover("loading", t("cam.loading"));
  try {
    // Hedef dosyası yoksa MindAR beklemede kalır; bu yüzden önce dosyanın varlığı doğrulanır.
    const targetSrc = param("targets") || "assets/targets.mind";
    const head = await fetch(targetSrc, { method: "HEAD" });
    if (!head.ok) throw new Error(`Hedef dosyası yüklenemedi (${head.status}): ${targetSrc}`);
    const mindar = new MindARThree({
      container: $("ar"), imageTargetSrc: targetSrc, maxTrack: 1,
      uiLoading: "no", uiScanning: "no", uiError: "no",
    });
    state.mindar = mindar;
    addLights(mindar.scene);
    buildScenes();
    CARDS.forEach((card, i) => {
      const anchor = mindar.addAnchor(i);
      anchor.group.add(state.scenes[i].group);
      anchor.onTargetFound = () => onFound(i);
      anchor.onTargetLost = () => onLost(i);
    });
    await withTimeout(mindar.start(), 60000, "İzleme zamanında başlamadı");
    state.mode = "ar";
    state.renderer = mindar.renderer; state.scene = mindar.scene; state.camera = mindar.camera;
    cover(null);
    show($("hud")); show($("scan"));
    delete document.body.dataset.error;
    document.body.dataset.ready = "ar";
    startLoop();
  } catch (e) {
    console.error("Kart modu başlatılamadı", e);
    try { state.mindar && state.mindar.video && state.mindar.stop(); } catch { /* zaten durmuş */ }
    $("ar").replaceChildren();
    state.mindar = null; state.scenes = [];
    showError("unknown");
  }
}

function onFound(i) {
  state.visible = i;
  show($("scan"), false);
  $("status").classList.add("on");
  $("statusText").textContent = L(CARDS[i].title);
  document.body.dataset.target = CARDS[i].id;
  if (state.active !== i) openCard(i);
}

function onLost(i) {
  if (state.visible !== i) return;
  state.visible = null;
  $("status").classList.remove("on");
  $("statusText").textContent = t("cards.scan");
  delete document.body.dataset.target;
  // Kart kaybolsa da açık olan sayfa kapanmaz; yalnızca hiç kart açılmadıysa tarama ipucu gösterilir.
  if (state.active === null) show($("scan"));
}

// ---------- Kamerasız gösterim ----------
function startDemo() {
  if (state.mode) return;
  if (!hasWebGL()) { showError("unsupported"); return; }
  const container = $("ar");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x070b18);
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 20);
  addLights(scene);
  buildScenes();
  const loader = new THREE.TextureLoader();
  state.demo.pivot = new THREE.Group();
  scene.add(state.demo.pivot);
  state.demo.holders = CARDS.map((card, i) => {
    const holder = new THREE.Group();
    const tex = loader.load(`assets/cards/${card.id}.png`);
    tex.encoding = THREE.sRGBEncoding;
    holder.add(new THREE.Mesh(new THREE.PlaneGeometry(1, CARD_ASPECT), new THREE.MeshBasicMaterial({ map: tex })));
    holder.add(state.scenes[i].group);
    holder.visible = false;
    state.demo.pivot.add(holder);
    return holder;
  });
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Kart ve üstündeki sahne dar ekranlarda da sığsın; alt sayfa için yukarı kaydır
    const portrait = h > w;
    camera.position.set(0, portrait ? -0.55 : -0.1, portrait ? 4.3 : 3.1);
    if (!portrait) state.demo.pivot.position.x = -0.55; else state.demo.pivot.position.x = 0;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", resize);
  state.mode = "demo";
  state.renderer = renderer; state.scene = scene; state.camera = camera;
  resize();
  cover(null);
  show($("hud"));
  $("status").classList.add("on");
  $("statusText").textContent = t("cards.demo.badge");
  const picker = $("picker");
  CARDS.forEach((card, i) => {
    const b = document.createElement("button");
    b.className = "btn small"; b.textContent = `${i + 1}. ${L(card.title)}`;
    b.addEventListener("click", () => openCard(i));
    picker.append(b);
  });
  show(picker);
  document.body.dataset.ready = "demo";
  openCard(Math.min(CARDS.length - 1, Math.max(0, (Number(param("card")) || 1) - 1)));
  startLoop();
}

// ---------- Ortak döngü ----------
function startLoop() {
  const clock = new THREE.Clock();
  state.renderer.setAnimationLoop(() => {
    const dt = Math.min(0.1, clock.getDelta()), time = clock.elapsedTime;
    if (state.mode === "demo") {
      const d = state.demo;
      if (d.auto) d.yaw = 0.35 * Math.sin(time * 0.5);
      d.pivot.rotation.set(d.pitch, d.yaw, 0);
      if (state.active !== null) state.scenes[state.active].update(dt, time);
    } else if (state.visible !== null) {
      state.scenes[state.visible].update(dt, time);
    }
    state.renderer.render(state.scene, state.camera);
  });
}

// ---------- Kart sayfası ----------
function openCard(i) {
  state.active = i;
  const card = CARDS[i], p = state.progress[i];
  if (state.mode === "demo") state.demo.holders.forEach((h, k) => { h.visible = k === i; });
  $("sheet").style.setProperty("--card", card.color);
  $("cardNum").textContent = String(i + 1);
  $("cardTitle").textContent = L(card.title);
  $("cardTag").textContent = L(card.tagline);
  const steps = $("steps");
  steps.replaceChildren();
  STEP_LABELS.forEach((label, k) => {
    const b = document.createElement("button");
    b.className = "step"; b.setAttribute("role", "tab"); b.textContent = `${k + 1}. ${L(label)}`;
    b.addEventListener("click", () => setStep(k));
    steps.append(b);
  });
  show($("sheet")); show($("quizView"), false); show($("stepView"), true);
  renderProgress();
  document.body.dataset.card = card.id;
  if (p.answered !== null) showQuiz(); else setStep(p.step);
}

function setStep(k) {
  const i = state.active;
  if (i === null) return;
  k = Math.max(0, Math.min(2, k));
  state.step = k;
  state.progress[i].step = k;
  state.scenes[i].setStep(k);
  [...$("steps").children].forEach((b, n) => b.setAttribute("aria-selected", n === k ? "true" : "false"));
  $("cardText").textContent = L(CARDS[i].steps[k]);
  $("btnPrev").disabled = k === 0;
  $("btnNext").textContent = k < 2 ? t("cards.next") : t("cards.toquiz");
  document.body.dataset.step = String(k);
}

function showQuiz() {
  const i = state.active, card = CARDS[i], p = state.progress[i];
  show($("stepView"), false); show($("quizView"), true);
  $("quizQ").textContent = L(card.quiz.q);
  const opts = $("quizOpts");
  opts.replaceChildren();
  card.quiz.options.forEach((o, k) => {
    const b = document.createElement("button");
    b.className = "btn"; b.textContent = L(o);
    b.addEventListener("click", () => answer(k));
    opts.append(b);
  });
  $("quizFb").replaceChildren();
  show($("quizNav"), false);
  document.body.dataset.step = "quiz";
  if (p.answered !== null) paintAnswer();
}

function answer(k) {
  const p = state.progress[state.active];
  if (p.answered !== null) return;
  p.answered = k;
  state.scenes[state.active].pulse();
  paintAnswer();
  renderProgress();
}

function paintAnswer() {
  const i = state.active, card = CARDS[i], p = state.progress[i], ok = p.answered === card.quiz.answer;
  [...$("quizOpts").children].forEach((b, k) => {
    b.disabled = true;
    if (k === card.quiz.answer) b.classList.add("right");
    else if (k === p.answered) b.classList.add("wrong");
  });
  const fb = $("quizFb"), strong = document.createElement("b"), rest = document.createElement("span");
  strong.className = ok ? "ok" : "no";
  strong.textContent = ok ? t("cards.correct") : `${t("cards.wrong")} ${L(card.quiz.options[card.quiz.answer])}.`;
  rest.textContent = ` ${L(card.quiz.why)}`;
  fb.replaceChildren(strong, rest);
  const allDone = state.progress.every((x) => x.answered !== null);
  $("btnNextCard").textContent = allDone ? t("cards.done") : t("cards.nextcard");
  show($("quizNav"), true);
  document.body.dataset.answered = ok ? "right" : "wrong";
}

function renderProgress() {
  const el = $("progress");
  el.replaceChildren();
  const done = state.progress.filter((p) => p.answered !== null).length;
  state.progress.forEach((p) => { const d = document.createElement("i"); if (p.answered !== null) d.className = "done"; el.append(d); });
  el.setAttribute("aria-label", t("cards.progress", { n: done, total: CARDS.length }));
  document.body.dataset.done = String(done);
}

function nextCard() {
  const allDone = state.progress.every((x) => x.answered !== null);
  if (allDone) { showSummary(); return; }
  if (state.mode === "demo") {
    const next = state.progress.findIndex((x) => x.answered === null);
    openCard(next);
  } else {
    // Sayfayı kapat ve yeni kart beklemeye geç
    show($("sheet"), false);
    state.active = null;
    delete document.body.dataset.card;
    if (state.visible === null) show($("scan"));
    else if (state.progress[state.visible].answered === null) openCard(state.visible);
    else show($("scan"));
  }
}

function showSummary() {
  const right = state.progress.filter((p, i) => p.answered === CARDS[i].quiz.answer).length;
  $("sumScore").textContent = t("cards.summary.score", { n: right, total: CARDS.length });
  show($("summary"));
  document.body.dataset.summary = String(right);
}

function restart() {
  state.progress.forEach((p) => { p.step = 0; p.answered = null; });
  show($("summary"), false);
  delete document.body.dataset.summary; delete document.body.dataset.answered;
  renderProgress();
  if (state.mode === "demo") openCard(0);
  else if (state.visible !== null) openCard(state.visible);
  else { show($("sheet"), false); state.active = null; show($("scan")); }
}
