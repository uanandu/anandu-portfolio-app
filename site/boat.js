/* Small things drawn for the whole page: the boat that carries you down the river, and the parrots that pass by. */
import { Brush, C, disc, tube, sin, PI } from './brush.js';
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

/* a covered country boat, 130 units long, with him at the pole */
export function boat(b) {
  b.line('M46,-62 L64,26', 4, C.orange);
  b.fill(tube([[30, -8, 13], [28, -28, 12], [27, -40, 9]]), C.black, { depth: 5 }).fill(tube([[30, -34, 5], [42, -36, 4], [49, -42, 4]]), C.skin, { depth: 2, ink: 1.6 });
  b.fill(tube([[24, -62, 9], [16, -46, 9], [13, -24, 6]]), C.soot, { depth: 3 }).fill(disc(27, -58, 11, 12), C.skin, { depth: 4 }).fill('M15,-60 C14,-76 38,-78 40,-62 C34,-68 24,-68 22,-58 C20,-52 18,-50 15,-60Z', C.soot, { depth: 2 }).fill('M24,-50 C28,-46 36,-46 38,-54 C40,-42 30,-36 24,-50Z', C.black, { depth: 1, ink: 1 }).line(disc(33, -59, 1.6, 2.2), 2.4);
  b.fill('M-44,-4 C-46,-42 6,-42 6,-4Z', C.gold, { depth: 9 }); for (const x of [-32, -19, -6]) b.line(`M${x - 4},-6 C${x - 6},-22 ${x},-30 ${x + 2},-32`, 1.8, '#a5420f'); b.beads('M-44,-8 H6', 4, C.white, C.red);
  b.fill('M-62,-24 C-56,6 -34,16 0,16 C34,16 56,6 64,-26 C68,-38 54,-42 54,-30 C48,-8 30,-4 0,-4 C-30,-4 -46,-8 -54,-26 C-56,-34 -66,-34 -62,-24Z', C.black, { depth: 8, rim: '#7b4c33' }).line('M-52,-12 C-40,4 -20,6 0,6 C20,6 42,4 54,-14', 3.4, C.gold);
}
/* a rose-ringed parrot on the wing; v is the beat, -1 down to 1 up */
function parrot(b, v) {
  const w = (dx, c) => b.fill(`M${-8 + dx},-4 C${-22 + dx},${-26 * v} ${-34 + dx},${-52 * v} ${-46 + dx},${-62 * v - 4} C${-16 + dx},${-58 * v - 4} ${18 + dx},${-34 * v} ${20 + dx},-6Z`, c, { depth: 6 });
  w(9, C.leaf); b.fill(tube([[-16, 2, 9], [-50, 10, 6], [-92, 14, 1]]), C.leaf, { depth: 4 }).fill(tube([[-28, 4, 6], [0, 0, 14], [26, -8, 11], [38, -12, 9]]), C.green, { depth: 8 }).fill(disc(40, -14, 12, 11), C.green, { depth: 5 });
  b.fill('M49,-20 C64,-18 62,-4 52,2 C51,-6 47,-8 45,-8Z', C.red, { depth: 3 }).line('M29,-20 Q33,-10 28,0', 3.6, C.red).fill(disc(43, -17, 3.4), C.white, { depth: 0, ink: 1.4 }).line(disc(43.6, -17, .8), 1.8); w(0, C.green);
}
/* two parrots cross the page now and then, over whatever is being painted */
export function birds() {
  const cv = document.createElement('canvas'), k = Math.min(devicePixelRatio || 1, 2), S = .56, W = 170, H = 120, x = cv.getContext('2d'), n = 25; let poses, from = 5, side = 1, line = .04;
  cv.className = 'birds'; cv.ariaHidden = 'true'; cv.width = W * k; cv.height = H * k; document.body.append(cv);
  /* roof: how far down the page the words begin. The parrots pass above them, or not at all */
  return (t, still, roof = innerHeight) => {
    const u = (t - from) / 11; cv.hidden = still || u < 0; if (cv.hidden) return;
    if (u > 1) { from = t + 12 + Math.random() * 14; side = -side; line = .01 + Math.random() * .1; return; }
    if (roof < 150) { cv.hidden = true; return; }
    poses ??= [...Array(n)].map((_, i) => { const c = sheet(170 * S * k, 150 * S * k), b = new Brush(c.getContext('2d')); b.x.scale(S * k, S * k); b.x.translate(98, 78); parrot(b, i / (n - 1) * 2 - 1); return c; });
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); if (side < 0) x.setTransform(-k, 0, 0, k, W * k, 0);
    for (const [dx, dy, p, s] of [[0, 34, 1.4, .8], [58, 4, 0, 1]]) { const c = poses[Math.round((sin(t * 13 + p) + 1) / 2 * (n - 1))]; x.drawImage(c, dx, dy + sin(t * 2 + p) * 4, c.width / k * s, c.height / k * s); }
    const a = side > 0 ? u : 1 - u; cv.style.transform = `translate(${a * (innerWidth + W * 2) - W * 1.5}px,${Math.min(innerHeight * (line + sin(u * PI) * .06), roof - H - 6)}px)`;
  };
}
