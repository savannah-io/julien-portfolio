# Julien McClanahan — portfolio

Single-page portfolio for Julien McClanahan. React + Vite + three.js (react-three-fiber), GSAP ScrollTrigger, Lenis smooth scroll, custom GLSL particle system.

The whole page is one WebGL particle cloud: a 105k-point 3D scan of my own head (32k on phones) that blasts apart on load, re-forms, and morphs between chapters: head → columns → helix → lattice → head again, with the words "LET'S TALK" shot out of it at the end. A particle sea runs behind everything. Shapes are generated procedurally in `src/lib/shapes.ts` (the head is baked from a scan by `tools/bake_face.py` into `public/face.bin`); the morph, curl-noise burst, pointer repulsion and intro assembly all run in `src/three/shaders/particles.vert`.

## What's in it

- A live client build chapter (Taylor's Collision, Duluth GA) with real screenshots
- Twenty n8n workflows in `public/workflows/`, drawn as interactive diagrams from their own JSON and downloadable
- Three method diagrams with dots flowing step to step
- A scripted contact bot ("J") that hands messages to mail or SMS, no server
- Phones get a 32k-point head (`tools/slice_face.py`), React split from three.js so the 3D code loads with the lazy scene

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Needs Node 20+. WebGL is required for the 3D layer; without it the page still renders (static gradients, HTML headline in the contact section).

## Deploy (Cloudflare Pages, free)

Option A, Git integration (recommended, redeploys on every push):
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
2. Build settings: framework **Vite**, build command `npm run build`, output directory `dist`, root directory `julien/portfolio`.
3. Save and deploy → `https://julienmcclanahan.pages.dev`. Add `julienmcclanahan.com` under Custom domains later if wanted.

Option B, upload once:
```bash
npm run build
npx wrangler pages deploy dist --project-name julienmcclanahan
```
(or drag the `dist` folder into Workers & Pages → Create → Pages → Upload assets).

Both give a `*.pages.dev` URL. Put that URL in the Matador form (website field) and on the resume.

## Where things live

| Path | What |
|---|---|
| `src/components/Sections.tsx` | All copy: hero, what I do, experience, stack, process, contact. Edit text here. Facts only, nothing invented. |
| `src/styles/global.css` | Type, colour tokens, layout, reveal animations, phone breakpoints. |
| `src/three/Scene.tsx` | Canvas, camera, per-section framing (`POSE` desktop, `MOBILE` phones), bloom/noise/vignette. |
| `src/three/shaders/` | Particle vertex + fragment shaders. |
| `src/lib/shapes.ts` | Point-cloud generators (sphere, columns, helix, lattice, canvas-sampled text). |
| `src/lib/useScrollFx.ts` | Lenis + ScrollTrigger: morph progress, nav highlight, progress bar, reveals. |
| `src/components/` | Preloader (counter → curtain), Cursor (dot/ring, magnetic buttons), Nav (local Statesboro clock), Reveal (word masks). |
| `public/resume.pdf` | The PDF behind the Resume button. Refresh with `cp "../resumes/pdf/Julien McClanahan - Resume - Marketing.pdf" public/resume.pdf`. |

## Checking it without a browser

Append `#all,<scrollY>` to the URL (e.g. `/#all,2100`) to skip the preloader, force every reveal in, freeze motion and shift the page to that scroll position. Used for headless screenshots; harmless otherwise.

## Rules for content

Everything on the page is backed by `julien/profile.yml`. No client names, numbers or projects go on the site unless Julien confirms them and they can be linked. A "Selected work" section is deliberately absent until there is something real to show.

## The head in the hero

The hero particle shape is a scan of Julien's head (KIRI Engine photo scan, beanie on). The raw export lives in `raw/face/` which is git-ignored and never published. `tools/bake_face.py` levels the scan, cuts it below the jaw, keeps the largest connected piece, smooths it, samples 105k surface points with normals and classes them skin / beanie / glasses by a tilted rim plane plus neighbourhood colour. It writes `public/face.bin` (1.2 MB), which the site fetches next to the fonts. If the file is missing or fails to load the hero falls back to the nebula sphere.

Rebake after a new scan:

```bash
python3 -m venv /tmp/bake && /tmp/bake/bin/pip install numpy scipy trimesh pillow
/tmp/bake/bin/python tools/bake_face.py raw/face/<scan>/3DModel.glb public/face.bin /tmp 105000
```

The rotation (RX/RY/RZ) and cut height (CUT) at the top of the script were set for the November 2026 scan; a new scan needs them re-tuned from the preview PNGs the script writes.
