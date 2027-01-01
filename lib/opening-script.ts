/** Centre x and y in px, turn in radians, cap height in px. */
type Frame = [x: number, y: number, turn: number, size: number];
/** One stroke in cap heights from the frame's centre. `lean` is how far its foot sits to the right of its head. */
type Stroke = [x: number, y: number, lean: number, width: number, height: number];

/**
 * Plays the opening. Serialised into the page by components/Opening.tsx, so it
 * cannot use anything defined outside itself.
 *
 * It only ever holds back the hero's entrance. Nothing covers the page, and
 * every way out, including an error, goes through `leave`.
 */
export function playOpening(event: string, limit: number, face: string) {
  const layer = document.querySelector<HTMLElement>("[data-opening-layer]")!;
  const field = layer.nextElementSibling!;
  const began = performance.now();
  /** The page was already up when this script ran, and the hero is about to enter, or has. */
  const late = () => performance.getEntriesByType("paint").some((paint) => began - paint.startTime > 200);
  try {
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (
      location.pathname !== "/" ||
      location.hash ||
      visit?.type !== "navigate" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem("opened") ||
      late()
    ) return;
    sessionStorage.setItem("opened", "1");
  } catch {
    return; // No storage means no way to play it only once.
  }

  let open = true;
  const listening = new AbortController();
  const stage = (name?: string) => {
    if (name) layer.dataset.opening = name;
    else delete layer.dataset.opening;
    dispatchEvent(new Event(event));
  };
  const leave = () => {
    if (!open) return;
    open = false;
    listening.abort();
    stage();
  };
  // Set before anything is held back, so nothing below can leave the page waiting.
  let deadline = setTimeout(leave, limit);
  for (const name of ["scroll", "keydown", "pointerdown"]) {
    addEventListener(name, leave, { passive: true, signal: listening.signal });
  }
  // Phones fire this while loading and when their toolbars move, so check the width.
  let width = 0;
  addEventListener("resize", () => void (width && width !== layer.clientWidth && leave()), { signal: listening.signal });
  stage("hold");

  const guard = (run: () => void) => () => {
    if (!open) return;
    try {
      run();
    } catch {
      leave();
    }
  };

  // Progress: the three things the hero needs. The stylesheets and the page itself
  // are in by now, because this script waits for both.
  let step = 2;
  let shown = 0;
  const show = () => {
    if (!shown) return;
    shown = performance.now();
    layer.style.setProperty("--step", `${step}`);
  };
  const ready = document.fonts
    .load(face, "VA")
    .catch(() => {})
    .then(() => {
      step = 3;
      show();
    });

  // Two strokes for the V, two for the A, and the progress line that becomes its crossbar.
  const parts = Array.from(layer.querySelectorAll<HTMLElement>("i"));
  const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
  const mix = <T extends number[]>(from: T, to: T, t: number) => from.map((n, i) => n + (to[i] - n) * t) as T;

  /** Sampled up front into transforms, so the compositor can play it while the page hydrates. */
  const move = (part: HTMLElement, from: Frame, to: Frame, stroke: (t: number) => Stroke, timing: KeyframeAnimationOptions, fade = 1) => {
    const { offsetTop, offsetWidth, offsetHeight } = part;
    const keyframes = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const [cx, cy, turn, size] = mix(from, to, ease(t));
      const [x, y, lean, width, height] = stroke(t);
      const cos = Math.cos(turn) * size;
      const sin = Math.sin(turn) * size;
      const matrix = [
        (cos * width) / offsetWidth,
        (sin * width) / offsetWidth,
        (cos * lean - sin * height) / offsetHeight,
        (sin * lean + cos * height) / offsetHeight,
        cx + cos * x - sin * y,
        cy + sin * x + cos * y - offsetTop,
      ];
      return { transform: `matrix(${matrix.map((n) => n.toFixed(5))})`, opacity: fade + (1 - fade) * ease(t) };
    });
    return part.animate(keyframes, { fill: "forwards", ...timing });
  };

  let home: Frame[] = [];
  let woven: Stroke[] = [];
  const BAR = 0.232; // height of the crossbar of the A, below its centre

  /** The four middle grid lines lean into V and A. */
  const weave = () => {
    width = layer.clientWidth;
    const height = layer.clientHeight;
    const lines = Array.from(field.querySelectorAll("[data-line]"), (line) => line.getBoundingClientRect())
      .filter((box) => box.height)
      .map((box) => box.left);
    const first = (lines.length - 4) / 2;
    const middle = lines.slice(first, first + 4);
    const pitch = middle[1] - middle[0];
    // With only four lines the first letter would start off screen.
    const shift = first ? 0 : pitch / 2;
    const tall = height > width;
    const size = Math.min(height * (tall ? 0.34 : 0.4), pitch * 3);
    // Clear of the notes above it and the percentage below.
    const y = tall ? height * 0.45 : 56 + (height - 56) * 0.32;
    home = [0, 2].map((i) => [(middle[i] + middle[i + 1]) / 2 + shift, y, 0, size]);
    const reach = pitch / size;
    const line = 3 / size;
    woven = [
      [-reach, -0.5, reach, line, 1],
      [reach - line, -0.5, -reach, line, 1],
      [-line, -0.5, line - reach, line, 1],
      [0, -0.5, reach - line, line, 1],
    ];
    layer.style.setProperty("--bar", `${y + BAR * size}px`);

    const delay = 170; // as in SignalField.module.css, where the borrowed lines leave the grid
    const strokes = middle.map((x, i) => {
      const frame = home[i >> 1];
      const string: Stroke = [(x - 0.5 - frame[0]) / size, -y / size, 0, 1 / size, height / size];
      return move(parts[i], frame, frame, (t) => mix(string, woven[i], ease(t)), { duration: 270, delay }, 0.17);
    });
    // The browser starts these with the first frame it gets on screen, which can be
    // long after this on a cold start. Everything is timed from there.
    return strokes[0].ready
      .then(
        guard(() => {
          clearTimeout(deadline);
          deadline = setTimeout(leave, limit);
        }),
      )
      .then(() => Promise.all(strokes.map((stroke) => stroke.finished)));
  };

  /** Where a letter of the hero sits. `gx` and `gy` are the glyph's centre from its origin, in em. */
  const target = (letter: HTMLElement, gx: number, gy: number, upright: boolean): Frame => {
    const range = document.createRange();
    range.selectNodeContents(letter);
    const box = range.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(letter).fontSize);
    const size = em * 0.688;
    // The box is the font's ascent (0.878em) plus its descent, and for now the
    // letter waits 108% of its own height outside its mask.
    return upright
      ? [box.left - 1.08 * letter.offsetWidth + (0.878 - gy) * em, box.bottom - gx * em, -Math.PI / 2, size]
      : [box.left + gx * em, box.top - 1.08 * letter.offsetHeight + (0.878 - gy) * em, 0, size];
  };

  const launch = () => {
    const v = document.querySelector<HTMLElement>("[data-letter]");
    const a = document.querySelector<HTMLElement>("[data-initial] > span");
    if (!v || !a || !document.fonts.check(face, "VA")) return leave();
    clearTimeout(deadline);
    deadline = setTimeout(leave, 2000);

    // Portrait screens run the name upwards, in a narrower cut. The strokes are
    // measured from the outlines of Archivo 800 at 72%, 62% and 125% width.
    const upright = getComputedStyle(v).writingMode !== "horizontal-tb";
    const frames = [target(v, upright ? 0.236 : 0.2695, 0.344, upright), target(a, 0.4665, 0.344, false)];
    const glyph: Stroke[] = [
      ...((upright
        ? [[-0.336, -0.5, 0.185, 0.233, 1], [0.109, -0.5, -0.134, 0.227, 1]]
        : [[-0.382, -0.5, 0.231, 0.246, 1], [0.145, -0.5, -0.183, 0.237, 1]]) as Stroke[]),
      [-0.165, -0.5, -0.491, 0.305, 1],
      [-0.137, -0.5, 0.472, 0.321, 1],
    ];
    const bar = parts[4];
    const drawn = new DOMMatrix(getComputedStyle(bar).transform).a * bar.offsetWidth;
    const [centre, , , size] = home[1];
    /** Middle of a leg of the A, level with the crossbar. */
    const leg = (i: number, t: number) => {
      const [x, , lean, width] = mix(woven[i], glyph[i], ease(t));
      return x + lean * (0.5 + BAR) + width / 2;
    };

    // If the 100 has only just come up, it gets a beat before the strokes need its place.
    step = 4;
    setTimeout(guard(show), Math.max(0, 120 - (performance.now() - shown)));
    stage("launch");
    const flight = [
      ...woven.map((stroke, i) =>
        move(parts[i], home[i >> 1], frames[i >> 1], (t) => mix(stroke, glyph[i], ease(t)), { duration: i < 2 ? 460 : 540 }),
      ),
      // Draws in to the legs by halfway, then thickens with them.
      move(
        bar,
        home[1],
        frames[1],
        (t) => {
          const [left, right] = mix([-centre / size, (drawn - centre) / size], [leg(2, t), leg(3, t)], ease(Math.min(1, t * 2)));
          const [y, height] = mix([BAR, 2 / size], [0.124, 0.217], ease(t));
          return [left, y, 0, right - left, height];
        },
        { duration: 540 },
      ),
    ];
    // One clock for all five, or the strokes of a letter can drift apart under load.
    for (const part of flight) part.startTime = document.timeline.currentTime;
    Promise.all(flight.map((part) => part.finished)).then(
      guard(() => {
        stage("land");
        // By now every entrance in the hero has finished.
        setTimeout(leave, 700);
      }),
      leave,
    );
  };

  requestAnimationFrame(
    guard(() => {
      // Chrome can be behind with the news. Nothing has been drawn since "hold", so it never shows.
      if (late()) return leave();
      void getComputedStyle(parts[4]).transform; // Commit the empty state, so the first step rolls in.
      const formed = weave();
      shown = 1;
      show();
      Promise.all([ready, formed]).then(guard(launch), leave);
    }),
  );
}
