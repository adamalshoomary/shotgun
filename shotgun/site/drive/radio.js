// The radio in the dashboard. Its keys are what the page is for: Install, Copy, GitHub and the music.
// The keys here are only the look. main.js lays the page's real links over them.
// Its light is turquoise, the one colour the golden day outside does not have, so the Install key stands apart.
import * as THREE from "three";
import { C, V, rbox, slab, paint } from "./util.js";
import { matte, satin, chrome, interior } from "./materials.js";

const W = .56, H = .25;
const KEYS = [
  { id: "install", x: -.1015, w: .147, text: "INSTALL" }, { id: "copy", x: .0135, w: .075, text: "COPY" },
  { id: "github", x: .0925, w: .075, text: "GITHUB" }, { id: "music", x: .1545, w: .041, text: "" },
];
const KEY_Y = -.057, KEY_H = .085;
const LIT = "#19cdb9", CAP = "#3fe0cf", INK = "#05302c", PALE = "#e6f3ef";   // the lit key, its lettering, and the small keys' lettering
const HOME = "INSTALL HERE";

// Letters for the display, five dots wide and seven tall. Each pair of characters is one column, top dot first.
const FONT = {
  " ": "0000000000", "!": "00005F0000", "'": "0005030000", ",": "0050300000", "-": "0808080808", ".": "0060600000", "/": "2010080402", ":": "0036360000", "?": "0201510906",
  0: "3E5149453E", 1: "00427F4000", 2: "4261514946", 3: "2141454B31", 4: "1814127F10", 5: "2745454539", 6: "3C4A494930", 7: "0171090503", 8: "3649494936", 9: "064949291E",
  A: "7E1111117E", B: "7F49494936", C: "3E41414122", D: "7F4141221C", E: "7F49494941", F: "7F09090101", G: "3E41415132", H: "7F0808087F", I: "00417F4100", J: "2040413F01", K: "7F08142241", L: "7F40404040", M: "7F0204027F",
  N: "7F0408107F", O: "3E4141413E", P: "7F09090906", Q: "3E4151215E", R: "7F09192946", S: "4649494931", T: "01017F0101", U: "3F4040403F", V: "1F2040201F", W: "7F2018207F", X: "6314081463", Y: "0304780403", Z: "6151494543",
};
function columns(text) {
  const out = [];
  for (const ch of text) { const g = FONT[ch] || FONT[" "]; for (let i = 0; i < 10; i += 2) out.push(parseInt(g.slice(i, i + 2), 16)); out.push(0); }
  return out;
}
// The arrow under the words, drawn in the same dots. It points down at the Install key.
const ARROW = ["...#...", "...#...", "#..#..#", ".#.#.#.", "..###..", "...#..."];

export function createRadio({ aniso = 4, still = false } = {}) {
  const group = new THREE.Group();
  const add = (geo, mat, x, y, z, parent = group) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const body = matte("#1d1916"), plate = matte("#2b2622");
  add(rbox(W, H, .11, .016), body, 0, 0, -.053);
  add(slab([[-W / 2 - .004, -H / 2 - .004], [W / 2 + .004, -H / 2 - .004], [W / 2 + .004, H / 2 + .004], [-W / 2 - .004, H / 2 + .004]], 0, .008, "front", { r: .018, holes: [[[-W / 2 + .003, -H / 2 + .003], [-W / 2 + .003, H / 2 - .003], [W / 2 - .003, H / 2 - .003], [W / 2 - .003, -H / 2 + .003]]] }), satin("#4a453f", .55), 0, 0, -.001);
  add(new THREE.PlaneGeometry(W - .006, H - .006), plate, 0, 0, .0024);

  // ---------------------------------------------------------------- the display: a few words that hold still, in dots
  const LW = .35, LH = .079, CW = 660, CH = 150, P = 8, COLS = 78, X0 = 18, Y0 = 16, ARROW_Y = 86;
  const ARROW_X = Math.round(((KEYS[0].x + LW / 2) / LW * CW - X0) / P) - 3;        // the column that puts the arrow over the Install key
  const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH; const g = cv.getContext("2d");
  const lcdTex = new THREE.CanvasTexture(cv); lcdTex.colorSpace = THREE.SRGBColorSpace; lcdTex.anisotropy = aniso;
  const bg = document.createElement("canvas"); bg.width = CW; bg.height = CH;
  { const b = bg.getContext("2d"), gr = b.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, "#0a1514"); gr.addColorStop(1, "#050b0a"); b.fillStyle = gr; b.fillRect(0, 0, CW, CH);
    b.fillStyle = "rgba(130,255,236,.05)"; for (let c = 0; c < COLS; c++) for (let r = 0; r < 7; r++) b.fillRect(X0 + c * P + 1, Y0 + r * P + 1, P - 3, P - 3); }
  const dot = document.createElement("canvas"); dot.width = dot.height = 16;
  { const d = dot.getContext("2d"), gr = d.createRadialGradient(8, 8, 2, 8, 8, 8); gr.addColorStop(0, "rgba(64,230,208,.3)"); gr.addColorStop(1, "rgba(64,230,208,0)"); d.fillStyle = gr; d.fillRect(0, 0, 16, 16); d.fillStyle = "#c9fff6"; d.fillRect(5, 5, P - 2, P - 2); }
  const lit = (x, y) => g.drawImage(dot, x - 4, y - 4);
  add(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ map: lcdTex, color: C("#ffffff").multiplyScalar(.92) }), 0, .061, .0032).castShadow = false;
  add(slab([[-LW / 2 - .006, -LH / 2 - .006], [LW / 2 + .006, -LH / 2 - .006], [LW / 2 + .006, LH / 2 + .006], [-LW / 2 - .006, LH / 2 + .006]], 0, .004, "front", { r: .008, holes: [[[-LW / 2, -LH / 2], [-LW / 2, LH / 2], [LW / 2, LH / 2], [LW / 2, -LH / 2]]] }), body, 0, .061, .002);

  const home = columns(HOME);
  let cur = null, queue = [], until = 0, fresh = true, frozen = false, drawn = "", playing = false, levels = new Float32Array(7);
  // Split a line into pieces the display can hold: at most 13 letters each.
  const pages = (line, secs) => { const out = []; let p = ""; for (const w of line.split(" ")) { if (p && (p + " " + w).length > 13) { out.push({ cols: columns(p), secs }); p = w; } else p = p ? p + " " + w : w; } out.push({ cols: columns(p), secs }); return out; };
  function draw(bob) {
    g.drawImage(bg, 0, 0);
    const text = cur ? cur.cols : home, start = -Math.round((COLS - text.length) / 2);
    for (let c = 0; c < COLS; c++) { const col = text[c + start]; if (col) for (let r = 0; r < 7; r++) if (col >> r & 1) lit(X0 + c * P, Y0 + r * P); }
    if (!cur) ARROW.forEach((row, r) => { for (let c = 0; c < 7; c++) if (row[c] === "#") lit(X0 + (ARROW_X + c) * P, ARROW_Y + r * P + bob * 6); });
    g.font = "500 22px 'DM Mono', ui-monospace, Menlo, monospace"; g.textBaseline = "middle"; g.textAlign = "right"; g.fillStyle = "rgba(170,245,232,.5)";
    const d = new Date(); g.fillText(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), CW - X0 - 2, 113);
    if (playing) for (let i = 0; i < 7; i++) {                   // seven bars that move with the music
      const n = Math.round(levels[i] * 5);
      for (let k = 0; k < 5; k++) { g.fillStyle = k < n ? "#c9fff6" : "rgba(130,255,236,.08)"; g.fillRect(CW - 220 + i * 13, 126 - k * 7, 10, 5); }
    }
    lcdTex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the keys
  const legend = (w, drawIt) => paint(Math.round(w * 4400), Math.round(KEY_H * 4400), drawIt, { aniso });
  const mono = (g, size, text, x, y, color, track) => { g.font = `500 ${size}px 'DM Mono', ui-monospace, Menlo, monospace`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = color; try { g.letterSpacing = track + "px"; } catch (e) { /* older browsers keep the default spacing */ } g.fillText(text, x, y); return g.measureText(text).width; };
  const keys = KEYS.map((k) => {
    const main = k.id === "install";
    const cap = interior(new THREE.MeshLambertMaterial({ color: C(main ? CAP : "#3a332e"), emissive: C(LIT), emissiveIntensity: main ? 1 : 0 }));
    const holder = new THREE.Group(); holder.position.set(k.x, KEY_Y, 0); holder.userData.live = true; group.add(holder);
    const mesh = add(rbox(k.w, KEY_H, .02, .007), cap, 0, 0, .004, holder);
    const tex = legend(k.w, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      if (main) {
        const size = h * .25, tw = (() => { g.font = `500 ${size}px 'DM Mono', monospace`; try { g.letterSpacing = size * .13 + "px"; } catch (e) { /* default spacing */ } return g.measureText(k.text).width; })();
        const tri = size * .62, x = (w - (tri + size * .42 + tw)) / 2;
        g.fillStyle = INK; g.beginPath(); g.moveTo(x, h / 2 - tri * .6); g.lineTo(x + tri, h / 2); g.lineTo(x, h / 2 + tri * .6); g.closePath(); g.fill();
        mono(g, size, k.text, x + tri + size * .42, h / 2 + size * .04, INK, size * .13);
        g.lineWidth = size * .035; g.strokeStyle = INK; g.strokeText(k.text, x + tri + size * .42, h / 2 + size * .04);   // a touch heavier, so it reads from the seat
      } else if (k.text) {
        const size = h * (k.text.length > 4 ? .155 : .195); g.font = `500 ${size}px 'DM Mono', monospace`; try { g.letterSpacing = size * .12 + "px"; } catch (e) { /* default spacing */ }
        const tw = g.measureText(k.text).width;
        mono(g, size, k.text, (w - tw) / 2 + size * .06, h / 2 + size * .04, PALE, size * .12);
      } else {                                                    // a quaver, for the music key
        g.fillStyle = g.strokeStyle = PALE; const cx = w / 2, cy = h / 2, u = h * .05;
        g.beginPath(); g.ellipse(cx - u * .9, cy + u * 2.1, u * 1.25, u * .95, -.35, 0, 7); g.fill();
        g.lineWidth = u * .55; g.lineCap = "round"; g.beginPath(); g.moveTo(cx + u * .15, cy + u * 2); g.lineTo(cx + u * .15, cy - u * 2.7); g.quadraticCurveTo(cx + u * 2.2, cy - u * 2.1, cx + u * 1.9, cy - u * .3); g.stroke();
      }
    });
    const label = add(new THREE.PlaneGeometry(k.w, KEY_H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: C("#ffffff").multiplyScalar(main ? 1 : .9) }), 0, 0, .0146, holder);
    label.castShadow = label.receiveShadow = false;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => V(sx * k.w / 2, sy * KEY_H / 2, .014));
    return { ...k, main, holder, mesh, cap, label, local: corners, world: corners.map((c) => c.clone()), hover: 0, hot: false, down: false, push: 0, flash: 0 };
  });
  const byId = Object.fromEntries(keys.map((k) => [k.id, k]));

  // two knobs: volume on the left, tuning on the right
  const knobShape = [[0, 0], [.03, 0], [.031, .004], [.027, .007], [.026, .026], [.023, .03], [0, .03]].map(([r, z]) => new THREE.Vector2(r, z));
  const knobs = [-.232, .232].map((x) => {
    const k = new THREE.Group(); k.position.set(x, .004, .003); k.rotation.x = Math.PI / 2; k.userData.live = true; group.add(k);
    add(new THREE.LatheGeometry(knobShape, 28), matte("#2a2420"), 0, 0, 0, k);
    add(new THREE.CylinderGeometry(.0315, .0315, .004, 28), chrome(), 0, .002, 0, k);
    add(new THREE.BoxGeometry(.004, .002, .016), matte("#f0e4c8"), 0, .0305, -.012, k);
    return k;
  });
  knobs[0].rotation.y = .6; knobs[1].rotation.y = -1.1;
  for (const [word, x, left] of [["VOL", -.232, 62], ["TUNE", .232, 52]])
    add(new THREE.PlaneGeometry(.05, .012), new THREE.MeshBasicMaterial({ map: paint(200, 48, (g, w, h) => { g.clearRect(0, 0, w, h); mono(g, 26, word, left, 26, "rgba(240,228,200,.75)", 5); }, { aniso }), transparent: true, depthWrite: false }), x, -.05, .0032).castShadow = false;

  const glow = new THREE.PointLight(C("#3fe0cf"), .1, .8, 2); glow.position.set(KEYS[0].x, KEY_Y, .1); group.add(glow);   // the lit key's light on what is near it
  const frame = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => V(sx * W / 2, sy * H / 2, 0)), frameWorld = frame.map((c) => c.clone());

  draw(0);
  const api = {
    group, lean: 0, wantLean: 0, lookAt: [-.12, .55],
    hover(id, h) { byId[id].hot = h; },
    press(id, d) { byId[id].down = d; },
    tap(id) { byId[id].flash = 1; },
    // Put words on the display for a moment: a headline, then a longer line a few words at a time. Then INSTALL HERE returns.
    show(head, line) { if (frozen) return; queue = [{ cols: columns(head), secs: 1.9 }, ...(line ? pages(line, 1.7) : [])]; cur = null; fresh = true; },
    // Hold one word on the display and nothing else. The link preview picture uses this.
    hold(head) { frozen = true; queue = []; cur = { cols: columns(head), secs: Infinity }; until = Infinity; fresh = false; draw(0); },
    corners: (id) => byId[id].world, frameCorners: () => frameWorld,
    update(t, dt, state) {
      playing = state.playing; levels = state.level;
      if (fresh || (cur && t > until)) { cur = queue.shift() || null; until = cur ? t + cur.secs : 0; fresh = false; drawn = ""; }
      // Redraw only when what the display shows has changed: the words, the arrow's step, the minute, or the music's bars.
      const bob = cur || still ? 0 : Math.floor(t * 2.4) % 2, want = (cur ? "w" : "a" + bob) + Math.floor(Date.now() / 60000) + (playing ? Math.floor(t * 12) : "");
      if (want !== drawn) { drawn = want; draw(bob); }
      const pulse = still ? .5 : .5 + .5 * Math.sin(t * 2.6);
      for (const k of keys) {
        k.hover += ((k.hot ? 1 : 0) - k.hover) * Math.min(1, dt * 14); k.flash = Math.max(0, k.flash - dt * 2.4);
        k.push += ((k.down ? 1 : 0) - k.push) * Math.min(1, dt * 30);
        k.holder.position.z = -k.push * .006 - k.flash * .002;
        // The Install key stays under the brightness at which the picture starts to glow, so its lettering stays sharp.
        if (k.main) k.cap.emissiveIntensity = 1.02 + pulse * .16 + k.hover * .42 + k.flash * .5;
        else { k.cap.emissiveIntensity = k.hover * .22 + k.flash * .4 + (k.id === "music" && playing ? .16 : 0); k.label.material.color.setScalar(.9 + k.hover * .4 + k.flash * .3); }
        for (let i = 0; i < 4; i++) k.holder.localToWorld(k.world[i].copy(k.local[i]));
      }
      for (let i = 0; i < 4; i++) group.localToWorld(frameWorld[i].copy(frame[i]));
      glow.intensity = .09 + pulse * .03 + byId.install.hover * .07;
      knobs[0].rotation.y += ((playing ? 2.3 : .6) - knobs[0].rotation.y) * Math.min(1, dt * 4);
      api.lean += (api.wantLean - api.lean) * Math.min(1, dt * 3.2);
    },
  };
  return api;
}
