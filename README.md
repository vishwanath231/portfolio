# Vishwanath A., portfolio

Next.js, TypeScript and GSAP. The layout grid is drawn as strings under tension: the pointer plucks them, scrolling shakes them, and in the contact section they bend to a focus on the `@` of the email address.

```
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the site to out/
npm start          # shows out/ at http://localhost:3000
npm run typecheck
npm run lint
```

## Before you publish

1. Set `site.url` in `content/portfolio.ts` to the real address. It is still `https://example.com`. Canonical links, the sitemap and social images use it.
2. Open the LinkedIn link yourself. LinkedIn blocks automated checks.
3. Keep `VishwanathA_Resume.pdf` out of any public repository. It contains a phone number. The site does not serve it, because only `public/` is served.

## Editing the content

All the words and facts are in `content/portfolio.ts`, taken from the résumé.

| To change | Edit |
| --- | --- |
| Name, role, introduction, biography, links | `site` |
| Projects, results and workflow steps | `projects` |
| Technologies | `capabilities`. The project numbers beside each one are worked out from the `stack` of each project |
| Jobs and education | `history` |
| Certifications | `certifications` |

After changing the content, run `npm run resume`. It rebuilds the downloadable résumé from the same file, without a phone number, and needs Chrome or Edge.

The site shows project names only, never client names. The résumé does name the clients, through the `fullTitles` list in `scripts/make-resume.mjs`. Keep them out of `content/portfolio.ts`, which is sent to the browser.

Each project has a `reveal` (how its demo arrives: `mask`, `depth`, `aperture` or `slit`) and a `demo`. The demos are conceptual and run on made-up data. Keep the `disclaimer` that says so.

## Assets

| File | Notes |
| --- | --- |
| `public/media/portrait-*.avif`, `portrait.webp` | The portrait, a cut-out with a transparent background, in three sizes and a fallback for older browsers. To replace it, run `npm run portrait -- "New photo.png"`, then update its `alt` text in `content/portfolio.ts` |
| `public/media/grain.png` | Film grain tile |
| `public/Vishwanath-A-Resume.pdf` | Public résumé, generated |
| `app/share/[file]/route.tsx` | Draws the social images during the build |

Colours, type sizes and spacing are variables at the top of `app/globals.css`.

## How the motion works

| File | What it does |
| --- | --- |
| `lib/motion.ts` | Durations, easings and the three helpers below |
| `lib/settle.ts` | Skips the layout of lower sections until the first screen has painted |
| `components/SignalField.tsx` | The strings. Stops drawing when they come to rest |
| `components/KineticName.tsx` | The name, whose letters widen near the pointer |
| `components/Plate.tsx` | The four ways a project demo arrives |
| `components/Portrait.tsx`, `lib/portrait.ts` | The portrait: scrolling turns the print into colour, and the pointer moves the lamp |
| `components/Transition.tsx` | Carries a demo from the homepage to its case study |
| `components/Index.tsx` | The edge index, and the colour change between sections |
| `components/demos/` | The four interactive demos |

- `useScene` is for animation tied to scrolling. It never runs when the visitor asks for reduced motion, so the CSS must be a finished layout on its own.
- `playOnce` is for reveals that run once. It only writes styles, so it does not slow the page down while loading.
- `useOnScreen` is true while an element is visible. The demos stop when it is false.

The portrait is drawn with WebGL 2 from the one photograph. Dots, grain, light and distortion are added while drawing and never saved into the file. The plain photograph is shown with reduced motion, without JavaScript or without WebGL 2. If a new photo has the face in a different place, update `FACE` in `lib/portrait.ts`: it marks the area the pointer may barely distort.

Two rules to keep:

- Give a new section below the first screen the `data-late` attribute, and do any measuring inside `useScene`. Measuring a skipped section forces the browser to lay it out early.
- Do not put a CSS `rotate`, `scale` or `translate` on an element GSAP animates. GSAP keeps the value after the layout changes.

Without JavaScript, the content, results and links still work.

## Deployment

`npm run build` writes plain files to `out/`, so the site needs no server. It is set up for Azure Static Web Apps connected to GitHub.

1. Push the repository to GitHub.
2. In the Azure portal, create a Static Web App. Choose GitHub as the source, then this repository and its branch.
3. Under Build Details, enter:

   | Setting | Value |
   | --- | --- |
   | Build Presets | Custom |
   | App location | `/` |
   | Api location | leave empty |
   | Output location | `out` |

4. Azure commits a workflow to `.github/workflows/`. Pull it, and add the last two lines below to its "Build And Deploy" step, level with `with:`. Without them, Azure may treat the site as a Next.js server app.

   ```yaml
           uses: Azure/static-web-apps-deploy@v1
           with:
             # leave what Azure wrote here
           env:
             IS_STATIC_EXPORT: true
   ```

5. Set `site.url` in `content/portfolio.ts` to the address Azure gives the site, or to your own domain. Commit and push both changes.

After that, every push to the branch updates the site.

- `public/staticwebapp.config.json` holds the Azure settings: the 404 page, caching, file types and two security headers.
- `engines` in `package.json` sets the Node.js version Azure builds with. Azure picks the newest version the range allows and has rejected versions it does not support yet, so keep it to one major version. On a newer Node.js, npm prints a harmless `EBADENGINE` warning.
- A build made on Windows misnames a few preload files, which shows as 404s in the browser console when a project opens. The pages still work, and Azure builds on Linux, where the names are right.
