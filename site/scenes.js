/* Twelve walls. Each scene paints what stands still in `wall`, and `live` paints the few things that breathe.
   Centre x = 0, ground y = 800. e.l and e.r are the panel's edges in the same units. */
import { C, PI, sin, cos, min, max, abs, rnd, disc, rect, tube, poly } from './brush.js';
import { anandu, folk, guardian, hand } from './figure.js';
import * as p from './props.js';
import * as m from './montreal.js';
import { t as T } from './i18n.js';
const say = k => T('wall.' + k);

const F = { sit: 376, stand: 653 };
/* where a figure's eyes are, so they can blink and follow the visitor */
const seat = (x, base, s, turn = 0) => ({ x, y: base - F.sit * s, s, turn }), upright = (x, base, s, turn = 0) => ({ x, y: base - F.stand * s, s, turn });
const both = (y, w = 60, pose = 'hold') => ({ L: { e: [-122, 196], h: [-w, y], pose }, R: { e: [122, 196], h: [w, y], pose } });

/* five rowers for five steps, all on one beat; v is how far through the stroke they are, -1 to 1 */
const ROWERS = [-392, -260, -128, 4, 136], STEPS = ['code', 'build', 'test', 'deploy', 'watch'];
const rower = (cloth, skin) => (b, v) => folk(b, { x: 0, y: 0, s: .72, skin, lower: 'none', look: -.7, tilt: v * .07, L: { e: [-122, 184 - v * 14], h: [-88 + v * 26, 236 - v * 20], pose: 'hold' }, R: { e: [108, 190], h: [18 + v * 22, 158 - v * 10], pose: 'hold' },
  before: q => q.at(0, 0, 1, v * .07, k => k.fill('M-48,-36 C-22,-62 22,-62 48,-36 L46,-16 C20,-38 -20,-38 -46,-16Z', cloth, { depth: 6 })).fill(tube([[44 + v * 22, 114 - v * 10, 7], [-88 + v * 26, 238 - v * 20, 7], [-150 + v * 34, 372 - v * 26, 8]]), C.gold, { depth: 4 }).at(-158 + v * 36, 388 - v * 26, 1, .3, k => k.fill('M-6,-36 C24,-20 26,46 0,68 C-26,46 -28,-20 -6,-36Z', C.red, { depth: 9 })) });
const ripples = b => { for (let i = 0; i < 9; i++) { const x = -470 + i * 118, k = 654 + (i % 3) * 34; b.line(`M${x - 46},${k} Q${x},${k - 22} ${x + 46},${k}`, 3.6, '#d7e2cf'); } };
const spray = b => { for (const d of [-1, 0, 1]) b.fill(disc(d * 14, d ? 0 : -9, 3.6), C.white, { depth: 0, ink: 1 }); };
const CREW = [rower(C.white, C.skin), rower(C.red, C.orange)];
const HOLD = {
  laptop: { ...both(268, 96, 'under'), front: b => p.laptop(b, 0, 290, .92) },
  wheel: { ...both(218, 92), front: b => { p.wheel(b, 0, 238, 82, .2); for (const d of [-1, 1]) hand(b, d * 78, 218, d < 0 ? .2 : PI - .2, 'hold', d < 0 ? -1 : 1, .9); } },
};

export const SCENES = {
  /* Hello: the man himself, at a carved doorway, on a wooden bench with his laptop. No throne and no halo, which are for the gods. Netronmeelanam: the painter opens the eyes last of all */
  home: {
    ground: 'red', mala: 'vana', span: [-524, 524], at: () => seat(0, 716, 1.18),
    wall(b) {
      p.arch(b, 0, 806, 300, 700, C.slate, null); for (let i = 0; i < 26; i++) { const x = (rnd(i) - .5) * 520, y = 210 + rnd(i + 40) * 380; if (abs(x) > 130) b.flower(x, y, 7 + rnd(i + 3) * 5, 5, C.white, C.gold); }
      for (const d of [-1, 1]) { b.scroll(d * 415, 175, 74, d > 0 ? 2.2 : 2.2, d); b.scroll(d * 455, 345, 52, .8, -d, C.green, 'flower'); p.parrot(b, d * 392, 392, .95, -d); p.lamp(b, d * 418, 806, 1.12); }
      p.bench(b, 0, 806, 256, 92); anandu(b, { ...seat(0, 716, 1.18), lower: 'sit', ...HOLD.laptop, sway: 0 });
      p.leafNote(b, -292, 92, 176, 50, 'നമസ്കാരം', -.07, C.lime, C.deep, 25); p.leafNote(b, 292, 92, 176, 50, 'bonjour, hi!', .07, C.lime, C.deep, 24);
    },
    live(b, t) { for (const d of [-1, 1]) for (const f of p.flamesOf(d * 418, 806, 1.12)) p.flame(b, f[0], f[1], f[2], t, f[3] + d); },
  },

  /* Nagaram: Montréal, from the river to the mountain, painted as a Kerala wall would paint its city */
  montreal: {
    sea: 470, ground: 'slate', mala: 'chithra', span: [-512, 524], at: () => null,
    wall(b, e) {
      p.halo(b, 40, 176, 112); m.mountain(b, e.l - 40, e.r + 60, 560); b.fill(rect(e.l - 60, 548, e.r - e.l + 160, 270), C.moss, { depth: 0, ink: 0 }); b.beads(`M${e.l - 60},550 H${e.r + 60}`, 6);
      m.silos(b, -318, 600, .98); m.stadium(b, 318, 600, .98); m.biosphere(b, -58, 594, 112);
      for (const [x, s, brick, roof, side] of [[-420, 1, C.red, C.night, 1], [-232, .94, C.gold, C.deep, -1], [262, .94, C.orange, C.night, 1], [432, 1, C.deep, C.slate, -1]]) m.plex(b, x, 806, s * .86, { brick, roof, side });
      /* the street runs on under the words, for as many whole houses as there is room */
      for (let x = -608, k = 0; x - 88 > e.l; x -= 184, k++) { m.maple(b, x + 92, 700, .8, [C.gold, C.orange][k % 2]); m.plex(b, x, 806, .8, { brick: [C.orange, C.red, C.gold, C.deep][k % 4], roof: [C.deep, C.night, C.slate][k % 3], side: k % 2 ? 1 : -1 }); }
      for (let x = 616, k = 1; x + 88 < e.r; x += 184, k++) { m.maple(b, x - 92, 700, .8, [C.gold, C.orange][k % 2]); m.plex(b, x, 806, .8, { brick: [C.orange, C.red, C.gold, C.deep][k % 4], roof: [C.deep, C.night, C.slate][k % 3], side: k % 2 ? 1 : -1 }); }
      /* the river road in front, and one small man on his way to work */
      m.maple(b, -118, 806, .84, C.gold); m.maple(b, 92, 806, .96, C.orange); m.maple(b, 178, 806, .6, C.gold);
      anandu(b, { ...upright(6, 808, .3, .8), L: { e: [-128, 204], h: [-86, 268], pose: 'hold' }, R: { e: [140, 176], h: [152, 82], pose: 'open' } });
    },
    live(b, t, e) { for (let i = 0; i < 16; i++) { const u = (t * .05 + rnd(i)) % 1; b.x.globalAlpha = min(1, u * 8, (1 - u) * 6); const c = i % 3 ? 'orange' : 'yellow'; e.put('leaf ' + c, [-16, -16, 32, 30], q => m.leaf(q, 0, 0, 11, 0, C[c]), (rnd(i + 30) - .5) * 1000 + sin(t * .8 + i) * 26, u * 780, t * .7 + i); } b.x.globalAlpha = 1; },
  },

  /* Vallamkali: a snake boat, and a crew that rows to one beat. The five steps of a delivery pipeline, the way he works now */
  race: {
    sea: 596, ground: 'lime', mala: 'chithra', span: [-552, 486], at: () => null,
    wall(b, e) {
      p.halo(b, -60, 186, 142, C.red); p.palm(b, -350, 592, 330, .8, -18); p.palm(b, -404, 592, 470, 1.05, 26);
      b.fill(`M${e.l - 40},594 C${e.l * .5},556 -200,586 0,590 C200,586 ${e.r * .5},556 ${e.r + 40},594 V614 H${e.l - 40}Z`, C.leaf, { depth: 9 }); p.water(b, e.l - 60, e.r + 60, 596, 812);
      p.fish(b, -300, 776, .7, 1); p.fish(b, 250, 768, .62, -1, C.white); b.lotus(-452, 794, 42, '#f3b8a0'); b.lotus(464, 796, 38);
    },
    /* the hull hides the rowers' knees; he steers from the high stern, and the flags climb towards him */
    boat(b) {
      ROWERS.forEach((x, i) => { const y = 246 - i * 38, w = say(STEPS[i]); b.fill(tube([[x + 66, 530, 4], [x + 66, y + 6, 3]]), C.gold, { depth: 2, ink: 1.6 }); p.leafNote(b, x + 58, y, 128, 50, w, i % 2 ? .03 : -.03, C.white, C.deep, min(36, 228 / w.length)); });
      const oar = (x, y, s, q) => q.fill(tube([[x, y, 9 * s], [x + 118 * s, y + 252 * s, 10 * s], [x + 206 * s, y + 440 * s, 11 * s]]), C.orange, { depth: 5 });
      b.clip(rect(160, -80, 420, 560), () => anandu(b, { x: 330, y: 172, s: .62, turn: -.7, L: { e: [-138, 206], h: [-104, 146], pose: 'hold' }, R: { e: [122, 222], h: [-34, 236], pose: 'hold' }, before: q => oar(-132, 24, 1 / .62, q) }));
      b.fill('M-512,498 C-420,528 -200,534 60,532 C220,528 330,490 384,372 C410,310 420,226 462,168 C486,214 480,300 456,378 C414,512 326,604 150,612 C-120,622 -372,606 -512,498Z', C.black, { depth: 24, rim: '#7b4c33' });
      b.line('M-486,512 C-400,540 -200,546 60,544 C230,540 344,500 398,376 C422,312 432,240 460,196', 7, C.gold); b.beads('M-452,540 C-372,560 -200,562 60,560 C240,556 360,512 414,384 C436,318 446,262 462,222', 7, C.white, null);
      for (let i = 0; i < 11; i++) b.flower(-330 + i * 50, 586 + sin(i * .5) * 2, 13, 6, C.gold, C.red);
      for (const [x, y, r] of [[462, 166, 26], [452, 250, 15], [440, 322, 15], [420, 392, 15]]) { b.fill(disc(x, y, r), C.gold, { depth: 8 }); b.jewel(x, y, r * .46); }
      b.fill(disc(-506, 498, 15), C.gold, { depth: 6 }); b.jewel(-506, 498, 7);
      b.fill(tube([[362, 430, 10], [412, 540, 10], [446, 610, 10]]), C.orange, { depth: 5 }).at(454, 624, 1, -.42, q => q.fill('M-8,-34 C22,-20 26,30 0,52 C-26,30 -26,-20 -8,-34Z', C.red, { depth: 11 }));
    },
    live(b, t, e) {
      const v = sin(t * 1.9), y = v * 3; ROWERS.forEach((x, i) => e.pose('crew' + i % 2, 9, v, [-124, -84, 248, 420], CREW[i % 2], x, 350 + y));
      e.boat(sin(t * .95) * .004, y); e.put('ripples', [-540, 616, 1080, 120], ripples, sin(t * .5) * 34, 0);
      /* the paddles leave the water together */
      if (v > .1) for (const x of ROWERS) e.put('spray', [-20, -16, 40, 24], spray, x - 92, 664 - v * 22);
    },
  },

  /* Setubandhanam: the old fort on one shore, the city in the clouds on the other, and a bridge going down block by block */
  cloud: {
    sea: 636, ground: 'gold', mala: 'mruga', span: [-500, 558], at: () => upright(-10, 646, .8, .75),
    wall(b, e) {
      p.water(b, e.l - 60, e.r + 60, 640, 812);
      /* the city */
      for (const [x, y, s, c] of [[330, 268, .62, C.red], [425, 226, .46, C.leaf], [238, 236, .42, C.slate]]) p.pavilion(b, x, y, 230 * s, 330 * s, c); p.cloud(b, 335, 300, 190, 58); p.cloud(b, 215, 322, 92, 34); p.cloud(b, 452, 330, 84, 30);
      /* the old fort: a laterite tower with its reels and patch cords */
      b.fill(poly([[-496, 700], [-478, 262], [-292, 262], [-274, 700]]), C.orange, { depth: 24 }); b.clip(poly([[-496, 700], [-478, 262], [-292, 262], [-274, 700]]), b => { for (let j = 0; j < 9; j++) b.line(`M${-479 - j * 1.8},${300 + j * 48} H${-291 + j * 1.8}`, 1.8, '#7d2413'); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) b.line(`M${-452 + i * 48 + (j % 2) * 22},${300 + j * 48} v48`, 1.6, '#7d2413'); });
      for (let i = 0; i < 5; i++) b.fill(rect(-492 + i * 44, 226, 30, 44, 5), C.orange, { depth: 8 }); b.band('M-490,272 H-280', 13); b.fill(rect(-462, 318, 154, 96, 8), C.lime, { depth: 9 }); for (const x of [-424, -346]) { b.fill(disc(x, 366, 33), C.black, { depth: 6 }); for (let i = 0; i < 3; i++) b.fill(disc(x + cos(i * 2.1) * 17, 366 + sin(i * 2.1) * 17, 7), C.lime, { depth: 2, ink: 1 }); b.jewel(x, 366, 7); }
      b.fill(rect(-462, 440, 154, 84, 8), C.black, { depth: 8 }); for (let i = 0; i < 24; i++) b.fill(disc(-446 + (i % 8) * 17.5, 458 + (i >> 3) * 22, 4), i % 3 ? C.gold : C.red, { depth: 0, ink: 0 }); for (const [u, v, w, c] of [[-446, -376, 60, C.red], [-411, -323, 72, C.yellow], [-394, -341, 50, C.teal]]) b.line(`M${u},480 C${u},${480 + w} ${v},${480 + w} ${v},502`, 4, c);
      /* the bridge */
      for (let i = 0; i < 12; i++) { const x = -286 + i * 62, y = 646 - sin(i / 11 * PI) * 0; b.fill(rect(x, y, 60, 42, 5), [C.orange, C.red, C.stone, C.gold][i % 4], { depth: 10, line: C.black }); b.fill(rect(x + 31 - (i % 2) * 10, y + 42, 58, 34, 5), [C.stone, C.gold, C.red][i % 3], { depth: 9 }); } b.beads('M-284,652 H456', 5, C.white, null);
      anandu(b, { ...upright(-10, 646, .8, .75), L: { e: [-134, 196], h: [-150, 116], pose: 'open' }, R: { e: [120, 206], h: [30, 236], pose: 'under' }, front: q => p.laptop(q, 6, 256, .62, -.06) });
      p.fish(b, 40, 768, .8, 1); p.fish(b, 390, 752, .62, -1, C.white); b.lotus(-190, 792, 34); 
    },
    live(b, t, e) { const names = ['auth', 'billing', 'orders'].map(say), step = t * 5; for (const i of [0, 1, 2]) { const u = i === 0 ? .06 : .55 + i * .2, x = [-215, 170, 330][i] + sin(t * .5 + i) * 16, on = q => { q.fill(rect(-52, -34, 104, 46, 5), [C.red, C.leaf, C.slate][i], { depth: 9 }); q.text(names[i], 0, -9, min(30, 172 / names[i].length), C.white); }; e.pose(`vanara${i}`, 7, sin(step + i * 2 + u), [-90, -300, 180, 310], (q, v) => p.vanara(q, 0, 0, i ? .92 : .86, 1, on, Math.asin(max(-1, min(1, v)))), x, 648); } e.put('squirrel', [-52, -66, 104, 76], q => squirrel(q, 0, 0, .6, 0), 92 + sin(t * .7) * 12, 646); },
  },

  /* Doothu: the envoy who carries word between two courts */
  pipes: {
    ground: 'green', mala: 'mruga', span: [-542, 542], at: () => upright(0, 800, .9, .8),
    wall(b) {
      const inside = d => q => { const x = d * 338; p.plinth(q, x, 762, 74, 44); folk(q, { x, y: 762 - 44 - 376 * .56, s: .56, skin: d < 0 ? C.skin : C.yellow, flip: d, look: .6, tilt: 0, grey: d < 0, L: { e: [-124, 200], h: [-60, 262], pose: 'under' }, R: { e: [128, 190], h: [150, 118], pose: 'pinch', turn: .3 } }); };
      p.pavilion(b, -338, 806, 330, 640, C.red, inside(-1)); p.pavilion(b, 338, 806, 330, 640, C.slate, inside(1));
      /* a lotus on one roof, stack of records on the other */
      b.lotus(-338, 100, 46, C.white); for (let i = 0; i < 4; i++) b.fill(rect(338 - 42 + i * 5, 94 - i * 15, 84 - i * 10, 14, 3), i % 2 ? C.gold : C.lime, { depth: 4 });
      b.band('M-330,192 C-190,44 190,44 330,192', 16, C.gold, false);
      anandu(b, { ...upright(0, 800, .9, .8), L: { e: [-138, 176], h: [-186, 118], pose: 'pinch', turn: .2 }, R: { e: [138, 176], h: [186, 118], pose: 'pinch', turn: -.2 } });
      p.leafNote(b, -204, 246, 158, 48, say('request'), -.24, C.lime, C.black, 29); p.leafNote(b, 204, 246, 158, 48, say('response'), .24, C.lime, C.black, 29); for (const d of [-1, 1]) b.scroll(d * 128, 742, 40, 1, d, C.gold, 'flower');
    },
    live(b, t, e) { const bz = (P, u) => { const m = 1 - u; return [0, 1].map(k => m * m * m * P[0][k] + 3 * m * m * u * P[1][k] + 3 * m * u * u * P[2][k] + u * u * u * P[3][k]); }; for (let i = 0; i < 6; i++) { const u = (t * .07 + i / 6) % 1, [x, y] = bz([[-330, 192], [-190, 44], [190, 44], [330, 192]], u); e.put('bead' + i % 3, [-15, -15, 30, 30], q => q.jewel(0, 0, 12, [C.red, C.leaf, C.slate][i % 3]), x, y); } },
  },

  /* Hamsa sandesham: letters sent by swan. Nobody is home; the messages travel by themselves */
  post: {
    sea: 640, ground: 'night', mala: 'mruga', span: [-406, 570], at: () => null,
    wall(b, e) {
      b.fill(disc(56, 196, 98), C.yellow, { depth: 26 }); b.beads(disc(56, 196, 112), 7, C.white, null); b.beads(disc(56, 196, 126), 4, C.gold, null);
      p.water(b, e.l - 60, e.r + 60, 646, 812, C.slate);
      for (const [x, y, r, c] of [[-440, 690, 44, C.white], [330, 708, 40, '#f3b8a0'], [452, 690, 38, C.white]]) { b.fill(disc(x + 44, y + 8, 40, 13), C.leaf, { depth: 7 }).fill(disc(x - 40, y + 10, 36, 12), C.green, { depth: 7 }); b.lotus(x, y, r, c); }
      b.fine = .55; p.swan(b, 120, 676, 2.6, -1, { swim: true, wing: -.62, letter: say('event') }); b.fine = 1;
      for (const [x, y, r, c] of [[-250, 790, 52, '#f3b8a0'], [60, 798, 42, C.white], [330, 792, 54, C.white]]) { b.fill(disc(x + 44, y + 8, 40, 13), C.leaf, { depth: 7 }).fill(disc(x - 40, y + 10, 36, 12), C.green, { depth: 7 }); b.lotus(x, y, r, c); }
    },
    /* the wings turn freely; the rest of the bird is one picture */
    live(b, t, e) { for (const [i, w] of ['REST', 'SOAP'].entries()) { const d = i ? -1 : 1, x = (i ? 396 : -230) + sin(t * .35 + i * 2.4) * 22, y = (i ? 236 : 150) + cos(t * .7 + i) * 14; e.put(`swan${i}`, [-250, -200, 500, 280], q => p.swan(q, 0, 0, 1.12, d, { wing: null, letter: w }), x, y); b.at(x, y, [d, 1], 0, () => e.put('wing', [-160, -210, 220, 250], q => q.at(0, 0, 1.12, 0, p.swanWing), -6.7, -15.7, sin(t * 3.2 + i) * .22)); } },
  },

  /* Angadi: a stall in the bazaar */
  shop: {
    ground: 'lime', mala: 'mruga', span: [-488, 488], at: () => ({ x: 0, y: 306, s: .96, turn: .7 }),
    wall(b) {
      b.fill(rect(-400, 170, 800, 630), C.night, { depth: 40 }); for (const x of [-400, 372]) { b.fill(rect(x, 150, 28, 650, 3), C.orange, { depth: 9 }); for (let i = 0; i < 4; i++) b.fill(rect(x - 6, 250 + i * 130, 40, 16, 5), C.gold, { depth: 5 }); }
      for (const y of [330, 470]) { b.fill(rect(-372, y, 230, 13), C.orange, { depth: 5 }).fill(rect(142, y, 230, 13), C.orange, { depth: 5 }); }
      const pot = (x, y, s, c) => b.at(x, y, s, 0, q => { q.fill('M-14,-70 C-14,-60 -44,-52 -44,-26 C-44,-6 -20,0 0,0 C20,0 44,-6 44,-26 C44,-52 14,-60 14,-70Z', c, { depth: 13 }).fill(rect(-20, -80, 40, 12, 5), c, { depth: 4 }); q.beads('M-40,-34 Q0,-20 40,-34', 6, C.white, null); }), bolt = (x, y, c, k) => { for (let i = 0; i < 3; i++) { b.fill(rect(x, y - 22 - i * 22, 74, 21, 9), [c, C.white, k][i], { depth: 6 }); b.line(`M${x + 12},${y - 20 - i * 22} v17 M${x + 60},${y - 20 - i * 22} v17`, 2, C.red); } };
      pot(-330, 330, .9, C.gold); pot(-262, 330, .7, C.red); bolt(-226, 330, C.leaf, C.red); bolt(-360, 470, C.red, C.gold); pot(-240, 470, .9, C.teal); pot(-176, 470, .7, C.gold); bolt(152, 330, C.red, C.teal); pot(268, 330, .9, C.leaf); pot(336, 330, .72, C.gold); pot(182, 470, .9, C.red); bolt(236, 470, C.gold, C.slate); pot(346, 470, .74, C.white);
      anandu(b, { x: 0, y: 306, s: .96, turn: .7, lower: 'none', L: { e: [-140, 200], h: [-172, 118], pose: 'open' }, R: { e: [134, 206], h: [100, 262], pose: 'hold' } });
      /* counter with its printed cloth */
      b.fill(rect(-420, 610, 840, 196), C.red, { depth: 26 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) b.flower(-392 + i * 52 + (j % 2) * 26, 668 + j * 46, 13, 4, C.gold, C.white, PI / 4 * (i % 2)); b.fill(rect(-436, 582, 872, 34, 6), C.orange, { depth: 9 }); b.beads('M-424,599 H424', 7, C.white, null);
      for (const [x, c] of [[-352, C.yellow], [-262, C.red], [-172, C.leaf]]) { b.fill(`M${x - 36},574 C${x - 20},520 ${x + 20},520 ${x + 36},574Z`, c, { depth: 11 }); b.fill(`M${x - 44},560 C${x - 34},592 ${x + 34},592 ${x + 44},560 C${x + 20},570 ${x - 20},570 ${x - 44},560Z`, C.gold, { depth: 6 }); }
      /* the parcel */
      b.fill('M58,452 L176,452 L186,584 L48,584Z', C.lime, { depth: 13 }); b.line('M88,452 C88,402 146,402 146,452', 7, C.red); b.flower(117, 516, 32, 8, C.red, C.gold); b.fill(rect(230, 534, 130, 50, 5), C.lime, { depth: 8 }); b.text('</>', 295, 561, 30, C.deep, '700 {}px "Anandu Wall", sans-serif');
      /* awning */
      for (let i = 0; i < 12; i++) { const w = 80, x = -480 + i * w; b.fill(`M${-420 + i * 70},70 L${-420 + (i + 1) * 70},70 L${x + w},190 C${x + w},232 ${x},232 ${x},190Z`, i % 2 ? C.white : C.red, { depth: 13 }); } b.band('M-424,70 H424', 16); b.beads('M-480,190 H480', 7, C.yellow, C.black);
    },
    live(b, t, e) { for (const d of [-1, 1]) e.put('bananas', [-52, -26, 104, 250], q => { q.line('M0,-20 V30', 4, C.gold); for (let j = 0; j < 5; j++) for (let i = -2 + (j >> 2); i <= 2 - (j >> 2); i++) q.fill(tube([[i * 13, 26 + j * 26, 5], [i * 19, 46 + j * 26, 8], [i * 21, 66 + j * 26, 4]]), j % 2 ? C.yellow : C.gold, { depth: 4, ink: 1.4 }); q.fill('M-9,168 C-22,190 -8,206 0,218 C8,206 22,190 9,168Z', C.wine, { depth: 6 }); }, d * 432, 214, sin(t * 1.1 + d) * .05); e.put('open', [-76, 0, 152, 56], q => p.leafNote(q, 0, 28, 120, 42, say('open'), 0, C.lime, C.deep, 26), -256, 232, sin(t * 1.4) * .08); },
  },

  /* Gurukulam: learning at the foot of the tree */
  window: {
    ground: 'earth', mala: 'mruga', span: [-498, 494], at: () => seat(196, 776, .92, -.8),
    wall(b, e) {
      p.tree(b, 0, 800, 690, 452); b.fill(`M${e.l - 40},778 H${e.r + 40} V812 H${e.l - 40}Z`, C.orange, { depth: 10 });
      p.plinth(b, -240, 790, 172, 92); folk(b, { ...seat(-240, 702, .92), grey: true, look: .7, skin: C.yellow, L: { e: [-126, 206], h: [-52, 270], pose: 'under' }, R: { e: [132, 178], h: [142, 96], pose: 'pinch', turn: .2 }, front: q => p.grantha(q, -20, 292, .8, -.05) });
      anandu(b, { ...seat(196, 776, .92, -.8), lower: 'sit', ...both(276, 92, 'under'), front: q => p.laptop(q, 0, 296, .86) }); 
    },
    live(b, t, e) { const n = (t * .8 | 0) % 12, hang = (x, y, l, i, draw) => e.put('hang' + i, [-72, -4, 144, l + 104], q => { q.line(`M0,0 V${l}`, 2.4, C.gold); q.at(0, l, 1, 0, draw); }, x, y, sin(t * 1.1 + i * 1.7) * .06);
      hang(-10, 262, 62, 0, q => { q.fill(rect(-66, 0, 132, 92, 8), C.lime, { depth: 9 }).fill(rect(-66, 0, 132, 20, 6), C.red, { depth: 5 }); for (const i of [0, 1, 2]) q.fill(disc(-54 + i * 12, 10, 3.6), C.yellow, { depth: 0, ink: .8 }); q.fill(rect(-54, 30, 54, 50, 3), C.slate, { depth: 8, ink: 1.4 }); q.line('M12,38 H52 M12,52 H52 M12,66 H36', 5, C.gold); });
      hang(372, 300, 70, 1, q => { q.fill(rect(-46, 0, 92, 90, 7), C.lime, { depth: 9 }).fill(rect(-46, 0, 92, 24, 6), C.red, { depth: 5 }); for (let i = 0; i < 12; i++) q.fill(rect(-37 + (i % 4) * 19.5, 32 + (i / 4 | 0) * 18, 15, 13, 2), C.teal, { depth: 2, ink: .8 }); }); b.at(372, 300, 1, sin(t * 1.1 + 1.7) * .06, q => q.fill(rect(-37 + (n % 4) * 19.5, 102 + (n / 4 | 0) * 18, 15, 13, 2), C.red, { depth: 0, ink: .8 }));
      hang(-420, 316, 60, 2, q => { q.fill(disc(0, 34, 36), C.gold, { depth: 13 }); q.beads(disc(0, 34, 27), 5, C.white, null); q.text('$', 0, 37, 34, C.deep); }); },
  },

  /* Vidyarambham: the first letters. One hand, a tray of rice, and nothing else to look at */
  campus: {
    ground: 'slate', mala: 'mruga', span: [-540, 540], at: () => null,
    wall(b) {
      for (let i = 0; i < 28; i++) b.at(0, 560, 1, (i / 27 - .5) * PI * 1.06, q => q.fill('M-22,-330 C-44,-430 -14,-500 0,-540 C14,-500 44,-430 22,-330Z', i % 2 ? C.gold : C.red, { depth: 14 }));
      p.lamp(b, -430, 806, 1.1); for (let i = 0; i < 4; i++) b.fill(rect(330 + (i % 2) * 10, 764 - i * 38, 180 - (i % 2) * 16, 38, 6), [C.red, C.leaf, C.gold, C.deep][i], { depth: 9 }); b.at(420, 736, .92, .05, cap);
      /* the tray, seen from above as the old painters did */
      b.fill(disc(0, 590, 372, 206), C.gold, { depth: 30 }).line(disc(0, 590, 348, 188), 3, C.deep); b.beads(disc(0, 590, 360, 197), 8, C.white, null); b.fill(disc(0, 584, 322, 168), C.white, { depth: 34 });
      if (b.stage === 2) for (let i = 0; i < 620; i++) { const a = rnd(i) * 6.3, r = Math.sqrt(rnd(i + 900)); b.x.fillStyle = i % 3 ? '#d8c49a' : '#b89d6c'; b.x.fill(disc(cos(a) * r * 308, 584 + sin(a) * r * 156, 4.6, 1.7, rnd(i + 5) * 3)); }
      b.text('ഹരിശ്രീ', -92, 560, 104, C.deep); b.text('{ }', -30, 676, 62, C.leaf);
      /* the pointing finger has just finished the last letter */
      b.fine = .55; b.at(0, 0, 1, 0, q => { q.fill(tube([[372, 0, 82], [346, 180, 74], [300, 330, 54], [270, 392, 45]]), C.skin, { depth: 34 }); q.fill(tube([[420, -700, 130], [400, -200, 122], [376, 40, 106], [368, 84, 102]]), C.black, { depth: 26, line: '#0b0605' }); q.band('M262,66 Q366,112 472,92', 26); q.at(368, 98, 1, 0, r => r.jewel(0, 0, 24, C.red)); for (const k of [0, 1]) q.beads(`M${254 + k * 12},${322 - k * 32} Q${306 + k * 12},${362 - k * 32} ${364 + k * 10},${352 - k * 32}`, 17, k ? C.yellow : C.red, C.black); finger(q, 268, 398); }); b.fine = 1;
    },
    live(b, t) { for (const f of p.flamesOf(-430, 806, 1.1)) p.flame(b, f[0], f[1], f[2], t, f[3]); for (let i = 0; i < 9; i++) { const u = (t * .16 + rnd(i)) % 1; b.at(142 + (rnd(i + 30) - .5) * 46, 600 + u * u * 40, 1, i, q => { q.x.globalAlpha = min(1, u * 6, (1 - u) * 6); q.fill(disc(0, 0, 5, 2), C.white, { depth: 0, ink: 1 }); }); } },
  },

  /* Dwarapalakan: the guardian at the door, who stops what should not pass */
  ghost: {
    ground: 'black', mala: 'bhootha', at: () => null,
    wall(b, e) {
      p.arch(b, 0, 806, 262, 760, C.deep, null);
      /* commands already caught, tied to his belt */
      const pull = min(1, (e.r - 100) / 340); for (const [X, y, t, r] of [[-340, 470, 'chmod 777', -.1], [344, 500, 'DROP TABLE', .08], [-326, 610, '--force', .08], [336, 640, 'rm -rf ~', -.08]]) { const x = X * pull; b.line(`M${x},${y} C${x * .7},${y + 30} ${x * .4},${y - 10} ${Math.sign(x) * 60},446`, 3, C.red); p.leafNote(b, x, y, 172, 44, t, r, C.lime, C.black, 26); if (b.stage) b.line(`M${x - 74},${y + 4} L${x + 74},${y - 4}`, 2.4, C.red); }
      guardian(b, { x: 0, y: 212, s: .9, R: { e: [146, 176], h: [128, 60], pose: 'pinch' }, front: q => { p.leafNote(q, 268, 22, 250, 62, 'rm -rf /', -.05, C.lime, C.deep, 46); hand(q, 128, 58, -.5, 'pinch', 1, 1, '#7d9a3c'); } });
      for (const d of [-1, 1]) p.lamp(b, d * 226, 812, .8);
    },
    live(b, t) { for (const d of [-1, 1]) for (const f of p.flamesOf(d * 226, 812, .8)) p.flame(b, f[0], f[1], f[2], t, f[3] + d); },
  },

  /* a temple door with its two guardians. It stands ajar, and pictures hang behind it */
  door: {
    ground: 'black', mala: 'bhootha', span: [-486, 486], at: () => null,
    wall(b) {
      b.fill(rect(-196, 236, 392, 570, 4), C.orange, { depth: 20 }); b.fill(rect(-150, 292, 300, 514, 3), C.gold, { depth: 34 });
      for (const [x, y, w, h, c] of [[-52, 372, 78, 92, C.red], [48, 360, 86, 70, C.slate], [44, 470, 74, 88, C.green], [-54, 506, 82, 72, C.deep]]) { b.fill(rect(x - w / 2, y - h / 2, w, h, 3), C.black, { depth: 0 }).fill(rect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 2), c, { depth: 8, ink: 1.4 }); b.flower(x, y, min(w, h) * .27, 8, C.gold, C.white); }
      for (const d of [-1, 1]) { b.fill(`M${d * 150},292 L${d * 92},322 V806 H${d * 150}Z`, C.deep, { depth: 13 }); for (let i = 0; i < 6; i++) { b.fill(disc(d * 121, 372 + i * 74, 12, 15), C.gold, { depth: 5 }); b.jewel(d * 121, 372 + i * 74, 5); } b.beads(`M${d * 173},256 V796`, 7, C.white, C.red); }
      b.band('M-150,292 H150', 13); for (const [y, w, h, c] of [[206, 230, 32, C.gold], [180, 252, 28, C.red], [158, 226, 24, C.gold]]) b.fill(rect(-w, y, w * 2, h, 4), c, { depth: h * .4 }); b.beads('M-238,194 H238', 7, C.white, null); for (let i = 0; i < 11; i++) b.flower((i - 5) * 38, 222, 12, 6, C.red, C.white);
      b.fill('M-150,158 C-96,150 -92,70 0,40 C92,70 96,150 150,158Z', C.red, { depth: 20 }); b.lotus(0, 142, 46, '#f3b8a0'); b.line('M-150,158 C-96,150 -92,70 0,40 C92,70 96,150 150,158', 8, C.gold);
      for (const [y, w] of [[790, 232], [806, 262]]) b.fill(rect(-w, y - 8, w * 2, 18, 3), C.lime, { depth: 6 });
      for (const d of [-1, 1]) guardian(b, { x: d * 330, y: 258, s: .84, flip: d, skin: d < 0 ? '#7d9a3c' : C.orange, cloth: d < 0 ? C.red : C.leaf });
      for (const d of [-1, 1]) p.lamp(b, d * 446, 812, .72);
    },
    live(b, t) { for (const d of [-1, 1]) for (const f of p.flamesOf(d * 446, 812, .72)) p.flame(b, f[0], f[1], f[2], t, f[3] + d); },
  },

  /* Mritasanjeevani: a whole mountain was carried because nobody could tell which herb was the right one */
  notes: {
    ground: 'gold', mala: 'bhootha', at: () => upright(-262, 800, .86, .8),
    wall(b) {
      /* the arm that carries it */
      b.fill(tube([[330, 830, 74], [322, 720, 66], [262, 610, 52], [212, 548, 40]]), C.green, { depth: 34 }); for (const k of [0, 1, 2]) b.band(`M${226 + k * 20},${618 + k * 26} L${304 + k * 24},${570 + k * 26}`, 17); b.jewel(300, 660, 20);
      for (const [u, v, w] of [[60, 520, 1], [104, 540, 1], [330, 522, -1]]) b.fill(tube([[210 + (u - 210) * .1, 566, 27], [u, v + 20, 20], [u - 16 * w, v - 16, 13]]), C.green, { depth: 11 }); b.fill(disc(212, 552, 104, 40), C.green, { depth: 24 });
      const hump = (x, y, w, h, c) => { const d = `M${x - w},${y} C${x - w * 1.05},${y - h * .55} ${x - w * .5},${y - h} ${x},${y - h} C${x + w * .5},${y - h} ${x + w * 1.05},${y - h * .55} ${x + w},${y}Z`; b.fill(d, c, { depth: w * .3 }); for (const k of [.74, .5]) b.line(`M${x - w * k},${y - 4} C${x - w * k},${y - h * .6 * k} ${x - w * .4 * k},${y - h * k} ${x},${y - h * k} C${x + w * .4 * k},${y - h * k} ${x + w * k},${y - h * .6 * k} ${x + w * k},${y - 4}`, 2, k > .6 ? '#f2a51f' : C.deep); };
      b.fill('M-84,500 L-40,536 L-6,528 L30,572 L84,560 L120,588 L300,588 L346,556 L388,566 L424,530 L462,534 L494,500Z', C.wine, { depth: 14 });
      for (const [x, y, w, h, c] of [[205, 250, 84, 200, C.orange], [120, 300, 86, 170, C.red], [292, 306, 88, 176, C.slate], [205, 350, 92, 170, C.red], [30, 400, 90, 190, C.slate], [378, 400, 90, 184, C.orange], [122, 416, 92, 160, C.orange], [296, 424, 92, 160, C.red], [-14, 510, 82, 150, C.red], [84, 512, 88, 140, C.slate], [204, 512, 96, 150, C.orange], [326, 512, 90, 140, C.slate], [420, 510, 82, 150, C.red]]) hump(x, y, w, h, c);
      const herb = (x, y, s, c, k) => b.at(x, y, s, 0, q => { q.line('M0,0 V-46', 4, C.leaf); for (const [v, d] of [[-10, 1], [-18, -1], [-28, 1], [-36, -1]]) q.leaf(0, v, 26, -.5, d, c, { depth: 4, ink: 1.4 }); q.flower(0, -52, 13, 5 + k % 3, k % 2 ? C.white : C.yellow, C.red); }); [[-14, 344], [84, 356], [204, 346], [326, 356], [420, 344], [30, 192], [122, 240], [296, 248], [378, 200], [205, 166], [112, 118], [298, 116], [205, 40]].forEach(([x, y], i) => herb(x, y + 20, .86 + rnd(i) * .3, i % 2 ? C.green : C.leaf, i));
      for (const [x, y, t, r] of [[30, 318, say('later'), -.1], [372, 322, say('someday'), .08], [205, 262, say('maybe'), -.06], [22, 472, say('asap'), .06], [206, 466, say('nice'), -.04], [398, 474, say('old'), .1]]) p.leafNote(b, x, y, 30 + t.length * 12, 32, t, r, C.lime, C.black, 20);
      for (const [x, k] of [[-458, 1], [-60, 1.2], [70, .9]]) { for (const d of [-1, 1]) for (const a of [-1.9, -1.35, -.85]) b.leaf(x, 806, 62 * k, a, d, a < -1.5 ? C.leaf : C.green, { depth: 6 }); b.flower(x, 806 - 66 * k, 17, 6, C.red, C.yellow); } anandu(b, { ...upright(-262, 800, .86, .8), L: { e: [-130, 200], h: [-56, 244], pose: 'hold' }, R: { e: [140, 176], h: [150, 70], pose: 'pinch', turn: .1 }, face: { look: .5 } });
    },
    live(b, t, e) { const x = -108, y = 206, k = 1 + sin(t * 2) * .05; b.at(x, y, k, 0, () => { e.put('rays', [-106, -106, 212, 212], q => { for (let i = 0; i < 14; i++) q.at(0, 0, 1, i / 14 * PI * 2, r => r.fill('M-6,-58 C-9,-78 -3,-88 0,-102 C3,-88 9,-78 6,-58Z', i % 2 ? C.red : C.orange, { depth: 4, ink: 1.4 })); }, 0, 0, t * .15); e.put('herb', [-62, -62, 124, 124], q => { q.fill(disc(0, 0, 54), C.white, { depth: 13, rim: C.gold }); q.beads(disc(0, 0, 45), 5, C.red, C.gold); q.line('M0,44 V-14', 5, C.leaf); for (const [v, d] of [[30, 1], [20, -1], [8, 1], [-2, -1]]) q.leaf(0, v, 32, -.5, d, C.green, { depth: 5, ink: 1.5 }); q.flower(0, -20, 18, 8, C.gold, C.red); }, 0, 0); }); e.put('row', [-96, -26, 192, 52], q => p.leafNote(q, 0, 0, 150, 38, say('row'), 0, C.lime, C.deep, 24), x - 6, y - 132); },
  },

  /* Kettuvallam: the cargo boat, loaded with whatever the visitor asks for */
  harbour: {
    sea: 664, ground: 'gold', mala: 'chithra', span: [-522, 570], at: () => null,
    wall(b, e) { m.silos(b, -372, 694, .82, null); p.palm(b, 440, 690, 520, 1, -36); p.halo(b, 20, 236, 122, C.red); b.fill(`M${e.l - 40},690 C${e.l * .5},646 -200,678 0,686 C200,678 ${e.r * .5},646 ${e.r + 40},690 V710 H${e.l - 40}Z`, C.leaf, { depth: 9 }); p.water(b, e.l - 60, e.r + 60, 688, 812); p.fish(b, -330, 782, .7, 1); p.fish(b, 300, 788, .62, -1, C.white); b.lotus(-460, 796, 40, '#f3b8a0'); b.lotus(462, 790, 36); },
    boat(b, cargo) {
      const hull = 'M-470,560 C-520,520 -506,440 -470,420 C-474,470 -440,520 -380,540 L330,540 C410,520 452,470 448,392 C490,420 506,520 450,580 C400,650 -400,650 -470,560Z';
      b.fill('M214,300 L322,300 L336,566 L200,566Z', C.white, { depth: 24 }); for (let i = 0; i < 6; i++) b.line(`M${226 + i * 17},304 L${218 + i * 20},560`, 1.1, '#8fa39a');
      anandu(b, { x: 268, y: 98, s: .82, lower: 'none', turn: -.8, ...HOLD.wheel, front: null, face: { look: -.6 } }); p.wheel(b, 268, 98 + 262 * .82, 88, .2); for (const d of [-1, 1]) hand(b, 268 + d * 64, 98 + 226 * .82, d < 0 ? .2 : PI - .2, 'hold', d < 0 ? -1 : 1, .8); b.fill(tube([[268, 392, 9], [268, 548, 12]]), C.orange, { depth: 5 });
      cargo.forEach((c, i) => { const [name, col] = c.split(':'), n = cargo.length, row = i < Math.ceil(n / 2) ? 0 : 1, k = row ? n - Math.ceil(n / 2) : Math.ceil(n / 2), j = row ? i - Math.ceil(n / 2) : i, w = min(172, 564 / Math.ceil(n / 2) - 12), x = -130 + (j - (k - 1) / 2) * (w + 12), y = 542 - row * 116, h = 112; b.fill(rect(x - w / 2, y - h, w, h, 7), col, { depth: 15 }); b.band(`M${x - w / 2 + 3},${y - h + 14} H${x + w / 2 - 3}`, 13); b.band(`M${x - w / 2 + 3},${y - 12} H${x + w / 2 - 3}`, 11); for (const d of [-1, 1]) b.fill(rect(x + d * (w / 2 - 12) - 7, y - h, 14, h, 3), C.gold, { depth: 4, ink: 1.6 }); b.text(name, x, y - h / 2 + 4, min(32, w * 1.42 / name.length), C.white); });
      b.fill(hull, C.black, { depth: 26, rim: '#7b4c33' }); b.line('M-466,452 C-452,510 -420,546 -372,556 L330,556 C410,540 452,490 462,424', 9, C.gold); b.beads('M-456,480 C-442,524 -416,560 -368,572 L330,572 C402,560 446,520 462,470', 8, C.white, null); for (let i = 0; i < 13; i++) b.flower(-352 + i * 56, 602, 16, 6, C.gold, C.red); b.fill(disc(-486, 418, 25), C.gold, { depth: 9 }); b.jewel(-486, 418, 12); b.fill(disc(458, 392, 23), C.gold, { depth: 9 }); b.jewel(458, 392, 11);
    },
    live(b, t, e) { e.boat?.(sin(t * .9) * .012, 128 + sin(t * 1.3) * 5); b.at(0, 0, 1, 0, q => { for (let i = 0; i < 9; i++) { const x = -470 + i * 118 + sin(t + i) * 10; q.line(`M${x - 52},${764 + (i % 2) * 7} Q${x},${736 + (i % 2) * 7} ${x + 52},${764 + (i % 2) * 7}`, 4, '#d7e2cf'); } }); },
  },

  /* Melam: the players, and a record turning as the halo behind them */
  record: {
    ground: 'night', mala: 'pakshi', at: () => seat(0, 640, 1),
    wall(b) { for (const d of [-1, 1]) { b.scroll(d * 418, 160, 70, 1.8, d); b.scroll(d * 440, 340, 48, .4, -d, C.green); } },
    disc(b) { const r = 292; for (let i = 0; i < 32; i++) b.at(0, 0, 1, i / 32 * PI * 2, q => q.fill('M-22,-284 C-34,-316 -8,-330 0,-356 C8,-330 34,-316 22,-284Z', i % 2 ? C.gold : C.red, { depth: 8 })); b.fill(disc(0, 0, r), C.black, { depth: 22, rim: '#5a443a' }); for (let i = 0; i < 9; i++) b.line(disc(0, 0, 272 - i * 13), 1.6, i % 3 ? '#4a3a33' : '#8a6a3a'); b.beads(disc(0, 0, 282), 8, C.white, C.red); for (let i = 0; i < 12; i++) b.flower(cos(i / 12 * PI * 2) * 212, sin(i / 12 * PI * 2) * 212, 22, 6, i % 2 ? C.gold : C.orange, C.red); b.fill(disc(0, 0, 146), C.red, { depth: 24 }); b.beads(disc(0, 0, 134), 7, C.yellow, null); b.flower(0, 0, 120, 12, C.gold, C.red); },
    front(b) { p.plinth(b, 0, 806, 470, 150, C.orange); anandu(b, { ...seat(0, 654, 1), lower: 'sit', L: { e: [-132, 190], h: [-120, 86], pose: 'pinch', turn: .3 }, R: { e: [132, 190], h: [120, 86], pose: 'pinch', turn: -.3 }, face: { mouth: 'smile' }, before: q => phones(q) }); },
    /* four instruments; each jumps when its part sounds */
    live(b, t, e) { const hit = n => max(0, 1 - (e.now - (e.hits[n] ?? -9)) * 5), on = n => e.parts[n];
      const at = (n, x, y, s, draw) => { b.x.globalAlpha = on(n) ? 1 : .45; b.at(x, y - hit(n) * 16, s * (1 + hit(n) * .05), 0, draw); b.x.globalAlpha = 1; };
      at('keys', -186, 744, .98, veena); at('bass', -394, 806, 1.06, mizhavu); at('drums', 396, 806, 1.02, chenda); at('crackle', 206, 742, 1.1, q => cymbals(q, hit('crackle'))); },
  },

  /* Pooram: the horn is raised and the elephants arrive */
  launch: {
    ground: 'red', mala: 'vana', span: [-514, 514], at: () => upright(0, 800, .92),
    wall(b) {
      p.firework(b, -168, 128, 104); p.firework(b, 176, 96, 84, C.white, C.gold); p.firework(b, 6, 34, 58, C.orange, C.yellow);
      p.parasol(b, -352, 150, 1.25, C.leaf); p.parasol(b, 352, 150, 1.25, C.slate); 
      p.leafNote(b, -330, 40, 170, 50, 'bonjour', -.06, C.lime, C.deep, 30); p.leafNote(b, 330, 40, 150, 50, 'hi', .06, C.lime, C.deep, 34); 
    },
    front(b) { anandu(b, { ...upright(0, 800, .92), L: { e: [-136, 206], h: [-68, 246], pose: 'hold' }, R: { e: [138, 150], h: [84, 52], pose: 'hold', turn: -.5 }, face: { mouth: 'blow' }, front: q => { q.fill(tube([[6, 40, 5], [50, 62, 8], [130, 50, 12], [190, -20, 17], [196, -110, 25], [140, -186, 37], [96, -206, 48]]), C.gold, { depth: 15 }); for (const [x, y, x2, y2] of [[92, 74, 92, 50], [172, 26, 150, 6], [210, -60, 176, -58], [196, -158, 150, -128]]) q.band(`M${x},${y} L${x2},${y2}`, 11); q.fill(disc(92, -208, 20, 50, .35), C.deep, { depth: 11 }); q.line(disc(92, -208, 20, 50, .35), 5, C.yellow); hand(q, 80, 58, -.6, 'hold', 1, 1); } }); },
    live(b, t, e) { for (const d of [-1, 1]) { const x = d * 322, y = 330, v = sin(t * .8 + d), part = (k, box) => e.put('tusker ' + k, box, q => p.tusker(q, 0, 0, 1.02, 0, k), x, y);
      part('back', [-160, 50, 320, 440]); for (const u of [-1, 1]) b.at(x, y, [u, 1], 0, () => e.put('tusker ear', [50, -30, 170, 220], q => p.tusker(q, 0, 0, 1.02, 0, 'ear'), 0, 0, v * .072 * d * u)); part('head', [-125, -70, 250, 325]); e.pose('trunk', 9, v * d, [-65, 60, 175, 375], (q, n) => p.tusker(q, 0, 0, 1.02, n * .18, 'trunk'), x, y); part('front', [-160, -70, 320, 330]); } e.front?.(); for (let i = 0; i < 16; i++) { const u = (t * .07 + rnd(i)) % 1; b.at((rnd(i + 30) - .5) * 980 + sin(t + i) * 16, -20 + u * 780, 1, t * .7 + i, q => { q.x.globalAlpha = min(1, u * 8, (1 - u) * 6); petal(e, i % 3 ? 'yellow' : 'white'); }); } },
  },
};
/* small things that fall are cut out once and then only moved */
const petal = (e, c) => e.put('petal ' + c, [-14, -14, 28, 30], q => q.fill('M0,-10 C9,-4 8,8 0,11 C-8,8 -9,-4 0,-10Z', C[c], { depth: 3, ink: 1.1 }), 0, 0);

/* a hand seen close: the forefinger writes, the others are folded away under the thumb. x, y is the wrist */
const finger = (b, x, y) => b.at(x, y, 1, 0, q => {
  const f = (pts, d = 16) => q.fill(tube(pts, 12), C.skin, { depth: d }), line = d => q.line(d, 2.4, '#a5290d'), nail = (u, v, a) => q.fill(disc(u, v, 10, 14, a), '#f3b8a0', { depth: 5, ink: 2 });
  f([[10, 70, 30], [18, 122, 25], [-14, 150, 22], [-44, 134, 19]]); f([[-14, 76, 30], [-16, 132, 26], [-52, 152, 23], [-78, 126, 19]]);
  q.fill('M36,-22 C74,30 62,92 24,112 C-20,128 -84,104 -92,60 C-96,22 -58,-26 -26,-46Z', C.skin, { depth: 30 });
  f([[-34, 66, 33], [-84, 108, 28], [-116, 156, 23], [-126, 222, 15]], 14); nail(-128, 214, .12); line('M-112,112 q14,8 28,4 M-130,146 q13,8 26,6');
  f([[-56, 10, 34], [-102, 38, 29], [-122, 82, 25], [-104, 118, 18]], 14); nail(-107, 110, -.4); line('M-124,58 q12,8 28,4'); line('M8,20 C-6,48 -34,62 -58,60 M30,46 C18,72 -2,88 -24,92');
});
const squirrel = (b, x, y, s, t) => b.at(x, y, s, 0, q => { q.fill(tube([[-26, -12, 8], [-60, -30, 13], [-66, -70, 16], [-44, -92, 7]]), '#c98a4a', { depth: 7 }); q.fill('M-34,0 C-40,-34 0,-46 24,-30 C36,-20 34,0 24,0Z', '#c98a4a', { depth: 9 }); for (const v of [0, 7, 14]) q.line(`M-28,${-14 - v} C-10,${-26 - v} 8,${-26 - v} 22,${-22 - v * .4}`, 3, C.white); q.fill(disc(36, -36, 17, 14), '#c98a4a', { depth: 6 }).fill(disc(41, -40, 3.4), C.black, { depth: 0, ink: 0 }); q.fill(disc(56, -20 + sin(t * 4) * 2, 9), C.stone, { depth: 4 }); });
const cap = q => { q.fill('M-62,-64 C-40,-96 40,-96 62,-64 L58,-36 C30,-58 -30,-58 -58,-36Z', C.night, { depth: 8 }); q.fill('M0,-142 L112,-98 L0,-62 L-112,-98Z', C.night, { depth: 12 }); q.beads('M-104,-98 L0,-66 L104,-98', 5, C.yellow, null); q.line('M0,-100 C40,-96 84,-88 92,-60 V-22', 3.6, C.gold); q.fill('M84,-24 h16 l4,30 h-24Z', C.red, { depth: 4 }); q.jewel(0, -102, 8); };
const phones = q => { q.line('M-76,-8 C-84,-120 84,-120 76,-8', 17, C.black).line('M-76,-8 C-84,-120 84,-120 76,-8', 12, C.gold); q.beads('M-74,-30 C-74,-112 74,-112 74,-30', 5, C.white, null); for (const d of [-1, 1]) { q.fill(disc(d * 76, 6, 25, 33), C.red, { depth: 11 }); q.flower(d * 78, 6, 18, 8, C.gold, C.red); } };
const veena = q => q.at(0, 0, 1, -.12, k => { k.fill(tube([[-70, 0, 9], [40, 0, 9], [118, -2, 8]]), C.orange, { depth: 5 }); k.fill(disc(-86, 4, 44, 42), C.orange, { depth: 16 }); k.flower(-86, 4, 26, 8, C.gold, C.red); k.fill(disc(66, 24, 27, 26), C.red, { depth: 11 }); for (let i = 0; i < 9; i++) k.line(`M${-30 + i * 15},-9 v16`, 2.4, C.yellow); for (const v of [-4, 0, 4]) k.line(`M-104,${v} H120`, 1.1, C.white); k.fill(tube([[118, -2, 8], [144, -10, 7], [150, -32, 6], [134, -40, 4]]), C.gold, { depth: 4 }); for (const i of [0, 1, 2]) k.fill(disc(98 + i * 13, -15, 4), C.white, { depth: 0, ink: 1.4 }); });
const mizhavu = q => { q.fill('M-30,-150 C-30,-136 -76,-112 -76,-62 C-76,-18 -36,0 0,0 C36,0 76,-18 76,-62 C76,-112 30,-136 30,-150Z', C.gold, { depth: 24 }); q.fill(disc(0, -152, 34, 11), C.lime, { depth: 6 }); q.beads('M-33,-144 Q0,-128 33,-144', 6, C.red, C.white); q.band('M-74,-70 Q0,-42 74,-70', 12); for (const x of [-40, 0, 40]) q.flower(x, -26 + abs(x) * -.15, 13, 6, C.red, C.yellow); };
const chenda = q => { q.fill(rect(-58, -156, 116, 150, 8), C.orange, { depth: 22 }); for (let i = 0; i < 6; i++) q.line(`M${-56 + i * 19},-148 L${-46 + i * 19},-12 M${-38 + i * 19},-148 L${-48 + i * 19},-12`, 2, C.white); q.fill(disc(0, -156, 68, 20), C.lime, { depth: 9 }); q.beads(disc(0, -156, 60, 16), 5, C.red, null); q.band('M-62,-80 H62', 14); q.fill(disc(0, -5, 66, 12), C.red, { depth: 6 }); q.line('M-30,-168 L-92,-236 M34,-166 L88,-240', 6, C.black).line('M-30,-168 L-92,-236 M34,-166 L88,-240', 3.4, C.gold); };
const cymbals = (q, h) => { for (const d of [-1, 1]) q.at(d * (30 - h * 14), 0, 1, d * .5, k => { k.fill(disc(0, 0, 13, 46), C.gold, { depth: 9 }).fill(disc(d * 9, 0, 9, 17), C.yellow, { depth: 5 }); k.line(`M${d * 16},0 q${d * 26},18 ${d * 18},50`, 4, C.red); }); };
