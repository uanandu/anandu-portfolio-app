/* The wall. The page scrolls like any page; the scene in front of you gets painted, and its neighbours are made ready. */
import { panel, GROUND } from './wall.js';
import { SCENES } from './scenes.js';
import { theatre } from './koothu.js';
import { birds } from './boat.js';
import { ENDPOINT, MAIL, gmail, mailto, outlook, post } from './post.js';
import { copy } from './copy.js';
import * as words from './words.js';
import * as motion from './motion.js';
import { begin, clockwork, labels as navLabels, river, moor, tell, WAIT } from './nav.js';

const { t, link, address } = words;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { min, max, round, sin } = Math, clamp = (x, a, b) => min(b, max(a, x));
const root = document.documentElement, main = $('main');

words.speak();
const chapters = $$('main section'), N = chapters.length;
/* every chapter is a painted wall except the shadow play, which has its own cloth */
const walls = chapters.map((s, i) => s.dataset.set ? panel(s, i) : null), play = $('#theatre'), show = theatre(play.querySelector('canvas'), () => wake());
const fields = ['who', 'about', 'email'].map(k => $('#f-' + k)), nth = i => ({ n: i + 1, all: N }), name = i => t(chapters[i].id + '.name');
/* the landing places on the river, in order */
const GROUPS = ['home', 'work', 'story', 'projects', 'skills', 'start'], group = i => chapters[i].dataset.group ?? 'home';

let now = -1;       // the chapter being read
let wide = false;   // words beside the picture, not below it
let touch = false;  // a phone or a tablet
let snap = false;   // each scene is one screen, and the page settles on it
let tops = [];      // each chapter's top and bottom on the page

/* each wall sets its own ground and ink, and hangs over the one after it */
chapters.forEach((s, i) => { s.style.zIndex = N - i; if (!s.dataset.set) return; const [ground, , ink] = GROUND[SCENES[s.dataset.set].ground]; s.style.setProperty('--ground', ground); s.style.setProperty('--ink', ink); });

/* ---------- layout ---------- */
const ruler = document.body.appendChild(document.createElement('i')); ruler.style.cssText = 'position:absolute;visibility:hidden;width:0';
const measure = css => { ruler.style.height = css; return ruler.offsetHeight; };
const fitted = [];
function layout() {
  shape(); [wide, touch, snap] = ['wide', 'touch', 'snap'].map(c => root.classList.contains(c)); const join = root.classList.contains('join');
  const W = main.clientWidth, screen = measure('100svh'), dock = measure('var(--dock)'), dpr = min(devicePixelRatio || 1, 2);
  root.style.setProperty('--stage', round(screen * (W >= 900 ? (screen < 800 ? .56 : .69) : screen < 600 ? .32 : screen < 710 ? .4 : .5)) + 'px');
  chapters.forEach((c, i) => {
    if (!walls[i]) return; const text = c.querySelector('.words'), flip = c.classList.contains('flip'), { sea, span: [l, r] } = SCENES[c.dataset.set]; let g; // span: how far the picture reaches to each side of its middle
    if (wide) {
      const H = screen - dock, foot = clamp(H * .098, 60, 92), eave = join && i ? 0 : 20, floor = H - foot, z = min((floor - 58) / 825, W * .57 / (r - l)), y = floor - 800 * z, rim = max(12, W * .012), bank = flip && !dock ? 18 : 0; // the river's edge laps over the wall
      g = { wide, flip, w: W, h: H, over: join ? 58 : 0, floor, foot, eave, z, x: flip ? bank + rim - l * z : W - rim - r * z, y, dpr };
      /* words stop above the garland, or above the water where there is some */
      c.style.setProperty('--room', round(W * .98 - bank - rim - (r - l) * z - max(innerWidth * .036, 20) - 14) + 'px'); c.style.setProperty('--low', (sea ? H - y - sea * z + 10 : foot + 14) + 'px');
    } else {
      /* the picture takes whatever height the words leave */
      const foot = clamp(W * .1, 48, 72), reach = (r - l) * 1.02, mid = (l + r) / 2, room = screen - dock - text.offsetHeight, full = 810 * min(W / reach, 1) + foot + 60;
      const H = round(clamp(room, touch && W < screen ? max(screen < 600 ? 92 : 130, screen * (screen < 600 ? .17 : .25)) : 260, snap ? 1e4 : full + 40)), bar = W > screen ? 12 : min(60, H * .19), z = min(W / reach, (H - foot - bar) / 810); // clear of the buttons along the top
      g = { wide, w: W, h: H, floor: H - foot, foot, eave: 0, z, x: W / 2 - mid * z, y: H - foot - 800 * z, dpr };
    }
    /* the plaque sits under the picture, clear of the boat on one side and of the arrows on the other */
    const half = c.querySelector('.plaque').offsetWidth / 2, last = max(half + 10, W - half - (steps.offsetWidth && wide ? 148 : 10)), hull = wide && dock ? moor(mooring(i)) : -999; // the boat keeps clear of the plaque
    let sign = clamp(wide ? g.x + (l + r) / 2 * g.z : W / 2, half + 10, last);
    if (Math.abs(sign - hull) < half + 46) { const [a, b] = [hull - half - 46, hull + half + 46]; sign = b <= last && (sign >= hull || a < half + 10) ? b : max(half + 10, a); }
    c.style.setProperty('--sign', round(sign) + 'px');
    c.classList.toggle('tiny', !wide && g.h < 176); // no room for a caption between the top bar and the garland
    const id = [W, round(g.h), wide, flip, dpr].join(); if (id === fitted[i]) return; fitted[i] = id; walls[i].fit(g);
    for (const [k, v] of [['h', g.h], ['foot', g.foot], ['over', g.over ?? 0]]) c.style.setProperty('--' + k, v + 'px');
  });
  /* French runs longer than English: where words would not fit beside a picture, the headline gives way first, then the gaps */
  for (const c of chapters) { const w = c.querySelector('.words'), h = w.querySelector('h1,h2'); let s = 1; w.style.setProperty('--s', 1); while (wide && c.dataset.set && s > .56 && (w.scrollHeight > w.clientHeight + 1 || h.offsetWidth > w.clientWidth + 1)) w.style.setProperty('--s', s = round(s * 100 - 4) / 100); 
    w.style.fontSize = ''; for (let n = 0; wide && c.dataset.set && n < 7 && w.scrollHeight > w.clientHeight + 1; n++) w.style.fontSize = parseFloat(getComputedStyle(w).fontSize) - .6 + 'px'; }
  const cv = play.querySelector('canvas'); show.size(W, cv.offsetHeight, cv.offsetHeight - 40);
  tops = chapters.map(c => [c.offsetTop, c.offsetTop + c.offsetHeight]);
}
/* the same, but the reader stays where they were */
function relayout() { const i = max(0, now), into = scrollY - (tops[i]?.[0] ?? 0); layout(); if (now >= 0) scrollTo({ top: tops[i][0] + (snap ? 0 : into), behavior: 'instant' }); }

/* ---------- moving about ---------- */
/* the two projects used to hang here, so their old addresses lead to the gallery's door */
const place = id => max(0, chapters.findIndex(c => c.id === (id === 'shadow' || id === 'backlog' ? 'projects' : id)));
const go = (id, quick) => { wake(); heading = null; scrollTo({ top: tops[place(id)][0], behavior: quick || motion.still ? 'instant' : 'smooth' }); };
/* the places the page can stop: the top of every scene, then the very end */
const stops = () => [...tops.map(([top]) => top), root.scrollHeight - innerHeight], steps = $('.step');
let late, heading = null; // where a turn of the page is on its way to
function stop() { const y = scrollY, all = stops(); return all.reduce((a, top, i) => Math.abs(top - y) < Math.abs(all[a] - y) ? i : a, 0); }
function step(d) {
  const all = stops(), to = clamp((heading ?? stop()) + d, 0, all.length - 1); if (Math.abs(all[to] - scrollY) < 2) return; heading = to; wake();
  scrollTo({ top: all[to], behavior: motion.still ? 'instant' : 'smooth' }); clearTimeout(late); late = setTimeout(() => { heading = null; arrows(); }, 1500); if (chapters[to]) tell(t('place', { name: name(to), ...nth(to) }));
}
const arrows = () => { if (heading !== null && Math.abs(stops()[heading] - scrollY) < 2) heading = null; const at = heading ?? stop(); steps.firstChild.ariaDisabled = at === 0; steps.lastChild.ariaDisabled = at === tops.length; };
steps.firstChild.onclick = () => step(-1); steps.lastChild.onclick = () => step(1);
addEventListener('scroll', arrows, { passive: true }); addEventListener('scrollend', () => { heading = null; arrows(); });

/* One push of the wheel or the trackpad turns one scene. A trackpad goes on sending after the fingers have left, each push weaker
   than the last, so after a turn only a pause or a stronger push counts as new. A scene taller than the window scrolls as usual */
let ready = true, sum = 0, last = 0, size = 0, turned = 0;
addEventListener('wheel', e => {
  if (!snap || touch || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const d = e.deltaY * [1, 30, innerHeight][e.deltaMode], down = d > 0, box = e.target.closest?.('.words'), [top, end] = tops[now] ?? [0, 0];
  if (box && box.scrollHeight > box.clientHeight + 1 && getComputedStyle(box).overflowY === 'auto' && (down ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0)) return;
  if (end - top > innerHeight + 8 && (down ? end > scrollY + innerHeight + 8 : top < scrollY - 8) && heading === null) return;
  e.preventDefault(); const t0 = e.timeStamp, was = size, since = t0 - turned; size = Math.abs(d);
  if (t0 - last > 180 || since > 650 && (size >= 60 && size >= was || size > 12 && size > was * 1.6)) { ready = true; sum = 0; } last = t0;
  if (!ready || since < 450) return; sum += d; if (Math.abs(sum) < 24) return; ready = false; turned = t0; step(down ? 1 : -1);
}, { passive: false });
/* the same from the keyboard, a tablet's keyboard too, unless the key belongs to a field or a button. A tablet's own bars can hide a little of a scene */
addEventListener('keydown', e => {
  if (!snap || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.target.closest?.('input,select,textarea') || e.key === ' ' && e.target.closest?.('button,summary,a')) return;
  const d = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' && !e.shiftKey ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0, [top, end] = tops[now] ?? [0, 0];
  if (!d || end - top > innerHeight + (touch ? 120 : 8) && (d > 0 ? end > scrollY + innerHeight + 8 : top < scrollY - 8)) return; e.preventDefault(); if (!e.repeat || heading === null) step(d);
});
function enter(i) {
  now = i; const g = group(i);
  for (const a of $$('.stops a')) g !== 'home' && a.hash && chapters.find(c => c.id === a.hash.slice(1))?.dataset.group === g ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  for (const d of $$('.tale[open]')) d.open = false;
  try { history.replaceState(null, '', link(chapters[i].id)); } catch { /* some viewers forbid it */ }
}
/* where the boat should be: at a chapter's landing place, then on towards the next as its scenes go by */
function berth(y) {
  const g = group(now), k = GROUPS.indexOf(g), mine = tops.filter((_, i) => group(i) === g), from = mine[0][0], to = mine.at(-1)[1];
  return k + (mine.length > 1 ? clamp((y - from) / (to - from), 0, 1) * .8 : 0);
}
/* the same for a scene at rest */
function mooring(i) { const g = group(i), mine = chapters.map((_, k) => k).filter(k => group(k) === g); return GROUPS.indexOf(g) + mine.indexOf(i) / mine.length * .8; }

/* ---------- the clock ---------- */
let clock = 0, before = 0, drawn = 0, lastY = -1, busy = false, said = -1, fonts = false, mouse, glow, act = 0, since = 0, scrolledAt = 0; const flock = birds();
const wake = clockwork(frame);
function frame(ms, slow) {
  const dt = min(.05, (ms - before) / 1000); before = ms; if (!motion.still) clock += dt;
  const eye = scrollY + innerHeight * .45, i = max(0, tops.findLastIndex(([top]) => top <= eye)), scrolled = scrollY !== lastY; lastY = scrollY; if (i !== now) enter(i);
  /* On a phone, or a device that cannot keep up, scrolling comes first: nothing is drawn until the finger rests */
  if (scrolled) scrolledAt = ms; if ((slow || touch) && ms - scrolledAt < 100) { order(i); return true; }
  if (ms - drawn <= WAIT[slow]) return true; const step = min(.1, (ms - drawn) / 1000), dark = root.classList.contains('off'); let at, painting = false; drawn = ms;
  walls.forEach((w, k) => {
    if (!w) return; const c = chapters[k], y = tops[k][0] - scrollY; if (Math.abs(k - i) > 2) return w.sleep(); if (k !== i) w.spare(Math.abs(k - i) > 1); if (y > innerHeight || y + w.height < 0) return;
    w.set({ cargo: c.querySelector('.kit[aria-pressed=true]')?.dataset.cargo, still: motion.still });
    c.classList.toggle('raw', wide && w.awake && !w.done && w.at < .95);
    const face = w.face(), left = main.offsetLeft;
    if (face) w.gaze = mouse ? clamp((mouse[0] - left - face[0]) / 420, -1, 1) : sin(clock * .5) * .7;
    if (dark) { c.style.setProperty('--x', (glow ? glow[0] - left : face?.[0] ?? innerWidth * .7) + 'px'); c.style.setProperty('--y', (glow ? glow[1] - y : face?.[1] ?? 260) + 'px'); }
    const st = w.draw(step, clock, k === i || y < innerHeight * .9); if (k === now) at = st;
    if (!w.done && (w.busy || busy)) painting = true;
  });
  if (!tried) hint.classList.toggle('on', walls[0].up && now === 0 && !motion.still);
  /* the name of the stage at work */
  const e = $('#stage'); if (at === undefined) e.classList.add('gone'); else if (at !== said) { e.classList.toggle('gone', at > 4); if (at < 5) e.textContent = t('stages')[at]; } said = at;
  /* the shadow play goes on by itself while it is in view */
  let playing = false, sailing = true; const [a, b] = tops[chapters.indexOf(play)];
  if (a < scrollY + innerHeight && b > scrollY) { if (!motion.still) since += step; if (!act || since > 5.5) night(act % 7 + 1); playing = show.draw(ms); }
  sailing = river(clock, berth(scrollY)); flock(clock, motion.still, roof(i));
  order(i);
  return !motion.still || scrolled || painting || playing || sailing;
}
/* where the words of a scene begin, seen from the top of the window; words beside a picture leave the sky to the parrots only above them */
function roof(i) { const first = wide && chapters[i].querySelector('.words')?.firstElementChild; return first ? first.getBoundingClientRect().top : innerHeight; }
/* order one picture at a time, nearest first; it is painted in the background */
function order(i) { if (fonts && !busy) for (const k of [i, i + 1, i - 1, i + 2]) { const job = walls[k]?.prepare(); if (job) { busy = true; job.catch(console.error).finally(() => { busy = false; wake(); }); break; } } }
function night(n) { act = n; since = 0; show.go(n); const s = t(`story.nights.${n - 1}`); play.querySelector('.when').textContent = `${s.when} · ${s.title}`; }

/* ---------- buttons and links ---------- */
function labels() {
  navLabels();
  hint.textContent = t(matchMedia('(hover: none)').matches ? 'home.tap' : 'home.click');
  for (const b of $$('.lamp')) b.title = b.lastChild.textContent = t(root.classList.contains('off') ? 'bar.on' : 'bar.off');
}
/* changes every word in place, on the page and on the wall; the place, the music and a half-written form stay put */
const translate = begin(() => {
  labels(); $('#sent').textContent = ''; for (const f of fields) f.removeAttribute('aria-invalid');
  walls.forEach(w => w?.relabel()); show.relabel(); if (act) night(act); enter(now); relayout(); tell(t('place', { name: name(now), ...nth(now) }));
});
for (const b of $$('.lamp')) b.onclick = () => { root.classList.toggle('off'); labels(); wake(); };

document.addEventListener('click', e => {
  const on = s => e.target.closest(s), a = on('a[href^="#"]'), kit = on('.kit'), brush = on('.brush'), again = brush || !$('.tale[open]') && on('.again');
  for (const d of $$('.tale[open]')) if (!d.contains(e.target)) d.open = false;
  /* a link also takes keyboard and screen reader users to the chapter's headline */
  if (a) { e.preventDefault(); const id = a.hash.slice(1); try { history.pushState(null, '', link(id)); } catch { /* some viewers forbid it */ } go(id); document.getElementById(id).querySelector('h1,h2').focus({ preventScroll: true }); }
  if (kit) $$('.kit').forEach(b => b.ariaPressed = b === kit);
  if (again && !motion.still) { walls[chapters.indexOf(again.closest('section'))].again(); known(); if (brush) tell(t('painting')); }
});
/* The wall can be painted again. Three cues: over it the pointer is a brush, its plaque carries a brush button,
   and a tag on the first scene says so in words, until the visitor has done it once */
const TRY = 'anandu-brush', hint = $('.try'); let tried = false; try { tried = localStorage.getItem(TRY) === '1'; } catch { /* storage is closed */ }
function known() { if (tried) return; tried = true; hint.classList.remove('on'); try { localStorage.setItem(TRY, '1'); } catch { /* storage is closed */ } }
addEventListener('keydown', e => { const d = $('.tale[open]'); if (e.key === 'Escape' && d) { d.open = false; d.querySelector('summary').focus(); } });
addEventListener('hashchange', () => { const { lang, id } = address(); if (lang && lang !== words.code) translate(lang); if (place(id) !== now || !id) go(id ?? 'home', true); });
addEventListener('resize', () => { relayout(); wake(); });
const point = e => { glow = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') mouse = glow; };
addEventListener('pointermove', point, { passive: true }); addEventListener('pointerdown', point, { passive: true });

/* the lamp burns unevenly */
const burn = k => root.style.setProperty('--r', round(min(innerWidth, innerHeight) * k) + 'px'); burn(.52);
setInterval(() => { if (root.classList.contains('off') && !motion.still) burn(.5 + Math.random() * .035); }, 110);

/* ---------- the letter ---------- */
/* a name needs letters, a topic a few of them, and an address a real ending */
const TEST = { who: v => /\p{L}.*\p{L}/u.test(v), about: v => (v.match(/[\p{L}\d]/gu) ?? []).length >= 3, email: v => /^[^\s@<>()",;:]+@[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?(?:\.[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?)*\.\p{L}{2,}$/u.test(v) && !/\.\.|^\.|\.@/.test(v) };
const right = f => TEST[f.dataset.field](f.value.trim());
for (const f of fields) f.oninput = () => right(f) && f.removeAttribute('aria-invalid');
$('#brief').onsubmit = async e => {
  e.preventDefault(); const form = e.target, send = $('#send'), out = $('#sent'), brief = Object.fromEntries(new FormData(form));
  if (brief.botcheck || send.ariaDisabled === 'true') return;
  /* our own check, because the browser's speaks the browser's language, not the page's */
  const wrong = fields.filter(f => { f.value = f.value.replace(/\s+/g, ' ').trim(); const ok = right(f); ok ? f.removeAttribute('aria-invalid') : f.ariaInvalid = 'true'; return !ok; });
  if (wrong.length) { out.textContent = t('start.missing', { list: wrong.map(f => t('start.miss.' + f.dataset.field)).join(', ') }); return wrong[0].focus(); }
  const letter = { name: brief.who, email: brief.email, subject: brief.about, lang: words.code, message: t('start.form', brief) };
  if (!ENDPOINT) { /* their email app opens with the letter; the copy is for those who have none. Nothing is sent yet, and the words say so */
    const mail = $('#mail'), kept = copy(letter.message); mail.href = mailto(letter); $('#gmail').href = gmail(letter); $('#outlook').href = outlook(letter); $('#ways').hidden = false; mail.click();
    out.textContent = t(await kept ? 'start.copied' : 'start.ready', { to: MAIL }); relayout(); return out.focus({ preventScroll: true });
  }
  send.ariaDisabled = 'true'; send.textContent = t('start.sending'); out.textContent = '';
  try { await post(letter); form.classList.add('sent'); out.textContent = t('start.sent', { name: brief.who, email: brief.email }); out.focus(); }
  catch (err) { console.error(err); out.textContent = t('start.failed', { to: MAIL }); }
  send.ariaDisabled = 'false'; send.textContent = t('start.send');
};

/* ---------- begin ---------- */
history.scrollRestoration = 'manual'; labels(); layout(); const first = address().id; if (first) go(first, true); wake();
/* the wall has words painted on it, so painting waits for the typefaces, though not for ever */
const faces = Promise.all(['Hand', 'Wall'].map(f => document.fonts.load(`700 30px "Anandu ${f}"`, 'A')));
Promise.race([faces, new Promise(r => setTimeout(r, 2500))]).catch(() => { }).then(() => { fonts = true; relayout(); wake(); });
