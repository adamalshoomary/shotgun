// Small tools the other files share: numbers, noise, shapes and painted textures.
import * as THREE from "three";

export const C = (h) => new THREE.Color(h);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
export const sstep = (a, b, x) => smooth(clamp((x - a) / (b - a)));

// ---------------------------------------------------------------- noise
export const hash = (x, z = 0) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  const u = smooth(xf), v = smooth(zf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, z) => noise(x, z) * .53 + noise(x * 2.03 + 11.5, z * 2.03 - 4.2) * .27 + noise(x * 4.1 - 7.3, z * 4.1 + 2.9) * .13 + noise(x * 8.3, z * 8.3) * .07;
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- shapes
// A box with rounded edges. The corners get their own rows of points, so a small radius still reads as round.
export function rbox(w, h, d, r, m = 2) {
  r = Math.max(.0005, Math.min(r, w / 2, h / 2, d / 2));
  const n = 2 * m + 1, g = new THREE.BoxGeometry(w, h, d, n, n, n);
  const p = g.attributes.position, nor = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  const v = [0, 0, 0], c = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i);
    let len = 0;
    for (let a = 0; a < 3; a++) {
      const k = Math.round((v[a] + H[a]) / (2 * H[a]) * n);
      const off = k <= m ? -H[a] + r - r * Math.tan((m - k) / m * Math.PI / 4) : H[a] - r + r * Math.tan((k - m - 1) / m * Math.PI / 4);
      c[a] = clamp(off, -H[a] + r, H[a] - r); v[a] = off - c[a]; len += v[a] * v[a];
    }
    len = Math.sqrt(len) || 1;
    p.setXYZ(i, c[0] + v[0] / len * r, c[1] + v[1] / len * r, c[2] + v[2] / len * r);
    nor.setXYZ(i, v[0] / len, v[1] / len, v[2] / len);
  }
  g.computeBoundingSphere();
  return g;
}

// Smooth the shading across faces that meet at less than `deg`, and keep harder edges hard.
export function crease(g, deg = 42) {
  if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, n = p.count, cosT = Math.cos(deg * Math.PI / 180);
  const face = new Float32Array(n * 3), a = V(), b = V(), c = V(), ab = V(), ac = V();
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    ab.subVectors(b, a); ac.subVectors(c, a); ab.cross(ac);       // length carries the face area, so big faces count for more
    for (let k = 0; k < 3; k++) { face[(i + k) * 3] = ab.x; face[(i + k) * 3 + 1] = ab.y; face[(i + k) * 3 + 2] = ab.z; }
  }
  const buckets = new Map();
  for (let i = 0; i < n; i++) {
    const key = Math.round(p.getX(i) * 2e4) + "," + Math.round(p.getY(i) * 2e4) + "," + Math.round(p.getZ(i) * 2e4);
    let l = buckets.get(key); if (!l) buckets.set(key, l = []); l.push(i);
  }
  const out = new Float32Array(n * 3), fi = V(), fj = V(), sum = V();
  for (const l of buckets.values()) for (const i of l) {
    fi.set(face[i * 3], face[i * 3 + 1], face[i * 3 + 2]); const li = fi.length() || 1; sum.set(0, 0, 0);
    for (const j of l) { fj.set(face[j * 3], face[j * 3 + 1], face[j * 3 + 2]); const lj = fj.length() || 1; if (fi.dot(fj) / (li * lj) >= cosT) sum.add(fj); }
    sum.normalize(); out[i * 3] = sum.x; out[i * 3 + 1] = sum.y; out[i * 3 + 2] = sum.z;
  }
  g.setAttribute("normal", new THREE.BufferAttribute(out, 3));
  return g;
}

// An outline with rounded corners. Points are [a, b] or [a, b, radius].
export function outline(pts, r = 0) {
  const n = pts.length, sh = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
    const rr = Math.min(p1[2] ?? r, l1 * .49, l2 * .49);
    const ax = p1[0] + v1[0] / l1 * rr, ay = p1[1] + v1[1] / l1 * rr, bx = p1[0] + v2[0] / l2 * rr, by = p1[1] + v2[1] / l2 * rr;
    if (i === 0) sh.moveTo(ax, ay); else sh.lineTo(ax, ay);
    if (rr > 0) sh.quadraticCurveTo(p1[0], p1[1], bx, by);
  }
  sh.closePath();
  return sh;
}

// Push an outline through the car. `plane` says which way the outline faces:
//   "side":  points are [z, y], pushed across the car from x1 down to x0
//   "front": points are [x, y], pushed from z0 back to z1
//   "top":   points are [x, -z], pushed from y0 up to y1
const BASIS = {
  side: new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0)),
  front: new THREE.Matrix4(),
  top: new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)),
};
export function slab(pts, from, to, plane = "side", { r = 0, bevel = 0, curve = 6, holes } = {}) {
  const sh = pts instanceof THREE.Shape ? pts : outline(pts, r);
  if (holes) for (const h of holes) sh.holes.push(new THREE.Path(outline(h, r).getPoints(curve)));
  const depth = Math.abs(to - from);
  let g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(1e-4, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, bevel);
  g.applyMatrix4(BASIS[plane]);
  if (plane === "side") g.translate(Math.max(from, to), 0, 0);
  else if (plane === "front") g.translate(0, 0, Math.min(from, to));
  else g.translate(0, Math.min(from, to), 0);
  g = crease(g, 40);
  g.computeBoundingSphere();
  return g;
}

// A cross-section carried along a path. The section's points go anticlockwise.
export const rrect = (w, h, r, n = 3) => {
  const out = [], cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [cx, cy, q] of cs) for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return out;
};
export const ring = (r, n = 10, ry = r) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * ry]);
export function sweep(pts, sect, { up = [0, 1, 0], closed = false, segs, tension = .5, scale, twist } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => p.isVector3 ? p : V(...p)), closed, "catmullrom", tension);
  const N = segs || Math.max(6, pts.length * 5), M = sect.length, rings = closed ? N : N + 1;
  const pos = [], idx = [], T = V(), S = V(), U = V(), P = V(), upv = V(...up);
  for (let i = 0; i < rings; i++) {
    const t = i / N; curve.getPoint(t, P); curve.getTangent(t, T);
    S.crossVectors(T, upv).normalize(); U.crossVectors(S, T).normalize();
    const k = scale ? scale(t) : 1, tw = twist ? twist(t) : 0, ct = Math.cos(tw), st = Math.sin(tw);
    for (let j = 0; j < M; j++) {
      const a = (sect[j][0] * ct - sect[j][1] * st) * k, b = (sect[j][0] * st + sect[j][1] * ct) * k;
      pos.push(P.x + S.x * a + U.x * b, P.y + S.y * a + U.y * b, P.z + S.z * a + U.z * b);
    }
  }
  for (let i = 0; i < N; i++) {
    const a = i * M, b = ((i + 1) % rings) * M;
    for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; idx.push(a + j, b + j, b + j2, a + j, b + j2, a + j2); }
  }
  if (!closed) {                                      // flat ends, with their own points so the edge stays crisp
    for (const [ringAt, flip] of [[0, false], [N, true]]) {
      const base = pos.length / 3, o = ringAt * M;
      let cx = 0, cy = 0, cz = 0;
      for (let j = 0; j < M; j++) { pos.push(pos[(o + j) * 3], pos[(o + j) * 3 + 1], pos[(o + j) * 3 + 2]); cx += pos[(o + j) * 3]; cy += pos[(o + j) * 3 + 1]; cz += pos[(o + j) * 3 + 2]; }
      pos.push(cx / M, cy / M, cz / M);
      for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; if (flip) idx.push(base + M, base + j2, base + j); else idx.push(base + M, base + j, base + j2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
export const tube = (pts, r, o = {}) => sweep(pts, ring(r, o.sides || 8), o);

// A flat strap along a path, such as a seat belt. `face` is roughly the way its flat side looks.
export function strap(pts, width, face = [0, 0, 1], thick = .004) {
  return sweep(pts, rrect(width, thick, thick * .45, 1), { up: face, segs: pts.length * 6 });
}

export function merge(list) {                          // join shapes into one
  let n = 0; const parts = list.map((g) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const q of parts) { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (q.attributes.uv) uv.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count; }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}
// Join every fixed part that shares a paint into one shape, so the car takes a few dozen draws.
// A group marked `live` moves on its own and is joined inside itself. A part marked `keep` is left alone.
export function bake(root) {
  const bins = new Map();
  const walk = (o, m) => {
    for (const c of [...o.children]) {
      c.updateMatrix(); const cm = new THREE.Matrix4().multiplyMatrices(m, c.matrix);
      if (c.userData.live) { bake(c); continue; }
      if (!c.isMesh) { walk(c, cm); continue; }
      if (c.userData.keep || c.children.length || !c.material.userData || !c.material.userData.shared) continue;
      const key = c.material.uuid + (c.castShadow ? "c" : "-");
      let b = bins.get(key); if (!b) bins.set(key, b = { mat: c.material, cast: c.castShadow, parts: [] });
      const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(cm); b.parts.push(g); o.remove(c);
    }
  };
  walk(root, new THREE.Matrix4());
  for (const b of bins.values()) { const mesh = new THREE.Mesh(merge(b.parts), b.mat); mesh.castShadow = b.cast; mesh.receiveShadow = true; mesh.userData.keep = true; root.add(mesh); }
}

// ---------------------------------------------------------------- painted textures
export function paint(w, h, draw, { srgb = true, repeat, aniso = 4, mips = true } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = aniso; t.generateMipmaps = mips; if (!mips) t.minFilter = THREE.LinearFilter;
  return t;
}
// Specks that wrap at the edges, so the texture tiles.
export function speckle(g, w, h, count, rnd, pick, size = [1, 2.2]) {
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * h, s = size[0] + rnd() * (size[1] - size[0]);
    g.fillStyle = pick(rnd);
    for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) g.fillRect(x + ox, y + oy, s, s);
  }
}

// ---------------------------------------------------------------- GLSL the shaders share
export const GLSL_NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s / .9375; }
`;
