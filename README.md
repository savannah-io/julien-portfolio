# julienmcclanahan — portfolio site

Portfolio for Julien McClanahan. React + Vite, GSAP ScrollTrigger, Lenis smooth scroll, Matter.js for the sticker wall, three.js (react-three-fiber) with a custom GLSL particle system for the head.

The look is a bright poster: paper ground, one blue, one loud accent, condensed display type (Big Shoulders Display) with Satoshi for text and Instrument Serif italics. The home page is one scroll: hero with live device mockups, the offer cards, a pinned sideways work gallery, a pinned device demo of the client site, a compare slider, the n8n workflow explorer, experience (counters and a drawn timeline), tools (logo grid and physics wall), how I work, about, the 3D head, contact. Each of the four projects opens as its own case-study page at `#/case/<slug>`.

The 3D head (105k points on desktop, 32k on phones) now has one panel near the bottom. Its code is fetched, and its canvas drawn, only while that panel is near the screen.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Needs Node 20+. WebGL is required for the 3D layer; without it the page still renders (static gradients, HTML headline in the contact section).

## Deploy

Live at **https://www.julienmcclanahan.com** (the bare domain redirects there). Hosted on Vercel, which redeploys from the `main` branch of the **public** repo `savannah-io/julien-portfolio` on every push (build `npm run build`, output `dist`). This private repo is not what deploys: run `tools/push_site.sh "message"` to copy the portfolio into the public repo. It also carries the images, videos and QR svg that this repo's media rule keeps out of git, and it builds before pushing.

## Where things live

| Path | What |
|---|---|
| `src/poster/data.ts` | All copy and content: hero lines, offer cards, the four case studies, stats, timeline, tools, steps. Edit text here. Facts only, nothing invented. |
| `src/poster/Home.tsx` | The home page sections. |
| `src/poster/Case.tsx` | The case-study page (`#/case/taylors`, `automations`, `transcendrix`, `portfolio`). |
| `src/poster/Parts.tsx` | Nav, full-screen menu, phone bottom bar, role switch, resume viewer, device frames, icons, tool logos. |
| `src/poster/Stickers.tsx` | The throwable sticker wall (Matter.js, loaded when scrolled to). |
| `src/poster/fx.ts` | Lenis + ScrollTrigger: reveals, colour wipes, the pinned gallery and demo, timeline, counters, magnetic buttons, pointer and tilt, sound, confetti. |
| `src/styles/poster.css` | The whole design system and every breakpoint. |
| `src/styles/legacy.css` | Only the styles for the three components kept from the earlier site: `Automations`, `ContactBot`, `Cursor`. |
| `src/three/` | The head: canvas, shaders. Runs only while its panel is near. |
| `src/logos.json` | Tool logo paths (Simple Icons, CC0). |
| `public/work/` | Captures of the live client site: screens, long pages (`long-*`), short recordings (`v-*.mp4`). |
| `public/stock/` | Free-licence stock photos. Credits in `public/stock/credits.json`. Always captioned as stock on the page. |
| `src/assets/photos/` | Personal photos. Drop `portrait.jpg` (and up to two more) here and they replace the placeholder in About. |
| `public/resume.pdf` | The PDF behind the Resume viewer. Refresh with `cp "../resumes/pdf/Julien McClanahan - Resume - Marketing.pdf" public/resume.pdf`. |

Not used any more, kept only until someone deletes them: `src/components/Sections.tsx`, `Gallery`, `CodeShot`, `Showcase`, `Snapshots`, `Methods`, `Beams`, `HeadTag`, `ScrollCue`, `Nav`, `src/lib/useScrollFx.ts`, and `src/styles/global.css`, `upgrade.css`, `editorial.css`.

The phone number is deliberately not on the site (Ju's call, Dec 17 2026): email, resume and GitHub only.

## Checking it without a browser

Load the page in a headless browser and scroll it; nothing waits on a preloader. `prefers-reduced-motion` turns the pinned sections into plain stacked ones.

## Rules for content

Everything on the page is backed by `julien/profile.yml`. No client names, numbers or projects go on the site unless Julien confirms them and they can be linked. The n8n workflows are labelled a demo wherever they appear. Stock photos are labelled stock.

## The 3D head

The particle shape is a scan of Julien's head (KIRI Engine photo scan, beanie on). The raw export lives in `raw/face/` which is git-ignored and never published. `tools/bake_face.py` levels the scan, cuts it below the jaw, keeps the largest connected piece, smooths it, samples 105k surface points with normals and classes them skin / beanie / glasses by a tilted rim plane plus neighbourhood colour. It writes `public/face.bin` (1.2 MB), which the site fetches next to the fonts. If the file is missing or fails to load the hero falls back to the nebula sphere.

Rebake after a new scan:

```bash
python3 -m venv /tmp/bake && /tmp/bake/bin/pip install numpy scipy trimesh pillow
/tmp/bake/bin/python tools/bake_face.py raw/face/<scan>/3DModel.glb public/face.bin /tmp 105000
```

The rotation (RX/RY/RZ) and cut height (CUT) at the top of the script were set for the November 2026 scan; a new scan needs them re-tuned from the preview PNGs the script writes.
