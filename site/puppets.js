/* The leather puppets of each night, and the cutting of them. No page needed, so this can work in the background. */
import { max } from './brush.js';
import * as L from './hide.js';
import { t as T } from './i18n.js';
import { sheet } from './sheet.js';
const { Hide } = L, w = k => T('story.cloth.' + k);

/* a piece: [name, draw, box, x, y, scale, move]. x runs -1 to 1 across the scene, or [x, a few units more], y is height above the edge of the cloth */
const big = [-240, -610, 480, 620], tree = L.tree;
export const SCENES = [
  { hero: [0, {}, [-.5, -.7]], set: () => [['treeA', tree, big, -.74, 0, 1.02], ['treeB', tree, big, .76, 0, .94], ['deer', L.deer, [-120, -335, 270, 345], .4, 0, .8, 'graze']] },
/* from Kerala, on the left, to Montréal, on the right */
  { hero: [.1, {}, [-.2, -.45]], set: () => [['palm', L.coconut, [-200, -680, 490, 690], -.92, 0, .98], ['rice', L.riceboat, [-290, -210, 580, 220], -.5, 0, .84], ['globe', L.biosphere, [-160, -290, 320, 300], .5, 0, .84, '', 1, 'wide'], ['plex', L.plex, [-130, -412, 260, 420], .88, 0, 1.08]] },
  { hero: [-.62, {}, [-.15, -.35], 'plumb'], set: () => [['bridge', h => L.bridge(h, 560, 3), [-340, -216, 680, 226], .36, 0, 1.18]] },
  { hero: [-.6, {}, [-.1, -.4], 'wrench'], set: () => [['unit', L.airunit, [-145, -250, 290, 260], .1, 0, 1.1], ['fan', L.fan, [-80, -80, 160, 160], [.1, -28.6], 132, 1.1, 'spin'], ['duct', L.duct, [-226, -496, 380, 506], .74, 0, 1.14]] },
  { hero: [-.4, { cap: true }, [.1, -.5], 'laptop'], set: () => [['books', L.books, [-84, -160, 168, 166], .84, 0, 1.1], ['elder', L.elder, [-190, -540, 390, 550], .34, 0, .98, 'nod', -1]] },
  { hero: [-.6, {}, [-.1, -.4]], set: () => [['stall', L.stall, [-230, -412, 460, 420], .34, 0, 1.42]] },
  { hero: [0, { L: 'hold' }, [-.3, -.9]], set: () => [['courtA', h => L.court(h, 'lotus'), [-195, -530, 390, 540], -.74, 0, .9], ['courtB', h => L.court(h, 'records'), [-195, -530, 390, 540], .74, 0, .9], ['swanA', h => L.swan(h, 'REST'), [-180, -190, 440, 250], -.42, 500, .72, 'fly'], ['swanB', h => L.swan(h, 'SOAP', true), [-180, -190, 440, 250], .46, 470, .72, 'fly', -1]] },
  { hero: [-.16, {}, [-.25, -.35], 'laptop', 178, .72], set: () => [['bridge', h => L.bridge(h, 1240, 6), [-690, -216, 1380, 226], 0, 0, .86], ['city', L.city, [-215, -385, 430, 410], .72, 330, .92, 'float'], ['vA', h => L.vanara(h, w('auth')), [-110, -330, 220, 340], -.7, 178, .82, 'carry'], ['vB', h => L.vanara(h, w('orders')), [-110, -330, 220, 340], .3, 178, .82, 'carry']] },
/* the last scene is Montréal, tonight */
  { hero: [0, {}, [-.9, -.5]], set: () => [['globe', L.biosphere, [-160, -290, 320, 300], -.86, 0, 1.02], ['plex', L.plex, [-130, -412, 260, 420], -.42, 0, .94], ['stadium', L.stadium, [-285, -405, 540, 412], .62, 0, 1.08]] },
];
export const HELD = { plumb: [L.plumb, [-80, -20, 160, 245]], laptop: [L.laptop, [-85, -88, 170, 104]], wrench: [L.wrench, [-50, -190, 160, 230]] };

/* on a narrow cloth the pieces marked wide stay in the box, and the birds fly smaller and further out, so what they carry stays readable */
export const cast = (i, narrow) => SCENES[i].set().filter(p => !(narrow && p[8])).map(([n, draw, box, x, y, s, move, flip = 1]) => { const k = move === 'fly' && narrow; return { key: 's' + i + n, draw, box, x: k ? x * 1.2 : x, y, s: k ? s * .74 : s, move, flip }; });
export const bodyKey = look => 'hero' + (look.cap ? 'c' : '') + (look.L ?? '');
/* everything scene i needs: its own pieces, and him with whatever he holds */
export function parts(i, narrow) {
  const [, look, , held] = SCENES[i].hero;
  return [...cast(i, narrow), { key: bodyKey(look), draw: h => L.hero(h, look), box: [-190, -720, 380, 730], s: .86 }, { key: 'low' + (held ? 'h' : 'o'), draw: h => L.lower(h, held ? 'hold' : 'open'), box: [-18, -40, 185, 80], s: .86 },
    { key: 'up', draw: h => L.upper(h), box: [-30, -32, 150, 64], s: .86 }, ...held ? [{ key: 'held' + held, draw: HELD[held][0], box: HELD[held][1], s: .86 }] : []];
}
/* each piece is cut once, sharp, and kept with a soft copy for when it hangs away from the cloth */
export function cut({ draw, box, s }, z, dpr) {
  const [bx, by, bw, bh] = box, k = z * s * dpr, a = sheet(bw * k, bh * k), c = a.getContext('2d'); c.scale(k, k); c.translate(-bx, -by); draw(new Hide(c));
  const m = max(1, Math.round(9 * dpr)), f = sheet(a.width / m, a.height / m), q = f.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, f.width, f.height); return { a, f, box };
}
