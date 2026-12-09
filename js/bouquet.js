// ================= composition du bouquet =================

const STEM_COLOR = [0.18, 0.38, 0.12];

// [x, y, z, taille]
const ROSES = [
  [0.0, 0.3, 0.45, 0.48],
  [-0.78, 0.5, 0.12, 0.44], [0.8, 0.52, 0.08, 0.45],
  [-0.48, -0.32, 0.42, 0.44], [0.52, -0.28, 0.45, 0.46],
  [-1.12, -0.22, -0.12, 0.4], [1.12, -0.18, -0.15, 0.41],
  [0.0, 1.0, -0.2, 0.42], [0.02, -0.82, 0.32, 0.4],
];
const BUDS = [[-0.55, 1.12, -0.3], [0.72, 1.08, -0.35], [1.4, 0.4, -0.45], [-1.4, 0.45, -0.45]];

// génère toute la géométrie pour une graine donnée, puis l'envoie au GPU
function build(n) {
  seed(n);
  resetBuffers();
  const G = [0, -1.95, -0.35];      // point de serrage (ruban)
  const focus = [0, -1.1, -1.7];    // point vers lequel convergent les tiges

  ROSES.forEach(([x, y, z, L], i) => {
    const C = [x + rnd(-0.04, 0.04), y + rnd(-0.04, 0.04), z];
    const axis = add(norm(add(C, sc(focus, -1))), rvec(0.08));
    rose(C, axis, L, clamp(i * 0.04), 1);
    const back = add(C, sc(norm(axis), -0.2 * L));
    line3(back, add(back, sc(norm(axis), -0.6)), G, STEM_COLOR, 0.012, 900, 0);
  });

  for (const b of BUDS) {
    const axis = add(norm(add(b, sc(focus, -1))), rvec(0.1));
    rose(b, axis, 0.3, 0.35, 0.2);
    line3(add(b, sc(norm(axis), -0.1)), add(b, sc(norm(axis), -0.5)), G, STEM_COLOR, 0.01, 700, 0.2);
  }

  // feuilles autour du bouquet
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * TAU + rnd(-0.15, 0.15);
    const B = [Math.cos(a) * 0.92, -0.15 + Math.sin(a) * 0.88, -0.5 + rnd(-0.1, 0.1)];
    const D = [Math.cos(a), Math.sin(a) * 0.9, rnd(0.05, 0.35)];
    roseLeaf(B, D, [0, 0, 1], rnd(0.65, 0.85), 0.25);
  }

  // gypsophile entre les roses
  for (let i = 0; i < 34; i++) {
    const a = rand() * TAU, rr = rnd(0.55, 1.25);
    const B = [Math.cos(a) * rr, -0.1 + Math.sin(a) * rr * 0.95, rnd(-0.2, 0.25)];
    const out = norm(add(B, sc(focus, -1)));
    gyp(B, out, 0.4 + rand() * 0.15);
  }

  // faisceau de tiges sous le ruban
  for (let i = 0; i < 14; i++) {
    const a = add(G, [rnd(-0.1, 0.1), 0, rnd(-0.1, 0.1)]);
    const b = [rnd(-0.28, 0.28), -3.0, -0.35 + rnd(-0.15, 0.15)];
    line3(a, mix3(a, b, 0.5), b, STEM_COLOR, 0.01, 500, 0);
  }

  ribbon(G, 0.5);
  connect(1800);
  upload();
}
