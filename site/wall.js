/* One long wall. A scene is painted the way a muralist works: sketch, then flat colour, then shading and line,
   with the front of the work sweeping across it. The eyes are opened last, with the finishing touches. After that only small things move.
   The pictures are made in the background (easel.js). Here each one becomes a coat of paint that slides in behind a dry brush. The browser moves
   the coats by itself, on the graphics chip, so the painting stays smooth even while the page is busy. */
import { Brush, rnd, min, max } from './brush.js';
import { SCENES } from './scenes.js';
import { eyes } from './figure.js';
import { act, cutout, shapeOf, LIME } from './art.js';
import { ask } from './easel.js';
import { light } from './motion.js';
export { GROUND } from './art.js';

/* when each coat goes on and how long it takes, in seconds: the lines, the colour, the shading. Then the eyes */
const COATS = [[0, 1.3], [.6, 2.3], [1.9, 2.1]], EYES = [4.05, .5], PLASTER = .35;
/* the moment at which the moving things stand while they are painted in */
const POSE = 1.2;
const div = (name, ...kids) => { const e = document.createElement('div'); e.className = name; e.append(...kids); return e; };

export function panel(section, i, { sketchOnly = false } = {}) {
  const { set: name, edge } = section.dataset, S = SCENES[name], cv = section.querySelector('canvas'), ctx = cv.getContext('2d'), top = cv.cloneNode(), tx = top.getContext('2d'), coats = div('coats'); top.className = 'top'; cv.after(coats, top);
  /* at: seconds of painting done. done: finished once. up: the finished picture is on the wall. awake: holds pictures in memory */
  const me = { at: 0, done: false, up: false, awake: false, height: 0, gaze: 0 };
  let g, shape, shots = [], cuts = null, set = {}, cargo = '', turn = 0, laid = -1, begun = 0, blinkAt = 2 + rnd(i) * 3;
  const tall = () => g.h + g.over, live = new Brush(tx), fine = () => min(g.dpr, light ? 1.5 : 2), small = () => ({ ...g, dpr: fine() });

  const put = b => (key, box, draw, px, py, r = 0) => { const c = cuts[key] ??= cutout({ name, g: small() }, box, draw); b.at(px, py, 1, r, q => q.x.drawImage(c, ...box)); };
  const moving = (t, b = live) => act(b, name, g, t, { ...set, cargo }, put(b));
  /* the eyes: blinking, following the visitor. While they are being painted, k runs from 0 to 1: first one iris, then the other */
  function look(t, k) {
    const at = S.at?.(); if (!at) return; const blink = !set.still && t > blinkAt; if (t > blinkAt + .13) blinkAt = t + 2.4 + rnd(t) * 4;
    live.fine = at.fine ?? 1; live.at(g.x, g.y, g.z, 0, q => q.at(at.x, at.y, at.s, 0, r => eyes(r, me.gaze, blink ? 1 : 0, true, at.turn, k === undefined ? [1, 1] : [min(1, k / .4), max(0, min(1, (k - .5) / .4))]))); live.fine = 1;
  }
  const clear = x => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); };
  const stand = () => { clear(tx); tx.setTransform(fine(), 0, 0, fine(), 0, 0); };
  const blank = () => { const c = document.createElement('canvas'); c.width = Math.round(g.w * g.dpr); c.height = Math.round(tall() * g.dpr); c.style.cssText = `width:${g.w}px;height:${tall()}px`; return c; };
  /* a coat of paint: a window that slides in from the side, starting behind the words, while the picture in it stands still. Its front is a second,
     narrow window cut into bristles, so only that strip has to be cut out afresh. */
  function lay(k) {
    const W = g.w, c = blank(), x = c.getContext('2d'), reach = W * .3, how = { duration: COATS[k][1] * 1000, easing: 'cubic-bezier(.35,.15,.65,.85)', fill: 'both' }; x.drawImage(shots[k], 0, 0);
    if (k === 2) { x.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); moving(POSE, new Brush(x)); }
    const slide = (name, picture, wide, start) => {
      if (g.flip) picture.style.transform = 'scaleX(-1)'; const still = div('', picture), window = div(name, still), run = W + reach; window.style.width = wide + 'px';
      still.animate([{ transform: `translate3d(${run - start}px,0,0)` }, { transform: `translate3d(${-start}px,0,0)` }], how);
      window.animate([{ transform: `translate3d(${start - run}px,0,0)` }, { transform: `translate3d(${start}px,0,0)` }], how); return window;
    };
    const twin = blank(); twin.getContext('2d').drawImage(c, 0, 0); const front = slide('front', twin, reach, W); front.style.setProperty('--comb', `url(${new URL(`bristles-${(i + k) % 3 + 1}.webp`, import.meta.url)})`);
    const coat = div('coat', slide('body', c, W + 1, 0), front); coats.append(coat); laid = k;
    /* once it is dry it covers what lies under it, so that can go */
    coat.firstChild.getAnimations()[0].onfinish = () => { front.remove(); while (coat.previousSibling && coat.parentNode === coats) coat.previousSibling.remove(); };
  }
  /* lekhya: the bare plaster with a faint sketch */
  function sketch(c) { const x = c.getContext('2d'); clear(x); x.save(); if (shape) { x.scale(g.dpr, g.dpr); x.clip(shape); x.setTransform(1, 0, 0, 1, 0, 0); } x.fillStyle = LIME; x.fillRect(0, 0, c.width, c.height); x.restore(); x.globalAlpha = sketchOnly ? .62 : .42; x.drawImage(shots[0], 0, 0); x.globalAlpha = 1; return c; }
  /* fresh plaster fades in over whatever was there */
  function plaster() { coats.style.transform = g.flip ? 'scaleX(-1)' : ''; const c = sketch(blank()); if (g.flip) c.style.transform = 'scaleX(-1)'; coats.append(c); c.animate([{ opacity: 0 }, { opacity: 1 }], PLASTER * 1000); top.style.transition = ''; top.style.opacity = 0; begun = 1; me.at = -PLASTER; }
  const strip = () => { coats.replaceChildren(); laid = -1; begun = me.at = 0; };
  /* new sizes only take effect when there is a picture to show at that size */
  function fitCanvas() { for (const [c, k] of [[cv, g.dpr], [top, fine()]]) { const W = Math.round(g.w * k), H = Math.round(tall() * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } } }
  /* the finished picture goes up in one piece, its moving things and its eyes with it, and the coats come off */
  function hang(t) { fitCanvas(); clear(ctx); ctx.drawImage(shots[2], 0, 0); me.up = me.done = true; if (cuts) show(t); top.style.transition = 'none'; top.style.opacity = 1; strip(); }
  let base = 0; const show = t => { stand(); moving(set.still ? POSE : t - base); look(t); };
  const free = () => { for (const k of shots) k?.close?.(); shots = []; };

  return Object.assign(me, {
    fit(o) { g = { over: 0, ...o }; me.height = tall(); shape = shapeOf(name, edge, g, i); turn++; free(); strip(); cuts = null; me.up = false; for (const c of [cv, top, coats]) c.style.height = tall() + 'px'; },
    /* what the page knows: cargo on the boat, whether things may move */
    set(o) { set = o; if (o.cargo && o.cargo !== cargo) { cargo = o.cargo; turn++; cuts = null; if (!me.done) { free(); strip(); } } },
    /* orders the next missing picture, if there is one, and returns the promise of it */
    prepare() {
      me.awake = true; let job;
      if (sketchOnly) job = me.up ? null : 0; else if (me.done || set.still) job = !me.up && !shots[2] ? 2 : cuts ? null : 'cuts'; else job = [0, 1, 2].find(k => !shots[k]) ?? (cuts ? null : 'cuts');
      if (job === null) return null; const mine = turn;
      return ask({ type: job === 'cuts' ? 'sprites' : 'paint', name, i, g: job === 'cuts' ? small() : g, cargo, edge, stage: job }).then(got => {
        if (mine !== turn || !me.awake) return got.close?.(); if (job === 'cuts') cuts = got; else shots[job] = got;
        if (sketchOnly) { fitCanvas(); sketch(cv); free(); me.up = me.done = true; } else if (job === 2 && (me.done || set.still)) hang(0);
      });
    },
    /* far from the visitor: let go of the memory */
    sleep() { if (!me.awake) return; me.awake = me.up = false; turn++; free(); strip(); cuts = null; cv.width = cv.height = top.width = top.height = 1; },
    /* not in front of the visitor. A scene keeps its coats, so that it can be painted again at once; a large screen's are heavy, so there only the one being looked at does */
    spare(far) { if (me.up && (far || !light)) free(); },
    again() { if (sketchOnly) return; me.done = me.up = false; strip(); },
    /* the language changed: paint again, and keep the old picture up until the new one is ready */
    relabel() { turn++; cuts = null; free(); strip(); me.up = false; },
    /* dt seconds, t clock, go: may the work advance. Returns the stage at work, 5 when finished */
    draw(dt, t, go) {
      if (sketchOnly) return 5;
      if (me.done) { if (cuts && me.up) show(t); return 5; }
      if (set.still && shots[2]) { hang(t); return 5; } // paused halfway: show it finished
      me.busy = !!go; if (!shots[0] || !go) return shots[0] ? 0 : undefined;
      if (!begun) plaster(); else me.at += dt;
      /* a coat waits until its picture is ready */
      const k = laid + 1; if (k < 3 && me.at >= COATS[k][0]) { if (shots[k] && (k < 2 || cuts)) { if (!k) { fitCanvas(); sketch(cv); } lay(k); } else me.at = COATS[k][0]; }
      /* dvika: the eyes are opened */
      const u = (me.at - EYES[0]) / EYES[1]; if (laid === 2 && u >= 0) { if (u >= 1) { base = t - POSE; blinkAt = t + 2; hang(t); return 5; } stand(); look(0, u); top.style.transition = 'none'; top.style.opacity = 1; }
      return me.at < .1 ? 0 : me.at < .9 ? 1 : me.at < 2.2 ? 2 : me.at < EYES[0] ? 3 : 4;
    },
    face() { const at = S.at?.(); return at && g ? [g.x + at.x * g.z, g.y + at.y * g.z] : null; },
  });
}
