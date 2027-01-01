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

1. If the address changes, for example to your own domain, update `site.url` in `content/portfolio.ts`. Canonical links, the sitemap and social images use it.
2. Open the LinkedIn link yourself. LinkedIn blocks automated checks.
3. Keep `VishwanathA_Resume.pdf` out of any public repository. It contains a phone number. The site does not serve it, because only `public/` is served.

## Editing the content

All the words and facts are in `content/portfolio.ts`, taken from the résumé.

| To change | Edit |
| --- | --- |
| Name, role, employer, location, introduction, biography, email, phone number, links | `site` |
| Menu and order of the sections | `sections`. To move a section, move it in `app/page.tsx` too |
| Projects, results and workflow steps | `projects` |
| Engineering decisions in the case studies | `decisions` in each project: the challenge, the decision and its trade-off |
| What a result comes from | `from` beside each number in `metrics`. Add the baseline or the period there once you have them |
| Technologies | `capabilities`. The project numbers beside each one are worked out from the `stack` of each project |
| Jobs and education | `history` |
| Certifications | `certifications`. Each one can take a `url`, which shows a Verify link, and a `badge`, an image in `public/media/`. Use only the address and the badge the issuer gave you, for example `{ name: "…", url: "https://…", badge: "/media/badge.png" }` |

After changing the content, run `npm run resume`. It rebuilds the downloadable résumé from the same file, without a phone number, and needs Chrome or Edge.

The site shows project names only, never client names. The résumé does name the clients, through the `fullTitles` list in `scripts/make-resume.mjs`. Keep them out of `content/portfolio.ts`, which is sent to the browser.

Each project has a `reveal` (how its demo arrives: `mask`, `depth`, `aperture` or `slit`) and a `demo`. The demos are conceptual and run on made-up data. Keep the `disclaimer` that says so. `tryIt` tells visitors what to do, with one wording for a mouse and one for touch.

## Assets

| File | Notes |
| --- | --- |
| `public/media/portrait-*.avif`, `portrait.webp` | The portrait, a cut-out with a transparent background, in three sizes and a fallback for older browsers. To replace it, run `npm run portrait -- "New photo.png"`, then update its `alt` text in `content/portfolio.ts` |
| `public/media/grain.png` | Film grain tile |
| `public/Vishwanath-A-Resume.pdf` | Public résumé, generated |
| `app/share/[file]/route.tsx` | Draws the social images during the build |
| `app/fonts/archivo-caps.woff2` | The font of the large name: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License) cut down to A–Z, space and full stop, 6 KB. Small enough to arrive with the page. Any other character in the name falls back to the full Archivo |

Colours, type sizes and spacing are variables at the top of `app/globals.css`.

## How the motion works

| File | What it does |
| --- | --- |
| `lib/motion.ts` | Durations, easings and the three helpers below |
| `lib/opening-script.ts`, `lib/opening.ts`, `components/Opening.tsx` | The opening, described below |
| `lib/settle.ts` | Skips the layout of lower sections until the first screen has painted |
| `components/SignalField.tsx` | The strings. Stops drawing when they come to rest |
| `components/KineticName.tsx` | The name, whose letters widen near the pointer |
| `components/Plate.tsx` | The four ways a project demo arrives |
| `components/Portrait.tsx`, `lib/portrait.ts` | The portrait: scrolling turns the print into colour, and the pointer moves the lamp |
| `components/Transition.tsx` | Carries a demo from the homepage to its case study |
| `components/Index.tsx` | The edge index, the colour change between sections, and the link back to the top |
| `components/Menu.tsx` | The menu on phones, a modal `<dialog>` |
| `components/demos/` | The four interactive demos |

- `useScene` is for animation tied to scrolling. It never runs when the visitor asks for reduced motion, so the CSS must be a finished layout on its own.
- `playOnce` is for reveals that run once. It only writes styles, so it does not slow the page down while loading.
- `useOnScreen` is true while an element is visible. The demos stop when it is false.

### The opening

On the first homepage visit of a session, the grid lines draw in, four of them form the initials, and the initials fly to their places in the name. The large percentage counts three things: the stylesheets, the page and the font of the name.

- Nothing covers the page. The opening only holds back the entrance of the name, so the introduction can be read and links work from the first paint.
- It does not play after a reload, later in the session, with reduced motion, on a link to a section, or when the page was already up before its script ran. Scrolling, clicking or pressing a key ends it. If the font has not arrived 1.5 seconds after the page appears, it gives up and the name enters by itself.
- To see it again, open the site in a new tab. Reloading is not enough.
- The strokes and the digits are drawn to match Archivo. If the initials or the font change, measure new shapes for `woven`, `glyph` and `target` in `lib/opening-script.ts`, or remove `<Opening />` and `<OpeningScript />` from `app/layout.tsx`.
- The script is inline in the page. If you add a Content-Security-Policy header, it has to allow that script.

### The portrait

The portrait is drawn with WebGL 2 from the one photograph. Dots, grain, light and distortion are added while drawing and never saved into the file. The plain photograph is shown with reduced motion, without JavaScript or without WebGL 2. If a new photo has the face in a different place, update `FACE` in `lib/portrait.ts`: it marks the area the pointer may barely distort.

### Two rules to keep

- Give a new section below the first screen the `data-late` attribute, and do any measuring inside `useScene`. Measuring a skipped section forces the browser to lay it out early.
- Do not put a CSS `rotate`, `scale` or `translate` on an element GSAP animates. GSAP keeps the value after the layout changes.

Without JavaScript, the content, results and links still work.

## Deployment

`npm run build` writes plain files to `out/`, so the site needs no server. It is set up for Azure Static Web Apps connected to GitHub, and is live at https://vishwanatharuchunan.com. To set it up again:

1. Push the repository to GitHub.
2. In the Azure portal, create a Static Web App. Choose GitHub as the source, then this repository and its branch.
3. Under Build Details, enter:

   | Setting | Value |
   | --- | --- |
   | Build Presets | Custom |
   | App location | `/` |
   | Api location | leave empty |
   | Output location | `out` |

4. Azure commits a workflow to `.github/workflows/` and deploys the site. Pull that commit before your next push.
5. Set `site.url` in `content/portfolio.ts` to the address Azure gives the site, or to your own domain. Commit and push.

After that, every push to the branch updates the site.

- Microsoft's guide also sets `IS_STATIC_EXPORT: true` in the workflow. This site deploys correctly without it.
- `public/staticwebapp.config.json` holds the Azure settings: the 404 page, caching, file types and two security headers.
- `engines` in `package.json` sets the Node.js version Azure builds with. Azure picks the newest version the range allows and has rejected versions it does not support yet, so keep it to one major version. On a newer Node.js, npm prints a harmless `EBADENGINE` warning.
- A build made on Windows misnames a few preload files, which shows as 404s in the browser console when a project opens. The pages still work, and Azure builds on Linux, where the names are right.
