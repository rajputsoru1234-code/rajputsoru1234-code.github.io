# Sourav Kumar — ECE Hardware Portfolio

Interactive 3D portfolio: a scroll-driven dev-board scene, and a 3D lab for every project
where the model can be orbited, exploded into its components and (for the vehicles) driven.

Live: https://rajputsoru1234-code.github.io/

## Run locally

```bash
npm install
npm run dev      # development server
npm run build    # production build in dist/
npm run deploy   # build and publish to GitHub Pages
```

`main` holds the source; the live site is served from the `gh-pages` branch, which `npm run deploy` rebuilds.

## Where things live

| File | What it holds |
|---|---|
| `src/data.js` | Profile, projects, skills and training text |
| `src/parts.js` | Per-component notes shown in the 3D lab |
| `src/models.js` | The 3D model of each project |
| `src/viewer.js` | The 3D lab viewer (orbit, explode, select, drive) |
| `src/scene.js` | The background dev-board scene |
| `public/` | Project images and the resume PDF |

Built with Vite, three.js, GSAP and Lenis.
