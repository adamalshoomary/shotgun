// The last step of every frame: glow around bright things, then the film look.
// The scenes are drawn into `target` with more light than a screen can show. This file brings that down to the screen.
import * as THREE from "three";

const VS = "varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }";
const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false });

export function createPost(renderer) {
  const ext = renderer.extensions, float = ext.has("EXT_color_buffer_float") || ext.has("EXT_color_buffer_half_float");
  const type = float ? THREE.HalfFloatType : THREE.UnsignedByteType, LEVELS = 6;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
  tri.frustumCulled = false; scene.add(tri);

  const rt = (depth, samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: depth, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  let target = rt(true, 4);
  const down = Array.from({ length: LEVELS }, () => rt(false)), up = Array.from({ length: LEVELS - 1 }, () => rt(false));

  const mDown = pass(`
    precision highp float; uniform sampler2D t; uniform vec2 px; uniform float first; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(t, vUv).rgb * 4.;
      c += texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb;
      c /= 8.;
      if (first > .5) { c = min(c, vec3(24.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.75, 2.2, l); }   // only what is brighter than white glows
      gl_FragColor = vec4(c, 1.);
    }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  const mUp = pass(`
    precision highp float; uniform sampler2D lo, here; uniform vec2 px; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(lo, vUv + px * vec2(-2., 0.)).rgb + texture2D(lo, vUv + px * vec2(2., 0.)).rgb + texture2D(lo, vUv + px * vec2(0., 2.)).rgb + texture2D(lo, vUv + px * vec2(0., -2.)).rgb;
      c += 2. * (texture2D(lo, vUv + px * vec2(-1., 1.)).rgb + texture2D(lo, vUv + px * vec2(1., 1.)).rgb + texture2D(lo, vUv + px * vec2(-1., -1.)).rgb + texture2D(lo, vUv + px * vec2(1., -1.)).rgb);
      gl_FragColor = vec4(c / 12. + texture2D(here, vUv).rgb, 1.);
    }`, { lo: { value: null }, here: { value: null }, px: { value: new THREE.Vector2() } });
  const U = { tScene: { value: null }, tBloom: { value: null }, uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uExposure: { value: 1 }, uBloom: { value: .1 }, uFade: { value: 1 }, uGrain: { value: .032 } };
  const mOut = pass(`
    precision highp float; uniform sampler2D tScene, tBloom; uniform vec2 uRes; uniform float uTime, uExposure, uBloom, uFade, uGrain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 d = vUv - .5; float r2 = dot(d, d);
      vec2 ca = d * r2 * .005;                                        // colours part a little at the edges, as in a lens
      vec3 c = vec3(texture2D(tScene, vUv + ca).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv - ca).b);
      vec3 b = texture2D(tBloom, vUv).rgb / ${LEVELS}.;
      c = mix(c, b * 3., .05) + b * uBloom * vec3(1., .86, .66);
      c = aces(c * uExposure);
      c = mix(c, c * vec3(1.06, 1., .89), .65);                       // warm
      c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.1);
      c = c * .94 + vec3(.04, .031, .022);                            // soft, lifted shadows
      c *= mix(.68, 1., smoothstep(1.25, .3, length(d * vec2(1.12, 1.)) * 1.7));
      c = pow(max(c, 0.), vec3(1. / 2.2));
      c += (h(vUv * uRes + fract(uTime) * 91.) - .5) * uGrain;        // grain
      gl_FragColor = vec4(mix(c, vec3(1., .953, .874), uFade), 1.);
    }`, U);

  const run = (mat, to) => { tri.material = mat; renderer.setRenderTarget(to); renderer.render(scene, cam); };
  return {
    get target() { return target; }, float, uniforms: U,
    setSamples(n) { if (target.samples === n) return; const { width, height } = target; target.dispose(); target = rt(true, n); target.setSize(width, height); },
    resize(w, h) {
      target.setSize(w, h); U.uRes.value.set(w, h);
      for (let i = 0; i < LEVELS; i++) { const k = 2 << i, lw = Math.max(2, Math.round(w / k)), lh = Math.max(2, Math.round(h / k)); down[i].setSize(lw, lh); if (i < LEVELS - 1) up[i].setSize(lw, lh); }
    },
    render(t) {
      U.uTime.value = t;
      for (let i = 0; i < LEVELS; i++) {
        const src = i ? down[i - 1] : target;
        mDown.uniforms.t.value = src.texture; mDown.uniforms.px.value.set(1 / src.width, 1 / src.height); mDown.uniforms.first.value = i ? 0 : 1;
        run(mDown, down[i]);
      }
      for (let i = LEVELS - 2; i >= 0; i--) {
        const lo = i === LEVELS - 2 ? down[i + 1] : up[i + 1];
        mUp.uniforms.lo.value = lo.texture; mUp.uniforms.here.value = down[i].texture; mUp.uniforms.px.value.set(.5 / lo.width, .5 / lo.height);
        run(mUp, up[i]);
      }
      U.tScene.value = target.texture; U.tBloom.value = up[0].texture;
      run(mOut, null);
    },
  };
}
