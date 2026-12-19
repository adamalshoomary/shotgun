// Paints for everything inside the car. Each one knows three things about the cabin's light:
// less sky reaches the floor than the window sills, leaves between you and the sun throw moving flecks of shade,
// and smooth things such as chrome and paint show a little of the sky.
import * as THREE from "three";
import { C, GLSL_NOISE, paint, speckle, mulberry } from "./util.js";

export const LIGHT = {
  uSunCar: { value: new THREE.Vector3(-.8, .16, -.58) },        // where the sun is, as seen from the seats
  uSunCol: { value: new THREE.Color().setRGB(1, .7, .4) },
  uShade: { value: 0 }, uTravel: { value: 0 },
};

const AO = `{
  reflectedLight.indirectDiffuse *= mix(.2, 1., smoothstep(-.05, .8, vCar.y)) * mix(.5, 1., smoothstep(-1.2, -.45, vCar.z)) * mix(1., .66, smoothstep(1.02, 1.28, vCar.y));
  vec3 la = normalize(cross(uSunCar, vec3(0., 1., 0.))), lb = cross(la, uSunCar), lq = vCar - vec3(0., 0., uTravel);
  vec2 lp = vec2(dot(lq, la), dot(lq, lb)) * 6.5;
  float leaf = smoothstep(.4, .58, vn(lp) * .6 + vn(lp * 2.3 + 4.) * .4);
  float sunny = mix(1., leaf * .95 + .03, uShade);
  reflectedLight.directDiffuse *= sunny;
  #ifdef PHONG
    reflectedLight.directSpecular *= sunny;
  #endif
  #ifdef SHEEN
    vec3 vv = normalize(vViewPosition), rv = reflect(-vv, normal), rw = normalize(rv * mat3(viewMatrix));
    float up = smoothstep(-.22, .32, rw.y);
    vec3 env = mix(vec3(.09, .07, .055), vec3(.62, .76, 1.), up);
    env = mix(env, vec3(1.25, 1., .68), smoothstep(-.05, .16, rw.y) * (1. - smoothstep(.16, .55, rw.y)) * .75);
    env += uSunCol * pow(max(dot(rw, uSunCar), 0.), 90.) * 9. * sunny;
    float fres = SHEEN_BASE + (1. - SHEEN_BASE) * pow(1. - clamp(dot(normal, vv), 0., 1.), 4.);
    totalEmissiveRadiance += env * fres * SHEEN;
  #endif
}`;

// Teach a built-in paint about the cabin's light. `sheen` is how much sky it shows, from 0 to 1.
export function interior(mat, { sheen = 0, base = .06, key = "" } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, LIGHT);
    sh.vertexShader = "varying vec3 vCar;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      vec4 carPos = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        carPos = instanceMatrix * carPos;
      #endif
      vCar = (modelMatrix * carPos).xyz;`);
    sh.fragmentShader = "varying vec3 vCar;\nuniform vec3 uSunCar, uSunCol; uniform float uShade, uTravel;\n" + (sheen ? `#define SHEEN ${sheen.toFixed(3)}\n#define SHEEN_BASE ${base.toFixed(3)}\n` : "") + GLSL_NOISE + "\n" + sh.fragmentShader.replace("#include <aomap_fragment>", AO);
  };
  mat.customProgramCacheKey = () => `cabin-${sheen}-${base}-${key}`;
  return mat;
}

const cache = new Map();
const once = (k, make) => { let m = cache.get(k); if (!m) { cache.set(k, m = make()); m.userData.shared = true; } return m; };
export const matte = (hex, o = {}) => once("m" + hex + JSON.stringify(o), () => interior(new THREE.MeshLambertMaterial({ color: C(hex), ...o })));
export const satin = (hex, sheen = .25, o = {}) => once("s" + hex + sheen + JSON.stringify(o), () => interior(new THREE.MeshLambertMaterial({ color: C(hex), ...o }), { sheen, base: .05 }));
export const chrome = () => once("chrome", () => interior(new THREE.MeshLambertMaterial({ color: C("#6c6963") }), { sheen: 1, base: .62 }));
export const cloth = (hex, tex) => once("c" + hex + tex.uuid, () => interior(new THREE.MeshLambertMaterial({ color: C(hex), map: tex })));

// ---------------------------------------------------------------- a few woven and grained surfaces
export function textures(aniso) {
  const weave = paint(256, 256, (g, w, h) => {                 // seat cloth: a small check
    const rnd = mulberry(3); g.fillStyle = "#d9d0c2"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const k = ((x + y) / 8) % 2; g.fillStyle = `rgba(${k ? 70 : 255},${k ? 50 : 250},${k ? 30 : 240},${.1 + rnd() * .1})`; g.fillRect(x, y, 8, 8); }
    speckle(g, w, h, 5000, rnd, (r) => r() < .5 ? "rgba(60,40,24,.12)" : "rgba(255,250,240,.12)");
  }, { repeat: [1, 1], aniso });
  const pile = paint(128, 128, (g, w, h) => {                   // carpet
    const rnd = mulberry(8); g.fillStyle = "#cfc6bb"; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 4200, rnd, (r) => r() < .55 ? "rgba(30,22,16,.3)" : "rgba(255,246,230,.22)", [1, 2.4]);
  }, { repeat: [1, 1], aniso });
  return { weave, pile };
}
