import * as THREE from "three";

/**
 * The real Classic 350 in a 3D setting.
 *
 * The motorcycle is Royal Enfield's own 360-degree photography: 36 pictures
 * taken around the bike. The road, soil and milestone are 3D, in front of a dawn panorama. When
 * the visitor turns the bike, the camera moves round the scene to exactly the
 * angle of the next photo, so the bike and its surroundings turn together.
 */

export const FRAMES = 36;
/** Camera angle of each photo in degrees, measured from the pictures (they are not evenly spaced). */
const ANGLES = [0, 1, 3, 5, 9, 15, 22, 32, 42, 54, 67, 82, 98, 109, 121, 135, 151, 165, 177, 191, 205, 222, 238, 252, 265, 277, 289, 302, 315, 325, 335, 342, 349, 354, 357, 359];

const SKY_TURN = 38; // degrees: mist and the golden tree in the resting view
const WIDER = 2.1; // how much wider the backdrop lens is
const DIST = 6.2; // metres from the camera to the bike, as in the photos
const PITCH = THREE.MathUtils.degToRad(9);
const BIKE = 2.145; // metres long
const PHOTO_W = (BIKE * 384) / 298; // the whole picture, in metres at the bike
const GROUND = 0.882; // where the tyres touch, from the top of the picture

export type SceneOptions = {
  /** Address of one photo: a light one for turning, a sharp one for standing still. */
  photo: (colour: number, frame: number, sharp: boolean) => string;
  assets: string;
  frame: number;
  colour: number;
  /** 0 to 1: how far the camera is looking into the sun. */
  onGlare?: (amount: number) => void;
};

export type RoadScene = {
  resize: (w: number, h: number) => void;
  setColour: (i: number) => Promise<void>;
  /** Turn by a number of photos, fractions included. */
  turn: (by: number) => void;
  /** Let go: come to rest on the nearest photo. */
  settle: () => void;
  /** One slow turn all the way round, unless the visitor has already turned it. */
  showcase: (ms: number) => void;
  /** Fetch every angle of one colour. */
  loadAll: (colour: number) => Promise<void>;
  setVisible: (v: boolean) => void;
  dispose: () => void;
};

function stoneFace() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 960;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9e6dc";
  g.fillRect(0, 0, 640, 960);
  g.fillStyle = "#e2a912";
  g.fillRect(0, 0, 640, 372);
  g.fillStyle = "#1b1815";
  g.textAlign = "center";
  const latin = '"Anek Latin Variable", "Arial Narrow", sans-serif';
  g.font = `800 150px ${latin}`;
  g.fillText("NH 60", 320, 318);
  g.font = '700 150px "Anek Bangla Variable", "Noto Sans Bengali", sans-serif';
  g.fillText("সিউড়ি", 320, 540);
  g.font = `800 140px ${latin}`;
  g.fillText("Suri", 320, 690);
  g.font = `800 190px ${latin}`;
  g.fillText("0 km", 320, 872);
  // weather: chipped paint and red dust splashed up from the verge
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "120,96,76" : "250,247,238"},${0.05 + r() * 0.2})`;
    g.beginPath();
    g.ellipse(r() * 640, r() * 960, 0.8 + r() * 4.5, 0.6 + r() * 2.6, r() * 3, 0, 7);
    g.fill();
  }
  const dust = g.createLinearGradient(0, 960, 0, 620);
  dust.addColorStop(0, "rgba(132,64,36,0.62)");
  dust.addColorStop(0.35, "rgba(132,64,36,0.2)");
  dust.addColorStop(1, "rgba(132,64,36,0)");
  g.fillStyle = dust;
  g.fillRect(0, 0, 640, 960);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function buildStone() {
  const w = 0.6, h = 0.92, r = w / 2, d = 0.2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 5, curveSegments: 48 });
  const uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + r) / w, p.getY(i) / h);
  const stone = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: stoneFace(), roughness: 0.9 }));
  stone.castShadow = stone.receiveShadow = true;
  return stone;
}

/** Soft dark patch under the tyres and engine. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const blob = (x: number, y: number, rx: number, ry: number, a: number) => {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(8,7,9,${a})`);
    q.addColorStop(0.5, `rgba(8,7,9,${a * 0.55})`);
    q.addColorStop(1, "rgba(8,7,9,0)");
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  blob(226, 116, 225, 100, 0.85);
  blob(250, 126, 180, 50, 0.85);
  for (const x of [256 - 128, 256 + 128]) {
    blob(x, 128, 50, 22, 0.8);
    blob(x, 128, 26, 12, 0.95);
  }
  return new THREE.CanvasTexture(c);
}

export async function createRoadScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<RoadScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const textures = new THREE.TextureLoader();
  const load = async (name: string, srgb: boolean, rx = 1, ry = 1) => {
    const t = await textures.loadAsync(`${opts.assets}/${name}.webp`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [sky, tar, tarN, soil, soilN] = await Promise.all([
    load("sky", true), load("tar", true, 60, 2.6), load("tar-n", false, 60, 2.6), load("soil", true, 40, 2), load("soil-n", false, 40, 2),
  ]);

  const scene = new THREE.Scene();
  sky.mapping = THREE.EquirectangularReflectionMapping;
  sky.wrapS = sky.wrapT = THREE.ClampToEdgeWrapping;
  // The backdrop has its own wider lens, so the landscape reads as a landscape
  // behind the long lens used for the motorcycle.
  const backdrop = new THREE.Scene();
  backdrop.background = sky;
  backdrop.backgroundIntensity = 0.8;
  const wideLens = new THREE.PerspectiveCamera(40, 1, 0.1, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(sky);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.95;
  const TURN = THREE.MathUtils.degToRad(SKY_TURN);
  backdrop.backgroundRotation.y = scene.environmentRotation.y = TURN;
  scene.fog = new THREE.FogExp2("#b9b4ab", 0.028);

  const sun = new THREE.DirectionalLight("#ffcf96", 3.6);
  sun.position.set(6.6, 2.7, 2.6); // where the sun is in the panorama
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: 1, far: 18 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  // ---- ground ----
  const flat = (w: number, d: number, m: THREE.Material, z: number, y: number) => {
    m.depthWrite = false; // the ground is behind everything, so tyres never sink into it
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.renderOrder = -1;
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  const fadeOut = (up: boolean) => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d")!;
    const q = g.createLinearGradient(0, up ? 128 : 0, 0, up ? 0 : 128);
    q.addColorStop(0, "#fff");
    q.addColorStop(0.45, "#fff");
    q.addColorStop(1, "#000");
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 128);
    return new THREE.CanvasTexture(c);
  };
  flat(160, 4.4, new THREE.MeshStandardMaterial({ color: "#fff0dc", map: tar, normalMap: tarN, roughness: 0.62, normalScale: new THREE.Vector2(0.9, 0.9), envMapIntensity: 0.6 }), 0.35, 0.002);
  const soilMat = (up: boolean) => new THREE.MeshStandardMaterial({ map: soil, normalMap: soilN, roughness: 0.95, normalScale: new THREE.Vector2(1.2, 1.2), alphaMap: fadeOut(up), transparent: true, depthWrite: false });
  flat(160, 7, soilMat(true), -5.2, 0);
  flat(160, 7, soilMat(false), 5.9, 0);
  const white = new THREE.MeshStandardMaterial({ color: "#b9b4a8", roughness: 0.8, normalMap: tarN, transparent: true, opacity: 0.86 });
  flat(160, 0.09, white, -1.68, 0.004);
  flat(160, 0.09, white, 2.38, 0.004);

  const stone = buildStone();
  stone.position.set(0.72, -0.05, -2.72);
  stone.rotation.y = 0.5;
  scene.add(stone);

  // ---- the motorcycle ----
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.38), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, fog: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.006;
  shade.renderOrder = 1;
  scene.add(shade);

  const bikeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: null }, map2: { value: null }, blend: { value: 0 } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform sampler2D map, map2; uniform float blend; varying vec2 u;
      // The photos carry a pale studio floor at partial opacity. Only the solid bike is kept.
      vec4 cut(vec4 t){ return vec4(t.rgb, smoothstep(0.90, 0.985, t.a)); }
      void main(){
        vec4 a = cut(texture2D(map, u)), b = cut(texture2D(map2, u));
        vec4 c = mix(vec4(a.rgb * a.a, a.a), vec4(b.rgb * b.a, b.a), blend);
        if (c.a < 0.004) discard;
        vec3 rgb = c.rgb / c.a;
        // match the studio light to the morning: warm, a little deeper, tyres settled into the ground
        rgb = pow(rgb, vec3(1.08)) * vec3(1.06, 0.985, 0.9);
        rgb *= mix(0.72, 1.0, smoothstep(0.115, 0.3, u.y));
        gl_FragColor = vec4(rgb, c.a);
        #include <colorspace_fragment>
      }`,
  });
  const photoH = (PHOTO_W * 9) / 16;
  const bikeGeo = new THREE.PlaneGeometry(PHOTO_W, photoH);
  bikeGeo.translate((0.5 - 194 / 384) * PHOTO_W, photoH * (GROUND - 0.5), 0);
  const bike = new THREE.Mesh(bikeGeo, bikeMat);
  bike.renderOrder = 2;
  scene.add(bike);

  // ---- photos ----
  const cache = new Map<string, Promise<THREE.Texture | null>>();
  const ready = new Map<string, THREE.Texture>();
  const key = (c: number, f: number) => `${c}/${f}`;
  const fetchPhoto = (c: number, f: number, sharp = false, urgent = false) => {
    const k = key(c, f), id = sharp ? `${k}/sharp` : k;
    let p = cache.get(id);
    if (!p) {
      p = new Promise((ok) => {
        const im = new Image();
        im.decoding = "async";
        im.fetchPriority = urgent ? "high" : "low";
        im.onload = () => {
          if (dead) return ok(null);
          if (!sharp && cache.has(`${k}/sharp`) && ready.has(k)) return ok(ready.get(k)!); // the sharp one won
          const t = new THREE.Texture(im);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          t.needsUpdate = true;
          ready.set(k, t);
          ok(t);
        };
        im.onerror = () => ok(null); // one or two angles are missing for some colours
        im.crossOrigin = "anonymous";
        im.src = opts.photo(c, f, sharp);
      });
      cache.set(id, p);
    }
    return p;
  };
  /** The loaded photo nearest to a frame. */
  const nearest = (c: number, f: number) => {
    for (let d = 0; d <= FRAMES / 2; d++)
      for (const s of d ? [d, -d] : [0]) {
        const i = (f + s + FRAMES) % FRAMES;
        if (ready.has(key(c, i))) return i;
      }
    return null;
  };

  const sunSide = Math.atan2(sun.position.x, sun.position.z);
  const stoneMat = stone.material as THREE.MeshStandardMaterial;
  let colour = opts.colour, was: THREE.Texture | null = null, wasAt = opts.frame, choice = 0, filling = -1, held = false, spin: { t0: number; ms: number; from: number } | null = null, pos = opts.frame, goal = opts.frame, view = opts.frame, fading = 0, visible = true, dead = false, raf = 0, W = 1, H = 1;
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 200);
  const target = new THREE.Vector3(0, 0.5, 0);

  const wrap = (f: number) => ((f % FRAMES) + FRAMES) % FRAMES;
  /** Camera angle between two photos, so the scene glides while the photos change. */
  const angleAt = (f: number) => {
    const i = Math.floor(f), a = ANGLES[wrap(i)], b = ANGLES[wrap(i + 1)];
    return a + ((b < a ? b + 360 : b) - a) * (f - i);
  };

  const aim = (view: number) => {
    const a = THREE.MathUtils.degToRad(angleAt(view));
    camera.position.set(-Math.sin(a) * Math.cos(PITCH) * DIST, Math.sin(PITCH) * DIST + 0.05, Math.cos(a) * Math.cos(PITCH) * DIST);
    camera.lookAt(target);
    const wide = THREE.MathUtils.clamp((W / H - 0.95) / 0.75, 0, 1);
    const f = (Math.min(THREE.MathUtils.lerp(0.9, 0.46, wide) * W, H * 1.12) * DIST) / BIKE;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(H / 2 / f));
    camera.aspect = W / H;
    camera.setViewOffset(W, H, W * (0.5 - THREE.MathUtils.lerp(0.47, 0.645, wide)), H * (0.5 - THREE.MathUtils.lerp(0.7, 0.665, wide)), W, H);
    camera.updateProjectionMatrix();
    wideLens.fov = THREE.MathUtils.radToDeg(2 * Math.atan((H / 2 / f) * WIDER));
    wideLens.aspect = W / H;
    wideLens.view = camera.view && { ...camera.view };
    // tip it so both lenses put the horizon on the same line
    const down = Math.asin((camera.position.y - target.y) / camera.position.distanceTo(target));
    wideLens.rotation.set(-Math.atan(Math.tan(down) * WIDER), -a, 0, "YXZ");
    wideLens.updateProjectionMatrix();
    bike.rotation.set(0, -a, 0);
    // looking into the sun, close the lens a little
    const into = Math.max(0, -Math.cos(-a - sunSide)) ** 3;
    opts.onGlare?.(into);
    backdrop.backgroundIntensity = 0.8 - into * 0.1;
    sun.intensity = 3.6 - into * 2.7;
    scene.environmentIntensity = 0.95 - into * 0.4;
    // the milestone steps aside when the camera comes round to its side of the road
    const front = (stone.position.x * camera.position.x + stone.position.z * camera.position.z) / Math.hypot(camera.position.x, camera.position.z);
    stoneMat.opacity = 1 - THREE.MathUtils.smoothstep(front, -0.4, 0.5);
    stoneMat.transparent = stoneMat.opacity < 1;
    stone.visible = stoneMat.opacity > 0.01;
  };
  const draw = () => {
    aim(view);
    renderer.autoClear = true;
    renderer.render(backdrop, wideLens);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    raf = 0;
    if (dead || !visible) return;
    let busy = false;
    if (spin) {
      const t = Math.min(1, (now - spin.t0) / spin.ms);
      pos = goal = spin.from + FRAMES * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
      if (t === 1) spin = null;
      busy = true;
    } else if (Math.abs(goal - pos) > 0.004) {
      pos += (goal - pos) * 0.14;
      busy = true;
    } else pos = goal;

    const lo = Math.floor(pos), part = pos - lo;
    const a = ready.get(key(colour, wrap(lo))), b = ready.get(key(colour, wrap(lo + 1)));
    const u = bikeMat.uniforms;
    const still = nearest(colour, wrap(Math.round(pos)));
    // Colours only melt into each other from the same angle. While it turns, swap at once.
    if (still !== wasAt || pos !== goal) fading = 0;
    if (fading > 0 && was) {
      fading = Math.max(0, fading - 0.06);
      u.map.value = was;
      u.map2.value = ready.get(key(colour, wasAt));
      u.blend.value = 1 - fading;
      busy = true;
    } else if (part < 0.001 ? a : a && b) {
      view = pos;
      u.map.value = a;
      u.map2.value = b ?? a;
      u.blend.value = THREE.MathUtils.smoothstep(part, 0.3, 0.7);
    } else {
      if (still !== null) {
        view = still;
        u.map.value = u.map2.value = ready.get(key(colour, still));
        u.blend.value = 0;
      }
    }
    draw();
    if (busy) wake();
    else if (!cache.has(`${key(colour, wrap(pos))}/sharp`)) void fetchPhoto(colour, wrap(pos), true).then((t) => t && wake());
  };
  const wake = () => {
    if (!raf && !dead && visible) raf = requestAnimationFrame(tick);
  };

  const first = await fetchPhoto(colour, opts.frame, true, true);
  if (!first) throw new Error("The motorcycle photo could not be loaded");
  bikeMat.uniforms.map.value = bikeMat.uniforms.map2.value = first;

  const api: RoadScene = {
    resize(w, h) {
      W = w;
      H = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      draw();
    },
    async setColour(i) {
      const mine = ++choice;
      const f = wrap(Math.round(pos));
      let t = ready.get(key(i, f)) ?? (await fetchPhoto(i, f, false, true));
      for (let d = 1; !t && d < 4; d++) t = (await fetchPhoto(i, wrap(f + d))) ?? (await fetchPhoto(i, wrap(f - d)));
      if (!t || dead || mine !== choice) return; // a later choice wins
      const u = bikeMat.uniforms;
      was = u.blend.value > 0.5 ? u.map2.value : u.map.value;
      wasAt = wrap(Math.round(view));
      colour = i;
      fading = 1;
      if (held) void api.loadAll(i);
      wake();
    },
    turn(by) {
      spin = null;
      held = true;
      goal += by;
      wake();
    },
    settle() {
      goal = Math.round(goal);
      wake();
    },
    showcase(ms) {
      if (held || spin) return;
      spin = { t0: performance.now(), ms, from: pos };
      wake();
    },
    async loadAll(c) {
      if (filling === c || c !== colour) return;
      filling = c;
      // Nearest angles first, four at a time.
      const at = Math.round(pos);
      const order = Array.from({ length: FRAMES - 1 }, (_, i) => wrap(at + (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2)));
      const next = async (): Promise<void> => {
        const f = order.shift();
        if (f === undefined || dead) return;
        if (c !== colour) { // another colour was picked: let that one through first
          if (filling === c) filling = -1;
          return;
        }
        if (!ready.has(key(c, f))) await fetchPhoto(c, f);
        if (Math.abs(goal - pos) > 0.004 || pos % 1) wake();
        return next();
      };
      await Promise.all([next(), next(), next(), next()]);
      if (c !== colour || dead) return;
      // where an angle was never published, its neighbour stands in
      for (let f = 0; f < FRAMES; f++) {
        const n = nearest(c, f);
        if (!ready.has(key(c, f)) && n !== null) ready.set(key(c, f), ready.get(key(c, n))!);
      }
    },
    setVisible(v) {
      visible = v;
      if (v) wake();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        m.geometry?.dispose();
        for (const k of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) k.dispose();
      });
      for (const t of [sky, tar, tarN, soil, soilN, ...ready.values()]) t.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  return api;
}
