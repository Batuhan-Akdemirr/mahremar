// Kodla üretilen 3B modeller ve yardımcılar. Dış model dosyası kullanılmaz.
import * as THREE from "three";

/** Köşeleri yuvarlatılmış dikdörtgen biçimi. */
export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Sanal VR başlığı. Genişliği 1 birimdir; ön yüzü +z yönüne bakar, bantlar -z yönüne uzanır.
 * @param {string} accent vurgu rengi
 * @param {{straps?:boolean}} [opts]
 */
export function makeHeadset(accent = "#22d3ee", opts = {}) {
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0xe9eef7, roughness: 0.45, metalness: 0.05 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0c1226, roughness: 0.25, metalness: 0.4 });
  const glow = new THREE.MeshBasicMaterial({ color: accent });

  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(1.04, 0.46, 0.15), { depth: 0.26, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 12 }),
    shell,
  );
  body.position.z = 0.02;
  g.add(body);

  const visor = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedRectShape(0.92, 0.34, 0.12), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 12 }),
    dark,
  );
  visor.position.z = 0.305;
  g.add(visor);

  // İzleme kameraları (dört köşe)
  const camGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20);
  for (const [x, y] of [[-0.36, 0.1], [0.36, 0.1], [-0.36, -0.1], [0.36, -0.1]]) {
    const c = new THREE.Mesh(camGeo, glow);
    c.rotation.x = Math.PI / 2; c.position.set(x, y, 0.345);
    g.add(c);
  }
  // Tarama çizgisi: ölçümün sürdüğünü gösterir
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.26), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.85 }));
  scan.position.set(0, 0, 0.343);
  g.add(scan);
  g.userData.scan = scan;

  if (opts.straps !== false) {
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: 0.8 });
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.62), strapMat);
      strap.position.set(side * 0.535, 0.02, -0.26);
      g.add(strap);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.6), strapMat);
    top.position.set(0, 0.29, -0.2); top.rotation.x = -0.35;
    g.add(top);
  }
  return g;
}

/** Başlığın tarama çizgisini canlandırır. */
export function animateHeadset(headset, time) {
  const scan = headset.userData.scan;
  if (scan) scan.position.x = Math.sin(time * 2.2) * 0.4;
}

const labelCache = new Map();
/**
 * Metin etiketi (her zaman kameraya bakan sprite). Aynı metin için doku yeniden kullanılır.
 * @param {string} text
 * @param {{color?:string,bg?:string,height?:number}} [o]
 */
export function makeLabel(text, o = {}) {
  const color = o.color || "#ffffff", bg = o.bg || "rgba(8,13,30,0.88)", key = `${text}|${color}|${bg}`;
  let entry = labelCache.get(key);
  if (!entry) {
    const pad = 22, font = "700 44px -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + pad * 2, h = 76;
    c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = bg;
    const r = 26;
    x.beginPath(); x.moveTo(r, 0); x.lineTo(w - r, 0); x.quadraticCurveTo(w, 0, w, r); x.lineTo(w, h - r); x.quadraticCurveTo(w, h, w - r, h);
    x.lineTo(r, h); x.quadraticCurveTo(0, h, 0, h - r); x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0); x.fill();
    x.strokeStyle = color; x.lineWidth = 4; x.stroke();
    x.font = font; x.fillStyle = color; x.textBaseline = "middle"; x.textAlign = "center";
    x.fillText(text, w / 2, h / 2 + 2);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    entry = { tex, aspect: w / h };
    labelCache.set(key, entry);
  }
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: entry.tex, transparent: true, depthTest: false }));
  const height = (o.height || 0.085) * 1.2;
  sprite.scale.set(height * entry.aspect, height, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/**
 * Bir kaynaktan hedefe akan veri parçacıkları.
 * @param {number} count
 * @param {string} color
 */
export class Stream {
  constructor(count, color, size = 0.028) {
    this.count = count;
    this.pos = new Float32Array(count * 3);
    this.phase = Float32Array.from({ length: count }, () => Math.random());
    this.speed = Float32Array.from({ length: count }, () => 0.25 + Math.random() * 0.35);
    this.jitterSeed = Float32Array.from({ length: count * 3 }, () => Math.random() - 0.5);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.material = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.from = new THREE.Vector3(); this.to = new THREE.Vector3(0, 0.5, 0);
    this.spread = 0.05; this.noise = 0; this.active = true; this.boost = 0;
  }
  setColor(c) { this.material.color.set(c); }
  update(dt, time) {
    const { pos, phase, speed, jitterSeed: j } = this;
    this.boost = Math.max(0, this.boost - dt * 1.5);
    for (let i = 0; i < this.count; i++) {
      phase[i] += dt * speed[i] * (1 + this.boost * 2);
      if (phase[i] > 1) phase[i] -= 1;
      const p = phase[i], arc = Math.sin(p * Math.PI);
      const n = this.noise * Math.sin(time * 9 + i * 1.7);
      pos[i * 3] = this.from.x + (this.to.x - this.from.x) * p + j[i * 3] * this.spread * arc * 2 + n * j[i * 3 + 1];
      pos[i * 3 + 1] = this.from.y + (this.to.y - this.from.y) * p + j[i * 3 + 1] * this.spread * arc * 2 + n * j[i * 3 + 2];
      pos[i * 3 + 2] = this.from.z + (this.to.z - this.from.z) * p + arc * 0.12 + j[i * 3 + 2] * this.spread + n * j[i * 3];
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.visible = this.active;
  }
}

/** Koruma kalkanı: yarı saydam tel kafes küre. */
export function makeShield(radius = 0.34, color = "#4ade80") {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.55 })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 0.98, 24, 16), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, depthWrite: false })));
  return g;
}

/** Sahne ışıkları. */
export function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.05));
  const d = new THREE.DirectionalLight(0xffffff, 0.9);
  d.position.set(0.6, 1, 1.4);
  scene.add(d);
}

/** Bir nesne ağacındaki geometri ve malzemeleri serbest bırakır. */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
  });
}
