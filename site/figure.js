/* Anandu, painted as a person on the wall, never as a god: ochre skin, long black locks and beard,
   a soot-black shirt with pearl hems, a white mundu, red beads on one wrist and a watch on the other. */
import { C, PI, sin, cos, min, max, atan2, disc, rect, tube, wire } from './brush.js';

/* hands follow the mudras: open (greeting), hold (closed round something), pinch (hamsasya, fine work), under (carrying) */
export function hand(b, x, y, a, pose = 'open', side = 1, s = 1, c = C.skin) {
  b.at(x, y, [s, s * side], a, q => {
    const f = (pts, w = 5) => q.fill(tube(pts.map(([u, v], i) => [u, v, w * (1 - i * .16)]), 6), c, { depth: 4, ink: 1.7 }), palm = () => q.fill('M-6,-11 C6,-17 22,-17 28,-10 C32,0 30,12 22,15 C10,17 -2,13 -6,10Z', c, { depth: 9, ink: 1.9 });
    if (pose === 'open') { f([[26, -10], [42, -16], [56, -17]]); f([[28, -3], [46, -6], [62, -5]]); f([[28, 4], [45, 5], [59, 7]]); f([[25, 11], [39, 15], [50, 19]], 4.5); f([[6, -12], [14, -25], [26, -33]], 5.5); palm(); q.line('M4,2 C12,-2 18,-2 25,-6 M6,7 C14,5 20,5 26,2', 1.2, '#a5290d'); }
    else if (pose === 'pinch') { f([[26, 2], [42, 8], [55, 4]]); f([[25, 8], [40, 17], [54, 17]]); f([[20, 13], [32, 25], [45, 29]], 4.5); palm(); f([[26, -8], [40, -16], [50, -26], [46, -32]], 4.8); f([[8, -12], [20, -26], [34, -33], [44, -33]], 5.2); }
    else if (pose === 'hold') { palm(); f([[6, -11], [16, -19], [29, -17]], 5.6); for (const [i, v] of [-9, -1, 7, 14].entries()) f([[29 - i, v - 1], [36 - i * 2, v + 2], [27 - i, v + 6], [16, v + 4]], 5); }
    else { palm(); for (const v of [-9, -2, 5, 11]) f([[26, v], [40, v - 4], [52, v - 12]], 4.8); f([[6, -11], [18, -22], [32, -26]], 5.4); }
  });
}
const wrist = (pts, k = .86) => { const a = pts.at(-2), b = pts.at(-1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, atan2(b[1] - a[1], b[0] - a[0])]; };
/* shoulder, elbow, wrist; then a hand turned by `turn` */
export function arm(b, [sx, sy], [ex, ey], [hx, hy], pose, { side = 1, turn = 0, worn = 'beads', sleeve = C.black, c = C.skin, s = 1, w = 1 } = {}) {
  const mid = (u, v, t) => u + (v - u) * t, pts = [[sx, sy, 21 * w], [mid(sx, ex, .5), mid(sy, ey, .5), 22 * w], [ex, ey, 16.5 * w], [mid(ex, hx, .38), mid(ey, hy, .38), 17 * w], [hx, hy, 10 * w]], a = atan2(hy - ey, hx - ex);
  hand(b, hx, hy, a + turn, pose, side, s, c); b.fill(tube(pts), c, { depth: 15 });
  if (sleeve) { b.fill(tube([[sx, sy, 25 * w], [mid(sx, ex, .32), mid(sy, ey, .32), 26.5 * w], [mid(sx, ex, .62), mid(sy, ey, .62), 25 * w]]), sleeve, { depth: 10, line: '#0b0605' }); const n = atan2(ey - sy, ex - sx) + PI / 2, X = mid(sx, ex, .66), Y = mid(sy, ey, .66), k = 23 * w; b.band(`M${X + cos(n) * k},${Y + sin(n) * k} L${X - cos(n) * k},${Y - sin(n) * k}`, 9); const u = n - PI / 2; b.at(X, Y, side * 1, 0, q => q.at(0, 0, side * 1, u - PI / 2, r => { r.fill('M-11,2 C-16,-10 -5,-14 0,-27 C5,-14 16,-10 11,2Z', C.gold, { depth: 4, ink: 1.5 }).jewel(0, -5, 5, C.red); })); }
  const [wx, wy] = wrist(pts), n = a + PI / 2, k = 13 * w;
  if (worn === 'beads') for (const d of [0, 10]) b.beads(`M${wx - cos(a) * d + cos(n) * k},${wy - sin(a) * d + sin(n) * k} L${wx - cos(a) * d - cos(n) * k},${wy - sin(a) * d - sin(n) * k}`, 6.5, d ? C.yellow : C.red, C.black);
  if (worn === 'watch') { b.band(`M${wx + cos(n) * k},${wy + sin(n) * k} L${wx - cos(n) * k},${wy - sin(n) * k}`, 9, C.soot, false); b.at(wx, wy, 1, a, q => { q.fill(rect(-10, -10, 20, 20, 4), C.gold, { depth: 4, ink: 1.8 }).fill(rect(-6.5, -6.5, 13, 13, 2), C.teal, { depth: 2, ink: 1 }).line('M-3.5,-2 H3.5 M-3.5,2 H1.5', 1.4); }); }
  if (worn === 'gold') for (const d of [0, 9, 18]) b.band(`M${wx - cos(a) * d + cos(n) * k},${wy - sin(a) * d + sin(n) * k} L${wx - cos(a) * d - cos(n) * k},${wy - sin(a) * d - sin(n) * k}`, 6, C.gold, false);
}

/* a head turned to one side, turn from -1 to 1: the far half of the face narrows, the near half opens out */
const half = (turn, d) => [turn * 9, 1 - d * turn * .3 + Math.abs(turn) * .04], halves = (q, turn, draw) => { if (!turn) return draw(q); for (const d of [-1, 1]) { const [x, s] = half(turn, d); q.at(x, 0, [s, 1], 0, r => r.clip(rect(d < 0 ? -90 : -.6, -120, 90.6, 260), draw)); } };
/* the eyes come last, with dvika karma, the finishing touches. look: -1 to 1; shut: 0 open to 1 closed; irises: how far each is painted, left and right */
export function eyes(b, look = 0, shut = 0, awake = true, turn = 0, irises = [1, 1]) {
  for (const d of [-1, 1]) { const [x, s] = half(turn, d), iris = irises[(d + 1) / 2]; b.at(x + d * 21 * s, -8, [d * s, 1], 0, q => {
    /* long and half closed, the lid resting on the iris, the kohl drawn out to the temple */
    const lid = 'M-17,5 C-10,-6 5,-9 23,-1 C13,7 -5,9 -17,5Z', u = 3 + max(-1, min(1, look + turn * .7)) * 8 * d;
    if (shut > .6) { q.fill(lid, C.skin, { depth: 5, ink: 0 }).line('M-17,5 C-5,9 13,7 23,-1 L33,-5', 3); }
    else { q.fill(lid, C.white, { depth: 4, ink: 0, rim: '#c4442a' }); if (awake && iris) q.clip(lid, r => { const x = r.x; x.fillStyle = b.stage ? C.black : '#b0553a'; x.fill(disc(u, -1, 6.4 * iris, 6.8 * iris)); if (!b.stage) return; if (b.fine < 1) { x.fillStyle = '#6b2c12'; x.fill(disc(u, -1, 5 * iris, 5.4 * iris)); x.fillStyle = C.black; x.fill(disc(u, -1, 2.8 * iris)); } x.fillStyle = C.white; x.fill(disc(u + 2, -2.5, 1.5 * iris)); }); q.line('M-18,6 C-10,-7 5,-10 23,-1 L34,-6', 3.6).line('M-17,5 C-5,9 13,7 23,-1', 1.5).line('M-13,-5 C-5,-14 10,-16 26,-7', 1.3, '#8c1710'); }
  }); }
}
export function head(b, { tilt = 0, look = 0, awake = b.awake !== false, mouth = 'smile', blink = 0, turn = 0 } = {}) {
  const fine = b.fine < 1, near = turn ? -Math.sign(turn) : 0;
  b.at(0, 0, 1, tilt, q => {
    q.fill('M-43,-26 C-46,-70 46,-70 43,-26 C47,10 36,50 0,66 C-36,50 -47,10 -43,-26Z', C.skin, { depth: 20 });
    for (const d of [-1, 1]) { const [x, s] = half(turn, d); if (Math.abs(turn) < .4 || d === near) q.at(d, 0, [d, 1], 0, r => r.fill('M41,-12 C52,-20 56,-6 52,6 C50,16 43,18 41,12Z', C.skin, { depth: 6, ink: 2 })); q.at(x, 0, [d * s, 1], 0, r => { r.fill('M6,-23 C15,-37 34,-39 46,-25 C34,-33 18,-31 6,-23Z', C.black, { depth: 0, ink: 1 }); r.line('M13,14 C20,19 27,18 32,12', 1.2, '#a5290d'); if (fine) r.line('M12,17 C20,23 29,21 35,14 M9,-30 C18,-43 34,-44 44,-33', .9, '#a5290d'); }); }
    /* beard and moustache, combed with fine gold-brown lines */
    halves(q, turn, q => {
      q.fill('M-45,2 C-42,18 -37,24 -30,25 C-22,17 -10,20 0,25 C10,20 22,17 30,25 C37,24 42,18 45,2 C52,40 38,82 0,104 C-38,82 -52,40 -45,2Z', C.black, { depth: 8, line: '#0b0605' });
      for (let i = -5; i <= 5; i += fine ? .36 : 1) q.line(`M${i * 7},${50 - Math.abs(i) * 4} C${i * 7.6},${66 - Math.abs(i) * 3} ${i * 5},${80 - Math.abs(i) * 4} ${i * 2.6},${95 - Math.abs(i) * 4}`, .9, '#94602f');
      if (mouth === 'smile') { q.fill('M-15,36 C-8,33 -3,34 0,36 C3,34 8,33 15,36 C10,47 -10,47 -15,36Z', C.red, { depth: 5, ink: 1.6 }); q.line('M-19,34 C-10,40 10,40 19,34', 1.8); }
      else if (mouth === 'blow') q.fill(disc(0, 39, 7, 6), C.red, { depth: 3, ink: 1.6 });
      q.fill('M0,24 C-10,17 -22,21 -33,14 C-31,26 -20,33 -4,32 L0,30 L4,32 C20,33 31,26 33,14 C22,21 10,17 0,24Z', C.black, { depth: 4, line: '#0b0605', ink: 1.4 });
      if (fine) for (const d of [-1, 1]) for (let i = 0; i < 9; i++) q.line(`M${d * (2 + i * 2.6)},${25 - i * .35} C${d * (8 + i * 2.4)},${29 - i * .8} ${d * (16 + i * 1.6)},${29 - i} ${d * (23 + i * 1.1)},${24.5 - i * .9}`, .8, '#94602f');
    });
    if (turn) q.at(turn * 9, 0, [Math.sign(turn), 1], 0, r => r.line('M4,-14 C6,-4 13,6 16,13 C18,20 11,23 4,20 C0,22 -7,22 -8,16 C-7,12 -4,11 -2,13 M4,19 C6,16 9,16 11,18', 2, '#6d1508'));
    else q.line('M-5,-8 C-6,4 -10,9 -11,14 C-12,22 -4,22 0,20 C4,22 12,22 11,14 M-7,17 C-4,14 -2,16 0,18 C2,16 4,14 7,17', 2, '#6d1508');
    eyes(q, look, blink, awake, turn);
    for (const d of [-1, 1]) if (Math.abs(turn) < .4 || d === near) q.jewel(d * 50, 19, 7);
  });
}
/* one great mass of hair behind the shoulders, breaking into curling locks */
export function mane(b, { tilt = 0, sway = 0 } = {}) {
  b.at(0, 0, 1, tilt * .5, q => {
    const o = { depth: 8, line: '#0a0504', ink: 2, rim: '#7b4c33' };
    /* tips: each lock swings out and hooks back, like the flames round an old halo */
    for (const d of [-1, 1]) for (const [x, y, u, v, w, k] of [[100, 60, 118, 176, 17, 1], [84, 90, 92, 206, 17, -1], [104, 20, 128, 128, 15, 1], [62, 110, 66, 214, 16, 1], [106, -20, 126, 78, 13, -1]]) q.fill(tube([[x * d, y, w * 1.2], [(x + 10 * k) * d, (y + v) / 2 - 10, w * 1.1], [u * d, v - 26, w * .85], [(u + 13 * k) * d + sway, v - 4, w * .5], [(u + 25 * k) * d + sway * 1.5, v - 16, 1.2]]), C.black, o);
    q.fill('M0,-98 C52,-102 92,-74 98,-22 C102,8 118,28 116,66 C115,100 104,122 96,150 C70,160 40,140 0,140 C-40,140 -70,160 -96,150 C-104,122 -115,100 -116,66 C-118,28 -102,8 -98,-22 C-92,-74 -52,-102 0,-98Z', C.black, { ...o, depth: 11 });
    for (const d of [-1, 1]) for (let i = 0; i < 5; i += b.fine < 1 ? .4 : 1) q.line(wire([[d * (40 + i * 9), -84 + i * 11], [d * (74 + i * 5), -30 + i * 8], [d * (76 + i * 7), 30], [d * (88 + i * 6), 78 - i * 4], [d * (72 + i * 9), 138 - i * 5]]), 1.2, '#94602f');
  });
}
export function fringe(b, { tilt = 0 } = {}) {
  b.at(0, 0, 1, tilt, q => {
    for (const d of [-1, 1]) q.at(0, 0, [d, 1], 0, r => {
      r.fill('M-3,-90 C44,-96 80,-68 77,-14 C76,14 92,36 86,70 C82,96 72,104 78,124 C58,112 58,88 63,66 C67,42 56,28 53,2 C52,-26 38,-48 -3,-60Z', C.black, { depth: 9, line: '#0a0504', rim: '#7b4c33' });
      for (let i = 0; i < 4; i += b.fine < 1 ? .32 : 1) r.line(`M2,${-83 + i * 6} C${36 - i * 3},${-84 + i * 8} ${68 - i * 3},${-60 + i * 7} ${69 - i * 3.4},${-10 + i * 4} C${68 - i * 2},${18 + i * 2} ${84 - i * 4},${36} ${80 - i * 4},${64 + i * 4} C${77 - i * 3},${84} ${66},${96} ${70 - i * 2},${112 - i * 6}`, 1.1, '#94602f');
    });
    q.line('M0,-86 C-3,-76 3,-68 0,-58', 1.6, '#94602f');
  });
}
/* shirt and shoulders */
export function torso(b, { waist = 150 } = {}) {
  b.fill(tube([[0, 40, 22], [0, 78, 24], [0, 100, 30]]), C.skin, { depth: 14 }); b.line('M-20,70 C-8,76 8,76 20,70 M-21,80 C-8,86 8,86 21,80', 1.3, '#a5290d');
  b.fill(`M-84,${108} C-60,86 -34,92 -26,88 C-14,108 14,108 26,88 C34,92 60,86 84,108 C80,150 66,170 60,${100 + waist * .72} C58,${100 + waist} 58,${100 + waist} 62,${108 + waist} L-62,${108 + waist} C-58,${100 + waist} -58,${100 + waist} -60,${100 + waist * .72} C-66,170 -80,150 -84,108Z`, C.black, { depth: 16, line: '#0a0504' });
  if (b.stage === 2) for (let j = 0; j < 5; j++) for (let i = -3; i <= 3; i++) { const u = i * 19 + (j % 2) * 9.5, v = 126 + j * 26; if (Math.abs(u) < 52) b.line(`M${u},${v + 5} V${v - 3} M${u - 4},${v - 2} L${u},${v + 2} L${u + 4},${v - 2}`, 1.2, '#d9c9a4'); }
  b.beads('M-30,90 C-16,114 16,114 30,90', 6); b.line('M-36,96 C-20,124 20,124 36,96', 2.4, C.gold);
  /* a jewelled collar, a string of pearls and a long gold chain, one under the other */
  b.beads(wire([[-54, 96], [-46, 176], [0, 222], [46, 176], [54, 96]]), 5, C.yellow, C.wine); b.beads(wire([[-48, 95], [-34, 150], [0, 176], [34, 150], [48, 95]]), 6, C.white, null);
  b.band('M-40,95 C-26,138 26,138 40,95', 13); for (const [x, y] of [[-24, 119], [24, 119]]) b.jewel(x, y, 6, C.leaf); b.jewel(0, 129, 10, C.red); for (const x of [-9, 0, 9]) b.fill(`M${x - 3},${140 - Math.abs(x) * .2} h6 l-3,12Z`, C.gold, { depth: 2, ink: 1.2 }); b.jewel(0, 224, 11, C.leaf);
}
/* the whole man. lower: 'sit' cross-legged, 'stand', or 'none' when something hides him from the waist down */
export function anandu(b, { x, y, s = 1, lower = 'stand', L, R, front, face = {}, tilt = 0, turn = 0, before, flip = 1, sway = 0 }) {
  b.at(x, y, [s * flip, s], 0, q => {
    mane(q, { tilt, sway });
    if (lower === 'stand') stand(q); if (lower === 'sit') sit(q);
    if (L?.behind) arm(q, [-74, 118], L.e, L.h, L.pose, { side: -1, worn: 'beads', ...L }); if (R?.behind) arm(q, [74, 118], R.e, R.h, R.pose, { side: 1, worn: 'watch', ...R });
    torso(q); if (lower === 'sit') belt(q, 246); if (lower === 'stand') belt(q, 250);
    head(q, { tilt, turn, ...face }); fringe(q, { tilt }); before?.(q);
    if (L && !L.behind) arm(q, [-74, 118], L.e, L.h, L.pose, { side: -1, worn: 'beads', ...L }); if (R && !R.behind) arm(q, [74, 118], R.e, R.h, R.pose, { side: 1, worn: 'watch', ...R });
    front?.(q);
  });
}
const belt = (q, y) => { q.band(`M-64,${y} C-30,${y + 14} 30,${y + 14} 64,${y}`, 14); q.jewel(0, y + 11, 13); };
/* small blocks printed on the cloth */
const print = (q, at) => { if (q.stage === 2) for (const [x, y] of at) { q.x.fillStyle = '#a5290d'; for (const [u, v] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) q.x.fill(disc(x + u, y + v, 1.7)); q.x.fillStyle = C.black; q.x.fill(disc(x, y, 1.1)); } };
/* folds are white with a red and gold kasavu border */
function sit(q) {
  q.fill('M0,244 C40,238 96,248 146,290 C190,326 172,372 118,376 C70,380 -70,380 -118,376 C-172,372 -190,326 -146,290 C-96,248 -40,238 0,244Z', C.white, { depth: 26 });
  for (const d of [-1, 1]) q.at(0, 0, [d, 1], 0, r => {
    for (let i = 0; i < 8; i++) r.line(`M${8 + i * 9},${258 + i * 2} C${30 + i * 14},${268 + i * 8} ${40 + i * 16},${314 + i * 3} ${16 + i * 18},${352 + (i < 5 ? 6 : 0)}`, 1.1, '#8fa39a');
    r.line('M150,301 C178,328 164,358 112,364', 7, C.gold).line('M157,298 C188,328 172,366 116,372', 2.8, C.red);
  });
  print(q, [[-112, 306], [-84, 330], [-126, 338], [-70, 300], [112, 306], [84, 330], [126, 338], [70, 300], [-100, 356], [100, 352]]);
  foot(q, -92, 372, -1, 1); foot(q, 96, 376, 1, 1);
  q.fill('M-88,352 C-40,330 50,336 104,362 C60,386 -50,390 -88,352Z', C.white, { depth: 12 }); q.line('M-78,354 C-30,340 40,346 90,363', 5, C.gold); q.line('M-70,360 C-30,348 36,354 78,367', 2, C.red);
  q.fill('M-22,250 C-34,290 -30,330 -44,372 C-20,384 20,384 44,372 C30,330 34,290 22,250Z', C.red, { depth: 10 }); for (const k of [-24, -8, 8, 24]) q.beads(wire([[k * .5, 262], [k * .9, 310], [k * 1.25, 366]]), 4, C.white, null);
}
const foot = (q, x, y, d, s = 1) => q.at(x, y, [s * d, s], 0, r => { r.fill('M-16,-12 C2,-16 18,-6 42,-2 C54,0 54,12 44,13 L-12,13 C-24,12 -24,-8 -16,-12Z', C.skin, { depth: 9 }); for (let i = 0; i < 4; i++) r.line(`M${36 + i * 4},${11} q3,-5 0,-9`, 1.2, '#8c1710'); r.band('M-17,-10 Q-8,-4 2,-14', 6); });
function stand(q) {
  foot(q, -44, 640, -1, 1.12); foot(q, 44, 640, 1, 1.12);
  for (const d of [-1, 1]) q.at(0, 0, [d, 1], 0, r => {
    /* the side cloth flares out in a fan, as on the old walls */
    r.fill('M52,250 C98,280 112,340 146,392 C126,398 120,388 112,404 C100,394 92,398 84,414 C78,370 62,300 40,262Z', C.red, { depth: 14 }); for (let i = 0; i < 3; i++) r.beads(wire([[56 + i * 2, 264 + i * 10], [84 - i * 6, 316 + i * 8], [128 - i * 18, 384 + i * 8]]), 4, C.white, null);
    r.fill('M0,246 L62,250 C98,306 108,372 94,452 C84,512 86,560 92,606 C66,628 30,630 0,618Z', C.white, { depth: 26 });
    /* cloth gathers over the thigh and drops from the knee */
    for (let i = 0; i < 6; i++) r.line(`M${22 + i * 7},${262 + i * 2} C${40 + i * 10},${300 + i * 16} ${62 + i * 7},${350 + i * 20} ${98 - i * 3},${360 + i * 24}`, 1.1, '#8fa39a'); for (let i = 0; i < 5; i++) r.line(`M${34 + i * 11},${470 + i * 6} C${34 + i * 11},530 ${36 + i * 11},570 ${34 + i * 13},${614 - i * 2}`, 1.1, '#8fa39a');
    r.line('M91,594 C66,614 30,616 0,604', 7, C.gold).line('M92,605 C66,626 30,627 0,616', 3, C.red);
  });
  print(q, [[-46, 330], [-66, 380], [-48, 430], [-64, 482], [-48, 534], [-66, 574], [46, 330], [66, 380], [48, 430], [64, 482], [48, 534], [66, 574]]);
  q.fill('M-20,252 C-24,380 -26,500 -30,606 C-12,620 12,620 30,606 C26,500 24,380 20,252Z', C.white, { depth: 12 }); for (let i = -2; i <= 2; i++) q.line(`M${i * 6},262 L${i * 10},612`, 1.1, '#8fa39a'); q.line('M-20,256 C-24,380 -26,500 -29,602 M20,256 C24,380 26,500 29,602', 4, C.gold); q.beads('M-27,590 C-10,602 10,602 27,590', 5, C.red, C.gold);
}

/* other people of the story: teacher, officials, players. Hair in a side knot, bare shoulders */
export function folk(b, { x, y, s = 1, skin = C.skin, L, R, lower = 'sit', look = 0, tilt = 0, flip = 1, grey = false, before, front }) {
  b.at(x, y, [s * flip, s], 0, q => {
    if (lower === 'sit') sit(q); if (lower === 'stand') stand(q);
    q.fill(tube([[0, 40, 22], [0, 78, 25], [0, 104, 34]]), skin, { depth: 14 });
    q.fill('M-86,110 C-60,88 -34,94 -26,90 C-14,102 14,102 26,90 C34,94 60,88 86,110 C82,150 70,176 64,196 C76,226 70,252 54,262 L-54,262 C-70,252 -76,226 -64,196 C-70,176 -82,150 -86,110Z', skin, { depth: 24 });
    q.line('M-6,216 q6,8 12,0 M-48,158 q20,16 42,4 M48,158 q-20,16 -42,4', 1.8, '#a5290d'); q.beads(wire([[-44, 97], [-26, 132], [0, 146], [26, 132], [44, 97]]), 6, C.white); q.beads(wire([[-50, 98], [-34, 164], [0, 190], [34, 164], [50, 98]]), 6, C.red, C.gold); if (lower !== 'none') belt(q, 246);
    q.at(0, 0, 1, tilt, r => {
      r.fill(disc(-34, -78, 24, 20, -.5), grey ? '#cfc4ae' : C.black, { depth: 8, rim: '#7b4c33' }).fill('M-46,-20 C-58,-92 58,-92 46,-20Z', grey ? '#cfc4ae' : C.black, { depth: 9, rim: '#7b4c33' });
      r.fill('M-42,-24 C-40,-62 40,-62 42,-24 C46,14 34,58 0,68 C-34,58 -46,14 -42,-24Z', skin, { depth: 20 });
      for (const d of [-1, 1]) r.at(0, 0, [d, 1], 0, k => { k.fill('M41,-12 C52,-20 56,-6 52,6 C50,20 43,22 41,12Z', skin, { depth: 6, ink: 2 }); k.fill('M6,-23 C15,-37 34,-39 44,-25 C33,-33 18,-31 6,-23Z', grey ? '#6d6455' : C.black, { depth: 0, ink: .6 }); k.jewel(51, 22, 7); });
      r.line('M-5,-8 C-6,4 -10,9 -11,14 C-12,22 -4,22 0,20 C4,22 12,22 11,14', 2, '#6d1508'); r.fill('M-15,36 C-8,31 -3,33 0,35 C3,33 8,31 15,36 C8,46 -8,46 -15,36Z', C.red, { depth: 5, ink: 1.6 }); r.line('M-10,54 q10,5 20,0', 1.4, '#a5290d');
      if (grey) r.fill('M-30,40 C-20,52 -8,48 0,50 C8,48 20,52 30,40 C32,74 14,104 0,116 C-14,104 -32,74 -30,40Z', '#cfc4ae', { depth: 8, rim: '#7d705a' });
      eyes(r, look);
    });
    before?.(q); if (L) arm(q, [-76, 120], L.e, L.h, L.pose, { side: -1, worn: 'gold', sleeve: null, c: skin, ...L }); if (R) arm(q, [76, 120], R.e, R.h, R.pose, { side: 1, worn: 'gold', sleeve: null, c: skin, ...R }); front?.(q);
  });
}

/* Dwarapalakan, who guards a temple door: tall crown, round glaring eyes, fangs and a curled moustache. He leans on his mace, its heavy
   head on the ground by his foot, and holds up an open hand: stop. (x, y) is his face, as for everyone else; his feet are 653 lower */
export function guardian(b, { x, y, s = 1, flip = 1, skin = '#7d9a3c', cloth = C.red, R = { e: [140, 178], h: [142, 66], pose: 'open' }, front }) {
  const mace = q => { q.fill(tube([[0, -250, 8], [0, -60, 10], [0, 120, 11]]), C.gold, { depth: 5 }); q.fill(disc(0, -258, 17), C.gold, { depth: 7 }).jewel(0, -258, 8); for (const v of [-190, -120, -50]) q.band(`M-12,${v} H12`, 9);
    q.fill('M-15,96 H15 C64,112 70,190 40,226 C24,244 -24,244 -40,226 C-70,190 -64,112 -15,96Z', C.gold, { depth: 16 }); for (const u of [-1, 0, 1]) q.line(`M${u * 9},100 C${u * 40},140 ${u * 40},196 ${u * 15},236`, 3.4, C.red); q.band('M-46,120 Q0,134 46,120', 9); q.band('M-52,206 Q0,222 52,206', 9); };
  folk(b, { x, y, s, flip, skin, look: 0, lower: 'stand', L: { e: [-140, 200], h: [-128, 306], pose: 'hold' }, R, front: q => { q.at(-128, 396, 1, .02, mace); hand(q, -128, 300, 1.5, 'hold', -1, 1, skin); front?.(q); }, before: q => {
    /* a sash across the chest and a long garland */
    q.fill('M-84,112 C-40,150 30,210 66,262 L40,268 C0,214 -60,166 -92,146Z', cloth, { depth: 8 }); q.line('M-84,120 C-40,158 26,214 58,264', 3, C.gold); q.beads(wire([[-66, 106], [-60, 220], [-34, 330], [0, 372], [34, 330], [60, 220], [66, 106]]), 9, C.white, C.red); q.flower(0, 374, 20, 8, C.gold, C.red);
    for (const d of [-1, 1]) q.at(0, 0, [d, 1], 0, r => { r.fill('M26,-60 C98,-74 112,14 84,86 C74,104 54,100 48,84Z', C.black, { depth: 13, rim: '#7b4c33' }); for (let i = 0; i < 4; i++) r.line(`M${46 + i * 10},-52 C${74 + i * 10},-22 ${72 + i * 8},36 ${54 + i * 8},82`, 1.6, '#7b4c33'); });
    q.fill('M-50,-34 C-50,-66 50,-66 50,-34 C58,16 42,66 0,80 C-42,66 -58,16 -50,-34Z', skin, { depth: 22 });
    /* the crown, kiritam */
    q.fill('M-62,-40 C-70,-96 -48,-130 -40,-168 C-26,-206 26,-206 40,-168 C48,-130 70,-96 62,-40 C30,-56 -30,-56 -62,-40Z', C.gold, { depth: 20 }); q.fill('M-13,-196 C-22,-218 -8,-226 0,-248 C8,-226 22,-218 13,-196Z', C.gold, { depth: 7 }); for (const [v, w] of [[-58, 60], [-104, 52], [-146, 42]]) q.band(`M${-w},${v + 8} Q0,${v - 10} ${w},${v + 8}`, 11); q.jewel(0, -84, 15); q.jewel(0, -128, 10, C.leaf); for (const d of [-1, 1]) q.jewel(d * 34, -80, 8, C.leaf);
    for (const d of [-1, 1]) q.at(0, 0, [d, 1], 0, r => {
      r.fill('M5,-26 C16,-44 40,-46 52,-30 C38,-36 20,-32 7,-18Z', C.black, { depth: 0, ink: .8 }); r.fill(disc(24, -6, 17, 14), C.white, { depth: 6, ink: 2.6 }); r.fill(disc(23, -5, 7.5), C.black, { depth: 0, ink: 0 }).fill(disc(25.500, -8, 2), C.white, { depth: 0, ink: 0 }); r.line('M8,8 C18,16 34,14 43,6', 1.8, C.red);
      r.fill('M0,28 C16,20 34,30 58,2 C62,34 30,48 0,38Z', C.black, { depth: 4, ink: 1 }); r.fill(disc(62, 38, 15), C.gold, { depth: 6 }); r.fill(disc(62, 38, 6), C.red, { depth: 2, ink: 1 }); });
    q.line('M-6,-10 C-7,4 -12,9 -13,16 C-12,24 -4,23 0,21 C4,23 12,24 13,16 C12,9 7,4 6,-10', 2, '#5b1408');
    q.fill('M-27,46 C-12,42 12,42 27,46 C22,62 -22,62 -27,46Z', C.deep, { depth: 5 }); for (let i = -2; i <= 2; i++) q.fill(rect(i * 7 - 3.2, 44.500, 6.4, 7, 1.5), C.white, { depth: 0, ink: .8 }); for (const d of [-1, 1]) q.fill(`M${d * 25},45 l${-d * 9},0 l${d * 2},21Z`, C.white, { depth: 0, ink: 1.4 });
    q.fill('M-9,-44 L0,-24 L9,-44Z', C.red, { depth: 0, ink: 1 });
  } });
}
