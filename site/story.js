/* A slideshow of the shadow play. Each scene stays long enough to read, then the next one walks on by itself. */
import { theatre } from './koothu.js';
import { begin, clockwork, river, tell, WAIT } from './nav.js';
import * as words from './words.js';
import * as motion from './motion.js';
const { t, link, address } = words, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
words.speak();
const main = $('main'), scenes = $$('main section'), N = scenes.length, lamps = $$('.rail a'), beam = $('.rail ol'), stage = $('.stage'), show = theatre($('.stage canvas'), () => wake());
let now = -1;     // the scene on the cloth
let played = 0;   // how long it has played, in seconds
let length = 1;   // how long it should play

const size = () => show.size(stage.clientWidth, stage.offsetHeight, $('.cloth').offsetHeight);
const remember = () => { try { history.replaceState(null, '', link(scenes[now].id)); } catch { /* some viewers forbid it */ } };
/* about four words a second, plus a moment to look at the picture */
/* where the page needs no scrolling, a swipe in any direction turns the scene */
const fits = () => document.documentElement.classList.toggle('fits', document.documentElement.scrollHeight <= innerHeight + 2);
const time = () => { length = Math.max(6.5, 3 + scenes[now].textContent.trim().split(/\s+/).length / 4); };

function go(i) {
  wake(); i = (i + N) % N; played = 0; if (i === now) return; now = i; show.go(i); remember();
  scenes.forEach((s, k) => s.hidden = k !== i); time(); scrollTo(0, 0);
  /* the first scene and the last have no lamp of their own */
  fits(); lamps.forEach((a, k) => { a.classList.toggle('lit', k < i); k === i - 1 ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); });
}
const find = id => scenes.findIndex(s => s.id === id);

/* the play waits while someone holds the picture, points at a link, reads with the keyboard or opens the menu */
let held = false;
const waiting = () => motion.still || held || document.hidden || main.contains(document.activeElement) || main.querySelector('a:hover');

/* changing the language keeps the reader at the same scene */
const speak = begin(() => { show.relabel(); time(); played = 0; remember(); tell(t('story.title')); });
$('.play .back').onclick = () => go(now - 1); $('.play .fwd').onclick = () => go(now + 1);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); go(find(a.hash.slice(1))); if (!e.detail) scenes[now].querySelector('h2').focus({ preventScroll: true }); });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key] ?? (document.documentElement.classList.contains('fits') ? { ArrowDown: 1, ArrowUp: -1 }[e.key] : 0);
  if (d) { e.preventDefault(); go(now + d); } else if (e.key === ' ' && !e.target.closest('button,summary')) { e.preventDefault(); $('.play .pause').click(); }
});
/* a swipe turns the scene; a finger resting on the page holds it */
let from;
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { held = true; from = [e.clientX, e.clientY]; } });
addEventListener('pointerup', e => { held = false; if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; const d = Math.abs(dx) > Math.abs(dy) ? dx : document.documentElement.classList.contains('fits') ? dy : 0; if (Math.abs(d) > 45) go(now + (d < 0 ? 1 : -1)); });
addEventListener('pointercancel', () => { held = false; from = null; });
/* one push of the wheel turns one scene, however long the push rolls on */
let turned = 0, rolled = 0;
addEventListener('wheel', e => {
  const ms = performance.now(), fresh = ms - rolled > 160; rolled = ms; if (e.ctrlKey || Math.abs(e.deltaY) < 8 || !fresh || ms - turned < 600) return;
  if (document.documentElement.scrollHeight > innerHeight + 2) return; turned = ms; go(now + (e.deltaY > 0 ? 1 : -1));
}, { passive: true });
addEventListener('resize', () => { size(); fits(); });
addEventListener('hashchange', () => { const { lang, id } = address(); if (lang && lang !== words.code) speak(lang); if (find(id) >= 0) go(find(id)); });

/* puppets move at half the screen's rate, which suits the hand that holds them */
let before = 0, last = 0, drawn = -1, clock = 0, busy = true; const wake = clockwork(frame);
function frame(ms, slow) {
  const dt = Math.min(.1, (ms - before) / 1000); before = ms;
  if (!waiting() && (played += dt) >= length) now < N - 1 ? go(now + 1) : played = length; // the last scene stays, with its way to write to him
  const k = Math.min(1, Math.max(0, (now - 1 + (now ? played / length : 0)) / (lamps.length - 1))); if (Math.abs(k - drawn) > .001) beam.style.setProperty('--k', drawn = k);
  if (!motion.still) clock += dt; if (ms - last > WAIT[slow] * .75) { last = ms; const a = show.draw(ms), b = river(clock, 2); busy = a || b; }
  return !motion.still || busy;
}
size(); go(Math.max(0, find(address().id))); wake();
