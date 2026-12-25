import * as THREE from "three";

/**
 * A classic single-cylinder roadster modelled entirely in code (no model files).
 * It is an original, generic design: no badges, logos or traced artwork.
 * Units are metres. The bike points along +X and stands on y = 0.
 */

type Section = { x: number; y: number; w: number; h: number; z?: number; n?: number };

/** Skins a smooth body through a list of rounded cross-sections. */
function loft(sections: Section[], around = 40, sub = 8) {
  const curve = (get: (s: Section) => number) => {
    const pts = sections.map((s, i) => new THREE.Vector2(i, get(s)));
    return (t: number) => {
      const i = Math.min(Math.floor(t), sections.length - 2);
      const f = t - i;
      const p = (k: number) => pts[Math.max(0, Math.min(sections.length - 1, k))].y;
      const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
      return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
    };
  };
  const [fx, fy, fw, fh, fz, fn] = [
    curve((s) => s.x), curve((s) => s.y), curve((s) => s.w), curve((s) => s.h), curve((s) => s.z ?? 0), curve((s) => s.n ?? 2),
  ];
  const rings = (sections.length - 1) * sub + 1;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let r = 0; r < rings; r++) {
    const t = (r / (rings - 1)) * (sections.length - 1);
    const w = Math.max(0.0005, fw(t)) / 2;
    const h = Math.max(0.0005, fh(t)) / 2;
    const e = 2 / fn(t);
    for (let a = 0; a < around; a++) {
      const th = (a / around) * Math.PI * 2;
      const c = Math.cos(th), s = Math.sin(th);
      pos.push(fx(t), fy(t) + Math.sign(s) * Math.abs(s) ** e * h, fz(t) + Math.sign(c) * Math.abs(c) ** e * w);
    }
  }
  for (let r = 0; r < rings - 1; r++)
    for (let a = 0; a < around; a++) {
      const b = (a + 1) % around;
      const [p, q, u, v] = [r * around + a, r * around + b, (r + 1) * around + a, (r + 1) * around + b];
      idx.push(p, u, q, q, u, v);
    }
  for (const [ring, flip] of [[0, false], [rings - 1, true]] as const) {
    const t = ring === 0 ? 0 : sections.length - 1;
    const centre = pos.length / 3;
    pos.push(fx(t), fy(t), fz(t));
    for (let a = 0; a < around; a++) {
      const p = ring * around + a, q = ring * around + ((a + 1) % around);
      if (flip) idx.push(centre, q, p);
      else idx.push(centre, p, q);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export type Motorcycle = {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  paint: THREE.MeshPhysicalMaterial;
  lamp: THREE.MeshStandardMaterial;
};

export function buildMotorcycle(colour: string): Motorcycle {
  const group = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: colour, metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#e9ecec", metalness: 1, roughness: 0.13 });
  const alloy = new THREE.MeshStandardMaterial({ color: "#b9bdbb", metalness: 0.85, roughness: 0.36 });
  const black = new THREE.MeshStandardMaterial({ color: "#17191a", metalness: 0.4, roughness: 0.45 });
  const rubber = new THREE.MeshStandardMaterial({ color: "#1b1c1c", roughness: 0.92 });
  const leather = new THREE.MeshStandardMaterial({ color: "#3b2418", roughness: 0.62 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e0b04a", metalness: 0.6, roughness: 0.35 });
  const red = new THREE.MeshStandardMaterial({ color: "#a31712", roughness: 0.25, emissive: "#5a0805", emissiveIntensity: 0.6 });
  const amber = new THREE.MeshStandardMaterial({ color: "#f08a1c", roughness: 0.3 });
  const lamp = new THREE.MeshStandardMaterial({ color: "#fffbe8", emissive: "#ffeeb0", emissiveIntensity: 0.9, roughness: 0.12 });

  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, r2 = r, parent: THREE.Object3D = group) => {
    const len = a.distanceTo(b);
    const mesh = add(new THREE.CylinderGeometry(r2, r, len, 20), m, parent);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.quaternion.setFromUnitVectors(v(0, 1), b.clone().sub(a).normalize());
    return mesh;
  };
  const tube = (pts: THREE.Vector3[], r: number, m: THREE.Material, seg = 48) =>
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4), seg, r, 14), m);
  const disc = (x: number, y: number, z: number, r: number, depth: number, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = add(new THREE.CylinderGeometry(r, r, depth, 40), m, parent);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);
    return mesh;
  };

  const F = v(0.7, 0.335); // front axle
  const R = v(-0.69, 0.33); // rear axle

  // ---- wheels -------------------------------------------------------------
  const wheels = [F, R].map((c, k) => {
    const w = new THREE.Group();
    w.position.copy(c);
    const outer = k === 0 ? 0.335 : 0.33;
    const fat = k === 0 ? 0.046 : 0.056;
    const tyre = add(new THREE.TorusGeometry(outer - fat, fat, 22, 72), rubber, w);
    tyre.scale.z = 1.08;
    // tread grooves
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.017, 0.006, fat * 1.25), black, 64);
    const o = new THREE.Object3D();
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      o.position.set(Math.cos(a) * (outer + 0.001), Math.sin(a) * (outer + 0.001), 0);
      o.rotation.set(0, i % 2 ? 0.25 : -0.25, a + Math.PI / 2, "ZYX");
      o.updateMatrix();
      blocks.setMatrixAt(i, o.matrix);
    }
    w.add(blocks);
    const rimR = outer - fat * 2 + 0.012;
    const rim = add(new THREE.TorusGeometry(rimR, 0.013, 14, 72), chrome, w);
    rim.scale.z = 2.3;
    const spokes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0019, 0.0019, 1, 6), chrome, 40);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const side = i % 2 ? 1 : -1;
      const lean = (i % 4 < 2 ? 1 : -1) * 0.34;
      const p = v(Math.cos(a + lean) * 0.05, Math.sin(a + lean) * 0.05, side * 0.042);
      const q = v(Math.cos(a) * rimR, Math.sin(a) * rimR, side * 0.006);
      o.position.copy(p).lerp(q, 0.5);
      o.quaternion.setFromUnitVectors(v(0, 1), q.clone().sub(p).normalize());
      o.scale.set(1, p.distanceTo(q), 1);
      o.updateMatrix();
      spokes.setMatrixAt(i, o.matrix);
    }
    w.add(spokes);
    disc(0, 0, 0, 0.034, 0.13, alloy, w);
    disc(0, 0, 0.046, 0.056, 0.012, alloy, w);
    disc(0, 0, -0.046, 0.056, 0.012, alloy, w);
    // brake disc on the visible side, with holes suggested by a ring
    const bd = disc(0, 0, k === 0 ? 0.074 : 0.07, k === 0 ? 0.148 : 0.128, 0.004, alloy, w);
    bd.material = new THREE.MeshStandardMaterial({ color: "#8f9492", metalness: 0.9, roughness: 0.3 });
    disc(0, 0, k === 0 ? 0.077 : 0.073, k === 0 ? 0.092 : 0.078, 0.005, black, w);
    group.add(w);
    return w;
  });

  // ---- mudguards ----------------------------------------------------------
  const guard = (c: THREE.Vector3, r: number, from: number, to: number, width: number) => {
    const steps = 56;
    const ring = 14;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = from + ((to - from) * i) / steps;
      for (let j = 0; j <= ring; j++) {
        const t = (j / ring) * Math.PI; // valanced cross-section
        const z = Math.cos(t) * width;
        const rr = r - 0.052 + Math.sin(t) ** 0.55 * 0.058;
        pos.push(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr, z);
      }
    }
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < ring; j++) {
        const p = i * (ring + 1) + j;
        idx.push(p, p + 1, p + ring + 1, p + 1, p + ring + 2, p + ring + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = paint;
    mat.side = THREE.DoubleSide;
    add(g, mat);
    // hand-painted style coach line
    for (const s of [1, -1]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = from + 0.03 + ((to - from - 0.06) * i) / 40;
        pts.push(v(c.x + Math.cos(a) * (r - 0.0195), c.y + Math.sin(a) * (r - 0.0195), s * width * 0.955));
      }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 70, 0.0021, 6), gold);
    }
  };
  guard(F, 0.385, 0.32, 2.72, 0.068);
  guard(R, 0.388, 0.34, 3.0, 0.082);
  for (const s of [1, -1]) {
    rod(v(F.x, F.y, s * 0.086), v(F.x - 0.3, F.y + 0.19, s * 0.07), 0.005, chrome);
    rod(v(F.x, F.y, s * 0.086), v(F.x + 0.31, F.y + 0.12, s * 0.07), 0.005, chrome);
  }

  // ---- frame --------------------------------------------------------------
  const head = v(0.43, 0.93);
  tube([head, v(0.2, 0.86), v(-0.1, 0.75), v(-0.35, 0.72)], 0.02, black);
  tube([v(0.42, 0.86), v(0.37, 0.6), v(0.31, 0.3), v(0.2, 0.215), v(-0.2, 0.215)], 0.017, black);
  for (const s of [1, -1]) {
    tube([v(-0.12, 0.72, s * 0.07), v(-0.24, 0.5, s * 0.09), v(-0.24, 0.24, s * 0.09)], 0.014, black);
    tube([v(-0.24, 0.33, s * 0.1), v(-0.45, 0.34, s * 0.115), v(R.x, R.y, s * 0.115)], 0.016, black);
    tube([v(-0.2, 0.72, s * 0.09), v(-0.5, 0.735, s * 0.115), v(-0.86, 0.76, s * 0.112)], 0.012, black);
    // twin rear shocks with springs
    const a = v(R.x + 0.02, R.y + 0.03, s * 0.135);
    const b = v(-0.52, 0.735, s * 0.128);
    rod(a, b, 0.011, chrome);
    rod(a.clone().lerp(b, 0.62), b, 0.026, black);
    const axis = b.clone().sub(a);
    const n1 = v(0, 0, 1), n2 = axis.clone().normalize().cross(n1);
    const spring: THREE.Vector3[] = [];
    for (let i = 0; i <= 180; i++) {
      const t = i / 180, th = t * Math.PI * 2 * 9;
      spring.push(a.clone().add(axis.clone().multiplyScalar(0.1 + t * 0.56)).addScaledVector(n1, Math.cos(th) * 0.027).addScaledVector(n2, Math.sin(th) * 0.027));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spring), 260, 0.0044, 7), chrome);
  }

  // ---- engine -------------------------------------------------------------
  add(loft([
    { x: -0.25, y: 0.36, w: 0.14, h: 0.12, n: 3 }, { x: -0.21, y: 0.36, w: 0.2, h: 0.2, n: 3.2 },
    { x: -0.05, y: 0.355, w: 0.22, h: 0.24, n: 3.4 }, { x: 0.14, y: 0.35, w: 0.22, h: 0.25, n: 3.2 },
    { x: 0.25, y: 0.345, w: 0.18, h: 0.18, n: 3 }, { x: 0.275, y: 0.345, w: 0.11, h: 0.1, n: 3 },
  ]), alloy);
  const cover = (x: number, y: number, r: number, z: number, d: number) => {
    const g = new THREE.LatheGeometry([[0, d], [r * 0.55, d], [r * 0.85, d * 0.82], [r, d * 0.3], [r, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 48);
    const m = add(g, chrome);
    m.rotation.x = z > 0 ? Math.PI / 2 : -Math.PI / 2;
    m.position.set(x, y, z);
    return m;
  };
  for (const s of [1, -1]) {
    cover(0.12, 0.35, 0.118, s * 0.108, 0.036);
    cover(-0.1, 0.37, 0.088, s * 0.108, 0.028);
    disc(0.12, 0.35, s * 0.147, 0.05, 0.006, alloy);
    disc(0.12, 0.35, s * 0.151, 0.03, 0.004, gold);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      disc(0.12 + Math.cos(a) * 0.094, 0.35 + Math.sin(a) * 0.094, s * 0.138, 0.0065, 0.012, black);
    }
  }
  const barrel = new THREE.Group();
  barrel.position.set(0.1, 0.47, 0);
  barrel.rotation.z = -0.07;
  group.add(barrel);
  const fin = (y: number, w: number, d: number, h: number, m: THREE.Material) => {
    const shape = new THREE.Shape();
    const [a, b, r] = [w / 2, d / 2, 0.035];
    shape.moveTo(-a + r, -b);
    shape.lineTo(a - r, -b); shape.quadraticCurveTo(a, -b, a, -b + r);
    shape.lineTo(a, b - r); shape.quadraticCurveTo(a, b, a - r, b);
    shape.lineTo(-a + r, b); shape.quadraticCurveTo(-a, b, -a, b - r);
    shape.lineTo(-a, -b + r); shape.quadraticCurveTo(-a, -b, -a + r, -b);
    const mesh = add(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 6 }), m, barrel);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
  };
  fin(0, 0.13, 0.13, 0.24, black);
  for (let i = 0; i < 9; i++) fin(0.012 + i * 0.0165, 0.2, 0.196, 0.006, alloy);
  for (let i = 0; i < 4; i++) fin(0.166 + i * 0.0165, 0.215, 0.205, 0.006, alloy);
  fin(0.232, 0.17, 0.16, 0.034, alloy);
  fin(0.262, 0.11, 0.1, 0.016, chrome);
  // pushrod-style cover, spark plug, intake and throttle body
  for (const s of [1, -1]) rod(v(0.055, 0.45, s * 0.098), v(0.075, 0.69, s * 0.088), 0.011, chrome);
  rod(v(0.02, 0.63), v(-0.13, 0.62), 0.028, black);
  add(loft([{ x: -0.1, y: 0.62, w: 0.08, h: 0.09, n: 3 }, { x: -0.16, y: 0.62, w: 0.09, h: 0.1, n: 3 }, { x: -0.2, y: 0.62, w: 0.06, h: 0.07 }]), alloy);

  // ---- exhaust (the side the visitor sees) ---------------------------------
  tube([v(0.18, 0.625, 0.05), v(0.29, 0.61, 0.085), v(0.345, 0.5, 0.115), v(0.32, 0.33, 0.135), v(0.2, 0.235, 0.15), v(-0.05, 0.225, 0.16), v(-0.2, 0.238, 0.165)], 0.0205, chrome, 90);
  add(loft([
    { x: -0.17, y: 0.236, z: 0.165, w: 0.045, h: 0.045 }, { x: -0.3, y: 0.25, z: 0.17, w: 0.078, h: 0.082 },
    { x: -0.42, y: 0.262, z: 0.173, w: 0.09, h: 0.094 }, { x: -0.72, y: 0.292, z: 0.178, w: 0.088, h: 0.092 },
    { x: -0.92, y: 0.312, z: 0.18, w: 0.056, h: 0.06 }, { x: -1.0, y: 0.32, z: 0.18, w: 0.044, h: 0.046 },
  ]), chrome);
  const tip = disc(-1.001, 0.32, 0.18, 0.018, 0.004, black);
  tip.rotation.set(0, 0, Math.PI / 2);

  // ---- tank ---------------------------------------------------------------
  add(loft([
    { x: -0.155, y: 0.815, w: 0.07, h: 0.06 }, { x: -0.13, y: 0.825, w: 0.155, h: 0.12, n: 2.4 },
    { x: -0.02, y: 0.862, w: 0.225, h: 0.2, n: 2.5 }, { x: 0.12, y: 0.893, w: 0.268, h: 0.24, n: 2.5 },
    { x: 0.26, y: 0.905, w: 0.262, h: 0.235, n: 2.4 }, { x: 0.36, y: 0.908, w: 0.2, h: 0.18, n: 2.2 },
    { x: 0.405, y: 0.905, w: 0.07, h: 0.06 },
  ], 56, 12), paint);
  const capMesh = add(new THREE.CylinderGeometry(0.028, 0.031, 0.02, 32), chrome);
  capMesh.position.set(0.17, 1.02, 0);
  capMesh.rotation.z = 0.05;
  for (const s of [1, -1]) {
    // rubber knee pad
    add(loft([
      { x: -0.095, y: 0.81, z: s * 0.09, w: 0.03, h: 0.02 }, { x: -0.05, y: 0.822, z: s * 0.1, w: 0.03, h: 0.085 },
      { x: 0.03, y: 0.838, z: s * 0.115, w: 0.03, h: 0.1 }, { x: 0.085, y: 0.85, z: s * 0.124, w: 0.024, h: 0.05 }, { x: 0.1, y: 0.852, z: s * 0.126, w: 0.01, h: 0.01 },
    ], 24, 6), rubber);
  }

  // ---- seat and side panels -------------------------------------------------
  add(loft([
    { x: -0.13, y: 0.815, w: 0.12, h: 0.05, n: 2.6 }, { x: -0.17, y: 0.815, w: 0.19, h: 0.085, n: 3 },
    { x: -0.3, y: 0.805, w: 0.27, h: 0.09, n: 3 }, { x: -0.42, y: 0.815, w: 0.27, h: 0.095, n: 3 }, { x: -0.47, y: 0.835, w: 0.22, h: 0.06, n: 2.6 },
  ], 44, 10), leather);
  add(loft([
    { x: -0.47, y: 0.855, w: 0.13, h: 0.05, n: 2.6 }, { x: -0.5, y: 0.86, w: 0.19, h: 0.085, n: 3 },
    { x: -0.66, y: 0.865, w: 0.2, h: 0.085, n: 3 }, { x: -0.8, y: 0.868, w: 0.17, h: 0.07, n: 3 }, { x: -0.84, y: 0.866, w: 0.09, h: 0.03, n: 2.4 },
  ], 44, 10), leather);
  for (const s of [1, -1]) {
    const panel = loft([
      { x: -0.4, y: 0.585, z: s * 0.105, w: 0.02, h: 0.02 }, { x: -0.385, y: 0.585, z: s * 0.11, w: 0.05, h: 0.12, n: 2.3 },
      { x: -0.28, y: 0.575, z: s * 0.118, w: 0.075, h: 0.205, n: 2.5 }, { x: -0.17, y: 0.57, z: s * 0.115, w: 0.06, h: 0.15, n: 2.3 },
      { x: -0.145, y: 0.57, z: s * 0.11, w: 0.02, h: 0.02 },
    ], 40, 10);
    add(panel, paint);
    const loop: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      loop.push(v(-0.275 + Math.cos(a) * 0.083, 0.576 + Math.sin(a) * 0.066, s * (0.1525 - Math.abs(Math.cos(a)) ** 3 * 0.006)));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop, true), 90, 0.0021, 6, true), gold);
  }

  // ---- front end --------------------------------------------------------------
  const steer = new THREE.Group();
  group.add(steer);
  const up = v(0.7 - 0.27, 0.335 + 0.62).sub(F).normalize();
  for (const s of [1, -1]) {
    const z = s * 0.092;
    const base = v(F.x, F.y, z);
    rod(base.clone().addScaledVector(up, -0.02), base.clone().addScaledVector(up, 0.27), 0.0245, alloy, 0.0225, steer);
    rod(base.clone().addScaledVector(up, 0.25), base.clone().addScaledVector(up, 0.44), 0.0165, chrome, 0.0165, steer);
    rod(base.clone().addScaledVector(up, 0.41), base.clone().addScaledVector(up, 0.68), 0.027, paint, 0.029, steer);
    // indicators
    const ind = add(new THREE.SphereGeometry(0.024, 20, 14), amber, steer);
    ind.scale.x = 0.8;
    ind.position.set(0.52, 0.845, s * 0.165);
    rod(v(0.49, 0.845, s * 0.1), v(0.505, 0.845, s * 0.15), 0.006, chrome, 0.006, steer);
  }
  add(loft([
    { x: 0.37, y: 0.962, w: 0.12, h: 0.07 }, { x: 0.41, y: 0.95, w: 0.2, h: 0.15, n: 2.2 }, { x: 0.47, y: 0.935, w: 0.205, h: 0.19 }, { x: 0.54, y: 0.925, w: 0.196, h: 0.196 },
  ], 48, 10), paint, steer);
  const bezel = add(new THREE.TorusGeometry(0.096, 0.0095, 16, 60), chrome, steer);
  bezel.rotation.y = Math.PI / 2;
  bezel.position.set(0.543, 0.925, 0);
  const lens = add(new THREE.SphereGeometry(0.094, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), lamp, steer);
  lens.scale.y = 0.26;
  lens.rotation.z = -Math.PI / 2;
  lens.position.set(0.543, 0.925, 0);
  // little hood over the lamp
  const hood = add(new THREE.CylinderGeometry(0.106, 0.104, 0.055, 40, 1, true, -0.95 + Math.PI / 2, 1.9), paint, steer);
  hood.rotation.z = Math.PI / 2;
  hood.position.set(0.56, 0.927, 0);
  const speedo = add(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 32), chrome, steer);
  speedo.position.set(0.415, 1.03, 0);
  speedo.rotation.z = 0.35;

  // handlebar, grips, levers and mirrors
  const bar = new THREE.CatmullRomCurve3([
    v(0.27, 1.07, -0.37), v(0.32, 1.085, -0.25), v(0.4, 1.075, -0.13), v(0.42, 1.035, -0.05), v(0.42, 1.035, 0.05), v(0.4, 1.075, 0.13), v(0.32, 1.085, 0.25), v(0.27, 1.07, 0.37),
  ]);
  add(new THREE.TubeGeometry(bar, 80, 0.0115, 14), chrome, steer);
  for (const s of [1, -1]) {
    rod(v(0.318, 1.0845, s * 0.255), v(0.268, 1.07, s * 0.375), 0.0175, rubber, 0.0175, steer);
    rod(v(0.35, 1.083, s * 0.2), v(0.375, 1.06, s * 0.345), 0.0048, chrome, 0.0048, steer);
    rod(v(0.345, 1.09, s * 0.205), v(0.31, 1.25, s * 0.265), 0.0046, chrome, 0.0046, steer);
    const mirror = add(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 40), chrome, steer);
    mirror.position.set(0.31, 1.292, s * 0.275);
    mirror.rotation.z = Math.PI / 2;
    mirror.rotation.y = s * 0.18;
  }

  // ---- rear end, pegs, stand -----------------------------------------------
  add(loft([{ x: -1.0, y: 0.63, w: 0.07, h: 0.08 }, { x: -1.03, y: 0.632, w: 0.085, h: 0.095, n: 2.4 }, { x: -1.075, y: 0.634, w: 0.075, h: 0.085, n: 2.4 }, { x: -1.085, y: 0.634, w: 0.03, h: 0.03 }]), red);
  for (const s of [1, -1]) {
    const ind = add(new THREE.SphereGeometry(0.023, 20, 14), amber);
    ind.position.set(-0.985, 0.7, s * 0.15);
    rod(v(-0.97, 0.7, s * 0.06), v(-0.98, 0.7, s * 0.14), 0.006, chrome);
    rod(v(0.03, 0.29, s * 0.12), v(0.03, 0.3, s * 0.25), 0.0135, rubber);
    rod(v(-0.4, 0.4, s * 0.12), v(-0.42, 0.41, s * 0.23), 0.011, rubber);
  }
  tube([v(-0.84, 0.77, 0.11), v(-0.96, 0.84, 0.085), v(-0.98, 0.85, 0), v(-0.96, 0.84, -0.085), v(-0.84, 0.77, -0.11)], 0.009, chrome);
  rod(v(-0.08, 0.24, -0.1), v(-0.02, 0.01, -0.27), 0.0105, black);
  rod(v(-0.02, 0.008, -0.27), v(0.05, 0.008, -0.29), 0.012, black);

  return { group, wheels, paint, lamp };
}
