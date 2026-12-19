// The radio's music and the sound of the road, all made here in the browser. Nothing is downloaded.
// The tune is a slow loop in D major: electric piano, bass, soft drums and a short melody that comes and goes.

const BPM = 80, BEAT = 60 / BPM, BAR = BEAT * 4, STEP = BEAT / 2, SWING = BEAT * .085;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// One chord a bar, eight bars round: [bass note, the four notes of the chord, a second shape for the last half or null]
const CHORDS = [
  [38, [57, 61, 64, 66]], [47, [57, 61, 62, 66]], [43, [59, 62, 66, 69]], [45, [57, 62, 64, 67], [57, 61, 64, 67]],
  [38, [57, 61, 64, 66]], [42, [57, 61, 64, 69]], [40, [59, 62, 66, 67]], [45, [55, 61, 66, 71]],
];
// Melodies, two bars each: [step, length in steps, note]
const TUNES = [
  [[0, 2, 74], [2, 1, 76], [3, 3, 78], [8, 2, 76], [10, 2, 74], [12, 4, 71]],
  [[1, 1, 69], [2, 2, 71], [4, 4, 74], [9, 1, 76], [10, 1, 74], [11, 5, 71]],
  [[0, 3, 81], [3, 1, 78], [4, 2, 76], [6, 2, 74], [8, 6, 76]],
  [[2, 2, 66], [4, 2, 69], [6, 2, 71], [8, 3, 74], [11, 1, 71], [12, 4, 69]],
  [[0, 1, 78], [1, 1, 76], [2, 2, 74], [4, 4, 71], [10, 2, 69], [12, 4, 74]],
  [[4, 2, 78], [6, 2, 81], [8, 3, 83], [11, 1, 81], [12, 4, 78]],
];
const ORDER = [0, 1, -1, 3, 2, -1, 4, 1, 5, 3, -1, 0];        // -1 leaves two bars without a melody

export function createSound() {
  let ac = null, master, music, road, mix, epBus, leadBus, noise, analyser, bins, timer = null, on = false, t0 = 0, bar = 0, nextBar = 0, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const levels = new Float32Array(7);

  function init() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise = buf;
    master = ac.createGain(); master.gain.value = .85;
    const squash = ac.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 3; squash.attack.value = .012; squash.release.value = .28;
    master.connect(squash); squash.connect(ac.destination);

    // the radio: everything musical passes through a small, warm, slightly wobbly speaker
    music = ac.createGain(); music.gain.value = 0; music.connect(master);
    mix = ac.createGain();
    const wobble = ac.createDelay(.05); wobble.delayTime.value = .012;
    for (const [rate, depth] of [[.43, .0007], [5.7, .00011]]) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.value = depth; l.connect(g); g.connect(wobble.delayTime); l.start(); }
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 105;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6400; lp.Q.value = .4;
    const mid = ac.createBiquadFilter(); mid.type = "peaking"; mid.frequency.value = 1300; mid.gain.value = 2.5; mid.Q.value = .7;
    const warm = ac.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
    warm.curve = curve;
    mix.connect(wobble); wobble.connect(hp); hp.connect(lp); lp.connect(mid); mid.connect(warm); warm.connect(music);
    // a little room around it
    const room = ac.createConvolver(), rl = Math.floor(ac.sampleRate * 1.5), ir = ac.createBuffer(2, rl, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < rl; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 3.2); }
    room.buffer = ir;
    const send = ac.createGain(); send.gain.value = .2; const dull = ac.createBiquadFilter(); dull.type = "lowpass"; dull.frequency.value = 2600;
    warm.connect(send); send.connect(room); room.connect(dull); dull.connect(music);
    analyser = ac.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = .72; bins = new Uint8Array(analyser.frequencyBinCount); music.connect(analyser);

    epBus = ac.createGain(); epBus.gain.value = 1; epBus.connect(mix);
    const trem = ac.createOscillator(), tg = ac.createGain(); trem.frequency.value = 4.4; tg.gain.value = .1; trem.connect(tg); tg.connect(epBus.gain); trem.start();
    leadBus = ac.createGain(); leadBus.connect(mix);
    const echo = ac.createDelay(1); echo.delayTime.value = BEAT * .75; const fb = ac.createGain(); fb.gain.value = .3; const wet = ac.createGain(); wet.gain.value = .3;
    leadBus.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(mix);
    const hiss = src(); const hg = ac.createGain(); hg.gain.value = .0035; const hb = ac.createBiquadFilter(); hb.type = "bandpass"; hb.frequency.value = 3800; hb.Q.value = .5;
    hiss.connect(hb); hb.connect(hg); hg.connect(mix); hiss.start();

    // the road: a low rumble and wind past the open windows, under the music
    road = ac.createGain(); road.gain.value = 0; road.connect(master);
    const rum = src(), rf = ac.createBiquadFilter(), rg = ac.createGain(); rf.type = "lowpass"; rf.frequency.value = 210; rg.gain.value = .5; rum.connect(rf); rf.connect(rg); rg.connect(road); rum.start();
    const wind = src(), wf = ac.createBiquadFilter(), wg = ac.createGain(); wf.type = "bandpass"; wf.frequency.value = 780; wf.Q.value = .35; wg.gain.value = .035; wind.connect(wf); wf.connect(wg); wg.connect(road); wind.start(0, .7);
    const gust = ac.createOscillator(), gg = ac.createGain(); gust.frequency.value = .13; gg.gain.value = .014; gust.connect(gg); gg.connect(wg.gain); gust.start();
    const gust2 = ac.createOscillator(), gf = ac.createGain(); gust2.frequency.value = .09; gf.gain.value = 190; gust2.connect(gf); gf.connect(wf.frequency); gust2.start();
  }
  const src = () => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s; };
  const env = (g, at, peak, attack, hold, end) => { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(Math.max(.0001, peak * .34), at + attack + hold); g.gain.exponentialRampToValueAtTime(.0001, at + end); };

  function piano(m, at, dur, vel) {
    const f = hz(m), car = ac.createOscillator(), mod = ac.createOscillator(), mg = ac.createGain(), tine = ac.createOscillator(), tg = ac.createGain(), g = ac.createGain();
    car.frequency.value = f; mod.frequency.value = f; tine.frequency.value = f * 4.01;
    mg.gain.setValueAtTime(f * 2.3 * vel, at); mg.gain.exponentialRampToValueAtTime(f * .14, at + .55); mod.connect(mg); mg.connect(car.frequency);
    tg.gain.setValueAtTime(.17 * vel, at); tg.gain.exponentialRampToValueAtTime(.0004, at + .16); tine.connect(tg); tg.connect(g);
    env(g, at, .15 * vel, .006, .55, dur); car.connect(g); g.connect(epBus);
    for (const o of [car, mod, tine]) { o.start(at); o.stop(at + dur + .05); }
  }
  function bass(m, at, dur, vel) {
    const f = hz(m), o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = .75; lp.type = "lowpass"; lp.frequency.value = 620;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(mix); env(g, at, .2 * vel, .012, .22, dur);
    for (const x of [o, o2]) { x.start(at); x.stop(at + dur + .05); }
  }
  function tune(m, at, dur, vel) {
    const f = hz(m), o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain();
    o.frequency.value = f; o2.type = "triangle"; o2.frequency.value = f * 2.003; g2.gain.value = .24;
    vib.frequency.value = 5.1; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(f * .0045, at + .3); vib.connect(vg); vg.connect(o.frequency);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(leadBus); env(g, at, .105 * vel, .028, .3, dur + .25);
    for (const x of [o, o2, vib]) { x.start(at); x.stop(at + dur + .3); }
  }
  function hit(at, type, freq, q, peak, len, rate = 1) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.playbackRate.value = rate; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    s.connect(f); f.connect(g); g.connect(mix); s.start(at, rnd() * 1.5); s.stop(at + len + .02);
  }
  function thud(at, from, to, peak, len, out = mix) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len * .5);
    g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + len + .02);
  }

  function writeBar(n, at) {
    const when = (step) => at + step * STEP + (step % 2 ? SWING : 0) + (rnd() - .5) * .008;
    const [root, shape, turn] = CHORDS[n % 8], part = Math.floor(n / 8), soft = part % 4 === 2, intro = n < 4;
    shape.forEach((m, i) => piano(m, when(0) + i * .014, BEAT * 3.2, .8 + rnd() * .25));
    (turn || shape).forEach((m, i) => piano(m, when(turn ? 4 : 5) + i * .012, BEAT * 1.7, .5 + rnd() * .2));
    if (n % 2 && rnd() < .5) shape.slice(1).forEach((m, i) => piano(m + 12, when(3) + i * .01, BEAT * .9, .3));
    bass(root, when(0), BEAT * 1.6, 1); bass(root, when(3), BEAT * .7, .7); bass(root + (n % 4 === 3 ? 12 : 7), when(6), BEAT * .9, .75);
    if (!intro) {
      for (let s = 0; s < 8; s++) hit(when(s), "highpass", 6800, .7, [.085, .034, .064, .034, .085, .038, .064, .044][s] * (.8 + rnd() * .4), s === 7 && rnd() < .35 ? .12 : .035);
      if (!soft && n >= 8) {
        thud(when(0), 124, 50, .4, .22); thud(when(5), 124, 50, .29, .2); if (n % 4 === 3) thud(when(7), 124, 50, .21, .18);
        for (const s of [2, 6]) { hit(when(s), "bandpass", 2100, .8, .17, .13, .9); thud(when(s), 210, 170, .05, .05); }
      }
    }
    if (n >= 8 && n % 2 === 0) {
      const which = ORDER[(n / 2) % ORDER.length];
      if (which >= 0) for (const [s, l, m] of TUNES[which]) tune(m, at + s * STEP + (s % 2 ? SWING : 0), l * STEP * .92, .8 + rnd() * .3);
    }
  }
  function tick() { while (nextBar < ac.currentTime + .5) { writeBar(bar++, nextBar); nextBar += BAR; } }

  return {
    get on() { return on; },
    toggle() {
      init(); if (ac.state !== "running") ac.resume();
      on = !on; const now = ac.currentTime;
      for (const g of [music, road]) { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); }
      if (on) {
        if (now > nextBar + .1 || !timer) { bar = 0; nextBar = t0 = now + .12; }
        music.gain.linearRampToValueAtTime(.62, now + 1.2); road.gain.linearRampToValueAtTime(.5, now + 2.5);
        clearInterval(timer); timer = setInterval(tick, 90); tick();
      } else {
        music.gain.linearRampToValueAtTime(0, now + .35); road.gain.linearRampToValueAtTime(0, now + .9);
        clearInterval(timer); timer = null;
      }
      return on;
    },
    // How far through the tune we are, in beats. The driver nods to it. Below zero when the radio is off.
    beat: () => on && ac ? (ac.currentTime - t0) / BEAT : -1,
    level() {
      if (!on || !analyser) { levels.fill(0); return levels; }
      analyser.getByteFrequencyData(bins);
      for (let i = 0; i < 7; i++) { const a = Math.floor(Math.pow(i / 7, 1.7) * 36) + 1, b = Math.floor(Math.pow((i + 1) / 7, 1.7) * 36) + 2; let v = 0; for (let k = a; k < b; k++) v = Math.max(v, bins[k]); levels[i] = Math.min(1, v / 205); }
      return levels;
    },
    click() {                                                    // the clunk of a key on the radio
      try { init(); if (ac.state !== "running") ac.resume(); const at = ac.currentTime + .005; thud(at, 340, 150, .16, .05, master); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = "highpass"; f.frequency.value = 2400; g.gain.setValueAtTime(.07, at); g.gain.exponentialRampToValueAtTime(.0001, at + .025); s.connect(f); f.connect(g); g.connect(master); s.start(at); s.stop(at + .04); } catch (err) { /* no sound on this browser */ }
    },
    hush(hidden) { if (!ac) return; if (hidden) ac.suspend(); else ac.resume(); },
  };
}
