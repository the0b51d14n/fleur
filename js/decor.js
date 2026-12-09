// ================= gypsophile, ruban, stries =================

function gyp(B, out, g) {
  const tip = add(B, sc(out, 0.25));
  line3(B, add(B, sc(out, 0.12), rvec(0.03)), tip, [0.4, 0.55, 0.3], 0.002, 40, g);
  for (let j = 0; j < 12; j++) {
    const fc = add(tip, sc(out, rnd(0, 0.1)), rvec(0.06));
    seg(HAIR, tip, fc, [0.5, 0.65, 0.4], 0.3, [0.6, 0.7, 0.5], 0.3, g);
    for (let k = 0; k < 28; k++) {
      const nn = norm(rvec(1));
      const p = add(fc, sc(nn, 0.014 * Math.cbrt(rand())));
      put(PTS, p, sc(k < 3 ? [0.85, 0.9, 0.7] : [1, 0.98, 0.97], shade(nn)), 1, g);
    }
    if (rand() < 0.5) seg(HAIR, fc, add(fc, rvec(0.02)), [1, 1, 1], 0.35, [1, 1, 1], 0, g);
  }
}

function ribbon(G, g) {
  const base = [1.0, 0.8, 0.87], sheen = [1, 0.96, 0.98];
  // bande autour des tiges
  for (let k = 0; k < 5000; k++) {
    const th = rand() * TAU, y = rnd(-0.07, 0.07);
    const n = [Math.cos(th), 0, Math.sin(th)];
    const p = add(G, [Math.cos(th) * 0.17, y, Math.sin(th) * 0.17]);
    const col = mix3(base, sheen, Math.pow(Math.max(0, Math.cos(th * 2 + 0.6)), 6));
    put(PTS, p, sc(col, shade(n)), 1, g);
  }
  const front = add(G, [0, 0, 0.18]);
  // boucles du noeud
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 4500; k++) {
      const t = rand(), w = rnd(-1, 1);
      const x = sd * 0.34 * Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(Math.PI * t));
      const y = 0.11 * Math.sin(TAU * t) + w * 0.05 * Math.cos(Math.PI * t * 0.5);
      const z = 0.05 * Math.sin(Math.PI * t) + w * 0.035;
      const p = add(front, [x, y, z]);
      const n = norm([0.2 * sd * Math.cos(Math.PI * t), Math.cos(TAU * t), 1]);
      const col = mix3(base, sheen, Math.pow(Math.abs(Math.sin(TAU * t + w)), 8));
      put(PTS, p, sc(col, shade(n)), 1, g);
      if (Math.abs(w) > 0.92 && rand() < 0.2) seg(HAIR, p, add(p, rvec(0.012)), [1, 0.9, 0.95], 0.35, [1, 1, 1], 0, g);
    }
    // pans qui tombent
    for (let k = 0; k < 3500; k++) {
      const t = rand(), w = rnd(-1, 1);
      const p = add(front, [sd * (0.04 + 0.2 * t) + w * 0.045, -0.75 * t, 0.06 * Math.sin(5 * t + sd) + w * 0.01]);
      const n = norm([0.3 * Math.cos(5 * t), 0.2, 1]);
      const col = mix3(base, sheen, Math.pow(Math.abs(Math.sin(6 * t + w)), 8));
      put(PTS, p, sc(col, shade(n)), 1, clamp(g + t * 0.1));
    }
  }
  // noeud central
  for (let k = 0; k < 900; k++) {
    const nn = norm(rvec(1));
    put(PTS, add(front, [nn[0] * 0.06, nn[1] * 0.05, nn[2] * 0.04]), sc(base, shade(nn)), 1, g);
  }
}

// stries lumineuses reliant des points de surface des petales
function connect(n) {
  for (let i = 0; i < n; i++) {
    const [a, sa] = SURF[(rand() * SURF.length) | 0];
    for (let tr = 0; tr < 40; tr++) {
      const [b, sb] = SURF[(rand() * SURF.length) | 0];
      const dx = Math.abs(a[0] - b[0]);
      if (Math.abs(a[1] - b[1]) < 0.03 && dx > 0.3 && dx < 1.6) {
        seg(CONN, a, b, [1, 0.92, 0.96], rnd(0.04, 0.1), [1, 0.9, 0.95], 0.01, clamp(Math.max(sa, sb) + 0.1));
        break;
      }
    }
  }
}
