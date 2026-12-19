// The day outside the car: a low sun, a road that bends and rolls, fields, trees, fences and signs.
// The land is built in strips of 40 metres. A strip the car has passed is rebuilt ahead of it.
import * as THREE from "three";
import { C, V, TAU, clamp, lerp, sstep, hash, noise, fbm, mulberry, paint, speckle, GLSL_NOISE } from "./util.js";

export const L = 40, AHEAD = 14, BEHIND = 2, COUNT = AHEAD + BEHIND;
export const LANE = -1.65;                                   // we keep left
const AZ = .9, EL = .157;                                    // the sun: 52 degrees to the left, 9 degrees up
export const SUN = V(-Math.sin(AZ) * Math.cos(EL), Math.sin(EL), -Math.cos(AZ) * Math.cos(EL));

// ---------------------------------------------------------------- the road's line through the land
const BEND = [[20, .0061, 1.3], [8, .0163, .4], [3, .037, 2.1]], RISE = [[2.4, .0097, 2], [1, .0231, .7]];
const wave = (T, s) => { let v = 0; for (const [a, k, p] of T) v += a * Math.sin(s * k + p); return v; };
const wave1 = (T, s) => { let v = 0; for (const [a, k, p] of T) v += a * k * Math.cos(s * k + p); return v; };
const wave2 = (T, s) => { let v = 0; for (const [a, k, p] of T) v -= a * k * k * Math.sin(s * k + p); return v; };
export const roadX = (s) => wave(BEND, s), roadDX = (s) => wave1(BEND, s), roadDDX = (s) => wave2(BEND, s);
export const roadY = (s) => wave(RISE, s), roadDY = (s) => wave1(RISE, s);

// Height of the land, u metres to the side of the road's centre line.
export function ground(u, s) {
  const a = Math.abs(u), base = roadY(s);
  if (a <= 3.5) return base;
  const x = roadX(s) + u;
  const drain = -.42 * Math.sin(Math.PI * clamp((a - 4.3) / 4.4));
  const rise = sstep(7, 70, a), far = sstep(60, 250, a);
  const hills = (fbm(x * .011, s * .011) - .42) * 16 * rise + (fbm(x * .0042 + 5.1, s * .0042 - 2.2) - .3) * 70 * far * far;
  return base * (1 - sstep(20, 160, a) * .7) + drain * (1 - rise) + hills + (noise(x * .31, s * .31) - .5) * .16 * sstep(3.5, 7.5, a);
}
const groundAt = (x, s) => ground(x - roadX(s), s);
const avenue = (s) => sstep(.5, .72, noise(s * .0042, 7.7));   // stretches where trees line the road

// ---------------------------------------------------------------- air: one haze for everything outside
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b);
export const AIR = {
  uSunDir: { value: SUN }, uSunCol: { value: lin(1, .7, .4) },
  uFogA: { value: lin(.86, .68, .5) }, uFogSun: { value: lin(2.3, 1.5, .78) }, uFogK: { value: .0034 }, uTime: { value: 0 },
};
const FOG_F = `{
  float fd = length(vWDir); vec3 fdir = vWDir / max(fd, 1e-4);
  float ff = 1. - exp(-pow(fd * uFogK, 1.5));
  float fs = pow(max(dot(fdir, uSunDir), 0.), 8.);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uFogA, uFogSun, fs), ff);
}`;
export function hazy(mat, key, extra) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, AIR);
    sh.vertexShader = sh.vertexShader.replace("#include <fog_pars_vertex>", "varying vec3 vWDir;").replace("#include <fog_vertex>", "vWDir = mvPosition.xyz * mat3(viewMatrix);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <fog_pars_fragment>", "varying vec3 vWDir;\nuniform vec3 uSunDir, uSunCol, uFogA, uFogSun; uniform float uFogK, uTime;").replace("#include <fog_fragment>", FOG_F);
    if (extra) extra(sh);
  };
  mat.customProgramCacheKey = () => "hazy-" + key;
  return mat;
}
const UNFLIP = ["#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal = normalize(vNormal);"];

// ---------------------------------------------------------------- sky: gradient, sun, painted clouds, far ranges
function makeSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: AIR,
    vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `
      precision highp float;
      uniform vec3 uSunDir, uSunCol, uFogA, uFogSun; uniform float uTime; varying vec3 vDir;
      ${GLSL_NOISE}
      float cloud(vec2 p){ return fbm(p * 1.15 + fbm(p * .55 + 3.7) * .9); }
      float ridge(vec2 q, float f, float seed){ return vn(q * f + seed) * .62 + vn(q * f * 2.7 + seed * 1.7) * .27 + vn(q * f * 7.1 + seed) * .11; }
      void main(){
        vec3 d = normalize(vDir);
        float mu = max(dot(d, uSunDir), 0.), h = max(d.y, 0.);
        vec3 hor = mix(uFogA, uFogSun, pow(mu, 8.));
        vec3 c = mix(hor, vec3(.50, .64, .86), pow(smoothstep(0., .3, h), .75));
        c = mix(c, vec3(.15, .33, .74), smoothstep(.1, .9, h));
        c += uSunCol * (pow(mu, 22.) * .16 + pow(mu, 180.) * .5);
        float cover = 0.;
        if (d.y > .012) {
          vec2 p = d.xz / (d.y + .14) * 1.05 + vec2(uTime * .0035, uTime * .0012);
          float n = cloud(p), dens = smoothstep(.47, .72, n);
          float n2 = cloud(p + normalize(uSunDir.xz) * .12);
          float lit = clamp((n - n2) * 5. + .5, 0., 1.);
          vec3 dark = mix(vec3(.46, .42, .55), hor, .4), bright = vec3(1.3, 1.08, .9) + uSunCol * pow(mu, 3.) * .5;
          vec3 cc = mix(dark, bright, lit) + uSunCol * pow(mu, 10.) * .5 * (1. - dens * .6);
          float fade = smoothstep(.012, .13, d.y);
          cover = dens * fade;
          c = mix(c, cc, cover * .93);
          float wisp = smoothstep(.56, .92, fbm(p * vec2(.3, 1.5) + 31.)) * .32;
          c = mix(c, bright, wisp * fade * (1. - dens));
        }
        c += uSunCol * 30. * smoothstep(.99962, .99986, dot(d, uSunDir)) * (1. - cover * .8);
        // three ranges of far hills, paler with distance
        float az = atan(d.x, -d.z), te = d.y / max(length(d.xz), 1e-4);
        vec2 q = vec2(cos(az), sin(az));
        float r1 = .022 + .075 * ridge(q, 1.7, 7.), r2 = .004 + .062 * ridge(q, 3.1, 19.), r3 = -.012 + .05 * ridge(q, 5.3, 41.) + .003 * vn(q * 90.);
        vec3 glow = uSunCol * pow(mu, 6.) * .35;
        c = mix(c, mix(vec3(.30, .38, .58), hor, .74) + glow * .5, smoothstep(r1 + .0012, r1 - .0012, te));
        c = mix(c, mix(vec3(.24, .34, .40), hor, .58) + glow * .3, smoothstep(r2 + .0012, r2 - .0012, te));
        c = mix(c, mix(vec3(.26, .31, .15), hor, .42) + glow * .15, smoothstep(r3 + .0012, r3 - .0012, te));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

// ---------------------------------------------------------------- materials for the land
const PAL = ["#d6b257", "#86a94f", "#dcc68c", "#5f8f47", "#e6cb3d", "#8aa04a", "#b79f78"].map(C);
const LAND = `
vec3 land(vec3 t, float dist){
  float x = t.x, s = t.y, u = abs(t.z);
  vec2 q = mat2(.94, -.34, .34, .94) * vec2(x, s) / 95.;
  vec2 ip = floor(q), fp = fract(q), id = ip; float d1 = 9., d2 = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), o = vec2(h21(ip + g), h21(ip + g + 7.7)) * .7 + .15;
    vec2 dv = abs(g + o - fp); float dd = max(dv.x, dv.y);
    if (dd < d1) { d2 = d1; d1 = dd; id = ip + g; } else if (dd < d2) d2 = dd;
  }
  float k = h21(id + 3.1);
  vec3 col = k < .26 ? uPal[0] : k < .48 ? uPal[1] : k < .66 ? uPal[2] : k < .86 ? uPal[3] : uPal[4];
  float ang = floor(h21(id + 9.4) * 4.) * .7854 + .35;
  float rows = sin(dot(vec2(x, s), vec2(cos(ang), sin(ang))) * 2.1);
  col *= 1. + rows * .1 * exp(-dist / 110.);
  col *= .84 + .3 * fbm(vec2(x, s) * .045);
  col = mix(col, uPal[5] * .5, smoothstep(.07, 0., d2 - d1) * .6);
  col = mix(mix(uPal[5], uPal[0], fbm(vec2(x, s) * .21) * .85), col, smoothstep(8.5, 12., u));
  float rag = (vn(vec2(s * .35, x * .35)) - .5) * 1.1;
  return mix(col, uPal[6] * (.84 + .32 * vn(vec2(x, s) * 2.3)), smoothstep(5.1 + rag, 4.2 + rag, u));
}`;
const SHADE_V = ["#include <begin_vertex>", "#include <begin_vertex>\n vShade = aShade;"];
const SHADE_F = ["#include <aomap_fragment>", "reflectedLight.directDiffuse *= vShade; reflectedLight.indirectDiffuse *= .72 + .28 * vShade;"];
const landMat = hazy(new THREE.MeshLambertMaterial(), "land", (sh) => {
  sh.uniforms.uPal = { value: PAL };
  sh.vertexShader = "attribute vec2 aSU; attribute float aShade; varying vec3 vT; varying float vShade;\n" + sh.vertexShader.replace(SHADE_V[0], SHADE_V[1] + " vT = vec3(position.x, aSU);");
  sh.fragmentShader = "varying vec3 vT; varying float vShade; uniform vec3 uPal[7];\n" + GLSL_NOISE + LAND + "\n" + sh.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb = land(vT, length(vWDir));").replace(SHADE_F[0], SHADE_F[1]);
});

function roadTexture(aniso) {
  return paint(512, 1024, (g, w, h) => {                       // 7 metres across, 12 metres along
    const rnd = mulberry(5), m = w / 7;
    g.fillStyle = "#59544f"; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 26000, rnd, (r) => { const v = 60 + r() * 70; return `rgba(${v + 8},${v + 4},${v},.5)`; });
    for (const lane of [-1.65, 1.65]) for (const o of [-.78, .78]) {        // where the tyres run
      const x = (3.5 + lane + o) * m, gr = g.createLinearGradient(x - 26, 0, x + 26, 0);
      gr.addColorStop(0, "rgba(40,36,34,0)"); gr.addColorStop(.5, "rgba(40,36,34,.26)"); gr.addColorStop(1, "rgba(40,36,34,0)");
      g.fillStyle = gr; g.fillRect(x - 26, 0, 52, h);
    }
    for (const side of [-1, 1]) {                                            // the tar thins out into gravel
      const x0 = (3.5 + side * 3.28) * m, gr = g.createLinearGradient(x0, 0, x0 + side * .22 * m, 0);
      gr.addColorStop(0, "rgba(160,140,108,0)"); gr.addColorStop(1, "rgba(160,140,108,1)");
      g.fillStyle = gr; g.fillRect(Math.min(x0, x0 + side * .24 * m), 0, .24 * m, h);
    }
    g.fillStyle = "rgba(244,236,214,.9)";
    for (const side of [-1, 1]) g.fillRect((3.5 + side * 3.02) * m - .06 * m, 0, .12 * m, h);
    g.fillRect(3.5 * m - .06 * m, 0, .12 * m, h * .25);                      // a 3 metre dash, then 9 metres clear
    speckle(g, w, h, 5000, rnd, () => "rgba(86,81,76,.55)", [1, 3]);         // paint worn by tyres
  }, { repeat: [1, 1], aniso });
}

// ---------------------------------------------------------------- one strip of land
const USIDE = [3.5, 4, 4.6, 5.4, 6.4, 7.5, 8.8, 10.2, 12, 14.5, 17.5, 21, 26, 32, 40, 50, 62, 78, 98, 122, 150, 185, 225, 270];
const UCOL = [...USIDE.map((u) => -u).reverse(), ...USIDE], TR = 16, RCOL = [-3.5, -2.33, -1.17, 0, 1.17, 2.33, 3.5], RR = 32;
const GRASS = 2600, FLOWERS = 110, CROWNS = 150, CYL = 76, BOX = 14, LINES = 130;
const SH_K = 1 / Math.tan(EL), A_X = Math.sin(AZ), A_S = -Math.cos(AZ), STRETCH = 1 / Math.sin(EL);

const treeCache = new Map();
function treesOf(i) {
  let t = treeCache.get(i); if (t) return t;
  t = []; const S0 = i * L, rnd = mulberry(i * 7919 + 17);
  const add = (u, s, h, r, kind) => t.push({ u, s, x: roadX(s) + u, y: ground(u, s) - .2, h, r, kind, tone: rnd(), turn: rnd() * TAU });
  const av = avenue(S0 + L / 2);
  for (let k = 0; k < 4; k++) for (const side of [-1, 1]) {
    if (rnd() < .08 + .85 * av) add(side * (10.6 + rnd() * 2.4), S0 + k * 10 + rnd() * 6, 7.5 + rnd() * 3.5, 2.7 + rnd() * 1.1, rnd() < .82 ? 0 : 1);
    if (side < 0 && rnd() < .75 * av) add(-(20 + rnd() * 7), S0 + k * 10 + 4 + rnd() * 5, 8.5 + rnd() * 4, 3.1 + rnd() * 1.3, 0);
  }
  if (rnd() < .45) {                                                         // a windbreak running away from the road
    const side = rnd() < .5 ? -1 : 1, s = S0 + rnd() * L, n = 5 + Math.floor(rnd() * 6), tall = rnd() < .55;
    for (let k = 0; k < n; k++) add(side * (17 + k * (tall ? 6.5 : 10) + rnd() * 2), s + (rnd() - .5) * 3, tall ? 11 + rnd() * 4 : 6 + rnd() * 3, tall ? 1.5 + rnd() * .3 : 2.4 + rnd(), tall ? 1 : 0);
  }
  for (let k = 2 + Math.floor(rnd() * 3); k > 0; k--) add((rnd() < .5 ? -1 : 1) * (24 + rnd() * 120), S0 + rnd() * L, 7 + rnd() * 5, 3 + rnd() * 1.6, 0);
  for (let k = 0; k < 3; k++) add((rnd() < .5 ? -1 : 1) * (150 + rnd() * 100), S0 + rnd() * L, 9 + rnd() * 6, 4 + rnd() * 2.5, 2);
  treeCache.set(i, t); if (treeCache.size > 80) treeCache.delete(treeCache.keys().next().value);
  return t;
}
function shadeTrees(i) { const out = []; for (let k = i - 1; k <= i + 2; k++) for (const t of treesOf(k)) if (t.u < -6 && t.u > -72) out.push(t); return out; }
// How much sun reaches a point on the ground: 1 in the open, less in the long shadow of a tree.
function sunAt(x, s, list) {
  let lit = 1;
  for (let i = 0; i < list.length; i++) {
    const t = list[i], hc = t.h - t.r, dx = x - (t.x + A_X * SH_K * hc), ds = s - (t.s + A_S * SH_K * hc);
    const al = (dx * A_X + ds * A_S) / (t.r * STRETCH), ac = (dx * A_S - ds * A_X) / t.r, e = al * al + ac * ac;
    if (e < 1.7) lit *= 1 - .74 * sstep(1.7, .5, e);
  }
  return lit;
}

const SIGN_GAP = 30, SIGN_EVERY = 960, SIGN_FIRST = 150;
const SIGN_TEXT = [["YOUR", "AGENT"], ["INTERVIEWS", "YOU,"], ["PLANS THE", "PROJECT,"], ["AND", "PROVES"], ["EVERY ITEM", "DONE."], null];

export function createWorld(renderer) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(C("#c6d9ff"), C("#927f4f"), 1.25));
  const sun = new THREE.DirectionalLight(C("#ffc98a"), 6.2); sun.position.copy(SUN).multiplyScalar(100); scene.add(sun);
  const sky = makeSky(); scene.add(sky);
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const roadMat = hazy(new THREE.MeshLambertMaterial({ map: roadTexture(aniso) }), "road", (sh) => {
    sh.vertexShader = "attribute float aShade; varying float vShade;\n" + sh.vertexShader.replace(SHADE_V[0], SHADE_V[1]);
    sh.fragmentShader = "varying float vShade;\n" + sh.fragmentShader.replace(SHADE_F[0], SHADE_F[1]);
  });

  // Grass: thin blades that bend in the wind and glow when the sun is behind them.
  const blade = new THREE.BufferGeometry();
  blade.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.34, .5, 0, .34, .5, 0, 0, 1, 0], 3));
  blade.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, .2, 0, 1, .2, 0, 1, .2, 0, 1, .2, 0, 1, .2], 3));
  blade.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
  const grassMat = hazy(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), "grass", (sh) => {
    sh.vertexShader = "uniform float uTime; varying float vTip;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vec4 ip = instanceMatrix[3];
      float w = sin(uTime * 1.7 + ip.x * .35 + ip.z * .22) * .5 + sin(uTime * 3.1 + ip.z * .9) * .2;
      float bend = position.y * position.y;
      transformed.x += w * (.6 + .4 * sin(uTime * .5 + ip.z * .05)) * bend * .55;
      transformed.z += (.5 + w * .3) * bend * .3;
      transformed.y *= smoothstep(200., 135., distance((modelMatrix * ip).xyz, cameraPosition));
      vTip = position.y;`);
    sh.fragmentShader = "varying float vTip;\n" + sh.fragmentShader.replace(UNFLIP[0], UNFLIP[1]).replace("#include <color_fragment>", `#include <color_fragment>
      diffuseColor.rgb *= mix(.62, 1.18, vTip);
      totalEmissiveRadiance += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(vWDir), uSunDir), 0.), 3.) * vTip * 2.2;`);
  });
  const dot = paint(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, "#fff"); r.addColorStop(.6, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, { srgb: false });
  const flowerMat = hazy(new THREE.PointsMaterial({ size: .14, vertexColors: true, map: dot, alphaTest: .4, transparent: false }), "flower");

  // Trees: a few soft lumps each, warm on the sunny side and dark underneath.
  const lump = (() => {
    const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + (noise(v.x * 1.7 + 3, v.y * 1.7 + v.z * 1.3) - .5) * .3 + (noise(v.z * 3.1, v.x * 3.1 + v.y * 2.3) - .5) * .1;
      v.multiplyScalar(k); if (v.y < 0) v.y *= .72;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const n = g.attributes.normal;                                           // close the seam the sphere leaves down one side
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, lerp(n.getX(i), v.x, .8), lerp(n.getY(i), v.y, .8), lerp(n.getZ(i), v.z, .8)); }
    return g;
  })();
  const crownMat = hazy(new THREE.MeshLambertMaterial(), "crown", (sh) => {
    sh.vertexShader = "uniform float uTime; varying float vUp;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vec4 ip = instanceMatrix[3];
      transformed.x += sin(uTime * 1.1 + ip.x * .7 + ip.z * .3) * .035 * (position.y + 1.);
      vUp = position.y;`);
    sh.fragmentShader = "varying float vUp;\n" + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      diffuseColor.rgb *= mix(.5, 1.1, smoothstep(-.8, .7, vUp));
      float rim = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.);
      totalEmissiveRadiance += diffuseColor.rgb * uSunCol * pow(max(dot(normalize(vWDir), uSunDir), 0.), 2.) * rim * 3.;`);
  });
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 7); cylGeo.translate(0, .5, 0);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, .5, 0);
  const woodMat = hazy(new THREE.MeshLambertMaterial(), "wood");
  const wireMat = hazy(new THREE.LineBasicMaterial({ color: C("#4a4238") }), "wire");

  // The roadside signs that say what shotgun does, one line at a time.
  const signs = SIGN_TEXT.map((lines, n) => {
    const tex = paint(580, 250, (g, w, h) => {
      const rnd = mulberry(40 + n);
      g.fillStyle = "#f3e7cc"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += h / 5) { g.fillStyle = `rgba(120,96,60,${.05 + rnd() * .06})`; g.fillRect(0, y, w, 2); }
      speckle(g, w, h, 900, rnd, () => "rgba(120,96,60,.1)", [1, 3]);
      g.strokeStyle = "#2c6a4b"; g.lineWidth = 7; g.strokeRect(13, 13, w - 26, h - 26);
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      if (lines) {
        g.fillStyle = "#245b40";
        let size = 104; g.font = `800 ${size}px Fraunces, Georgia, serif`;
        const widest = Math.max(...lines.map((l) => g.measureText(l).width));
        size = Math.min(104, size * (w - 70) / widest); g.font = `800 ${size}px Fraunces, Georgia, serif`;
        g.fillText(lines[0], w / 2, h / 2 - 12); g.fillText(lines[1], w / 2, h / 2 - 12 + size * .96);
      } else {
        g.fillStyle = "#2c6a4b"; g.beginPath(); g.roundRect(46, 52, w - 92, h - 104, (h - 104) / 2); g.fill();
        g.fillStyle = "#fbf1da"; g.font = "800 108px Fraunces, Georgia, serif"; g.fillText("shotgun", w / 2, h / 2 + 34);
      }
    }, { aniso });
    const grp = new THREE.Group();
    const face = hazy(new THREE.MeshLambertMaterial({ map: tex }), "signface"), back = hazy(new THREE.MeshLambertMaterial({ color: C("#b9a682") }), "wood");
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.25, .07), [back, back, back, back, face, back]); board.position.y = 1.62; grp.add(board);
    for (const px of [-1.05, 1.05]) { const post = new THREE.Mesh(boxGeo, back); post.scale.set(.11, 2.2, .11); post.position.set(px, -.15, -.09); grp.add(post); }
    grp.visible = false; scene.add(grp);
    return grp;
  });

  function makeStrip() {
    const group = new THREE.Group(); scene.add(group);
    const tg = new THREE.BufferGeometry(), nT = UCOL.length * (TR + 1);
    const tPos = new Float32Array(nT * 3), tNor = new Float32Array(nT * 3), tSU = new Float32Array(nT * 2), tSh = new Float32Array(nT), tIdx = [];
    for (let r = 0; r < TR; r++) for (let c = 0; c < UCOL.length - 1; c++) {
      if (c === USIDE.length - 1) continue;                                  // the road has its own surface
      const a = r * UCOL.length + c, b = a + 1, d = a + UCOL.length, e = d + 1; tIdx.push(a, b, d, b, e, d);
    }
    tg.setAttribute("position", new THREE.BufferAttribute(tPos, 3)); tg.setAttribute("normal", new THREE.BufferAttribute(tNor, 3));
    tg.setAttribute("aSU", new THREE.BufferAttribute(tSU, 2)); tg.setAttribute("aShade", new THREE.BufferAttribute(tSh, 1)); tg.setIndex(tIdx);
    const land = new THREE.Mesh(tg, landMat); land.frustumCulled = false; group.add(land);

    const rg = new THREE.BufferGeometry(), nR = RCOL.length * (RR + 1);
    const rPos = new Float32Array(nR * 3), rNor = new Float32Array(nR * 3), rUv = new Float32Array(nR * 2), rSh = new Float32Array(nR), rIdx = [];
    for (let r = 0; r < RR; r++) for (let c = 0; c < RCOL.length - 1; c++) { const a = r * RCOL.length + c, b = a + 1, d = a + RCOL.length, e = d + 1; rIdx.push(a, b, d, b, e, d); }
    rg.setAttribute("position", new THREE.BufferAttribute(rPos, 3)); rg.setAttribute("normal", new THREE.BufferAttribute(rNor, 3));
    rg.setAttribute("uv", new THREE.BufferAttribute(rUv, 2)); rg.setAttribute("aShade", new THREE.BufferAttribute(rSh, 1)); rg.setIndex(rIdx);
    const road = new THREE.Mesh(rg, roadMat); road.frustumCulled = false; group.add(road);

    const inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.setColorAt(0, C("#fff")); group.add(m); return m; };
    const grass = inst(blade, grassMat, GRASS), crowns = inst(lump, crownMat, CROWNS), cyl = inst(cylGeo, woodMat, CYL), box = inst(boxGeo, woodMat, BOX);
    const fg = new THREE.BufferGeometry(), fPos = new Float32Array(FLOWERS * 3), fCol = new Float32Array(FLOWERS * 3);
    fg.setAttribute("position", new THREE.BufferAttribute(fPos, 3)); fg.setAttribute("color", new THREE.BufferAttribute(fCol, 3));
    const flowers = new THREE.Points(fg, flowerMat); flowers.frustumCulled = false; group.add(flowers);
    const lg = new THREE.BufferGeometry(), lPos = new Float32Array(LINES * 6); lg.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
    const lines = new THREE.LineSegments(lg, wireMat); lines.frustumCulled = false; group.add(lines);
    return { group, index: NaN, tg, tPos, tNor, tSU, tSh, rg, rPos, rNor, rUv, rSh, grass, crowns, cyl, box, fg, fPos, fCol, lg, lPos, shade: [] };
  }

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), SC = V(), col = new THREE.Color();
  const GREEN = C("#86a650"), GOLD = C("#d2b45c"), FOLIAGE = ["#6f9a45", "#88a84c", "#5d8a42", "#9aa648", "#4f7d3e"].map(C), AUTUMN = C("#c79a3a");
  const TRUNK = C("#6a4a33"), POST = C("#8a735a"), POLE = C("#5c4a3c"), WHITE = C("#efe9da"), RED = C("#e0432a"), PETALS = ["#fff6e2", "#ffd25c", "#ff9a6a", "#d4b0ff", "#ffffff"].map(C);

  function build(st, i) {
    st.index = i;
    for (const g of signs) if (g.parent === st.group) g.visible = false;
    const S0 = i * L, rnd = mulberry(i * 104729 + 3), shade = st.shade = shadeTrees(i), dz = L / TR, e = .6;
    // land
    for (let r = 0, k = 0; r <= TR; r++) {
      const s = S0 + r * dz, cx = roadX(s);
      for (let c = 0; c < UCOL.length; c++, k++) {
        const u = UCOL[c], x = cx + u, y = ground(u, s);
        st.tPos[k * 3] = x; st.tPos[k * 3 + 1] = y; st.tPos[k * 3 + 2] = -r * dz;
        const hx = (ground(u + e, s) - ground(u - e, s)) / (2 * e), hs = (groundAt(x, s + e) - groundAt(x, s - e)) / (2 * e), il = 1 / Math.hypot(hx, 1, hs);
        st.tNor[k * 3] = -hx * il; st.tNor[k * 3 + 1] = il; st.tNor[k * 3 + 2] = hs * il;
        st.tSU[k * 2] = s; st.tSU[k * 2 + 1] = u;
        st.tSh[k] = Math.abs(u) < 60 ? sunAt(x, s, shade) : 1;
      }
    }
    for (const n of ["position", "normal", "aSU", "aShade"]) st.tg.attributes[n].needsUpdate = true;
    // road
    for (let r = 0, k = 0; r <= RR; r++) {
      const s = S0 + r * L / RR, cx = roadX(s), y = roadY(s), dy = roadDY(s);
      for (let c = 0; c < RCOL.length; c++, k++) {
        const u = RCOL[c], x = cx + u;
        st.rPos[k * 3] = x; st.rPos[k * 3 + 1] = y + .035 * (1 - u * u / 12.25); st.rPos[k * 3 + 2] = -r * L / RR;
        st.rNor[k * 3] = .0057 * u; st.rNor[k * 3 + 1] = 1; st.rNor[k * 3 + 2] = dy;
        st.rUv[k * 2] = u / 7 + .5; st.rUv[k * 2 + 1] = s / 12;
        st.rSh[k] = sunAt(x, s, shade);
      }
    }
    for (const n of ["position", "normal", "uv", "aShade"]) st.rg.attributes[n].needsUpdate = true;
    // grass along both verges, thick near the road and tall by the fence
    for (let k = 0; k < GRASS; k++) {
      const side = k % 2 ? 1 : -1, a = 4.5 + Math.pow(rnd(), 1.7) * 17, u = side * a, s = S0 + rnd() * L, x = roadX(s) + u;
      const tall = sstep(6, 9, a) * (.5 + noise(x * .2, s * .2)), n = noise(x * .09 + 4, s * .09);
      P.set(x, ground(u, s) - .03, -(s - S0)); E.set((rnd() - .5) * .3, rnd() * Math.PI, (rnd() - .5) * .3); Q.setFromEuler(E);
      SC.set(.035 + rnd() * .04, .16 + rnd() * .26 + tall * .6, 1);
      st.grass.setMatrixAt(k, M4.compose(P, Q, SC));
      st.grass.setColorAt(k, col.copy(GREEN).lerp(GOLD, clamp(n * 1.5 - .3 + tall * .25)).multiplyScalar(.82 + rnd() * .3));
    }
    st.grass.instanceMatrix.needsUpdate = true; st.grass.instanceColor.needsUpdate = true;
    // wildflowers, in drifts
    for (let k = 0; k < FLOWERS; k++) {
      let u, s, x, tries = 0;
      do { u = (rnd() < .5 ? -1 : 1) * (4.7 + rnd() * 12); s = S0 + rnd() * L; x = roadX(s) + u; } while (noise(x * .13 + 9, s * .13) < .52 && ++tries < 4);
      st.fPos[k * 3] = x; st.fPos[k * 3 + 1] = ground(u, s) + .28 + rnd() * .3; st.fPos[k * 3 + 2] = -(s - S0);
      const c = PETALS[Math.floor(noise(x * .05, s * .05 + 3) * 4.99)]; st.fCol[k * 3] = c.r; st.fCol[k * 3 + 1] = c.g; st.fCol[k * 3 + 2] = c.b;
    }
    st.fg.attributes.position.needsUpdate = true; st.fg.attributes.color.needsUpdate = true;
    // trees
    let nc = 0, ny = 0, nb = 0, nl = 0;
    const crown = (x, y, z, sx, sy, c) => { if (nc >= CROWNS) return; P.set(x, y, z); E.set(0, rnd() * TAU, 0); Q.setFromEuler(E); SC.set(sx, sy, sx); st.crowns.setMatrixAt(nc, M4.compose(P, Q, SC)); st.crowns.setColorAt(nc++, c); };
    const post = (x, y, z, r, h, c, lean = 0) => { if (ny >= CYL) return; P.set(x, y, z); E.set(lean, 0, lean * .6); Q.setFromEuler(E); SC.set(r, h, r); st.cyl.setMatrixAt(ny, M4.compose(P, Q, SC)); st.cyl.setColorAt(ny++, c); };
    const block = (x, y, z, w, h, d, c, yaw = 0) => { if (nb >= BOX) return; P.set(x, y, z); E.set(0, yaw, 0); Q.setFromEuler(E); SC.set(w, h, d); st.box.setMatrixAt(nb, M4.compose(P, Q, SC)); st.box.setColorAt(nb++, c); };
    const line = (ax, ay, az, bx, by, bz) => { if (nl >= LINES) return; st.lPos.set([ax, ay, az, bx, by, bz], nl++ * 6); };
    for (const t of treesOf(i)) {
      const z = -(t.s - S0), r = t.r, base = FOLIAGE[Math.floor(t.tone * 4.99)];
      col.copy(t.tone > .955 ? AUTUMN : base).multiplyScalar(.85 + t.tone * .3);
      if (t.kind === 1) {                                                    // tall and narrow
        post(t.x, t.y, z, .2, t.h * .3, TRUNK);
        crown(t.x, t.y + t.h * .56, z, r, t.h * .44, col); crown(t.x + .2, t.y + t.h * .8, z, r * .7, t.h * .22, col);
      } else if (t.kind === 2) {                                             // far off on the hills: a trunk and two lumps are enough
        post(t.x, t.y, z, .3, r * 1.2, TRUNK);
        crown(t.x, t.y + r * 1.7, z, r, r * .85, col); crown(t.x + r * .8, t.y + r * 1.3, z + r * .3, r * .7, r * .6, col);
      } else {
        const hc = t.h - r;
        post(t.x, t.y, z, .17 + r * .05, hc - r * .2, TRUNK, (t.tone - .5) * .12);
        crown(t.x, t.y + hc, z, r, r * .86, col);
        for (let k = 0; k < 3; k++) { const a = t.turn + k * 2.1; crown(t.x + Math.cos(a) * r * .62, t.y + hc - r * .2 + (k - 1) * r * .16, z + Math.sin(a) * r * .62, r * .66, r * .58, col); }
        crown(t.x + Math.cos(t.turn) * r * .2, t.y + hc + r * .55, z, r * .6, r * .5, col);
      }
    }
    // fences on both sides, four wires each
    const fence = (side, s) => { const u = side * 8.9; return [roadX(s) + u, ground(u, s), -(s - S0)]; };
    for (const side of [-1, 1]) for (let k = 0; k < 10; k++) {
      const s = S0 + k * 4, a = fence(side, s), b = fence(side, s + 4), stout = (i * 10 + k) % 5 === 0;
      post(a[0], a[1] - .1, a[2], stout ? .075 : .05, stout ? 1.38 : 1.25, POST, (hash(i, k * side) - .5) * .12);
      for (const h of [.34, .6, .86, 1.1]) line(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2]);
    }
    // a power pole, and its three wires to the next one
    const pole = (s) => { const u = -13.6; return [roadX(s) + u, ground(u, s), -(s - S0)]; };
    const p0 = pole(S0 + 20), p1 = pole(S0 + 60), yaw = -Math.atan(roadDX(S0 + 20));
    post(p0[0], p0[1] - .2, p0[2], .12, 8.6, POLE, .02);
    block(p0[0], p0[1] + 7.7, p0[2], 1.9, .12, .12, POLE, yaw);
    for (const o of [-.8, 0, .8]) {
      block(p0[0] + o, p0[1] + 7.82, p0[2], .06, .12, .06, WHITE);
      for (let k = 0; k < 10; k++) {
        const t0 = k / 10, t1 = (k + 1) / 10, sag = (t) => 1.05 * 4 * t * (1 - t);
        line(lerp(p0[0], p1[0], t0) + o, lerp(p0[1], p1[1], t0) + 7.94 - sag(t0), lerp(p0[2], p1[2], t0), lerp(p0[0], p1[0], t1) + o, lerp(p0[1], p1[1], t1) + 7.94 - sag(t1), lerp(p0[2], p1[2], t1));
      }
    }
    // white guide posts: red reflector on our side, white on the other
    for (const side of [-1, 1]) {
      const s = S0 + 10, u = side * 4.35, x = roadX(s) + u, y = ground(u, s);
      block(x, y - .05, -(s - S0), .1, 1.05, .035, WHITE, yaw);
      block(x, y + .78, -(s - S0) + .02, .07, .11, .01, side < 0 ? RED : C("#ffffff"), yaw);
    }
    // signs that fall in this strip
    for (let n = 0; n < signs.length; n++) {
      const k = Math.round((S0 + L / 2 - SIGN_FIRST - n * SIGN_GAP) / SIGN_EVERY), s = SIGN_FIRST + n * SIGN_GAP + k * SIGN_EVERY;
      if (s < S0 || s >= S0 + L) continue;
      const u = -6.1, g = signs[n];
      st.group.add(g); g.visible = true;
      g.position.set(roadX(s) + u, ground(u, s) - .1, -(s - S0)); g.rotation.y = -Math.atan(roadDX(s)) + .2;
    }
    st.crowns.count = nc; st.cyl.count = ny; st.box.count = nb; st.lg.setDrawRange(0, nl * 2);
    for (const m of [st.crowns, st.cyl, st.box]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    st.lg.attributes.position.needsUpdate = true;
  }

  const strips = Array.from({ length: COUNT }, makeStrip);
  let near = [];

  // Pollen and dust in the air. It shows when the sun is behind it, and streams past with the car.
  const MOTES = 260, mp = new Float32Array(MOTES * 3), ms = new Float32Array(MOTES * 2), mr = mulberry(77);
  for (let i = 0; i < MOTES; i++) { mp.set([(mr() - .5) * 34, .4 + mr() * 5, mr() * 60], i * 3); ms.set([mr(), mr()], i * 2); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.BufferAttribute(mp, 3)); mg.setAttribute("seed", new THREE.BufferAttribute(ms, 2));
  const moteU = { uSunDir: AIR.uSunDir, uSunCol: AIR.uSunCol, uTime: AIR.uTime, uTravel: { value: 0 }, uCar: { value: V() }, uPx: { value: 800 } };
  const motes = new THREE.Points(mg, new THREE.ShaderMaterial({
    uniforms: moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 uSunDir, uCar; uniform float uTime, uTravel, uPx; attribute vec2 seed; varying float vA;
      void main(){
        vec3 p = position; p.z = mod(p.z + uTravel, 60.) - 55.;
        p.x += uCar.x + sin(uTime * .4 + seed.x * 40.) * .3; p.y += uCar.y + sin(uTime * .6 + seed.y * 40.) * .15;
        vec4 mv = viewMatrix * vec4(p, 1.); float d = -mv.z;
        gl_PointSize = clamp(uPx * (.03 + seed.y * .04) / max(d, .1), 1., 7.);
        vA = (.04 + pow(max(dot(normalize(p - cameraPosition), uSunDir), 0.), 5.)) * smoothstep(55., 30., d) * smoothstep(.8, 3., d);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: "precision highp float; uniform vec3 uSunCol; varying float vA; void main(){ gl_FragColor = vec4(uSunCol * 1.7 * vA * smoothstep(.5, .1, length(gl_PointCoord - .5)), 1.); }",
  }));
  motes.frustumCulled = false; scene.add(motes);

  // A few birds that cross the road ahead, now and then.
  const BIRDS = 7, bPos = new Float32Array(BIRDS * 18), bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
  const birds = new THREE.Mesh(bg, hazy(new THREE.MeshBasicMaterial({ color: C("#3a3028"), side: THREE.DoubleSide }), "bird")); birds.frustumCulled = false; birds.visible = false; scene.add(birds);
  const flock = { at: 9, x: 0, y: 0, z: 0, vx: 0, vz: 0, on: false, off: Array.from({ length: BIRDS }, (_, i) => [(i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.3 + mr(), mr() * 1.6, Math.ceil(i / 2) * 2.6 + mr() * 1.5, mr() * 6]) };
  function fly(s, v, t, dt) {
    if (!flock.on && t > flock.at && dt > 0) { const side = Math.random() < .5 ? -1 : 1; Object.assign(flock, { on: true, x: roadX(s + 170) - side * 95, y: roadY(s) + 17 + Math.random() * 12, z: -170, vx: side * (8 + Math.random() * 4), vz: 3 }); }
    birds.visible = flock.on; if (!flock.on) return;
    flock.x += flock.vx * dt; flock.z += (flock.vz + v) * dt;
    if (flock.z > 20 || Math.abs(flock.x - roadX(s)) > 220) { flock.on = false; flock.at = t + 14 + Math.random() * 22; }
    const dir = Math.sign(flock.vx);
    for (let i = 0; i < BIRDS; i++) {
      const o = flock.off[i], x = flock.x - dir * o[2] , y = flock.y + o[1] + Math.sin(t * 1.1 + o[3]) * .4, z = flock.z + o[0], flap = Math.sin(t * 9 + o[3]) * .55, k = i * 18;
      // two wings from one body: each wing a thin triangle along the way the bird flies
      bPos.set([x - dir * .35, y, z, x + dir * .35, y, z, x, y + flap, z - .85, x - dir * .35, y, z, x + dir * .35, y, z, x, y + flap, z + .85], k);
    }
    bg.attributes.position.needsUpdate = true;
  }
  return {
    scene, sky,
    // Move the land past the car. Rebuilds at most one strip a frame, so no frame is slow.
    update(s, eye, t, all = false, v = 0, dt = 0, px = 800) {
      AIR.uTime.value = t; moteU.uTravel.value = s % 60; moteU.uCar.value.set(roadX(s) + LANE, roadY(s), 0); moteU.uPx.value = px; fly(s, v, t, dt);
      const first = Math.floor(s / L) - BEHIND; let built = false;
      for (let n = 0; n < COUNT; n++) {
        const st = strips[n], want = first + ((n - first) % COUNT + COUNT) % COUNT;
        if (st.index !== want && (all || !built)) { build(st, want); built = true; }
        st.group.position.z = s - st.index * L;
        if (st.index === Math.floor(s / L)) near = st.shade;
      }
      sky.position.copy(eye);
    },
    sunAt: (x, s) => sunAt(x, s, near),
  };
}
