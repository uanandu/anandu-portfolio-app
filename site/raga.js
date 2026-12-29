/* A small kacheri, written for this site: raga Mohanam (S R G P D), adi tala, slow and quiet.
   Every sound is made here from arithmetic: plucked strings for the tambura and the veena, a breath for the flute, soft skins for the mridangam.
   Returns one stretch of sound, a little under a minute and a half, whose end runs into its beginning. */
const { PI, sin, exp, min, max, pow, round } = Math;
const SA = 146.83, BEAT = 60 / 63, SLOT = BEAT / 2;              // Sa is D; a slot is half a beat, sixteen to a cycle
const STEP = { S: 0, R: 2, G: 4, P: 7, D: 9 };
/* one line is one cycle. A dot after a letter is the octave above, a comma the octave below. - holds the note, _ is silence */
const VEENA = [
  'S - - - D, - S - R - - - S - - -', 'G - - R G - P - G - R - S - - -',
  'G - - R G - P - D - - P G - R -', 'S - - - R - G - P - - - - - G R',
  'G - P - D - S. - - - D - P - G -', 'R - G P G - R - S - - - - - _ _',
  'P - - D S. - - - D - S. R. S. - D -', 'P - G - P - D - P - - - - - - -',
  'G - - R S - D, - S - R - G - - -', 'P - D - P - G - R - G - R - S -',
  '_ _ _ _ G - R - S - - - D, - S -', 'R - G - R - S - S - - - - - - -'];
const FLUTE = {
  5: '_ _ _ _ _ _ _ _ S. - R. - G. - - -', 6: 'G. - - - R. - S. - R. - - - S. - - -', 7: 'D - S. - R. - S. - D - P - - - _ _',
  8: '_ _ _ _ _ _ _ _ P - D - S. - - -', 9: 'R. - - S. D - - - P - - - G - P -', 10: 'D - - - P - G - P - - - - - - _', 11: '_ _ _ _ P - D - P - G - G - - -' };
/* t thom, a low open stroke; n nam, a ringing one; k ta, a light tap */
const SKINS = ['t . . . n . . k t . . n . . n .', 't . . k n . . . t . n . . k n .'];

const pitch = s => SA * pow(2, (STEP[s[0]] + (s[1] === '.' ? 12 : s[1] === ',' ? -12 : 0)) / 12);
/* a line becomes notes: when it starts, how long it is held, its pitch and the one before it */
function notes(line, cycle) { const out = []; let last; line.split(' ').forEach((s, i) => { const at = (cycle * 16 + i) * SLOT; if (s === '-') { if (last) last.long += SLOT; } else if (s === '_') last = null; else { const f = pitch(s); out.push(last = { at, long: SLOT, f, from: last?.f, s: s[0] }); } }); return out; }
/* the raga lives in how notes move: slide in from the last one, and let held R and D sway */
const sway = (n, t) => { const slide = n.from && t < .11 ? pow(n.from / n.f, (1 - t / .11) ** 2 * .9) : 1, held = (n.s === 'R' || n.s === 'D') && n.long > SLOT * 1.5 ? min(1, max(0, (t - .22) * 3)) : 0; return n.f * slide * pow(2, held * .32 * (1 - Math.cos(2 * PI * 4.4 * (t - .22))) / 2 / 12); };

export function kacheri(rate = 24000) {
  const N = round(VEENA.length * 16 * SLOT * rate), TAIL = rate * 4, mix = new Float32Array(N + TAIL), wet = new Float32Array(N + TAIL); let seed = 7; const noise = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  /* a plucked string: a burst of noise going round a loop that softens it a little each time */
  function pluck(at, long, freq, { loud, bright, ring, buzz = 0, send = .3 }) {
    const n0 = round(at * rate), len = min(round(long * rate), mix.length - n0), size = 2048, loop = new Float32Array(size), period = rate / freq(0); let w = 0, low = 0, prev = 0, dc = 0;
    for (let i = 0; i < period; i++) { low += (noise() - low) * bright; loop[w++ & 2047] = low; }
    const comb = round(period * .19); for (let i = w - 1; i >= comb; i--) loop[i & 2047] -= loop[i - comb & 2047] * .7;
    let f = freq(0), damp = pow(.001, 1 / (f * ring));
    for (let i = 0; i < len; i++) {
      if (!(i & 31)) f = freq(i / rate); const back = w - rate / f + .36, j = Math.floor(back), u = back - j, v = loop[j & 2047] * (1 - u) + loop[j + 1 & 2047] * u; const y = (v * .64 + prev * .36) * damp; prev = v; loop[w++ & 2047] = y;
      dc += (y - dc) * .002; let o = y - dc; if (buzz) o += buzz * Math.tanh(o * 9) * exp(-i / rate / 2.2); const e = loud * o * min(1, i / 60) * min(1, (len - i) / (rate * .06)); mix[n0 + i] += e; wet[n0 + i] += e * send;
    }
  }
  /* the tambura: Pa, Sa, Sa, low Sa, over and over, never quite in step with the beat */
  for (let at = 0, k = 0; at < N / rate - .5; at += SLOT * 2, k++) { const f = [SA * .75, SA, SA * 1.0015, SA / 2][k % 4]; pluck(at + (k % 4) * .012, 4.6, () => f, { loud: k % 4 === 3 ? .17 : .14, bright: .26, ring: 7, buzz: .1, send: .25 }); }
  VEENA.forEach((line, c) => { for (const n of notes(line, c)) pluck(n.at + .012, n.long + .5, t => sway(n, t), { loud: .5 * (n.at / SLOT % 8 ? .86 : 1), bright: .46, ring: 6, send: .42 }); });
  /* the flute: a breath with a slow tremble, one unbroken line until it rests */
  for (const c in FLUTE) {
    let env = 0, p1 = 0, air = 0; const line = notes(FLUTE[c], +c); if (!line.length) continue; const a = round(line[0].at * rate), z = round((line.at(-1).at + line.at(-1).long) * rate); let i = 0;
    for (let s = a; s < z + rate * .25 && s < mix.length; s++) {
      const t = s / rate; while (i < line.length - 1 && t >= line[i + 1].at) i++; const n = line[i], into = t - n.at, on = t < n.at + n.long, f = sway(n, into) * (1 + .0045 * sin(2 * PI * 4.8 * t) * min(1, into * 1.6));
      env += ((on ? .8 + .2 * min(1, into * 3) : 0) - env) * (on ? .0011 : .0004); p1 += 2 * PI * f * 2 / rate; air += (noise() - air) * .22;
      const v = env * (sin(p1) + .22 * sin(2 * p1) + .07 * sin(3 * p1) + air * .1) * .034; mix[s] += v; wet[s] += v * .75;
    }
  }
  /* the mridangam comes in on the third cycle, and stays behind the others */
  for (let c = 2; c < VEENA.length; c++) SKINS[c % 2].split(' ').forEach((s, i) => {
    if (s === '.') return; const n0 = round((c * 16 + i) * SLOT * rate), len = rate * .5; let ph = 0, lp = 0; const soft = .8 + .2 * noise();
    for (let k = 0; k < len; k++) { const t = k / rate; let v; lp += (noise() - lp) * .3; if (s === 't') { ph += 2 * PI * (SA / 2 + 16 * exp(-t * 26)) / rate; v = sin(ph) * exp(-t * 7.5) * .2 + lp * exp(-t * 160) * .1; } else if (s === 'n') { ph += 2 * PI * SA * 2 / rate; v = (sin(ph) + .4 * sin(ph * 1.5)) * exp(-t * 13) * .055 + lp * exp(-t * 130) * .07; } else v = lp * exp(-t * 95) * .09; v *= soft * min(1, k / 40); mix[n0 + k] += v; wet[n0 + k] += v * .22; }
  });
  /* the room: a small hall with stone walls */
  const out = new Float32Array(N + TAIL);
  for (const [d, g] of [[.0297, .8], [.0371, .785], [.0411, .77], [.0437, .755]]) { const L = round(d * rate), b = new Float32Array(L); let lp = 0; for (let i = 0, w = 0; i < out.length; i++) { const y = b[w]; lp += (y - lp) * .45; b[w] = wet[i] + lp * g; out[i] += y * .25; if (++w === L) w = 0; } }
  for (const d of [.005, .0017]) { const L = round(d * rate), b = new Float32Array(L); for (let i = 0, w = 0; i < out.length; i++) { const y = b[w], x = out[i]; b[w] = x + y * .7; out[i] = y - x * .7; if (++w === L) w = 0; } }
  for (let i = 0; i < out.length; i++) out[i] += mix[i];
  /* what rings on past the end is laid over the beginning, so the join cannot be heard */
  const loop = out.subarray(0, N); for (let i = 0; i < TAIL; i++) loop[i] += out[N + i]; let peak = 0; for (let i = 0; i < N; i++) peak = max(peak, Math.abs(loop[i]));
  const done = new Float32Array(N); for (let i = 0; i < N; i++) done[i] = Math.tanh(loop[i] / peak * 1.25) * .72; return done;
}
