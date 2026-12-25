import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildMotorcycle } from "./motorcycle";

/**
 * NH 60 at Suri: red laterite ground, palmyra palms and the 0 km milestone.
 * The motorcycle rides in once, stops at the stone, and can then be turned by dragging.
 * Nothing is drawn while the scene is still, so it costs no battery when idle.
 */

const YELLOW = "#f7c51e";
const ARRIVE = 2.6; // seconds
const START_X = -9;
const REST_X = 0;
const WHEEL_R = 0.332;

function milestoneFace(top: string, bangla: string, latin: string, km: string) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 960;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fbfaf5";
  g.fillRect(0, 0, 640, 960);
  g.fillStyle = YELLOW;
  g.fillRect(0, 0, 640, 372);
  g.fillStyle = "#12241b";
  g.textAlign = "center";
  const latinFont = '"Anek Latin Variable", "Arial Narrow", sans-serif';
  const banglaFont = '"Anek Bangla Variable", "Noto Sans Bengali", sans-serif';
  g.font = `800 150px ${latinFont}`;
  g.fillText(top, 320, 318);
  g.font = `700 150px ${banglaFont}`;
  g.fillText(bangla, 320, 540);
  g.font = `800 140px ${latinFont}`;
  g.fillText(latin, 320, 690);
  g.font = `800 190px ${latinFont}`;
  g.fillText(km, 320, 872);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function buildMilestone() {
  const g = new THREE.Group();
  const w = 0.62, h = 0.98, r = w / 2, d = 0.2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 4, curveSegments: 40 });
  const uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + r) / w, p.getY(i) / h);
  const face = new THREE.MeshStandardMaterial({ map: milestoneFace("NH 60", "সিউড়ি", "Suri", "0 km"), roughness: 0.75 });
  const stone = new THREE.Mesh(geo, face);
  // the sides reuse the same map so the yellow cap wraps around the stone
  stone.castShadow = true;
  stone.receiveShadow = true;
  g.add(stone);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.09, 0.42), new THREE.MeshStandardMaterial({ color: "#e4e2d8", roughness: 0.9 }));
  plinth.position.set(0, 0.03, d / 2);
  plinth.castShadow = plinth.receiveShadow = true;
  g.add(plinth);
  return g;
}

/** Palmyra palm: a bare trunk with a round head of stiff fan leaves. */
function buildPalm(rand: () => number, trunk: THREE.Material, leaf: THREE.Material, height: number) {
  const g = new THREE.Group();
  const lean = (rand() - 0.5) * 0.5;
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.25, height * 0.5, 0), new THREE.Vector3(lean, height, 0)]);
  const t = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.13, 9), trunk);
  g.add(t);
  const fan = new THREE.Shape();
  const n = 15, R = 1.05, spread = 2.5;
  fan.moveTo(0, 0);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 - spread / 2 + (i / n) * spread;
    fan.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    if (i < n) {
      const b = a + spread / n / 2;
      fan.lineTo(Math.cos(b) * R * 0.66, Math.sin(b) * R * 0.66);
    }
  }
  const geo = new THREE.ShapeGeometry(fan);
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(geo, leaf);
    const u = rand() * Math.PI * 2;
    const tilt = -0.75 + rand() * 1.95;
    const dir = new THREE.Vector3(Math.cos(u) * Math.cos(tilt), Math.sin(tilt), Math.sin(u) * Math.cos(tilt));
    m.position.set(lean, height, 0).addScaledVector(dir, 0.42);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    m.rotateY(rand() * Math.PI);
    m.scale.setScalar(0.72 + rand() * 0.35);
    g.add(m);
  }
  return g;
}

export type RoadScene = {
  resize: (w: number, h: number) => void;
  setColour: (hex: string) => void;
  turn: (dx: number, dy: number) => void;
  /** Jump to the parked frame (used for reduced motion and the still image). */
  settle: () => void;
  start: () => void;
  setVisible: (v: boolean) => void;
  dispose: () => void;
};

export function createRoadScene(canvas: HTMLCanvasElement, opts: { colour: string; onReady?: () => void; onArrive?: () => void }): RoadScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(YELLOW, 16, 62);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 120);

  const sun = new THREE.DirectionalLight("#fff1cf", 2.9);
  sun.position.set(3.4, 7, 5.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3, bottom: -2.4, near: 1, far: 20 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight("#fff3c9", "#8a3a1c", 0.8));

  // ---- land ----
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const earth = new THREE.MeshStandardMaterial({ color: "#8f2f14", roughness: 1, envMapIntensity: 0.25 });
  const ground = new THREE.PlaneGeometry(160, 90, 120, 60);
  ground.rotateX(-Math.PI / 2);
  const gp = ground.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    const away = Math.max(0, Math.abs(z + 0.4) - 3.4);
    gp.setY(i, -0.03 + Math.min(1, away / 9) * (Math.sin(x * 0.32 + z * 0.2) * 0.32 + Math.sin(x * 0.11 - z * 0.27) * 0.5));
  }
  ground.computeVertexNormals();
  const land = new THREE.Mesh(ground, earth);
  land.receiveShadow = true;
  scene.add(land);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 3.5), new THREE.MeshStandardMaterial({ color: "#2c302e", roughness: 0.93, envMapIntensity: 0.3 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, 0.25);
  road.receiveShadow = true;
  scene.add(road);
  const paintWhite = new THREE.MeshStandardMaterial({ color: "#f4f1e6", roughness: 0.85 });
  for (const z of [-1.36, 1.86]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(160, 0.075), paintWhite);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(0, 0.004, z);
    edge.receiveShadow = true;
    scene.add(edge);
  }
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 0.095), new THREE.MeshStandardMaterial({ color: YELLOW, roughness: 0.85 }), 40);
  const o = new THREE.Object3D();
  for (let i = 0; i < 40; i++) {
    o.position.set(-70 + i * 3.6, 0.004, 0.82);
    o.rotation.set(-Math.PI / 2, 0, 0);
    o.updateMatrix();
    dash.setMatrixAt(i, o.matrix);
  }
  dash.receiveShadow = true;
  scene.add(dash);

  // grass tufts and stones on the verge
  const blade = new THREE.ConeGeometry(0.016, 0.24, 4);
  blade.translate(0, 0.12, 0);
  const tufts = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: "#4b6a22", roughness: 1 }), 1500);
  for (let i = 0; i < 1500; i += 10) {
    const x = -16 + rand() * 32;
    const z = rand() < 0.8 ? -1.75 - rand() ** 1.6 * 8 : 2.15 + rand() * 1.6;
    for (let k = 0; k < 10; k++) {
      o.position.set(x + (rand() - 0.5) * 0.2, -0.03, z + (rand() - 0.5) * 0.16);
      o.rotation.set((rand() - 0.5) * 0.9, rand() * 3, (rand() - 0.5) * 0.9);
      o.scale.setScalar(0.55 + rand() * 0.8);
      o.updateMatrix();
      tufts.setMatrixAt(i + k, o.matrix);
    }
  }
  tufts.receiveShadow = true;
  scene.add(tufts);
  const pebble = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05), new THREE.MeshStandardMaterial({ color: "#6d2410", roughness: 1 }), 130);
  for (let i = 0; i < 130; i++) {
    o.position.set(-11 + rand() * 22, -0.02, rand() < 0.75 ? -1.6 - rand() * 4 : 2.05 + rand());
    o.rotation.set(rand() * 3, rand() * 3, 0);
    o.scale.set(0.4 + rand(), 0.35 + rand() * 0.5, 0.4 + rand());
    o.updateMatrix();
    pebble.setMatrixAt(i, o.matrix);
  }
  pebble.castShadow = true;
  scene.add(pebble);

  // palms, near to far
  const trunkM = new THREE.MeshStandardMaterial({ color: "#5b3a26", roughness: 1 });
  const leafM = new THREE.MeshStandardMaterial({ color: "#2f5a30", roughness: 0.9, side: THREE.DoubleSide });
  for (const [x, z, h] of [[1.3, -19, 2.9], [2.7, -21, 3.7], [1.4, -34, 3.6], [6.4, -30, 4.5], [9.4, -13, 3.6], [12, -16, 4.4], [17, -22, 4.6], [-27, -20, 4.2], [-31, -23, 5], [-30, -26, 4.4], [21, -30, 5.2]] as const) {
    const p = buildPalm(rand, trunkM, leafM, h);
    p.position.set(x, -0.1, z);
    p.rotation.y = rand() * 6;
    scene.add(p);
  }

  const stone = buildMilestone();
  stone.position.set(1.62, -0.03, -1.9);
  stone.rotation.y = -0.2;
  scene.add(stone);

  const bike = buildMotorcycle(opts.colour);
  const lean = new THREE.Group();
  lean.add(bike.group);
  lean.rotation.x = -0.035;
  const holder = new THREE.Group();
  holder.add(lean);
  scene.add(holder);

  // ---- motion ----
  const target = new THREE.Vector3();
  let aspect = 1, yaw = 0.3, pitch = 0.115, yawGoal = 0.3, pitchGoal = 0.115;
  let t0 = 0, arrived = false, started = false, visible = true, raf = 0, colourGoal = new THREE.Color(opts.colour), dead = false;

  const place = (x: number, wobble = 0) => {
    holder.position.set(x, 0, -0.12);
    for (const w of bike.wheels) w.rotation.z = -(x - START_X) / WHEEL_R;
    lean.position.y = wobble;
    sun.target.position.set(x * 0.4, 0.4, -0.3);
  };
  const frame = () => {
    // Wide screens: headline sits over the sky on the left, so aim left of the bike.
    const wide = THREE.MathUtils.clamp((aspect - 0.8) / 1.1, 0, 1);
    const dist = THREE.MathUtils.lerp(7.6 / Math.max(0.62, Math.min(aspect, 1)), 7.7, wide);
    target.set(THREE.MathUtils.lerp(0.52, -0.62, wide), THREE.MathUtils.lerp(0.92, 1.18, wide), -0.12);
    camera.position.set(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist - 0.22, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(target);
  };
  const draw = () => {
    frame();
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    raf = 0;
    if (dead || !visible) return;
    let busy = false;
    if (started && !arrived) {
      const k = Math.min(1, (now - t0) / 1000 / ARRIVE);
      const eased = 1 - (1 - k) ** 3;
      place(THREE.MathUtils.lerp(START_X, REST_X, eased), Math.sin(now / 45) * 0.003 * (1 - k));
      if (k >= 1) {
        arrived = true;
        opts.onArrive?.();
      }
      busy = true;
    }
    if (Math.abs(yawGoal - yaw) + Math.abs(pitchGoal - pitch) > 0.0006) {
      yaw += (yawGoal - yaw) * 0.14;
      pitch += (pitchGoal - pitch) * 0.14;
      busy = true;
    }
    const c = bike.paint.color;
    if (Math.abs(c.r - colourGoal.r) + Math.abs(c.g - colourGoal.g) + Math.abs(c.b - colourGoal.b) > 0.004) {
      c.lerp(colourGoal, 0.16);
      busy = true;
    }
    draw();
    if (busy) wake();
  };
  const wake = () => {
    if (!raf && !dead && visible) raf = requestAnimationFrame(tick);
  };

  place(START_X);
  return {
    resize(w, h) {
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.75));
      renderer.setSize(w, h, false);
      draw();
    },
    setColour(hex) {
      colourGoal = new THREE.Color(hex);
      wake();
    },
    turn(dx, dy) {
      yawGoal = THREE.MathUtils.clamp(yawGoal - dx, -1.15, 1.35);
      pitchGoal = THREE.MathUtils.clamp(pitchGoal + dy, 0.03, 0.5);
      wake();
    },
    settle() {
      started = arrived = true;
      place(REST_X);
      bike.paint.color.copy(colourGoal);
      draw();
    },
    start() {
      started = true;
      t0 = performance.now();
      wake();
    },
    setVisible(on) {
      visible = on;
      if (on) wake();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        m.geometry?.dispose();
        for (const k of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) k.dispose();
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
