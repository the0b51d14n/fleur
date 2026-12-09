// ================= buffers de géométrie =================
// layout par sommet : x y z  r g b  alpha  growSeed
let PTS, HAIR, CONN, SURF;

const put = (arr, p, c, a, s) => arr.push(p[0], p[1], p[2], c[0], c[1], c[2], a, s);
const seg = (arr, p, q, c1, a1, c2, a2, s) => { put(arr, p, c1, a1, s); put(arr, q, c2, a2, s); };

function resetBuffers() {
  PTS = []; HAIR = []; CONN = []; SURF = [];
}
