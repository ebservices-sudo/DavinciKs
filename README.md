# Poliklinika DaVinci · website

A one-page website for Poliklinika DaVinci in Fushë Kosovë, in Albanian. It's plain HTML, CSS and JavaScript, with no build step and no framework.

- `index.html` is the whole page.
- `assets/site.css` holds the styles, and `assets/site.js` handles behaviour: the scroll-drawn hero, the price finder, the booking form and the live "open now" status.
- `assets/prices.js` holds the 374 published prices (name, euros, category). Edit it to change a price.
- `assets/img/` holds the clinic's own photos and staff portraits.
- `docs/design-package.md` is the design plan. It isn't part of the live site.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Upload `index.html` and the `assets/` folder to any static host. Before the first deploy, if the address changes, update the og:url, og:image and canonical links under the `<!-- DEPLOY STEP -->` comment in `index.html`. Live at https://ebservices-sudo.github.io/DavinciKs/ (GitHub Pages, served from the `gh-pages` branch, which holds only `index.html`, `assets/` and `.nojekyll`).
