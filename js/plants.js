// ================= tiges & feuilles =================

// courbe de Bézier quadratique : trait + nuage de points
function line3(a, m, b, col, thick, n, g) {
  let prev = null;
  for (let i = 0; i <= 40; i++) {
    const q = bez(a, m, b, i / 40);
    if (prev) seg(HAIR, prev, q, col, 0.35, col, 0.35, g);
    prev = q;
  }
  for (let k = 0; k < n; k++) {
    const q = add(bez(a, m, b, rand()), rvec(thick));
    put(PTS, q, sc(col, rnd(0.6, 1.05)), 1, g);
  }
}

// feuille générique (aussi utilisée pour les sépales)
function blade(B, D, up, L, W, cnt, g, o) {
  D = norm(D);
  const S = norm(cross(up, D)), N = cross(D, S);
  for (let k = 0; k < cnt; k++) {
    const u = rand();
    const v = rand() < 0.15 ? sgn() * rnd(0.92, 1) : rand() * 2 - 1;
    let w = W * Math.pow(Math.sin(Math.PI * Math.pow(u, o.shape)), 0.85);
    if (o.serr) w *= 1 - 0.13 * ((u * o.serr) % 1);
    const p = add(B, sc(D, u * L), sc(N, o.bend * L * u * u + 0.2 * W * v * v), sc(S, v * w));
    let col = mix3(o.dark, o.light, smooth(0.1, 0, Math.abs(v)) * 0.8);
    col = mix3(col, o.light, (rand() * 0.25));
    const s = clamp(g + u * 0.2);
    put(PTS, p, sc(col, shade(N)), 1, s);
    if (o.hair && Math.abs(v) > 0.92 && rand() < 0.35) {
      const dir = norm(add(sc(S, Math.sign(v)), sc(D, rnd(-0.2, 0.6)), sc(N, gauss() * 0.3)));
      seg(HAIR, p, add(p, sc(dir, rnd(0.006, 0.02))), o.hair, 0.35, o.hair, 0, s);
    }
  }
}

const LEAF = { shape: 0.95, serr: 14, bend: -0.12, dark: [0.06, 0.2, 0.06], light: [0.25, 0.45, 0.15], hair: [0.6, 0.9, 0.55] };

// feuille composée de rosier (2 paires de folioles + terminale)
function roseLeaf(B, D, up, size, g) {
  D = norm(D);
  const S = norm(cross(up, D));
  const tip = add(B, sc(D, size * 0.6));
  line3(B, add(B, sc(D, size * 0.3), sc(up, size * 0.04)), tip, [0.22, 0.38, 0.12], 0.003, 250, g);
  for (const [tt, sz] of [[0.25, 0.8], [0.6, 0.95]]) {
    const at = add(B, sc(D, size * 0.6 * tt));
    for (const sd of [-1, 1]) {
      const dir = norm(add(sc(D, 0.55), sc(S, sd)));
      blade(at, dir, up, size * 0.34 * sz, size * 0.1 * sz, 850, g, LEAF);
    }
  }
  blade(tip, D, up, size * 0.42, size * 0.12, 1100, g, LEAF);
}
