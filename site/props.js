/* Things painted round the figure. Units are the scene's own: the ground line is y = 800. */
import { C, PI, sin, cos, min, abs, rnd, disc, rect, tube, wire, poly, P, curve } from './brush.js';

/* bumps round an ellipse: clouds, cloth hems, tree crowns */
export const scallop = (x, y, rx, ry, n, k = .55) => { const p = new Path2D, at = i => [x + cos(i / n * PI * 2) * rx, y + sin(i / n * PI * 2) * ry]; p.moveTo(...at(0)); for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y; p.bezierCurveTo(a[0] + mx * k * .5, a[1] + my * k * .6, b[0] + mx * k * .5, b[1] + my * k * .6, ...b); } p.closePath(); return p; };
export function cloud(b, x, y, w, h, c = C.white) { b.fill(scallop(x, y, w, h, 13), c, { depth: h * .3, ink: 2.2 }); for (const [u, v, r, d] of [[-.5, .1, .4, 1], [.05, -.25, .45, -1], [.52, .12, .38, 1]]) b.line(wire(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2.2, k = h * r * (1 - i / 10); return [x + w * u + cos(a) * k * d, y + h * v + sin(a) * k]; })), 1.6, '#456a6c'); }

/* water as rows of scales, the way ponds and seas are written on the wall */
export function water(b, x0, x1, y0, y1, c = C.slate) {
  b.fill(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), c, { depth: 0, ink: 0 }); if (!b.stage) return;
  b.clip(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), q => { const r = 34; for (let j = 0, y = y0 - 6; y < y1 + r; y += 21, j++) for (let x = x0 - r + (j % 2) * r; x < x1 + r; x += r * 2) { if (b.stage === 2) { q.line(`M${x - r},${y + 14} Q${x},${y - 14} ${x + r},${y + 14}`, 2.4, '#16302f'); q.line(`M${x - r + 9},${y + 16} Q${x},${y - 5} ${x + r - 9},${y + 16}`, 1.7, C.teal); q.line(`M${x - r + 19},${y + 17} Q${x},${y + 4} ${x + r - 19},${y + 17}`, 1.3, '#d7e2cf'); } else q.line(`M${x - r},${y + 14} Q${x},${y - 14} ${x + r},${y + 14}`, 1); } });
  b.beads(`M${x0},${y0} H${x1}`, 6, C.white, C.night);
}
export function fish(b, x, y, s = 1, d = 1, c = C.gold) { b.at(x, y, [s * d, s], 0, q => { q.fill('M-40,0 C-58,-24 -70,-26 -78,-22 C-70,-8 -70,8 -78,22 C-70,26 -58,24 -40,0Z', C.red, { depth: 8, ink: 1.8 }).fill('M-8,-20 C4,-38 22,-34 30,-16Z', C.red, { depth: 6, ink: 1.6 }).fill('M-46,0 C-24,-30 30,-30 52,-2 C30,26 -24,28 -46,0Z', c, { depth: 13 }); for (let i = 0; i < 4; i++) q.line(`M${-24 + i * 13},-12 q9,12 0,24`, 1.4, '#a5290d'); q.fill(disc(34, -5, 5.5), C.white, { depth: 0, ink: 1.5 }).fill(disc(35, -5, 2.2), C.black, { depth: 0, ink: 0 }); }); }

/* a standing oil lamp, nilavilakku. The flames are drawn live */
export function lamp(b, x, y, s = 1) { b.at(x, y, s, 0, q => { const G = (d, k = 8) => q.fill(d, C.gold, { depth: k, ink: 2 }); G('M-46,0 C-44,-16 -26,-20 -14,-30 L14,-30 C26,-20 44,-16 46,0Z'); G(rect(-9, -190, 18, 164, 5)); for (const [v, w] of [[-44, 17], [-78, 14], [-112, 19], [-146, 14]]) G(disc(0, v, w, 8), 5); G('M-54,-206 C-40,-182 40,-182 54,-206 C40,-198 -40,-198 -54,-206Z'); G('M-54,-206 C-40,-216 40,-216 54,-206 C40,-196 -40,-196 -54,-206Z', 5); G('M-7,-210 C-12,-236 -16,-244 0,-272 C16,-244 12,-236 7,-210Z'); q.beads('M-44,-196 Q0,-180 44,-196', 4, C.white, null); }); }
export function flame(b, x, y, s, t, i = 0) { const w = sin(t * 9 + i * 2.1) * 2.4 + sin(t * 5.3 + i) * 2; b.at(x, y, s, 0, q => { q.fill(`M0,4 C-13,-4 -9,-20 ${w},-38 C10,-20 13,-4 0,4Z`, C.orange, { depth: 0, ink: 1.4 }).fill(`M0,2 C-6,-4 -4,-12 ${w * .5},-22 C5,-12 6,-4 0,2Z`, C.yellow, { depth: 0, ink: 0 }); }); }
export const flamesOf = (x, y, s) => [-46, -23, 23, 46].map((u, i) => [x + u * s, y + (-206 - (abs(u) < 30 ? 3 : 0)) * s, s * .62, i]);

/* the arch of light behind an important figure, edged with leaf flames */
export const archPath = (x, y, w, h) => `M${x - w},${y} C${x - w * 1.02},${y - h * .3} ${x - w * 1.16},${y - h * .44} ${x - w * 1.08},${y - h * .62} C${x - w * .98},${y - h * .88} ${x - w * .42},${y - h * .98} ${x},${y - h} C${x + w * .42},${y - h * .98} ${x + w * .98},${y - h * .88} ${x + w * 1.08},${y - h * .62} C${x + w * 1.16},${y - h * .44} ${x + w * 1.02},${y - h * .3} ${x + w},${y}`;
export function arch(b, x, y, w, h, ground = C.slate, tongue = C.gold) {
  const d = archPath(x, y, w, h), pts = [], bez = (p, t) => { const m = 1 - t; return [0, 1].map(k => m * m * m * p[0][k] + 3 * m * m * t * p[1][k] + 3 * m * t * t * p[2][k] + t * t * t * p[3][k]); }, S = [[[-1, 0], [-1.02, .3], [-1.16, .44], [-1.08, .62]], [[-1.08, .62], [-.98, .88], [-.42, .98], [0, 1]]].map(s => s.map(([u, v]) => [u * w, -v * h]));
  for (const s of S) for (let i = 0; i < 8; i++) pts.push(bez(s, i / 8)); pts.push([0, -h]);
  /* no tongue colour: a plain carved doorway, for people. The leaf flames are for the gods */
  if (tongue) for (let i = 1; i < pts.length; i++) { const [u, v] = pts[i], [p, q] = pts[i - 1], a = Math.atan2(v - q, u - p); for (const m of i === pts.length - 1 ? [-1, 1] : [-1, 1]) b.at(x, y, [m, 1], 0, k => { k.leaf(u, v, 58, a - 1.15, 1, i % 2 ? tongue : C.red); }); }
  if (tongue) b.at(x, y - h, 1, 0, q => q.fill('M-22,6 C-34,-26 -12,-34 0,-72 C12,-34 34,-26 22,6Z', tongue, { depth: 9 }).jewel(0, -14, 11));
  b.fill(d + 'Z', ground, { depth: 34, ink: 0 }); b.line(d, 34, C.black).line(d, 30, C.red); b.beads(P(d), 7, C.white, null); for (const k of [.955, 1.045]) b.line(archPath(x, y, w * k, h * (k < 1 ? .965 : 1.03)), 5, C.black).line(archPath(x, y, w * k, h * (k < 1 ? .965 : 1.03)), 3, C.gold);
}
/* a disc of light: red ground, pearls, a scalloped white rim and a ring of lotus petals */
export function halo(b, x, y, r, c = C.gold) {
  for (const [n, k, col] of [[22, 1.5, C.red], [22, 1.38, C.orange]]) for (let i = 0; i < n; i++) b.at(x, y, 1, (i + (k > 1.4 ? .5 : 0)) / n * PI * 2, q => q.fill(`M${-r * .13},${-r * 1.02} C${-r * .19},${-r * 1.2} ${-r * .08},${-r * (k - .1)} 0,${-r * k} C${r * .08},${-r * (k - .1)} ${r * .19},${-r * 1.2} ${r * .13},${-r * 1.02}Z`, col, { depth: r * .06, ink: 1.8 }));
  b.fill(scallop(x, y, r * 1.1, r * 1.1, 34, .16), C.white, { depth: 7, ink: 2 }); b.fill(disc(x, y, r), C.red, { depth: r * .12 }); b.beads(disc(x, y, r * .93), 7, C.white, null); b.fill(disc(x, y, r * .84), c, { depth: r * .3 }); b.beads(disc(x, y, r * .74), 5, C.red, null);
}
/* a wooden veranda bench, with a woven mat on it */
export function bench(b, x, y, w, h) {
  for (const d of [-1, 1]) for (const u of [.86, .3]) b.at(x + d * w * u, y, [d, 1], 0, q => q.fill(`M-15,${-h + 20} H15 C10,${-h * .55} 24,${-h * .4} 14,${-h * .24} L20,0 H-20 L-14,${-h * .24} C-24,${-h * .4} -10,${-h * .55} -15,${-h + 20}Z`, '#8f4419', { depth: 9 }));
  b.fill(rect(x - w * .92, y - h * .42, w * 1.84, 13, 3), '#6d2f10', { depth: 4 }); b.fill(rect(x - w, y - h + 6, w * 2, 28, 5), C.orange, { depth: 10 }); for (let i = 0; i < 9; i++) b.flower(x + (i / 8 - .5) * w * 1.8, y - h + 21, 9, 6, C.gold, C.red, 0);
  b.fill(rect(x - w * .8, y - h - 7, w * 1.6, 17, 3), C.gold, { depth: 6 }); for (let i = 0; i <= 26; i++) b.line(`M${x + (i / 26 - .5) * w * 1.56},${y - h - 5} v12`, 1.6, i % 2 ? C.red : '#8f4419');
}
/* Pooram night: a rocket opening in the sky */
export function firework(b, x, y, r, c = C.gold, c2 = C.white) { for (let i = 0; i < 18; i++) b.at(x, y, 1, i / 18 * PI * 2, q => { const k = r * (i % 2 ? 1 : .74); q.fill(`M-2,${-r * .2} C-1,${-k * .6} -5,${-k * .84} 0,${-k} C5,${-k * .84} 1,${-k * .6} 2,${-r * .2}Z`, i % 2 ? c : c2, { depth: 0, ink: 1 }); q.fill(disc(0, -k - 9, i % 2 ? 5 : 3.6), i % 2 ? c2 : c, { depth: 0, ink: 1 }); }); b.fill(disc(x, y, r * .1), c2, { depth: 0, ink: 1 }); }
/* moulded seat */
export function plinth(b, x, y, w, h = 70, c = C.orange) { const k = (u, v, a, r = 4, col = c) => b.fill(rect(x - u, y - v, u * 2, a, r), col, { depth: a * .4, ink: 2.2 }); k(w, h, h * .26, 6); k(w * .9, h * .76, h * .16, 2, C.red); k(w * .82, h * .62, h * .3, 10); k(w * .9, h * .34, h * .14, 2, C.gold); k(w * 1.04, h * .22, h * .22, 5); b.beads(`M${x - w * .78},${y - h * .47} H${x + w * .78}`, 6, C.white, null); b.beads(`M${x - w * .92},${y - h * .87} H${x + w * .92}`, 5, C.yellow, null); }
export function lotusSeat(b, x, y, w) { const n = 9; for (const [row, c] of [[0, C.red], [1, '#f3b8a0']]) for (let i = 0; i < n + row; i++) { const u = (i / (n - 1 + row) - .5) * 2, a = u * 1.15; b.at(x + u * w * .8, y - 28 + abs(u) * -8, 1, a + (row ? 0 : .06), q => q.fill(row ? 'M-24,-6 C-34,24 -14,44 0,54 C14,44 34,24 24,-6Z' : 'M-22,-8 C-30,-34 -10,-46 0,-56 C10,-46 30,-34 22,-8Z', c, { depth: 11, rim: C.deep })); } b.band(`M${x - w * .84},${y - 38} Q${x},${y - 18} ${x + w * .84},${y - 38}`, 16); }

export function laptop(b, x, y, s = 1, r = 0) { b.at(x, y, s, r, q => {
  q.fill(rect(-92, -122, 184, 122, 9), C.gold, { depth: 9 }).fill(rect(-80, -110, 160, 99, 4), C.black, { depth: 6, rim: '#3b2a22' }); q.beads('M-86,-116 H86', 3.6, C.white, null);
  if (q.stage) [[0, 34, C.yellow], [0, 62, C.white], [1, 42, C.teal], [1, 78, C.orange], [2, 30, C.white], [1, 54, C.yellow], [0, 22, C.teal]].forEach(([i, w, c], k) => { q.line(`M${-68 + i * 14},${-98 + k * 13} h${w}`, 4.4, c); if (k % 2) q.line(`M${-68 + i * 14 + w + 12},${-98 + k * 13} h${18 + k * 3}`, 4.4, C.red); });
  q.fill('M-104,0 L104,0 L112,14 C112,20 104,20 100,20 L-100,20 C-104,20 -112,20 -112,14Z', C.orange, { depth: 6 });
}); }
/* palm-leaf book, tied with cord */
export function grantha(b, x, y, s = 1, r = 0, text = '') { b.at(x, y, s, r, q => { for (let i = 3; i >= 0; i--) q.fill(rect(-96 + i * 2, -14 + i * 9, 192, 20, 4), i % 2 ? '#e2c98d' : C.lime, { depth: 5, ink: 1.8 }); if (q.stage === 2) for (const v of [-9, -3]) q.line(`M-84,${v} h58 M-14,${v} h28 M26,${v} h56`, 1.2, '#7d2413'); for (const u of [-20, 20]) q.fill(disc(u, -4, 3), C.red, { depth: 0, ink: 1 }); q.line('M-20,-4 C-24,40 -40,46 -30,70 M20,-4 C24,36 6,50 16,76', 2, C.red); if (text) q.text(text, 0, -5, 15); }); }
export function leafNote(b, x, y, w, h, text, r = 0, c = C.lime, ink = C.black, size = h * .52) { b.at(x, y, 1, r, q => { q.fill(`M${-w / 2},${-h / 2} L${w / 2},${-h / 2 + 2} L${w / 2 + h * .22},0 L${w / 2},${h / 2 - 1} L${-w / 2},${h / 2} L${-w / 2 - h * .22},0Z`, c, { depth: h * .24, ink: 2 }); q.fill(disc(-w / 2 + 2, 0, h * .09), C.red, { depth: 0, ink: 1 }); if (q.stage === 2) q.line(`M${-w / 2 + 6},${-h * .33} H${w / 2 - 4} M${-w / 2 + 6},${h * .33} H${w / 2 - 4}`, 1, '#a5521f'); /* words by hand, commands in plain type, because every character of a command counts */ q.text(text, h * .05, h * .04, size, ink, /[-\d]|TABLE/.test(text) ? '700 {}px "Anandu Wall", sans-serif' : undefined); }); }
export function wheel(b, x, y, r, a = 0) { b.at(x, y, 1, a, q => { for (let i = 0; i < 8; i++) q.at(0, 0, 1, i * PI / 4, k => { k.fill(tube([[0, 0, r * .05], [0, -r * .5, r * .075], [0, -r * .86, r * .05], [0, -r * 1.16, r * .085], [0, -r * 1.3, r * .05]]), C.orange, { depth: 5, ink: 1.8 }); }); q.line(disc(0, 0, r * .84), r * .2, C.black).line(disc(0, 0, r * .84), r * .16, C.gold).line(disc(0, 0, r * .84), r * .07, C.red); q.beads(disc(0, 0, r * .84), r * .055, C.white, null); q.flower(0, 0, r * .3, 8, C.gold, C.red); }); }

export const swanWing = k => { for (let n = k.fine < 1 ? 9 : 5, j = n - 1; j >= 0; j--) { const i = j * 4 / (n - 1); k.fill(tube([[22 - i * 6, 0, 13], [-20 - i * 13, -34 - (4 - i) * 13, 14], [-66 - i * 9, -54 - (4 - i) * 21, 9], [-92 - i * 3, -52 - (4 - i) * 25, 2]]), [C.white, '#e9c9a0'][j % 2], { depth: 8, ink: 1.8 }); if (n > 5) k.line(wire([[-6 - i * 9, -20 - (4 - i) * 6], [-40 - i * 11, -43 - (4 - i) * 17], [-84 - i * 5, -53 - (4 - i) * 24]]), 1.3, '#8c1710'); } k.flower(8, 2, 20, 7, C.gold, C.red); };
/* hamsa, the letter-carrying swan. wing: null leaves the wing off */
export function swan(b, x, y, s = 1, d = 1, { wing = 0, swim = false, letter } = {}) { b.at(x, y, [s * d, s], 0, q => {
  const W = C.white, o = { depth: 13 }; if (!swim) for (const u of [-18, 6]) q.line(`M${u},40 q-26,18 -52,12`, 5, C.orange);
  for (let i = 0; i < 4; i++) q.leaf(-66, 4 + i * 6, 62 - i * 6, PI - .5 + i * .28, -1, i % 2 ? '#e9c9a0' : W, { depth: 8 });
  q.fill(tube([[46, 4, 20], [84, -22, 15], [92, -62, 11], [66, -92, 10], [78, -122, 13], [98, -124, 9]]), W, o); q.fill('M-76,2 C-50,-40 30,-48 66,-14 C78,14 40,50 -10,48 C-46,46 -72,30 -76,2Z', W, { depth: 18 });
  if (wing !== null) q.at(-6, -14, 1, wing, swanWing);
  q.beads('M70,-28 Q88,-20 98,-34', 5, C.red, C.gold); q.fill('M102,-132 C120,-132 134,-122 142,-114 C128,-112 112,-112 100,-116Z', C.orange, { depth: 6, ink: 2 }); q.fill(disc(90, -127, 5), C.white, { depth: 0, ink: 1.6 }).fill(disc(91, -127, 2.2), C.black, { depth: 0, ink: 0 }); q.line('M84,-134 q8,-6 16,0', 1.6); q.leaf(74, -132, 26, -2.2, 1, C.red);
  if (letter) q.at(134, -104, [d, 1], 0, k => leafNote(k, d * 10, 0, 100, 40, letter, .05, C.lime, C.black, min(25, 150 / letter.length)));
}); }
export function parrot(b, x, y, s = 1, d = 1) { b.at(x, y, [s * d, s], 0, q => { q.fill(tube([[-12, 20, 11], [-34, 56, 8], [-60, 92, 2]]), C.leaf, { depth: 6 }).fill('M-22,24 C-30,-16 0,-44 26,-34 C48,-26 44,6 26,26 C10,42 -14,42 -22,24Z', C.green, { depth: 14 }).fill('M-20,20 C-18,-10 8,-18 20,-6 C14,16 -8,34 -30,44Z', C.leaf, { depth: 9 }); q.fill('M42,-26 C60,-24 60,-8 50,0 C48,-8 42,-10 38,-12Z', C.red, { depth: 5 }); q.line('M2,-22 Q18,-10 34,-18', 4.5, C.red); q.fill(disc(28, -24, 5), C.white, { depth: 0, ink: 1.6 }).fill(disc(29, -24, 2.2), C.black, { depth: 0, ink: 0 }); }); }

/* the festival elephant from the front, under its gold nettipattam */
/* only: one of its parts (back, ear, head, trunk, front), so that on the wall the ears and the trunk can move by themselves */
export function tusker(b, x, y, s = 1, sway = 0, only) { const on = k => !only || only === k; b.at(x, y, s, 0, q => {
  const G = C.stone, o = { depth: 20, line: '#0d0807', rim: '#1a1412' };
  if (on('back')) {
    for (const d of [-1, 1]) q.fill(tube([[d * 74, 210, 48], [d * 78, 330, 42], [d * 80, 420, 44]]), G, o), [0, 1, 2].forEach(i => q.fill(disc(d * 80 + (i - 1) * 24, 456, 9, 7), C.lime, { depth: 3, ink: 1.6 }));
    q.fill('M-128,250 C-150,60 150,60 128,250 C90,300 -90,300 -128,250Z', G, o);
  }
  const ear = k => { k.fill('M70,10 C150,-24 196,30 186,96 C178,150 140,176 108,150 C84,130 70,80 70,10Z', G, { ...o, depth: 24 }); if (k.stage === 2) for (let i = 0; i < 16; i++) { k.x.fillStyle = '#c98a72'; k.x.fill(disc(112 + rnd(i) * 58, 24 + rnd(i + 9) * 104, 2.4)); } };
  if (only === 'ear') ear(q); else if (!only) for (const d of [-1, 1]) q.at(0, 0, [d, 1], sway * d * .4, ear);
  if (on('head')) {
    q.fill('M-86,30 C-96,-50 -40,-66 0,-44 C40,-66 96,-50 86,30 C84,96 62,140 0,150 C-62,140 -84,96 -86,30Z', G, o);
    for (const d of [-1, 1]) q.fill(tube([[d * 48, 128, 13], [d * 62, 190, 12], [d * 84, 232, 8], [d * 106, 236, 2]]), C.white, { depth: 8 });
  }
  if (on('trunk')) { q.fill(tube([[0, 96, 44], [0, 190, 36], [sway * 60, 290, 28], [sway * 110 + 10, 370, 21], [sway * 100 + 40, 398, 15], [sway * 90 + 60, 380, 9]]), G, o); for (let i = 0; i < 7; i++) q.line(`M${-30 + i * 2 + sway * i * 7},${176 + i * 28} q${30 - i * 2},12 ${60 - i * 4},0`, 1.5, '#16100e'); }
  if (on('front')) {
    for (const d of [-1, 1]) q.at(d * 56, 62, [d, 1], 0, k => k.fill('M-15,4 C-8,-10 8,-12 20,0 C8,8 -6,10 -15,4Z', C.white, { depth: 3 }).fill(disc(2, 0, 5), C.black, { depth: 0, ink: 0 }).line('M-17,-8 q16,-12 36,2', 2, '#c98a72'));
  /* nettipattam */
  q.fill('M-74,-30 C-40,-52 40,-52 74,-30 C70,50 34,120 0,186 C-34,120 -70,50 -74,-30Z', C.gold, { depth: 13 }); q.beads('M-74,-30 C-70,50 -34,120 0,186 C34,120 70,50 74,-30', 7, C.red, C.yellow); q.beads('M-70,-30 C-40,-50 40,-50 70,-30', 7, C.white);
  for (let j = 0, n = 5; j < 5; j++, n--) for (let i = 0; i < n; i++) q.fill(disc((i - (n - 1) / 2) * 25, -10 + j * 31, 11.5), C.yellow, { depth: 6, ink: 1.8 }); q.fill('M-13,-14 C-13,-36 13,-36 13,-14 C8,4 -8,4 -13,-14Z', C.red, { depth: 5 });
    for (const d of [-1, 1]) { q.line(`M${d * 60},176 C${d * 40},220 ${d * 20},236 0,240`, 3, C.gold); q.fill(`M${d * 132 - 10},196 q10,-18 20,0 l4,16 h-28Z`, C.gold, { depth: 5 }); }
  }
}); }
export function parasol(b, x, y, s = 1, c = C.red, r = 0) { b.at(x, y, s, r, q => { q.fill(rect(-3.5, -4, 7, 210, 3), C.gold, { depth: 2, ink: 1.8 }); q.fill('M-96,0 C-84,-66 84,-66 96,0 C84,-10 74,-10 64,0 C52,-10 44,-10 32,0 C22,-10 10,-10 0,0 C-10,-10 -22,-10 -32,0 C-44,-10 -52,-10 -64,0 C-74,-10 -84,-10 -96,0Z', c, { depth: 13 }); for (const u of [-64, -32, 0, 32, 64]) { q.line(`M0,-50 Q${u * .8},-40 ${u},0`, 1.4); q.fill(`M${u - 6},2 h12 l-6,24Z`, C.gold, { depth: 3, ink: 1.4 }); } for (const u of [-96, 96]) q.fill(`M${u - 6},2 h12 l-6,24Z`, C.gold, { depth: 3, ink: 1.4 }); q.beads('M-82,-18 C-60,-48 60,-48 82,-18', 6, C.yellow, null); q.fill('M-7,-48 C-14,-66 -6,-70 0,-88 C6,-70 14,-66 7,-48Z', C.gold, { depth: 4 }); }); }
export function palm(b, x, y, h, s = 1, lean = 0) { b.fill(tube([[x, y, 15 * s], [x + lean * .4, y - h * .5, 11 * s], [x + lean, y - h, 9 * s]]), C.orange, { depth: 8 }); for (let i = 1; i < h / 26; i++) { const t = i * 26 / h; b.line(`M${x + lean * t * t - 11 * s},${y - h * t} q${11 * s},6 ${22 * s},0`, 1.3, '#7d2413'); } for (const a of [-2.7, -2.2, -1.75, -1.35, -.9, -.45]) b.at(x + lean, y - h, s, 0, q => { const X = cos(a) * 130, Y = sin(a) * 95, c = curve([[0, 0], [X * .5, Y * .9], [X * .95, Y * .75 + 30], [X * 1.1, Y * .4 + 74]], 6); for (let i = 2; i < c.length; i++) for (const d of [-1, 1]) { const [u, v] = c[i], [p, r] = c[i - 1], g = Math.atan2(v - r, u - p) + d * .95; q.fill(tube([[u, v, 3.4], [u + cos(g) * 18, v + sin(g) * 18, 4], [u + cos(g) * 38, v + sin(g) * 38 + 8, .5]], 3), i % 2 ? C.leaf : C.green, { depth: 3, ink: 1.1 }); } q.line(wire([[0, 0], [X * .5, Y * .9], [X * .95, Y * .75 + 30], [X * 1.1, Y * .4 + 74]]), 3.4, C.yellow); }); for (const [u, v] of [[-12, 8], [10, 10], [0, 18]]) b.fill(disc(x + lean + u * s, y - h + v * s, 11 * s), C.orange, { depth: 6 }); }
/* a mural tree: tiers of rounded leaf clusters */
export function tree(b, x, y, h, w, { fruit = C.yellow } = {}) {
  b.fill(tube([[x - 8, y, 34], [x + 8, y - h * .3, 24], [x - 6, y - h * .62, 20]]), C.orange, { depth: 12 }); for (const d of [-1, 1]) b.fill(tube([[x, y - h * .4, 14], [x + d * w * .32, y - h * .6, 11], [x + d * w * .62, y - h * .72, 6]]), C.orange, { depth: 6 });
  const pts = [[-.78, .66], [.78, .66], [-.42, .62], [.42, .62], [0, .7], [-.6, .82], [.6, .82], [-.22, .84], [.24, .84], [0, .97], [-.36, .96], [.36, .96]]; pts.forEach(([u, v], i) => { const X = x + u * w, Y = y - h * v, r = w * .27; b.fill(scallop(X, Y, r, r * .78, 11), i % 2 ? C.moss : C.leaf, { depth: 12 }); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + i, q = k % 2 ? .62 : .3; b.leaf(X + cos(a) * r * q, Y + sin(a) * r * .72 * q, r * .36, a - .2, k % 2 ? 1 : -1, i % 2 ? C.green : '#9db05a', { depth: 4, ink: 1.1 }); } if (i % 3 === 0) b.jewel(X, Y, 9, fruit); });
}
/* Kerala roof: stepped gable with finial */
export function pavilion(b, x, y, w, h, c = C.red, draw) {
  const rf = y - h * .62; b.fill(rect(x - w * .43, rf, w * .86, h * .56), C.night, { depth: 26, ink: 0 }); draw?.(b, x, y);
  for (const u of [-1, 1]) { b.fill(rect(x + u * w * .43 - 13, rf, 26, h * .58, 3), C.gold, { depth: 9 }); for (const v of [.14, .28, .42]) b.fill(rect(x + u * w * .43 - 17, rf + h * v, 34, 12, 4), C.red, { depth: 5 }); }
  b.fill(rect(x - w * .54, y - h * .07, w * 1.08, h * .07, 4), C.orange, { depth: 9 }); b.beads(`M${x - w * .5},${y - h * .036} H${x + w * .5}`, 6, C.white, null);
  b.fill(`M${x - w * .62},${rf + 12} C${x - w * .5},${rf - h * .08} ${x - w * .4},${rf - h * .1} ${x - w * .34},${rf - h * .17} L${x + w * .34},${rf - h * .17} C${x + w * .4},${rf - h * .1} ${x + w * .5},${rf - h * .08} ${x + w * .62},${rf + 12}Z`, c, { depth: 15 }); if (b.stage === 2) for (let i = -6; i <= 6; i++) b.line(`M${x + i * w * .052},${rf - h * .165} L${x + i * w * .09},${rf + 8}`, 1.3); b.band(`M${x - w * .6},${rf + 12} H${x + w * .6}`, 11);
  b.fill(`M${x - w * .36},${rf - h * .15} C${x - w * .2},${rf - h * .22} ${x - w * .1},${rf - h * .3} ${x},${rf - h * .37} C${x + w * .1},${rf - h * .3} ${x + w * .2},${rf - h * .22} ${x + w * .36},${rf - h * .15}Z`, c, { depth: 13 }); b.fill(`M${x - w * .16},${rf - h * .165} C${x - w * .08},${rf - h * .22} ${x - w * .04},${rf - h * .26} ${x},${rf - h * .3} C${x + w * .04},${rf - h * .26} ${x + w * .08},${rf - h * .22} ${x + w * .16},${rf - h * .165}Z`, C.gold, { depth: 7 }); b.jewel(x, rf - h * .2, 9);
  b.fill(`M${x - 8},${rf - h * .355} C${x - 18},${rf - h * .4} ${x - 6},${rf - h * .41} ${x},${rf - h * .47} C${x + 6},${rf - h * .41} ${x + 18},${rf - h * .4} ${x + 8},${rf - h * .355}Z`, C.gold, { depth: 5 });
}
/* a bridge-building vanara, in profile */
export function vanara(b, x, y, s = 1, d = 1, load, step = 0) { b.at(x, y, [s * d, s], 0, q => {
  const F = '#d9a45a', o = { depth: 11 }, k = sin(step) * 12; q.fill(tube([[-26, -84, 7], [-66, -78, 6], [-84, -122, 5], [-62, -146, 4], [-52, -128, 2]]), F, { depth: 4 }); q.fill(tube([[-10, -74, 17], [-20 - k, -38, 12], [-16 - k, -4, 8], [4 - k, -2, 7]]), F, o); q.fill(tube([[-14, -80, 25], [-4, -126, 27], [6, -156, 22]]), F, { depth: 15 }); q.fill(tube([[2, -74, 18], [16 + k, -40, 13], [6 + k, -4, 8], [28 + k, -2, 7]]), F, o); q.fill('M-38,-98 C-16,-84 10,-84 24,-96 L26,-62 C6,-52 -20,-52 -36,-66Z', C.red, { depth: 9 }); q.beads('M-37,-94 C-16,-82 10,-82 24,-92', 5);
  if (load) q.at(8, -262, [d, 1], 0, load); q.fill(tube([[-6, -146, 13], [-30, -184, 10], [-24, -226, 7], [-20, -240, 7]]), F, o); q.fill(tube([[10, -146, 13], [30, -186, 10], [30, -226, 7], [30, -240, 7]]), F, o); q.fill(disc(14, -176, 28, 26), F, o); q.fill('M20,-190 C44,-192 54,-174 44,-162 C32,-154 20,-160 16,-168Z', '#e9743a', { depth: 8 }); q.fill(disc(18, -186, 5.5), C.white, { depth: 0, ink: 1.6 }).fill(disc(20, -186, 2.4), C.black, { depth: 0, ink: 0 }); q.line('M34,-168 q10,2 14,-4 M10,-196 q10,-7 18,0', 1.8); q.fill(disc(-8, -182, 8), C.orange, { depth: 4 }); q.fill('M-12,-198 C-6,-222 26,-222 34,-198 C20,-206 4,-206 -12,-198Z', C.gold, { depth: 5 }); }); }
