/**
 * Interactive 3D "lab" viewer used inside the project dialog.
 * Orbit, exploded view, component picking, labels, and driving for vehicles.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { builders } from './models.js';
import { createGovernor } from './perf.js';

const BG = 0x0a0d11;
const ARENA = 7.5;
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

export function createViewer(stage, { onSelect = () => {}, onExplode = () => {} } = {}) {
  const canvas = stage.querySelector('canvas');
  const labelLayer = stage.querySelector('.lab__labels');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const TIERS = [1.5, 1.2, 1, 0.8];
  let tier = 0;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TIERS[0]));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 20, 48);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.maxPolarAngle = 1.52;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.9;

  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a130a, 0.55));
  const key = new THREE.DirectionalLight(0xfff2de, 2.6);
  key.position.set(6, 11, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  scene.add(key, key.target);
  const rimC = new THREE.PointLight(0x58d6e8, 50, 40);
  rimC.position.set(-8, 4, -6);
  const rimA = new THREE.PointLight(0xe9a23b, 40, 40);
  rimA.position.set(8, 3, -4);
  scene.add(rimC, rimA);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x0d1116, roughness: 0.92, metalness: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const grid = new THREE.GridHelper(80, 80, 0x2a3742, 0x161d24);
  grid.position.y = 0.003;
  scene.add(floor, grid);

  const governor = createGovernor(() => {
    if (tier >= TIERS.length - 1) return false;
    tier++;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TIERS[tier]));
    if (tier === TIERS.length - 1) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.map?.dispose();
      key.shadow.map = null;
    }
    resize();
  });

  /* state */
  let model = null;
  let parts = []; // { name, group, mats, anchor, el }
  let baseMats = [];
  let explode = 0;
  let explodeGoal = 0;
  let selected = null;
  let radius = 4;
  let running = false;
  let raf = 0;
  let last = 0;
  let autoOn = false;
  const input = { f: 0, t: 0 };
  const car = { speed: 0, turn: 0, heading: 0 };
  const home = new THREE.Vector3();
  const focus = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function isolate(obj, skipOwned) {
    const map = new Map();
    const list = [];
    obj.traverse((o) => {
      if (!o.isMesh || (skipOwned && o.userData.owned)) return;
      const conv = (m) => {
        if (!map.has(m)) {
          const c = m.clone();
          c.userData.baseOpacity = m.opacity;
          c.userData.baseTransparent = m.transparent;
          c.userData.baseDepthWrite = m.depthWrite;
          map.set(m, c);
          list.push(c);
        }
        return map.get(m);
      };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
      o.userData.owned = true;
    });
    return list;
  }
  function fade(list, k) {
    for (const m of list) {
      m.opacity = m.userData.baseOpacity * k;
      const t = m.userData.baseTransparent || k < 1;
      if (m.transparent !== t) {
        m.transparent = t;
        m.needsUpdate = true;
      }
      m.depthWrite = k < 0.5 ? false : m.userData.baseDepthWrite;
    }
  }

  function unload() {
    if (!model) return;
    scene.remove(model.root);
    model.root.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      for (const m of [].concat(o.material)) {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
    });
    labelLayer.innerHTML = '';
    model = null;
    parts = [];
  }

  function load(id) {
    unload();
    const build = builders[id];
    if (!build) return null;
    resize();
    model = build();
    scene.add(model.root);
    model.root.updateMatrixWorld(true);

    parts = model.parts.map((p, i) => {
      const mats = isolate(p.group, false);
      const src = p.anchorObj || p.group;
      const bb = new THREE.Box3().setFromObject(src);
      const anchor = new THREE.Object3D();
      src.updateWorldMatrix(true, false);
      anchor.position.copy(src.worldToLocal(new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y + 0.12, (bb.min.z + bb.max.z) / 2)));
      src.add(anchor);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pin';
      el.dataset.i = i;
      el.innerHTML = `<b>${i + 1}</b><span></span>`;
      el.lastChild.textContent = p.name;
      labelLayer.appendChild(el);
      return { ...p, mats, anchor, el };
    });
    baseMats = isolate(model.root, true);

    // frame the assembled model
    const bb = new THREE.Box3().setFromObject(model.root);
    const sphere = bb.getBoundingSphere(new THREE.Sphere());
    radius = sphere.radius;
    home.copy(sphere.center);
    home.y = Math.max(0.6, sphere.center.y * 0.9);

    explode = explodeGoal = 0;
    selected = null;
    autoOn = false;
    input.f = input.t = 0;
    Object.assign(car, { speed: 0, turn: 0, heading: 0 });
    controls.autoRotate = true;
    resetView();
    return {
      actions: model.actions,
      drive: model.drive ? model.drive.mode : null,
    };
  }

  function resetView() {
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * (camera.aspect < 1 ? 1.45 : 0.8);
    focus.copy(home);
    controls.target.copy(home);
    camera.position.copy(home).add(tmp.set(0.62, 0.5, 0.78).normalize().multiplyScalar(dist));
    controls.minDistance = radius * 0.9;
    controls.maxDistance = dist * 2.2;
    controls.update();
  }

  function select(i, silent = false) {
    selected = i === selected ? null : i;
    parts.forEach((p, j) => {
      fade(p.mats, selected === null || selected === j ? 1 : 0.1);
      p.el.classList.toggle('is-active', selected === j);
    });
    fade(baseMats, selected === null ? 1 : 0.22);
    if (!silent) onSelect(selected);
  }

  function setExplode(v) {
    explodeGoal = THREE.MathUtils.clamp(v, 0, 1);
    if (explodeGoal > 0.05) stopDriving();
    onExplode(explodeGoal);
  }
  function stopDriving() {
    autoOn = false;
    input.f = input.t = 0;
  }
  function setInput(f, t) {
    if (!model?.drive || model.drive.mode !== 'manual') return;
    input.f = f;
    input.t = t;
    if ((f || t) && explodeGoal > 0) {
      explodeGoal = 0;
      onExplode(0);
    }
    if (f || t) {
      controls.autoRotate = false;
      if (selected !== null) select(selected);
    }
  }
  function trigger(id) {
    if (!model) return false;
    if (id === 'auto' && model.drive) {
      autoOn = !autoOn;
      if (autoOn) {
        explodeGoal = 0;
        onExplode(0);
        if (selected !== null) select(selected);
      }
      return autoOn;
    }
    if (explodeGoal > 0.3) {
      explodeGoal = 0;
      onExplode(0);
    }
    model.trigger(id);
    return true;
  }

  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updateDrive(dt) {
    const d = model.drive;
    if (!d) return;
    const f = d.mode === 'auto' ? (autoOn ? 0.6 : 0) : input.f;
    const t = d.mode === 'auto' ? (autoOn ? 0.3 : 0) : input.t;
    car.speed = damp(car.speed, f * d.maxSpeed, 4, dt);
    car.turn = damp(car.turn, t, 7, dt);
    car.heading += car.turn * dt * 1.9 * (car.speed < -0.15 ? -1 : 1);
    const before = d.mover.getWorldPosition(tmp2);
    d.mover.position.x += Math.sin(car.heading) * car.speed * dt;
    d.mover.position.z += Math.cos(car.heading) * car.speed * dt;
    if (d.bounds) {
      d.mover.position.x = THREE.MathUtils.clamp(d.mover.position.x, d.bounds.x[0], d.bounds.x[1]);
      d.mover.position.z = THREE.MathUtils.clamp(d.mover.position.z, d.bounds.z[0], d.bounds.z[1]);
    } else {
      const r = Math.hypot(d.mover.position.x, d.mover.position.z);
      if (r > ARENA) d.mover.position.multiplyScalar(ARENA / r);
    }
    d.mover.rotation.y = car.heading;
    for (const w of d.wheels) w.spin.rotation.x += ((car.speed - w.side * car.turn * 1.3) / d.wheelR) * dt;

    // camera follows the vehicle
    d.mover.getWorldPosition(tmp).sub(before);
    if (tmp.lengthSq() > 0) {
      camera.position.add(tmp);
      focus.add(tmp);
      controls.target.add(tmp);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000 || 0.016;
    const dt = Math.min(0.05, raw);
    last = now;
    if (!model) return;
    governor.tick(raw);
    const time = now / 1000;

    explode = damp(explode, explodeGoal, 5, dt);
    for (const it of model.items) it.obj.position.copy(it.home).addScaledVector(it.offset, explode);
    model.root.scale.setScalar(1 / (1 + 0.16 * explode));

    updateDrive(dt);
    model.update(dt, time, { explode, input, auto: autoOn, speed: car.speed });

    // orbit target eases to the selected component (or back to centre)
    if (selected !== null) parts[selected].anchor.getWorldPosition(tmp).y -= 0.3;
    else tmp.copy(focus);
    controls.target.x = damp(controls.target.x, tmp.x, 4, dt);
    controls.target.y = damp(controls.target.y, tmp.y, 4, dt);
    controls.target.z = damp(controls.target.z, tmp.z, 4, dt);
    controls.update();
    renderer.render(scene, camera);

    // labels
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    for (const p of parts) {
      p.anchor.getWorldPosition(tmp).project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      p.el.style.opacity = vis ? '' : '0';
      p.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px)`;
    }
    stage.classList.toggle('is-exploded', explode > 0.35);
  }

  /* picking */
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
    controls.autoRotate = false;
    stage.dispatchEvent(new CustomEvent('viewer:interact'));
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || !model) return;
    const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
    down = null;
    if (moved > 6) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(model.root.children, true)[0];
    let o = hit?.object;
    while (o && o.userData.partIndex === undefined) o = o.parent;
    if (o) select(o.userData.partIndex);
    else if (selected !== null) select(selected);
  });
  labelLayer.addEventListener('click', (e) => {
    const pin = e.target.closest('.pin');
    if (pin) select(+pin.dataset.i);
  });

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  return {
    load,
    select,
    setExplode,
    setInput,
    trigger,
    resetView() {
      if (model?.drive) {
        model.drive.mover.position.set(0, 0, 0);
        Object.assign(car, { speed: 0, turn: 0, heading: 0 });
        stopDriving();
      }
      if (selected !== null) select(selected);
      resetView();
    },
    setAutoRotate(v) {
      controls.autoRotate = v;
    },
    get autoRotate() {
      return controls.autoRotate;
    },
    start() {
      if (running) return;
      running = true;
      governor.rest(1.5);
      resize();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      stopDriving();
    },
    unload,
    bench(n = 40) {
      const gl = renderer.getContext();
      const t0 = performance.now();
      for (let i = 0; i < n; i++) {
        renderer.render(scene, camera);
        gl.finish();
      }
      return { ms: (performance.now() - t0) / n, px: `${canvas.width}x${canvas.height}`, tier, calls: renderer.info.render.calls };
    },
  };
}
