# Garam Cup Classic — Love at first sip.

An interactive WebGL 2 coffee story in four scroll-controlled scenes for **Garam Cup Classic**. The jar turns toward the camera, a smiling host twists the lid off as roasted beans hover between the cap and the glass, the camera moves in on a single roasted bean, and a glossy red Garam Cup mug appears with a latte art heart in the foam.

## Website Preview

![Garam Cup Classic interactive website walkthrough](assets/garam-cup-preview.gif)

- **Full HD Walkthrough Video**: [assets/garam-cup-demo.mp4](assets/garam-cup-demo.mp4) (`1280×720`, 24 fps H.264)

## Features

- **Custom WebGL 2 3D Scene**: Procedural jar, lid, coffee beans, and ceramic mug geometry rendered with custom GLSL shaders (`source/geometry.js`, `source/opening.js`, `source/scene.js`, `source/shaders.js`).
- **Four Scroll-Controlled Chapters**: Smooth scroll interpolation, keyboard navigation (`ArrowLeft` / `ArrowRight`, `PageUp` / `PageDown`, `Home` / `End`), and mouse parallax.
- **Interactive Coffee Note**: Write and copy a personal coffee note in the final chapter.
- **Graceful Fallbacks**: Uses pre-rendered posters/videos (`poster.webp`, `portrait.webp`, `scroll*.webm`, `portrait*.webm`) when WebGL 2 is unavailable, plus reduced-motion chapter views (`prefers-reduced-motion`).
- **Offline Support**: Includes a bundled `studio.js` fallback when opened directly via `file://`.

## Local Development

Run locally using Python 3:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser.

To rebuild the offline `studio.js` bundle after editing files in `source/` or updating `.png` textures:

```powershell
npx --yes esbuild@0.25.12 offline-entry.js --bundle --format=iife --target=es2020 --loader:.png=dataurl --outfile=studio.js --legal-comments=inline
```

## Project Structure

| File / Directory | Purpose |
| --- | --- |
| `index.html` | Page markup, metadata, music link, and coffee note dialog |
| `style.css` | Typography, responsive layout, and reduced-motion styles |
| `wordmark.svg`, `heart.svg` | Vector brand wordmark and heart icon |
| `source/main.js` | Chapter copy (`stories`), scroll smoothing, and UI events |
| `source/scene.js` | Camera framing, lighting uniforms, and bean orbit animation |
| `source/opening.js` | Articulated portrait geometry, arm IK, and cap rotation |
| `source/geometry.js` | Procedural 3D meshes and UV mapping |
| `source/shaders.js` | WebGL 2 vertex and fragment shaders |
| `classic.png`, `morning.png`, `ritual.png` | Product, portrait, and mug texture atlases |
| `poster.webp`, `portrait.webp` | Desktop and portrait backplate images |
| `vercel.json` | Static deployment configuration and HTTP security headers |
| `SECURITY.md` | Security policy and vulnerability reporting guidelines |

## Security

- Pure static client-side application with no server-side secrets, database credentials, or user data persistence.
- Configured with HTTP security headers in `vercel.json` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- See [SECURITY.md](SECURITY.md) for reporting security issues.

## Deployment (Vercel)

This project is configured for zero-build static deployment on Vercel via `vercel.json`. Pushing to the connected GitHub `main` branch automatically triggers production deployments.
