// ================= interaction & boucle =================
let yaw = 0, pitch = 0, drag = null, t0 = performance.now();

cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; cv.style.cursor = 'grabbing'; });
addEventListener('pointerup', () => { drag = null; cv.style.cursor = 'grab'; });
addEventListener('pointermove', e => {
  if (!drag) return;
  yaw = drag[2] + (e.clientX - drag[0]) * 0.006;
  pitch = clamp(drag[3] + (e.clientY - drag[1]) * 0.006, -1.2, 1.2);
});
cv.addEventListener('dblclick', () => { build((Math.random() * 1e9) | 0); t0 = performance.now(); });

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  gl.viewport(0, 0, cv.width, cv.height);
  return dpr;
}
let dpr = resize();
addEventListener('resize', () => { dpr = resize(); });

function render(now) {
  draw(now / 1000, (now - t0) / 1000, yaw, pitch, dpr);
  requestAnimationFrame(render);
}

build(20261209);
requestAnimationFrame(render);
