const PARTICLE_COUNT = 64;
const LINE_DISTANCE = 150;
const MOUSE_RADIUS = 210;

function resizeCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.parentElement.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  return { width, height, dpr };
}

function makeParticle(width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.22,
    size: 0.8 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
  };
}

function drawGrid(ctx, width, height, dpr, time) {
  const spacing = width < 640 ? 36 : 48;
  const offset = (time * 0.008) % spacing;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.04)';

  for (let x = -spacing + offset; x < width + spacing; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = -spacing + offset; y < height + spacing; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBeams(ctx, width, height, dpr, time) {
  const sweep = ((time * 0.018) % (width + 280)) - 140;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.globalCompositeOperation = 'screen';

  const beam = ctx.createLinearGradient(sweep - 140, 0, sweep + 140, height);
  beam.addColorStop(0, 'rgba(180, 154, 104, 0)');
  beam.addColorStop(0.5, 'rgba(180, 154, 104, 0.12)');
  beam.addColorStop(1, 'rgba(143, 47, 47, 0)');

  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(sweep - 70, 0);
  ctx.lineTo(sweep + 120, 0);
  ctx.lineTo(sweep + 20, height);
  ctx.lineTo(sweep - 170, height);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function initPretextHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  document.getElementById('hero-canvas')?.remove();

  const canvas = document.createElement('canvas');
  canvas.id = 'hero-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;';
  hero.insertBefore(canvas, hero.firstChild);

  const ctx = canvas.getContext('2d');
  let { width, height, dpr } = resizeCanvas(canvas);
  let particles = Array.from({ length: PARTICLE_COUNT }, () => makeParticle(width, height));
  let mouse = { x: width * 0.5, y: height * 0.45, active: false };
  let rafId = 0;
  let last = performance.now();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function draw(now) {
    const dt = Math.min((now - last) / 16.667, 2.4);
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid(ctx, width, height, dpr, now);
    if (!reduceMotion.matches) drawBeams(ctx, width, height, dpr, now);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'screen';

    const glowX = mouse.active ? mouse.x : width * 0.55;
    const glowY = mouse.active ? mouse.y : height * 0.42;
    const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(width, height) * 0.55);
    glow.addColorStop(0, 'rgba(180, 154, 104, 0.14)');
    glow.addColorStop(0.42, 'rgba(143, 47, 47, 0.06)');
    glow.addColorStop(1, 'rgba(180, 154, 104, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    particles.forEach((p, index) => {
      if (!reduceMotion.matches) {
        p.phase += 0.01 * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.018) * dt;
        p.y += (p.vy + Math.cos(p.phase * 1.2) * 0.018) * dt;
      }

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      p.x = Math.max(0, Math.min(width, p.x));
      p.y = Math.max(0, Math.min(height, p.y));

      for (let i = index + 1; i < particles.length; i += 1) {
        const other = particles[i];
        const dx = p.x - other.x;
        const dy = p.y - other.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINE_DISTANCE) {
          ctx.strokeStyle = `rgba(180, 154, 104, ${0.14 * (1 - dist / LINE_DISTANCE)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      const mdx = p.x - mouse.x;
      const mdy = p.y - mouse.y;
      const mouseDist = Math.hypot(mdx, mdy);
      if (mouse.active && mouseDist < MOUSE_RADIUS && mouseDist > 1 && !reduceMotion.matches) {
        const force = (1 - mouseDist / MOUSE_RADIUS) * 0.12 * dt;
        p.x += (mdx / mouseDist) * force * 10;
        p.y += (mdy / mouseDist) * force * 10;
      }

      ctx.fillStyle = 'rgba(244, 241, 234, 0.72)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
    rafId = requestAnimationFrame(draw);
  }

  function updatePointer(clientX, clientY) {
    const rect = hero.getBoundingClientRect();
    mouse = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
    };
  }

  hero.addEventListener('mousemove', (event) => updatePointer(event.clientX, event.clientY));
  hero.addEventListener('mouseleave', () => {
    mouse.active = false;
  });
  hero.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches[0]) updatePointer(event.touches[0].clientX, event.touches[0].clientY);
    },
    { passive: true },
  );
  hero.addEventListener('touchend', () => {
    mouse.active = false;
  });

  let resizeId = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(() => {
      ({ width, height, dpr } = resizeCanvas(canvas));
      particles = Array.from({ length: PARTICLE_COUNT }, () => makeParticle(width, height));
    }, 180);
  });

  reduceMotion.addEventListener('change', () => {
    cancelAnimationFrame(rafId);
    last = performance.now();
    rafId = requestAnimationFrame(draw);
  });

  rafId = requestAnimationFrame(draw);
}
