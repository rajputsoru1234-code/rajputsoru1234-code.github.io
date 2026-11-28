/**
 * Procedural 3D models for every project.
 *
 * Each builder returns:
 *   root     THREE.Group
 *   parts    [{ name, group, anchorObj? }]   — one entry per component, same order as project.components
 *   items    [{ obj, home, offset }]         — everything that moves in the exploded view
 *   update   (dt, time, ctx) => void         — ambient / action animation
 *   actions  [{ id, label }]                 — buttons shown in the viewer
 *   trigger  (id) => void
 *   drive    { mover, wheels, wheelR, maxSpeed, mode: 'manual' | 'auto' }   (vehicles only)
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MONO = '"JetBrains Mono Variable", ui-monospace, Menlo, monospace';

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...o });
const GOLD = mat(0xd9a85a, { metalness: 1, roughness: 0.3 });
const STEEL = mat(0xa7afb6, { metalness: 1, roughness: 0.38 });
const DARKSTEEL = mat(0x4a5057, { metalness: 0.9, roughness: 0.5 });
const BLACK = mat(0x0d0e11, { roughness: 0.5, metalness: 0.2 });
const PLASTIC = mat(0x111316, { roughness: 0.8 });
const RUBBER = mat(0x0b0b0c, { roughness: 0.95 });
const WHITE = mat(0xe9edf0, { roughness: 0.5 });
const YELLOW = mat(0xf2c21c, { roughness: 0.55 });
const PCB_BLACK = mat(0x11161a, { roughness: 0.5, metalness: 0.25 });
const PCB_BLUE = mat(0x12439b, { roughness: 0.45, metalness: 0.2 });
const PCB_TEAL = mat(0x0b6470, { roughness: 0.45, metalness: 0.2 });
const PCB_RED = mat(0xa81c1c, { roughness: 0.45, metalness: 0.2 });
const PCB_GREEN = mat(0x0f5c33, { roughness: 0.45, metalness: 0.2 });
const PCB_PURPLE = mat(0x4b2a86, { roughness: 0.45, metalness: 0.2 });
const TERMINAL = mat(0x1f6fd6, { roughness: 0.5 });
const RELAY = mat(0x1c59c9, { roughness: 0.4 });
const ACRYLIC = new THREE.MeshPhysicalMaterial({
  color: 0x9fd8ff,
  roughness: 0.12,
  metalness: 0,
  transparent: true,
  opacity: 0.3,
  side: THREE.DoubleSide,
});
const BASEPLATE = mat(0x161b21, { roughness: 0.7, metalness: 0.2 });
const WOOD = mat(0x6b4a2e, { roughness: 0.8 });

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */
function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
function cyl(r, h, m, x, y, z, axis = 'y', seg = 28) {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return mesh(g, m, x, y, z);
}
function group(...children) {
  const g = new THREE.Group();
  children.flat().forEach((c) => c && g.add(c));
  return g;
}
/** Collapse a group's static child meshes into one mesh per material (far fewer draw calls). */
function fuse(g) {
  const byMat = new Map();
  for (const c of [...g.children]) {
    if (!c.isMesh || c.isInstancedMesh || Array.isArray(c.material)) continue;
    c.updateMatrix();
    const geo = c.geometry.clone().applyMatrix4(c.matrix);
    c.geometry.dispose();
    if (!byMat.has(c.material)) byMat.set(c.material, []);
    byMat.get(c.material).push(geo);
    g.remove(c);
  }
  for (const [m, geos] of byMat) {
    const merged = geos.length > 1 ? mergeGeometries(geos) : geos[0];
    if (geos.length > 1) geos.forEach((x) => x.dispose());
    const o = new THREE.Mesh(merged, m);
    o.castShadow = true;
    o.receiveShadow = true;
    g.add(o);
  }
  return g;
}
function place(o, x, y, z, ry = 0) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}
function led(color, x, y, z, r = 0.05) {
  return mesh(
    new THREE.SphereGeometry(r, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x151515, emissive: color, emissiveIntensity: 2.4, roughness: 0.3 }),
    x,
    y,
    z,
  );
}
function header(n, pitch = 0.1, h = 0.16) {
  const g = new THREE.Group();
  g.add(box(n * pitch, 0.07, 0.09, PLASTIC, 0, 0.035, 0));
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, h, 0.03), GOLD, n);
  const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    d.position.set((i - (n - 1) / 2) * pitch, h / 2 + 0.02, 0);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  }
  im.castShadow = true;
  g.add(im);
  return g;
}
function screen(w, h, pxW, pxH) {
  const cv = document.createElement('canvas');
  cv.width = pxW;
  cv.height = pxH;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const plane = mesh(new THREE.PlaneGeometry(w, h), m);
  plane.castShadow = false;
  return { plane, ctx, cv, tex };
}

/* ------------------------------------------------------------------ */
/* Component library                                                   */
/* ------------------------------------------------------------------ */
function esp32Board() {
  const g = group(
    box(2.2, 0.06, 1.1, PCB_BLACK, 0, 0.03, 0),
    box(0.72, 0.12, 0.64, STEEL, -0.5, 0.12, 0),
    box(0.2, 0.012, 0.62, GOLD, -0.98, 0.067, 0),
    box(0.22, 0.05, 0.22, BLACK, 0.3, 0.085, 0),
    box(0.3, 0.13, 0.34, STEEL, 0.98, 0.125, 0),
    box(0.14, 0.07, 0.14, STEEL, 0.72, 0.095, 0.36),
    box(0.14, 0.07, 0.14, STEEL, 0.72, 0.095, -0.36),
    box(0.12, 0.05, 0.07, mat(0xa88a5e), 0.05, 0.085, 0.25),
    box(0.12, 0.05, 0.07, mat(0xa88a5e), 0.05, 0.085, -0.25),
    place(header(15, 0.135), 0, 0.06, 0.47),
    place(header(15, 0.135), 0, 0.06, -0.47),
  );
  g.add(led(0x58d6e8, 0.5, 0.09, 0.2, 0.035));
  return fuse(g);
}

function arduino(kind = 'uno') {
  const L = kind === 'mega' ? 3.6 : 2.7;
  const g = group(
    box(L, 0.06, 2.1, PCB_TEAL, 0, 0.03, 0),
    box(0.62, 0.42, 0.5, STEEL, -L / 2 + 0.22, 0.27, -0.55),
    box(0.55, 0.4, 0.36, BLACK, -L / 2 + 0.26, 0.26, 0.62),
    box(0.3, 0.1, 0.12, STEEL, -L / 2 + 0.95, 0.11, -0.2),
    cyl(0.11, 0.26, STEEL, -L / 2 + 0.85, 0.19, 0.35),
    cyl(0.11, 0.26, STEEL, -L / 2 + 1.15, 0.19, 0.35),
    box(0.16, 0.08, 0.16, STEEL, -L / 2 + 0.75, 0.1, -0.85),
    box(L - 1.0, 0.3, 0.1, BLACK, 0.35, 0.21, -0.95),
    box(L - 1.2, 0.3, 0.1, BLACK, 0.45, 0.21, 0.95),
  );
  if (kind === 'mega') {
    const chip = box(0.62, 0.06, 0.62, BLACK, 0.45, 0.09, 0.05);
    chip.rotation.y = Math.PI / 4;
    g.add(chip, box(0.12, 0.3, 1.4, BLACK, L / 2 - 0.12, 0.21, 0));
  } else {
    g.add(box(1.35, 0.14, 0.32, BLACK, 0.4, 0.13, 0.45));
  }
  g.add(led(0x6ee7a0, 0.2, 0.09, -0.5, 0.035), led(0xe9a23b, 0.35, 0.09, -0.5, 0.035));
  return fuse(g);
}

function l298n() {
  const g = group(
    box(1.7, 0.06, 1.7, PCB_RED, 0, 0.03, 0),
    box(0.7, 0.42, 0.14, BLACK, 0, 0.27, -0.42),
    box(0.4, 0.26, 0.3, TERMINAL, -0.55, 0.19, 0.62),
    box(0.4, 0.26, 0.3, TERMINAL, 0.55, 0.19, 0.62),
    box(0.55, 0.26, 0.3, TERMINAL, 0, 0.19, 0.62),
    cyl(0.14, 0.34, BLACK, -0.55, 0.23, 0.1),
    cyl(0.14, 0.02, STEEL, -0.55, 0.41, 0.1),
    box(0.3, 0.14, 0.3, BLACK, 0.5, 0.13, 0.1),
    place(header(6, 0.1, 0.14), 0, 0.06, 0.25),
  );
  for (let i = 0; i < 7; i++) g.add(box(0.95, 0.46, 0.035, DARKSTEEL, 0, 0.29, -0.52 - i * 0.045));
  return fuse(g);
}

function hc05() {
  return fuse(group(
    box(0.62, 0.05, 1.5, PCB_BLUE, 0, 0.025, 0),
    box(0.5, 0.09, 0.62, STEEL, 0, 0.095, 0.1),
    box(0.5, 0.012, 0.22, GOLD, 0, 0.056, 0.6),
    place(header(6, 0.09, 0.2), 0, 0.05, -0.66),
    led(0xff4d4d, 0.2, 0.07, -0.35, 0.03),
  ));
}

function hcsr04() {
  const mesh1 = mat(0x1a1c20, { roughness: 0.9 });
  return fuse(group(
    box(1.8, 0.8, 0.05, PCB_BLUE, 0, 0.4, 0),
    cyl(0.3, 0.28, STEEL, -0.5, 0.42, 0.16, 'z'),
    cyl(0.3, 0.28, STEEL, 0.5, 0.42, 0.16, 'z'),
    cyl(0.24, 0.02, mesh1, -0.5, 0.42, 0.305, 'z'),
    cyl(0.24, 0.02, mesh1, 0.5, 0.42, 0.305, 'z'),
    box(0.26, 0.1, 0.08, STEEL, 0, 0.7, 0.06),
    box(0.4, 0.07, 0.09, PLASTIC, 0, 0.04, -0.06),
  ));
}

function servo(color = 0x2456c8) {
  const m = mat(color, { roughness: 0.45 });
  const g = group(
    box(0.9, 0.75, 0.42, m, 0, 0.375, 0),
    box(1.25, 0.06, 0.42, m, 0, 0.56, 0),
    cyl(0.21, 0.1, m, 0.2, 0.8, 0),
    cyl(0.07, 0.1, WHITE, 0.2, 0.88, 0),
  );
  return fuse(g);
}

function wheel() {
  const spin = group(
    cyl(0.52, 0.36, RUBBER, 0, 0, 0, 'x', 36),
    cyl(0.35, 0.38, YELLOW, 0, 0, 0, 'x', 28),
    cyl(0.1, 0.42, BLACK, 0, 0, 0, 'x', 16),
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    spin.add(cyl(0.055, 0.4, PLASTIC, 0, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 'x', 12));
  }
  // tread blocks so rotation reads clearly
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const t = box(0.38, 0.05, 0.07, RUBBER, 0, Math.cos(a) * 0.53, Math.sin(a) * 0.53);
    t.rotation.x = a;
    spin.add(t);
  }
  fuse(spin);
  const outer = group(spin);
  outer.userData.spin = spin;
  return outer;
}

function ttMotor(side) {
  return fuse(group(
    box(0.42, 0.4, 0.75, YELLOW, 0, 0, 0),
    cyl(0.19, 0.5, STEEL, 0, 0, -0.6, 'z'),
    cyl(0.05, 0.3, WHITE, side * 0.3, 0, 0.2, 'x', 12),
  ));
}

function batteryPack(n = 2, color = 0x2a6fd6) {
  const w = n * 0.42 + 0.12;
  const g = group(box(w, 0.1, 1.5, PLASTIC, 0, 0.05, 0), box(w, 0.3, 0.06, PLASTIC, 0, 0.2, 0.74), box(w, 0.3, 0.06, PLASTIC, 0, 0.2, -0.74));
  const wrap = mat(color, { roughness: 0.35 });
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.42;
    g.add(cyl(0.19, 1.3, wrap, x, 0.26, 0, 'z'), cyl(0.1, 0.06, STEEL, x, 0.26, 0.68, 'z'), cyl(0.17, 0.02, STEEL, x, 0.26, -0.66, 'z'));
  }
  return fuse(g);
}

function lcd(cols, rows) {
  const W = cols * 0.115 + 0.5;
  const H = rows * 0.22 + 0.55;
  const s = screen(W - 0.44, H - 0.46, cols * 16, rows * 30);
  s.plane.position.set(0, H / 2, 0.113);
  const g = group(
    box(W, H, 0.05, PCB_GREEN, 0, H / 2, 0),
    box(W - 0.3, H - 0.32, 0.1, BLACK, 0, H / 2, 0.06),
    s.plane,
    box(0.5, 0.26, 0.08, BLACK, -W / 2 + 0.45, H / 2, -0.06),
    cyl(0.07, 0.06, TERMINAL, -W / 2 + 0.45, H / 2 + 0.03, -0.11, 'z', 12),
  );
  g.rotation.x = -0.32;
  const draw = (lines, bg = '#1746c9', fg = '#eaf2ff') => {
    s.ctx.fillStyle = bg;
    s.ctx.fillRect(0, 0, s.cv.width, s.cv.height);
    s.ctx.fillStyle = fg;
    s.ctx.font = `600 22px ${MONO}`;
    s.ctx.textBaseline = 'middle';
    lines.forEach((l, i) => s.ctx.fillText(l, 9, 16 + i * 30));
    s.tex.needsUpdate = true;
  };
  return { g, draw };
}

function relayBoard() {
  const g = group(box(2.3, 0.06, 1.5, PCB_BLUE, 0, 0.03, 0));
  const leds = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.84 + i * 0.56;
    g.add(box(0.42, 0.44, 0.52, RELAY, x, 0.28, -0.2), box(0.44, 0.24, 0.26, TERMINAL, x, 0.18, -0.6));
    const l = led(0xff3b3b, x, 0.085, 0.2, 0.04);
    l.material.emissiveIntensity = 0.1;
    leds.push(l);
    g.add(l);
  }
  g.add(place(header(6, 0.1, 0.16), 0.5, 0.06, 0.64));
  return { g, leds };
}

function dipChip(len = 0.7) {
  const g = group(box(len, 0.12, 0.26, BLACK, 0, 0.13, 0));
  const n = Math.round(len / 0.1);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.1;
    g.add(box(0.03, 0.12, 0.03, STEEL, x, 0.06, 0.15), box(0.03, 0.12, 0.03, STEEL, x, 0.06, -0.15));
  }
  return fuse(g);
}

function ringPulse(color, r = 0.5) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 48), m);
  o.rotation.x = Math.PI / 2;
  return o;
}

/* ------------------------------------------------------------------ */
/* Kit — collects parts + exploded-view offsets                        */
/* ------------------------------------------------------------------ */
function makeKit() {
  const root = new THREE.Group();
  const parts = [];
  const items = [];
  return {
    root,
    parts,
    items,
    part(name, obj, home, offset, parent = root, anchorObj = null) {
      obj.position.set(...home);
      obj.userData.partIndex = parts.length;
      parent.add(obj);
      parts.push({ name, group: obj, anchorObj });
      items.push({ obj, home: new THREE.Vector3(...home), offset: new THREE.Vector3(...offset) });
      return obj;
    },
    spread(obj, offset) {
      items.push({ obj, home: obj.position.clone(), offset: new THREE.Vector3(...offset) });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Shared rover chassis (Bluetooth car + brooming robot)               */
/* ------------------------------------------------------------------ */
function buildRover(kit, names) {
  const mover = new THREE.Group();
  kit.root.add(mover);

  // chassis (not a listed component)
  mover.add(box(2.2, 0.07, 3.9, ACRYLIC, 0, 0.62, 0), box(2.0, 0.07, 3.4, ACRYLIC, 0, 1.3, 0));
  for (const x of [-0.85, 0.85]) for (const z of [-1.4, 1.4]) mover.add(cyl(0.05, 0.62, GOLD, x, 0.96, z, 'y', 10));

  // motors + wheels: one component, four pieces that spread outward
  const drivetrain = new THREE.Group();
  const wheels = [];
  let anchorObj = null;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const unit = new THREE.Group();
      unit.position.set(sx * 1.42, 0.52, sz * 1.25);
      const w = wheel();
      const m = ttMotor(sx);
      m.position.set(-sx * 0.62, -0.1, 0);
      unit.add(w, m);
      drivetrain.add(unit);
      kit.spread(unit, [sx * 1.15, 0, sz * 0.35]);
      wheels.push({ spin: w.userData.spin, side: sx });
      if (sx > 0 && sz > 0) anchorObj = w;
    }
  }
  kit.partDeferred = () => kit.part(names.motors, drivetrain, [0, 0, 0], [0, 0, 0], mover, anchorObj);

  return { mover, wheels };
}

/* ------------------------------------------------------------------ */
/* 1. Bluetooth Controlled Car                                         */
/* ------------------------------------------------------------------ */
function bluetoothCar() {
  const kit = makeKit();
  const { mover, wheels } = buildRover(kit, { motors: 'TT Gear Motors' });

  kit.part('ATmega328P Arduino', place(arduino('uno'), 0, 0, 0, Math.PI / 2), [0, 1.335, -0.4], [0, 1.7, 0], mover);
  kit.part('HC-05 Bluetooth', place(hc05(), 0, 0, 0, Math.PI / 2), [0, 1.335, 1.35], [0, 1.5, 1.5], mover);
  kit.part('L298N Driver', l298n(), [0, 0.655, -0.95], [0, 0.1, -3.1], mover);
  kit.partDeferred();
  kit.part('Dual Battery', place(batteryPack(2), 0, 0, 0, Math.PI / 2), [0, 0.655, 0.95], [0, 0.1, 3.0], mover);

  // phone running the controller app
  const s = screen(0.86, 1.72, 256, 512);
  const drawPhone = (dir) => {
    const c = s.ctx;
    c.fillStyle = '#0c1220';
    c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#58d6e8';
    c.font = `700 24px ${MONO}`;
    c.textAlign = 'center';
    c.fillText('RC CAR', 128, 58);
    c.font = `500 13px ${MONO}`;
    c.fillStyle = '#7f8c98';
    c.fillText('HC-05 · CONNECTED', 128, 86);
    c.fillStyle = '#16213a';
    c.beginPath();
    c.arc(128, 270, 100, 0, Math.PI * 2);
    c.fill();
    const btn = (x, y, key, glyph) => {
      c.fillStyle = dir === key ? '#e9a23b' : '#24365e';
      c.beginPath();
      c.arc(x, y, 30, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = dir === key ? '#0b0b0b' : '#cfe0ff';
      c.font = '700 26px sans-serif';
      c.fillText(glyph, x, y + 9);
    };
    btn(128, 205, 'f', '▲');
    btn(128, 335, 'b', '▼');
    btn(63, 270, 'l', '◀');
    btn(193, 270, 'r', '▶');
    c.fillStyle = '#24365e';
    for (let i = 0; i < 4; i++) c.fillRect(34 + i * 50, 420, 38, 38);
    c.fillStyle = '#cfe0ff';
    c.font = `600 16px ${MONO}`;
    for (let i = 0; i < 4; i++) c.fillText(String(i + 1), 53 + i * 50, 445);
    s.tex.needsUpdate = true;
  };
  drawPhone('');
  s.plane.position.set(0, 0, 0.056);
  const phone = group(box(1.0, 1.95, 0.1, BLACK, 0, 0, 0), s.plane);
  phone.rotation.set(-0.5, -0.5, 0);
  kit.part('Android App', phone, [3.0, 2.3, 1.3], [0.9, 0.5, 0.5]);

  const link = [0, 1, 2].map((i) => {
    const r = ringPulse(0x58d6e8, 0.35 + i * 0.22);
    r.position.set(0, 1.9, 1.35);
    mover.add(r);
    return r;
  });

  let lastDir = '';
  return {
    ...kit,
    drive: { mover, wheels, wheelR: 0.52, maxSpeed: 3.4, mode: 'manual' },
    actions: [],
    trigger() {},
    update(dt, time, ctx) {
      const dir = ctx.input.f > 0 ? 'f' : ctx.input.f < 0 ? 'b' : ctx.input.t > 0 ? 'l' : ctx.input.t < 0 ? 'r' : '';
      if (dir !== lastDir) {
        drawPhone(dir);
        lastDir = dir;
      }
      link.forEach((r, i) => {
        const ph = (time * 0.9 + i / 3) % 1;
        r.scale.setScalar(1 + ph * 1.4);
        r.material.opacity = (dir ? 0.35 : 0.08) * Math.sin(Math.PI * ph) * (1 - ctx.explode);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* 2. Self-Brooming Robot Car                                          */
/* ------------------------------------------------------------------ */
function broomRobot() {
  const kit = makeKit();
  const { mover, wheels } = buildRover(kit, { motors: 'DC Gear Motors' });

  const mega = arduino('mega');
  mega.scale.setScalar(0.8);
  kit.part('Arduino Mega', place(mega, 0, 0, 0, Math.PI / 2), [0, 1.335, -0.4], [0, 1.8, -0.2], mover);
  kit.part('L298N H-Bridge', l298n(), [0, 0.655, -0.95], [0, 0.1, -3.1], mover);

  // ultrasonic "eyes" on a scanning servo
  const head = hcsr04();
  head.position.set(0.2, 0.9, 0);
  const sv = servo();
  const scanner = group(sv, head);
  kit.part('HC-SR04 + SG90', scanner, [-0.2, 1.335, 1.3], [0, 1.6, 1.4], mover);

  // downward-looking IR cliff sensors
  const ir = new THREE.Group();
  for (const x of [-0.7, 0.7]) {
    ir.add(box(0.3, 0.05, 0.6, PCB_BLUE, x, 0, 0), cyl(0.05, 0.12, mat(0x1a1a1a), x - 0.07, -0.08, 0.2), cyl(0.05, 0.12, mat(0x9fc6ff, { roughness: 0.2 }), x + 0.07, -0.08, 0.2), led(0xff3b3b, x, 0.04, -0.15, 0.03));
  }
  kit.part('TCRT5000 IR', ir, [0, 0.56, 1.75], [0, 1.2, 2.6], mover);

  kit.partDeferred();
  kit.part('18650 Battery Pack', batteryPack(3, 0x7a3bd1), [0, 0.655, 0.75], [-3.1, 0.5, 0], mover);

  // broom roller (chassis)
  const bristle = mat(0x1e63e6, { roughness: 0.9 });
  const brush = group(cyl(0.12, 2.1, PLASTIC, 0, 0, 0, 'x', 14));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const b = box(2.0, 0.34, 0.03, bristle, 0, Math.cos(a) * 0.2, Math.sin(a) * 0.2);
    b.rotation.x = a + Math.PI / 2;
    brush.add(b);
  }
  fuse(brush);
  brush.position.set(0, 0.36, 2.3);
  mover.add(brush, box(0.08, 0.08, 0.5, PLASTIC, 1.0, 0.5, 2.1), box(0.08, 0.08, 0.5, PLASTIC, -1.0, 0.5, 2.1));

  return {
    ...kit,
    drive: { mover, wheels, wheelR: 0.52, maxSpeed: 2.0, mode: 'auto' },
    actions: [{ id: 'auto', label: 'Start cleaning run', toggled: 'Stop cleaning run' }],
    trigger() {},
    update(dt, time, ctx) {
      head.rotation.y = Math.sin(time * 1.6) * 0.9;
      head.position.x = 0.2;
      brush.rotation.x += dt * (ctx.auto ? 16 : 1.2);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 3. VIGIL — Smart Vehicle Safety System                              */
/* ------------------------------------------------------------------ */
function vigil() {
  const kit = makeKit();
  kit.root.add(box(6.6, 0.1, 4.4, BASEPLATE, 0, 0.05, 0));
  // alert buzzer on the base
  const alarmLed = led(0x6ee7a0, 0.38, 0.2, 1.55, 0.05);
  kit.root.add(box(1.1, 0.05, 0.8, PCB_GREEN, 0, 0.125, 1.55), cyl(0.24, 0.22, BLACK, 0, 0.26, 1.55), cyl(0.04, 0.01, WHITE, 0, 0.375, 1.55, 'y', 8), alarmLed);

  kit.part('ESP32 MCU', esp32Board(), [0, 0.1, 0.1], [0, 1.7, 0]);

  // MPU6050 6-axis IMU breakout, with its sensing axes drawn
  const imu = group(
    box(0.95, 0.05, 0.72, PCB_BLUE, 0, 0.025, 0),
    box(0.2, 0.05, 0.2, BLACK, 0, 0.075, 0),
    box(0.1, 0.04, 0.06, mat(0xa88a5e), 0.28, 0.07, 0.2),
    place(header(8, 0.09, 0.14), 0, 0.05, -0.28),
    box(0.5, 0.025, 0.025, mat(0xff4d4d, { emissive: 0xff4d4d, emissiveIntensity: 0.8 }), 0.25, 0.14, 0),
    box(0.025, 0.5, 0.025, mat(0x6ee7a0, { emissive: 0x6ee7a0, emissiveIntensity: 0.8 }), 0, 0.37, 0),
    box(0.025, 0.025, 0.5, mat(0x4da3ff, { emissive: 0x4da3ff, emissiveIntensity: 0.8 }), 0, 0.14, 0.25),
  );
  kit.part('MPU6050 IMU', imu, [-2.3, 0.1, -1.1], [-1.1, 1.1, -0.9]);

  // MAX30102 pulse-oximeter / heart-rate sensor
  const pulse = group(
    box(0.85, 0.05, 0.7, PCB_PURPLE, 0, 0.025, 0),
    box(0.34, 0.06, 0.22, BLACK, 0, 0.08, 0.06),
    box(0.22, 0.012, 0.12, mat(0x2a1010, { roughness: 0.1 }), 0, 0.114, 0.06),
    place(header(7, 0.09, 0.14), 0, 0.05, -0.27),
  );
  const pulseLed = led(0xff2020, 0, 0.13, 0.06, 0.07);
  pulseLed.castShadow = false;
  pulse.add(pulseLed);
  kit.part('MAX30102 Pulse Sensor', pulse, [-2.3, 0.1, 1.1], [-1.1, 1.1, 0.9]);

  const gps = group(
    box(0.95, 0.05, 1.2, PCB_BLUE, 0, 0.025, 0),
    box(0.5, 0.1, 0.55, STEEL, 0, 0.1, 0.25),
    box(0.7, 0.14, 0.7, mat(0xc9b38a, { roughness: 0.5 }), 0.95, 0.07, -0.1),
    box(0.5, 0.01, 0.5, STEEL, 0.95, 0.146, -0.1),
    box(0.5, 0.03, 0.04, BLACK, 0.5, 0.06, -0.1),
    led(0x4da3ff, -0.3, 0.07, -0.45, 0.03),
  );
  kit.part('GPS Module', gps, [1.9, 0.1, -1.2], [1.0, 1.1, -0.9]);

  const gsm = group(box(0.95, 0.05, 0.95, PCB_RED, 0, 0.025, 0), box(0.62, 0.1, 0.62, STEEL, 0, 0.1, 0.05), box(0.4, 0.04, 0.3, DARKSTEEL, 0, 0.17, 0.05), cyl(0.02, 0.2, GOLD, 0.36, 0.15, -0.36, 'y', 8));
  for (let i = 0; i < 7; i++) {
    const coil = mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 18), GOLD, 0.36, 0.27 + i * 0.05, -0.36);
    coil.rotation.x = Math.PI / 2;
    gsm.add(coil);
  }
  const gsmLed = led(0xff3b3b, -0.36, 0.07, -0.36, 0.03);
  const rings = [0, 1, 2].map((i) => {
    const r = ringPulse(0xe9a23b, 0.3 + i * 0.1);
    r.position.set(0.36, 0.62, -0.36);
    gsm.add(r);
    return r;
  });
  gsm.add(gsmLed);
  kit.part('GSM Module', gsm, [2.3, 0.1, 1.1], [1.1, 1.1, 0.9]);

  const display = lcd(16, 2);
  kit.part('Status Display', display.g, [0, 0.1, -1.55], [0, 1.3, -1.5]);

  const idle = () => display.draw(['VIGIL ARMED', 'VITALS: NORMAL']);
  idle();
  let alert = -1;

  return {
    ...kit,
    actions: [{ id: 'crash', label: 'Simulate an impact' }],
    trigger(id) {
      if (id === 'crash' && alert < 0) alert = 0;
    },
    update(dt, time) {
      // heartbeat on the pulse sensor
      const beat = (time * 1.2) % 1;
      pulseLed.material.emissiveIntensity = beat < 0.12 ? 4.5 : beat < 0.3 && beat > 0.2 ? 2.5 : 0.5;
      gsmLed.material.emissiveIntensity = Math.sin(time * 2) > 0.9 ? 3 : 0.2;
      if (alert < 0) return;
      const prev = alert;
      alert += dt;
      // the jolt the IMU picks up
      const shake = Math.max(0, 1 - alert / 0.7);
      kit.root.position.x = Math.sin(alert * 70) * 0.07 * shake;
      imu.rotation.z = Math.sin(alert * 55) * 0.25 * shake;
      alarmLed.material.emissive.setHex(0xff3b3b);
      alarmLed.material.emissiveIntensity = Math.sin(alert * 14) > 0 ? 4 : 0.5;
      if (prev < 0.05) display.draw(['IMPACT DETECTED', 'LOCATING VEHICLE'], '#b01818', '#fff3f3');
      if (prev < 2.4 && alert >= 2.4) display.draw(['GPS FIX ACQUIRED', 'ALERT SMS SENT >>'], '#b06a12', '#fff8ea');
      rings.forEach((r, i) => {
        const ph = (alert * 1.2 + i / 3) % 1;
        r.scale.setScalar(1 + ph * 5);
        r.material.opacity = alert > 2.2 ? Math.sin(Math.PI * ph) * 0.9 : 0;
      });
      if (alert > 5.5) {
        alert = -1;
        kit.root.position.x = 0;
        imu.rotation.z = 0;
        alarmLed.material.emissive.setHex(0x6ee7a0);
        alarmLed.material.emissiveIntensity = 2.4;
        rings.forEach((r) => (r.material.opacity = 0));
        idle();
      }
    },
  };
}

/* ------------------------------------------------------------------ */
/* shared: cloud node + phone                                          */
/* ------------------------------------------------------------------ */
function cloudNode() {
  const cloudMat = mat(0xeaf3ff, { roughness: 0.35, emissive: 0x58d6e8, emissiveIntensity: 0.12 });
  const g = group(
    mesh(new THREE.SphereGeometry(0.5, 24, 18), cloudMat, 0, 0, 0),
    mesh(new THREE.SphereGeometry(0.38, 24, 18), cloudMat, -0.5, -0.08, 0),
    mesh(new THREE.SphereGeometry(0.42, 24, 18), cloudMat, 0.52, -0.06, 0),
    mesh(new THREE.SphereGeometry(0.3, 24, 18), cloudMat, 0.15, 0.3, 0.1),
    box(1.3, 0.3, 0.6, cloudMat, 0, -0.3, 0),
  );
  fuse(g);
  const arcs = [0, 1, 2].map((i) => {
    const r = ringPulse(0x58d6e8, 0.25 + i * 0.18);
    g.add(r);
    return r;
  });
  const animate = (time, strength) => {
    arcs.forEach((r, i) => {
      const ph = (time * 0.7 + i / 3) % 1;
      r.position.y = -0.75 - ph * 1.3;
      r.scale.setScalar(1 + ph * 0.8);
      r.material.opacity = Math.sin(Math.PI * ph) * strength;
    });
  };
  return { g, animate };
}
function phone() {
  const s = screen(0.86, 1.72, 256, 512);
  s.plane.position.set(0, 0, 0.056);
  const g = group(box(1.0, 1.95, 0.1, BLACK, 0, 0, 0), s.plane);
  return { g, ctx: s.ctx, tex: s.tex };
}

/* ------------------------------------------------------------------ */
/* 4. ESP32 Home Automation (Blynk)                                    */
/* ------------------------------------------------------------------ */
function homeAutomation() {
  const kit = makeKit();
  kit.root.add(box(6.6, 0.1, 4.4, WOOD, 0, 0.05, 0));

  kit.part('ESP32 Board', esp32Board(), [-1.6, 0.1, 1.0], [-0.9, 1.4, 0.9]);

  const relay = relayBoard();
  kit.part('4-Channel Relay Module', relay.g, [1.4, 0.1, 0.7], [1.2, 0.9, 0.6]);

  const state = [false, false, false, false];
  const names = ['Light', 'Fan', 'Socket 1', 'Socket 2'];
  const ph = phone();
  const drawPhone = () => {
    const c = ph.ctx;
    c.fillStyle = '#f4f7fb';
    c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#17a673';
    c.fillRect(0, 0, 256, 84);
    c.fillStyle = '#fff';
    c.textAlign = 'left';
    c.font = `700 24px ${MONO}`;
    c.fillText('Home', 20, 54);
    c.font = `500 12px ${MONO}`;
    c.fillText('ESP32 · online', 132, 52);
    names.forEach((n, i) => {
      const y = 112 + i * 94;
      c.fillStyle = '#fff';
      c.fillRect(16, y, 224, 78);
      c.fillStyle = '#1c2733';
      c.font = `600 19px ${MONO}`;
      c.fillText(n, 30, y + 46);
      c.fillStyle = state[i] ? '#17a673' : '#c5ccd4';
      c.beginPath();
      c.roundRect(170, y + 24, 56, 30, 15);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(state[i] ? 211 : 185, y + 39, 11, 0, Math.PI * 2);
      c.fill();
    });
    ph.tex.needsUpdate = true;
  };
  drawPhone();
  ph.g.rotation.set(-0.45, 0.55, 0);
  kit.part('Blynk Mobile App', ph.g, [-3.0, 2.0, -0.4], [-0.9, 0.4, 0.2]);

  const cloud = cloudNode();
  kit.part('Blynk Cloud', cloud.g, [-0.3, 3.2, -0.8], [0, 0.9, 0]);

  // the switched appliances
  const loads = group(box(2.7, 0.08, 0.7, mat(0xdfe3e6, { roughness: 0.4 }), 0, 0.04, 0));
  const bulbs = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.96 + i * 0.64;
    const b = mesh(new THREE.SphereGeometry(0.21, 20, 16), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.2 }), x, 0.6, 0);
    bulbs.push(b);
    loads.add(cyl(0.12, 0.3, WHITE, x, 0.23, 0), b);
  }
  kit.part('Appliance Loads', loads, [1.4, 0.1, -1.4], [0.9, 1.0, -1.5]);

  let next = 0;
  let pulse = 0;
  return {
    ...kit,
    actions: [{ id: 'toggle', label: 'Tap a switch in the app' }],
    trigger(id) {
      if (id !== 'toggle') return;
      state[next] = !state[next];
      next = (next + 1) % 4;
      pulse = 1;
      drawPhone();
    },
    update(dt, time) {
      pulse = Math.max(0, pulse - dt * 0.9);
      state.forEach((on, i) => {
        relay.leds[i].material.emissiveIntensity = on ? 3.2 : 0.1;
        bulbs[i].material.emissiveIntensity = THREE.MathUtils.lerp(bulbs[i].material.emissiveIntensity, on ? 2.6 : 0, 1 - Math.exp(-dt * 8));
      });
      cloud.animate(time, 0.25 + pulse * 0.75);
    },
  };
}

/* ------------------------------------------------------------------ */
/* 5. ESP32 WLED Display                                               */
/* ------------------------------------------------------------------ */
function wledDisplay() {
  const kit = makeKit();
  kit.root.add(box(7.4, 0.1, 4.2, BASEPLATE, 0, 0.05, 0));

  kit.part('ESP32 DevKit V1', esp32Board(), [-2.3, 0.1, 1.3], [-1.2, 1.2, 1.2]);

  // 30 × 10 addressable matrix
  const COLS = 30;
  const ROWS = 10;
  const P = 0.2;
  const panel = group(box(COLS * P + 0.2, ROWS * P + 0.2, 0.08, BLACK, 0, 0, 0));
  const leds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.05), new THREE.MeshBasicMaterial({ toneMapped: false }), COLS * ROWS);
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      d.position.set((x - (COLS - 1) / 2) * P, (y - (ROWS - 1) / 2) * P, 0.06);
      d.updateMatrix();
      leds.setMatrixAt(y * COLS + x, d.matrix);
      leds.setColorAt(y * COLS + x, col.setRGB(0, 0, 0));
    }
  }
  panel.add(leds, box(0.14, 1.2, 0.14, DARKSTEEL, -2.4, -1.5, -0.1), box(0.14, 1.2, 0.14, DARKSTEEL, 2.4, -1.5, -0.1));
  kit.part('WS2812B LED Strip', panel, [0, 2.2, -0.9], [0, 0.9, -1.5]);

  const shifter = group(box(1.1, 0.05, 0.8, mat(0xb58a3c, { roughness: 0.6 }), 0, 0.025, 0), place(dipChip(0.7), 0, 0.05, 0), place(header(4, 0.1, 0.14), -0.3, 0.05, 0.32));
  kit.part('74AHCT125 Level Shifter', shifter, [-0.5, 0.1, 1.4], [-0.2, 1.5, 1.4]);

  const mic = group(cyl(0.34, 0.05, PCB_PURPLE, 0, 0.025, 0), box(0.24, 0.08, 0.18, GOLD, 0, 0.09, 0), cyl(0.03, 0.01, BLACK, 0, 0.135, 0, 'y', 10), place(header(6, 0.08, 0.14), 0, 0.05, -0.24));
  const waves = [0, 1].map((i) => {
    const r = ringPulse(0x58d6e8, 0.3 + i * 0.15);
    r.position.y = 0.2;
    mic.add(r);
    return r;
  });
  kit.part('INMP441 I2S Mic', mic, [0.8, 0.1, 1.5], [0.4, 1.5, 1.4]);

  const psu = group(box(1.9, 0.75, 1.0, mat(0xb7bec4, { metalness: 0.9, roughness: 0.45 }), 0, 0.375, 0), box(0.3, 0.4, 1.0, PLASTIC, -0.82, 0.3, 0.02), led(0x6ee7a0, 0.8, 0.6, 0.51, 0.035));
  for (let i = 0; i < 9; i++) psu.add(box(0.06, 0.02, 0.8, DARKSTEEL, -0.35 + i * 0.14, 0.756, 0));
  kit.part('5V 10A Supply', psu, [2.6, 0.1, 1.2], [1.3, 0.5, 1.0]);

  const caps = new THREE.Group();
  for (let i = 0; i < 2; i++) caps.add(cyl(0.2, 0.55, mat(0x18294f, { roughness: 0.4 }), i * 0.5 - 0.25, 0.275, 0), cyl(0.19, 0.02, STEEL, i * 0.5 - 0.25, 0.555, 0));
  kit.part('Filter Capacitors', caps, [-3.0, 0.1, -0.2], [-1.2, 1.1, -0.4]);

  // scrolling-text bitmap
  const tc = document.createElement('canvas');
  tc.width = 220;
  tc.height = ROWS;
  const tctx = tc.getContext('2d', { willReadFrequently: true });
  tctx.fillStyle = '#fff';
  tctx.font = 'bold 11px monospace';
  tctx.textBaseline = 'middle';
  tctx.fillText('HELLO WORLD · SOURAV KUMAR · ECE ·', 2, ROWS / 2 + 0.5);
  const text = tctx.getImageData(0, 0, tc.width, ROWS).data;
  const bars = new Float32Array(COLS);

  let effect = 0;
  return {
    ...kit,
    actions: [{ id: 'fx', label: 'Next LED effect' }],
    trigger(id) {
      if (id === 'fx') effect = (effect + 1) % 3;
    },
    update(dt, time) {
      for (let x = 0; x < COLS; x++) {
        const target = 0.5 + 0.5 * Math.sin(time * 5 + x * 0.6) * Math.sin(time * 2.3 + x * 0.21) + 0.25 * Math.sin(time * 11 + x * 1.7);
        bars[x] = THREE.MathUtils.lerp(bars[x], THREE.MathUtils.clamp(target, 0.05, 1), 1 - Math.exp(-dt * 14));
      }
      const scroll = Math.floor(time * 14);
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          let on = 1;
          let hue = 0;
          if (effect === 0) {
            hue = (x / COLS + y * 0.03 - time * 0.25) % 1;
            on = 0.55 + 0.45 * Math.sin(time * 3 + x * 0.5 + y * 0.8);
          } else if (effect === 1) {
            hue = 0.55 - (y / ROWS) * 0.5;
            on = y / ROWS < bars[x] ? 1 : 0.03;
          } else {
            const tx = (x + scroll) % tc.width;
            on = text[((ROWS - 1 - y) * tc.width + tx) * 4 + 3] > 90 ? 1 : 0.02;
            hue = (x / COLS + time * 0.1) % 1;
          }
          col.setHSL((hue + 1) % 1, 1, 0.5).multiplyScalar(on * 1.6);
          leds.setColorAt(y * COLS + x, col);
        }
      }
      leds.instanceColor.needsUpdate = true;
      waves.forEach((r, i) => {
        const ph = (time * 1.4 + i / 2) % 1;
        r.scale.setScalar(1 + ph * 1.6);
        r.material.opacity = Math.sin(Math.PI * ph) * 0.6;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* 6. Smart RFID Parking                                               */
/* ------------------------------------------------------------------ */
function rfidParking() {
  const kit = makeKit();

  // asphalt base with lane markings
  const s = screen(7.6, 4.8, 760, 480);
  const c = s.ctx;
  c.fillStyle = '#1b2026';
  c.fillRect(0, 0, 760, 480);
  c.fillStyle = '#262c33';
  c.fillRect(0, 40, 760, 210);
  c.strokeStyle = '#e8ecef';
  c.lineWidth = 5;
  c.setLineDash([34, 26]);
  c.beginPath();
  c.moveTo(0, 40);
  c.lineTo(760, 40);
  c.moveTo(0, 250);
  c.lineTo(760, 250);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#e9a23b';
  for (let i = 0; i < 8; i++) c.fillRect(425 + i * 5, 44, 2, 204);
  c.fillStyle = '#58d6e8';
  c.font = `700 30px ${MONO}`;
  c.fillText('ENTRY →', 40, 160);
  s.tex.needsUpdate = true;
  const top = s.plane;
  top.material = new THREE.MeshStandardMaterial({ map: s.tex, roughness: 0.85 });
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.121;
  top.receiveShadow = true;
  kit.root.add(box(7.6, 0.12, 4.8, BASEPLATE, 0, 0.06, 0), top);

  // toy vehicle
  const paint = mat(0xc9d1d8, { metalness: 0.8, roughness: 0.3 });
  const car = group(box(1.3, 0.3, 0.72, paint, 0, 0.3, 0), box(0.7, 0.26, 0.62, mat(0x17212c, { roughness: 0.2, metalness: 0.5 }), -0.05, 0.56, 0), box(0.04, 0.08, 0.5, mat(0x330000, { emissive: 0xff2a2a, emissiveIntensity: 1.5 }), -0.66, 0.34, 0));
  for (const x of [-0.42, 0.42]) for (const z of [-0.37, 0.37]) car.add(cyl(0.17, 0.1, RUBBER, x, 0.17, z, 'z', 18));
  const tag = box(0.16, 0.1, 0.02, mat(0xffffff, { emissive: 0x58d6e8, emissiveIntensity: 0.6 }), 0.2, 0.5, 0.37);
  car.add(tag);
  const LANE_Z = -0.95;
  const START = -3.0;
  car.position.set(START, 0.12, LANE_Z);
  kit.root.add(car);

  // 1 — RC522 reader on a post beside the lane
  const reader = group(box(0.12, 0.8, 0.12, DARKSTEEL, 0, 0.4, 0), box(1.0, 0.66, 0.05, PCB_BLUE, 0, 0.95, -0.08), box(0.2, 0.2, 0.03, BLACK, 0.3, 0.95, -0.12));
  for (const [w, h, x, y] of [
    [0.56, 0.03, -0.14, 1.19],
    [0.56, 0.03, -0.14, 0.71],
    [0.03, 0.5, -0.42, 0.95],
    [0.03, 0.5, 0.14, 0.95],
  ])
    reader.add(box(w, h, 0.012, GOLD, x, y, -0.11));
  const readerLed = led(0xff3b3b, 0.38, 1.18, -0.12, 0.04);
  const field = [0, 1].map((i) => {
    const r = ringPulse(0x58d6e8, 0.25 + i * 0.15);
    r.rotation.x = 0;
    r.position.set(-0.14, 0.95, -0.2);
    reader.add(r);
    return r;
  });
  reader.add(readerLed);
  kit.part('RC522 RFID Reader', reader, [-1.2, 0.12, 0.35], [-0.9, 1.2, 0.9]);

  kit.part('Arduino MCU', arduino('uno'), [2.1, 0.12, 1.5], [1.2, 1.2, 0.9]);

  // 3 — barrier servo
  const arm = new THREE.Group();
  for (let i = 0; i < 8; i++) arm.add(box(0.07, 0.1, 0.3, i % 2 ? WHITE : mat(0xd42222, { roughness: 0.5 }), 0, 0, -0.15 - i * 0.3));
  const pivot = group(arm, cyl(0.08, 0.16, WHITE, 0, 0, 0, 'x', 14));
  pivot.position.set(-0.3, 0.5, -0.1);
  const sv = servo(0x1d1f24);
  sv.rotation.y = Math.PI / 2;
  const gate = group(sv, pivot);
  kit.part('MG996R Servo', gate, [0.6, 0.12, 0.45], [0, 1.9, 0.6]);

  // 4 — IR beam pair
  const beamPair = new THREE.Group();
  const posts = [0.35, -2.25].map((z, i) => {
    const p = group(box(0.14, 0.55, 0.14, DARKSTEEL, 0, 0.275, 0), box(0.2, 0.14, 0.1, BLACK, 0, 0.42, i ? 0.08 : -0.08), led(i ? 0x6ee7a0 : 0xff3b3b, 0, 0.56, 0, 0.03));
    p.position.set(0, 0, z);
    beamPair.add(p);
    kit.spread(p, [0, 0, i ? -0.7 : 0.7]);
    return p;
  });
  const beam = cyl(0.012, 2.5, new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.85 }), 0, 0.42, -0.95, 'z', 8);
  beam.castShadow = false;
  beamPair.add(beam);
  kit.part('IR Beam Sensors', beamPair, [2.0, 0.12, 0], [1.3, 0.9, 0], kit.root, posts[0]);

  const display = lcd(20, 4);
  kit.part('20x4 I2C Display', display.g, [-2.3, 0.12, 1.75], [-1.0, 1.2, 0.8]);

  const sig = group(box(1.0, 0.05, 0.6, PCB_GREEN, 0, 0.025, 0), cyl(0.2, 0.2, BLACK, -0.22, 0.15, 0), cyl(0.03, 0.01, WHITE, -0.22, 0.255, 0, 'y', 8));
  const red = led(0xff3b3b, 0.15, 0.14, 0, 0.07);
  const green = led(0x6ee7a0, 0.36, 0.14, 0, 0.07);
  sig.add(red, green);
  kit.part('Buzzer + LEDs', sig, [0.1, 0.12, 1.85], [0, 1.4, 1.5]);

  let free = 3;
  const idle = () => display.draw(['SMART RFID PARKING', `SLOTS FREE : ${free} / 4`, '', 'SCAN TAG TO ENTER  >']);
  idle();
  let t = -1;
  let stage = 0;
  const ease = (x) => x * x * (3 - 2 * x);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  return {
    ...kit,
    actions: [{ id: 'scan', label: 'Scan RFID tag' }],
    trigger(id) {
      if (id === 'scan' && t < 0) {
        t = 0;
        stage = 0;
      }
    },
    update(dt, time, ctx) {
      const hold = ctx.explode > 0.25; // keep the demo vehicle parked while parts are apart
      car.visible = !hold || t >= 0;
      field.forEach((r, i) => {
        const ph = (time * 1.2 + i / 2) % 1;
        r.scale.setScalar(1 + ph * 1.4);
        r.material.opacity = Math.sin(Math.PI * ph) * 0.45;
      });
      if (t < 0) {
        red.material.emissiveIntensity = 2.4;
        green.material.emissiveIntensity = 0.1;
        readerLed.material.emissive.setHex(0xff3b3b);
        pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, 0, 1 - Math.exp(-dt * 6));
        return;
      }
      t += dt;
      // approach reader
      car.position.x = START + ease(clamp01(t / 1.2)) * (-1.25 - START);
      if (t > 1.2 && stage === 0) {
        stage = 1;
        display.draw(['TAG UID: 4A:9C:21:E7', 'ACCESS GRANTED', '', 'GATE OPENING...'], '#0f7a3d', '#eafff2');
      }
      if (t > 1.2) {
        readerLed.material.emissive.setHex(0x6ee7a0);
        red.material.emissiveIntensity = 0.1;
        green.material.emissiveIntensity = 3.2;
      }
      // lift, drive through, lower
      const lift = ease(clamp01((t - 1.4) / 0.8)) - ease(clamp01((t - 4.4) / 0.8));
      pivot.rotation.x = lift * 1.35;
      if (t > 2.2) car.position.x = -1.25 + ease(clamp01((t - 2.2) / 2.0)) * 5.4;
      const broken = Math.abs(car.position.x - 2.0) < 0.75;
      beam.material.opacity = broken ? 0.12 : 0.85;
      if (t > 4.3 && stage === 1) {
        stage = 2;
        free = free > 1 ? free - 1 : 3;
        display.draw(['VEHICLE CLEARED', `SLOTS FREE : ${free} / 4`, '', 'GATE CLOSING...'], '#1746c9');
      }
      if (t > 5.6) {
        t = -1;
        car.position.x = START;
        idle();
      }
    },
  };
}

/* ------------------------------------------------------------------ */
/* 7. ESP32-S3 AI Voice Assistant                                      */
/* ------------------------------------------------------------------ */
function voiceAssistant() {
  const kit = makeKit();
  kit.root.add(box(5.8, 0.1, 4.0, BASEPLATE, 0, 0.05, 0));

  kit.part('ESP32-S3 Board', esp32Board(), [0, 0.1, 0.9], [0, 1.5, 1.0]);

  const mic = group(cyl(0.36, 0.05, PCB_PURPLE, 0, 0.025, 0), box(0.26, 0.09, 0.2, GOLD, 0, 0.095, 0), cyl(0.03, 0.01, BLACK, 0, 0.145, 0, 'y', 10), place(header(6, 0.08, 0.14), 0, 0.05, -0.25));
  const micWaves = [0, 1].map((i) => {
    const r = ringPulse(0x58d6e8, 0.3 + i * 0.15);
    r.position.y = 0.22;
    mic.add(r);
    return r;
  });
  kit.part('Microphone', mic, [-2.0, 0.1, 0.9], [-1.0, 1.3, 0.8]);

  // speaker driver, standing, facing the viewer
  const cone = cyl(0.46, 0.06, mat(0x23262b, { roughness: 0.85 }), 0, 0.78, 0.1, 'z', 40);
  const cap = mesh(new THREE.SphereGeometry(0.17, 20, 14), mat(0x15171a, { roughness: 0.4 }), 0, 0.78, 0.1);
  const spk = group(
    box(1.34, 1.34, 0.1, BLACK, 0, 0.78, 0),
    mesh(new THREE.TorusGeometry(0.52, 0.06, 10, 40), DARKSTEEL, 0, 0.78, 0.09),
    cone,
    cap,
    cyl(0.32, 0.26, DARKSTEEL, 0, 0.78, -0.18, 'z'),
    box(0.9, 0.1, 0.5, PLASTIC, 0, 0.05, -0.05),
  );
  const sound = [0, 1, 2].map((i) => {
    const r = ringPulse(0xe9a23b, 0.4 + i * 0.12);
    r.rotation.x = 0;
    r.position.set(0, 0.78, 0.2);
    spk.add(r);
    return r;
  });
  spk.rotation.y = -0.35;
  kit.part('Speaker', spk, [2.0, 0.1, 0.5], [1.1, 0.8, 0.7]);

  // colour display
  const s = screen(1.5, 1.1, 300, 220);
  s.plane.position.set(0, 0.75, 0.085);
  const disp = group(box(1.85, 1.45, 0.05, PCB_BLACK, 0, 0.75, 0), box(1.62, 1.22, 0.08, BLACK, 0, 0.75, 0.04), s.plane, place(header(8, 0.09, 0.14), 0, 0.02, -0.06));
  disp.rotation.x = -0.3;
  kit.part('Display', disp, [0, 0.1, -1.1], [0, 1.2, -1.3]);

  const cloud = cloudNode();
  kit.part('AI Cloud Service', cloud.g, [-2.0, 3.0, -0.9], [-0.5, 0.9, 0]);

  let mode = 'idle';
  let t = -1;
  let lastDraw = 0;
  const draw = (time) => {
    const c = s.ctx;
    c.fillStyle = '#05070c';
    c.fillRect(0, 0, 300, 220);
    c.textAlign = 'center';
    const col = { idle: '#58d6e8', listening: '#6ee7a0', thinking: '#e9a23b', speaking: '#58d6e8' }[mode];
    c.fillStyle = col;
    // eyes
    const blink = mode === 'idle' && time % 3.2 < 0.12 ? 0.15 : 1;
    const eh = (mode === 'thinking' ? 14 : 44) * blink;
    for (const x of [100, 200]) {
      c.beginPath();
      c.roundRect(x - 24, 78 - eh / 2, 48, Math.max(6, eh), 12);
      c.fill();
    }
    // mouth / level meter
    if (mode === 'speaking' || mode === 'listening') {
      for (let i = 0; i < 13; i++) {
        const h = 6 + Math.abs(Math.sin(time * (mode === 'speaking' ? 14 : 9) + i * 1.3)) * (mode === 'speaking' ? 34 : 18);
        c.fillRect(74 + i * 12, 142 - h / 2, 7, h);
      }
    } else if (mode === 'thinking') {
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 4 - i * 0.7));
        c.beginPath();
        c.arc(124 + i * 26, 142, 8, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    } else c.fillRect(120, 138, 60, 7);
    c.font = `600 18px ${MONO}`;
    c.fillText({ idle: 'Say something', listening: 'Listening…', thinking: 'Thinking…', speaking: 'Speaking' }[mode], 150, 198);
    s.tex.needsUpdate = true;
  };
  draw(0);

  return {
    ...kit,
    actions: [{ id: 'talk', label: 'Talk to it' }],
    trigger(id) {
      if (id === 'talk' && t < 0) t = 0;
    },
    update(dt, time) {
      if (t >= 0) {
        t += dt;
        mode = t < 1.9 ? 'listening' : t < 3.3 ? 'thinking' : t < 5.8 ? 'speaking' : 'idle';
        if (t >= 5.8) t = -1;
      }
      if (time - lastDraw > 0.07) {
        draw(time);
        lastDraw = time;
      }
      micWaves.forEach((r, i) => {
        const ph = (time * 1.4 + i / 2) % 1;
        r.scale.setScalar(1 + ph * 1.6);
        r.material.opacity = Math.sin(Math.PI * ph) * (mode === 'listening' ? 0.8 : 0.12);
      });
      cloud.animate(time * (mode === 'thinking' ? 2.2 : 1), mode === 'thinking' ? 1 : 0.2);
      const talk = mode === 'speaking' ? 1 : 0;
      const kick = talk * Math.abs(Math.sin(time * 22)) * 0.04;
      cone.position.z = 0.1 + kick;
      cap.position.z = 0.1 + kick;
      sound.forEach((r, i) => {
        const ph = (time * 1.6 + i / 3) % 1;
        r.scale.setScalar(1 + ph * 1.5);
        r.position.z = 0.2 + ph * 0.9;
        r.material.opacity = Math.sin(Math.PI * ph) * 0.8 * talk;
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* 8. Wall-Climbing Robot Car                                          */
/* ------------------------------------------------------------------ */
function wallClimber() {
  const kit = makeKit();

  // the wall it climbs
  const wallMat = mat(0x232a32, { roughness: 0.9 });
  kit.root.add(box(5.6, 6.4, 0.24, wallMat, 0, 3.2, -0.12));
  for (let i = 1; i < 6; i++) kit.root.add(box(5.6, 0.015, 0.012, mat(0x33404b), 0, i * 1.07, 0.006));

  // local frame on the wall: +z = up the wall, +y = out of the wall
  const frame = new THREE.Group();
  frame.rotation.order = 'YXZ';
  frame.rotation.set(-Math.PI / 2, Math.PI, 0);
  frame.position.set(0, 2.5, 0);
  kit.root.add(frame);
  const mover = new THREE.Group();
  frame.add(mover);

  // chassis + suction skirt (not listed components)
  const carbon = mat(0x16191d, { roughness: 0.45, metalness: 0.4 });
  const duct = mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.46, 40, 1, true), mat(0x0f1114, { roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }), 0, 0.42, 0);
  const plate = mesh(new THREE.RingGeometry(0.86, 1.0, 40), carbon, 0, 0.47, 0);
  plate.rotation.x = -Math.PI / 2;
  mover.add(
    box(2.5, 0.07, 0.75, carbon, 0, 0.44, 1.25),
    box(2.5, 0.07, 0.75, carbon, 0, 0.44, -1.25),
    box(0.55, 0.07, 1.8, carbon, 1.0, 0.44, 0),
    box(0.55, 0.07, 1.8, carbon, -1.0, 0.44, 0),
    duct,
    plate,
    mesh(new THREE.TorusGeometry(0.98, 0.07, 10, 40), RUBBER, 0, 0.1, 0),
  );
  mover.children[mover.children.length - 1].rotation.x = Math.PI / 2;

  // 1 — BLDC suction fan
  const fan = new THREE.Group();
  const rotor = group(cyl(0.2, 0.2, mat(0xc9302c, { roughness: 0.4, metalness: 0.5 }), 0, 0, 0));
  for (let i = 0; i < 7; i++) {
    const blade = box(0.6, 0.02, 0.24, mat(0xd9dde1, { roughness: 0.35 }), 0.46, 0, 0);
    blade.rotation.x = 0.45;
    const arm = group(blade);
    arm.rotation.y = (i / 7) * Math.PI * 2;
    rotor.add(arm);
  }
  fan.add(rotor, cyl(0.26, 0.22, mat(0x1b1d21, { metalness: 0.7, roughness: 0.4 }), 0, -0.2, 0), box(1.7, 0.04, 0.08, DARKSTEEL, 0, -0.1, 0), box(0.08, 0.04, 1.7, DARKSTEEL, 0, -0.1, 0));
  kit.part('BLDC Suction Fan', fan, [0, 0.52, 0], [0, 1.9, 0], mover);

  // 2 — drive motors + wheels
  const drivetrain = new THREE.Group();
  const wheels = [];
  let anchorObj = null;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const unit = new THREE.Group();
      unit.position.set(sx * 1.5, 0.36, sz * 1.25);
      const w = wheel();
      w.scale.setScalar(0.7);
      const m = ttMotor(sx);
      m.scale.setScalar(0.7);
      m.position.set(-sx * 0.45, -0.05, 0);
      unit.add(w, m);
      drivetrain.add(unit);
      kit.spread(unit, [sx * 1.0, 0, sz * 0.5]);
      wheels.push({ spin: w.userData.spin, side: sx });
      if (sx > 0 && sz > 0) anchorObj = w;
    }
  }
  kit.part('DC Drive Motors', drivetrain, [0, 0, 0], [0, 0, 0], mover, anchorObj);

  // 3 — motor driver
  const driver = l298n();
  driver.scale.setScalar(0.62);
  kit.part('Motor Driver', driver, [0.55, 0.475, -1.3], [1.5, 1.1, -0.4], mover);

  // 4 — controller
  const ctrl = fuse(
    group(
      box(1.3, 0.05, 0.55, PCB_BLUE, 0, 0.025, 0),
      box(0.26, 0.05, 0.26, BLACK, 0.05, 0.075, 0),
      box(0.22, 0.1, 0.26, STEEL, -0.56, 0.1, 0),
      box(0.1, 0.05, 0.1, STEEL, 0.4, 0.075, 0),
      led(0x6ee7a0, 0.52, 0.07, 0.15, 0.03),
    ),
  );
  ctrl.add(place(header(12, 0.095, 0.12), 0, 0.05, 0.24), place(header(12, 0.095, 0.12), 0, 0.05, -0.24));
  kit.part('Controller Board', ctrl, [-0.5, 0.475, -1.3], [-1.5, 1.1, -0.4], mover);

  // 5 — battery
  const batt = group(box(1.5, 0.3, 0.6, mat(0x1f6fd6, { roughness: 0.4 }), 0, 0.15, 0), box(1.52, 0.31, 0.2, mat(0xf2c21c), 0, 0.15, 0), box(0.2, 0.1, 0.2, mat(0xc9302c), 0.8, 0.15, 0.1));
  kit.part('Battery Pack', batt, [0, 0.475, 1.28], [0, 1.3, 1.0], mover);

  return {
    ...kit,
    drive: { mover, wheels, wheelR: 0.36, maxSpeed: 2.2, mode: 'manual', bounds: { x: [-1.6, 1.6], z: [-0.75, 2.2] } },
    actions: [],
    trigger() {},
    update(dt, time, ctx) {
      rotor.rotation.y += dt * (26 + Math.abs(ctx.speed) * 10) * (1 - ctx.explode * 0.85);
    },
  };
}

/* ------------------------------------------------------------------ */
export const builders = {
  'vigil-system': vigil,
  'esp32-home-automation': homeAutomation,
  'esp32-wled-display': wledDisplay,
  'self-brooming-robot-car': broomRobot,
  'smart-rfid-parking-system': rfidParking,
  'bluetooth-controlled-car': bluetoothCar,
  'ai-voice-assistant': voiceAssistant,
  'wall-climbing-robot': wallClimber,
};
