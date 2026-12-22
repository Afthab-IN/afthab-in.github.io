# Turnaround

The portfolio of Syed Afthab: aeronautical engineer by training, airport ground operations, then escalations, now IT. On the side, websites, 3D worlds, games and films.

**Live:** https://afthab-in.github.io/

One floating miniature airfield, six stands as chapters of the story, an index of the work, and a landing in a 3D flight deck as the contact page. You can also drive the tug around the apron.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`. Pushing to `main` deploys it to GitHub Pages.

## Where things are

- Every word, project, link and status: `src/content.js`
- The airfield and its buildings: `src/world/airfield.js`
- Camera, light, scroll and driving: `src/world/engine.js`
- The 12 workshop miniatures: `src/world/minis.js`
- The flight deck for the landing: `src/world/flightdeck.js`

Built with three.js and Vite. All the 3D is modelled in code; there are no downloaded model files.
