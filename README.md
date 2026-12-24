# Poliklinika DaVinci · website

One-page website in Albanian. Plain HTML, CSS and JavaScript, no build step.

- `index.html`: the page
- `assets/site.css`, `assets/site.js`: styles and behaviour
- `assets/prices.js`: the 374 published prices. Edit a number here to change a price.
- `assets/hero.mp4`, `assets/img/`: the logo intro, 3D objects, clinic photos and staff portraits
- `docs/design-package.md`: design notes
- `tools/render/`: the Blender scripts that made the 3D images (needs `pip install bpy scikit-image shapely svgpathtools`)

## Preview

```bash
python3 -m http.server 8080
```

## Publish

Live at https://ebservices-sudo.github.io/DavinciKs/ from the `gh-pages` branch, which holds only `index.html`, `assets/` and `.nojekyll`. If the address changes, update the links under `<!-- DEPLOY STEP -->` in `index.html`.
