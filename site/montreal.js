/* Montréal, painted the way a Kerala wall paints a city: brick, pearls and leaf, no empty ground.
   Everything stands on its own base line at y = 0. */
import { C, PI, sin, cos, abs, rnd, disc, rect, tube, wire } from './brush.js';
import { scallop } from './props.js';

/* a plex: brick front, mansard roof, and the winding outside stair */
export function plex(b, x, y, s, { brick = C.red, roof = C.night, trim = C.white, side = 1 } = {}) {
  b.at(x, y, [s * side, s], 0, q => {
    q.fill(rect(-92, -262, 184, 262, 2), brick, { depth: 20 });
    if (q.stage === 2) for (let j = 1; j < 16; j++) for (let i = 0; i < 6; i++) q.line(`M${-86 + i * 30 + (j % 2) * 14},${-j * 16} h16`, 1.1, '#5c0f0b');
    /* roof with its dormer */
    q.fill('M-100,-258 L-84,-338 H84 L100,-258Z', roof, { depth: 14 });
    for (let i = -4; i <= 4; i++) q.line(`M${i * 19},-334 L${i * 22},-264`, 1.3, '#0a1718');
    q.fill('M-34,-262 V-322 L0,-356 L34,-322 V-262Z', trim, { depth: 8 }).fill('M-17,-268 V-306 Q0,-326 17,-306 V-268Z', C.gold, { depth: 6, ink: 1.8 }).line('M0,-316 V-268 M-17,-290 H17', 1.6);
    q.band('M-102,-258 H102', 13);
    /* two floors of tall arched windows and doors */
    for (const [u, v, h] of [[-60, -152, 74], [0, -152, 74], [58, -152, 74], [-60, -20, 78], [-6, -4, 94]]) {
      q.fill(`M${u - 21},${v} V${v - h + 16} Q${u},${v - h - 8} ${u + 21},${v - h + 16} V${v}Z`, trim, { depth: 6, ink: 2 }).fill(`M${u - 14},${v} V${v - h + 20} Q${u},${v - h + 4} ${u + 14},${v - h + 20} V${v}Z`, v > -10 ? C.orange : C.slate, { depth: 6, ink: 1.6 }).line(`M${u},${v} V${v - h + 12} M${u - 14},${v - h / 2} H${u + 14}`, 1.6, C.white);
    }
    /* balcony */
    q.fill(rect(-98, -148, 196, 10, 2), C.gold, { depth: 4, ink: 2 }); for (let i = 0; i <= 14; i++) q.line(`M${-92 + i * 13},-148 v-30`, 2.2); q.line('M-96,-178 H96', 4).line('M-96,-178 H96', 2, C.gold);
    stair(q, 66, -140);
  });
}
/* treads fan round a pole, each a little lower than the last */
function stair(q, x, top) {
  const n = 11, at = i => { const a = -.4 + i / n * PI * 2.1; return [x + cos(a) * 36, top + (i / n) * -top, a]; }, rail = [];
  q.line(`M${x},${top - 34} V0`, 6).line(`M${x},${top - 34} V0`, 3, C.gold);
  for (let i = 0; i <= n; i++) { const [u, v] = at(i); q.fill(`M${x},${v - 4} L${u},${v - 6} L${u + (u < x ? -3 : 3)},${v + 4} L${x},${v + 4}Z`, C.gold, { depth: 2, ink: 1.6 }); q.line(`M${u},${v - 4} v-26`, 1.8); rail.push([u, v - 30]); }
  q.line(wire(rail), 5).line(wire(rail), 2.6, C.gold);
}

/* the Biosphere: a pearl-edged globe of triangles */
export function biosphere(b, x, y, r) {
  const cy = y - r * .86; b.fill(disc(x, cy, r), C.teal, { depth: r * .3 });
  b.clip(disc(x, cy, r), q => { const g = r / 3.4, h = g * .866; for (let j = -5; j <= 5; j++) { q.line(`M${x - r},${cy + j * h} Q${x},${cy + j * h * 1.12} ${x + r},${cy + j * h}`, 1.8, '#1d3638'); for (let i = -6; i <= 6; i++) { const u = x + i * g + (abs(j) % 2) * g / 2, v = cy + j * h; q.line(`M${u},${v} l${g / 2},${h} M${u},${v} l${-g / 2},${h}`, 1.8, '#1d3638'); if (q.stage === 2) { q.x.fillStyle = C.white; q.x.fill(disc(u, v, 2.4)); } } } });
  b.band(disc(x, cy, r), 10); b.fill(rect(x - r * .62, y - 14, r * 1.24, 14, 3), C.orange, { depth: 4 });
}
/* the Olympic Stadium: ribbed shell, leaning tower, cables */
export function stadium(b, x, y, s) {
  b.at(x, y, s, 0, q => {
    for (let i = 0; i < 9; i++) q.line(`M112,-322 L${-120 + i * 30},${-112 - sin(i / 8 * PI) * 26}`, 2, C.white);
    q.fill('M206,0 C214,-120 190,-240 126,-336 L84,-330 C118,-230 122,-110 104,0Z', C.white, { depth: 18 }).fill('M150,-300 l18,34 l-30,4 l-14,-34Z', C.slate, { depth: 5 });
    for (let i = 0; i < 6; i++) q.line(`M${122 + i * 2},${-30 - i * 40} H${206 - i * 7}`, 1.4, '#8fa39a');
    q.fill('M-236,0 C-250,-62 -160,-118 -14,-124 C132,-118 206,-62 196,0Z', C.white, { depth: 24 });
    for (let i = -5; i <= 5; i++) { const u = i * 38 - 18; q.fill(`M${u - 17},-4 C${u * .98 - 16},-44 ${u * .8 - 10},-70 ${u * .7},-84 C${u * .8 + 10},-70 ${u * .98 + 16},-44 ${u + 17},-4Z`, i % 2 ? C.slate : C.teal, { depth: 7, ink: 1.6 }); }
    q.beads('M-212,-52 C-160,-104 -90,-122 -14,-126 C70,-122 140,-100 176,-52', 6); q.band('M-240,-3 H200', 10);
  });
}
/* grain silos of the Old Port, with a rooftop sign that greets in both languages */
export function silos(b, x, y, s, sign = 'MONTRÉAL') {
  b.at(x, y, s, 0, q => {
    for (let i = 0; i < 6; i++) { q.fill(`M${-168 + i * 56},0 V-196 Q${-140 + i * 56},-214 ${-112 + i * 56},-196 V0Z`, i % 2 ? C.gold : C.yellow, { depth: 15 }); q.line(`M${-164 + i * 56},-60 q24,10 48,0 M${-164 + i * 56},-128 q24,10 48,0`, 1.6, '#a5521f'); }
    q.fill(rect(-176, -246, 352, 44, 3), C.orange, { depth: 10 }); q.beads('M-168,-224 H168', 6);
    if (!sign) return;
    for (let i = 0; i < 7; i++) q.line(`M${-150 + i * 50},-246 V-392 M${-150 + i * 50},-246 L${-125 + i * 50},-300 L${-100 + i * 50 - (i === 6 ? 50 : 0)},-246`, 3, C.black);
    q.line('M-156,-318 H156 M-90,-392 H90', 4, C.black);
    for (const [d, k, c] of [[3, 64, C.black], [0, 62, C.white]]) q.text(sign, 0, -336 + d, k, c, '700 {}px "Anandu Wall", sans-serif');
  });
}
/* a maple in October */
export function maple(b, x, y, s, c = C.orange) {
  b.at(x, y, s, 0, q => {
    q.fill(tube([[0, 0, 12], [4, -60, 8], [0, -110, 6]]), C.wine, { depth: 5 }); for (const d of [-1, 1]) q.fill(tube([[2, -62, 5], [d * 34, -102, 3]]), C.wine, { depth: 3 });
    [[-36, -118, 38], [38, -122, 38], [0, -164, 46], [0, -112, 40]].forEach(([u, v, r], k) => { q.fill(scallop(u, v, r, r * .86, 9), k % 2 ? c : C.red, { depth: 11 }); for (let i = 0; i < 7; i++) { const a = i * 2.4 + k; leaf(q, u + cos(a) * r * .55, v + sin(a) * r * .46, 8, a, k % 2 ? C.yellow : C.gold); } });
  });
}
/* five points and a stem */
export function leaf(b, x, y, r, a, c) { b.at(x, y, r / 10, a, q => q.fill('M0,9 L-2,3 L-8,5 L-6,0 L-10,-4 L-4,-4 L-4,-8 L0,-5 L0,-12 L4,-8 L4,-4 L10,-4 L6,0 L8,5 L2,3Z', c, { depth: 2, ink: 1.4 })); }
/* Mount Royal behind it all */
export function mountain(b, l, r, y) { b.fill(`M${l},${y} C${l + 160},${y - 60} -190,${y - 176} -20,${y - 170} C150,${y - 164} ${r - 180},${y - 70} ${r},${y}Z`, C.leaf, { depth: 30 }); [...Array(15)].forEach((_, i) => { const u = -330 + i * 47, h = 150 * Math.exp(-((u + 20) ** 2) / 50000); maple(b, u, y - h * .82 + 14, .42 + rnd(i) * .12, [C.orange, C.gold, C.red][i % 3]); }); }
