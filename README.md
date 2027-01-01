# Vishwanath A., portfolio

Next.js, TypeScript and GSAP. The layout grid is drawn as strings under tension: the pointer plucks them, scrolling shakes them, and in the contact section they bend to a focus on the `@` of the email address.

```
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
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
| `public/media/portrait.webp` | The portrait, a cut-out with a transparent background. To replace it, run `npm run portrait -- "New photo.png"`, then update its `alt` text in `content/portfolio.ts` |
| `public/media/grain.png` | Film grain tile |
| `public/Vishwanath-A-Resume.pdf` | Public résumé, generated |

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

The pages are static. On Vercel, import the repository and keep the defaults. Anywhere else with Node.js, run `npm run build` and `npm start`. Image resizing needs the Node.js server, so a plain file host will not work without changes.
