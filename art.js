// Each print shares one coordinate system on the index and the full case page.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const { sin, cos } = Math;

  function draw(canvas, kind, phase, x, y) {
    const ctx = canvas.getContext('2d');
    const scale = Math.min(canvas.width / 560, canvas.height / 440);
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.clearRect(-canvas.width / scale, -canvas.height / scale, canvas.width * 2 / scale, canvas.height * 2 / scale);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = 1.25;
    ctx.rotate(-.28 + x * .2);
    if (kind === 'agent') {
      for (let i = 0; i < 100; i++) {
        const a = i * tau / 100;
        const r = 117 + 22 * sin(3 * a + phase);
        ctx.beginPath();
        ctx.ellipse(r * cos(a), r * sin(a) * .84, 76, 38 + 24 * sin(2 * a + phase + y), a + phase * .32, 0, tau);
        ctx.stroke();
      }
    } else if (kind === 'companion') {
      for (let j = -36; j <= 36; j++) {
        ctx.beginPath();
        for (let i = -242; i <= 242; i += 2) {
          const envelope = cos(i / 484 * Math.PI) ** 2;
          const voice = sin(i / 46 + phase + j / 29 + x) * (108 + 30 * y);
          ctx.lineTo(i, j * 1.15 + envelope * (voice + 42 * sin(i / 76 - phase + j / 11)));
        }
        ctx.stroke();
      }
    } else {
      ctx.rotate(.28);
      for (let i = -36; i <= 36; i++) {
        const a = i / 36;
        const fold = a * 1.17 + .22 * sin(phase + a) + x * .36;
        const edge = 212 * sin(fold);
        const tip = 196 * cos(fold) + y * 32;
        ctx.beginPath();
        ctx.moveTo(0, 159);
        ctx.quadraticCurveTo(edge * .46, 130 - tip * .51, edge, 147 - tip * .58);
        ctx.lineTo(edge, -53 - tip * .74);
        ctx.quadraticCurveTo(edge * .42, -68 - tip * .68, 0, -41);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  document.querySelectorAll('[data-art] canvas').forEach(canvas => {
    const print = canvas.closest('[data-art]');
    let frame, visible = false, x = 0, y = 0, phase = 1;
    function paint() {
      draw(canvas, print.dataset.art, phase, x, y);
    }
    function animate(ms) {
      phase = 1 + ms / 2300;
      paint();
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (!visible) return;
      if (reduced.matches) paint();
      else frame = requestAnimationFrame(animate);
    }
    new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width && canvas.height) paint();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas);
    reduced.addEventListener('change', sync);
    print.addEventListener('pointermove', event => {
      const rect = print.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width * 2 - 1;
      y = (event.clientY - rect.top) / rect.height * 2 - 1;
    });
    print.addEventListener('pointerleave', () => { x = y = 0; });
  });
})();
