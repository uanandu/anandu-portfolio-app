/* The gallery: each project hangs as a small mural, painted when you come to it. The list is in projects.js. */
import list from './projects.js';
import { panel } from './wall.js';
import { hem, outline } from './borders.js';
import { Brush } from './brush.js';
import { copy } from './copy.js';
import * as words from './words.js';
import * as motion from './motion.js';
import { begin, clockwork, river, tell, WAIT } from './nav.js';
const { t, link, address } = words, $ = s => document.querySelector(s), { min, max, round, sin } = Math;

/* the frames, and one more with only a sketch in it, for what comes next */
const make = (tag, set = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(set)) if (k === 'data') Object.assign(e.dataset, v); else if (v !== undefined) e.setAttribute(k, v); e.append(...kids.filter(Boolean)); return e; };
const said = (tag, key, set = {}) => make(tag, { ...set, data: { t: key } });
function frame({ id, set, code, install }) {
  const press = install && said('button', 'copy', { class: 'cmd' }); if (press) press.onclick = async () => { const ok = await copy(install); press.textContent = ok ? t('copied') : install; if (ok) { tell(t('copied')); setTimeout(() => press.textContent = t('copy'), 2400); } };
  return make('article', { id }, make('figure', { data: { set } }, make('canvas', { 'aria-hidden': 'true' })),
    make('div', { class: 'label' }, said('p', id + '.at', { class: 'at' }), said('h2', id + '.title', { tabindex: '-1' }), said('p', id + '.text'), code && make('p', { class: 'do' }, said('a', 'code', { class: 'btn', href: code }), press),
      make('details', { class: 'about' }, said('summary', id + '.tale'), said('p', id + '.story'))));
}
const all = [...list, { id: 'next', set: 'record' }], cards = all.map(frame); $('#frames').append(...cards); words.speak();
const walls = cards.map((c, i) => panel(c.querySelector('figure'), i + 1, { sketchOnly: all[i].id === 'next' })), figures = cards.map(c => c.querySelector('figure'));

/* the garland and its palm fringe along the top */
let width = 0;
function layout() {
  const W = document.querySelector('main').clientWidth, dpr = min(devicePixelRatio || 1, 2), top = $('#fringe');
  if (W !== width) { width = W; top.width = W * dpr; top.height = 104 * dpr; const b = new Brush(top.getContext('2d')), edge = outline('chapter', W, 54, 46, 0); b.x.scale(dpr, dpr); b.clip(edge, q => hem(q, 'chapter', 'pakshi', W, 0, 54, 46, 1, 0)); }
  walls.forEach((w, i) => { const w0 = figures[i].clientWidth, h = round(w0 * .98), foot = min(64, max(38, w0 * .1)), z = min(w0 / 1010, (h - foot - 10) / 850); if (w.width !== w0) { w.width = w0; w.fit({ wide: false, w: w0, h, floor: h - foot, foot, eave: 0, z, x: w0 / 2, y: h - foot - 800 * z, dpr }); } });
}
const go = (id, quick) => document.getElementById(id)?.scrollIntoView({ behavior: quick || motion.still ? 'instant' : 'smooth', block: 'center' });

let clock = 0, before = 0, drawn = 0, busy = false, fonts = false, mouse; const wake = clockwork(step);
function step(ms, slow) {
  const dt = min(.05, (ms - before) / 1000); before = ms; if (!motion.still) clock += dt; if (ms - drawn <= WAIT[slow]) return true; const gap = min(.1, (ms - drawn) / 1000); drawn = ms; let painting = false, order = [];
  walls.forEach((w, i) => {
    const r = figures[i].getBoundingClientRect(), away = max(r.top - innerHeight, -r.bottom); if (away < innerHeight) order.push([away, w]); else w.sleep(); if (away > 0) return;
    w.set({ still: motion.still }); const face = w.face(); w.gaze = mouse && face ? min(1, max(-1, (mouse[0] - r.left - face[0]) / 420)) : sin(clock * .5) * .7;
    w.draw(gap, clock, r.top < innerHeight * .8); if (!w.done && (w.busy || busy)) painting = true;
  });
  const sailing = river(clock, 3);
  if (fonts && !busy) for (const [, w] of order.sort((a, b) => a[0] - b[0])) { const job = w.prepare(); if (job) { busy = true; job.catch(console.error).finally(() => { busy = false; wake(); }); break; } }
  return !motion.still || painting || sailing;
}
const speak = begin(() => { walls.forEach(w => w.relabel()); layout(); wake(); tell(t('projects.name')); });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY]; }, { passive: true });
addEventListener('resize', () => { layout(); wake(); });
addEventListener('hashchange', () => { const { lang, id } = address(); if (lang && lang !== words.code) speak(lang); if (id) go(id); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); if (!e.detail) $('h1').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: motion.still ? 'instant' : 'smooth' }); try { history.replaceState(null, '', link('top')); } catch { /* some viewers forbid it */ } } });
layout(); wake(); if (address().id && address().id !== 'top') go(address().id, true);
Promise.race([document.fonts.load('700 30px "Anandu Hand"', 'A'), new Promise(r => setTimeout(r, 2500))]).catch(() => { }).then(() => { fonts = true; layout(); wake(); });
