/* The koothumadam: a long cloth, twenty-one lamps behind it, and leather puppets pressed against the light. */
import { PI, sin, cos, min, max, abs } from './brush.js';
import { SCENES, cast, parts, bodyKey } from './puppets.js';
import { sheet } from './sheet.js';
import { ask } from './easel.js';
import * as motion from './motion.js';
const LAMPS = 21;
const ease = u => u < 0 ? 0 : u > 1 ? 1 : 1 - (1 - u) ** 3, mix = (a, b, u) => a + (b - a) * u;

/* onReady: called when new pieces arrive, so a resting page knows to draw them */
export function theatre(cv, onReady = () => { }) {
  const x = cv.getContext('2d', { alpha: false }); let W = 0, HH = 0, cloth = 0, dpr = 1, z = 1, span = 1, skins = {}, base, glow, lamps, veil, now = -1, from = 0, since = 0, heroX = 0, heroS = 1, shrink = 1, last = 0, lit = 0, clock = 0;
  function size(width, height, edge) { if (width === W && height === HH) return; W = width; HH = height; cloth = edge; dpr = min(devicePixelRatio || 1, motion.light ? 1.5 : 2); cv.width = W * dpr; cv.height = HH * dpr; z = min(cloth / 676, W / 1180); span = min(W / 2 / z - 170, 640); skins = {}; lamps = null; asked.clear(); turn++; order(next ?? now); order((next ?? now) + 1);
    /* the cloth, unlit: warm cotton with a faint weave */
    base = sheet(W * dpr, HH * dpr); const b = base.getContext('2d'); b.scale(dpr, dpr); b.fillStyle = '#0b0503'; b.fillRect(0, 0, W, HH); const g = b.createLinearGradient(0, 0, 0, cloth); for (const [o, c] of [[0, '#9a5a24'], [.24, '#d39a55'], [.54, '#efc78b'], [.8, '#dca661'], [1, '#a9672c']]) g.addColorStop(o, c); b.fillStyle = g; b.fillRect(0, 0, W, cloth); b.globalAlpha = .07; b.fillStyle = '#2a0f04'; for (let y = 0; y < cloth; y += 3) b.fillRect(0, y, W, 1); for (let u = 0; u < W; u += 3) b.fillRect(u, 0, 1, cloth); b.globalAlpha = 1;
    glow = sheet(256, 256); const k = glow.getContext('2d'), r = k.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,222,176,.3)'); r.addColorStop(.3, 'rgba(255,176,104,.1)'); r.addColorStop(1, 'rgba(255,140,40,0)'); k.fillStyle = r; k.fillRect(0, 0, 256, 256); }
  /* the cutting is done in the background; until a piece arrives, the scene before it stays on the cloth */
  const asked = new Set; let turn = 0;
  function order(i) {
    if (i < 0 || i >= SCENES.length || !z || asked.has(i)) return; asked.add(i); const mine = turn, need = parts(i, span < 500).filter(p => !skins[p.key]).map(p => p.key);
    ask({ type: 'puppets', i, narrow: span < 500, need, z, dpr }).then(got => { if (mine === turn) Object.assign(skins, got); onReady(); });
  }
  const ready = i => parts(i, span < 500).every(p => skins[p.key]);
  function put(key, px, py, s, { r = 0, flip = 1, near = 1, a = 1 } = {}) { const sk = skins[key]; if (!sk) return; const [bx, by, bw, bh] = sk.box; x.save(); x.translate(px, py); x.rotate(r); x.scale(s * flip * mix(1.09, 1, near), s * mix(1.09, 1, near)); x.imageSmoothingQuality = 'high'; if (near < 1) { x.globalAlpha = a * (1 - near) * .8; x.drawImage(sk.f, bx, by, bw, bh); } if (near > 0) { x.globalAlpha = a * near * .94; x.drawImage(sk.a, bx, by, bw, bh); } x.restore(); }
  const stick = (px, py, y1, k = 5) => { x.strokeStyle = 'rgba(18,7,3,.82)'; x.lineWidth = k * z; x.beginPath(); x.moveTo(px, py); x.lineTo(px, y1); x.stroke(); };

  function hero(S, i, t, u) {
    const [hx, look, [r1, r2], held, lift = 0, small = 1] = S.hero, to = hx * span * z, X = mix(from, to, ease(u)), walk = u < 1 ? sin(u * PI * 6) : 0, Y = cloth - (lift * z) * ease(u) - abs(walk) * 7 * z, s = z * .86 * mix(small === shrink ? small : shrink, small, ease(u)), k = bodyKey(look); heroX = X; heroS = mix(shrink, small, ease(u)); const cx = W / 2 + X, tilt = walk * .02 + sin(t * .9) * .006;
    stick(cx, Y - 330 * s, HH, 4); put(k, cx, Y, s, { r: tilt, near: mix(.72, 1, min(1, u * 1.4)) });
    /* the one moving arm: it speaks while the text is read */
    const a1 = r1 + 1.05 + sin(t * 1.7) * .05 + walk * .12, a2 = a1 + r2 + sin(t * 2.3 + 1) * .1, sx = cx + 82 * s, sy = Y - 492 * s, ex = sx + cos(a1) * 98 * s, ey = sy + sin(a1) * 98 * s, px = ex + cos(a2) * 112 * s, py = ey + sin(a2) * 112 * s;
    stick(px, py, HH, 2.6); if (held) { const q = held === 'plumb' ? sin(t * 1.6) * .07 : 0; put('held' + held, px, py - (held === 'laptop' ? 6 * s : 0), s, { r: q, a: ease(u * 2 - 1) }); }
    put('low' + (held ? 'h' : 'o'), ex, ey, s, { r: a2 }); put('up', sx, sy, s, { r: a1 });
  }
  function pieces(i, t, u, out) {
    for (const { key, box, x: at, y: py, s, move, flip } of cast(i, span < 500)) {
      const [px, pin = 0] = [at].flat(), side = px < 0 ? -1 : 1, f = out ? 1 - ease(u * 1.5) : ease(u * 1.15), far = (W / 2 + 420 * z) * side, X = W / 2 + mix(far, (px * span + pin) * z, f); let Y = cloth - py * z, r = 0;
      if (!f) continue; if (move === 'fly') { Y += sin(t * 1.1 + px * 3) * 16 * z; r = sin(t * 1.1 + px * 3 + 1) * .05; } if (move === 'float') Y += sin(t * .6) * 6 * z; if (move === 'carry') { Y -= abs(sin(t * 2.4 + px * 4)) * 5 * z; r = sin(t * 2.4 + px * 4) * .025; } if (move === 'nod') r = sin(t * 1.2) * .008; if (move === 'graze') r = sin(t * .7) * .02; if (move === 'spin') r = t * .9; r += (1 - f) * .05 * side;
      if (move && move !== 'spin') stick(X, Y - abs(box[1]) * .3 * z * s, HH, 4); put(key, X, Y, z * s, { r, flip, near: f });
    }
  }
  /* what stays the same from frame to frame is drawn once: the cloth with every lamp lit, and the dark edges with the garland */
  function light(q, t, all) {
    q.save(); q.beginPath(); q.rect(0, 0, W, cloth); q.clip(); q.globalCompositeOperation = 'lighter'; const gap = W / LAMPS, ly = cloth * .56;
    for (let i = 0; i < LAMPS; i++) { const on = max(0, min(1, all - i)); if (!on) continue; const f = .76 + .1 * sin(t * 7.3 + i * 2.7) + .08 * sin(t * 12.9 + i * 5.1), R = max(gap * 1.5, cloth * .34) * (1 + (f - .82) * .08); q.globalAlpha = on * f * min(1, .3 + gap / 130); q.drawImage(glow, (i + .5) * gap - R, ly - R, R * 2, R * 2); }
    q.restore();
  }
  function bake() {
    lamps = sheet(W * dpr, HH * dpr); const l = lamps.getContext('2d'); l.drawImage(base, 0, 0); l.scale(dpr, dpr); light(l, 1.3, LAMPS);
    veil = sheet(W * dpr, HH * dpr); const q = veil.getContext('2d'); q.scale(dpr, dpr);
    const v = q.createLinearGradient(0, 0, 0, cloth); v.addColorStop(0, 'rgba(11,5,3,.72)'); v.addColorStop(.16, 'rgba(11,5,3,0)'); v.addColorStop(.9, 'rgba(11,5,3,0)'); v.addColorStop(1, 'rgba(11,5,3,.4)'); q.fillStyle = v; q.fillRect(0, 0, W, cloth); const e = q.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(11,5,3,.75)'); e.addColorStop(.1, 'rgba(11,5,3,0)'); e.addColorStop(.9, 'rgba(11,5,3,0)'); e.addColorStop(1, 'rgba(11,5,3,.75)'); q.fillStyle = e; q.fillRect(0, 0, W, cloth);
    q.fillStyle = '#0b0503'; q.fillRect(0, cloth, W, HH - cloth); garland(q);
  }
  function draw(ms) {
    const dt = min(.05, (ms - last) / 1000); last = ms; if (motion.still) lit = LAMPS; else clock += dt; const t = clock + 3; if (now < 0 || !base) return; if (lit < LAMPS) lit = min(LAMPS, lit + dt * 12); since += dt; const u = motion.still ? 1 : since / 1.15;
    if (!lamps) bake(); const all = lit === LAMPS; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(all ? lamps : base, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* the whole cloth breathes a little as the wicks do */
    x.fillStyle = `rgba(20,8,3,${.05 + .035 * sin(t * 5.1) + .025 * sin(t * 11.7) + .9 * (1 - lit / LAMPS)})`; x.fillRect(0, 0, W, cloth); if (!all) light(x, t, lit); const gap = W / LAMPS, ly = cloth * .56; x.save(); x.beginPath(); x.rect(0, 0, W, cloth); x.clip();
    /* the flames themselves, seen through the cotton */
    for (let i = 0; i < LAMPS; i++) { const on = max(0, min(1, lit - i)); if (!on) continue; const k = min(1, max(.45, cloth / 520)), fx = (i + .5) * gap, w1 = sin(t * 8 + i * 1.9) * 2.4 * k, h1 = (30 + sin(t * 10 + i * 3.3) * 4) * k * on; for (const [q, c] of [[1.7, 'rgba(255,240,200,.45)'], [1, '#fffbea']]) { x.fillStyle = c; x.beginPath(); x.moveTo(fx, ly + 4 * k); x.bezierCurveTo(fx - 7 * k * q, ly - 4 * k, fx - 4 * k * q, ly - h1 * .6, fx + w1, ly - h1 * (q > 1 ? 1.15 : 1)); x.bezierCurveTo(fx + 5 * k * q, ly - h1 * .5, fx + 7 * k * q, ly - 3 * k, fx, ly + 4 * k); x.fill(); } }
    const shown = min(1, lit / 9); if (shown > .05) { x.globalAlpha = shown; if (prev >= 0 && u < .8) pieces(prev, t, u, true); pieces(now, t, u); hero(SCENES[now], now, t, min(1, u)); }
    x.restore();
    /* edges fall into the dark of the playhouse; the lower cloth is black */
    x.drawImage(veil, 0, 0, W, HH);
  }
  /* jasmine and marigold, looped along the edge */
  function garland(x) { const n = max(2, Math.round(W / 330)), gw = W / n, sag = (HH - cloth) * .62, step = 9; for (let i = 0; i < n; i++) { const c = Math.ceil(gw / step); for (let k = 0; k <= c; k++) { const q = k / c, a = i * gw + q * gw, b = cloth + 4 + sin(q * PI) * (sag); x.fillStyle = k % 9 === 4 ? '#c9761d' : ['#b7a47c', '#d3c197', '#94825c'][(k * 7 + i) % 3]; x.beginPath(); x.arc(a, b + (k % 2) * 3 - 1.5, 4.1, 0, 7); x.fill(); } } }
  let prev = -1, next = null;
  function change(i) {
    prev = now; shrink = now < 0 ? SCENES[i].hero[5] ?? 1 : heroS; from = now < 0 ? SCENES[i].hero[0] * span * z : heroX; now = i; since = prev < 0 ? 9 : 0; order(i + 1);
    /* keep the pieces of three scenes, let the rest go */
    for (const k in skins) { const m = k.match(/^s(\d)/); if (m && ![prev, i, i + 1].includes(+m[1])) { delete skins[k]; asked.delete(+m[1]); } }
  }
  return {
    size, go(i) { next = i === now ? null : i; order(i); },
    /* says whether anything is still on its way */
    draw(ms) { if (next !== null && z && ready(next)) { const i = next; next = null; change(i); } draw(ms); return next !== null || since < 1.3 || lit < LAMPS; },
    relabel() { skins = {}; asked.clear(); turn++; order(now); order(now + 1); },
  };
}
export const COUNT = SCENES.length;
