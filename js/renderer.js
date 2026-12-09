// ================= WebGL =================
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl', { antialias: true, alpha: false });

const VS = `
attribute vec3 p; attribute vec3 c; attribute float a; attribute float s;
uniform mat3 R; uniform float t, prog, asp, ps, f;
varying vec4 vc;
void main(){
  vec3 q = p - vec3(0.0, -0.5, 0.0);
  q.x += sin(t*0.8 + p.y*1.6) * 0.01;
  q.y += sin(t*0.6 + p.x*1.2) * 0.007;
  q = R * q;
  float d = 6.0 - q.z;
  gl_Position = vec4(q.x*f/asp, q.y*f, (d/5.0 - 1.0)*d, d);
  gl_PointSize = ps * 6.0 / d;
  float g = smoothstep(s, s + 0.08, prog);
  vc = vec4(c, a * g);
}`;

const FS = `
precision mediump float;
varying vec4 vc; uniform float pt;
void main(){
  if (pt > 0.5) { vec2 d = gl_PointCoord - 0.5; if (dot(d,d) > 0.25) discard; }
  gl_FragColor = vec4(vc.rgb * vc.a, vc.a);
}`;

function sh(type, src) {
  const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
  if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o);
  return o;
}

const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog); gl.useProgram(prog);

const U = {}; ['R', 't', 'prog', 'asp', 'ps', 'f', 'pt'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
const A = {}; ['p', 'c', 'a', 's'].forEach(k => A[k] = gl.getAttribLocation(prog, k));
const bufs = { pts: gl.createBuffer(), hair: gl.createBuffer(), conn: gl.createBuffer() };
const counts = {};

// envoie PTS / HAIR / CONN au GPU
function upload() {
  [['pts', PTS], ['hair', HAIR], ['conn', CONN]].forEach(([k, arr]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    counts[k] = arr.length / 8;
  });
}

function bind(k) {
  gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]);
  gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(A.c); gl.vertexAttribPointer(A.c, 3, gl.FLOAT, false, 32, 12);
  gl.enableVertexAttribArray(A.a); gl.vertexAttribPointer(A.a, 1, gl.FLOAT, false, 32, 24);
  gl.enableVertexAttribArray(A.s); gl.vertexAttribPointer(A.s, 1, gl.FLOAT, false, 32, 28);
}

gl.clearColor(0, 0, 0, 1);
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.BLEND);

// dessine une frame ; yaw/pitch en radians, el = secondes depuis la construction
function draw(t, el, yaw, pitch, dpr) {
  const Y = yaw + 0.3 * Math.sin(t * 0.22), P = pitch + 0.07 * Math.sin(t * 0.18);
  const c = Math.cos(Y), s = Math.sin(Y), cp = Math.cos(P), sp = Math.sin(P);
  const asp = cv.width / cv.height;
  gl.uniformMatrix3fv(U.R, false, [c, 0, -s, s * sp, cp, c * sp, s * cp, -sp, c * cp]);
  gl.uniform1f(U.t, t);
  gl.uniform1f(U.prog, Math.min(1.5, el / 4));
  gl.uniform1f(U.asp, asp);
  gl.uniform1f(U.f, 2.75 * Math.min(1, asp / 1.0));
  gl.uniform1f(U.ps, 2.0 * dpr);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  gl.depthMask(true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(U.pt, 1); bind('pts'); gl.drawArrays(gl.POINTS, 0, counts.pts);

  gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
  gl.uniform1f(U.pt, 0);
  bind('hair'); gl.drawArrays(gl.LINES, 0, counts.hair);
  bind('conn'); gl.drawArrays(gl.LINES, 0, counts.conn);
}
