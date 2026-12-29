/* The kacheri: a small island at the top right that plays quiet music, on every page. The music is composed in raga.js. */
import { ask } from './easel.js';
import { t } from './i18n.js';
const b = document.querySelector('.island'), KEY = 'anandu-kacheri'; let state = 'off', ctx, out, sound;
const remember = on => { try { sessionStorage.setItem(KEY, on ? '1' : ''); } catch { /* storage may be blocked */ } };
export function label() { b.dataset.state = state; b.ariaPressed = String(state !== 'off'); b.ariaLabel = b.title = t(state === 'off' ? 'music.play' : 'music.pause'); b.querySelector('.raga').textContent = t({ off: 'music.name', tuning: 'music.tuning', on: 'music.raga' }[state]); }
function show(s) { state = s; label(); }
/* one long loop, softened a little, and spread between the ears by a tiny delay */
async function begin() {
  ctx ??= new (window.AudioContext ?? window.webkitAudioContext)(); ctx.resume(); show('tuning');
  if (!sound) {
    const rate = 24000, wave = await ask({ type: 'music', rate }), buffer = ctx.createBuffer(1, wave.length, rate); buffer.copyToChannel(wave, 0); sound = ctx.createBufferSource(); sound.buffer = buffer; sound.loop = true;
    const soft = ctx.createBiquadFilter(), late = ctx.createDelay(.05), sides = ctx.createChannelMerger(2); out = ctx.createGain(); out.gain.value = 0; soft.type = 'lowpass'; soft.frequency.value = 5600; late.delayTime.value = .013;
    sound.connect(soft).connect(out); out.connect(sides, 0, 0); out.connect(late).connect(sides, 0, 1); sides.connect(ctx.destination); sound.start();
  }
  if (state === 'off') return; await ctx.resume(); fade(.62, 1.6); show('on');
}
function fade(to, s) { const g = out.gain, now = ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + s); }
function end() { show('off'); if (!out) return; fade(0, .5); setTimeout(() => state === 'off' && ctx.suspend(), 600); }
b.onclick = () => { const on = state === 'off'; remember(on); if (on) begin().catch(e => { console.error(e); show('off'); }); else end(); };
/* another tab gets its silence back */
document.addEventListener('visibilitychange', () => { if (state === 'on') document.hidden ? ctx.suspend() : ctx.resume(); });
/* it was playing on the page before this one: carry on at the first touch, since browsers ask for one */
let was; try { was = sessionStorage.getItem(KEY); } catch { /* storage may be blocked */ }
if (was) { const go = e => { for (const k of ['pointerdown', 'keydown']) removeEventListener(k, go, true); if (!b.contains(e.target) && state === 'off') begin().catch(() => show('off')); }; for (const k of ['pointerdown', 'keydown']) addEventListener(k, go, true); }
