/* Painting a wall: one whole scene at one of its three stages, and the cut-outs that move over it. No page needed. */
import { Brush, C, rnd, disc } from './brush.js';
import { SCENES } from './scenes.js';
import { garland, hem, outline } from './borders.js';
import { sheet } from './sheet.js';

/* ground, its tone for the creepers behind the words, text colour, colour on a button */
export const GROUND = {
  red: ['#b8230f', '#a31a0a', '#fff3dc'], gold: ['#dc9a2e', '#cb8720', '#2b0d06'], green: ['#4a682b', '#3f5a24', '#fff6e0'], slate: ['#2c5051', '#254546', '#fff3dc'],
  deep: ['#86150d', '#74100a', '#fff0d8'], black: ['#19100e', '#2a1c17', '#fbeed6'], night: ['#1c3638', '#17302f', '#fbeed6'],
  lime: ['#e7cf9c', '#dcc189', '#3a1206'], earth: ['#8f4419', '#803b14', '#fff3dc'],
};
export const LIME = '#ecdcbb';
/* old lime plaster: speckle and hairline cracks */
let grain; const plaster = () => { if (grain) return grain; grain = sheet(420, 420); const x = grain.getContext('2d'); for (let i = 0; i < 2600; i++) { x.fillStyle = i % 3 ? `rgba(40,12,4,${rnd(i) * .13})` : `rgba(255,240,210,${rnd(i) * .16})`; x.beginPath(); x.arc(rnd(i + 11) * 420, rnd(i + 77) * 420, .3 + rnd(i + 5) * 1.1, 0, 7); x.fill(); } x.lineWidth = .6; for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(30,8,3,.17)'; let a = rnd(i) * 420, b = rnd(i + 3) * 420, r = rnd(i + 8) * 6; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 16; k++) { r += (rnd(i * 20 + k) - .5) * 1.1; a += Math.cos(r) * 9; b += Math.sin(r) * 9; x.lineTo(a, b); } x.stroke(); } return grain; };

/* joined: a scene that runs on into the next one ends in a shaped edge, g.over further down */
export const kindOf = (name, edge) => edge ?? (SCENES[name].sea ? 'water' : 'land');
export const shapeOf = (name, edge, g, i) => g.over ? outline(kindOf(name, edge), g.w, g.h, g.over, i) : null;
const hasFace = S => !!S.at?.();

/* Everything that moves, over the finished picture. put(key, box, draw, x, y, turn) shows a cut-out;
   things that bend, such as wings and trunks, are cut in n poses and played back, v running -1 to 1. */
export function act(b, name, g, t, { still, playing, hits = {}, parts = {}, cargo = '' }, put) {
  const S = SCENES[name], all = put.all, pose = (key, n, v, box, draw, px, py) => { /* as many steps as the size allows, so the movement is smooth without filling the memory */ n = Math.max(n, Math.min(15, Math.round(2.4e6 / (box[2] * box[3] * (g.z * g.dpr) ** 2)))); const one = j => put(key + j, box, q => draw(q, j / (n - 1) * 2 - 1), px, py); if (all) for (let j = 0; j < n; j++) one(j); else one(Math.round((v + 1) / 2 * (n - 1))); };
  const front = () => put('front', [-560, -90, 1120, 910], S.front, 0, 0);
  const e = { l: -g.x / g.z, r: (g.w - g.x) / g.z, now: performance.now() / 1000, hits, parts, pose, put, boat: (r, y) => put('boat', [-540, -20, 1080, 700], q => S.boat(q, cargo.split(',')), 0, y, r), front };
  b.at(g.x, g.y, g.z, 0, q => { if (S.disc) put('disc', [-360, -360, 720, 720], S.disc, 0, 330, still ? 0 : t * (playing ? .6 : .07)); if (S.front && name !== 'launch') front(); S.live(q, t, e); });
}
export function cutout({ name, g }, [x, y, w, h], draw) { const k = g.z * g.dpr, c = sheet(w * k, h * k), b = new Brush(c.getContext('2d')); b.awake = !hasFace(SCENES[name]); b.x.scale(k, k); b.x.translate(-x, -y); draw(b); return c; }
/* all of a scene's cut-outs at once */
export function sprites(o) {
  const got = {}, put = (key, box, draw) => { got[key] ??= cutout(o, box, draw); }; put.all = true; act(new Brush(sheet(1, 1).getContext('2d')), o.name, o.g, 0, o, put); return got;
}

/* stage: 0 sketch, 1 flat colour, 2 finished */
export function paint({ name, i, g, cargo = '', stage, edge }) {
  const S = SCENES[name], G = GROUND[S.ground], tall = () => g.h + g.over, kind = kindOf(name, edge), shape = shapeOf(name, edge, g, i), env = () => ({ l: -g.x / g.z, r: (g.w - g.x) / g.z, now: 0, hits: {}, parts: {} }), scene = (b, draw) => b.at(g.x, g.y, g.z, 0, draw), frontFirst = S.front && name !== 'launch';
  const c = sheet(g.w * g.dpr, tall() * g.dpr), x = c.getContext('2d'), b = new Brush(x, stage), s = g.z; b.awake = !hasFace(S); x.scale(g.dpr, g.dpr); if (g.over) x.clip(shape);
  x.fillStyle = stage ? G[0] : LIME; x.fillRect(0, 0, g.w, tall());
  /* creepers and small flowers fill the wall round the figures, tone on tone. Behind the words the plaster stays bare, so they can be read */
  const near = X => !g.wide || (g.flip ? X < g.x + 600 * s : X > g.x - 600 * s);
  if (stage) { const r = 118 * s, flat = { ink: 0, depth: 0 }; for (let X = g.wide && !g.flip ? g.w - r * .3 : r * .3, n = 0; X > -r && X < g.w + r; X += (g.wide && !g.flip ? -1 : 1) * r * 2.35, n++) if (near(X)) for (let Y = r * 1.1, k = 0; Y < g.floor + r; Y += r * 2.3, k++) b.scroll(X + (k % 2) * r * .9, Y, r, rnd(n * 7 + k) * 6, (n + k) % 2 ? 1 : -1, G[1], G[1], flat); }
  if (stage === 2) for (let k = 0, dark = G[2] < '#8'; k < g.w * g.floor / 34000; k++) { const X = rnd(k + i * 50) * g.w, Y = rnd(k + 300 + i * 9) * g.floor; if (near(X + (g.flip ? 130 : -130) * s)) b.flower(X, Y, (10 + rnd(k) * 6) * s, 5, dark ? C.red : C.gold, dark ? C.yellow : C.white); }
  scene(b, q => S.wall(q, env()));
  if (stage < 2) scene(b, q => { /* the moving parts, drawn where they start */
    const e = env(); b.awake = false; Object.assign(e, { put: (_, box, draw, px, py, r = 0) => q.at(px, py, 1, r, draw), pose: (_, n, v, box, draw, px, py) => q.at(px, py, 1, 0, k => draw(k, v)), boat: (r, y) => q.at(0, y, 1, 0, k => S.boat(k, cargo.split(','))), front: () => S.front(q) });
    if (S.disc) q.at(0, 330, 1, 0, S.disc); if (frontFirst) e.front(); S.live(q, 0, e);
  });
  if (g.over) hem(b, kind, S.mala, g.w, g.floor, g.h, g.over, g.z, i); else b.at(0, g.floor, 1, 0, q => garland(q, S.mala, g.w, g.h - g.floor, i * 3));
  if (g.eave) eave(b, stage, g);
  if (stage) { x.globalAlpha = .8; x.fillStyle = x.createPattern(plaster(), 'repeat'); x.fillRect(0, 0, g.w, tall()); }
  return c;
}
/* carved rafter ends along the top */
function eave(b, stage, g) { b.x.fillStyle = stage ? '#22120c' : '#dcc79f'; b.x.fillRect(0, 0, g.w, g.eave); if (stage) for (let u = 9; u < g.w; u += 34) b.fill(`M${u},0 h16 v${g.eave - 5} q-8,9 -16,0Z`, '#5a2c17', { depth: 4, ink: 1.4, rim: '#241008' }).fill(disc(u + 8, g.eave - 8, 2.4), C.gold, { depth: 0, ink: .8 }); b.beads(`M3,${g.eave + 5} H${g.w}`, 4, C.white, C.leaf); }
