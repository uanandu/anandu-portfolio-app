/* The background thread. Jobs come in, finished pictures go out, and the page never waits. */
import { work } from './studio.js';
/* some walls have words painted on them, so the typefaces come first */
const fonts = Promise.race([Promise.allSettled(['Hand', 'Wall'].map(name => { const f = new FontFace('Anandu ' + name, `url(${new URL(`fonts/anandu-${name.toLowerCase()}.woff2`, import.meta.url)})`, { weight: 700 }); self.fonts.add(f); return f.load(); })), new Promise(r => setTimeout(r, 3000))]);
/* canvases are handed over as bitmaps, without copying */
function pack(v, out) {
  if (v instanceof OffscreenCanvas) { const b = v.transferToImageBitmap(); out.push(b); return b; }
  if (ArrayBuffer.isView(v)) { out.push(v.buffer); return v; }
  if (Array.isArray(v)) return v.map(k => pack(k, out));
  return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x, out)])) : v;
}
onmessage = async ({ data: { id, job } }) => { await fonts; const out = []; try { postMessage({ id, done: pack(work(job), out) }, out); } catch (e) { postMessage({ id, error: String(e) }); } };
