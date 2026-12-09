// ================= rose =================

const PALETTES = [
  [[1.0, 0.36, 0.6], [1.0, 0.5, 0.7], [0.85, 0.1, 0.38]],     // rose vif
  [[1.0, 0.55, 0.72], [1.0, 0.66, 0.8], [0.9, 0.25, 0.5]],    // rose poudre
  [[0.95, 0.24, 0.52], [1.0, 0.38, 0.62], [0.75, 0.05, 0.3]], // fuchsia doux
];

// t: 0 = petale du coeur, 1 = petale exterieur ; open: 1 = rose epanouie, ~0.2 = bouton
function rosePetal(C, F, ang, t, Lr, g, open, palette) {
  const to = t * open;
  const L = Lr * (0.45 + 0.68 * t) * (open < 0.5 ? 0.8 : 1);
  const p0 = 1.5 - 0.62 * to;
  const kOpen = 0.12 + 1.05 * Math.pow(to, 1.4);
  const curl = (0.3 + 2.3 * to) * (open < 0.5 ? 0.35 : 1);
  const hw = (1.3 - 0.52 * t) * (open < 0.5 ? 1.15 : 1);
  const r0 = Lr * (0.02 + 0.08 * t), h0 = -Lr * 0.14 * t;

  // profil (rayon, hauteur, angle) le long du petale
  const NS = 48, PR = [], PH = [], PA = [];
  let r = r0, h = h0;
  for (let i = 0; i <= NS; i++) {
    const u = i / NS;
    const phi = p0 - kOpen * u - curl * Math.pow(Math.max(0, u - 0.6) / 0.4, 2) * 0.9;
    PR.push(r); PH.push(h); PA.push(phi);
    r += Math.cos(phi) * L / NS; h += Math.sin(phi) * L / NS;
  }

  const base = mix3(palette[0], palette[1], rand());
  const deep = palette[2];
  const ph0 = rand() * 10;
  const cnt = Math.round((1000 + 4300 * t) * (open < 0.5 ? 0.6 : 1));

  for (let k = 0; k < cnt; k++) {
    const v = rand() < 0.14 ? sgn() * rnd(0.9, 1) : rand() * 2 - 1;
    const u = rand() < 0.18 ? rnd(0.92, 1) : Math.sqrt(rand());
    const ue = u * (0.8 + 0.2 * Math.sqrt(1 - v * v));
    const f = ue * NS, i = Math.min(NS - 1, f | 0), ft = f - i;
    const pr = lerp(PR[i], PR[i + 1], ft), ph = lerp(PH[i], PH[i + 1], ft), pa = lerp(PA[i], PA[i + 1], ft);

    const w = 0.35 + 0.65 * smooth(0, 0.55, ue);
    const th = ang + v * hw * w;
    const rad = add(sc(F.X, Math.cos(th)), sc(F.Y, Math.sin(th)));
    const side = add(sc(F.X, -Math.sin(th)), sc(F.Y, Math.cos(th)));
    const flare = Math.pow(Math.abs(v), 3) * smooth(0.5, 1, ue) * to * 0.14 * Lr;
    const ripple = 0.012 * Lr * Math.sin(v * 9 + ph0) * ue;
    const p = add(C, sc(rad, pr + flare + ripple), sc(F.Z, ph));
    const n = norm(add(sc(rad, Math.sin(pa)), sc(F.Z, -Math.cos(pa))));
    const T = norm(add(sc(rad, Math.cos(pa)), sc(F.Z, Math.sin(pa))));

    let col = mix3(base, deep, (1 - t) * 0.55);
    col = mix3(col, [1, 0.88, 0.82], smooth(0.3, 0, ue) * 0.45);      // base plus pale
    col = mix3(col, [1, 0.8, 0.88], smooth(0.75, 1, ue) * 0.35);       // bord eclairci
    const occl = (0.5 + 0.5 * Math.pow(t, 0.7)) * (0.6 + 0.4 * smooth(0, 0.7, ue));
    const s = clamp(g + ue * 0.35 + rand() * 0.04);
    put(PTS, p, sc(col, shade(n) * occl), 1, s);

    if (t > 0.45 && rand() < 0.01) SURF.push([p, s]);

    // liseré duveteux
    const sideEdge = smooth(0.88, 1, Math.abs(v)) * smooth(0.3, 0.8, ue);
    const topEdge = smooth(0.94, 1, u);
    const e = Math.max(sideEdge, topEdge);
    if (rand() < e * 0.55) {
      const dir = norm(add(sc(T, topEdge > sideEdge ? 1 : 0.3), sc(side, Math.sign(v) * sideEdge), sc(n, gauss() * 0.45)));
      const len = rnd(0.008, 0.032) * (0.5 + 0.5 * t);
      seg(HAIR, p, add(p, sc(dir, len)), [1, 0.86, 0.92], 0.5 * occl + 0.1, [1, 0.8, 0.9], 0, s);
    }
    if (rand() < 0.02) seg(HAIR, p, add(p, sc(n, rnd(0.004, 0.012))), [1, 0.9, 0.95], 0.15, [1, 1, 1], 0, s);
  }
}

// rose complete : petales + receptacle + sepales
function rose(C, axis, Lr, g, open) {
  const F = frame(axis), rot = rand() * TAU;
  const n = open < 0.5 ? 9 : 26;
  const pal = PALETTES[(rand() * PALETTES.length) | 0];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    rosePetal(C, F, rot + k * 2.39996 + rnd(-0.1, 0.1), t, Lr, clamp(g + t * 0.25), open, pal);
  }
  // receptacle
  const rc = add(C, sc(F.Z, -0.16 * Lr));
  for (let k = 0; k < 500; k++) {
    const nn = norm(rvec(1));
    put(PTS, add(rc, sc(nn, 0.13 * Lr * Math.cbrt(rand()))), sc([0.2, 0.4, 0.13], shade(nn)), 1, g);
  }
  // sepales
  const SEP = { shape: 0.55, serr: 0, bend: open < 0.5 ? -0.05 : 0.25, dark: [0.1, 0.26, 0.08], light: [0.3, 0.5, 0.18], hair: [0.7, 0.95, 0.6] };
  for (let i = 0; i < 5; i++) {
    const a = rot + i * TAU / 5;
    const R = add(sc(F.X, Math.cos(a)), sc(F.Y, Math.sin(a)));
    const el = open < 0.5 ? 1.15 : rnd(-0.7, -0.3);
    const D = add(sc(R, Math.cos(el)), sc(F.Z, Math.sin(el)));
    blade(add(rc, sc(R, 0.08 * Lr)), D, R, Lr * (open < 0.5 ? 0.9 : 0.75), Lr * 0.07, 420, g, SEP);
  }
}
