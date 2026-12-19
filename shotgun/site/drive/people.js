// The two people in the car: your mate at the wheel, and you in the passenger seat.
// Both are soft, simple figures. Your mate is whole. Of you there are only the legs you would see if you looked down.
import * as THREE from "three";
import { V, TAU, clamp, smooth, rbox, strap } from "./util.js";
import { matte, satin } from "./materials.js";

const UP = V(0, 1, 0), tmp = V(), tmp2 = V();

// A limb between two points: a tapered tube with a ball at each end.
function limb(parent, r1, r2, mat, live = false) {
  const g = new THREE.Group(); parent.add(g);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 1, 16, 1, true), mat), a = new THREE.Mesh(new THREE.SphereGeometry(r1, 16, 10), mat), b = new THREE.Mesh(new THREE.SphereGeometry(r2, 16, 10), mat);
  for (const m of [tube, a, b]) { m.castShadow = m.receiveShadow = true; m.userData.keep = live; g.add(m); }
  return { set(p, q) { tmp.subVectors(q, p); const len = tmp.length() || 1e-4; tube.position.addVectors(p, q).multiplyScalar(.5); tube.scale.set(1, len, 1); tube.quaternion.setFromUnitVectors(UP, tmp.divideScalar(len)); a.position.copy(p); b.position.copy(q); } };
}
// Where the elbow goes, given the shoulder, the hand and the two arm lengths. `pole` is the way the elbow points.
function bend(s, t, la, lb, pole, out) {
  tmp.subVectors(t, s); const len = Math.min(tmp.length(), la + lb - .002); tmp.normalize();
  const x = (la * la - lb * lb + len * len) / (2 * len), h = Math.sqrt(Math.max(0, la * la - x * x));
  tmp2.copy(pole).addScaledVector(tmp, -pole.dot(tmp)).normalize();
  return out.copy(s).addScaledVector(tmp, x).addScaledVector(tmp2, h);
}

export function createMate(car, wheel, still) {
  const add = (geo, mat, x, y, z, parent = car) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const skin = matte("#d79f78"), shirt = matte("#e8dcc0"), stripe = matte("#c8553d"), shorts = matte("#3d5c7a"), hair = matte("#3a271c"), lens = satin("#16130f", .9), shoe = matte("#efe9da"), belt = matte("#2b2a2c");
  const X = .37, LEAN = .28;
  const hip = V(X, .40, -.03), sh = V(X, .40 + .47 * Math.cos(LEAN), -.03 + .47 * Math.sin(LEAN));

  // body
  const body = new THREE.Group(); body.position.copy(hip); body.rotation.x = LEAN; body.userData.live = true; car.add(body);
  const chest = add(new THREE.CapsuleGeometry(.125, .24, 8, 22), shirt, 0, .255, 0, body); chest.scale.set(1.36, 1, .84); chest.userData.keep = true;
  for (const y of [.2, .27, .34]) { const band = add(new THREE.CylinderGeometry(.1265, .1265, .028, 22, 1, true), stripe, 0, y, 0, body); band.scale.set(1.36, 1, .84); }
  add(rbox(.34, .17, .25, .075), shorts, 0, .03, -.03, body);
  add(new THREE.CylinderGeometry(.04, .048, .14, 14), skin, 0, .52, .005, body);
  const collar = add(new THREE.TorusGeometry(.055, .012, 8, 20), shirt, 0, .47, .005, body); collar.rotation.x = Math.PI / 2;

  // head, on a neck that turns and nods
  const neck = new THREE.Group(); neck.position.set(X, sh.y + .085, sh.z + .014); neck.userData.live = true; car.add(neck);
  const head = new THREE.Group(); head.position.y = .108; neck.add(head);
  add(new THREE.SphereGeometry(.104, 30, 22), skin, 0, 0, 0, head).scale.set(.95, 1.08, 1);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(.02, 12, 10), skin, s * .097, -.012, .014, head).scale.set(.4, 1, .75);
  for (const [x, y, z, r] of [[0, .09, -.005, .062], [0, .075, -.06, .05], [-.05, .08, -.03, .05], [.05, .08, -.03, .05], [-.072, .05, .015, .052], [.072, .05, .015, .052], [0, .07, .055, .066], [-.05, .03, .075, .055], [.05, .03, .075, .055], [0, .0, .09, .055], [-.04, .1, .02, .045], [.045, .098, .03, .045], [0, .045, -.092, .03], [.035, .052, -.086, .03], [-.03, .055, -.088, .028]])
    add(new THREE.SphereGeometry(r, 14, 10), hair, x, y, z, head);
  for (const s of [-1, 1]) {
    const l = add(new THREE.CylinderGeometry(.03, .03, .007, 24), lens, s * .044, .008, -.0965, head); l.rotation.set(Math.PI / 2, 0, s * .2, "ZYX");
    add(rbox(.004, .004, .1, .002), lens, s * .086, .014, -.05, head).rotation.y = -s * .1;
  }
  add(rbox(.032, .006, .006, .003), lens, 0, .016, -.102, head);
  add(new THREE.SphereGeometry(.0175, 12, 10), skin, 0, -.014, -.104, head).scale.set(.85, 1, 1);
  const SMILE = Math.PI * .6, mouth = add(new THREE.TorusGeometry(.022, .0032, 6, 18, SMILE), matte("#8f4a3c"), 0, -.04, -.0905, head);
  mouth.rotation.set(-.3, 0, Math.PI + (Math.PI - SMILE) / 2); mouth.userData.keep = true;

  // the belt, from the pillar over the far shoulder and down to the buckle
  add(strap([[.7, .9, .86], [.585, .9, .26], [.5, .872, .025], [.385, .69, -.105], [.25, .5, -.135], [.2, .38, -.04]], .046, [-.5, .3, -1]), belt, 0, 0, 0);
  add(strap([[.2, .38, -.04], [.3, .455, -.175], [.45, .455, -.175], [.555, .38, -.04]], .046, [0, .7, -1]), belt, 0, 0, 0);
  add(rbox(.04, .05, .03, .01), matte("#b8201c"), .195, .37, -.02);

  // legs and feet
  for (const s of [-1, 1]) {
    const h = V(X + s * .085, .385, -.06), k = V(X + s * (s < 0 ? .13 : .12), .5, -.46), a = V(X + s * (s < 0 ? .11 : .12), .1, s < 0 ? -.72 : -.78), mid = h.clone().lerp(k, .62);
    limb(car, .082, .072, shorts).set(h, mid); limb(car, .064, .056, skin).set(mid, k); limb(car, .052, .038, skin).set(k, a);
    const f = add(rbox(.095, .075, .23, .034), shoe, a.x, a.y - .02, a.z - .07); f.rotation.x = .5;
    add(rbox(.1, .02, .235, .01), matte("#c8553d"), a.x, a.y - .052, a.z - .055).rotation.x = .5;
  }

  // arms: rebuilt every frame, so the hands stay on the wheel as it turns
  const arms = [-1, 1].map((s) => {
    const hand = new THREE.Group(); hand.userData.live = true; car.add(hand);
    add(rbox(.07, .056, .082, .026), skin, 0, 0, 0, hand);                         // a fist round the rim
    add(new THREE.CapsuleGeometry(.014, .04, 4, 8), skin, -s * .034, .012, .018, hand).rotation.set(.9, 0, s * .5);
    return { s, shoulder: V(X + s * .178, sh.y - .012, sh.z - .005), angle: s < 0 ? 2.62 : .52, sleeve: limb(car, .05, .045, shirt, true), upper: limb(car, .039, .035, skin, true), fore: limb(car, .035, .028, skin, true), hand, elbow: V(), grip: V(), wrist: V(), mid: V(), pole: V(s * .55, -1, .25) };
  });
  const rim = V(), wq = new THREE.Quaternion();
  function pose() {
    wheel.spin.updateWorldMatrix(true, false); wheel.spin.getWorldQuaternion(wq);
    for (const a of arms) {
      a.grip.set(Math.cos(a.angle) * wheel.radius, Math.sin(a.angle) * wheel.radius, .004); wheel.spin.localToWorld(a.grip);
      tmp.subVectors(a.shoulder, a.grip).normalize(); a.wrist.copy(a.grip).addScaledVector(tmp, .058);
      bend(a.shoulder, a.wrist, .272, .25, a.pole, a.elbow);
      a.mid.copy(a.shoulder).lerp(a.elbow, .42);
      a.sleeve.set(a.shoulder, a.mid); a.upper.set(a.mid, a.elbow); a.fore.set(a.elbow, a.wrist);
      a.hand.position.copy(a.grip); a.hand.quaternion.copy(wq); a.hand.rotateZ(a.angle + Math.PI / 2);
    }
  }
  pose();

  let glance = 0, glanceAt = 6.5, mirror = 0, mirrorAt = 15, yaw = 0, pitch = 0, grin = 0;
  return {
    update(t, dt, st) {
      pose();
      if (still) return;
      chest.scale.z = .84 * (1 + Math.sin(t * 1.5) * .014);
      body.rotation.z = -st.car.lat * .012; neck.position.x = X + st.car.lat * .004;
      if (t > glanceAt) { glance = 2.6; glanceAt = t + 10 + Math.random() * 9; }      // now and then they look over at you
      if (t > mirrorAt) { mirror = 1.1; mirrorAt = t + 17 + Math.random() * 12; }
      glance = Math.max(0, glance - dt); mirror = Math.max(0, mirror - dt);
      const look = smooth(clamp(glance / .5)) * smooth(clamp((2.6 - glance) / .45)), check = smooth(clamp(mirror / .3)) * smooth(clamp((1.1 - mirror) / .3));
      const nod = st.beat >= 0 ? Math.pow(Math.max(0, Math.cos(st.beat * TAU)), 5) * (Math.floor(st.beat) % 2 ? .075 : .05) : 0;
      const ty = look * 1.12 + check * .34 + Math.sin(t * .31) * .05 + Math.sin(t * .13 + 1) * .04 - st.car.steer * .25, tp = nod + Math.sin(t * .23) * .02 - check * .13 - look * .04;
      yaw += (ty - yaw) * Math.min(1, dt * 9); pitch += (tp - pitch) * Math.min(1, dt * 14); grin += (look - grin) * Math.min(1, dt * 6);
      neck.rotation.set(pitch, yaw, -look * .09 - st.car.lat * .01, "YXZ");
      mouth.scale.set(1 + grin * .32, 1 + grin * .5, 1);
    },
  };
}

// Your own legs, in jeans, and a hint of the shirt above them.
export function createYou(car) {
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; car.add(m); return m; };
  const jeans = matte("#5b7699"), tee = matte("#f1ead9"), shoe = matte("#f4efe2"), sole = matte("#2f6a4b");
  const X = -.37;
  add(rbox(.36, .2, .3, .09), jeans, X, .41, .54);
  add(rbox(.35, .4, .22, .1), tee, X, .66, .6).rotation.x = .38;
  for (const s of [-1, 1]) {
    const h = V(X + s * .095, .4, .46), k = V(X + s * .125, .54, .01), a = V(X + s * .105, .105, -.4);
    limb(car, .09, .07, jeans).set(h, k); limb(car, .064, .048, jeans).set(k, a);
    add(rbox(.1, .08, .25, .036), shoe, a.x, .075, a.z - .08).rotation.x = .18;
    add(rbox(.104, .022, .255, .01), sole, a.x, .036, a.z - .075).rotation.x = .18;
  }
  add(strap([[-.565, .4, .51], [-.47, .5, .34], [-.27, .5, .34], [-.175, .4, .51]], .046, [0, .7, -1]), matte("#2b2a2c"), 0, 0, 0);
}
