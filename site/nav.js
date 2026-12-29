/* The way around, the same on both pages: a river with a landing place for each chapter, and a boat that sails to wherever you are.
   On a wide screen it runs down the left side. On a smaller one it runs along the bottom, under your thumb. */
import { Brush } from './brush.js';
import { boat } from './boat.js';
import * as words from './words.js';
import * as motion from './motion.js';
import { label as island } from './island.js';
const { t, link } = words, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const nav = $('.river'), cv = nav.querySelector('canvas'), x = cv.getContext('2d'), stops = $$('.river .me, .stops a');
const LIFT = 40;                      // how far the boat rises above the water when the river runs along the bottom
let W, H, k, down, places = [], wave, hull, at = 0, x0, facing = 1;

/* small waves, in rows; one tile repeats */
function tile() {
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 46 * k; c.height = 28 * k; q.scale(k, k); q.fillStyle = '#17393e'; q.fillRect(0, 0, 46, 28);
  for (const [dx, dy] of [[0, 0], [23, 14], [-23, 14]]) for (const [r, w, col] of [[21, 1.6, '#12302f'], [14, 1.2, '#1d444a'], [7, 1, '#20494f']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(dx + 23 - r, dy + 13); q.quadraticCurveTo(dx + 23, dy + 13 - r * .95, dx + 23 + r, dy + 13); q.stroke(); }
  return x.createPattern(c, 'repeat');
}
function measure() {
  const b = nav.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, motion.light ? 1.5 : 2); down = b.height > b.width; W = Math.round(b.width + (down ? 16 : 0)); H = Math.round(b.height + (down ? 0 : LIFT));
  cv.width = W * k; cv.height = H * k; cv.style.cssText = `width:${W}px;height:${H}px;top:${down ? 0 : -LIFT}px`; wave = tile();
  hull = document.createElement('canvas'); hull.width = 150 * .56 * k; hull.height = 116 * .56 * k; const h = new Brush(hull.getContext('2d')); h.x.scale(.56 * k, .56 * k); h.x.translate(75, 90); boat(h);
  places = stops.map(a => { const r = a.getBoundingClientRect(); if (down && a.classList.contains('me')) return r.bottom + 46; return r.width && (down || !a.classList.contains('me')) ? down ? r.top + r.height / 2 : r.left + r.width / 2 - b.left : null; });
  if (!down) places[0] = 10; places = places.map((p, i) => p ?? (places[i - 1] + places[i + 1]) / 2); x0 = undefined;
  /* new sizes wipe the water away, and while the page rests nobody else would draw it */
  if (seen) river(...seen);
}
/* to: the landing place to be at, 0 for home; 1.5 is halfway between the first and the second. Says whether the boat is still sailing */
let seen;
export function river(t, to) {
  seen = [t, to]; if (W === undefined) return true; if (down) to = Math.floor(to); // on the slim river it docks above the word, never on it
  const i = Math.min(places.length - 1, Math.floor(to)), goal = places[i] + ((places[i + 1] ?? places[i]) - places[i]) * (to - i);
  const gap = goal - (x0 ?? goal); at = x0 = motion.still || x0 === undefined ? goal : x0 + gap * .07; if (Math.abs(gap) > 3) facing = down ? 1 : Math.sign(gap);
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.beginPath();
  if (down) { x.moveTo(0, 0); for (let y = 0; y <= H + 8; y += 8) x.lineTo(W - 11 + Math.sin(y * .021 + 1) * 5, y); x.lineTo(0, H); }
  else { x.moveTo(0, H); for (let u = 0; u <= W + 8; u += 8) x.lineTo(u, LIFT + Math.sin(u * .034 + t * 1.3) * 2.6); x.lineTo(W, H); }
  x.save(); x.clip(); x.fillStyle = wave; const drift = (t * 7) % 28; x.translate(down ? 0 : -(t * 9) % 46, down ? drift : 0); x.fillRect(-50, -50, W + 100, H + 100); x.restore();
  /* the bank: black, gold and pearls */
  x.save(); x.beginPath(); if (down) for (let y = -8; y <= H + 8; y += 8) x.lineTo(W - 11 + Math.sin(y * .021 + 1) * 5, y); else for (let u = -8; u <= W + 8; u += 8) x.lineTo(u, LIFT + Math.sin(u * .034 + t * 1.3) * 2.6);
  x.lineJoin = x.lineCap = 'round'; for (const [w, c] of down ? [[13, '#1a1210'], [9, '#f2a51f'], [6, '#8c1710']] : [[5, '#1a1210'], [2.4, '#d7e2cf']]) { x.lineWidth = w; x.strokeStyle = c; x.stroke(); } if (down) { x.setLineDash([.01, 7]); x.lineWidth = 4.4; x.strokeStyle = '#fbf1dc'; x.stroke(); } x.restore();
  const bob = Math.sin(t * 1.7) * 1.8, bx = down ? 45 : at, by = down ? at - 22 + bob : LIFT + 7 + bob; x.save(); x.translate(bx, by); x.rotate(Math.sin(t * 1.3) * .035); x.scale(facing * (down ? .74 : .8), down ? .74 : .8); x.drawImage(hull, -42, -50, 84, 65); x.restore();
  /* water folding round the hull */
  x.strokeStyle = '#d7e2cf'; x.lineWidth = 1.8; x.beginPath(); for (const [u, v, l] of [[-30, 9, 15], [2, 12, 18], [30, 9, 12]]) { const s = u * (down ? .8 : .85) + Math.sin(t * 1.9 + u) * 3; x.moveTo(bx + s - l, by + v); x.quadraticCurveTo(bx + s, by + v - 5, bx + s + l, by + v); } x.stroke();
  return Math.abs(gap) > .5;
}

/* where the boat rests on the bottom river, from the left of the window: 1.5 is halfway between the first landing place and the second */
export function moor(to) { const at = i => { if (i < 1) return 10; const r = stops[Math.min(i, stops.length - 1)].getBoundingClientRect(); return r.left + r.width / 2; }, i = Math.floor(to); return at(i) + (at(i + 1) - at(i)) * (to - i); }

export function labels() {
  const fr = words.code === 'fr', l = $('#lang');
  l.replaceChildren(...[['wordy', t('other')], ['brief', fr ? 'EN' : 'FR']].map(([c, s]) => { const e = document.createElement('span'); e.className = c; e.textContent = s; return e; })); l.lang = fr ? 'en' : 'fr'; l.ariaLabel = `${fr ? 'EN' : 'FR'}, ${t('otherLabel')}`;
  for (const b of $$('.pause')) b.title = b.lastChild.textContent = t(motion.still ? b.dataset.off : b.dataset.on);
  for (const a of $$('[data-go]')) a.href = 'index.html' + link(a.dataset.go);
  for (const a of $$('[data-story]')) a.href = 'story.html#' + words.code;
  for (const a of $$('[data-gallery]')) a.href = 'projects.html#' + words.code;
  island();
  requestAnimationFrame(measure);
}
/* says something to screen readers once the page has settled */
let hush; export const tell = s => { clearTimeout(hush); hush = setTimeout(() => $('#say').textContent = s, 350); };

/* onTranslate runs after every word has changed */
export function begin(onTranslate) {
  const speak = to => { words.choose(to); labels(); onTranslate(); };
  $('#lang').onclick = () => speak(words.code === 'fr' ? 'en' : 'fr');
  for (const b of $$('.pause')) b.onclick = () => { motion.toggleMotion(); labels(); };
  addEventListener('resize', measure); document.fonts?.ready.then(measure);
  labels(); return speak;
}

/* The page's clock. It only runs while there is something to draw: step(ms, slow) says so, and wake() starts it again.
   slow is 0 for every frame (on a phone, always thirty a second), 1 for thirty a second, 2 for twenty. Phones in low power mode, and pages inside other apps, get a steady
   thirty however fast they are: that is no weakness. Only late and uneven frames are, and then the page draws less at once */
/* the shortest wait between two drawings, in milliseconds, for each of those */
export const WAIT = [motion.light ? 26 : 0, 26, 40];
export function clockwork(step) {
  let on = false, before = 0, pace = 16, wobble = 0, slow = 0, calm = 0, rest = 6000;
  function weigh(gap, ms) {
    pace += (gap - pace) * .1; wobble += (Math.abs(gap - pace) - wobble) * .1; const held = pace > 28 && pace < 38 && wobble < 5;
    if (held) slow = 0; else if (pace > (slow ? 34 : 23) && slow < 2 && ms > calm) { slow = pace > 40 ? 2 : slow + 1; calm = ms + (slow < 2 ? 700 : rest); }
    else if (slow && pace < 20 && ms > calm) { slow--; rest = Math.min(rest * 2, 120000); calm = ms + 1000; }
  }
  const tick = ms => { if (document.hidden) return on = false; const gap = ms - before; before = ms; if (gap > 0 && gap < 300) weigh(gap, ms); step(ms, slow) ? requestAnimationFrame(tick) : on = false; };
  const wake = () => { if (!on) { on = true; before = performance.now(); requestAnimationFrame(tick); } };
  for (const k of ['scroll', 'resize', 'pointermove', 'click', 'keyup', 'hashchange', 'wheel', 'touchmove']) addEventListener(k, wake, { passive: true }); document.addEventListener('visibilitychange', wake); return wake;
}

/* Shown inside another page, this one hears no keys until it has the focus. It takes it when the wheel turns over it, and at once
   when it fills the window, so never from someone typing beside it */
const listen = () => { if (!document.hasFocus()) focus(); };
if (self !== top) { addEventListener('wheel', listen, { passive: true }); if (innerWidth > outerWidth * .9) listen(); }
