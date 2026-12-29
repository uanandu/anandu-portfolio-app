// keeps the English written in index.html identical to locales/en.js
import en from '../site/locales/en.js'; import fs from 'fs'; import { fileURLToPath } from 'url'; const SITE=fileURLToPath(new URL('../site/',import.meta.url));
const f=SITE+'index.html',g=k=>k.split('.').reduce((o,p)=>o[p],en); let s=fs.readFileSync(f,'utf8');
s=s.replace(/(data-t="([\w.]+)"[^>]*>)[^<]*/g,(m,a,k)=>a+g(k).replaceAll('\u00a0','&nbsp;'));
s=s.replace(/data-t-label="([\w.]+)" aria-label="[^"]*"/g,(m,k)=>`data-t-label="${k}" aria-label="${g(k)}"`);
fs.writeFileSync(f,s);
