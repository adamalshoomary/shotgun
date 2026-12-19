// The car, from the inside: a small old runabout in sea-foam green, with cream trim and tan seats.
// Measures are metres. x runs to the driver's side, y up from the floor, z toward the back. The seats' hip line is z = 0.
// It is finished as far as you can turn your head (see the limits in main.js), and closed behind that so no light leaks in.
import * as THREE from "three";
import { C, V, TAU, clamp, rbox, slab, sweep, rrect, tube, paint, mulberry, bake, GLSL_NOISE } from "./util.js";
import { LIGHT, interior, matte, satin, chrome, cloth, textures } from "./materials.js";
import { createRadio } from "./radio.js";
import { createMate, createYou } from "./people.js";

export const EYE = V(-.37, 1.02, .63);                            // your eyes: the seat is slid back, so your mate is in view
const HW = .72;                                                   // half the cabin's width, at the doors
const zf = (y) => -.582 - (y - .585) * .283, TILT = -Math.atan(.283);   // the dash face leans back; its z at height y

export function createCabin({ renderer, still }) {
  const scene = new THREE.Scene(), car = new THREE.Group(); scene.add(car);
  const aniso = renderer.capabilities.getMaxAnisotropy(), tex = textures(aniso);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = car) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const flat = (w, h, mat, x, y, z, parent = car) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent); m.castShadow = false; return m; };
  const side = (pts, x0, x1, mat, o) => add(slab(pts, x0, x1, "side", o), mat);

  // ---------------------------------------------------------------- light
  scene.add(new THREE.HemisphereLight(C("#d6e0f5"), C("#8f7350"), .78));
  const sun = new THREE.DirectionalLight(C("#ffc98a"), 5.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -1.75, right: 1.75, top: 1.5, bottom: -1.5, near: .5, far: 9 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012;
  sun.target.position.set(0, .7, -.1); scene.add(sun, sun.target);
  const bounce = new THREE.PointLight(C("#ffd3a0"), .2, 3.2, 2); bounce.position.set(-.15, .82, -.35); scene.add(bounce);   // sun off the dash and your lap

  tex.weave.repeat.set(7, 7); tex.pile.repeat.set(9, 16);
  const P = {
    paint: satin("#a7cdb4", .28), out: satin("#a7cdb4", .8), cream: satin("#efe3c8", .12), pad: matte("#e7d9bc"), lining: matte("#e9dcc2"),
    seat: matte("#b98858"), seatDark: matte("#98693f"), weave: cloth("#cfa06c", tex.weave), carpet: cloth("#5c4839", tex.pile), rubber: matte("#2b2623"), dark: matte("#1f1b18"), tan: matte("#c49868"), chrome: chrome(),
  };

  // ---------------------------------------------------------------- floor, pillars, roof
  add(rbox(1.56, .06, 3.1, .02), P.carpet, 0, -.03, .5);
  side([[-.6, 0], [-.975, .36], [-.995, .36], [-.995, 0]], -HW, HW, P.carpet);                     // the board your feet rest on
  add(rbox(1.5, .52, .04, .01), P.rubber, 0, .57, -.99);
  add(slab([[-.13, 0], [-.1, .15, .04], [.1, .15, .04], [.13, 0]], -.99, 1.4, "front"), P.carpet);  // the tunnel down the middle
  for (const s of [-1, 1]) {
    add(rbox(.07, .05, 1.86, .02), P.rubber, s * .685, .025, -.045);
    add(rbox(.05, .74, .1, .015), P.tan, s * .735, .36, -.94);
    add(sweep([[s * .745, .715, -.975], [s * .69, 1, -.715], [s * .632, 1.258, -.482]], rrect(.105, .075, .022), { up: [1, 0, 0] }), P.cream);          // front pillar
    add(sweep([[s * .745, .715, .89], [s * .7, 1, .895], [s * .64, 1.258, .9]], rrect(.12, .07, .022), { up: [1, 0, 0] }), P.cream);                   // pillar behind the door
    add(sweep([[s * .632, 1.258, -.482], [s * .646, 1.264, .2], [s * .64, 1.258, .9], [s * .64, 1.258, 1.8]], rrect(.07, .066, .022)), P.cream);      // rail above the door
    add(rbox(.06, 1.32, .96, .02), P.tan, s * .745, .64, 1.37);                                    // behind the doors the car is closed in
    const visor = add(rbox(.36, .018, .15, .009), P.pad, s * .33, 1.257, -.39); visor.rotation.x = .1;
    add(tube([[s * .15, 1.268, -.458], [s * .5, 1.268, -.458]], .006), P.chrome);
  }
  add(sweep([[-.632, 1.258, -.482], [0, 1.27, -.488], [.632, 1.258, -.482]], rrect(.1, .062, .022)), P.cream);                                         // rail above the windscreen
  add(rbox(1.3, .04, 2.6, .02), P.lining, 0, 1.297, .78);
  for (const z of [-.2, .12, .44, .76]) add(rbox(1.26, .008, .014, .004), P.lining, 0, 1.2765, z);                                                  // seams across the roof lining
  add(rbox(1.5, 1.34, .06, .02), P.tan, 0, .65, 1.84);
  add(rbox(1.3, .17, .5, .06), P.seatDark, 0, .29, 1.45); add(rbox(1.3, .6, .15, .06), P.seatDark, 0, .66, 1.72).rotation.x = .15;                   // back seat
  add(rbox(.1, .014, .055, .006), P.cream, 0, 1.273, .24);                                          // the roof light

  // ---------------------------------------------------------------- dashboard: painted metal, a padded top, a shelf underneath
  side([[-.975, .806], [-.66, .806, .012], [-.64, .79, .012], [-.582, .585, .02], [-.6, .565, .01], [-.975, .52]], -HW, HW, P.paint, { bevel: .004 });
  side([[-.975, .806], [-.975, .824], [-.7, .83, .02], [-.622, .816, .02], [-.612, .78, .012], [-.64, .79], [-.66, .806]], -HW - .004, HW + .004, P.pad, { bevel: .004 });
  add(rbox(1.43, .011, .011, .004), P.chrome, 0, .594, -.577);
  side([[-.975, .5], [-.975, .47], [-.57, .47, .012], [-.57, .524, .008], [-.588, .524, .004], [-.588, .5]], -HW + .005, HW - .005, P.tan);         // the shelf
  for (const s of [-1, 1]) add(rbox(.3, .003, .016, .0015), P.dark, s * .33, .829, -.905);          // slots that blow air up the glass
  flat(.22, .1, interior(new THREE.MeshLambertMaterial({ color: C("#3a322b"), map: paint(128, 64, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; for (let y = 4; y < h; y += 8) for (let x = 4 + (y % 16 ? 4 : 0); x < w; x += 8) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } }, { aniso }) })), 0, .8312, -.79).rotation.x = -Math.PI / 2;
  // glovebox, with the sticker
  const glove = new THREE.Group(); glove.position.set(-.515, .69, zf(.69)); glove.rotation.x = TILT; car.add(glove);
  add(rbox(.342, .158, .008, .004), P.dark, 0, 0, -.002, glove); add(rbox(.33, .146, .014, .012), P.paint, 0, 0, .002, glove);
  add(new THREE.CylinderGeometry(.012, .012, .008, 18), P.chrome, 0, .05, .011, glove).rotation.x = Math.PI / 2;
  const sticker = paint(520, 176, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "#f6ecd6"; g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill();
    g.fillStyle = "#2c6a4b"; g.beginPath(); g.roundRect(11, 11, w - 22, h - 22, h / 2); g.fill();
    g.fillStyle = "#fbf1da"; g.font = "800 104px Fraunces, Georgia, serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("shotgun", w / 2, h / 2 + 31);
  }, { aniso });
  flat(.215, .073, interior(new THREE.MeshLambertMaterial({ map: sticker, alphaTest: .5 })), -.03, -.012, .0096, glove).rotation.z = .055;

  // ---------------------------------------------------------------- the dials, in a pod in front of the driver
  const pod = new THREE.Group(); pod.position.set(.4, .772, zf(.772) - .058); pod.rotation.x = TILT; car.add(pod);
  add(rbox(.345, .212, .12, .036), P.pad, 0, 0, 0, pod); add(rbox(.365, .022, .07, .01), P.pad, 0, .108, .05, pod);
  const dials = paint(680, 360, (g, w, h) => {
    g.fillStyle = "#15110d"; g.fillRect(0, 0, w, h);
    const dial = (cx, cy, r) => { const gr = g.createRadialGradient(cx, cy, r * .2, cx, cy, r); gr.addColorStop(0, "#2a2018"); gr.addColorStop(1, "#19130e"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#cfc2a4"; g.lineWidth = 5; g.stroke(); };
    dial(205, 180, 150); g.fillStyle = g.strokeStyle = "#ffcf8a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "500 27px 'DM Mono', monospace";
    for (let v = 0; v <= 140; v += 10) {                          // speed, in km/h
      const a = (225 - v / 140 * 270) * Math.PI / 180, c = Math.cos(a), s = -Math.sin(a), big = v % 20 === 0;
      g.lineWidth = big ? 5 : 2.5; g.beginPath(); g.moveTo(205 + c * 136, 180 + s * 136); g.lineTo(205 + c * (big ? 116 : 124), 180 + s * (big ? 116 : 124)); g.stroke();
      if (big) g.fillText(String(v), 205 + c * 92, 180 + s * 92);
    }
    g.font = "500 19px 'DM Mono', monospace"; g.fillStyle = "rgba(255,207,138,.7)"; g.fillText("km/h", 205, 250);
    dial(520, 190, 108); g.fillStyle = g.strokeStyle = "#ffcf8a"; g.font = "500 28px 'DM Mono', monospace";   // fuel
    for (let i = 0; i <= 4; i++) { const a = (210 - i * 60) * Math.PI / 180, c = Math.cos(a), s = -Math.sin(a); g.lineWidth = i % 2 ? 2.5 : 5; g.beginPath(); g.moveTo(520 + c * 96, 190 + s * 96); g.lineTo(520 + c * 78, 190 + s * 78); g.stroke(); }
    g.fillText("E", 520 - 58, 228); g.fillText("F", 520 + 58, 228);
    g.fillStyle = "#6fcf97"; g.beginPath(); g.arc(360, 62, 9, 0, 7); g.fill();
  }, { aniso });
  flat(.315, .167, new THREE.MeshBasicMaterial({ map: dials, color: C("#ffffff").multiplyScalar(.9) }), 0, -.004, .0606, pod);
  const needle = (x, y, len) => { const g = new THREE.Group(); g.position.set(x, y, .0625); g.userData.live = true; pod.add(g); flat(.0045, len, new THREE.MeshBasicMaterial({ color: C("#ff7a3c").multiplyScalar(1.6) }), 0, len * .42, 0, g); add(new THREE.CylinderGeometry(.009, .009, .004, 14), P.dark, 0, 0, .001, g).rotation.x = Math.PI / 2; return g; };
  const speedo = needle(-.0625, -.004, .054), fuel = needle(.0835, -.0085, .037); fuel.rotation.z = -.55;
  for (const [x, y] of [[.63, .7], [.675, .7]]) { const k = new THREE.Group(); k.position.set(x, y, zf(y)); k.rotation.x = TILT; car.add(k); add(new THREE.CylinderGeometry(.007, .007, .03, 10), P.chrome, 0, 0, .012, k).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(.016, .014, .014, 18), P.cream, 0, 0, .03, k).rotation.x = Math.PI / 2; }
  // the key in the dash, and what hangs from it
  const lock = new THREE.Group(); lock.position.set(.652, .632, zf(.632)); lock.rotation.x = TILT; car.add(lock);
  add(new THREE.CylinderGeometry(.015, .015, .012, 18), P.chrome, 0, 0, .004, lock).rotation.x = Math.PI / 2; add(rbox(.024, .03, .005, .002), P.chrome, 0, 0, .026, lock); add(rbox(.006, .012, .02, .002), P.chrome, 0, 0, .014, lock);
  const fob = new THREE.Group(); fob.position.set(0, -.012, .027); fob.userData.live = true; lock.add(fob);
  add(new THREE.TorusGeometry(.012, .0013, 6, 18), P.chrome, 0, -.012, 0, fob); add(rbox(.026, .042, .006, .003), matte("#2c6a4b"), 0, -.046, 0, fob); add(rbox(.02, .03, .004, .002), P.chrome, .006, -.04, .006, fob).rotation.z = .25;

  // ---------------------------------------------------------------- the radio
  const radio = createRadio({ aniso, still });
  radio.group.position.set(-.062, .684, zf(.684) + .03); radio.group.rotation.set(TILT, -.1, 0, "YXZ"); car.add(radio.group);

  // ---------------------------------------------------------------- steering wheel
  const wheel = new THREE.Group(); wheel.position.set(.37, .775, -.335); wheel.rotation.x = -.42; car.add(wheel);
  const spin = new THREE.Group(); spin.userData.live = true; wheel.add(spin);
  add(new THREE.TorusGeometry(.19, .013, 14, 72), P.cream, 0, 0, 0, spin);
  for (const a of [Math.PI, 0, -Math.PI / 2]) add(tube([[Math.cos(a) * .186, Math.sin(a) * .186, 0], [Math.cos(a) * .1, Math.sin(a) * .1, -.032], [Math.cos(a) * .03, Math.sin(a) * .03, -.046]], .0105), P.cream, 0, 0, 0, spin);
  add(new THREE.CylinderGeometry(.052, .046, .04, 24), P.cream, 0, 0, -.05, spin).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.03, .03, .012, 24), P.chrome, 0, 0, -.027, spin).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.017, .017, .014, 18), matte("#2c6a4b"), 0, 0, -.025, spin).rotation.x = Math.PI / 2;
  add(tube([[0, 0, -.06], [0, 0, -.38]], .024), P.paint, 0, 0, 0, wheel); add(rbox(.085, .075, .13, .03), P.paint, 0, -.004, -.14, wheel);
  add(tube([[.03, 0, -.12], [.12, .012, -.105], [.165, .016, -.1]], .0055), P.dark, 0, 0, 0, wheel); add(new THREE.SphereGeometry(.012, 12, 8), P.cream, .17, .016, -.1, wheel);

  // ---------------------------------------------------------------- seats
  function seat(x, z0, rec, mine) {
    add(rbox(.44, .15, .44, .03), P.dark, x, .08, z0);                                             // base
    add(rbox(.5, .15, .52, .07), P.seat, x, .225, z0);
    add(rbox(.34, .03, .42, .014), P.weave, x, .294, z0 - .01);
    for (const s of [-1, 1]) add(rbox(.075, .05, .5, .024), P.seat, x + s * .212, .29, z0);        // raised edges
    const back = new THREE.Group(); back.position.set(x, .27, z0 + .235); back.rotation.x = rec; car.add(back);
    add(rbox(.5, .68, .13, .065), P.seat, 0, .34, 0, back); add(rbox(.34, .52, .03, .014), P.weave, 0, .34, -.057, back);
    for (const s of [-1, 1]) add(rbox(.075, .6, .06, .026), P.seat, s * .212, .34, -.05, back);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.008, .008, .12, 8), P.chrome, s * .08, .73, 0, back);
    add(rbox(.27, .18, .1, .05), P.seat, 0, .85, -.005, back);
    if (!mine) add(rbox(.03, .08, .14, .012), P.dark, x - .262, .2, z0 + .2);                      // the lever that tilts the back
  }
  seat(.37, -.1, .27, false); seat(-.37, .4, .44, true);

  // ---------------------------------------------------------------- between the seats: gear stick, handbrake, two coffees
  add(new THREE.CylinderGeometry(.02, .055, .075, 20), P.rubber, 0, .185, -.27);
  add(tube([[0, .2, -.27], [.006, .36, -.235], [.008, .46, -.215]], .009), P.chrome); add(new THREE.SphereGeometry(.028, 20, 14), P.cream, .008, .475, -.212);
  add(tube([[0, .165, .27], [0, .21, .1], [0, .275, -.04]], .012), P.chrome); add(tube([[0, .245, .02], [0, .29, -.075]], .017), P.dark);
  add(rbox(.21, .04, .3, .014), P.tan, 0, .168, .5);
  for (const [x, z, lid] of [[-.046, .44, "#2c6a4b"], [.05, .54, "#f4eee0"]]) {
    add(new THREE.CylinderGeometry(.037, .03, .115, 22), matte("#f4eee0"), x, .245, z); add(new THREE.CylinderGeometry(.0385, .0385, .014, 22), matte(lid), x, .309, z);
    add(new THREE.CylinderGeometry(.0365, .033, .045, 22), matte("#c58b55"), x, .245, z);
  }

  // ---------------------------------------------------------------- doors
  for (const s of [-1, 1]) {
    add(rbox(.05, .7, 1.84, .02), P.tan, s * .748, .355, -.045);
    add(rbox(.012, .17, 1.8, .005), P.paint, s * .7215, .61, -.045); add(rbox(.01, .011, 1.78, .004), P.chrome, s * .72, .52, -.045);
    add(rbox(.11, .042, 1.87, .019), P.paint, s * .763, .712, -.045);                              // the sill you look out over
    add(rbox(.07, .05, .48, .022), P.seatDark, s * .69, .47, .13); add(rbox(.035, .1, .44, .014), P.seatDark, s * .708, .42, .13);
    add(rbox(.008, .05, .13, .004), P.dark, s * .7175, .6, -.52); add(rbox(.016, .02, .085, .008), P.chrome, s * .708, .6, -.515);             // handle
    add(new THREE.CylinderGeometry(.02, .02, .012, 16), P.chrome, s * .716, .4, -.36).rotation.z = Math.PI / 2;
    add(rbox(.01, .014, .085, .005), P.chrome, s * .706, .4, -.4); add(new THREE.SphereGeometry(.016, 14, 10), P.cream, s * .695, .4, -.44);   // window winder
    add(new THREE.CylinderGeometry(.08, .08, .012, 28), P.dark, s * .72, .23, -.64).rotation.z = Math.PI / 2; add(new THREE.TorusGeometry(.08, .006, 8, 28), P.chrome, s * .716, .23, -.64).rotation.y = Math.PI / 2;
    add(rbox(.04, .19, .74, .016), P.seatDark, s * .705, .14, -.02);                               // pocket
    add(new THREE.CylinderGeometry(.006, .006, .03, 10), P.chrome, s * .745, .745, .66);            // lock
  }

  // ---------------------------------------------------------------- mirror, and the charm that swings from it
  add(tube([[0, 1.262, -.5], [0, 1.2, -.462], [0, 1.172, -.432]], .008), P.dark);
  const mirrorTarget = new THREE.WebGLRenderTarget(448, 128, { type: THREE.HalfFloatType, depthBuffer: true });
  const glassGeo = (w, h, u0, u1) => { const g = new THREE.PlaneGeometry(w, h); g.attributes.uv.array.set([u1, 1, u0, 1, u1, 0, u0, 0]); return g; };
  const mirror = new THREE.Group(); mirror.position.set(0, 1.165, -.425); mirror.rotation.set(-.06, .3, 0); car.add(mirror);
  add(rbox(.25, .072, .03, .015), P.dark, 0, 0, 0, mirror);
  add(glassGeo(.228, .052, 0, 1), new THREE.MeshBasicMaterial({ map: mirrorTarget.texture, color: C("#ffffff").multiplyScalar(.82) }), 0, 0, .0156, mirror).castShadow = false;
  const charm = new THREE.Group(); charm.position.set(0, 1.168, -.432); charm.userData.live = true; car.add(charm);
  add(new THREE.CylinderGeometry(.0009, .0009, .15, 4), matte("#f3ead8"), 0, -.075, 0, charm);
  for (const [y, r, col] of [[-.118, .008, "#f1e3c2"], [-.134, .0095, "#2c6a4b"], [-.151, .008, "#f1e3c2"]]) add(new THREE.SphereGeometry(r, 12, 8), matte(col), 0, y, 0, charm);
  add(new THREE.CylinderGeometry(.024, .024, .005, 24), satin("#e9b449", .3), 0, -.186, 0, charm).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(rbox(.007, .013, .004, .002), satin("#e9b449", .3), Math.cos(a) * .033, -.186 + Math.sin(a) * .033, 0, charm).rotation.z = a - Math.PI / 2; }

  // ---------------------------------------------------------------- things left lying about
  const map = paint(256, 180, (g, w, h) => {
    const rnd = mulberry(21); g.fillStyle = "#efe6cf"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#cfe0b8"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 40, 20 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = "#bcd9e6"; g.beginPath(); g.ellipse(w * .8, h * .2, 50, 26, .4, 0, 7); g.fill();
    for (const [col, lw, n] of [["#d9643a", 3.5, 3], ["#e8b547", 2.2, 5], ["#9a8f78", 1, 9]]) { g.strokeStyle = col; g.lineWidth = lw; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(rnd() * w, 0); g.bezierCurveTo(rnd() * w, h * .3, rnd() * w, h * .7, rnd() * w, h); g.stroke(); } }
    g.strokeStyle = "rgba(90,70,40,.25)"; g.lineWidth = 1.5; for (const x of [w / 3, w * 2 / 3]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }, { aniso });
  const folded = add(rbox(.2, .012, .14, .004), matte("#efe6cf"), -.49, .531, -.66); folded.rotation.y = .28;
  const top = flat(.196, .136, interior(new THREE.MeshLambertMaterial({ map })), 0, .0065, 0, folded); top.rotation.x = -Math.PI / 2;
  const cam = new THREE.Group(); cam.position.set(-.21, .566, -.655); cam.rotation.y = -.25; car.add(cam);   // a film camera on the shelf
  add(rbox(.125, .072, .045, .01), P.dark, 0, 0, 0, cam); add(rbox(.127, .02, .047, .006), P.chrome, 0, .036, 0, cam);
  add(new THREE.CylinderGeometry(.03, .03, .03, 24), P.dark, .012, -.004, .036, cam).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(.032, .032, .008, 24), P.chrome, .012, -.004, .05, cam).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.021, .021, .003, 20), satin("#141a26", .9), .012, -.004, .0548, cam).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(.008, .008, .008, 12), P.chrome, -.04, .05, 0, cam);
  const shades = new THREE.Group(); shades.position.set(-.47, .84, -.77); shades.rotation.y = .4; car.add(shades);               // your sunglasses, on the dash
  for (const s of [-1, 1]) { add(rbox(.056, .04, .006, .012), satin("#3a2413", .9), s * .033, .01, 0, shades).rotation.x = -.25; add(rbox(.005, .005, .11, .002), matte("#3a2413"), s * .05, .003, .05, shades).rotation.y = s * .5; }
  add(rbox(.016, .006, .006, .003), matte("#3a2413"), 0, .02, 0, shades);
  for (const [dx, dz, ry, col] of [[0, 0, .15, "#c8553d"], [.004, .004, -.2, "#e9b449"]]) { const c = add(rbox(.108, .017, .07, .004), matte("#ebe3d2"), .01 + dx, .197 + (col === "#e9b449" ? .017 : 0), .68 + dz); c.rotation.y = ry; flat(.09, .05, matte(col), 0, .0088, 0, c).rotation.x = -Math.PI / 2; }

  // ---------------------------------------------------------------- windscreen: a little dust that the low sun finds
  const ws = new THREE.BufferGeometry();
  ws.setAttribute("position", new THREE.Float32BufferAttribute([-.7, .812, -.93, .7, .812, -.93, .61, 1.245, -.505, -.61, 1.245, -.505], 3));
  ws.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); ws.setIndex([0, 1, 2, 0, 2, 3]);
  const glass = new THREE.Mesh(ws, new THREE.ShaderMaterial({
    uniforms: LIGHT, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "varying vec3 vCar; varying vec2 vUv; void main(){ vUv = uv; vCar = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `precision highp float; uniform vec3 uSunCar, uSunCol; uniform float uShade; varying vec3 vCar; varying vec2 vUv;
      ${GLSL_NOISE}
      void main(){
        float mu = max(dot(normalize(vCar - cameraPosition), uSunCar), 0.);
        vec2 p = vUv * vec2(1.4, .62);
        float dust = .5 * fbm(p * vec2(3., 7.) + 7.) + .5 * smoothstep(.62, .9, vn(p * 46.)) * vn(p * 9. + 3.);
        float sweepA = smoothstep(.56, .5, distance(p, vec2(.42, -.06))), sweepB = smoothstep(.56, .5, distance(p, vec2(1.02, -.06)));   // where the wipers reach
        float haze = dust * (1. - max(sweepA, sweepB) * .7);
        vec3 col = uSunCol * haze * (pow(mu, 3.) * .9 + .02) * (1. - uShade * .7);
        col += vec3(.9, .84, .68) * smoothstep(.5, 0., vUv.y) * .035;        // the dash top, faint in the glass
        float band = smoothstep(.7, 1., vUv.y);                              // a tinted strip along the top
        gl_FragColor = vec4(col + vec3(.05, .16, .13) * band * .35, band * .3);
      }`,
  }));
  glass.renderOrder = 5; car.add(glass);
  add(sweep([[-.7, .812, -.93], [.7, .812, -.93], [.655, 1.05, -.7], [.61, 1.245, -.505], [-.61, 1.245, -.505], [-.655, 1.05, -.7]], rrect(.016, .016, .006, 2), { closed: true, tension: .08, up: [0, 0, 1], segs: 60 }), P.rubber);

  // ---------------------------------------------------------------- outside: bonnet, wipers, door mirrors
  const hood = new THREE.PlaneGeometry(1.56, 1.34, 16, 10); hood.rotateX(-Math.PI / 2);
  { const p = hood.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = (.67 - p.getZ(i)) / 1.34, edge = clamp((Math.abs(x) - .6) / .18); p.setY(i, .028 * (1 - (x / .78) ** 2) - .095 * t * t - .07 * edge * edge); } hood.computeVertexNormals(); }
  add(hood, P.out, 0, .775, -1.72); add(rbox(1.52, .03, .14, .012), P.out, 0, .79, -1.025);
  for (const x of [-.3, .38]) { const w = new THREE.Group(); w.position.set(x, .822, -.94); w.rotation.set(-.76, 0, .07, "XYZ"); car.add(w); add(rbox(.36, .012, .008, .004), P.dark, .16, .012, 0, w); add(rbox(.3, .006, .012, .003), P.chrome, .13, .014, -.012, w); add(new THREE.CylinderGeometry(.012, .012, .016, 12), P.chrome, -.02, .01, -.01, w); }
  for (const s of [-1, 1]) {
    add(tube([[s * .8, .735, -.8], [s * .835, .79, -.785], [s * .86, .84, -.765]], .008), P.chrome);
    const m = new THREE.Group(); m.position.set(s * .865, .868, -.76); m.rotation.y = -s * .34; car.add(m);
    add(new THREE.CylinderGeometry(.064, .058, .03, 30), P.chrome, 0, 0, -.012, m).rotation.x = Math.PI / 2;
    const g = add(new THREE.CircleGeometry(.056, 30), new THREE.MeshBasicMaterial({ map: mirrorTarget.texture, color: C("#ffffff").multiplyScalar(.8) }), 0, 0, .0035, m); g.castShadow = false;
    const uv = g.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, s < 0 ? .62 - uv.getX(i) * .4 : 1 - uv.getX(i) * .4, .1 + uv.getY(i) * .8);
  }

  // ---------------------------------------------------------------- the two of you
  const mate = createMate(car, { spin, radius: .19 }, still); createYou(car);
  bake(car);

  const mirrorView = new THREE.Matrix4().makeRotationY(Math.PI + .1).setPosition(-.1, 1.05, 2.1);
  const swing = { a: 0, av: 0, b: 0, bv: 0 };
  return {
    scene, radio, mirrorTarget, mirrorView,
    update(t, dt, st) {
      const { car: c, sunCar } = st;
      LIGHT.uSunCar.value.copy(sunCar); LIGHT.uShade.value = c.sunShade; LIGHT.uTravel.value = c.s % 97;
      sun.position.copy(sun.target.position).addScaledVector(sunCar, 4.5);
      bounce.intensity = .2 * (1 - c.sunShade * .8);
      spin.rotation.z = -c.steer;
      speedo.rotation.z = (225 - clamp(c.v * 3.6 + (still ? 0 : Math.sin(t * .7) * .8), 0, 140) / 140 * 270 - 90) * Math.PI / 180;
      // the charm and the key fob swing when the car turns or hits a bump
      swing.av += (-swing.a * 58 - swing.av * 1.5 + c.lat * 5.2) * dt; swing.a += swing.av * dt;
      swing.bv += (-swing.b * 58 - swing.bv * 1.5 + c.bumpV * 22) * dt; swing.b += swing.bv * dt;
      charm.rotation.set(swing.b, 0, swing.a); fob.rotation.set(swing.b * .8 - TILT, 0, swing.a * 1.3);
      mate.update(t, dt, st); radio.update(t, dt, st);
    },
  };
}
