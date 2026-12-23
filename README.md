# Auctech

Responsive dark-red developer portfolio using HTML, CSS, JavaScript and Three.js 0.180.0 (WebGL).

## Run locally

From this directory run a local static server, for example:

    npx http-server -p 8080

Open http://localhost:8080. The 3D module requires HTTP(S); opening the HTML file directly displays its CSS fallback.

## Publish

GitHub Pages serves the root of the main branch without a build step. Three.js is vendored with its license, so it does not require a third-party CDN. The graphic respects reduced-motion settings and falls back to a static design when WebGL is unavailable.

The project previews are representative interface concepts, not screenshots or live client data. The contact link points to the GitHub profile.
