// Kart modunun dört 3B sahnesi. Her sahne kartın üzerinde durur:
// kart XY düzlemindedir (genişlik 1, yükseklik 1,4), +z izleyiciye bakar.
// Ortak arayüz: { group, setStep(0|1|2), update(dt, time), pulse() }
import * as THREE from "three";
import { makeHeadset, animateHeadset, makeLabel, Stream, makeShield } from "./models.js";
import { getLang } from "./i18n.js";

const RED = "#fb7185", GREEN = "#4ade80", WHITE = "#ffffff";
const tx = (tr, en) => (getLang() === "en" ? en : tr);
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...extra });

/** Etiket kümesi: adıma göre görünürlüğü yumuşakça değişen sprite'lar. */
class Labels {
  constructor(group) { this.group = group; this.items = []; }
  add(text, pos, step, opts) {
    const s = makeLabel(text, opts);
    s.position.copy(pos);
    s.material.opacity = 0;
    s.userData = { step, base: s.scale.clone() };
    this.items.push(s); this.group.add(s);
    return s;
  }
  update(dt, step) {
    for (const s of this.items) {
      const on = s.userData.step === step ? 1 : 0;
      s.material.opacity += (on - s.material.opacity) * Math.min(1, dt * 6);
      s.visible = s.material.opacity > 0.02;
      const k = 0.85 + 0.15 * s.material.opacity;
      s.scale.set(s.userData.base.x * k, s.userData.base.y * k, 1);
    }
  }
}

function baseScene(card) {
  const group = new THREE.Group();
  // Kartın üzerinde hafif parlayan çerçeve
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.44, 64), new THREE.MeshBasicMaterial({ color: card.color, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  ring.position.z = 0.02;
  group.add(ring);
  return { group, ring, labels: new Labels(group), step: 0, pulseT: 0 };
}

// ---------- 1. Hareket verisi ----------
function hareket(card) {
  const b = baseScene(card), { group, labels } = b;
  const headset = makeHeadset(card.color, { straps: false });
  headset.scale.setScalar(0.42);
  headset.position.set(0, 0.08, 0.36);
  group.add(headset);

  const hands = [-1, 1].map((side) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), std(card.color, { emissive: card.color, emissiveIntensity: 0.4 }));
    group.add(m);
    const trailGeo = new THREE.BufferGeometry();
    const pts = new Float32Array(40 * 3);
    trailGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: card.color, transparent: true, opacity: 0.8 }));
    trail.frustumCulled = false;
    group.add(trail);
    return { m, pts, trail, side, filled: false };
  });

  const streams = [new Stream(26, card.color), new Stream(14, WHITE), new Stream(14, WHITE)];
  streams.forEach((s) => { s.to.set(0, 0.56, 0.3); group.add(s.points); });
  const sink = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.08), std("#1e293b", { emissive: card.color, emissiveIntensity: 0.25 }));
  sink.position.set(0, 0.6, 0.3);
  group.add(sink);

  labels.add(tx("Saniyede onlarca ölçüm", "Dozens of samples per second"), new THREE.Vector3(0, 0.72, 0.3), 0, { color: card.color });
  labels.add(tx("Kimlik %94", "Identity 94%"), new THREE.Vector3(0, 0.72, 0.3), 1, { color: RED });
  labels.add(tx("Boy", "Height"), new THREE.Vector3(-0.36, 0.4, 0.34), 1, { color: RED });
  labels.add(tx("Kol açıklığı", "Wingspan"), new THREE.Vector3(0.36, 0.4, 0.34), 1, { color: RED });
  labels.add(tx("Gürültü eklendi", "Noise added"), new THREE.Vector3(0, 0.72, 0.3), 2, { color: GREEN });
  const shield = makeShield(0.36, GREEN);
  shield.position.copy(headset.position);
  group.add(shield);

  return {
    group,
    setStep(i) { b.step = i; },
    pulse() { b.pulseT = 1; streams.forEach((s) => { s.boost = 1; }); },
    update(dt, time) {
      b.pulseT = Math.max(0, b.pulseT - dt * 1.4);
      headset.rotation.y = Math.sin(time * 1.1) * 0.5;
      headset.rotation.x = Math.sin(time * 0.8) * 0.18;
      headset.position.y = 0.08 + Math.sin(time * 1.7) * 0.02;
      headset.scale.setScalar(0.42 * (1 + b.pulseT * 0.18));
      animateHeadset(headset, time);
      const noise = b.step === 2 ? 0.05 : 0;
      for (const h of hands) {
        const a = time * 1.6 + (h.side > 0 ? 0 : 1.9);
        const x = h.side * (0.3 + Math.sin(a) * 0.08) + Math.sin(time * 23 + h.side) * noise;
        const y = -0.22 + Math.cos(a * 1.3) * 0.1 + Math.cos(time * 19 + h.side) * noise;
        const z = 0.3 + Math.sin(a * 0.7) * 0.08;
        h.m.position.set(x, y, z);
        if (!h.filled) { for (let i = 0; i < 40; i++) h.pts.set([x, y, z], i * 3); h.filled = true; }
        h.pts.copyWithin(3, 0, 39 * 3); h.pts.set([x, y, z], 0);
        h.trail.geometry.attributes.position.needsUpdate = true;
      }
      streams[0].from.copy(headset.position);
      streams[1].from.copy(hands[0].m.position);
      streams[2].from.copy(hands[1].m.position);
      const color = b.step === 1 ? RED : b.step === 2 ? GREEN : card.color;
      streams.forEach((s, i) => { s.noise = b.step === 2 ? 0.08 : 0; s.setColor(i === 0 || b.step ? color : WHITE); s.update(dt, time); });
      shield.visible = b.step === 2;
      shield.rotation.y = time * 0.6; shield.rotation.x = time * 0.35;
      sink.material.emissive.set(color);
      b.ring.rotation.z = time * 0.3;
      labels.update(dt, b.step);
    },
  };
}

// ---------- 2. Göz izleme ----------
function goz(card) {
  const b = baseScene(card), { group, labels } = b;
  const eye = new THREE.Group();
  eye.position.set(0, -0.2, 0.34);
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), std("#f8fafc", { roughness: 0.25 })));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.085, 32), new THREE.MeshBasicMaterial({ color: card.color }));
  iris.position.z = 0.171;
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.04, 32), new THREE.MeshBasicMaterial({ color: "#0b1020" }));
  pupil.position.z = 0.173;
  eye.add(iris, pupil);
  group.add(eye);

  const names = [
    [tx("Yaş", "Age"), -0.4, 0.5], [tx("Duygu", "Emotion"), -0.14, 0.62], [tx("İlgi alanı", "Interests"), 0.14, 0.62],
    [tx("Sağlık", "Health"), 0.4, 0.5], [tx("Kimlik", "Identity"), 0, 0.36],
  ];
  const tiles = names.map(([name, x, y]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.02), std("#1e293b", { emissive: card.color, emissiveIntensity: 0 }));
    m.position.set(x, y, 0.3);
    group.add(m);
    const pos = new THREE.Vector3(x, y + 0.1, 0.32);
    labels.add(name, pos, 1, { color: RED, height: 0.07 });
    labels.add("?", pos, 2, { color: GREEN, height: 0.07 });
    return { m, heat: 0 };
  });
  labels.add(tx("Nereye baktığın ölçülür", "Where you look is measured"), new THREE.Vector3(0, 0.78, 0.3), 0, { color: card.color });

  const rayGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: card.color, transparent: true, opacity: 0.9 }));
  ray.frustumCulled = false;
  group.add(ray);
  const filter = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.05), new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  filter.position.set(0, 0.16, 0.32);
  group.add(filter);

  const target = new THREE.Vector3(), from = new THREE.Vector3();
  let current = 0, timer = 0;
  return {
    group,
    setStep(i) { b.step = i; },
    pulse() { b.pulseT = 1; timer = 0; },
    update(dt, time) {
      b.pulseT = Math.max(0, b.pulseT - dt * 1.4);
      timer -= dt;
      if (timer <= 0) { current = (current + 1 + Math.floor(Math.random() * (tiles.length - 1))) % tiles.length; timer = 0.9 + Math.random() * 0.6; }
      const jitter = b.step === 2 ? 0.12 : 0;
      target.copy(tiles[current].m.position);
      target.x += Math.sin(time * 17) * jitter; target.y += Math.cos(time * 13) * jitter;
      // Gözü hedefe doğru yumuşakça döndür
      const dx = target.x - eye.position.x, dy = target.y - eye.position.y, dz = 2.4; // göz bebeği izleyiciye dönük kalsın
      const ry = Math.atan2(dx, dz), rx = -Math.atan2(dy, Math.hypot(dx, dz));
      eye.rotation.y += (ry - eye.rotation.y) * Math.min(1, dt * 8);
      eye.rotation.x += (rx - eye.rotation.x) * Math.min(1, dt * 8);
      eye.scale.setScalar(1 + b.pulseT * 0.15);
      from.set(0, 0, 0.175).applyEuler(eye.rotation).add(eye.position);
      const p = ray.geometry.attributes.position;
      const endY = b.step === 2 ? filter.position.y : target.y;
      const k = (endY - from.y) / (target.y - from.y || 1);
      p.setXYZ(0, from.x, from.y, from.z);
      p.setXYZ(1, from.x + (target.x - from.x) * k, endY, from.z + (target.z - from.z) * k);
      p.needsUpdate = true;
      ray.material.color.set(b.step === 1 ? RED : b.step === 2 ? GREEN : card.color);
      tiles.forEach((tile, i) => {
        const hit = i === current && b.step !== 2 ? 1 : 0;
        tile.heat += (hit - tile.heat) * Math.min(1, dt * 6);
        tile.m.material.emissive.set(b.step === 1 ? RED : card.color);
        tile.m.material.emissiveIntensity = tile.heat * 0.9;
        tile.m.scale.setScalar(1 + tile.heat * 0.18);
      });
      filter.visible = b.step === 2;
      filter.material.opacity = 0.4 + 0.2 * Math.sin(time * 5);
      b.ring.rotation.z = -time * 0.3;
      labels.update(dt, b.step);
    },
  };
}

// ---------- 3. Avatar ve beden ----------
function avatar(card) {
  const b = baseScene(card), { group, labels } = b;
  const body = new THREE.Group();
  body.position.set(0, -0.12, 0.3);
  group.add(body);
  const mat = std(card.color);
  const part = (geo, x, y, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  const torso = part(new THREE.CapsuleGeometry(0.075, 0.2, 6, 14), 0, 0.14);
  const head = part(new THREE.SphereGeometry(0.075, 24, 16), 0, 0.4);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.05), std("#0b1020"));
  visor.position.set(0, 0.41, 0.06);
  body.add(torso, head, visor);
  const limb = (x, y, len) => {
    const pivot = new THREE.Group(); pivot.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, len, 4, 10), mat); m.position.y = -len / 2 - 0.02;
    pivot.add(m); body.add(pivot); return pivot;
  };
  const armL = limb(-0.115, 0.27, 0.2), armR = limb(0.115, 0.27, 0.2), legL = limb(-0.05, 0.0, 0.24), legR = limb(0.05, 0.0, 0.24);

  // Yürüyüş dalga biçimi: görünüş değişse de aynı kalan imza
  const N = 60, wave = new Float32Array(N * 3);
  const waveGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(wave, 3));
  const waveLine = new THREE.Line(waveGeo, new THREE.LineBasicMaterial({ color: WHITE }));
  waveLine.frustumCulled = false;
  waveLine.position.set(0, -0.56, 0.3);
  group.add(waveLine);

  const stream = new Stream(22, card.color);
  stream.to.set(0, 0.62, 0.3);
  group.add(stream.points);

  labels.add(tx("Yürüyüş ve jestler canlı aktarılır", "Gait and gestures are streamed live"), new THREE.Vector3(0, 0.74, 0.3), 0, { color: card.color, height: 0.075 });
  labels.add(tx("Görünüş değişti, yürüyüş aynı", "New look, same walk"), new THREE.Vector3(0, 0.74, 0.3), 1, { color: RED, height: 0.075 });
  labels.add(tx("Yeniden tanıma %92", "Re-identified 92%"), new THREE.Vector3(0, -0.4, 0.34), 1, { color: RED, height: 0.07 });
  labels.add(tx("Hareket karartıldı", "Motion obfuscated"), new THREE.Vector3(0, 0.74, 0.3), 2, { color: GREEN, height: 0.075 });
  labels.add(tx("İmza bozuldu", "Signature broken"), new THREE.Vector3(0, -0.4, 0.34), 2, { color: GREEN, height: 0.07 });

  const skins = [card.color, "#60a5fa", "#fbbf24", "#a78bfa", "#34d399"];
  const tmp = new THREE.Color();
  return {
    group,
    setStep(i) { b.step = i; },
    pulse() { b.pulseT = 1; stream.boost = 1; },
    update(dt, time) {
      b.pulseT = Math.max(0, b.pulseT - dt * 1.4);
      const noisy = b.step === 2;
      const ph = time * 4.2;
      const n = (seed) => (noisy ? Math.sin(time * 21 + seed) * 0.45 + Math.sin(time * 33 + seed * 2) * 0.25 : 0);
      const swing = 0.7;
      legL.rotation.x = Math.sin(ph) * swing + n(1); legR.rotation.x = -Math.sin(ph) * swing + n(2);
      armL.rotation.x = -Math.sin(ph) * swing * 0.8 + n(3); armR.rotation.x = Math.sin(ph) * swing * 0.8 + n(4);
      body.position.y = -0.12 + Math.abs(Math.sin(ph)) * 0.025;
      body.rotation.y = Math.sin(time * 0.5) * 0.7;
      body.scale.setScalar(1 + b.pulseT * 0.15);
      // Görünüş: 2. adımda renk sürekli değişir
      if (b.step === 1) {
        const i = Math.floor(time * 0.9) % skins.length;
        mat.color.lerp(tmp.set(skins[i]), Math.min(1, dt * 5));
      } else mat.color.lerp(tmp.set(card.color), Math.min(1, dt * 5));
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1) - 0.5) * 0.8, p = ph - i * 0.22;
        const y = Math.sin(p) * 0.07 + Math.sin(p * 2) * 0.025 + (noisy ? (Math.sin(i * 12.9898 + Math.floor(time * 12) * 78.233) * 0.07) : 0);
        wave[i * 3] = x; wave[i * 3 + 1] = y; wave[i * 3 + 2] = 0;
      }
      waveGeo.attributes.position.needsUpdate = true;
      waveLine.material.color.set(b.step === 1 ? RED : b.step === 2 ? GREEN : WHITE);
      stream.from.set(body.position.x, body.position.y + 0.3, 0.3);
      stream.noise = noisy ? 0.08 : 0;
      stream.setColor(b.step === 1 ? RED : b.step === 2 ? GREEN : card.color);
      stream.update(dt, time);
      b.ring.rotation.z = time * 0.3;
      labels.update(dt, b.step);
    },
  };
}

// ---------- 4. Uygulamalar ----------
function uygulama(card) {
  const b = baseScene(card), { group, labels } = b;
  const kinds = [
    [tx("Hareket", "Motion"), true], [tx("Bakış", "Gaze"), true], [tx("Ses", "Audio"), false],
    [tx("Ortam", "Room"), false], [tx("Cihaz", "Device"), true], [tx("Kullanım", "Usage"), false],
  ];
  const server = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.12), std("#1e293b", { emissive: card.color, emissiveIntensity: 0.3 }));
  server.position.set(-0.2, 0.56, 0.3);
  const shadow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.12), std("#1e293b", { emissive: RED, emissiveIntensity: 0.5 }));
  shadow.position.set(0.24, 0.56, 0.3);
  group.add(server, shadow);

  const tiles = kinds.map(([name, declared], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.05), std(i % 2 ? "#e2e8f0" : card.color));
    m.position.set((col - 1) * 0.27, -0.12 - row * 0.27, 0.26);
    group.add(m);
    const stream = new Stream(9, card.color, 0.03);
    stream.from.copy(m.position).add(new THREE.Vector3(0, 0.08, 0.04));
    group.add(stream.points);
    const pos = m.position.clone().add(new THREE.Vector3(0, 0, 0.06));
    labels.add(name, pos, 0, { color: WHITE, height: 0.06 });
    labels.add(name, pos, 1, { color: declared ? WHITE : RED, height: 0.06 });
    labels.add(name, pos, 2, { color: declared ? GREEN : "#94a3b8", height: 0.06 });
    return { m, stream, declared, phase: i * 0.7 };
  });
  labels.add(tx("Birçok veri türü toplanır", "Many data types are collected"), new THREE.Vector3(0, 0.76, 0.3), 0, { color: card.color, height: 0.075 });
  labels.add(tx("Politikada yok", "Not in the policy"), new THREE.Vector3(0.24, 0.72, 0.3), 1, { color: RED, height: 0.07 });
  labels.add(tx("Politika", "Policy"), new THREE.Vector3(-0.2, 0.72, 0.3), 1, { color: WHITE, height: 0.07 });
  labels.add(tx("Gereksiz izinler kapatıldı", "Unneeded permissions switched off"), new THREE.Vector3(0, 0.76, 0.3), 2, { color: GREEN, height: 0.075 });

  return {
    group,
    setStep(i) { b.step = i; },
    pulse() { b.pulseT = 1; tiles.forEach((tl) => { tl.stream.boost = 1; }); },
    update(dt, time) {
      b.pulseT = Math.max(0, b.pulseT - dt * 1.4);
      shadow.visible = b.step === 1;
      shadow.rotation.y = time * 0.8;
      server.rotation.y = -time * 0.5;
      server.material.emissive.set(b.step === 2 ? GREEN : card.color);
      for (const tl of tiles) {
        tl.m.position.z = 0.26 + Math.sin(time * 1.5 + tl.phase) * 0.02 + b.pulseT * 0.06;
        const hidden = !tl.declared;
        if (b.step === 0) { tl.stream.to.copy(server.position); tl.stream.setColor(card.color); tl.stream.active = true; }
        else if (b.step === 1) { tl.stream.to.copy(hidden ? shadow.position : server.position); tl.stream.setColor(hidden ? RED : WHITE); tl.stream.active = true; }
        else { tl.stream.to.copy(server.position); tl.stream.setColor(GREEN); tl.stream.active = !hidden; }
        tl.m.material.opacity = b.step === 2 && hidden ? 0.35 : 1;
        tl.m.material.transparent = b.step === 2 && hidden;
        tl.stream.update(dt, time);
      }
      b.ring.rotation.z = -time * 0.3;
      labels.update(dt, b.step);
    },
  };
}

const BUILDERS = { hareket, goz, avatar, uygulama };

/** Kart kimliğine göre sahneyi kurar. */
export function createScene(card) {
  return BUILDERS[card.id](card);
}
