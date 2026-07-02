// ============ PULSE PROTOCOL — AMBIENT VISUAL FX ============
// Lightweight canvas particle field, purely decorative, sits behind all screens.

(function () {
  const canvas = document.getElementById("fxCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, particles = [];
  const COLORS = ["45,212,240", "240,48,138", "255,176,32"];
  const COUNT = 46;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function makeParticle() {
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.12 + Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.15 + Math.random() * 0.35,
      pulseSpeed: 0.4 + Math.random() * 0.8,
      seed: Math.random() * 100
    };
  }
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle());

  let t = 0;
  function tick() {
    t += 0.016;
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.y -= p.vy;
      p.x += p.vx;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      const pulse = (Math.sin(t * p.pulseSpeed + p.seed) + 1) / 2;
      const a = p.alpha * (0.5 + pulse * 0.5);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${a})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = `rgba(${p.color},${a})`;
      ctx.fill();
    });
    requestAnimationFrame(tick);
  }
  // Respect reduced-motion preference
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    requestAnimationFrame(tick);
  }
})();
