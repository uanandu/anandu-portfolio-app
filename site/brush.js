/* The brush. Every picture on the wall is made of these few strokes, and each one knows
   how it looks at three stages of a real Kerala mural:
   0 lekhya, the sketch on lime plaster. 1 varna, flat colour. 2 vartana and lekha, shaded edges and the black line. */

/* panchavarna, the five colours, and what the painters mixed from them */
export const C = {
  red: '#c4271a', deep: '#8c1710', wine: '#5c0f0b', orange: '#e8701a', gold: '#f2a51f', yellow: '#f8c646', skin: '#eb9a32',
  green: '#7f9440', leaf: '#4d6b2c', moss: '#2f4526', teal: '#7ba898', slate: '#456a6c', night: '#1d3638',
  black: '#1a1210', soot: '#2b1f1b', white: '#fbf1dc', lime: '#efe0c2', stone: '#4a423d',
};
const RIM = { [C.white]: '#8fa39a', [C.lime]: '#a98a5c', [C.gold]: '#cf3d12', [C.yellow]: '#dc6a14', [C.skin]: '#b8330f', [C.orange]: '#a51d0c', [C.red]: '#6d0d08', [C.deep]: '#3c0705', [C.green]: '#33481a', [C.leaf]: '#1c2f12', [C.moss]: '#101c0c', [C.teal]: '#2d5450', [C.slate]: '#16302f', [C.night]: '#0a1718', [C.black]: '#5a443a', [C.soot]: '#0c0706', [C.wine]: '#260403', [C.stone]: '#1f1a18' };
/* rows of shading hairs: reach, strength, and an uneven rhythm of hair and gap */
const HAIRS = [[2.5, .34, [1, 3.4, 1.3, 5.2, .9, 2.8, 1.2, 4.1]], [1.7, .4, [1.2, 2.1, 1, 3.3, 1.4, 1.8, .9, 2.6]], [.9, .55, [1.6, 1.1, 1.3, 1.7, 1.8, 1.2]]];
export const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
export const rnd = i => ((sin(i * 127.1 + 3.7) * 43758.5453) % 1 + 1) % 1;
export const P = d => typeof d === 'string' ? new Path2D(d) : d;
export const disc = (x, y, r, r2 = r, a = 0) => { const p = new Path2D; p.ellipse(x, y, r, r2, a, 0, 7); return p; };
export const poly = (pts, close = true) => { const p = new Path2D; pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); return p; };
export const rect = (x, y, w, h, r = 0) => { const p = new Path2D; p.roundRect(x, y, w, h, r); return p; };

/* a smooth curve through points; extra numbers in each point (such as a width) are carried along */
export function curve(pts, n = 10) {
  const out = [], g = i => pts[max(0, min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  out.push(pts.at(-1)); return out;
}
export const wire = pts => poly(curve(pts), false);
/* a limb, a lock of hair, a trunk: [x, y, half width] along a curve */
export function tube(pts, n = 10) {
  const c = curve(pts, n), L = [], R = [];
  c.forEach(([x, y, w], i) => { const a = c[max(0, i - 1)], b = c[min(c.length - 1, i + 1)], h = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h; L.push([x + nx * w, y + ny * w]); R.unshift([x - nx * w, y - ny * w]); });
  const p = new Path2D, [x0, y0, w0] = c[0], [x1, y1, w1] = c.at(-1), a0 = atan2(c[1][1] - y0, c[1][0] - x0), a1 = atan2(y1 - c.at(-2)[1], x1 - c.at(-2)[0]);
  p.moveTo(...L[0]); for (const q of L) p.lineTo(...q); if (w1 > .6) p.arc(x1, y1, w1, a1 + PI / 2, a1 - PI / 2, true); for (const q of R) p.lineTo(...q); if (w0 > .6) p.arc(x0, y0, w0, a0 - PI / 2, a0 - PI * 1.5, true); p.closePath(); return p;
}

export class Brush {
  /* fine: below 1 for a large picture, so its lines and hairs stay as slender as elsewhere */
  constructor(ctx, stage = 2) { this.x = ctx; this.stage = stage; this.fine = 1; ctx.lineJoin = ctx.lineCap = 'round'; }
  at(x, y, s, r, draw) { const c = this.x; c.save(); c.translate(x, y); if (r) c.rotate(r); Array.isArray(s) ? c.scale(...s) : c.scale(s, s); draw(this); c.restore(); return this; }
  clip(d, draw) { this.x.save(); this.x.clip(P(d)); draw(this); this.x.restore(); return this; }
  /* a filled form. depth: how far the shading creeps in from its edge.
     The shading is patravartana, as fine as the veins of a leaf: hairs laid close together, square to the edge, no two rows alike */
  fill(d, c, { depth = 14, ink = 2.4, rim = RIM[c] ?? C.wine, line = C.black, power = 1 } = {}) {
    const x = this.x, p = P(d);
    x.fillStyle = this.stage ? c : C.lime; x.fill(p);
    if (this.stage === 2 && depth) {
      x.save(); x.clip(p); x.strokeStyle = rim; x.globalAlpha = .15 * power; x.lineWidth = depth * 1.9; x.stroke(p);
      if (depth > 5) { x.lineCap = 'butt'; for (const [w, a, hairs] of HAIRS) { x.globalAlpha = a * power; x.lineWidth = depth * w; x.setLineDash(this.fine < 1 ? hairs.map(h => h * this.fine) : hairs); x.lineDashOffset = depth * w; x.stroke(p); } x.setLineDash([]); x.lineCap = 'round'; }
      else { x.globalAlpha = .3 * power; x.lineWidth = depth; x.stroke(p); }
      x.restore();
    }
    if (ink) this.line(p, ink, line);
    return this;
  }
  /* the black line, drawn with a cut reed: thin along the nib's slant, full across it */
  line(d, w = 2, c = C.black) {
    const x = this.x, p = P(d); x.setLineDash([]); w *= this.fine;
    if (this.stage < 2) { x.lineWidth = min(w, 1.8 * this.fine); x.strokeStyle = this.stage ? '#7d2413' : '#b0553a'; x.stroke(p); return this; }
    x.strokeStyle = c; if (w < 1.3 * this.fine || w > 6) { x.lineWidth = w; x.stroke(p); return this; }
    x.lineWidth = w * .72; const n = w * .3; for (const k of [-1, 1]) { x.translate(k * n, k * n * .8); x.stroke(p); x.translate(-k * n, -k * n * .8); } return this;
  }
  /* pearls along a line, on a dark thread */
  beads(d, r = 5, c = C.white, bed = C.wine) {
    const x = this.x, p = P(d); if (this.stage === 0) return this.line(p, 1);
    x.setLineDash([]); if (bed) { x.strokeStyle = bed; x.lineWidth = r * 1.7; x.stroke(p); }
    x.strokeStyle = c; x.lineWidth = r; x.setLineDash([.01, r * 1.35]); x.stroke(p); x.setLineDash([]); return this;
  }
  /* a gold band with pearls down its middle */
  band(d, w = 12, c = C.gold, pearl = true) { const x = this.x, p = P(d); x.setLineDash([]); x.lineCap = 'butt'; for (const [k, s] of [[w + 4, C.black], [w, c], [w * .62, this.stage === 2 ? RIM[c] ?? C.red : c]]) { x.lineWidth = k; x.strokeStyle = this.stage === 2 ? s : this.stage ? (k > w ? '#7d2413' : s) : (k > w ? '#b0553a' : C.lime); x.stroke(p); } x.lineCap = 'round'; if (pearl && this.stage === 2) { x.strokeStyle = C.white; x.lineWidth = w * .36; x.setLineDash([.01, w * .56]); x.stroke(p); x.setLineDash([]); } return this; }
  jewel(x, y, r, c = C.red) { this.fill(disc(x, y, r), C.gold, { depth: r * .5, ink: 1.6 }); this.fill(disc(x, y, r * .55), c, { depth: r * .4, ink: 1.2 }); if (this.stage === 2) { this.x.fillStyle = C.white; this.x.fill(disc(x - r * .16, y - r * .18, r * .15)); } return this; }
  flower(x, y, r, n = 8, c = C.gold, eye = C.red, a = 0) { for (let i = 0; i < n; i++) this.at(x, y, 1, a + i / n * PI * 2, b => b.fill(`M0,0 C${-r * .42},${-r * .5} ${-r * .3},${-r} 0,${-r} C${r * .3},${-r} ${r * .42},${-r * .5} 0,0Z`, c, { depth: r * .22, ink: 1.4 })); return this.fill(disc(x, y, r * .28), eye, { depth: r * .1, ink: 1.4 }); }
  /* the curling leaf that fills every gap on a Kerala wall */
  leaf(x, y, l, a, side = 1, c = C.gold, o = {}) { return this.at(x, y, [1, side], 0, b => b.at(0, 0, 1, a * side, q => { q.fill(`M0,0 C${l * .12},${-l * .34} ${l * .55},${-l * .52} ${l * .92},${-l * .3} C${l * 1.12},${-l * .16} ${l * 1.02},${l * .1} ${l * .84},${l * .02} C${l * .95},${-l * .1} ${l * .8},${-l * .2} ${l * .66},${-l * .1} C${l * .45},${l * .06} ${l * .2},${l * .1} 0,0Z`, c, { depth: l * .16, ink: 1.6, ...o }); if (o.ink !== 0 && l > 16) q.line(`M${l * .1},${-l * .05} C${l * .3},${-l * .25} ${l * .55},${-l * .32} ${l * .8},${-l * .2}`, 1, RIM[c]); })); }
  /* a creeper scroll: one spiral stem with tongues of leaf thrown off its back and a flower at its eye */
  scroll(x, y, r, a = 0, side = 1, c = C.gold, eye = 'flower', o = {}) {
    return this.at(x, y, [side, 1], 0, b => b.at(0, 0, 1, a, q => {
      const N = 28, T = PI * 2.9, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, th = t * T, k = r * (1 - t * .74); pts.push([cos(th) * k, sin(th) * k, r * .06 * (1 - t * .55)]); }
      for (let i = N - 3; i >= 0; i--) { const [px, py] = pts[i], th = i / N * T, f = 1 - i / (N * 1.35); if (i % 2 === 0) q.leaf(px, py, r * .66 * f, th + 1.0, 1, c, o); else if (i < 18) q.leaf(px, py, r * .36 * f, th + PI + .7, 1, c, o); }
      q.fill(tube(pts, 3), c, { depth: r * .05, ink: 1.5, ...o }); if (eye === 'flower') q.flower(0, 0, r * .27, 6, C.white, C.red); else if (eye) q.fill(disc(0, 0, r * .12), eye, { depth: 2, ink: 1.4, ...o });
    }));
  }
  /* a lotus seen from the side */
  lotus(x, y, r, c = C.white, open = 1) {
    return this.at(x, y, 1, 0, b => { const petal = (a, k, col) => b.at(0, 0, 1, a, q => q.fill(`M0,0 C${-r * .36 * k},${-r * .3} ${-r * .3 * k},${-r * .8} 0,${-r} C${r * .3 * k},${-r * .8} ${r * .36 * k},${-r * .3} 0,0Z`, col, { depth: r * .18, ink: 1.7, rim: C.red, power: .8 })); for (const a of [-1.3, 1.3, -.95, .95]) petal(a * open, .9, c); for (const a of [-.55, .55]) petal(a * open, 1, c); petal(0, 1.1, c); for (const a of [-1.15, 1.15]) b.at(0, 0, 1, a * open, q => q.fill(`M0,${r * .06} C${-r * .2},${-r * .1} ${-r * .16},${-r * .4} 0,${-r * .55} C${r * .16},${-r * .4} ${r * .2},${-r * .1} 0,${r * .06}Z`, C.leaf, { depth: r * .1, ink: 1.4 })); });
  }
  text(s, x, y, size, c = C.black, font = '700 {}px "Anandu Hand", "Noto Sans Malayalam", "Malayalam Sangam MN", "Nirmala UI", sans-serif', align = 'center') { const k = this.x; if (!this.stage) return this; k.font = font.replace('{}', size); k.textAlign = align; k.textBaseline = 'middle'; k.fillStyle = c; k.fillText(s, x, y); return this; }
}
