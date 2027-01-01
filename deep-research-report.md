# Deep Research: Master Claude Code Prompt for an Award-Calibre Animated Portfolio

## What the strongest creative portfolios are doing

The best contemporary portfolio sites are not simply “well-designed websites with animations.” They establish one strong interaction metaphor, visual language or spatial system and then let every transition, project reveal, hover state and typography decision reinforce that idea. Recent CSS Design Awards portfolios repeatedly combine animation, typography, scroll choreography and WebGL rather than treating motion as decoration. Abhishek Jha’s 2025 portfolio, for example, is explicitly categorised as animated, typographic and WebGL-driven; Dylan Brouwer’s portfolio is categorised around animation, scrolling and typography; Velizar Delyanov’s portfolio is described by CSSDA as combining mini-interactions, a fluid animated background, a central interactive element and striking page transitions. citeturn565847search1turn565847search0turn432037search1

A particularly useful lesson comes from Bruno Simon’s portfolio. Instead of making a conventional webpage with a 3D hero, Simon turned the entire portfolio into a navigable world in which visitors drive around to discover information. His own site confirms that the current experience uses Three.js, including the newer WebGPU/TSL ecosystem, and exposes its implementation openly; the portfolio has also received Awwwards and FWA recognition. The concept succeeds because the interaction mechanic and the portfolio content are the same system rather than two separate layers. https://www.bruno-simon.com/ citeturn132749search0turn432037search5

The opposite approach can also be excellent. Dennis Snellenberg’s portfolio remains structurally readable—introduction, recent work, contact—but its identity comes from meticulous interaction design rather than an elaborate game-like premise. This is important for your project: “creative” does not require turning every page into WebGL. Strong typography, unusual composition, cursor behaviour, responsive media transitions and very deliberate motion can create a distinctive experience while preserving clarity. https://www.dennissnellenberg.com/ citeturn132749search2turn132749search3

Aristide Benoist offers another enduring reference. His portfolio identifies him specifically as a developer specialising in motion and interaction, and lists three Awwwards Independent of the Year honours, five Site of the Month awards, 38 Sites of the Day and 33 Developer Awards. The lesson is not to imitate his layout, but to treat motion as an authored design discipline: timing, continuation, rhythm and transformation deserve the same attention as typography or grid design. https://aristidebenoist.com/ citeturn132749search4turn132749search7

For immersive work, Lusion is valuable because its public positioning explicitly combines design, motion, 3D and development into “visual storytelling and interactive web experiences”; its studio materials describe WebGL, procedural animation, asset optimisation and real-time production as core capabilities. The transferable lesson is to use 3D only where it communicates an idea or establishes atmosphere, not because an animated portfolio is expected to contain a floating object. https://lusion.co/ citeturn132749search5turn132749search6

Houmahani Kane’s current portfolio is another strong model for combining portfolio usability with interactive 3D. The live site describes itself as an interactive 3D experience while still exposing conventional project information and selected work; individual projects are reconstructed as small interactive fragments rather than forcing every project into an identical case-study card. https://houmahani.com/ citeturn632655search5

Shoya Kajita demonstrates a more experimental direction. CSS Design Awards describes the portfolio as exploring MediaPipe hand-based interaction while retaining standard navigation, and categorises it as animated, video/sound and WebGL. His current artwork site also exposes a large body of WebGL, particle, tracking, GLSL and Blender experiments. The broader lesson is that experimental input can coexist with conventional fallback navigation instead of replacing accessibility and discoverability. https://artwork.shoya-kajita.com/ citeturn432037search2turn632655search3

Maria Vasilyeva’s 2026 portfolio is useful because it shows another model: rather than a full 3D world, it behaves like an authored graphic interface with a canvas-rendered typographic experience. Independent technical analysis attributes its build to WebGL2, MSDF glyph rendering, shaders, OffscreenCanvas/Web Workers and Web Audio, while reporting Awwwards and FWA recognition. Those implementation details come from third-party technical inspection rather than the portfolio owner, so they should be treated as observed analysis rather than official implementation documentation. https://www.mariavasilyeva.com/ citeturn432037search6

### Concise reference matrix

| Reference | Verified live URL | Transferable idea | What is directly observed versus inferred |
|---|---|---|---|
| Bruno Simon | https://www.bruno-simon.com/ | Make one spatial metaphor become the whole portfolio experience | **Observed:** drivable 3D portfolio; Three.js disclosed by author. **Do not infer:** exact architecture beyond published stack. citeturn132749search0turn432037search5 |
| Dennis Snellenberg | https://www.dennissnellenberg.com/ | Editorial clarity + extremely polished interaction rather than effect overload | **Observed:** restrained content hierarchy and project-led homepage. Implementation technique should not be assumed from appearance alone. citeturn132749search2 |
| Aristide Benoist | https://aristidebenoist.com/ | Motion itself can be the signature design language | **Observed:** portfolio explicitly centred on motion/interaction and substantial Awwwards record. citeturn132749search4 |
| Lusion | https://lusion.co/ | Integrate 3D with storytelling instead of using ornamental floating models | **Observed:** studio publicly specialises in 3D visual storytelling, WebGL and procedural animation. citeturn132749search5turn132749search6 |
| Velizar Delyanov | https://www.velizardelyanov.com/ | Use a recurring interactive centrepiece plus coherent page transitions | **Observed:** CSSDA specifically cites mini-interactions, fluid background animation and page transitions; live site confirms awards. citeturn432037search1turn632655search4 |
| Houmahani Kane | https://houmahani.com/ | Rebuild each case study as a small interactive experience | **Observed:** portfolio identifies itself as interactive 3D and presents projects as distinct interactive fragments. citeturn632655search5 |
| Shoya Kajita | https://artwork.shoya-kajita.com/ | Experimental computer-vision/WebGL interaction with standard navigation fallback | **Observed:** CSSDA describes hand-based MediaPipe interaction plus standard navigation; live archive lists WebGL/tracking experiments. citeturn432037search2turn632655search3 |
| Abhishek Jha | https://abhishekjha.me/ | Combine strong typography, 3D and animation without abandoning portfolio structure | **Observed:** CSSDA classifies it as animated, typographic and WebGL; a design-gallery analysis identifies GSAP and Three.js. The latter is third-party analysis. citeturn565847search1turn632655search1 |

The strongest transferable pattern across these references is therefore **coherence rather than quantity**. A standout portfolio usually has a recognisable motion grammar, one or two signature interactions, project-specific storytelling, unusual but disciplined typography and a controlled transition system. Throwing together magnetic buttons, blobs, particles, card tilts, marquees, 3D spheres and scroll reveals without a unifying concept usually produces the opposite result: it feels generated rather than authored. This is an inference from the recurring structure of the references above rather than a statement published by any one award body. citeturn132749search0turn132749search2turn132749search4turn632655search5

## Transferable art-direction and animation patterns

### Motion should behave like choreography

For premium portfolio work, animation should have a hierarchy. Large transitions establish chapters; section animations establish reading rhythm; project interactions reward exploration; microinteractions confirm actions. GSAP’s ScrollTrigger is particularly suitable for the first two layers because it supports scroll-linked timelines, scrubbed motion, pinning, snapping, callbacks, responsive `matchMedia()` logic and precise start/end positions. Its documentation also explains that trigger positions are calculated up front and animation updates are synchronised to animation frames rather than repeatedly measuring every target on every scroll event. citeturn532690search0

A useful timing language for this portfolio would be:

**Utility motion:** 120–220 ms. Cursor feedback, button states, icon morphs.

**Component motion:** 300–550 ms. Image masks, cards, nav disclosures, text clip reveals.

**Editorial transitions:** 650–1000 ms. Project opening, major section transitions.

**Cinematic transitions:** 1000–1600 ms. Opening sequence or rare scene changes only.

Ease choices should also be limited. Use a sharp custom cubic-bezier for interface reactions, `power3.out`/similar deceleration for entrances and one slower asymmetric ease for cinematic transforms. Do not randomly change easing per element.

### Scroll should control a narrative, not merely trigger fades

The most valuable ScrollTrigger behaviours for this portfolio are not generic `opacity: 0 → 1` entrances. Use pinned compositions where one visual evolves while copy changes; horizontal project strips driven by vertical scroll; image masks that progressively reveal media; controlled scale changes between project overview and project detail; parallax only where foreground/background depth genuinely exists; and typographic timelines where letter or line movement corresponds to a conceptual change. ScrollTrigger supports pinned and scrubbed timelines directly. citeturn532690search0

If Lenis is used, it should be used as a synchronisation layer rather than to create exaggerated “heavy scroll.” Lenis describes itself as a lightweight smooth-scroll system that preserves native scrolling behaviour and is intended for DOM/WebGL synchronisation; its current implementation also honours `prefers-reduced-motion` by disabling smoothing when reduction is requested. citeturn197433search0turn197433search1

### Typography should carry part of the spectacle

A common weakness in generated portfolios is that the graphics receive all the attention while typography remains generic. Instead, make type a primary visual material: overscaled editorial headlines, extreme size contrast, occasional vertical or edge-aligned labels, tightly controlled line wraps, variable-font axis animation where technically safe, and project metadata that behaves almost like exhibition captions.

Avoid copying type treatments from the reference sites. Develop an original system such as a high-contrast display face for monumental headings paired with a neutral grotesk or mono face for technical labels. Next.js can self-host and optimise fonts through `next/font`, helping to reduce additional network requests and font-related layout shift. citeturn569233search2turn569233search4

### Page transitions should preserve continuity

Do not simply fade the entire screen to black between pages. A more distinctive system is to have the clicked project image become the transition object: enlarge it, reposition/crop it to the destination composition, then reveal case-study content around it. Motion supports shared layout animation through `layoutId`, making it useful for React-level transitions and smaller layout morphs, while GSAP can handle more cinematic bespoke sequences. citeturn532690search5

### WebGL should have a purpose

WebGL deserves inclusion only if the concept benefits from depth, procedural imagery, shader distortion or spatial interaction. React Three Fiber is a React renderer for Three.js and lets Three.js scenes participate in the React ecosystem; its own performance documentation recommends on-demand rendering where possible, dynamic quality adjustment, reuse of expensive geometries/materials and instancing for repeated objects. citeturn569233search6turn569233search5turn569233search7

Three.js now exposes `WebGPURenderer`, which can use WebGPU and automatically fall back to a WebGL 2 backend; however, the official documentation still characterises the renderer as experimental and notes compatibility differences around older shader and post-processing patterns. Therefore, for a portfolio whose priority is reliability, **WebGLRenderer through React Three Fiber remains the safer default**, with WebGPU/TSL treated as an optional progressive-enhancement path rather than a requirement. citeturn569233search8

## Recommended engineering stack

For an adaptable production portfolio, I recommend **Next.js + TypeScript + GSAP/ScrollTrigger + Motion + Lenis + optional React Three Fiber** rather than building the entire site as one canvas.

Next.js gives you conventional routing, server-renderable content, metadata APIs and built-in image/font optimisation. Its Metadata API supports titles, descriptions and social metadata, while `next/image` provides appropriately sized images, lazy loading and layout-stability features. citeturn569233search0turn569233search1turn569233search3

Use **GSAP + ScrollTrigger** for authored timeline choreography, pinned scenes, complex scrubbed sections and project transitions. Use **Motion** for component states, hover/tap interactions, `AnimatePresence`, gesture interactions and shared layout transitions. Motion’s React API is designed for layout, gestures and scroll animations and can use native browser animation capabilities when applicable. citeturn532690search0turn532690search2turn532690search4

Use **Lenis only if its smoother scroll feel improves the art direction**. It is especially useful when DOM movement and WebGL movement must stay synchronised. It should not be configured so aggressively that the page feels delayed or disconnected from input. citeturn197433search0turn197433search1

Use **React Three Fiber only for a signature visual system**, not as the foundation of every text section. That protects accessibility, SEO, copy/paste behaviour and performance while still allowing genuinely immersive moments. R3F’s documentation explicitly notes that continuous WebGL loops can drain battery and recommends demand rendering and adaptive quality where possible. citeturn569233search5

The performance target should be based on current Core Web Vitals: LCP, INP and CLS are the stable metrics, and Google recommends judging them from real-user data at the 75th percentile. citeturn197433search5turn197433search7

The accessibility rule is non-negotiable: respect `prefers-reduced-motion`. MDN describes it as the mechanism through which users can request that non-essential motion be reduced or replaced, and W3C’s WCAG techniques explicitly recommend suppressing user-triggered motion that is not essential when that preference is active. citeturn197433search8turn197433search10turn197433search11

For Claude Code specifically, the master prompt should instruct the agent to inspect the repository before editing, establish an implementation plan, modify files, run commands and verify results. Anthropic’s current documentation describes Claude Code’s workflow as gathering context, taking action and verifying results, and confirms that it can read/edit files, run builds/tests, use git and interact with browser tooling where configured. A project-level `CLAUDE.md` can also hold permanent architecture and quality rules. citeturn597747search0turn597747search1turn597747search3

## Creative directions worth considering

### Kinetic Editorial Observatory

This is the strongest recommendation.

Think of the portfolio as a **living design publication / exhibition catalogue** rather than a dashboard or conventional agency site. The homepage begins almost empty: oversized name or role typography occupies the viewport while a reactive visual “signal” follows pointer velocity very subtly. As the visitor scrolls, the typography separates into editorial layers and the work appears as oversized cinematic project frames.

Each project gets a unique transition composition instead of another card. Project 01 could use a masked film-strip reveal; Project 02 might enter through a typographic aperture; Project 03 could use a subtle 3D depth plane. Despite different reveals, everything shares the same grid, typography and timing grammar.

A persistent “index line” travels down one edge of the screen and morphs between section names, years and project numbers. It becomes the navigational spine of the experience.

A WebGL canvas appears only behind selected project imagery. It might apply controlled refractive displacement, grain, depth warping or particle decomposition during transitions; it should never obscure reading.

This direction borrows the **principles** of strong experimental portfolios—motion-led identity, cinematic transitions, interaction fragments and editorial hierarchy—without copying any one reference. citeturn132749search4turn432037search1turn632655search5

### Spatial Archive

The site behaves like an archive of floating artefacts inside a shallow 3D coordinate system. Visitors scroll normally but imagery shifts along z-depth, with nearby project artefacts becoming more legible as they approach. This can be striking for creative technologists, 3D artists or interaction designers, but it introduces significantly greater engineering and mobile-performance complexity. R3F’s performance guidance makes adaptive DPR and selective rendering particularly important for this concept. citeturn569233search5turn569233search7

### Digital Instrument

The interface behaves like an interactive visual instrument: pointer movement, dragging and project changes alter a generative canvas or shader system. Typography remains calm while the underlying artwork reacts. This direction takes inspiration from experimental WebGL portfolios such as Kajita’s work, but the generative system should be original and optional rather than replacing normal navigation. citeturn432037search2turn632655search3

### Graphic Motion Poster

This direction avoids 3D almost entirely. The entire portfolio behaves like an animated poster or opening-title sequence: huge typography, perspective-free graphic masks, rapid image crops, extreme scale changes and unusual grid compositions. It is the easiest of the four to make exceptionally fast and accessible while still feeling award-level. Motion and GSAP are more than sufficient for this approach. citeturn532690search0turn532690search2

**Recommended concept: Kinetic Editorial Observatory.** It gives you enough spectacle to feel distinctive while keeping your projects, identity and contact information immediately usable. It also scales gracefully from a designer portfolio to developer, creative technologist, product designer, filmmaker, 3D artist or multidisciplinary profile.

## Practical animation blueprint

The opening experience should last approximately 1.2–1.8 seconds on first load, but it must not block navigation. Begin with the primary name/title already in the DOM for accessibility and LCP. Use a clipping mask to reveal lines from approximately `yPercent: 105` while a thin index line expands across the viewport. Then reveal the role, location/status placeholder and navigation with a 40–70 ms stagger. If motion reduction is active, render the final state immediately. W3C and MDN support removing non-essential movement when reduced-motion preference is present. citeturn197433search8turn197433search10

The hero should not contain the usual rotating gradient sphere. Instead, introduce a “signal field”: one responsive shape, texture or canvas system whose visual state changes with pointer speed and scroll direction. Use approximately 2–4% spatial displacement; do not make it chase the pointer directly.

At the transition from hero to work, split the headline composition into two planes: text drifts 3–5vh upward while the first project image scales from roughly 0.78 to 1.0 over a scrubbed range. The project number travels along the persistent edge index. Pin only the visual area, not the entire content section.

Project entries should alternate between three controlled reveal families rather than every project using a different gimmick: **mask reveal**, **spatial depth reveal**, and **type-to-image morph**. Each family can vary but must use the same timing and easing vocabulary.

On project hover, avoid the ubiquitous glowing rounded card. Instead, alter hierarchy: project title slightly compresses letter spacing, the media preview moves 6–12 px toward pointer direction, metadata shifts to a contrasting orientation, and a small contextual label such as `VIEW / 01` resolves into focus. Touch devices should receive immediate tap feedback instead of fake hover.

For project detail transitions, capture the clicked media’s geometry or use shared layout semantics; animate it into the destination hero, then reveal metadata and narrative. Motion supports `layoutId` for shared layout transitions, while GSAP can orchestrate more bespoke geometry/image transitions. citeturn532690search5turn532690search0

Case-study pages should include hero statement, short context, role/services, problem, approach, selected process, outcome and media—yet all content labels remain editable placeholders until real information is supplied. Never generate fake client metrics, awards or testimonials.

The About section should change tempo rather than behaving like another work card. Introduce a slower editorial composition: large personal statement, capability matrix and optional portrait/art object. A subtle grid shift or type-axis change is enough.

The contact section should create a deliberate finale. Let previous content compress upward while the contact statement occupies most of the viewport. The edge index transforms into the email/social links. No confetti, globe, bouncing emoji or giant “LET’S WORK TOGETHER” cliché.

Mobile should be **redesigned**, not merely reduced. Remove cursor-specific behaviours, shorten pin ranges, avoid horizontal sequences requiring precision, reduce 3D quality or replace WebGL scenes with authored poster frames, and keep touch targets and text comfortable. R3F explicitly recommends adaptive quality and lower rendering cost for weaker devices. citeturn569233search5

## Copy-paste Claude Code master prompt

```text
You are acting as a senior creative director, interaction designer, motion designer,
creative developer and frontend performance engineer.

Your task is to DESIGN AND IMPLEMENT an original, production-ready, exceptionally
creative personal portfolio website inside the current repository.

This must NOT look like a generic AI-generated developer portfolio, SaaS landing page,
Tailwind template, Behance clone or normal grid-of-cards portfolio.

The goal is an award-calibre digital experience with a strong visual concept,
excellent typography, deliberately choreographed motion, distinctive project
presentation and production-quality engineering.

Do not merely describe the website. Inspect the repository, make a plan, implement it,
run it, test it, inspect the result and iterate until polished.

==================================================
CONTEXT AND ASSUMPTIONS
==================================================

Personal details have NOT been provided.

Never invent:
- employer names
- client names
- awards
- testimonials
- project statistics
- revenue/conversion metrics
- years of experience
- locations
- education
- companies
- job titles beyond editable placeholders

Use clearly editable placeholder content such as:

[YOUR NAME]
[YOUR ROLE / DISCIPLINE]
[SHORT POSITIONING STATEMENT]
[LOCATION / TIMEZONE]
[EMAIL]
[SOCIAL LINK]
[PROJECT 01 TITLE]
[PROJECT 01 SUMMARY]
[PROJECT 01 ROLE]
[PROJECT 01 YEAR]
[PROJECT 01 MEDIA]
etc.

Centralise portfolio content in a data/config file so it is easy to replace later.

The profession is unknown. Make the system adaptable to:
designer,
creative developer,
frontend engineer,
product designer,
3D artist,
motion designer,
creative technologist,
photographer,
filmmaker,
or multidisciplinary creative.

==================================================
FIRST: INSPECT BEFORE CODING
==================================================

Before making substantial edits:

1. Inspect the entire existing repository.
2. Read package.json and determine the framework, build system and installed libraries.
3. Inspect current routes, components, styles, assets and configuration.
4. Preserve useful existing architecture and working functionality.
5. Detect whether Next.js, Vite, React or another framework already exists.
6. Do not replace a working stack unnecessarily.
7. Check git status before editing.
8. Identify current lint, test, typecheck and build commands.
9. Inspect existing images/assets before generating placeholder replacements.
10. Produce a concise implementation plan and then execute it.

If the repo is essentially empty, default to:

- Next.js App Router
- TypeScript
- CSS Modules / modern CSS or the project's existing styling system
- GSAP + ScrollTrigger for cinematic timeline and scroll choreography
- Motion for component/layout interactions
- Lenis only if smooth-scroll genuinely improves the experience
- React Three Fiber / Three.js only for the signature visual system
- next/image and next/font where relevant

Do NOT add libraries simply because they are trendy.

==================================================
CREATIVE CONCEPT
==================================================

Build the portfolio around this original concept:

"KINETIC EDITORIAL OBSERVATORY"

The website should feel like a living editorial publication, digital exhibition
catalogue and motion identity system.

It should NOT feel like:
- a dashboard
- a SaaS site
- a Bootstrap portfolio
- a stack of rounded cards
- glassmorphism UI
- a bento-grid template
- a gradient-blob landing page
- a clone of Awwwards references
- a page covered with random particle effects

Create one coherent visual grammar.

Core conceptual elements:

1. A persistent editorial INDEX / SIGNAL running vertically or horizontally along
   one viewport edge.
   It changes contextual information as the user moves through the site:
   section name, project number, year or state.

2. Monumental editorial typography.
   Typography is a major visual element, not an afterthought.

3. Large cinematic media surfaces rather than repetitive project cards.

4. Controlled asymmetry:
   intentionally offset grids, unusual alignments and changing whitespace,
   while remaining readable.

5. A subtle reactive "signal field":
   an original canvas/SVG/WebGL visual that reacts to pointer velocity,
   scroll direction or project state.
   It must support the concept and stay restrained.

6. Distinct project transitions:
   project imagery itself becomes part of the transition into project detail.

7. Motion should communicate hierarchy, continuity and depth.
   Do not animate everything.

==================================================
VISUAL SYSTEM
==================================================

Design a complete visual system before adding effects.

TYPOGRAPHY

Create a strong two-family or three-style type system:

- Display type:
  expressive, high-impact, used for large editorial statements.
- Utility/body type:
  exceptionally readable.
- Optional mono/technical style:
  only for tiny metadata / project indexing.

Avoid default-looking combinations such as plain Inter everywhere.

Use fluid typography with clamp().

Suggested scale:
display-xl: clamp(4rem, 11vw, 11rem)
display-lg: clamp(3rem, 8vw, 8rem)
h1/h2: responsive and editorial
body: comfortable 16–20px depending on viewport
micro metadata: 10–13px, spaced carefully

Maintain deliberate line lengths and manual headline wraps where needed.

COLOUR

Do NOT default to purple/blue gradients.

Build a restrained palette:
- one primary background
- one high-contrast foreground
- one muted supporting tone
- one signature accent

Allow project imagery to introduce temporary colour.

Consider light/dark inversion between chapters if it helps storytelling.

Use CSS variables / design tokens for all major colours.

GRID

Desktop:
use an editorial 12-column grid with strong gutters and occasional intentional
breakouts.

Tablet:
adapt to 8 columns.

Mobile:
use 4 columns and redesign compositions rather than simply shrinking desktop.

Use generous whitespace.

ROUNDED CORNERS

Avoid ubiquitous rounded cards.
Use little or no corner radius unless it is conceptually justified.

SHADOWS

Avoid generic floating UI shadows.
Use contrast, overlap, scale and compositional depth instead.

==================================================
SITE ARCHITECTURE
==================================================

Implement at minimum:

HOME
- opening / hero
- selected work
- project transitions
- short profile statement
- capabilities / disciplines
- optional experiments / lab
- contact finale

PROJECT DETAIL ROUTE / TEMPLATE
- project title
- year
- role
- discipline/services
- short abstract
- hero media
- context/problem
- concept/approach
- process/media sequence
- outcome
- next project transition

ABOUT
Can be its own route or a strong homepage chapter depending on the architecture.

NAVIGATION
- minimal persistent navigation
- visible current state
- accessible keyboard navigation
- menu must work with JavaScript animations disabled

404
- create an art-directed but lightweight 404 state consistent with the system

==================================================
HERO EXPERIENCE
==================================================

Do not use:
- a floating 3D sphere
- an orbiting globe
- a giant headshot in a rounded rectangle
- "Hi, I'm X" with a gradient word
- floating tech icons
- terminal-window gimmicks
- scrolling logo clouds

Instead:

Create an editorial opening composition.

The user's name or placeholder should dominate the viewport.

Suggested structure:

[YOUR NAME]
[ROLE / DISCIPLINE]

secondary line:
[SHORT POSITIONING STATEMENT]

micro labels:
[LOCATION]
[AVAILABILITY]
[LOCAL TIME OR STATUS — optional]

Opening animation:

0ms:
DOM content exists immediately.

0–300ms:
background / signal field resolves.

150–900ms:
headline lines reveal through clip masks,
moving from approximately yPercent: 105 to 0.

Use a 40–70ms stagger per line/fragment.

350–950ms:
secondary metadata appears.

500–1200ms:
index line grows into its resting position.

Do not block interaction.

No artificial loader unless genuinely required for large 3D assets.

If prefers-reduced-motion is enabled:
show final hero state instantly or with a tiny opacity dissolve only.

==================================================
SCROLL STORYTELLING
==================================================

Do not create a page where every section is:
opacity: 0 → opacity: 1.

Create authored scroll scenes.

HERO → WORK TRANSITION

As user scrolls:
- hero typography moves upward by approximately 3–5vh
- first project image scales from roughly 0.78 to 1
- image crop/mask resolves
- edge index changes from INTRO to WORK / 01
- metadata settles into position

Use ScrollTrigger scrub only where scroll-linked behaviour communicates progression.

PROJECT SEQUENCE

Create 3 reusable reveal families:

A. MASK REVEAL
Media appears from an unusual crop/clip shape.
The mask should resolve into the final frame.

B. DEPTH REVEAL
Media begins on a shallow z-plane / perspective layer and settles toward the page.
Use restrained perspective.
No aggressive 3D spinning.

C. TYPOGRAPHIC APERTURE
A large project word/letter briefly acts as an aperture/mask for project media.

Distribute these reveal families across projects.

Do not invent a completely different effect for every project.

==================================================
PROJECT LIST DESIGN
==================================================

Avoid repetitive:
[image card]
[title]
[description]
[button]

Instead each project entry should feel cinematic.

Include:
- oversized project number
- project title
- year
- discipline
- concise project statement
- prominent image/video
- optional contextual label

On desktop hover:
- media shifts 6–12px according to pointer direction
- title tracking or scale changes subtly
- contextual VIEW / 01 label resolves
- media may change crop or frame slightly
- cursor feedback may change but never hide normal pointer semantics for controls

Hover duration:
roughly 180–320ms.

Touch:
replace hover-dependent discovery with immediate visible interaction.

==================================================
PROJECT DETAIL TRANSITIONS
==================================================

When a project is selected:

Do not fade to black.

The selected media should become the transition object.

Sequence:

1. lock duplicate interactions
2. selected media expands/repositions toward destination geometry
3. surrounding project-list content reduces opacity / moves away
4. background changes if required
5. route/state changes
6. project hero resolves around transformed media
7. metadata reveals after media stabilises

Target total duration:
approximately 700–1100ms desktop.

Use shared-layout techniques where appropriate.
Use GSAP for more bespoke geometry choreography.

Ensure browser back navigation remains reliable.

If route transition cannot safely preserve geometry,
use a visually equivalent mask transition instead.

==================================================
ABOUT SECTION
==================================================

Do not make About another card.

Change tempo.

Use:
- one oversized personal statement
- concise biography placeholder
- capability matrix
- tools/skills only where meaningful
- optional portrait or visual artefact
- availability/contact information

Avoid horizontal skill-progress bars and percentage meters.

No fake "99% JavaScript".

==================================================
CONTACT FINALE
==================================================

Build a strong visual ending.

As the final section enters:

- previous content compresses or clears upward
- contact statement takes over most of the viewport
- index/signal transforms into contact metadata
- email is primary
- social links become secondary
- one deliberate final motion gesture resolves the page

Avoid:
- confetti
- bouncing emoji
- generic "LET'S WORK TOGETHER" template language
- animated globe
- huge neon button

Use placeholder copy that is easy to replace.

==================================================
SIGNATURE INTERACTIVE VISUAL
==================================================

Create ONE signature reactive system.

It may use:
- SVG
- canvas
- CSS
- WebGL
- React Three Fiber

Choose the lightest suitable technology.

Preferred concept:
"signal field"

The field subtly responds to:
- pointer velocity
- scroll direction
- active project
- page transition state

Possible visual behaviours:
- low-amplitude displacement
- thin warped lines
- refractive image distortion
- subtle granular/noise motion
- project-colour diffusion
- image-plane depth response

Constraints:
- never interfere with text readability
- pointer displacement <= subtle range
- no constant high-amplitude animation
- pause or simplify when off-screen
- mobile quality reduction
- reduced-motion fallback
- canvas must not trap pointer interaction
- semantic DOM content remains primary

If WebGL is used:
- dynamically import heavy client code
- lazy-load scene
- cap DPR
- implement adaptive quality
- reuse geometry/materials
- avoid unnecessary post-processing
- suspend rendering when scene is static/off-screen where feasible
- provide static fallback poster
- clean up resources

==================================================
MOTION SYSTEM
==================================================

Define reusable motion tokens.

FAST:
120–220ms
buttons, cursor feedback, tiny state changes

MEDIUM:
300–550ms
image masks, nav, metadata, component transitions

SLOW:
650–1000ms
major editorial transitions, section transformations

CINEMATIC:
1000–1600ms
rare scene transitions only

Use a small easing vocabulary.

Examples:
- quick UI ease: cubic-bezier(0.22, 1, 0.36, 1)
- strong deceleration: equivalent of power3.out
- cinematic ease: one custom asymmetric curve

Do not mix random easings.

Use transform and opacity where possible.

Avoid animating layout-heavy properties every frame.

==================================================
CURSOR / POINTER INTERACTION
==================================================

A custom cursor is optional, not mandatory.

If implemented:
- desktop fine-pointer only
- never replace native cursor on text inputs/links if usability suffers
- use subtle state changes
- no laggy blob cursor
- no huge ring following pointer
- disable entirely on touch

Possible states:
DEFAULT
VIEW
DRAG
OPEN

Use pointer velocity sparingly to influence nearby media.

==================================================
SMOOTH SCROLL
==================================================

Use native scroll by default.

Only introduce Lenis if it materially improves the choreography.

If using Lenis:
- integrate it cleanly with GSAP ScrollTrigger
- preserve anchors
- preserve keyboard behaviour
- ensure browser history works
- do not make scroll feel heavy or delayed
- disable smoothing for prefers-reduced-motion
- test trackpad, wheel and touch behaviour

==================================================
RESPONSIVE DESIGN
==================================================

Do not create desktop first and scale it down.

Design three deliberate states:

DESKTOP >= approximately 1200px
- complete editorial compositions
- full pointer interactions
- full cinematic transitions
- optional WebGL effects

TABLET approximately 768–1199px
- simplify perspective effects
- shorten pin ranges
- reduce typography extremes
- maintain hierarchy

MOBILE < approximately 768px
- no cursor-specific behaviour
- reduce or disable expensive WebGL
- replace complex horizontal scroll scenes
- shorten transitions
- use static/project poster fallbacks when helpful
- preserve art direction through typography, crops and rhythm
- ensure comfortable text sizing and tap targets

Test narrow phones, large phones, tablets, laptops and wide screens.

==================================================
ACCESSIBILITY
==================================================

Accessibility is part of the design, not a final patch.

Implement:
- semantic landmarks
- correct heading hierarchy
- keyboard navigation
- visible custom focus states
- skip link
- alt text placeholders
- accessible nav/menu states
- proper buttons versus links
- aria attributes only where needed
- no interaction available only through hover
- sufficient contrast
- content readable without WebGL
- logical DOM order independent of visual positioning

PREFERS REDUCED MOTION

Create a central motion-preference system.

When reduce is requested:
- remove parallax
- remove large scale/pan effects
- disable scrubbed cinematic sequences
- disable smooth scrolling
- replace route transforms with short crossfades or immediate state
- disable non-essential canvas motion
- preserve all information and navigation

Do not simply apply:
* { animation: none !important }

Create intentional reduced-motion compositions.

==================================================
PERFORMANCE
==================================================

Treat performance as a design requirement.

Targets:
- Core Web Vitals in "good" territory where realistically testable
- no visible cumulative layout shift
- fast first meaningful content
- interaction remains responsive
- avoid animation-driven long tasks

Practical budgets:
- keep initial critical JS as small as architecture permits
- dynamically import WebGL / experimental components
- lazy-load below-fold video
- compress images
- prefer AVIF/WebP where appropriate
- avoid auto-playing multiple full-resolution videos
- preload only truly critical assets
- self-host or optimise fonts
- limit initial font weights
- cap canvas DPR
- avoid giant textures
- optimise 3D geometry/textures

If using Next.js:
- use next/image where appropriate
- use next/font where appropriate
- configure metadata
- generate Open Graph metadata/assets
- provide sitemap and robots configuration where suitable

==================================================
SEO
==================================================

Implement:
- useful page titles
- editable description
- canonical metadata if appropriate
- Open Graph metadata
- Twitter/social metadata
- semantic project headings
- crawlable project text
- sitemap
- robots
- structured metadata only if it accurately represents content

Never put important copy only inside canvas/WebGL.

==================================================
CONTENT MODEL
==================================================

Create a central editable content structure, for example:

portfolio.config.ts / data/projects.ts

Include fields like:

name
role
tagline
bio
location
email
availability
socials[]

projects[] {
  slug
  title
  year
  discipline
  summary
  role
  services[]
  heroMedia
  thumbnailMedia
  accent
  context
  approach
  outcome
  gallery[]
}

Keep placeholders explicit.

==================================================
CODE QUALITY
==================================================

Requirements:
- TypeScript with sensible types
- clean component architecture
- no giant 1000-line homepage component
- reusable animation utilities
- cleanup GSAP contexts / ScrollTriggers
- cleanup event listeners
- cleanup Three.js resources
- avoid duplicate RAF loops
- avoid hydration errors
- no console errors
- no dead dependencies
- no unnecessary global state
- comments only where implementation is genuinely non-obvious

Create a reusable motion/preferences hook or context.

==================================================
CLAUDE CODE WORKFLOW
==================================================

Work autonomously through the complete task.

Use this sequence:

PHASE A — AUDIT
- inspect repo
- understand existing system
- identify constraints
- list current dependencies

PHASE B — DESIGN SYSTEM
- define concept
- define grid
- type scale
- palette
- spacing
- motion tokens
- interaction states

PHASE C — STRUCTURE
- build semantic content/data architecture
- routes
- navigation
- project template

PHASE D — CORE VISUAL IMPLEMENTATION
- hero
- work sequence
- about
- contact
- project pages

PHASE E — MOTION
- hero choreography
- scroll scenes
- project interactions
- route transitions
- microinteractions
- reduced-motion equivalent

PHASE F — SIGNATURE VISUAL
- implement canvas/WebGL/SVG only after core site works
- progressively enhance rather than blocking content

PHASE G — RESPONSIVE + ACCESSIBILITY
- mobile compositions
- keyboard states
- focus management
- reduced motion
- touch interaction

PHASE H — PERFORMANCE
- lazy loading
- image optimisation
- font optimisation
- remove unnecessary JS
- canvas adaptive quality

PHASE I — VERIFY
Run all available:
- typecheck
- lint
- tests
- build

Fix all errors caused by the implementation.

==================================================
VISUAL QA
==================================================

If browser / Chrome / Playwright / screenshot capability is available:

1. Start the dev server.
2. Inspect the actual rendered website.
3. Capture/check screenshots at approximately:
   - 1440x900
   - 1280x800
   - 1024x768
   - 768x1024
   - 390x844
4. Check every major section visually.
5. Test project transitions.
6. Test menu.
7. Test back/forward navigation.
8. Test keyboard-only navigation.
9. Test reduced-motion mode.
10. Check console for errors.
11. Check mobile overflow.
12. Check clipped text.
13. Check sticky/pinned behaviour.
14. Check animation cleanup after navigation.
15. Iterate based on what you actually observe.

Do not declare completion after only compiling.

==================================================
ANTI-AI / ANTI-TEMPLATE RULES
==================================================

Explicitly avoid these common generated-portfolio clichés:

- giant purple/blue gradient blob
- centered hero with "Hi, I'm..."
- gradient-highlighted developer title
- floating glass cards
- bento grid everywhere
- card-with-icon feature sections
- skill percentage bars
- orbiting tech logos
- giant rotating 3D sphere
- particle field with no conceptual relationship
- glowing cursor blob
- excessive rounded pills
- every element animating on scroll
- identical project cards
- fake testimonials
- fake awards
- fake client logos
- fake metrics
- infinite marquee used as filler
- "crafting digital experiences" as meaningless generic copy
- random decorative stars/sparkles
- excessive blur
- page-wide glassmorphism
- giant "LET'S WORK TOGETHER" cliché finale

If an element looks like something an AI portfolio generator would automatically
produce, redesign it.

==================================================
QUALITY BAR
==================================================

Before finishing, ask:

Does this have a single identifiable visual concept?

Would someone remember the site after seeing it once?

Is the typography strong even if all motion is disabled?

Does every major animation have a reason?

Does mobile still feel designed?

Are project pages useful, not just decorative?

Is there a reduced-motion experience?

Is navigation obvious enough despite the experimental art direction?

Does it avoid copying any reference?

Does the implementation remain maintainable?

Does the site still work if WebGL fails?

Does it feel authored rather than assembled?

Iterate until the answer to all of these is yes.

==================================================
DELIVERABLES
==================================================

Implement everything directly in the repository.

When finished, provide:

1. Concise summary of the design concept.
2. Files/components created or substantially changed.
3. Technology choices and why they were used.
4. Where the user should replace placeholder portfolio content.
5. Commands to install/run/build.
6. Explanation of motion/reduced-motion behaviour.
7. Performance decisions.
8. Any optional assets the user may replace later.
9. Remaining limitations, if any.

Do not stop at wireframes.
Do not return only a proposal.
Do not leave major sections as TODO.
Do not invent personal data.
Build and verify the finished portfolio.
```

Claude Code is well suited to this kind of prompt because its documented agentic workflow explicitly supports repository inspection, multi-file editing, command execution and iterative verification; Anthropic also recommends putting persistent project conventions in `CLAUDE.md`, which would be useful for keeping the motion/accessibility/performance rules above intact during future iterations. citeturn597747search0turn597747search1turn597747search5

## Implementation and QA sequence

A useful first pass is to ask Claude Code to implement only the structure, typography, project content system and responsive layout before allowing it to add advanced animation. The second pass should add ScrollTrigger choreography and project transitions. The third should add the signature interactive visual. This prevents a common failure mode where an agent spends most of the implementation budget on animation before the underlying art direction is convincing. This phased strategy also aligns with Claude Code’s documented gather-context → act → verify loop. citeturn597747search1

After the initial implementation, the strongest follow-up prompt is:

> Review the portfolio you just built as if you were an Awwwards jury member and senior creative director. Do not redesign it randomly. Identify the five weakest visual or interaction decisions that make it feel generic, template-like, over-animated, technically rough or inconsistent with the Kinetic Editorial Observatory concept. Inspect the rendered website in the browser at desktop and mobile sizes if browser tooling is available. Then fix those weaknesses directly. Preserve accessibility, reduced-motion behaviour, navigation clarity and performance.

A second useful follow-up prompt is:

> Perform a motion-direction audit. Inventory every animation on the site with trigger, duration, easing, properties and purpose. Remove animations that do not communicate hierarchy, continuity, feedback or atmosphere. Consolidate timings/easings into the defined motion system. Fix animation conflicts, scroll-jank, duplicate RAF loops, route-transition cleanup and mobile-specific problems. Verify prefers-reduced-motion again.

A final engineering pass can use:

> Perform a production-readiness audit. Run typecheck, lint, tests and production build. Inspect browser console, responsive overflow, keyboard navigation, focus states, reduced motion, image sizing, font loading, route navigation and WebGL cleanup. Review initial JavaScript and large assets, dynamically import non-critical visual code, reduce excessive textures/video, and ensure important portfolio content remains semantic and crawlable. Do not sacrifice the visual concept; optimise the implementation intelligently.

That workflow preserves the key principle evident across the strongest references: **the goal is not maximum animation; it is maximum authorship**. The interaction, typography, project storytelling and technical implementation should feel like one designed system rather than a collection of fashionable web effects. citeturn132749search0turn132749search4turn132749search5turn632655search5