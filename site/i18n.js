/* The words, without the page: the wall painter works in a background thread, where there is no page to ask. */
import en from './locales/en.js';
import fr from './locales/fr.js';
export const all = { en, fr };
export let code = 'en';
export const setCode = to => { code = to; };
/* t('home.title'), t('place', { name: 'Anandu', n: 1, all: 12 }) */
export const t = (key, fill) => { const s = key.split('.').reduce((o, k) => o?.[k], all[code]); return fill ? s.replace(/{(\w+)}/g, (_, k) => fill[k]) : s; };
