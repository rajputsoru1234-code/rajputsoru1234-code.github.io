import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createGovernor } from './perf.js';

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const W = 4.6; // board width  (x)
const D = 2.3; // board depth  (z)
const T = 0.09; // board thickness
const TOP = T / 2;
const CW = 2048;
const CH = 1024;
const MONO = '"JetBrains Mono Variable", ui-monospace, Menlo, monospace';

const AMBER = 0xe9a23b;
const CYAN = 0x58d6e8;
const BG = 0x07090c;

const MCU = { x: 0.55, z: 0, s: 0.72 };
const MOD = { x: -1.45, z: 0, w: 1.3, d: 1.5 };
const PIN_COUNT = 19;
const pinX = (i) => -1.8 + i * 0.2;
const HEADER_Z = 1.02;

/**
 * Scroll poses, keyed by each section's `data-scene`.
 * x / y are fractions of the visible half-width / half-height at z = 0.
 */
const POSES = {
  hero: { x: 0.45, y: 0.12, z: -0.7, tilt: 0.92, spin: -0.62, yaw: -0.22, explode: 0, rings: 0, dim: 0 },
  about: { x: -0.5, y: 0.0, z: 2.6, tilt: 1.12, spin: 0.75, yaw: 0.32, explode: 0, rings: 0, dim: 0.12 },
  projects: { x: 0.0, y: 0.62, z: -9, tilt: 1.3, spin: 2.2, yaw: 0, explode: 0, rings: 0, dim: 0.72 },
  skills: { x: 0.47, y: -0.02, z: -1.4, tilt: 0.5, spin: 3.75, yaw: -0.25, explode: 1, rings: 0, dim: 0.1 },
  training: { x: -0.5, y: 0.0, z: 0.4, tilt: 0.16, spin: 4.9, yaw: 0.38, explode: 0.22, rings: 0, dim: 0.14 },
  resume: { x: 0.0, y: 0.55, z: -8, tilt: 1.25, spin: 5.7, yaw: 0, explode: 0, rings: 0, dim: 0.7 },
  contact: { x: 0.0, y: 0.0, z: -20, tilt: 1.5708, spin: 6.2832, yaw: 0, explode: 0, rings: 1, dim: 0.62 },
};
const POSE_KEYS = ['x', 'y', 'z', 'tilt', 'spin', 'yaw', 'explode', 'rings', 'dim'];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Trace routing (board coordinates: x → right, z → toward viewer)     */
/* ------------------------------------------------------------------ */

function buildRoutes() {
  const routes = [];
  const stubs = [];
  const half = MCU.s / 2;
  const chamfer = 0.035;

  const padX = (k) => MCU.x - 0.28 + k * 0.08; // 8 pads per chip side

  const routePin = (px, side, lane, tx) => {
    const z0 = side * 0.94;
    const zl = side * (0.8 - lane * 0.05);
    const z1 = side * (half + 0.03);
    const dir = Math.sign(tx - px) || 1;
    return [
      [px, z0],
      [px, zl + side * chamfer],
      [px + dir * chamfer, zl],
      [tx - dir * chamfer, zl],
      [tx, zl - side * chamfer],
      [tx, z1],
    ];
  };

  for (const side of [-1, 1]) {
    // left group: pins 6..9 → pads 0..3 (nearest pin takes the shallowest lane)
    const left = [9, 8, 7, 6];
    left.forEach((pin, lane) => routes.push(routePin(pinX(pin), side, lane, padX(3 - lane))));
    // right group: pins 14..17 → pads 4..7
    const right = [14, 15, 16, 17];
    right.forEach((pin, lane) => routes.push(routePin(pinX(pin), side, lane, padX(4 + lane))));
    // pins beside the radio module drop straight into its castellated edge
    for (let i = 0; i <= 4; i++) stubs.push([[pinX(i), side * 0.94], [pinX(i), side * 0.77]]);
    // remaining pins end in vias
    for (const i of [5, 10, 11, 12, 13, 18]) {
      const len = 0.1 + ((i * 7) % 3) * 0.05;
      stubs.push([[pinX(i), side * 0.94], [pinX(i), side * (0.94 - len)]]);
    }
  }

  // radio module ↔ MCU data bus (fan-in)
  for (let k = 0; k < 6; k++) {
    const zB = -0.2 + k * 0.08;
    const zA = zB * 2.4;
    const run = Math.abs(zA - zB);
    routes.push([
      [MOD.x + MOD.w / 2 - 0.02, zA],
      [-0.5, zA],
      [-0.5 + run, zB],
      [MCU.x - half - 0.03, zB],
    ]);
  }

  // MCU → USB differential pair
  for (const s of [-1, 1]) {
    routes.push([
      [MCU.x + half + 0.03, s * 0.04],
      [1.25, s * 0.04],
      [1.33, s * 0.12],
      [1.98, s * 0.12],
    ]);
  }

  return { routes, stubs };
}

/* ------------------------------------------------------------------ */
/* Canvas textures                                                     */
/* ------------------------------------------------------------------ */

function buildBoardTextures(routes, stubs, passives) {
  const S = CW / W;
  const px = (x) => (x / W + 0.5) * CW;
  const pz = (z) => (z / D + 0.5) * CH;

  const color = document.createElement('canvas');
  const glow = document.createElement('canvas');
  color.width = glow.width = CW;
  color.height = glow.height = CH;
  const c = color.getContext('2d');
  const g = glow.getContext('2d');
  const rand = mulberry32(7);

  // soldermask
  c.fillStyle = '#0a0e12';
  c.fillRect(0, 0, CW, CH);
  g.fillStyle = '#000';
  g.fillRect(0, 0, CW, CH);

  // faint ground-pour hatch
  c.strokeStyle = 'rgba(120,170,180,0.035)';
  c.lineWidth = 1;
  for (let i = -CH; i < CW; i += 14) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + CH, CH);
    c.stroke();
  }

  const poly = (ctx, pts) => {
    ctx.beginPath();
    pts.forEach(([x, z], i) => (i ? ctx.lineTo(px(x), pz(z)) : ctx.moveTo(px(x), pz(z))));
    ctx.stroke();
  };

  // copper under mask
  c.lineCap = c.lineJoin = 'round';
  g.lineCap = g.lineJoin = 'round';
  c.strokeStyle = '#1b2a30';
  c.lineWidth = 0.022 * S;
  [...routes, ...stubs].forEach((r) => poly(c, r));
  c.strokeStyle = '#243840';
  c.lineWidth = 0.008 * S;
  [...routes, ...stubs].forEach((r) => poly(c, r));

  // emissive pass: only routed signal traces glow
  g.strokeStyle = 'rgba(233,162,59,0.9)';
  g.lineWidth = 0.012 * S;
  g.shadowColor = 'rgba(233,162,59,0.9)';
  g.shadowBlur = 10;
  routes.forEach((r, i) => {
    g.strokeStyle = i % 3 === 2 ? 'rgba(88,214,232,0.9)' : 'rgba(233,162,59,0.9)';
    g.shadowColor = g.strokeStyle;
    poly(g, r);
  });

  const gold = (x, z, r, hole = true) => {
    const grad = c.createRadialGradient(px(x) - r * 0.3, pz(z) - r * 0.3, 0, px(x), pz(z), r);
    grad.addColorStop(0, '#f6dc9a');
    grad.addColorStop(1, '#b98a3c');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(px(x), pz(z), r, 0, Math.PI * 2);
    c.fill();
    if (hole) {
      c.fillStyle = '#05070a';
      c.beginPath();
      c.arc(px(x), pz(z), r * 0.45, 0, Math.PI * 2);
      c.fill();
    }
  };
  const goldRect = (x, z, w, d) => {
    c.fillStyle = '#c99b4a';
    c.fillRect(px(x) - (w * S) / 2, pz(z) - (d * S) / 2, w * S, d * S);
  };

  // header pads
  for (const side of [-1, 1]) {
    for (let i = 0; i < PIN_COUNT; i++) {
      if (i === 0) goldRect(pinX(i), side * HEADER_Z, 0.13, 0.13);
      gold(pinX(i), side * HEADER_Z, 0.062 * S);
    }
  }
  // stub vias
  stubs.forEach((s) => {
    const [x, z] = s[1];
    if (Math.abs(z) < 0.9 && Math.abs(z) !== 0.77) gold(x, z, 0.03 * S);
  });
  // scattered vias
  for (let i = 0; i < 46; i++) {
    const x = lerp(-0.7, 2.0, rand());
    const z = lerp(-0.62, 0.62, rand());
    if (Math.abs(x - MCU.x) < 0.55 && Math.abs(z) < 0.55) continue;
    gold(x, z, 0.02 * S);
  }
  // mounting holes
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) gold(sx * 2.12, sz * 0.97, 0.085 * S);

  // MCU footprint
  const half = MCU.s / 2;
  for (let k = 0; k < 8; k++) {
    const o = -0.28 + k * 0.08;
    goldRect(MCU.x + o, -half - 0.03, 0.04, 0.1);
    goldRect(MCU.x + o, half + 0.03, 0.04, 0.1);
    goldRect(MCU.x - half - 0.03, o, 0.1, 0.04);
    goldRect(MCU.x + half + 0.03, o, 0.1, 0.04);
  }
  // module castellations
  for (let i = 0; i < 12; i++) {
    const x = MOD.x - 0.52 + i * 0.1;
    goldRect(x, -0.77, 0.055, 0.1);
    goldRect(x, 0.77, 0.055, 0.1);
  }
  // passive pads
  passives.forEach((p) => {
    const dx = p.rot ? 0 : 0.062;
    const dz = p.rot ? 0.062 : 0;
    goldRect(p.x - dx, p.z - dz, 0.05, 0.05);
    goldRect(p.x + dx, p.z + dz, 0.05, 0.05);
  });

  // silkscreen
  const silk = 'rgba(214,224,228,0.82)';
  c.strokeStyle = silk;
  c.fillStyle = silk;
  c.lineWidth = 2;
  c.strokeRect(px(MCU.x - half - 0.1), pz(-half - 0.1), (MCU.s + 0.2) * S, (MCU.s + 0.2) * S);
  c.beginPath();
  c.arc(px(MCU.x - half - 0.14), pz(-half - 0.14), 5, 0, Math.PI * 2);
  c.fill();
  c.strokeRect(px(MOD.x - MOD.w / 2 - 0.03), pz(-MOD.d / 2 - 0.09), (MOD.w + 0.06) * S, (MOD.d + 0.18) * S);

  c.textBaseline = 'middle';
  c.textAlign = 'center';
  c.font = `600 13px ${MONO}`;
  const labels = ['3V3', 'EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN', 'TX', 'RX', '5V'];
  for (let i = 0; i < PIN_COUNT; i++) {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(px(pinX(i)) + 20, pz(side * 0.86));
      c.rotate(-Math.PI / 2);
      c.fillStyle = 'rgba(214,224,228,0.55)';
      c.fillText(side < 0 ? labels[i] : labels[PIN_COUNT - 1 - i], 0, 0);
      c.restore();
    }
  }
  c.fillStyle = silk;
  c.textAlign = 'left';
  c.font = `700 30px ${MONO}`;
  c.fillText('SK // ECE CORE', px(1.2), pz(0.5));
  c.font = `500 15px ${MONO}`;
  c.fillStyle = 'rgba(214,224,228,0.6)';
  c.fillText('REV 4 · GNDEC LUDHIANA · 2026', px(1.2), pz(0.585));
  c.fillText('USB', px(1.78), pz(-0.34));
  c.fillText('BOOT', px(1.62), pz(-0.56));
  c.fillText('PWR', px(1.03), pz(-0.52));

  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const emissiveMap = new THREE.CanvasTexture(glow);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 8;
  return { map, emissiveMap };
}

function labelTexture(lines, { bg, fg, size = 256, font = 26, dot = false }) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const c = cv.getContext('2d');
  c.fillStyle = bg;
  c.fillRect(0, 0, size, size);
  c.fillStyle = fg;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  lines.forEach((l, i) => {
    c.font = `${i === 0 ? 700 : 500} ${i === 0 ? font : font * 0.62}px ${MONO}`;
    c.fillText(l, size / 2, size / 2 + (i - (lines.length - 1) / 2) * font * 1.15);
  });
  if (dot) {
    c.beginPath();
    c.arc(size * 0.13, size * 0.13, size * 0.035, 0, Math.PI * 2);
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function softDot(inner, outer) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ */
/* Board model                                                         */
/* ------------------------------------------------------------------ */

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function layoutPassives() {
  const rand = mulberry32(21);
  const blocked = [
    [MCU.x, 0, 0.6, 0.6],
    [1.5, -0.5, 0.2, 0.2], // e-caps
    [1.5, 0.3, 0.22, 0.16], // regulator + silk
    [1.6, 0.52, 0.5, 0.14], // silk text
    [2.0, 0, 0.35, 0.35], // usb
    [1.78, -0.72, 0.2, 0.16], // button
    [1.05, -0.62, 0.22, 0.12], // leds
    [0.0, 0, 0.75, 0.3], // bus
    [1.3, 0, 0.45, 0.2], // diff pair
    [MCU.x, 0.62, 0.3, 0.12], // crystal
  ];
  const out = [];
  let guard = 0;
  while (out.length < 26 && guard++ < 900) {
    const x = Math.round(lerp(-0.62, 1.9, rand()) / 0.06) * 0.06;
    const z = Math.round(lerp(-0.62, 0.66, rand()) / 0.06) * 0.06;
    const hit = blocked.some(([bx, bz, hw, hd]) => Math.abs(x - bx) < hw && Math.abs(z - bz) < hd);
    const near = out.some((p) => Math.abs(p.x - x) < 0.24 && Math.abs(p.z - z) < 0.16);
    if (hit || near) continue;
    out.push({ x, z, rot: rand() > 0.6, cap: rand() > 0.45 });
  }
  return out;
}

function buildBoard() {
  const board = new THREE.Group();
  const layers = {
    headers: new THREE.Group(),
    parts: new THREE.Group(),
    shield: new THREE.Group(),
  };
  board.add(layers.headers, layers.parts, layers.shield);

  const { routes, stubs } = buildRoutes();
  const passives = layoutPassives();
  const tex = buildBoardTextures(routes, stubs, passives);
  const dummy = new THREE.Object3D();

  /* materials */
  const mGold = new THREE.MeshStandardMaterial({ color: 0xd9a85a, metalness: 1, roughness: 0.28 });
  const mSteel = new THREE.MeshStandardMaterial({ color: 0x98a1a9, metalness: 1, roughness: 0.44 });
  const mBlack = new THREE.MeshStandardMaterial({ color: 0x0c0d10, metalness: 0.2, roughness: 0.55 });
  const mPlastic = new THREE.MeshStandardMaterial({ color: 0x0a0b0d, metalness: 0, roughness: 0.75 });
  const mFr4 = new THREE.MeshStandardMaterial({ color: 0x11161a, metalness: 0.1, roughness: 0.6 });

  /* substrate */
  const shape = roundedRect(W, D, 0.14);
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 8 });
  bodyGeo.rotateX(-Math.PI / 2);
  bodyGeo.translate(0, -T / 2, 0);
  const edge = new THREE.MeshStandardMaterial({ color: 0x8c7a45, metalness: 0.4, roughness: 0.5 });
  board.add(new THREE.Mesh(bodyGeo, [mFr4, edge]));

  const topGeo = new THREE.ShapeGeometry(shape, 8);
  const uv = topGeo.attributes.uv;
  const pos = topGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / D + 0.5);
  topGeo.rotateX(-Math.PI / 2);
  const topMat = new THREE.MeshStandardMaterial({
    map: tex.map,
    emissiveMap: tex.emissiveMap,
    emissive: 0xffffff,
    emissiveIntensity: 0.5,
    metalness: 0.45,
    roughness: 0.42,
  });
  const top = new THREE.Mesh(topGeo, topMat);
  top.position.y = TOP + 0.0015;
  board.add(top);

  /* headers */
  const pinGeo = new THREE.BoxGeometry(0.045, 0.52, 0.045);
  const pins = new THREE.InstancedMesh(pinGeo, mGold, PIN_COUNT * 2);
  let n = 0;
  for (const side of [-1, 1]) {
    for (let i = 0; i < PIN_COUNT; i++) {
      dummy.position.set(pinX(i), -0.17, side * HEADER_Z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pins.setMatrixAt(n++, dummy.matrix);
    }
    const strip = new THREE.Mesh(new THREE.BoxGeometry(PIN_COUNT * 0.2, 0.13, 0.13), mPlastic);
    strip.position.set(0, -TOP - 0.065, side * HEADER_Z);
    layers.headers.add(strip);
  }
  layers.headers.add(pins);

  /* MCU */
  const half = MCU.s / 2;
  const mcuTop = new THREE.MeshStandardMaterial({
    map: labelTexture(['SK32-D0WD', 'ECE CORE · 2026', 'GNDEC  A1'], { bg: '#0d0e11', fg: '#8e959b', dot: true }),
    metalness: 0.25,
    roughness: 0.5,
  });
  const mcu = new THREE.Mesh(new THREE.BoxGeometry(MCU.s, 0.09, MCU.s), [mBlack, mBlack, mcuTop, mBlack, mBlack, mBlack]);
  mcu.position.set(MCU.x, TOP + 0.055, MCU.z);
  layers.parts.add(mcu);

  const legGeo = new THREE.BoxGeometry(0.035, 0.03, 0.11);
  const legs = new THREE.InstancedMesh(legGeo, mSteel, 32);
  n = 0;
  for (let k = 0; k < 8; k++) {
    const o = -0.28 + k * 0.08;
    const spots = [
      [MCU.x + o, -half - 0.03, 0],
      [MCU.x + o, half + 0.03, 0],
      [MCU.x - half - 0.03, o, Math.PI / 2],
      [MCU.x + half + 0.03, o, Math.PI / 2],
    ];
    for (const [x, z, r] of spots) {
      dummy.position.set(x, TOP + 0.02, z);
      dummy.rotation.set(0, r, 0);
      dummy.updateMatrix();
      legs.setMatrixAt(n++, dummy.matrix);
    }
  }
  layers.parts.add(legs);

  /* radio module: sub-PCB (parts layer) + RF shield (own layer) */
  const modPcb = new THREE.Mesh(new THREE.BoxGeometry(MOD.w, 0.05, MOD.d), mFr4);
  modPcb.position.set(MOD.x, TOP + 0.03, 0);
  layers.parts.add(modPcb);

  // antenna meander
  const ant = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.006, 0.03), mGold);
    bar.position.set(MOD.x - 0.5, TOP + 0.058, -0.54 + i * 0.18);
    ant.add(bar);
    if (i < 6) {
      const link = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.006, 0.18), mGold);
      link.position.set(MOD.x - 0.5 + (i % 2 ? -0.085 : 0.085), TOP + 0.058, -0.45 + i * 0.18);
      ant.add(link);
    }
  }
  layers.parts.add(ant);

  const shieldTop = new THREE.MeshStandardMaterial({
    map: labelTexture(['ESP32-WROOM-32', 'WiFi · BLE 4.2', 'FCC ID: SK-ECE-26'], { bg: '#99a1a8', fg: '#4a535b', font: 24 }),
    metalness: 1,
    roughness: 0.5,
  });
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.17, 1.24), [mSteel, mSteel, shieldTop, mSteel, mSteel, mSteel]);
  shield.position.set(MOD.x + 0.14, TOP + 0.14, 0);
  layers.shield.add(shield);

  /* USB-C */
  const usb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.5), mSteel);
  usb.position.set(2.12, TOP + 0.08, 0);
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.36), mPlastic);
  usbPort.position.set(2.345, TOP + 0.08, 0);
  layers.parts.add(usb, usbPort);

  /* electrolytic caps */
  for (const z of [-0.58, -0.3]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.26, 28), mSteel);
    can.position.set(1.5, TOP + 0.13, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.24), mPlastic);
    base.position.set(1.5, TOP + 0.015, z);
    layers.parts.add(can, base);
  }

  /* regulator, crystal, buttons */
  const reg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.15), mBlack);
  reg.position.set(1.5, TOP + 0.035, 0.3);
  const xtal = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.13), mSteel);
  xtal.position.set(MCU.x, TOP + 0.04, 0.62);
  layers.parts.add(reg, xtal);
  for (const z of [-0.72, 0.74]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.2), mSteel);
    sw.position.set(1.78, TOP + 0.04, z);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), mPlastic);
    cap.position.set(1.78, TOP + 0.1, z);
    layers.parts.add(sw, cap);
  }

  /* status LEDs */
  const leds = [AMBER, CYAN, 0x6ee7a0].map((hex, i) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: hex, emissiveIntensity: 3 });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.045), m);
    led.position.set(0.95 + i * 0.13, TOP + 0.02, -0.62);
    layers.parts.add(led);
    return m;
  });

  /* SMD passives */
  const smdGeo = new THREE.BoxGeometry(0.11, 0.05, 0.06);
  const caps = passives.filter((p) => p.cap);
  const res = passives.filter((p) => !p.cap);
  const mCap = new THREE.MeshStandardMaterial({ color: 0xa88a5e, metalness: 0.1, roughness: 0.6 });
  for (const [list, mat] of [
    [caps, mCap],
    [res, mBlack],
  ]) {
    const inst = new THREE.InstancedMesh(smdGeo, mat, list.length);
    list.forEach((p, i) => {
      dummy.position.set(p.x, TOP + 0.025, p.z);
      dummy.rotation.set(0, p.rot ? Math.PI / 2 : 0, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    layers.parts.add(inst);
  }

  /* signal pulses riding the traces */
  const paths = routes.map((r) => {
    const pts = r.map(([x, z]) => new THREE.Vector3(x, TOP + 0.012, z));
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    return { pts, lens, total: lens[lens.length - 1] };
  });
  const PULSES = 20;
  const pulseMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.017, 10, 10), pulseMat, PULSES);
  const rand = mulberry32(3);
  const cA = new THREE.Color(AMBER).multiplyScalar(3.2);
  const cC = new THREE.Color(CYAN).multiplyScalar(3.2);
  const pulseState = [];
  for (let i = 0; i < PULSES; i++) {
    const path = Math.floor(rand() * paths.length);
    pulseState.push({ path, t: rand(), speed: 0.35 + rand() * 0.5, dir: rand() > 0.5 ? 1 : -1 });
    pulses.setColorAt(i, path % 3 === 2 ? cC : cA);
  }
  pulses.instanceColor.needsUpdate = true;
  pulses.frustumCulled = false;
  board.add(pulses);

  const tmp = new THREE.Vector3();
  function updatePulses(dt, visible) {
    for (let i = 0; i < PULSES; i++) {
      const s = pulseState[i];
      const p = paths[s.path];
      s.t += (dt * s.speed) / p.total;
      if (s.t > 1) {
        s.t = 0;
        s.path = Math.floor(Math.random() * paths.length);
        s.dir = Math.random() > 0.5 ? 1 : -1;
        pulses.setColorAt(i, s.path % 3 === 2 ? cC : cA);
        pulses.instanceColor.needsUpdate = true;
      }
      const pp = paths[s.path];
      const d = (s.dir > 0 ? s.t : 1 - s.t) * pp.total;
      let k = 1;
      while (k < pp.lens.length - 1 && pp.lens[k] < d) k++;
      const f = (d - pp.lens[k - 1]) / (pp.lens[k] - pp.lens[k - 1] || 1);
      tmp.lerpVectors(pp.pts[k - 1], pp.pts[k], f);
      const fade = Math.sin(Math.PI * s.t) * visible;
      dummy.position.copy(tmp);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.max(0.001, fade));
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    }
    pulses.instanceMatrix.needsUpdate = true;
  }

  /* transmission rings (contact section) */
  const rings = [];
  const ringGeo = new THREE.RingGeometry(1.485, 1.5, 96);
  ringGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(i % 2 ? AMBER : CYAN).multiplyScalar(1.6),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    });
    const r = new THREE.Mesh(ringGeo, m);
    r.visible = false;
    board.add(r);
    rings.push(r);
  }

  return { board, layers, topMat, leds, updatePulses, rings };
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export function createScene(canvas, { reducedMotion = false } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const lowPower = coarse || (navigator.hardwareConcurrency || 8) <= 4;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: lowPower, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(BG, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 14, 30);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xfff1dc, 1.7);
  key.position.set(4, 6, 6);
  const rimC = new THREE.PointLight(CYAN, 42, 30);
  rimC.position.set(-7, 2, -3);
  const rimA = new THREE.PointLight(AMBER, 34, 30);
  rimA.position.set(6, -3, 2);
  scene.add(key, rimC, rimA);

  /* board rig */
  const rig = new THREE.Group();
  const model = buildBoard();
  rig.add(model.board);
  scene.add(rig);

  /* glow halos behind the board */
  const halo = (hex, scale, opacity) => {
    const col = new THREE.Color(hex);
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: softDot(`rgba(${(col.r * 255) | 0},${(col.g * 255) | 0},${(col.b * 255) | 0},1)`, 'rgba(0,0,0,0)'),
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity,
        depthWrite: false,
        fog: false,
      }),
    );
    s.scale.setScalar(scale);
    scene.add(s);
    return s;
  };
  const haloA = halo(AMBER, 13, 0.11);
  const haloC = halo(CYAN, 16, 0.09);

  /* dust */
  const COUNT = lowPower ? 380 : 800;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(COUNT * 3);
  const pCol = new Float32Array(COUNT * 3);
  const rnd = mulberry32(11);
  const ca = new THREE.Color(AMBER);
  const cc = new THREE.Color(CYAN);
  const cw = new THREE.Color(0xaab4bd);
  for (let i = 0; i < COUNT; i++) {
    pPos[i * 3] = lerp(-15, 15, rnd());
    pPos[i * 3 + 1] = lerp(-9, 9, rnd());
    pPos[i * 3 + 2] = lerp(-16, 5, rnd());
    const r = rnd();
    const col = r > 0.82 ? ca : r > 0.68 ? cc : cw;
    pCol.set([col.r, col.g, col.b], i * 3);
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const dust = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.055,
      map: softDot('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(dust);

  /* post */
  let composer = null;
  let bloom = null;
  if (!lowPower) {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.6, 1.5);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  /* state */
  const state = { intro: 1 };
  const cur = { ...POSES.hero };
  const target = { ...POSES.hero };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const drag = { active: false, lx: 0, ly: 0, spin: 0, tilt: 0, vs: 0, vt: 0 };
  let sections = [];
  let vw = 1;
  let vh = 1;
  let viewH = 1;
  let viewW = 1;
  let compact = false;
  let running = false;
  let raf = 0;
  let last = performance.now();
  let lastDim = -1;

  // adaptive quality: step the render resolution down (and finally drop bloom) if frames run slow
  const TIERS = lowPower ? [1.5, 1.1, 0.85] : [1.5, 1.25, 1, 0.85];
  let tier = 0;
  const governor = createGovernor(() => {
    if (tier >= TIERS.length - 1) return false;
    tier++;
    applyQuality();
  });
  function applyQuality() {
    const dpr = Math.min(window.devicePixelRatio || 1, TIERS[tier]);
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh, false);
    if (composer) {
      composer.setPixelRatio(dpr);
      composer.setSize(vw, vh);
      bloom.enabled = tier < TIERS.length - 1;
    }
  }

  function measure() {
    sections = [...document.querySelectorAll('[data-scene]')].map((el) => ({
      key: el.dataset.scene,
      top: el.getBoundingClientRect().top + window.scrollY,
    }));
  }

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    compact = vw < 900;
    applyQuality();
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    viewH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    viewW = viewH * Math.min(camera.aspect, 2); // keep the board near the content on ultra-wide screens
    measure();
  }

  function samplePose(scrollY) {
    if (!sections.length) return;
    let t = 0;
    for (let i = 1; i < sections.length; i++) {
      const p = clamp((scrollY - (sections[i].top - vh)) / (vh * 0.85), 0, 1);
      if (p > 0) t = i - 1 + ease(p);
    }
    const i0 = Math.floor(t);
    const i1 = Math.min(sections.length - 1, i0 + 1);
    const f = t - i0;
    const a = POSES[sections[i0].key] || POSES.hero;
    const b = POSES[sections[i1].key] || a;
    for (const k of POSE_KEYS) target[k] = lerp(a[k], b[k], f);

    if (compact) {
      // small screens: keep the board centred behind the content
      const landscape = vw > vh * 1.2;
      target.x = landscape ? lerp(0.5, 0, clamp(t, 0, 1)) : 0;
      target.y = landscape ? 0 : lerp(0.42, 0.1, clamp(t, 0, 1));
      target.z = Math.min(target.z, 0) - 3.2;
      target.dim = Math.max(target.dim, lerp(0.3, 0.72, clamp(t, 0, 1)));
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000;
    const dt = Math.min(0.05, raw);
    last = now;
    const time = now / 1000;
    const motion = reducedMotion ? 0 : 1;

    governor.tick(raw);

    samplePose(window.scrollY);
    const k = 1 - Math.exp(-dt * (reducedMotion ? 30 : 4.2));
    for (const key of POSE_KEYS) cur[key] = lerp(cur[key], target[key], k);

    pointer.sx = lerp(pointer.sx, pointer.x, 1 - Math.exp(-dt * 3));
    pointer.sy = lerp(pointer.sy, pointer.y, 1 - Math.exp(-dt * 3));

    // drag inertia; tilt springs home, spin persists
    if (!drag.active) {
      drag.spin += drag.vs;
      drag.vs *= 0.94;
      drag.tilt = lerp(drag.tilt, 0, 1 - Math.exp(-dt * 2.5));
    }

    const intro = state.intro;
    const explode = clamp(cur.explode + intro * 0.9, 0, 1.4);

    rig.position.set(
      cur.x * viewW,
      cur.y * viewH + Math.sin(time * 0.7) * 0.07 * motion,
      cur.z - intro * 5,
    );
    rig.rotation.y = cur.yaw + pointer.sx * 0.16 * motion;
    rig.rotation.x = pointer.sy * 0.1 * motion;
    rig.scale.setScalar((compact ? 0.82 : 1) * (1 - intro * 0.2));

    model.board.rotation.x = cur.tilt + drag.tilt + Math.sin(time * 0.5) * 0.035 * motion;
    model.board.rotation.y = cur.spin + drag.spin + intro * 2.4 + Math.sin(time * 0.33) * 0.14 * motion;

    model.layers.headers.position.y = -0.5 * explode;
    model.layers.parts.position.y = 0.62 * explode;
    model.layers.shield.position.y = 1.25 * explode;

    model.topMat.emissiveIntensity = 0.42 + Math.sin(time * 1.6) * 0.14 * motion;
    model.leds[0].emissiveIntensity = 3.2;
    model.leds[1].emissiveIntensity = 1.2 + (Math.sin(time * 5) > 0.2 ? 2.6 : 0) * motion;
    model.leds[2].emissiveIntensity = 2 + Math.sin(time * 2.2) * 1.2 * motion;
    model.updatePulses(dt * (motion || 0.0001), 1 - clamp(intro * 2, 0, 1));

    // the board dissolves into the transmission rings in the contact section
    const solid = Math.max(0.001, 1 - cur.rings);
    for (const child of model.board.children) {
      if (!model.rings.includes(child)) child.scale.setScalar(solid);
    }

    model.rings.forEach((r, i) => {
      const ph = (time * 0.22 + i / model.rings.length) % 1;
      r.visible = cur.rings > 0.01;
      r.scale.setScalar(1 + ph * 3.2);
      r.material.opacity = cur.rings * Math.sin(Math.PI * ph) * 0.32;
    });

    haloA.position.set(rig.position.x + 1.6, rig.position.y - 0.8, rig.position.z - 4);
    haloC.position.set(rig.position.x - 2.2, rig.position.y + 1.1, rig.position.z - 5);

    dust.rotation.y = time * 0.012 * motion + pointer.sx * 0.03;
    dust.position.y = window.scrollY * 0.0006;
    camera.position.x = pointer.sx * 0.25 * motion;
    camera.position.y = -pointer.sy * 0.15 * motion;
    camera.lookAt(0, 0, 0);

    const dim = Math.round(cur.dim * 100) / 100;
    if (dim !== lastDim) {
      document.documentElement.style.setProperty('--dim', dim);
      lastDim = dim;
    }

    if (composer) composer.render(dt);
    else renderer.render(scene, camera);
  }

  /* input */
  const onMove = (e) => {
    pointer.x = (e.clientX / vw) * 2 - 1;
    pointer.y = (e.clientY / vh) * 2 - 1;
    if (drag.active) {
      const dx = e.clientX - drag.lx;
      const dy = e.clientY - drag.ly;
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      drag.vs = dx * 0.006;
      drag.spin += drag.vs;
      drag.tilt = clamp(drag.tilt + dy * 0.004, -0.7, 0.7);
    }
  };
  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const hero = e.target.closest?.('#hero');
    if (!hero || e.target.closest('a, button, input, textarea')) return;
    drag.active = true;
    drag.lx = e.clientX;
    drag.ly = e.clientY;
    drag.vs = 0;
    document.body.classList.add('is-dragging');
  };
  const onUp = () => {
    drag.active = false;
    document.body.classList.remove('is-dragging');
  };
  const onVis = () => (document.hidden ? stop() : start());

  function start() {
    if (running) return;
    running = true;
    governor.rest(0.8);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('visibilitychange', onVis);
  new ResizeObserver(measure).observe(document.body);

  resize();
  // settle on the correct pose immediately (page may load mid-scroll)
  samplePose(window.scrollY);
  Object.assign(cur, target);

  /** Debug: average ms to render one frame, GPU included (open the site with ?bench). */
  function bench(n = 40) {
    const gl = renderer.getContext();
    const t0 = performance.now();
    for (let i = 0; i < n; i++) {
      if (composer) composer.render(0.016);
      else renderer.render(scene, camera);
      gl.finish();
    }
    return { ms: (performance.now() - t0) / n, px: `${canvas.width}x${canvas.height}`, tier, calls: renderer.info.render.calls };
  }

  return { state, start, stop, measure, bench };
}
