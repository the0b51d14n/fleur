// ================= math & aléatoire =================
const TAU = Math.PI * 2;

// générateur pseudo-aléatoire déterministe (LCG)
let _s = 1;
const seed = n => { _s = n >>> 0; };
function rand() { _s = (_s * 1664525 + 1013904223) >>> 0; return _s / 4294967296; }
const rnd = (a, b) => a + rand() * (b - a);
const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(TAU * rand());
const sgn = () => (rand() < 0.5 ? -1 : 1);
const rvec = s => [gauss() * s, gauss() * s, gauss() * s];

// scalaires
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

// vecteurs 3D
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const add = (...v) => v.reduce((r, x) => [r[0] + x[0], r[1] + x[1], r[2] + x[2]]);
const sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bez = (a, b, c, t) => add(sc(a, (1 - t) * (1 - t)), sc(b, 2 * (1 - t) * t), sc(c, t * t));

// éclairage
const LIGHT = norm([-0.35, 0.6, 0.75]);
const shade = n => 0.35 + 0.65 * Math.abs(dot(n, LIGHT));

// repère orthonormé autour d'un axe
function frame(axis) {
  const Z = norm(axis);
  let X = cross([0, 1, 0], Z);
  if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
  X = norm(X);
  return { X, Y: cross(Z, X), Z };
}
