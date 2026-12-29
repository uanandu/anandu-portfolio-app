// writes the English fallback into story.html from the locale file
import en from '../site/locales/en.js'; import fs from 'fs'; import { fileURLToPath } from 'url'; const SITE=fileURLToPath(new URL('../site/',import.meta.url));
const S=en.story,T=(k,tag,x='')=>{const v=k.split('.').reduce((o,p)=>o[p],en);return `<${tag}${x} data-t="${k}">${v}</${tag}>`};
const nights=S.nights.map((n,i)=>`<section id="night-${i+1}"><div><p class="when">${T(`story.nights.${i}.night`,'span')}${T(`story.nights.${i}.when`,'b')}</p>${T(`story.nights.${i}.title`,'h2',' tabindex="-1"')}</div>${T(`story.nights.${i}.text`,'p',' class="say"')}</section>`).join('\n');
const link=(go,k,x='')=>`<a href="index.html#${go}" data-go="${go}"${x} data-t="${k}">${k.split('.').reduce((o,p)=>o[p],en)}</a>`;
const B=en.bar, svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, arrow=svg('<path d="M5 12h14m-6-6 6 6-6 6"/>');
/* data-on and data-off: what the button says while things move, and while they rest */
const pause=(on,off,sr='')=>`<button class="pause" data-on="${on}" data-off="${off}">${svg('<path class="ii" d="M8 5v14M16 5v14"/><path class="go" d="M8 5v14l11-7z"/>')}<span${sr}>${on.split('.').reduce((o,p)=>o[p],en)}</span></button>`;
/* his name where there is room; on the slim river, his letter alone */
const mark='<picture><source media="(min-width:1200px) and (min-height:560px)" srcset="logo.svg"><img class="name" src="name.webp" alt="" width="712" height="179"></picture>';
/* the river: landing places, then the settings */
const PLACES=[['ship','work'],['theatre','story'],['projects','projects'],['skills','skills']];
const FONTS=`<link rel="preload" href="fonts/anandu-wall.woff2" as="font" type="font/woff2" crossorigin>`;
/* every file a page's script needs, fetched at once and not one after another */
const needs=(f,seen=new Set)=>{for(const [,d] of fs.readFileSync(SITE+f,'utf8').matchAll(/^(?:import|export) .*?from '\.\/(.*?)'/gm)){const k=f.startsWith('locales/')?'locales/'+d:d;if(!seen.has(k)){seen.add(k);needs(k,seen)}}return seen};
const preload=f=>[f,...needs(f)].map(k=>`<link rel="modulepreload" href="${k}">`).join('\n');
function river(page){ const wall=page==='wall', at=go=>wall?`href="#${go}"`:`href="index.html#${go}" data-go="${go}"`;
  const places=PLACES.map(([go,k,x=''])=>k===page?`<a href="#${page==='story'?'opening':'top'}" aria-current="page" data-t="bar.${k}">${B[k]}</a>`:`<a ${at(go)}${x} data-t="bar.${k}">${B[k]}</a>`).join('');
  const lamp=wall?`<button class="lamp">${svg('<path d="M12 2.500c2.600 3.200 3.500 4.700 3.500 6.600a3.500 3.500 0 0 1-7 0c0-1.900.9-3.400 3.500-6.600zM4 15.500h16c-.6 3-3.400 4.500-8 4.500s-7.400-1.500-8-4.500z"/>')}<span class="sr">${B.off}</span></button>`:'';
  return `<a class="skip" href="#${page==='wall'?'home':page==='story'?'opening':'top'}" data-t="bar.skip">${B.skip}</a>
<nav class="river" data-t-label="bar.label" aria-label="${B.label}"><canvas aria-hidden="true"></canvas><a class="me" ${at('home')}>${mark}<span class="sr">Anandu</span></a>
<div class="stops">${places}<a ${at('start')} data-t="bar.hello">${B.hello}</a></div>
<div class="tools"><button class="island" data-state="off" aria-pressed="false">${svg('<path d="M9 18V5.500l10-2v12.500"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>')}<span class="strings" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="raga">${en.music.name}</span></button>${page==='story'?'':pause('still','move',' class="sr"')}${lamp}<button id="lang" lang="fr">Français</button></div></nav>`; }
/* index.html is written by hand; only its navigation comes from here */
{ const f=SITE+'index.html'; let h=fs.readFileSync(f,'utf8').replace(/(?:<a class="skip"[^\n]*\n)?<nav class="river".*?(?=<main)/s,()=>river('wall')+'\n').replace(/<link rel="modulepreload"[^>]*>\n/g,'').replace(/<link rel="stylesheet" href="fonts.css">\n/,''); h=h.replace('<link rel="stylesheet" href="nav.css">','<link rel="stylesheet" href="fonts.css">\n<link rel="stylesheet" href="nav.css">').replace('<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css">\n'+preload('main.js')); fs.writeFileSync(f,h); }
fs.writeFileSync(SITE+'story.html',`<!DOCTYPE html>
<html lang="en" data-title="story.page"><head><meta charset="utf-8">
<title>${S.page}</title>
<meta name="claude:search" content="Anandu's career timeline in English and Canadian French, told as a Kerala shadow play with leather puppets. It plays by itself as a slideshow of seven nights, from Kerala to Montréal and from civil engineering to DevOps today, while pierced puppets slide across a cloth lit by twenty-one oil lamps. Part of a developer portfolio. Also: Tholpavakoothu, shadow theatre, about page, animated resume.">
<meta name="description" content="${S.about}">
<meta property="og:title" content="${S.page}">
<meta property="og:description" content="${S.about}">
<meta property="og:image" content="share.jpg">
<meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover">
${FONTS}
<link rel="icon" href="logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="nav.css">
<link rel="stylesheet" href="story.css">
${preload('story.js')}
<script>/* French visitors never see a flash of English: words.js clears this, or a timer does */
if(/^#fr\\b/.test(location.hash)||!/^#en\\b/.test(location.hash)&&(()=>{let s;try{s=localStorage.getItem('anandu-lang')}catch{}return s?s==='fr':/^fr\\b/i.test(navigator.language)})()){document.documentElement.classList.add('wait');setTimeout(()=>document.documentElement.classList.remove('wait'),3000)}</script>
</head><body>
${river('story')}
<div class="stage" aria-hidden="true"><canvas></canvas></div><div class="cloth" aria-hidden="true"></div>
<main>
${T('story.page','h1',' class="sr"')}
<section id="opening"><div><p class="ml" lang="ml">തോൽപ്പാവക്കൂത്ത്</p>${T('story.title','h2',' class="big" tabindex="-1"')}</div><div class="say">${T('story.intro','p')}${T('story.seven','p')}</div></section>
${nights}
<section id="next"><div>${T('story.end','h2',' tabindex="-1"')}${T('story.next','p')}<p class="do">${link('start','story.contact',' class="btn"')}${link('home','story.wall',' class="btn line"')}</p></div>${T('story.thanks','p',' class="say thanks"')}</section>
</main>
<nav class="rail" data-t-label="story.rail" aria-label="${S.rail}"><ol>${S.nights.map((n,i)=>`<li><a href="#night-${i+1}"><i></i><span><b data-t="story.nights.${i}.month">${n.month}</b> <span data-t="story.nights.${i}.year">${n.year}</span></span></a></li>`).join('')}</ol><div class="play"><button class="back" data-t-label="story.back" aria-label="${S.back}" title="${S.back}">${arrow}</button>${pause('story.pause','story.play')}<button class="fwd" data-t-label="story.fwd" aria-label="${S.fwd}" title="${S.fwd}">${arrow}</button></div></nav>
<p id="say" class="sr" role="status"></p>
<script type="module" src="story.js"></script>
</body></html>
`);
fs.writeFileSync(SITE+'projects.html',`<!DOCTYPE html>
<html lang="en" data-title="projects.page"><head><meta charset="utf-8">
<title>${en.projects.page}</title>
<meta name="claude:search" content="A gallery of projects by Ananda Narayanan Udayakumar, a DevOps specialist with full-stack roots in Montréal, in English and Canadian French. Each project hangs as a small framed Kerala mural that paints itself on a red temple wall, with a short description, a link to the code and an install command. One frame holds only a sketch, for the next project.">
<meta name="description" content="Projects by Ananda Narayanan Udayakumar, DevOps Specialist in Montréal.">
<meta property="og:title" content="${en.projects.page}">
<meta property="og:image" content="share.jpg">
<meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#17393e">
${FONTS}
<link rel="icon" href="logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="nav.css">
<link rel="stylesheet" href="gallery.css">
${preload('gallery.js')}
<script>/* French visitors never see a flash of English: words.js clears this, or a timer does */
if(/^#fr\\b/.test(location.hash)||!/^#en\\b/.test(location.hash)&&(()=>{let s;try{s=localStorage.getItem('anandu-lang')}catch{}return s?s==='fr':/^fr\\b/i.test(navigator.language)})()){document.documentElement.classList.add('wait');setTimeout(()=>document.documentElement.classList.remove('wait'),3000)}</script>
</head><body>
${river('projects')}
<main id="top"><canvas id="fringe" aria-hidden="true"></canvas>
<div class="intro">${T('projects.name','h1',' tabindex="-1"')}${T('projects.intro','p')}</div>
<div id="frames"></div>
<noscript><p style="padding:0 24px"><a href="https://github.com/uanandu/shadow-mode-proxy">Shadow Mode</a> · <a href="https://github.com/uanandu/backlog-match">Backlog Match</a></p></noscript>
</main>
<footer><a href="https://github.com/uanandu">GitHub</a><a href="https://www.linkedin.com/in/uanandu/">LinkedIn</a><p>© 2026 Ananda Narayanan Udayakumar</p></footer>
<p id="say" class="sr" role="status"></p>
<script type="module" src="gallery.js"></script>
</body></html>
`);
