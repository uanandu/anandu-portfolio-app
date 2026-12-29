# Anandu on the wall

Your portfolio: plain HTML, CSS and JavaScript. No framework, no libraries, nothing to install.

Added to vercel

## Open it on your computer

It needs a small local server, because browsers block JavaScript modules in files opened by double-click.

    cd site
    python3 -m http.server 8000

Then open http://localhost:8000

## Put it online

Upload everything inside `site/` to any static host. There is no server code and no database.

## Change the words

1. Edit `site/locales/en.js` and `site/locales/fr.js`. Both must keep the same keys.
2. From this folder, run (needs Node.js):

       node tools/pages.mjs
       node tools/words.mjs

## What is where

- `site/` the app, exactly as it is live
- `site/scenes.js`, `figure.js`, `props.js` the paintings
- `site/koothu.js`, `puppets.js` the shadow puppets
- `site/raga.js` the music
- `site/post.js` your email address, and where a form service could be added
- `logo/` your logo, profile picture and both typefaces as installable fonts
- `drawing-scripts/` the Python that drew the logo and typefaces, kept for reference
- `site/NOTICE.txt` what everything is made from

## Once it is on your own domain

- In `site/index.html`, give the link preview picture (`og:image`) its full address. A comment marks the place.
- Turn on security headers at your host. The strict set the site was tested with also needs the hashes of the few inline scripts.
