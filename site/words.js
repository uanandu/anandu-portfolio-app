/* The page's two languages. index.html carries the English so the page reads without scripts; this file fills in either one.
   The choice comes from the link (#fr or #fr-skills), then the visitor's last choice, then the browser. */
import { all, code, setCode, t } from './i18n.js';
export { code, t };
const root = document.documentElement, KEY = 'anandu-lang';
export const address = (hash = location.hash) => { const m = hash.slice(1).match(/^(en|fr)(?:-(.+))?$/); return m ? { lang: m[1], id: m[2] } : { id: hash.slice(1) }; };
const saved = () => { try { return localStorage.getItem(KEY); } catch { } };
setCode(address().lang ?? (all[saved()] ? saved() : undefined) ?? (/^fr\b/i.test(navigator.language ?? '') ? 'fr' : 'en'));
export const link = id => '#' + (code === 'fr' ? 'fr-' : '') + id;

/* the contact sentence has its own word order in each language, so its fields are moved, never rebuilt, and keep what was typed */
function sentence(p) {
  const fields = Object.fromEntries([...p.querySelectorAll('[data-field]')].map(f => [f.dataset.field, f])), out = [];
  t('start.form').split(/({\w+}[.,]?)/).forEach(bit => { const m = bit.match(/^{(\w+)}(.?)$/); if (!m) return bit && out.push(bit); const s = document.createElement('span'); s.append(fields[m[1]], m[2]); out.push(s); });
  p.replaceChildren(...out);
}
export function speak(to = code) {
  setCode(to); root.lang = t('lang'); document.title = t(root.dataset.title ?? 'title');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  /* a caption is a name, then what it means. A phone has room for the name only, until it is opened */
  for (const e of document.querySelectorAll('.tale summary span')) { const [name, ...rest] = e.textContent.split(', '), i = document.createElement('i'); i.textContent = ', ' + rest.join(', '); e.replaceChildren(name, i); }
  for (const e of document.querySelectorAll('[data-t-label]')) { e.ariaLabel = t(e.dataset.tLabel); if (e.title) e.title = e.ariaLabel; }
  for (const e of document.querySelectorAll('[data-t-hint]')) e.placeholder = t(e.dataset.tHint);
  const p = document.querySelector('#brief p'); if (p) sentence(p); root.classList.remove('wait');
}
export function choose(to) { try { localStorage.setItem(KEY, to); } catch { } speak(to); }
