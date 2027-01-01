/**
 * Draws the cut-out portrait. Everything here is light, ink and placement. With
 * `colour` at 1 and the pointer still, the output is the photograph itself plus
 * a soft edge light.
 */

/** Columns and rows of the pointer's distortion field. */
const COLS = 30;
const ROWS = 38;
/** Centre and half-size of the face, as fractions of the picture. */
const FACE = { x: 0.5, y: 0.335, w: 0.2, h: 0.21 };

const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D photo, push;  // photo has premultiplied alpha
uniform vec2 size;      // canvas, in device pixels
uniform float dot_;     // pitch of the dot screen, in device pixels
uniform float enter;    // 0..1, strips opening
uniform float colour;   // 0..1, print turning into the photograph
uniform vec2 light;     // where the rim light is, in photo space
uniform vec2 lean;      // parallax, in photo space
uniform float seed;
out vec4 result;

const vec3 CHARCOAL = vec3(.063, .067, .075);
const vec3 PAPER = vec3(.953, .945, .914);
const vec3 LIME = vec3(.82, 1., .341);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 straight(vec4 c) { return c.rgb / max(c.a, .004); }

// Black and white with deep shadows and protected skin tones.
float grade(vec3 c, float y) {
  float l = dot(c, vec3(.42, .46, .12));
  l = pow(l, .74);
  l = mix(l, l * l * (3. - 2. * l), .6);
  return l * mix(1., .7, smoothstep(.6, 1.05, y));
}

// Soft silhouette from the smaller mip levels of the alpha, blurred past their grid.
float soft(vec2 uv, float lod, float r) {
  vec2 o = r / vec2(720., 900.);
  lod += log2(float(textureSize(photo, 0).x) / 720.);
  return (textureLod(photo, uv + o * vec2(1., .4), lod).a + textureLod(photo, uv + o * vec2(-.4, 1.), lod).a
        + textureLod(photo, uv - o * vec2(1., .4), lod).a + textureLod(photo, uv - o * vec2(-.4, 1.), lod).a) * .25;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = px / size;

  // Strips, alternately from the top and the bottom.
  float strip = floor(uv.x * 7.);
  float s = clamp(enter * 1.7 - strip * .1, 0., 1.);
  s = 1. - pow(1. - s, 3.);
  float from = mod(strip, 2.) < 1. ? uv.y : 1. - uv.y;
  float open = step(from, s);
  if (open < .5) { result = vec4(0.); return; }

  // Blocks the pointer has dragged aside. Strong pushes also flatten a block.
  vec2 grid = vec2(${COLS}., ${ROWS}.);
  vec2 block = (floor(uv * grid) + .5) / grid;
  vec2 drag = (textureLod(push, block, 0.).rg - 128. / 255.) * .2;
  drag *= step(.0011, length(drag));
  float pull = clamp(length(drag) * 14., 0., .6);
  vec2 at = mix(uv, block, pull * .5) - drag;
  vec2 here = at - lean;
  // Sleeves run off the sides of the file; do not smear them past its edge.
  float inside = step(0., here.x) * step(here.x, 1.);
  vec4 raw = texture(photo, here) * inside;
  float a = raw.a;

  // The dot screen. Each dot is one sample of the picture.
  vec2 cell = (floor(px / dot_) + .5) * dot_;
  float d = length(px - cell) / dot_;
  float aa = .9 / dot_;
  vec2 cellUv = cell / size + (here - uv);
  float lod = log2(max(1., dot_ * float(textureSize(photo, 0).x) / size.x)) - .5;
  float fine = grade(straight(raw), uv.y);
  float coarse = grade(straight(textureLod(photo, cellUv, lod)), uv.y);

  // Rim light: only where the outline turns toward the lamp.
  vec2 e = vec2(.014, .0112);
  float mid = soft(here, 4., 10.);
  vec2 normal = vec2(soft(here - vec2(e.x, 0.), 4., 10.) - soft(here + vec2(e.x, 0.), 4., 10.),
                     soft(here - vec2(0., e.y), 4., 10.) - soft(here + vec2(0., e.y), 4., 10.));
  vec2 ray = (light - uv) * vec2(.8, 1.);
  float facing = dot(normalize(normal + 1e-5), normalize(ray + 1e-5));
  float band = pow(clamp((1. - mid) * 2.1, 0., 1.), 1.35) * a;
  float reach = 1. / (1. + dot(ray, ray) * 1.6);
  float texture_ = .45 + 1.1 * fine;
  float rim = min(1., band * smoothstep(.0, .9, facing) * reach * texture_ * 1.35);
  float fill = band * smoothstep(.2, 1., -facing) * .2 * texture_;
  // The lamp stands behind the shoulder, so the side near it falls into light
  // shade and the lime edge reads against it. A much softer silhouette stands in
  // for the roundness of the head. Kept gentle: both eyes must stay clear.
  vec2 w = vec2(.07, .056);
  vec2 round_ = vec2(soft(here - vec2(w.x, 0.), 6., 44.) - soft(here + vec2(w.x, 0.), 6., 44.),
                     soft(here - vec2(0., w.y), 6., 44.) - soft(here + vec2(0., w.y), 6., 44.));
  float turned = dot(-round_, normalize(ray + 1e-5));
  float key = clamp(.9 + turned * .75, .62, 1.04) + .12 * exp(-dot(ray, ray) * 7.);

  // Print: dots of paper on charcoal, over a trace of the continuous tone.
  float tone = max(coarse * key + fill, rim * .85);
  float ink = smoothstep(aa, -aa, d - sqrt(clamp(tone, 0., 1.)) * .66);
  float smoothTone = fine * key + fill;
  float halftone = mix(.68, .42, smoothstep(.0, .45, enter * .3 + colour));
  float value = mix(smoothTone, ink * (.5 + .5 * tone), halftone);
  value += (hash(px + seed) - .5) * .07 * (1. - value);
  vec3 print_ = mix(CHARCOAL, PAPER, clamp(value, 0., 1.));
  print_ = mix(print_, LIME * (.55 + .6 * max(fine, .3)) * mix(1., ink, halftone * .6), rim);
  vec4 mono = vec4(clamp(print_, 0., 1.) * a, a);

  // Colour arrives dot by dot, from the bottom up. The edge light stays on,
  // softer, so dark clothes keep an outline against the dark page.
  float front = colour * 1.5 - (1. - cell.y / size.y) - hash(floor(px / dot_)) * .25;
  float grown = clamp(front / .25, 0., 1.);
  float photographed = grown >= 1. ? 1. : smoothstep(aa, -aa, d - grown * .78) * step(.001, grown);
  // Mostly kept off skin, which lime light would turn green.
  vec3 own = straight(raw);
  float skin = smoothstep(.1, .3, own.r - own.b);
  vec4 natural = vec4(mix(raw.rgb, LIME * a * (.45 + .6 * max(fine, .3)), rim * .7 * (1. - .85 * skin)), a);
  result = mix(mono, natural, photographed);

  // Loose dots lift off around the person as the front goes by.
  float dust = sin(grown * 3.1416) * smoothstep(.02, .5, soft(cellUv, 7., 80.)) * hash(floor(px / dot_) + 7.);
  float speck = smoothstep(aa, -aa, d - dust * .46) * step(.03, dust) * (1. - result.a);
  result += vec4(PAPER, 1.) * speck * .8;
}`;

export type PortraitState = {
  enter: number;
  colour: number;
  light: [number, number];
  lean: [number, number];
  seed: number;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export type Picture = NonNullable<Awaited<ReturnType<typeof createPortrait>>>;

/** Gives null when WebGL 2 is missing; the plain photograph stays in place then. */
export async function createPortrait(canvas: HTMLCanvasElement, photo: TexImageSource) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  // Asking for the result while the driver still compiles would freeze the page.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((resolve) => setTimeout(resolve, 20));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const texture = (unit: number, name: string, filter: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? filter : gl.LINEAR);
    gl.uniform1i(uniform(name), unit);
  };
  texture(0, "photo", gl.LINEAR_MIPMAP_LINEAR);
  // Premultiplied, so smaller mip levels do not pick up colour from clear pixels.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  texture(1, "push", gl.NEAREST);

  const field = new Float32Array(COLS * ROWS * 2);
  const bytes = new Uint8Array(COLS * ROWS * 4);
  const at = Object.fromEntries(["size", "dot_", "enter", "colour", "light", "lean", "seed"].map((n) => [n, uniform(n)]));

  return {
    /** Drags the blocks around a point, in fractions of the picture. The face barely moves. */
    push(x: number, y: number, dx: number, dy: number) {
      for (let row = 0; row < ROWS; row++)
        for (let col = 0; col < COLS; col++) {
          const distance = ((col + 0.5) / COLS - x) ** 2 + (((row + 0.5) / ROWS - y) * 1.25) ** 2;
          const face = (((col + 0.5) / COLS - FACE.x) / FACE.w) ** 2 + (((row + 0.5) / ROWS - FACE.y) / FACE.h) ** 2;
          const weight = Math.exp(-distance / 0.006) * (1 - 0.88 * Math.exp(-(face ** 3)));
          if (weight < 0.02) continue;
          const i = (row * COLS + col) * 2;
          field[i] = Math.max(-0.085, Math.min(0.085, field[i] + dx * weight));
          field[i + 1] = Math.max(-0.085, Math.min(0.085, field[i + 1] + dy * weight));
        }
    },
    /** Lets the blocks slide home. Returns false once every one is back. */
    relax(frames: number) {
      const keep = 0.925 ** frames;
      let moving = false;
      for (let i = 0; i < field.length; i++) {
        field[i] *= keep;
        if (Math.abs(field[i]) < 0.0006) field[i] = 0;
        else moving = true;
      }
      return moving;
    },
    draw(state: PortraitState, pitch: number) {
      for (let i = 0; i < COLS * ROWS; i++) {
        bytes[i * 4] = Math.round(128 + (field[i * 2] / 0.2) * 255);
        bytes[i * 4 + 1] = Math.round(128 + (field[i * 2 + 1] / 0.2) * 255);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.uniform2f(at.size, canvas.width, canvas.height);
      gl.uniform1f(at.dot_, pitch);
      gl.uniform1f(at.enter, state.enter);
      gl.uniform1f(at.colour, state.colour);
      gl.uniform2f(at.light, ...state.light);
      gl.uniform2f(at.lean, ...state.lean);
      gl.uniform1f(at.seed, state.seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
