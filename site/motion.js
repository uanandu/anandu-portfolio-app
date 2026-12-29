/* One switch for all movement, shared by both pages. It starts from the system setting and remembers the visitor's choice. */
const root = document.documentElement, KEY = 'anandu-still';
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export let still = saved() === null ? matchMedia('(prefers-reduced-motion:reduce)').matches : saved() === 'yes';
const mark = () => root.classList.toggle('still', still);
export function toggleMotion() { still = !still; try { localStorage.setItem(KEY, still ? 'yes' : 'no'); } catch { } mark(); return still; }
mark();
/* A phone or a tablet. Its screen is redrawn thirty times a second, evenly, and what moves is drawn a little coarser than what stands still */
export const light = matchMedia('(hover:none) and (pointer:coarse)').matches;
