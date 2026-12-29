/* The three jobs that take real work: painting a wall, cutting puppets and playing the kacheri. worker.js runs them in the background. */
import { setCode } from './i18n.js';
import { paint, sprites } from './art.js';
import { parts, cut } from './puppets.js';
import { kacheri } from './raga.js';
export function work({ type, lang, ...o }) {
  setCode(lang);
  if (type === 'paint') return paint(o);
  if (type === 'sprites') return sprites(o);
  if (type === 'puppets') return Object.fromEntries(parts(o.i, o.narrow).filter(p => o.need.includes(p.key)).map(p => [p.key, cut(p, o.z, o.dpr)]));
  if (type === 'music') return kacheri(o.rate);
}
