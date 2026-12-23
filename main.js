// Safety Client — sitio web. Jugador 3D (skinview3d, MIT) + efectos y cosméticos dibujados con three.js.
import * as THREE from "three";
import { SkinViewer, FunctionAnimation } from "skinview3d";

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- texturas propias (sin capturas del juego) ---------------- */
function safetySkin() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const g = c.getContext("2d");
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  box(0, 0, 32, 16, "#dcdcdc");               // cabeza
  box(8, 0, 8, 8, "#121212");                 // pelo arriba
  box(0, 8, 32, 3, "#121212");                // flequillo
  box(24, 8, 8, 8, "#121212");                // nuca
  box(9, 12, 2, 1, "#ffffff"); box(13, 12, 2, 1, "#ffffff");
  box(10, 12, 1, 1, "#0d0d0d"); box(13, 12, 1, 1, "#0d0d0d");
  box(11, 14, 2, 1, "#9b9b9b");
  box(16, 16, 24, 16, "#161616");             // polerón
  // logo S en el pecho (frente del torso: x 20..27, y 20..31)
  const S = ["0111", "1000", "0110", "0001", "1110"];
  S.forEach((row, j) => [...row].forEach((v, i) => v === "1" && box(22 + i, 22 + j, 1, 1, "#f4f4f4")));
  box(20, 30, 8, 1, "#2a2a2a");
  box(40, 16, 16, 16, "#161616"); box(40, 28, 16, 4, "#dcdcdc");   // brazo derecho
  box(32, 48, 16, 16, "#161616"); box(32, 60, 16, 4, "#dcdcdc");   // brazo izquierdo
  box(0, 16, 16, 16, "#3c3c40"); box(0, 28, 16, 4, "#f2f2f2");     // pierna derecha
  box(16, 48, 16, 16, "#3c3c40"); box(16, 60, 16, 4, "#f2f2f2");   // pierna izquierda
  return c;
}

function safetyCape() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 32;
  const g = c.getContext("2d");
  g.fillStyle = "#0b0b0c"; g.fillRect(0, 0, 64, 32);
  g.fillStyle = "#1d1d20"; g.fillRect(1, 1, 10, 16); g.fillRect(12, 1, 10, 16);
  // S en la espalda (cara exterior de la capa: x 1..10, y 1..16)
  const S = ["001110", "010000", "001100", "000010", "011100"];
  S.forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") { g.fillStyle = "#f2f2f2"; g.fillRect(3 + i, 5 + j, 1, 1); } }));
  g.fillStyle = "#f2f2f2"; g.fillRect(1, 16, 10, 1);
  return c;
}

function dotTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function starTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"); g.translate(64, 64);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.2, "rgba(255,255,255,.6)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -64); g.lineTo(6, 0); g.lineTo(0, 64); g.lineTo(-6, 0); g.fill(); }
  g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function heartTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const g = c.getContext("2d");
  const H = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
  H.forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") { g.fillStyle = j < 2 && i % 3 === 1 ? "#ffb3c0" : "#ff3b5c"; g.fillRect(4 + i, 5 + j, 1, 1); } }));
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function diskTexture(inner, outer) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(128, 128, 30, 128, 128, 128);
  r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(0.28, inner); r.addColorStop(0.55, outer); r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { // vetas
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 80;
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`;
    g.fillRect(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 2, 1);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const SKIN = safetySkin(), CAPE = safetyCape();

/* Capas reales de Safety (assets del mod). La Aurora Boreal es animada: 20 cuadros, 200 ms cada uno, como en el juego. */
const CAPES = {
  aurora: { name: "Aurora Boreal", src: "assets/cape_aurora_boreal.webp", frames: 20, w: 768, h: 384 },
  galaxy: { name: "Galaxia", src: "assets/cape_galaxy.png" },
  fire: { name: "Fuego", src: "assets/cape_fire.png" },
  royal: { name: "Real", src: "assets/cape_royal.png" },
  legendary: { name: "Legendaria", src: "assets/cape_legendary.png" },
};
const capeImgs = {};
function capeImage(key) {
  if (!capeImgs[key]) capeImgs[key] = new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = CAPES[key].src; });
  return capeImgs[key];
}
/** Pone la capa en el visor; devuelve una función tick(dt) para animarla (o nada si es estática). */
function wearCape(v, key) {
  const c = CAPES[key];
  const state = { key, frame: -1, acc: 0, img: null, canvas: null };
  capeImage(key).then((img) => {
    state.img = img;
    if (c.frames) { state.canvas = document.createElement("canvas"); state.canvas.width = c.w; state.canvas.height = c.h; }
    draw(0);
  }).catch(() => v.loadCape(CAPE));
  function draw(f) {
    if (!state.img) return;
    if (!c.frames) { v.loadCape(state.img); return; }
    if (f === state.frame) return;
    state.frame = f;
    const g = state.canvas.getContext("2d"); g.clearRect(0, 0, c.w, c.h);
    g.drawImage(state.img, 0, f * c.h, c.w, c.h, 0, 0, c.w, c.h);
    v.loadCape(state.canvas);
  }
  return (dt) => { if (!c.frames || !state.img) return; state.acc += dt; draw(Math.floor(state.acc / 0.2) % c.frames); };
}
const DOT = dotTexture(), STAR = starTexture(), HEART = heartTexture();

const glow = (color, opacity = 1, side = THREE.FrontSide) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side });
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const easeOut = (t) => { t = clamp01(t); return 1 - (1 - t) * (1 - t); };
const easeIn = (t) => { t = clamp01(t); return t * t; };

/* ---------------- partículas ---------------- */
class Particles {
  constructor(scene, max, { size = 1.2, map = DOT, additive = true } = {}) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.age = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.base = new Float32Array(max * 3);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    this.mat = new THREE.PointsMaterial({ size, map, vertexColors: true, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    this.points = new THREE.Points(this.geo, this.mat); this.points.frustumCulled = false;
    scene.add(this.points);
  }
  emit(x, y, z, vx, vy, vz, color, life = 1, grav = 0, drag = 0) {
    let i = this.n < this.max ? this.n++ : Math.floor(Math.random() * this.max);
    this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3);
    const c = new THREE.Color(color); this.base.set([c.r, c.g, c.b], i * 3);
    this.life[i] = life; this.age[i] = 0; this.grav[i] = grav; this.drag[i] = drag;
  }
  update(dt, field) {
    for (let i = 0; i < this.n; i++) {
      this.age[i] += dt;
      const k = this.age[i] / this.life[i];
      const o = i * 3;
      if (k >= 1) { this.col[o] = this.col[o + 1] = this.col[o + 2] = 0; this.pos[o + 1] = -9999; continue; }
      if (field) field(this.pos, this.vel, o, dt);
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[o] *= d; this.vel[o + 1] = this.vel[o + 1] * d - this.grav[i] * dt; this.vel[o + 2] *= d;
      this.pos[o] += this.vel[o] * dt; this.pos[o + 1] += this.vel[o + 1] * dt; this.pos[o + 2] += this.vel[o + 2] * dt;
      const f = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      this.col[o] = this.base[o] * f; this.col[o + 1] = this.base[o + 1] * f; this.col[o + 2] = this.base[o + 2] * f;
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
  }
  clear() { this.n = 0; this.pos.fill(0); this.col.fill(0); this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; }
  dispose() { this.points.parent?.remove(this.points); this.geo.dispose(); this.mat.dispose(); }
}

/* ---------------- visor 3D ---------------- */
function makeViewer(el, { zoom = 0.85, fov = 38, cape = false } = {}) {
  const canvas = document.createElement("canvas");
  el.appendChild(canvas);
  const w = el.clientWidth || 400, h = el.clientHeight || 500;
  const v = new SkinViewer({ canvas, width: w, height: h, skin: SKIN, zoom, fov, preserveDrawingBuffer: false });
  v.controls.enableZoom = false; v.controls.enablePan = false;
  v.globalLight.intensity = 2.4; v.cameraLight.intensity = 0.9;
  v.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (cape) v.loadCape(CAPE);
  new ResizeObserver(() => { const W = el.clientWidth, H = el.clientHeight; if (W && H) v.setSize(W, H); }).observe(el);
  v.renderPaused = true;
  new IntersectionObserver(([e]) => { v.renderPaused = !e.isIntersecting; }, { threshold: 0.02 }).observe(el);
  document.addEventListener("visibilitychange", () => { if (document.hidden) v.renderPaused = true; });
  return v;
}

function idlePose(p, t, amount = 1) {
  const s = p.skin;
  s.leftArm.rotation.z = (0.06 + Math.sin(t * 1.7) * 0.03) * amount;
  s.rightArm.rotation.z = -(0.06 + Math.sin(t * 1.7) * 0.03) * amount;
  s.leftArm.rotation.x = Math.sin(t * 0.9) * 0.05 * amount;
  s.rightArm.rotation.x = -Math.sin(t * 0.9) * 0.05 * amount;
  s.head.rotation.y = Math.sin(t * 0.6) * 0.12 * amount;
  s.head.rotation.x = Math.sin(t * 0.8) * 0.03 * amount;
  p.cape.rotation.x = 0.1 + Math.sin(t * 1.3) * 0.035;
}

function playerMeshes(p) { const out = []; p.skin.traverse((o) => o.isMesh && out.push(o)); return out; }
function tintPlayer(p, color, k) {
  const c = new THREE.Color(color);
  for (const m of playerMeshes(p)) {
    m.material.color.setRGB(lerp(1, c.r, k), lerp(1, c.g, k), lerp(1, c.b, k));
  }
}
function setPlayerOpacity(p, a) {
  for (const m of playerMeshes(p)) { m.material.transparent = a < 1 || m.material.userData.alphaLayer; m.material.opacity = a; }
}

/* ---------------- héroe ---------------- */
function hero() {
  const el = document.getElementById("hero-viewer");
  if (!el) return;
  const v = makeViewer(el, { zoom: 0.8 });
  v.playerWrapper.rotation.y = -0.45;
  const capeTick = wearCape(v, "aurora");
  const parts = new Particles(v.scene, 220, { size: 0.9 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(9, 9.6, 64), glow(0xffffff, 0.35, THREE.DoubleSide));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -16; v.scene.add(ring);
  let T = 0, acc = 0;
  v.animation = new FunctionAnimation((p, _progress, dt) => {
    dt = Math.min(dt, 0.05); T += dt;
    idlePose(p, T);
    // saludo cada 6 s con el brazo derecho
    const w = T % 6.5;
    if (w < 2.4) {
      const k = ease(w / 0.35) * (1 - ease((w - 2.0) / 0.4));
      p.skin.rightArm.rotation.z = lerp(p.skin.rightArm.rotation.z, -0.5, k);
      p.skin.rightArm.rotation.x = lerp(p.skin.rightArm.rotation.x, -Math.PI + 0.35 + Math.sin(w * 11) * 0.25, k);
    }
    v.playerWrapper.rotation.y = -0.6 + T * 0.42;
    capeTick(dt);
    ring.scale.setScalar(1 + Math.sin(T * 2) * 0.03);
    if (!REDUCED) {
      acc += dt * 26;
      while (acc > 1) { acc--; const a = Math.random() * 6.283, r = 7 + Math.random() * 4;
        parts.emit(Math.cos(a) * r, -16 + Math.random() * 2, Math.sin(a) * r, 0, 4 + Math.random() * 5, 0, Math.random() < 0.8 ? 0xffffff : 0x9fb0ff, 2.4); }
    }
    parts.update(dt);
  });
}

/* ---------------- efectos de kill (vista previa web) ---------------- */
function bolt(from, to, jag, branches, scene, mats) {
  const group = new THREE.Group();
  const pts = [from.clone()];
  const n = 12;
  for (let i = 1; i < n; i++) {
    const p = from.clone().lerp(to, i / n);
    p.x += (Math.random() - 0.5) * jag; p.z += (Math.random() - 0.5) * jag;
    pts.push(p);
  }
  pts.push(to.clone());
  const seg = (a, b, w, m) => {
    const d = b.clone().sub(a), len = d.length();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, len, w), m);
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    group.add(mesh);
  };
  for (let i = 0; i < pts.length - 1; i++) { seg(pts[i], pts[i + 1], 0.5, mats[0]); seg(pts[i], pts[i + 1], 2.2, mats[1]); }
  for (let b = 0; b < branches; b++) {
    const i = 2 + Math.floor(Math.random() * (n - 5)); let a = pts[i];
    for (let k = 0; k < 3; k++) { const nb = a.clone().add(new THREE.Vector3((Math.random() - 0.5) * 9, -4 - Math.random() * 4, (Math.random() - 0.5) * 9)); seg(a, nb, 0.3, mats[0]); a = nb; }
  }
  scene.add(group);
  return group;
}

const KILL = {
  "Lightning": {
    rarity: "Raro", color: "#6FA8FF", dur: 3.4,
    desc: "Una nube de tormenta descarga un rayo que carboniza a la víctima y la reduce a ceniza.",
    start(s) {
      s.mats = [glow(0xffffff, 1), glow(0x6fa8ff, 0.45)];
      s.cloud = new THREE.Group();
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(4 + Math.random() * 4, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1b2333, transparent: true, opacity: 0 }));
        m.position.set((Math.random() - 0.5) * 26, 30 + Math.random() * 4, (Math.random() - 0.5) * 14); s.cloud.add(m);
      }
      s.scene.add(s.cloud); s.flashes = 0;
    },
    update(s, t, dt) {
      const p = s.player;
      s.cloud.children.forEach((m) => { m.material.opacity = ease(t / 0.4) * 0.85 * (1 - ease((t - 2.6) / 0.6)); });
      if (s.bolt) { s.bolt.visible = (t * 18 | 0) % 2 === 0 && t < 1.25; }
      if (t > 0.45 && s.flashes < 3 && t > 0.45 + s.flashes * 0.25) {
        s.bolt?.parent?.remove(s.bolt);
        s.bolt = bolt(new THREE.Vector3(0, 32, 0), new THREE.Vector3(0, 6, 0), 5, 3, s.scene, s.mats);
        s.flashes++;
        for (let i = 0; i < 30; i++) s.parts.emit(0, 0, 0, (Math.random() - 0.5) * 30, Math.random() * 25, (Math.random() - 0.5) * 30, 0xbfd8ff, 0.7, 30);
      }
      if (t > 1.25 && s.bolt) { s.bolt.parent.remove(s.bolt); s.bolt = null; }
      tintPlayer(p, 0x1a1a1a, ease((t - 0.5) / 0.4));
      if (t > 1.3 && !s.ash) {
        s.ash = true; p.visible = false;
        for (let i = 0; i < 260; i++) {
          s.parts.emit((Math.random() - 0.5) * 8, -16 + Math.random() * 32, (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4, 2 + Math.random() * 6, (Math.random() - 0.5) * 4, Math.random() < 0.85 ? 0x3a3a3a : 0xff8a3c, 1.6 + Math.random(), -1, 0.4);
        }
      }
    },
    end(s) { tintPlayer(s.player, 0xffffff, 0); s.cloud.parent.remove(s.cloud); s.bolt?.parent?.remove(s.bolt); },
  },

  "Ice Burst": {
    rarity: "Raro", color: "#9EE8FF", dur: 3.2,
    desc: "El hielo trepa desde el suelo, encierra a la víctima en cristal y la hace estallar en esquirlas.",
    start(s) {
      s.ice = [];
      const mat = new THREE.MeshPhongMaterial({ color: 0xbff3ff, emissive: 0x1f6f8c, transparent: true, opacity: 0.55, shininess: 120, depthWrite: false });
      for (let i = 0; i < 26; i++) {
        const h = 6 + Math.random() * 18;
        const m = new THREE.Mesh(new THREE.ConeGeometry(1.4 + Math.random() * 1.6, h, 5), mat.clone());
        const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3, r = 5 + Math.random() * 3;
        m.position.set(Math.cos(a) * r, -16 + h / 2, Math.sin(a) * r);
        m.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * 3, (Math.random() - 0.5) * 0.5);
        m.userData = { h, delay: Math.random() * 0.5, v: new THREE.Vector3(Math.cos(a), 0.6 + Math.random(), Math.sin(a)).multiplyScalar(20 + Math.random() * 18), spin: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8) };
        m.scale.y = 0.001; s.scene.add(m); s.ice.push(m);
      }
    },
    update(s, t, dt) {
      const p = s.player;
      tintPlayer(p, 0x7fd9ff, ease((t - 0.3) / 0.6) * 0.7);
      for (const m of s.ice) {
        const u = m.userData;
        if (t < 1.5) { const k = easeOut((t - 0.1 - u.delay) / 0.5); m.scale.y = Math.max(0.001, k); m.position.y = -16 + (u.h * k) / 2; }
        else {
          if (!u.free) { u.free = true; }
          m.position.addScaledVector(u.v, dt); u.v.y -= 50 * dt;
          m.rotation.x += u.spin.x * dt; m.rotation.y += u.spin.y * dt;
          m.material.opacity = 0.55 * (1 - ease((t - 1.6) / 1.2));
        }
      }
      if (t > 1.5 && !s.shatter) {
        s.shatter = true; p.visible = false;
        for (let i = 0; i < 200; i++) {
          const a = Math.random() * 6.283, sp = 10 + Math.random() * 25;
          s.parts.emit((Math.random() - 0.5) * 6, -12 + Math.random() * 26, (Math.random() - 0.5) * 4, Math.cos(a) * sp, Math.random() * 20, Math.sin(a) * sp, Math.random() < 0.7 ? 0xd8f7ff : 0x6fc7ff, 1.4, 25, 0.5);
        }
      }
    },
    end(s) { tintPlayer(s.player, 0xffffff, 0); s.ice.forEach((m) => m.parent.remove(m)); },
  },

  "Soul Release": {
    rarity: "Épico", color: "#7FFFE0", dur: 4.0,
    desc: "El alma abandona el cuerpo arrodillado y asciende entre espíritus hacia un haz de luz.",
    start(s) {
      s.beam = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 90, 32, 1, true), glow(0x7fffe0, 0, THREE.DoubleSide));
      s.beam.position.y = 28; s.scene.add(s.beam);
      // alma: figura humanoide de luz (cabeza, torso, brazos, piernas)
      const gm = glow(0x9ffff0, 0), ghost = new THREE.Group();
      const part = (w, h, d, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gm); m.position.set(x, y, 0); ghost.add(m); };
      part(8, 8, 8, 0, 12); part(8, 12, 4, 0, 2); part(4, 12, 4, -6, 2); part(4, 12, 4, 6, 2); part(4, 12, 4, -2, -10); part(4, 12, 4, 2, -10);
      s.ghostMat = gm; s.ghost = ghost; ghost.visible = false; s.scene.add(ghost);
    },
    update(s, t, dt) {
      const p = s.player;
      s.beam.material.opacity = 0.22 * ease(t / 0.6) * (1 - ease((t - 3.2) / 0.7));
      s.beam.rotation.y += dt;
      // arrodillarse
      const kneel = ease((t - 0.2) / 0.5);
      p.position.y = -4 * kneel; p.skin.head.rotation.x = 0.4 * kneel;
      p.skin.leftArm.rotation.x = -0.5 * kneel; p.skin.rightArm.rotation.x = -0.5 * kneel;
      if (t > 0.8) {
        const k = (t - 0.8) / 2.6;
        s.ghost.visible = true;
        s.ghost.position.y = -4 + easeIn(k) * 55; s.ghost.rotation.y = Math.sin(t * 2) * 0.3;
        s.ghostMat.opacity = 0.5 * ease(k / 0.15) * (1 - ease((k - 0.7) / 0.3));
        setPlayerOpacity(p, 1 - ease((t - 0.9) / 0.9));
      }
      if (Math.random() < dt * 40) {
        const a = Math.random() * 6.283, r = 6 + Math.random() * 6;
        s.parts.emit(Math.cos(a) * r, -16 + Math.random() * 6, Math.sin(a) * r, -Math.cos(a) * 1.5, 10 + Math.random() * 10, -Math.sin(a) * 1.5, Math.random() < 0.7 ? 0x7fffe0 : 0xffffff, 2.2);
      }
    },
    end(s) { setPlayerOpacity(s.player, 1); s.player.position.y = 0; s.beam.parent.remove(s.beam); s.ghost.parent?.remove(s.ghost); },
  },

  "Tornado": {
    rarity: "Épico", color: "#C9D3DC", dur: 4.2,
    desc: "Un tornado arranca bloques del suelo, eleva a la víctima en espiral y la lanza al cielo.",
    start(s) {
      s.blocks = [];
      const cols = [0x7a5a3a, 0x5f8f3a, 0x8a8a8a, 0x6b4a2b];
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshLambertMaterial({ color: cols[i % 4] }));
        m.userData = { a: Math.random() * 6.283, h: Math.random(), sp: 2 + Math.random() * 2, delay: Math.random() * 0.8 };
        m.visible = false; s.scene.add(m); s.blocks.push(m);
      }
    },
    update(s, t, dt) {
      const p = s.player, grow = ease(t / 0.8) * (1 - ease((t - 3.4) / 0.7));
      for (let i = 0; i < 14; i++) {
        const h = Math.random(), a = Math.random() * 6.283, r = (3 + h * 16) * grow;
        s.parts.emit(Math.cos(a) * r, -16 + h * 60 * grow, Math.sin(a) * r, -Math.sin(a) * 30, 6, Math.cos(a) * 30, Math.random() < 0.5 ? 0xc9d3dc : 0x8f9aa5, 0.5, 0, 0);
      }
      for (const m of s.blocks) {
        const u = m.userData; if (t < u.delay) continue;
        m.visible = grow > 0.05; u.a += u.sp * dt * 2.2; u.h = Math.min(1, u.h + dt * 0.18);
        const r = (4 + u.h * 14) * grow;
        m.position.set(Math.cos(u.a) * r, -16 + u.h * 48 * grow, Math.sin(u.a) * r); m.rotation.x += dt * 4; m.rotation.y += dt * 3;
      }
      const lift = ease((t - 0.9) / 2.0);
      p.position.y = lift * 38 + (t > 3.0 ? easeIn((t - 3.0) / 0.6) * 60 : 0);
      p.rotation.y = lift * 18; p.skin.leftArm.rotation.z = 0.8 * lift; p.skin.rightArm.rotation.z = -0.8 * lift;
      if (t > 3.5) p.visible = false;
    },
    end(s) { s.player.position.y = 0; s.player.rotation.y = 0; s.blocks.forEach((m) => m.parent.remove(m)); },
  },

  "UFO Abduction": {
    rarity: "Épico", color: "#7CFF6B", dur: 4.6,
    desc: "Un OVNI abduce a la víctima con su haz de luz y despega.",
    start(s) {
      const ufo = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, -2), new THREE.Vector2(9, -0.6), new THREE.Vector2(13, 0), new THREE.Vector2(9, 1.2), new THREE.Vector2(0, 2)], 40),
        new THREE.MeshPhongMaterial({ color: 0x9aa0aa, shininess: 90, specular: 0xffffff }));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xbfffd0, transparent: true, opacity: 0.55, shininess: 140 }));
      dome.position.y = 1.5; ufo.add(hull, dome);
      s.lights = [];
      for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), glow(0x7cff6b, 1)); const a = (i / 10) * 6.283; l.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11); ufo.add(l); s.lights.push(l); }
      ufo.position.y = 80; s.scene.add(ufo); s.ufo = ufo;
      s.beam = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 10, 1, 40, 1, true), glow(0x9dff8f, 0, THREE.DoubleSide));
      s.scene.add(s.beam);
    },
    update(s, t, dt) {
      const p = s.player, u = s.ufo;
      const hoverY = 34;
      u.position.y = t < 0.9 ? lerp(80, hoverY, easeOut(t / 0.9)) : (t < 3.6 ? hoverY + Math.sin(t * 3) * 0.6 : hoverY + easeIn((t - 3.6) / 0.8) * 90);
      u.position.x = t > 3.6 ? easeIn((t - 3.6) / 0.8) * 40 : 0;
      u.rotation.y += dt * 2.5; u.rotation.z = Math.sin(t * 2) * 0.05;
      s.lights.forEach((l, i) => { l.material.opacity = ((t * 8 + i) | 0) % 2 ? 1 : 0.25; });
      const beamOn = ease((t - 0.8) / 0.3) * (1 - ease((t - 3.3) / 0.3));
      const top = u.position.y - 2, bottom = -16, h = top - bottom;
      s.beam.scale.y = h; s.beam.position.set(u.position.x, bottom + h / 2, 0);
      s.beam.material.opacity = 0.28 * beamOn;
      if (beamOn > 0.1 && Math.random() < dt * 50) {
        const a = Math.random() * 6.283, r = Math.random() * 7;
        s.parts.emit(Math.cos(a) * r, -16 + Math.random() * 10, Math.sin(a) * r, 0, 12 + Math.random() * 10, 0, Math.random() < 0.6 ? 0xb8ffaf : 0xffffff, 1.6);
      }
      const lift = ease((t - 1.2) / 2.1);
      p.position.y = lift * (hoverY - 4); p.rotation.y = lift * 8;
      const sc = 1 - ease((t - 2.6) / 0.7) * 0.85; p.scale.setScalar(sc);
      p.skin.leftArm.rotation.z = 0.5 * lift; p.skin.rightArm.rotation.z = -0.5 * lift;
      if (t > 3.3) p.visible = false;
    },
    end(s) { const p = s.player; p.position.y = 0; p.rotation.y = 0; p.scale.setScalar(1); s.ufo.parent.remove(s.ufo); s.beam.parent.remove(s.beam); },
  },

  "Black Hole": {
    rarity: "Mítico", color: "#8A3CFF", dur: 4.4,
    desc: "Un agujero negro con disco de acreción estira a la víctima y la devora antes de colapsar.",
    start(s) {
      const g = new THREE.Group(); g.position.set(0, 4, -4);
      s.core = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      s.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, color: 0xb98cff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      s.halo.scale.setScalar(26);
      s.disk = new THREE.Mesh(new THREE.RingGeometry(6, 22, 96), new THREE.MeshBasicMaterial({ map: diskTexture("rgba(255,170,90,.95)", "rgba(138,60,255,.7)"), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.disk.rotation.x = -1.2;
      s.ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96), glow(0xe8d6ff, 0, THREE.DoubleSide));
      g.add(s.halo, s.disk, s.core, s.ring); g.scale.setScalar(0.001); s.scene.add(g); s.hole = g;
    },
    update(s, t, dt) {
      const p = s.player, g = s.hole;
      const open = easeOut(t / 0.7) * (1 - ease((t - 3.3) / 0.35));
      g.scale.setScalar(Math.max(0.001, open));
      s.disk.rotation.z += dt * 2.4; s.halo.material.opacity = 0.75 * open;
      const k = ease((t - 0.8) / 2.2);
      p.position.set(0, lerp(0, 4, k), lerp(0, -4, k));
      p.rotation.y = k * 12; p.scale.set(1 - k * 0.95, 1 + k * 0.4 - k * k * 1.3, 1 - k * 0.95);
      if (k > 0.97) p.visible = false;
      if (open > 0.3) for (let i = 0; i < 6; i++) {
        const a = Math.random() * 6.283, r = 18 + Math.random() * 10;
        s.parts.emit(Math.cos(a) * r, 4 + (Math.random() - 0.5) * 6, -4 + Math.sin(a) * r, 0, 0, 0, Math.random() < 0.5 ? 0xb98cff : 0xffb070, 1.2);
      }
      if (t > 3.6 && !s.boom) {
        s.boom = true;
        for (let i = 0; i < 160; i++) { const a = Math.random() * 6.283, b = Math.random() * 6.283, sp = 20 + Math.random() * 30;
          s.parts.emit(0, 4, -4, Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp, Math.sin(a) * Math.cos(b) * sp, Math.random() < 0.5 ? 0xffffff : 0xb98cff, 1.0, 0, 1); }
      }
      if (t > 3.6) { const q = (t - 3.6) / 0.7; s.ring.material.opacity = 0.9 * (1 - q); s.ring.scale.setScalar(1 + q * 40); g.scale.setScalar(1); s.core.visible = s.disk.visible = s.halo.visible = false; }
    },
    field(pos, vel, o, dt) { // espiral hacia el centro
      const dx = 0 - pos[o], dy = 4 - pos[o + 1], dz = -4 - pos[o + 2], d = Math.hypot(dx, dy, dz) + 0.01;
      vel[o] += (dx / d) * 60 * dt - (dz / d) * 40 * dt; vel[o + 1] += (dy / d) * 60 * dt; vel[o + 2] += (dz / d) * 60 * dt + (dx / d) * 40 * dt;
    },
    end(s) { const p = s.player; p.position.set(0, 0, 0); p.rotation.y = 0; p.scale.setScalar(1); s.hole.parent.remove(s.hole); },
  },
};

const HIT = {
  "Destello": { desc: "Un destello de luz en el punto del golpe.", color: "#FFFFFF" },
  "Corte": { desc: "Un tajo de energía cruza a la víctima.", color: "#E8F0FF" },
  "Chispas": { desc: "Chispas que saltan con cada golpe.", color: "#FFD45C" },
  "Onda": { desc: "Una onda expansiva sale del impacto.", color: "#9FD8FF" },
  "Rayo": { desc: "Un pequeño rayo cae sobre el objetivo.", color: "#6FA8FF" },
  "Corazones": { desc: "Corazones que saltan del golpe.", color: "#FF3B5C" },
};

/* ---------------- estudio de efectos ---------------- */
function studio() {
  const el = document.getElementById("fx-viewer");
  if (!el) return;
  const v = makeViewer(el, { zoom: 0.46 });
  v.controls.target.set(0, 8, 0); v.controls.update();
  v.controls.enableRotate = true;
  const parts = new Particles(v.scene, 1400, { size: 1.1 });
  const sprites = [];
  const state = { mode: "kill", name: "UFO Abduction", t: 0, s: null, pause: 0 };
  const info = { name: document.getElementById("fx-name"), desc: document.getElementById("fx-desc"), rarity: document.getElementById("fx-rarity") };

  function begin() {
    const def = state.mode === "kill" ? KILL[state.name] : null;
    v.playerObject.visible = true;
    state.s = { scene: v.scene, player: v.playerObject, parts };
    state.t = 0;
    if (def) def.start(state.s);
  }
  function finish() {
    const def = state.mode === "kill" ? KILL[state.name] : null;
    if (def && state.s && !state.s.ended) { state.s.ended = true; def.end(state.s); }
  }
  function stop() {
    finish();
    sprites.splice(0).forEach((m) => m.parent?.remove(m));
    parts.clear();
    v.playerObject.visible = true;
    v.playerObject.position.set(0, 0, 0); v.playerObject.rotation.set(0, 0, 0); v.playerObject.scale.setScalar(1);
    tintPlayer(v.playerObject, 0xffffff, 0); setPlayerOpacity(v.playerObject, 1);
  }
  function select(mode, name) {
    stop(); state.mode = mode; state.name = name; state.pause = 0;
    const d = mode === "kill" ? KILL[name] : HIT[name];
    info.name.textContent = name; info.desc.textContent = d.desc;
    info.rarity.textContent = mode === "kill" ? d.rarity : "Hit Effect";
    info.rarity.style.setProperty("--c", d.color);
    document.querySelectorAll("[data-fx]").forEach((b) => b.classList.toggle("on", b.dataset.fx === name && b.dataset.mode === mode));
    begin();
  }
  document.querySelectorAll("[data-fx]").forEach((b) => b.addEventListener("click", () => select(b.dataset.mode, b.dataset.fx)));
  document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x === b));
    document.querySelectorAll("[data-panel]").forEach((x) => (x.hidden = x.dataset.panel !== b.dataset.tab));
    const first = document.querySelector(`[data-panel="${b.dataset.tab}"] [data-fx]`);
    if (first) select(first.dataset.mode, first.dataset.fx);
  }));

  function hit(name) {
    const chest = new THREE.Vector3(0, 6, 4.5);
    const add = (m) => { v.scene.add(m); sprites.push(m); m.userData.born = state.t; return m; };
    if (name === "Destello") {
      const sp = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));
      sp.position.copy(chest); sp.userData.kind = "flash";
    } else if (name === "Corte") {
      const arc = add(new THREE.Mesh(new THREE.TorusGeometry(9, 0.35, 6, 40, Math.PI * 0.9), glow(0xe8f0ff, 1, THREE.DoubleSide)));
      arc.position.copy(chest); arc.rotation.set(0, 0, -0.7); arc.userData.kind = "slash";
    } else if (name === "Chispas") {
      for (let i = 0; i < 40; i++) parts.emit(chest.x, chest.y, chest.z, (Math.random() - 0.5) * 34, Math.random() * 26, Math.random() * 22, Math.random() < 0.6 ? 0xffd45c : 0xffffff, 0.6, 50);
    } else if (name === "Onda") {
      const r = add(new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), glow(0x9fd8ff, 1, THREE.DoubleSide)));
      r.position.copy(chest); r.userData.kind = "wave";
    } else if (name === "Rayo") {
      const g = bolt(new THREE.Vector3(2, 34, 3), chest.clone(), 3, 1, v.scene, [glow(0xffffff, 1), glow(0x6fa8ff, 0.5)]);
      sprites.push(g); g.userData = { born: state.t, kind: "bolt" };
      for (let i = 0; i < 20; i++) parts.emit(chest.x, chest.y, chest.z, (Math.random() - 0.5) * 20, Math.random() * 16, Math.random() * 14, 0xbfd8ff, 0.5, 30);
    } else if (name === "Corazones") {
      for (let i = 0; i < 7; i++) {
        const sp = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: HEART, transparent: true, depthWrite: false })));
        sp.position.copy(chest).add(new THREE.Vector3((Math.random() - 0.5) * 8, Math.random() * 4, 0));
        sp.userData.kind = "heart"; sp.userData.vy = 8 + Math.random() * 8; sp.userData.vx = (Math.random() - 0.5) * 6;
      }
    }
  }

  let lastHit = -1;
  v.animation = new FunctionAnimation((p, _pr, dt) => {
    dt = Math.min(dt, 0.05);
    state.t += dt;
    const t = state.t;
    if (state.mode === "kill") {
      const def = KILL[state.name];
      idlePose(p, t, 1);
      if (state.s && !state.s.ended && t <= def.dur) def.update(state.s, t, dt);
      if (t > def.dur && !state.s.ended) { finish(); p.visible = false; }
      if (t > def.dur + 1.0) { stop(); begin(); }
      parts.update(dt, def.field);
    } else {
      idlePose(p, t, 1);
      const period = 1.3, phase = t % period, n = Math.floor(t / period);
      if (phase > 0.35 && n !== lastHit) { lastHit = n; hit(state.name); }
      // golpe: retroceso + parpadeo rojo
      const k = phase > 0.35 ? Math.max(0, 1 - (phase - 0.35) / 0.35) : 0;
      p.position.z = -k * 2.2; p.rotation.x = -k * 0.12; tintPlayer(p, 0xff4040, k * 0.6);
      for (let i = sprites.length - 1; i >= 0; i--) {
        const m = sprites[i], a = t - m.userData.born, kind = m.userData.kind;
        if (kind === "flash") { m.scale.setScalar(4 + a * 40); m.material.opacity = 1 - a / 0.3; if (a > 0.3) { m.parent.remove(m); sprites.splice(i, 1); } }
        else if (kind === "slash") { m.rotation.z = -0.7 + a * 6; m.material.opacity = 1 - a / 0.3; if (a > 0.3) { m.parent.remove(m); sprites.splice(i, 1); } }
        else if (kind === "wave") { m.scale.setScalar(1 + a * 40); m.material.opacity = 1 - a / 0.45; if (a > 0.45) { m.parent.remove(m); sprites.splice(i, 1); } }
        else if (kind === "bolt") { m.visible = (a * 30 | 0) % 2 === 0; if (a > 0.25) { m.parent.remove(m); sprites.splice(i, 1); } }
        else if (kind === "heart") { m.position.y += m.userData.vy * dt; m.position.x += m.userData.vx * dt; m.userData.vy -= 14 * dt; m.scale.setScalar(3.2); m.material.opacity = 1 - a / 1.1; if (a > 1.1) { m.parent.remove(m); sprites.splice(i, 1); } }
      }
      parts.update(dt);
    }
  });
  select("kill", "UFO Abduction");
}

/* ---------------- cosméticos ---------------- */
/* Alas de Safety: mismo esqueleto, poses y mapeo de textura que WingsFeatureRenderer del cliente
   (hombro S, codo J, punta T, 3 dedos F; membrana en 8 triángulos con wings.png teñida; huesos y articulaciones). */
const W_S = [0, 0], W_J = [0.5, -0.2], W_T = [1.05, -0.52], W_F = [[0.94, 0.3], [0.58, 0.44], [0.2, 0.38]];
const W_TRIS = [[1, 2, 6], [1, 6, 3], [1, 3, 7], [1, 7, 4], [1, 4, 8], [1, 8, 5], [1, 5, 9], [1, 9, 0]];
const W_BONES = [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5]], W_BONE_W = [0.07, 0.064, 0.052, 0.052, 0.052];
function wRot(p, c, a) { const x = p[0] - c[0], y = p[1] - c[1], co = Math.cos(a), si = Math.sin(a); return [c[0] + x * co - y * si, c[1] + x * si + y * co]; }
function wPose(sp) {
  const k = 1 - sp, t = wRot(W_T, W_J, k * 0.55), f0 = wRot(W_F[0], W_J, k * 0.8), f1 = wRot(W_F[1], W_J, k * 0.55), f2 = wRot(W_F[2], W_J, k * 0.3);
  const L = (a, b, q) => a + (b - a) * q;
  const P = [W_S, W_J, t, f0, f1, f2,
    [L((t[0] + f0[0]) / 2, W_J[0], 0.1), L((t[1] + f0[1]) / 2, W_J[1], 0.1)],
    [L((f0[0] + f1[0]) / 2, W_J[0], 0.2), L((f0[1] + f1[1]) / 2, W_J[1], 0.2)],
    [L((f1[0] + f2[0]) / 2, W_J[0], 0.2), L((f1[1] + f2[1]) / 2, W_J[1], 0.2)],
    [L((f2[0] + W_S[0]) / 2, W_J[0], 0.12), L((f2[1] + W_S[1]) / 2, W_J[1], 0.12)]];
  return P;
}
const W_REST = wPose(1);

class SafetyWings {
  constructor(body, tex) {
    this.group = new THREE.Group(); body.add(this.group);
    this.memMat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.4, color: 0x303036 });
    this.boneMat = new THREE.MeshPhongMaterial({ color: 0xb4b4bc, shininess: 60 });
    this.sides = [-1, 1].map((side) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(W_TRIS.length * 9), uv = new Float32Array(W_TRIS.length * 6);
      W_TRIS.forEach((tr, i) => tr.forEach((pi, j) => { uv[i * 6 + j * 2] = (W_REST[pi][0] + 0.05) / 2; uv[i * 6 + j * 2 + 1] = 1 - (W_REST[pi][1] + 1) / 2; }));
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      const mem = new THREE.Mesh(geo, this.memMat); this.group.add(mem);
      const bones = W_BONES.map((_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(W_BONE_W[i] * 8, W_BONE_W[i] * 8, 1, 8), this.boneMat); this.group.add(m); return m; });
      const joints = [0.09, 0.082, 0.062].map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s * 16, s * 16, s * 16), this.boneMat); this.group.add(m); return m; });
      return { side, geo, pos, bones, joints, p3: [] };
    });
    this.sp = 0.8; this.phase = 0;
  }
  colors(mem, bone) { this.memMat.color.setHex(mem); this.boneMat.color.setHex(bone); }
  update(dt) {
    this.phase += dt * 1.7;
    const flap = 0.05 + 0.12 * Math.sin(this.phase);
    const pts = wPose(this.sp), co = Math.cos(flap), si = Math.sin(flap);
    for (const S of this.sides) {
      // mismas fórmulas que build(): coordenadas de modelo de Minecraft (bloques, +y hacia abajo, +z hacia atrás)
      S.p3 = pts.map(([x, y]) => {
        const a = x * co + y * si, b = -x * si + y * co, n = a / 1.05;
        const mx = S.side * (0.06 + a * 0.84 * 0.921), my = 0.12 + b * 0.92, mz = 0.175 + a * 0.84 * 0.389 + 0.13 * n * n * 0.8 + b * 0.92 * 0.12;
        return new THREE.Vector3(mx * 16, 6 - my * 16, -mz * 16); // a skinview3d: píxeles, +y arriba, frente hacia +z, origen en el centro del torso
      });
      W_TRIS.forEach((tr, i) => tr.forEach((pi, j) => S.pos.set([S.p3[pi].x, S.p3[pi].y, S.p3[pi].z], i * 9 + j * 3)));
      S.geo.attributes.position.needsUpdate = true; S.geo.computeVertexNormals(); S.geo.computeBoundingSphere();
      W_BONES.forEach(([a, b], i) => {
        const A = S.p3[a], B = S.p3[b], d = B.clone().sub(A), m = S.bones[i];
        m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      });
      [1, 0, 2].forEach((pi, k) => S.joints[k].position.copy(S.p3[pi]));
    }
  }
}

function cosmetics() {
  const el = document.getElementById("cos-viewer");
  if (!el) return;
  const v = makeViewer(el, { zoom: 0.72 });
  const p = v.playerObject;
  const parts = new Particles(v.scene, 500, { size: 1.0 });
  // alas de Safety
  const wtex = new THREE.TextureLoader().load("assets/wings.png");
  wtex.colorSpace = THREE.SRGBColorSpace; wtex.magFilter = THREE.LinearFilter;
  const wings = new SafetyWings(p.skin.body, wtex);
  // halo
  const halo = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 12, 48), new THREE.MeshBasicMaterial({ color: 0xfff1b0 }));
  const hglow = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.4, 12, 48), glow(0xffe27a, 0.35));
  ring.rotation.x = hglow.rotation.x = Math.PI / 2; halo.add(ring, hglow); halo.position.y = 12; p.skin.head.add(halo);
  // corona
  const crown = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({ color: 0xffc93c, shininess: 110, specular: 0xffffff, emissive: 0x402800 });
  crown.add(new THREE.Mesh(new THREE.CylinderGeometry(4.7, 4.7, 1.6, 8, 1, true), gold));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 4), gold); sp.position.set(Math.cos(a) * 4.4, 2, Math.sin(a) * 4.4); crown.add(sp);
    if (i % 2 === 0) { const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.6), new THREE.MeshPhongMaterial({ color: 0xff3b6b, emissive: 0x550018, shininess: 150 })); gem.position.set(Math.cos(a) * 4.8, 0, Math.sin(a) * 4.8); crown.add(gem); }
  }
  crown.position.y = 8.6; p.skin.head.add(crown);

  let capeTick = () => {};
  const on = { capa: "aurora", alas: false, halo: false, corona: false, aura: true };
  const WCOL = { plata: [0xe9e9ef, 0x8d8d99], noche: [0x303036, 0xb4b4bc], violeta: [0x8a5cff, 0xe6dcff] };
  let wcol = "plata";
  const apply = () => {
    p.cape.visible = !!on.capa && !on.alas; wings.group.visible = on.alas;
    halo.visible = on.halo; crown.visible = on.corona;
    wings.colors(...WCOL[wcol]);
    document.querySelectorAll("[data-cape]").forEach((b) => b.classList.toggle("on", on.capa === b.dataset.cape && !on.alas));
    document.querySelectorAll("[data-cos]").forEach((b) => b.classList.toggle("on", !!on[b.dataset.cos]));
    document.querySelectorAll("[data-wcol]").forEach((b) => b.classList.toggle("on", b.dataset.wcol === wcol));
    const wc = document.getElementById("wing-colors"); if (wc) wc.hidden = !on.alas;
  };
  document.querySelectorAll("[data-cape]").forEach((b) => b.addEventListener("click", () => {
    on.capa = b.dataset.cape; on.alas = false; capeTick = wearCape(v, on.capa); apply();
  }));
  document.querySelectorAll("[data-wcol]").forEach((b) => b.addEventListener("click", () => { wcol = b.dataset.wcol; apply(); }));
  document.querySelectorAll("[data-cos]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.cos; on[k] = !on[k];
    if (k === "halo" && on.halo) on.corona = false;
    if (k === "corona" && on.corona) on.halo = false;
    apply();
  }));
  capeTick = wearCape(v, "aurora");
  apply();
  let T = 0;
  v.animation = new FunctionAnimation((pp, _pr, dt) => {
    dt = Math.min(dt, 0.05); T += dt;
    idlePose(pp, T);
    v.playerWrapper.rotation.y = Math.PI + Math.sin(T * 0.4) * 1.1; // de espaldas, girando para lucir capa y alas
    capeTick(dt);
    if (on.alas) wings.update(dt);
    halo.position.y = 12 + Math.sin(T * 2) * 0.5; halo.rotation.y += dt;
    if (on.aura && !REDUCED) {
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * 6.283, r = 6 + Math.random() * 3;
        parts.emit(Math.cos(a) * r, -16 + Math.random() * 4, Math.sin(a) * r, -Math.sin(a) * 4, 9 + Math.random() * 8, Math.cos(a) * 4, Math.random() < 0.6 ? 0x8a3cff : 0xd9c2ff, 2.0);
      }
    }
    parts.update(dt);
  });
}

/* ---------------- arranque ---------------- */
function boot() {
  try { hero(); } catch (e) { console.error(e); }
  try { studio(); } catch (e) { console.error(e); }
  try { cosmetics(); } catch (e) { console.error(e); }
  // aparición suave de secciones
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((x) => io.observe(x));
  const nav = document.querySelector("header");
  addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 20), { passive: true });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
