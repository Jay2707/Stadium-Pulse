import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { gates, loadStatus, nearestGate, shuttleLines } from "@/lib/mockData";

/* A procedural stadium whose seats are the gate-density chart:
   each seat belongs to its nearest gate and is lit with that gate's load. */

// Same three status colours as globals.css.
const STATUS = { Normal: 0x86c29d, Elevated: 0xe6bd74, Critical: 0xf28b73 };
const WARM = 0xffe3b8; // floodlight
const rad = (d) => (d * Math.PI) / 180;

// Repeatable random, so the crowd looks the same on every visit.
function randomizer(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Rounded-rectangle inner edge of the bowl, resampled evenly: [x, z, normalX, normalZ]. */
function bowlOutline(count) {
  const raw = [];
  const N = 2400;
  const p = 2 / 3.2;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    raw.push([6.3 * Math.sign(c) * Math.abs(c) ** p, 4.5 * Math.sign(s) * Math.abs(s) ** p]);
  }
  const len = [0];
  for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const pts = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const goal = (i / count) * len[N];
    while (len[j + 1] < goal) j++;
    const f = (goal - len[j]) / (len[j + 1] - len[j] || 1);
    pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f]);
  }
  return pts.map(([x, z], i) => {
    const a = pts[(i + count - 1) % count];
    const b = pts[(i + 1) % count];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x, z, (b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  });
}

/** Sweeps a cross-section of [distance outward, height] points around the bowl. */
function sweep(outline, profile) {
  const position = [];
  const index = [];
  const n = outline.length;
  const m = profile.length;
  for (let i = 0; i <= n; i++) {
    const [x, z, nx, nz] = outline[i % n];
    for (const [d, y] of profile) position.push(x + nx * d, y, z + nz * d);
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < m - 1; k++) {
      const a = i * m + k;
      index.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  const flat = g.toNonIndexed(); // hard edges between concrete faces
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const pitchTexture = () =>
  canvasTexture(1050, 680, (g) => {
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i % 2 ? "#2f5a3e" : "#3a6b4b";
      g.fillRect(i * 75, 0, 75, 680);
    }
    g.strokeStyle = g.fillStyle = "#fff";
    g.lineWidth = 4;
    g.strokeRect(25, 25, 1000, 630);
    g.beginPath();
    g.moveTo(525, 25);
    g.lineTo(525, 655);
    g.moveTo(616, 340);
    g.arc(525, 340, 91, 0, 7);
    g.stroke();
    for (const s of [0, 1]) {
      const x = (w) => (s ? 1025 - w : 25);
      g.strokeRect(x(165), 138, 165, 404);
      g.strokeRect(x(55), 248, 55, 184);
      g.beginPath();
      g.arc(s ? 915 : 135, 340, 5, 0, 7);
      g.fill();
    }
  });

const radialTexture = (stops) =>
  canvasTexture(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, c]) => r.addColorStop(o, c));
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });

// Tour camera path. `at` is the scroll chapter; points without one are fly-through waypoints.
const TOUR = [
  { at: 0, pos: [17, 14, 25], look: [0, 1.5, 0], shift: [-0.16, 0.1] },
  { at: 1, pos: [0, 40, 7], look: [0, 0, 0], shift: [-0.17, 0] },
  { at: 2, pos: [1.5, 1.1, 2.2], look: [-3.5, 2.6, -8], shift: [0.12, 0] },
  { at: 3, pos: [-1.5, 3.7, 8.6], look: [0.5, 0.9, -2], shift: [-0.1, 0] },
  { pos: [-3, 9, 1.5], look: [-3, 1, -4] },
  { pos: [-14, 12, 10], look: [-2, 1, 0] },
  { at: 4, pos: [-22, 5.5, 20], look: [0, 1.6, 2], shift: [0.12, 0] },
];

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{plan?: boolean, still?: boolean, labels?: HTMLElement[]}} options
 *   plan: gate explorer instead of the scroll tour. still: no ambient motion.
 *   labels: elements with data-gate, positioned over their gate each frame.
 */
export function createStadium(canvas, { plan = false, still = false, labels = [] } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const random = randomizer(2026);
  const outline = bowlOutline(480);
  const at = (i, d) => {
    const [x, z, nx, nz] = outline[((Math.round(i) % 480) + 480) % 480];
    return [x + nx * d, z + nz * d, Math.atan2(nx, nz)];
  };

  // --- light: night HDRI for reflections, floodlights for shape
  let disposed = false;
  let environment;
  new HDRLoader().load("/night.hdr", (hdr) => {
    if (!disposed) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      environment = pmrem.fromEquirectangular(hdr);
      scene.environment = environment.texture;
      scene.environmentIntensity = 1.6;
      pmrem.dispose();
      dirty = true;
    }
    hdr.dispose();
  });
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-14, 16, 9);
  scene.add(key);
  const flood = new THREE.PointLight(0xfff1da, 130, 22, 1.8);
  flood.position.set(0, 7, 0);
  scene.add(flood);

  // --- structure
  const concrete = new THREE.MeshStandardMaterial({ color: 0x2c2c2c, roughness: 0.9, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8b8b8, roughness: 0.28, metalness: 1, side: THREE.DoubleSide });
  const fin = new THREE.MeshStandardMaterial({ color: 0xd0d0d0, roughness: 0.4, metalness: 0.55 });
  const light = new THREE.MeshBasicMaterial({ color: WARM, side: THREE.DoubleSide, toneMapped: false });
  const signal = light.clone(); // shuttles, and beacons below: held back while the hero text sits over them
  const add = (geometry, material) => {
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    return mesh;
  };
  add(sweep(outline, [[0, 0], [0, 0.25], [2.2, 1.35], [2.6, 1.35], [2.6, 2.15], [5, 4.1], [5.2, 4.1], [5.2, 0]]), concrete);
  add(sweep(outline, [[2.6, 5.45], [5.75, 4.75], [5.75, 4.95], [2.6, 5.55], [2.6, 5.45]]), metal);
  add(sweep(outline, [[2.58, 5.38], [2.58, 5.5]]), light);
  add(sweep(outline, [[2.59, 1.75], [2.59, 1.8]]), light);
  // Lit concourse levels, seen through the facade.
  for (const y of [0.25, 1.75, 3.25]) add(sweep(outline, [[5.24, y], [5.24, y + 0.09]]), light);

  const dummy = new THREE.Object3D();
  const tangent = new THREE.Vector3();
  const instances = (geometry, material, count, place) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    for (let i = 0; i < count; i++) {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      place(i);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    scene.add(mesh);
    return mesh;
  };
  // Facade fins lean in a slow wave around the building.
  instances(new THREE.BoxGeometry(0.035, 4.75, 0.34), fin, 480, (i) => {
    const [x, z, r] = at(i, 5.55);
    dummy.position.set(x, 2.4, z);
    dummy.rotation.y = r + Math.sin((i / 480) * Math.PI * 14) * 0.95;
  });
  // Roof trusses.
  instances(new THREE.BoxGeometry(0.03, 0.1, 3), metal, 60, (i) => {
    const [x, z, r] = at(i * 8, 4.15);
    dummy.position.set(x, 5.28, z);
    dummy.rotation.set(0.19, r, 0, "YXZ");
  });

  const pitchMap = pitchTexture();
  const pitch = add(
    new THREE.PlaneGeometry(10.5, 6.8),
    new THREE.MeshStandardMaterial({ map: pitchMap, roughness: 0.95 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.03;

  const groundMap = radialTexture([[0, "rgba(31,41,35,1)"], [0.45, "rgba(19,27,22,1)"], [1, "rgba(10,15,12,0)"]]);
  const ground = add(new THREE.CircleGeometry(48, 64), new THREE.MeshBasicMaterial({ map: groundMap, transparent: true, toneMapped: false }));
  ground.rotation.x = -Math.PI / 2;

  // --- seats
  const seats = [];
  for (let row = 0; row < 26; row++) {
    const upper = row >= 12;
    const k = upper ? (row - 12) / 13 : row / 11;
    const d = upper ? 2.75 + k * 2.1 : 0.15 + k * 1.95;
    const y = upper ? 2.36 + k * 1.71 : 0.4 + k * 0.98;
    for (let block = 0; block < 60; block++) {
      const [ax, az] = at(block * 8, d);
      const [bx, bz] = at(block * 8 + 7, d);
      const count = Math.floor(Math.hypot(bx - ax, bz - az) / 0.13);
      const [, , r] = at(block * 8 + 3.5, d);
      for (let s = 0; s < count; s++) {
        const f = (s + 0.5) / count;
        seats.push([ax + (bx - ax) * f, y, az + (bz - az) * f, r]);
      }
    }
  }
  const load = Object.fromEntries(gates.map((g) => [g.id, g.capacity / 100]));
  const seatGate = seats.map(([x, , z]) => nearestGate(x, z));
  const seatBase = seatGate.map((id) => (random() < load[id] ? 0.55 + random() * 0.45 : 0.025));
  // Seats take a wash of their gate's status colour over warm white.
  const wash = Object.fromEntries(
    gates.map((g) => [g.id, new THREE.Color(0xfff6e6).lerp(new THREE.Color(STATUS[loadStatus(g.capacity)]), 0.75)])
  );
  const seatNow = new Float32Array(seats.length);
  // Lights come on block by block, sweeping round from the east stand.
  const seatDelay = seats.map(([x, , z]) => (still ? 0 : 0.3 + (Math.atan2(z, x) / Math.PI + 1) * 0.8 + random() * 0.25));
  const seatMaterial = new THREE.MeshBasicMaterial();
  const seatMesh = instances(new THREE.BoxGeometry(0.085, 0.09, 0.07), seatMaterial, seats.length, (i) => {
    const [x, y, z, r] = seats[i];
    dummy.position.set(x, y, z);
    dummy.rotation.y = r;
  });
  const color = new THREE.Color(0, 0, 0);
  for (let i = 0; i < seats.length; i++) seatMesh.setColorAt(i, color);

  // --- gate beacons: height is load
  const beacons = gates.map((g) => {
    const a = rad(g.bearing);
    let i = 0;
    outline.forEach(([x, z], k) => {
      const gap = (px, pz) => Math.abs(Math.atan2(Math.sin(Math.atan2(pz, px) - a), Math.cos(Math.atan2(pz, px) - a)));
      if (gap(x, z) < gap(outline[i][0], outline[i][1])) i = k;
    });
    const [x, z] = at(i, 7);
    const h = (g.capacity / 100) * 4.5;
    const mesh = add(new THREE.BoxGeometry(0.09, h, 0.09), signal.clone());
    mesh.position.set(x, h / 2, z);
    const tint = new THREE.Color(STATUS[loadStatus(g.capacity)]);
    mesh.material.color.copy(tint);
    return { id: g.id, tint, material: mesh.material, angle: Math.atan2(z, x), top: new THREE.Vector3(x, h + 0.35, z) };
  });

  // --- floodlight glow
  const glowMap = radialTexture([[0, "rgba(255,238,210,1)"], [0.12, "rgba(255,227,184,.45)"], [0.45, "rgba(255,220,170,.08)"], [1, "rgba(255,220,170,0)"]]);
  const glow = new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, toneMapped: false });
  for (let i = 0; i < 16; i++) {
    const [x, z] = at(i * 30 + 15, 2.5);
    const sprite = new THREE.Sprite(glow);
    sprite.position.set(x, 5.4, z);
    sprite.scale.setScalar(1.5);
    scene.add(sprite);
  }

  // --- shuttle lines: one lamp-lit road each, the lead vehicle placed by its ETA
  const lamp = new THREE.MeshBasicMaterial({ color: 0x9c8c70, toneMapped: false });
  const shuttles = shuttleLines.flatMap((line, i) => {
    const a = rad([128, 40, 262, 186][i]);
    const p = (r, turn) => new THREE.Vector3(Math.cos(a + turn) * r, 0.06, Math.sin(a + turn) * r);
    const road = new THREE.CatmullRomCurve3([p(46, 0.35), p(32, 0.12), p(22, 0.1), p(14.6, 0)]);
    instances(new THREE.BoxGeometry(0.05, 0.02, 0.05), lamp, 160, (k) => {
      const t = (k >> 1) / 80;
      road.getPointAt(t, dummy.position);
      road.getTangentAt(t, tangent);
      const side = k % 2 ? 0.45 : -0.45;
      dummy.position.x += tangent.z * side;
      dummy.position.z -= tangent.x * side;
    });
    return [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({
      road,
      bus: add(new THREE.BoxGeometry(0.34, 0.36, 1.1), signal),
      start: 1 - line.eta / 20 + n / 8,
    }));
  });
  const placeShuttles = (time) =>
    shuttles.forEach(({ road, bus, start }) => {
      const t = (start + time * 0.02) % 1;
      road.getPointAt(t, bus.position);
      bus.position.y = 0.24;
      road.getTangentAt(t, tangent);
      bus.rotation.y = Math.atan2(tangent.x, tangent.z);
    });

  // --- camera
  const vec = (key) => new THREE.CatmullRomCurve3(TOUR.map((k) => new THREE.Vector3(...k[key])), false, "centripetal");
  const posPath = vec("pos");
  const lookPath = vec("look");
  const chapters = TOUR.filter((k) => k.at !== undefined);
  const look = new THREE.Vector3();
  const label = new THREE.Vector3();
  const pointer = { x: 0, y: 0 };
  const sway = { x: 0, y: 0 };
  const orbit = { now: rad(62), goal: rad(62) };
  let width = 1;
  let height = 1;
  let progress = 0;
  let shown = 0;
  let selected = null;
  let dirty = true;

  function frameTour() {
    const c = Math.min(Math.floor(shown), chapters.length - 2);
    const f = shown - c;
    const e = f * f * (3 - 2 * f); // settle on every chapter
    const from = TOUR.indexOf(chapters[c]);
    const to = TOUR.indexOf(chapters[c + 1]);
    const u = (from + (to - from) * e) / (TOUR.length - 1);
    posPath.getPoint(u, camera.position);
    lookPath.getPoint(u, look);
    const wide = width > 900;
    const mix = (k) => chapters[c].shift[k] + (chapters[c + 1].shift[k] - chapters[c].shift[k]) * e;
    // Portrait screens step back so the exterior shots still fit the whole bowl.
    const clamp = THREE.MathUtils.clamp;
    if (!wide) camera.position.multiplyScalar(1 + clamp(2 - shown, 0, 1) + clamp(shown - 3, 0, 1) * 0.3);
    const strength = 0.12 + 0.88 * clamp(shown * 1.6, 0, 1);
    signal.color.set(WARM).multiplyScalar(strength);
    for (const b of beacons) b.material.color.copy(b.tint).multiplyScalar(strength);
    camera.position.x += sway.x * 0.6;
    camera.position.y += sway.y * 0.4;
    camera.setViewOffset(width, height, (wide ? mix(0) : 0) * width, (wide ? mix(1) : 0.16) * height, width, height);
  }

  function framePlan() {
    const r = width / height < 1.2 ? 46 : 38;
    camera.position.set(Math.cos(orbit.now) * r, r * 0.62, Math.sin(orbit.now) * r);
    look.set(0, 1.2, 0);
    // On wide screens the gate panel covers the right side, so centre the bowl in what is left.
    camera.setViewOffset(width, height, width > 900 ? width * 0.19 : 0, 0, width, height);
  }

  let clock = 0;
  let last = 0;
  let raf = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    clock += dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 6);
    const goal = still ? Math.round(progress) : progress;
    shown += (goal - shown) * ease;
    sway.x += (pointer.x - sway.x) * ease * 0.5;
    sway.y += (pointer.y - sway.y) * ease * 0.5;
    orbit.now += (orbit.goal - orbit.now) * ease * 0.6;

    let changed = false;
    for (let i = 0; i < seats.length; i++) {
      if (clock < seatDelay[i]) continue;
      const target = selected && seatGate[i] !== selected ? seatBase[i] * 0.12 : seatBase[i];
      if (Math.abs(target - seatNow[i]) < 0.004) continue;
      seatNow[i] += (target - seatNow[i]) * ease;
      seatMesh.setColorAt(i, color.copy(wash[seatGate[i]]).multiplyScalar(seatNow[i]));
      changed = true;
    }
    if (changed) seatMesh.instanceColor.needsUpdate = true;
    if (still && !dirty && !changed && goal === shown) return;
    dirty = false;

    placeShuttles(still ? 0 : clock);
    if (plan) framePlan();
    else frameTour();
    camera.lookAt(look);
    renderer.render(scene, camera);

    for (const el of labels) {
      label.copy(beacons.find((b) => b.id === el.dataset.gate).top).project(camera);
      const x = THREE.MathUtils.clamp(((label.x + 1) / 2) * width, 36, width - 36); // keep the tag inside the frame
      el.style.transform = `translate(${x}px, ${((1 - label.y) / 2) * height}px) translate(-50%, -100%)`;
    }
  }

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const sizeWatch = new ResizeObserver(resize);
  sizeWatch.observe(canvas);
  resize();

  // Only draw while on screen.
  const viewWatch = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) raf = requestAnimationFrame(frame);
  });
  viewWatch.observe(canvas);

  return {
    setProgress(value) {
      progress = Math.max(0, Math.min(chapters.length - 1, value));
    },
    setPointer(x, y) {
      if (!still) Object.assign(pointer, { x, y });
    },
    turn(radians) {
      orbit.goal += radians;
      dirty = true;
    },
    select(id) {
      selected = id;
      dirty = true;
      if (!id) return;
      // Look across the pitch at the chosen gate, turning the short way round.
      const d = beacons.find((b) => b.id === id).angle + Math.PI - 0.35 - orbit.goal;
      orbit.goal += Math.atan2(Math.sin(d), Math.cos(d));
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      sizeWatch.disconnect();
      viewWatch.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      [pitchMap, groundMap, glowMap, environment].forEach((t) => t?.dispose());
      renderer.dispose();
    },
  };
}
