/* Hands jobs to the background thread. Where a browser has none that can paint, the same work is done here, one job at a time. */
import { code } from './i18n.js';
const waiting = new Map; let id = 0, worker, queue = Promise.resolve();
const able = () => { try { return typeof Worker === 'function' && !!new OffscreenCanvas(1, 1).getContext('2d') && 'transferToImageBitmap' in OffscreenCanvas.prototype; } catch { return false; } };
const breathe = () => new Promise(r => setTimeout(r, 16));
const here = job => queue = queue.then(breathe).then(() => import('./studio.js')).then(s => s.work(job));
/* the thread could not start, or died: do what it still owed, here */
function giveUp() { worker?.terminate(); worker = null; for (const [k, { job, yes, no }] of waiting) { waiting.delete(k); here(job).then(yes, no); } }
if (able()) try {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onerror = giveUp;
  worker.onmessage = ({ data: { id, done, error } }) => { const w = waiting.get(id); waiting.delete(id); if (error) w?.no(new Error(error)); else w?.yes(done); };
} catch { worker = null; }
export function ask(job) {
  job = { ...job, lang: code }; if (!worker) return here(job);
  return new Promise((yes, no) => { waiting.set(++id, { job, yes, no }); worker.postMessage({ id, job }); });
}
