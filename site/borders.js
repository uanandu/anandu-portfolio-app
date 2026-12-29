/* The five malas, garlands that frame a Kerala wall. Each group of chapters walks above its own:
   vana (flowers), mruga (animals), bhootha (goblins), chithra (pattern), pakshi (birds). Drawn 70 units tall from y = 0. */
import { C, PI, disc, rect, tube, rnd } from './brush.js';
import { water } from './props.js';
const creeper = (b, x, i, c = C.gold) => { const d = i % 2 ? -1 : 1; b.line(`M${x - 48},35 C${x - 24},${35 - 34 * d} ${x + 24},${35 - 34 * d} ${x + 48},35`, 4, c); for (const [u, a] of [[-26, -1.9], [0, -1.2], [26, -.7], [-12, .9], [16, 1.6]]) b.leaf(x + u, 35 - (Math.abs(u) > 20 ? 14 : 24) * d, 17, a * d, d, c, { depth: 3, ink: 1.1 }); };
const gana = (b, x, i) => b.at(x, 36, .52, (rnd(i) - .5) * .2, q => { const c = [C.green, C.white, C.orange, C.teal][i % 4]; for (const d of [-1, 1]) { q.fill(tube([[d * 34, 14, 12], [d * 66, 4, 11], [d * 60, -34, 8]]), c, { depth: 7 }); q.fill(tube([[d * 20, 40, 14], [d * 44, 56, 11], [d * 20, 66, 8]]), c, { depth: 7 }); } q.fill(disc(0, 30, 38, 30), c, { depth: 13 }); q.fill(disc(0, -18, 40, 34), c, { depth: 13 }); for (const d of [-1, 1]) { q.fill(disc(d * 16, -26, 11, 9), C.white, { depth: 0 }).fill(disc(d * 14 + (i % 3 - 1) * 4, -26, 4.5), C.black, { depth: 0, ink: 0 }); q.leaf(d * 26, -44, 34, -1.2, d, C.red, { depth: 5 }); q.line(`M${d * 4},-42 q${d * 14},-8 ${d * 26},2`, 3.4); } q.fill('M-24,-8 C-10,-2 10,-2 24,-8 C20,14 -20,14 -24,-8Z', C.red, { depth: 5 }); for (const u of [-15, 9]) q.fill(`M${u},-5 h7 l-3.5,11Z`, C.white, { depth: 0, ink: 1 }); q.beads('M-30,12 Q0,30 30,12', 6, C.yellow, null); q.fill(disc(0, 38, 3), C.black, { depth: 0, ink: 0 }); });
const beast = (b, x, i) => i % 2 ? b.at(x, 38, .5, 0, q => { const c = C.white; q.fill(tube([[-46, -10, 6], [-74, -30, 5], [-62, -54, 3]]), c, { depth: 3 }); for (const [u, k] of [[-34, -8], [-16, 6], [26, -6], [42, 10]]) q.fill(tube([[u, 6, 11], [u + k, 32, 8], [u + k + 9, 50, 6]]), c, { depth: 5 }); q.fill(tube([[-40, 0, 18], [0, -4, 19], [36, -12, 22]]), c, { depth: 11 }); q.fill(disc(48, -28, 28), C.orange, { depth: 8 }).fill(disc(54, -28, 19, 18), c, { depth: 8 }); q.fill(disc(58, -33, 4), C.black, { depth: 0, ink: 0 }); q.line('M60,-18 q10,2 14,-5', 2.4, C.red); }) : b.at(x, 36, .5, 0, q => { const c = C.stone, o = { depth: 11, rim: '#17110f', line: '#0d0807' }; for (const u of [-42, -18, 20, 42]) q.fill(tube([[u, 14, 13], [u, 50, 12]]), c, o); q.fill('M-66,20 C-70,-44 30,-54 56,-20 C60,10 40,28 -50,30Z', c, o); q.fill(disc(62, -22, 28, 26), c, o); q.fill(tube([[80, -14, 12], [94, 16, 9], [90, 44, 6], [104, 50, 4]]), c, o); q.fill(tube([[72, -2, 5], [98, 8, 1]]), C.white, { depth: 2 }); q.fill(disc(48, -20, 15, 20), c, o); q.fill('M-40,-40 C-20,-50 10,-50 28,-44 L24,4 L-38,4Z', C.red, { depth: 9 }); q.beads('M-38,0 H24', 6, C.yellow, null); q.fill(disc(72, -28, 3.4), C.white, { depth: 0, ink: 1 }); });
const bird = (b, x, i) => b.at(x, 34, [i % 2 ? .52 : -.52, .52], 0, q => { q.fill(tube([[-14, 12, 12], [-46, 30, 9], [-86, 30, 2]]), C.leaf, { depth: 5 }); q.fill('M-26,16 C-26,-26 8,-46 34,-36 C56,-26 48,10 24,26 C6,36 -20,34 -26,16Z', C.green, { depth: 12 }).fill('M-22,14 C-16,-14 10,-20 20,-8 C14,12 -10,26 -34,32Z', C.leaf, { depth: 7 }).fill('M48,-28 C68,-26 66,-6 56,0 C54,-8 48,-12 42,-14Z', C.red, { depth: 4 }); q.line('M6,-26 Q20,-12 40,-18', 4.4, C.red); q.fill(disc(32, -26, 4.4), C.white, { depth: 0 }).fill(disc(33, -26, 2), C.black, { depth: 0, ink: 0 }); });
export const MALA = {
  vana: { bg: C.deep, step: 96, draw(b, x, i) { creeper(b, x, i); b.lotus(x + 48, 50, 25, i % 2 ? '#f6cdb8' : C.white); } },
  mruga: { bg: C.wine, step: 120, draw(b, x, i) { beast(b, x, i); b.leaf(x + 60, 58, 26, -1.9, 1, C.green, { depth: 4 }); b.leaf(x + 60, 58, 26, -1.2, -1, C.green, { depth: 4 }); } },
  bhootha: { bg: C.black, step: 88, draw(b, x, i) { gana(b, x, i); b.jewel(x + 44, 35, 6); } },
  chithra: { bg: C.night, step: 70, draw(b, x, i) { b.fill(rect(x - 31, 4, 62, 62, 2), i % 2 ? C.slate : C.deep, { depth: 9, ink: 2 }); b.flower(x, 35, 29, 4, C.gold, C.red, PI / 4); b.flower(x, 35, 20, 4, C.yellow, C.red); } },
  pakshi: { bg: C.moss, step: 104, draw(b, x, i) { bird(b, x, i); b.flower(x + 52, 35, 15, 8, C.gold, C.red); } },
};
/* the whole foot of a panel: green beaded fillet, garland, pearls */
export function garland(b, name, w, h, off = 0) {
  const m = MALA[name], s = h / 104; b.at(0, 0, s, 0, q => { const W = w / s, bar = (y, k, c) => { q.x.fillStyle = q.stage ? c : C.lime; q.x.fillRect(0, y, W, k); };
    bar(0, 104, C.black); bar(2, 13, C.leaf); q.beads(`M4,8.5 H${W}`, 6, q.stage === 2 ? '#c9d69a' : C.leaf, null); bar(17, 70, m.bg); q.at(0, 17, 1, 0, k => k.clip(rect(0, 0, W, 70), r => { const n = Math.max(1, Math.round(W / m.step)), st = W / n; for (let i = 0; i < n; i++) m.draw(r, (i + .5) * st, i + off); })); bar(89, 13, C.red); q.beads(`M4,95.5 H${W}`, 7, C.white, null); });
}
/* Where one scene runs into the next, nothing is ruled straight. Land and water end in a soft scalloped edge;
   a chapter ends with its garland, and a toranam, a fringe of cut palm leaf, hanging over what comes after. */
const strip = (k, y, d) => { const x = k * 23 + 12, l = d * (.5 + .46 * Math.abs(Math.sin(k * .52))); return `M${x - 9},${y - 4} L${x + 9},${y - 4} L${x + 5},${y + l * .72} L${x},${y + l} L${x - 5},${y + l * .72}Z`; };
const bays = (w, y, d, i) => { const n = Math.max(3, Math.round(w / 118)), s = w / n; let p = ''; for (let k = n; k > 0; k--) p += ` Q${(k - .5) * s},${y + d * (1.25 + .7 * rnd(k + i * 7))} ${(k - 1) * s},${y}`; return p; };
/* the outline of a whole panel, w wide and y tall, with its edge reaching up to d further down */
export function outline(kind, w, y, d, i) {
  if (kind !== 'chapter') return new Path2D(`M0,0 H${w} V${y}${bays(w, y, d, i)}Z`);
  const p = new Path2D(`M0,0 H${w} V${y} H0Z`); for (let k = 0; k < w / 23; k++) p.addPath(new Path2D(strip(k, y, d))); return p;
}
/* what fills the foot of a panel, from the floor f down to its edge */
export function hem(b, kind, mala, w, f, y, d, z, i) {
  if (kind === 'chapter') { b.at(0, f, 1, 0, q => garland(q, mala, w, y - f, i * 3)); for (let k = 0; k < w / 23; k++) b.fill(strip(k, y, d), ['#d8c65a', '#a9ad46', '#e7d98a'][k % 3], { depth: 4, ink: 1.6, rim: C.leaf }); return; }
  if (kind === 'water') b.clip(rect(0, f, w, y - f + d), q => q.at(0, f, z, 0, k => water(k, 0, w / z, -14, (y - f + d) / z)));
  else {
    b.fill(rect(-4, f, w + 8, y - f + d), C.moss, { depth: 0, ink: 0 }); b.beads(`M0,${f + 2} H${w}`, 6);
    for (let k = 0, s = 74; k < w / s + 1; k++) { const x = k * s, r = y - f; for (const [a, l, c] of [[-2.3, .62, C.leaf], [-.84, .62, C.leaf], [-1.57, .72, C.green]]) b.leaf(x, y + d * .1, r * l, a, k % 2 ? 1 : -1, c, { depth: 4, ink: 1.4 }); b.flower(x + s / 2, y - r * .28, r * .15, 6, k % 2 ? C.gold : C.white, C.red); }
  }
  const edge = new Path2D(`M${w},${y}${bays(w, y, d, i)}`); b.line(edge, 9, C.black).line(edge, 5, C.gold);
}
