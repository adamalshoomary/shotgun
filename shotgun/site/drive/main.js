// Starts the page: draws the drive, moves the car and your head, and joins the radio's keys to the page's real links.
import * as THREE from "three";
import { V, clamp } from "./util.js";
import { createWorld, roadX, roadDX, roadDDX, roadY, roadDY, LANE, SUN } from "./world.js";
import { createCabin, EYE } from "./cabin.js";
import { createPost } from "./post.js";
import { createSound } from "./sound.js";

const root = document.documentElement, canvas = document.getElementById("view");
const params = new URLSearchParams(location.search);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches || params.has("still");
const card = params.has("card");                              // ?card holds one frame still, for the link preview picture
const rad = (d) => d * Math.PI / 180;

let dead = false;
// Show the plain page. The drive can also stop midway, so take the links off the radio and stop drawing.
function fail(err) {
  dead = true; root.classList.remove("live"); root.classList.add("fallback");
  for (const el of document.querySelectorAll(".keys a, .keys button")) el.removeAttribute("style");
  if (err) console.error(err);
}

async function start() {
  if (params.has("plain")) return fail();                       // ?plain shows the page without the drive
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true }); }   // a computer with no graphics chip gets the plain page
  catch (err) { return fail(err); }
  if (!renderer.capabilities.isWebGL2) return fail();
  renderer.setPixelRatio(1); renderer.autoClear = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail(); });

  if (document.fonts && document.fonts.load) await Promise.all(["800 96px Fraunces", "500 32px 'DM Mono'"].map((f) => document.fonts.load(f).catch(() => {})));

  const post = createPost(renderer), world = createWorld(renderer), sound = createSound();
  const cabin = createCabin({ renderer, still });
  const camW = new THREE.PerspectiveCamera(58, 1, .5, 4200), camC = new THREE.PerspectiveCamera(58, 1, .03, 14), camM = new THREE.PerspectiveCamera(13, 3.5, .8, 4200);
  for (const c of [camW, camC, camM]) c.matrixAutoUpdate = false;

  // ---------------------------------------------------------------- size, and how sharp to draw
  let W = 1, H = 1, scale = 1, hfov = rad(88), vfov = rad(58), yawMin = 0, yawMax = 0, yaw0 = rad(20), pitchMin = 0, pitchMax = 0, narrow = false;
  const pitch0 = rad(-6);
  function resize() {
    W = card ? 1280 : innerWidth; H = card ? 640 : innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.7e6 / (W * H)));   // never more than about 2.7 million points
    const w = Math.max(2, Math.round(W * dpr * scale)), h = Math.max(2, Math.round(H * dpr * scale));
    renderer.setSize(w, h, false); post.resize(w, h);
    const aspect = W / H; narrow = aspect < .9;
    vfov = clamp(2 * Math.atan(Math.tan(rad(44)) / aspect), rad(aspect > 2.3 ? 38 : 54), rad(narrow ? 74 : 61));
    hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    for (const c of [camW, camC]) { c.fov = vfov * 180 / Math.PI; c.aspect = aspect; c.updateProjectionMatrix(); }
    // You can turn your head only as far as the car is finished.
    yaw0 = narrow ? rad(10) : clamp(rad(64) - hfov / 2, rad(14), rad(26));
    yawMin = Math.min(yaw0, rad(-46) + hfov / 2); yawMax = Math.max(yaw0, rad(88) - hfov / 2);
    pitchMin = Math.min(pitch0, Math.max(rad(-52) + vfov / 2, rad(-17))); pitchMax = Math.max(pitch0, Math.min(rad(40) - vfov / 2, rad(2.5)));
  }
  addEventListener("resize", resize); resize();

  // ---------------------------------------------------------------- looking around
  const look = { x: 0, y: 0, yaw: yaw0, pitch: pitch0, vy: 0, vp: 0 }, mouse = { x: -1, y: -1, on: false };
  let drag = null, focused = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") { look.x = clamp(e.clientX / W * 2 - 1, -1, 1); look.y = clamp(e.clientY / H * 2 - 1, -1, 1); mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }
    else if (drag) { look.x = clamp(drag.lx - (e.clientX - drag.x) / W * 2.4, -1, 1); look.y = clamp(drag.ly - (e.clientY - drag.y) / H * 2.4, -1, 1); }
  }, { passive: true });
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") drag = { x: e.clientX, y: e.clientY, lx: look.x, ly: look.y }; }, { passive: true });
  addEventListener("pointerup", () => { drag = null; }); addEventListener("pointercancel", () => { drag = null; });
  document.addEventListener("mouseleave", () => { look.x *= .4; look.y *= .4; mouse.on = false; });

  // ---------------------------------------------------------------- the radio's keys are the page's real links
  const say = document.getElementById("say");
  const keys = ["install", "copy", "github", "music"].map((id) => ({ id, el: document.getElementById("k-" + id) }));
  for (const k of keys) {
    const on = (h) => () => cabin.radio.hover(k.id, h);
    k.el.addEventListener("pointerenter", on(true)); k.el.addEventListener("pointerleave", on(false));
    k.el.addEventListener("focus", () => { if (!k.el.matches(":focus-visible")) return; focused++; cabin.radio.hover(k.id, true); look.x = cabin.radio.lookAt[0]; look.y = cabin.radio.lookAt[1]; });
    k.el.addEventListener("blur", () => { focused = 0; cabin.radio.hover(k.id, false); });
    k.el.addEventListener("pointerdown", () => cabin.radio.press(k.id, true));
    for (const up of ["pointerup", "pointerleave", "pointercancel"]) k.el.addEventListener(up, () => cabin.radio.press(k.id, false));
    k.el.addEventListener("click", () => { sound.click(); cabin.radio.tap(k.id); });
  }
  document.getElementById("k-install").addEventListener("click", (e) => {
    if (e.defaultPrevented) return;                             // on a phone, index.html copies the line instead
    cabin.radio.show("OPENING", "CLAUDE CODE. OR PRESS COPY");
    say.textContent = "Opening Claude Code. If nothing opens, copy the install line and paste it into Claude Code or Codex.";
  });
  document.getElementById("k-copy").addEventListener("copied", (e) => cabin.radio.show(e.detail.ok ? "COPIED" : "COPY FAILED", e.detail.ok ? ("PASTE IT " + e.detail.where).toUpperCase() : ""));   // index.html does the copying
  document.getElementById("k-github").addEventListener("click", () => cabin.radio.show("GITHUB"));
  document.getElementById("k-music").addEventListener("click", (e) => {
    const on = sound.toggle();
    e.currentTarget.setAttribute("aria-pressed", on); cabin.radio.show(on ? "SHOTGUN FM" : "RADIO OFF");
    say.textContent = on ? "Music on." : "Music off.";
  });
  document.addEventListener("visibilitychange", () => sound.hush(document.hidden));

  // ---------------------------------------------------------------- the car
  const FLOOR = .2;                                             // the cabin floor sits this far above the road
  const car = { s: card ? 640 : 52, v: still ? 0 : 14, lat: 0, steer: 0, bump: 0, bumpV: 0, nextBump: 3, sunShade: 0 };
  const carM = new THREE.Matrix4(), headM = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = V(), ONE = V(1, 1, 1);
  const sunCar = V(), carQ = new THREE.Quaternion(), eyeW = V(), neck = V(0, .07, -.09);

  function drive(t, dt) {
    const dx = roadDX(car.s), kappa = roadDDX(car.s) / Math.pow(1 + dx * dx, 1.5);
    if (!still && !card) { car.v += ((14.4 - Math.abs(kappa) * 240) - car.v) * Math.min(1, dt * .7); car.s += car.v * dt; }
    car.lat += (kappa * car.v * car.v - car.lat) * Math.min(1, dt * 4);
    car.steer += (kappa * 2.5 * 15 - car.steer) * Math.min(1, dt * 5);
    // the road has a steady hum, and now and then a soft thump
    if (!still && !card && t > car.nextBump) { car.bumpV -= .05 + Math.random() * .07; car.nextBump = t + 2.5 + Math.random() * 7; }
    car.bumpV += (-car.bump * 160 - car.bumpV * 11) * dt; car.bump += car.bumpV * dt;
    const hum = still || card ? 0 : Math.sin(t * 31) * .0006 + Math.sin(t * 8.3) * .0016 + Math.sin(t * 2.1) * .0035;
    P.set(roadX(car.s) + LANE, roadY(car.s) + FLOOR + car.bump * .5 + hum, 0);
    E.set(Math.atan(roadDY(car.s)) + car.bumpV * .02, -Math.atan(dx), car.lat * .014 + (still ? 0 : Math.sin(t * 1.3) * .0016), "YXZ");
    carQ.setFromEuler(E); carM.compose(P, carQ, ONE);
    sunCar.copy(SUN).applyQuaternion(Q.copy(carQ).invert());   // where the sun is, as seen from the seats
    car.sunShade += ((1 - world.sunAt(P.x - .37, car.s)) - car.sunShade) * Math.min(1, dt * 14);
  }

  function head(t, dt) {
    const ty = clamp(yaw0 + look.x * rad(23), yawMin, yawMax), tp = clamp(pitch0 - look.y * (look.y > 0 ? rad(11) : rad(8.5)), pitchMin, pitchMax);
    const k = 46, d = 12.5;                                     // a soft spring, so the view never snaps
    look.vy += ((ty - look.yaw) * k - look.vy * d) * dt; look.yaw += look.vy * dt;
    look.vp += ((tp - look.pitch) * k - look.vp * d) * dt; look.pitch += look.vp * dt;
    const sway = still || card ? 0 : 1;
    E.set(look.pitch + sway * (car.bumpV * .05 + Math.sin(t * .37) * .004), -look.yaw + sway * Math.sin(t * .23) * .006, -car.lat * .008 * sway, "YXZ");
    Q.setFromEuler(E);
    const lean = cabin.radio.lean;                              // you lean in a little when you reach for the radio
    P.copy(neck).applyQuaternion(Q).add(EYE).sub(neck);
    P.x += -car.lat * .006 * sway + lean * .08 + (narrow ? .12 : 0); P.y += -car.bump * .35 * sway - lean * .03; P.z -= lean * .16 + (narrow ? .22 : 0);   // on a tall phone screen you sit closer to the radio
    headM.compose(P, Q, ONE);
  }

  // ---------------------------------------------------------------- one frame
  let last = performance.now(), t = card ? 7.3 : 0, frames = 0, slow = 0, fast = 0, slowSum = 0, slowFirst = 0, stuck = 0, capped = false, locked = false, fade = 1, shown = false;
  function frame(now) {
    if (dead) return;
    const raw = (now - last) / 1000; last = now;
    try { tick(card ? 0 : Math.min(.05, raw), raw); } catch (err) { return fail(err); }
    requestAnimationFrame(frame);
  }
  function tick(dt, raw) {
    t += dt; frames++;
    drive(t, dt); head(t, dt);
    camW.matrix.multiplyMatrices(carM, headM); camW.matrixWorldNeedsUpdate = true;
    camC.matrix.copy(headM); camC.matrixWorldNeedsUpdate = true;
    eyeW.setFromMatrixPosition(camW.matrix);
    world.update(car.s, eyeW, t, frames === 1, car.v, dt, renderer.domElement.height / (2 * Math.tan(vfov / 2)));
    cabin.update(t, dt, { car, sunCar, playing: sound.on, beat: sound.beat(), level: sound.level() });

    if (frames % 2 === 1 || card) {                             // the mirrors show the road behind, at half the frame rate
      camM.matrix.multiplyMatrices(carM, cabin.mirrorView); camM.matrixWorldNeedsUpdate = true;
      renderer.setRenderTarget(cabin.mirrorTarget); renderer.clear(); renderer.render(world.scene, camM);
    }
    renderer.setRenderTarget(post.target); renderer.clear();
    renderer.render(world.scene, camW);
    renderer.clearDepth();
    renderer.render(cabin.scene, camC);
    fade = card ? 0 : Math.max(0, fade - dt / (frames < 20 ? 30 : 1.9));
    post.uniforms.uFade.value = fade * fade * (3 - 2 * fade);
    post.render(t);
    place();
    if (!shown && frames > 3) { shown = true; root.classList.add("live"); }

    // Four frames in a row at under two a second: this computer cannot draw the drive, so show the plain page.
    if (!card && frames > 4) { stuck = raw > .5 ? stuck + 1 : 0; if (stuck > 3) return fail("The drive is too slow here."); }

    // Draw less sharply on a slow machine, and more sharply on a fast one.
    // A phone or a Mac saving its battery holds every page to 30 frames a second. Drawing less sharply gains nothing there, so go back to sharp and stay.
    if (!card && frames > 40 && !capped) {
      if (raw > .0215 && raw < .12) { slow++; slowSum += raw; } else if (raw < .0175) fast++;       // a much slower frame comes from a hidden tab, so it is left out
      if (slow > 45) {
        const mean = slowSum / slow; slowFirst = slowFirst || mean;
        if (scale <= .5 && mean > slowFirst * .85 && mean < .036) { capped = true; scale = 1; resize(); }
        else if (scale > .5) { scale = Math.max(.5, scale * .85); resize(); locked = scale < .99; } else post.setSamples(0);
        slow = fast = slowSum = 0;
      }
      else if (fast > 600 && !locked && scale < 1) { scale = Math.min(1, scale / .85); resize(); slow = fast = slowSum = 0; }
      if (slow + fast > 700) slow = fast = slowSum = 0;
    }
  }

  // Lay each real link over its key on the radio, so a click, a tap or the Tab key reaches it.
  const p3 = V();
  function place() {
    let fx0 = 1e9, fy0 = 1e9, fx1 = -1e9, fy1 = -1e9;
    for (const q of cabin.radio.frameCorners()) { p3.copy(q).project(camC); const x = (p3.x + 1) / 2 * W, y = (1 - p3.y) / 2 * H; fx0 = Math.min(fx0, x); fy0 = Math.min(fy0, y); fx1 = Math.max(fx1, x); fy1 = Math.max(fy1, y); }
    const pad = (fx1 - fx0) * .16, over = mouse.on && mouse.x > fx0 - pad && mouse.x < fx1 + pad && mouse.y > fy0 - pad && mouse.y < fy1 + pad;
    cabin.radio.wantLean = over || focused ? 1 : 0;              // reach for the radio and you lean in
    for (const k of keys) {
      const c = cabin.radio.corners(k.id); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ok = true;
      for (const q of c) {
        p3.copy(q).project(camC); if (p3.z > 1) ok = false;
        const x = (p3.x + 1) / 2 * W, y = (1 - p3.y) / 2 * H; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      const padY = Math.max(0, (narrow ? 44 : 0) - (y1 - y0)) / 2;
      k.el.style.transform = ok ? `translate(${x0.toFixed(1)}px, ${(y0 - padY).toFixed(1)}px)` : "translate(-999px, -999px)";
      k.el.style.width = (x1 - x0).toFixed(1) + "px"; k.el.style.height = (y1 - y0 + padY * 2).toFixed(1) + "px";
    }
  }

  if (card) { root.classList.add("card"); cabin.radio.hold("SHOTGUN"); post.uniforms.uGrain.value = .008; }
  requestAnimationFrame((n) => { last = n; frame(n); });
  // ?debug hands the page's parts to the console, and lets a test step the drive frame by frame.
  if (params.has("debug")) window.__drive = { car, look, cabin, world, post, renderer, sound, camW, camC, step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt, dt); }, get scale() { return scale; }, get t() { return t; } };
}

start().catch(fail);
