// A flight consists of four legs. Positions are fractions of the playable sky.
(() => {
  const { t, icon, label, unlocked, best, finish, has } = flightLog;
  const $ = selector => document.querySelector(selector);
  const canvas = $('#missionCanvas');
  const sky = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const start = $('#missionStart');
  const summary = $('#flightStatus');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const plane = new Image();
  plane.src = 'paper-plane.svg';
  const routes = {
    day: [1,0,1, 2,1,2, 1,0,1, 0,1,2],
    night: [0,2,1,0, 1,2,0,1, 2,0,2,1, 0,1,2,0]
  };
  const views = [
    ['dusk.jpg', '深圳湾', 'Shenzhen Bay'],
    ['flight.jpg', '云层之上', 'Above the clouds'],
    ['tide.jpg', '回声海岸', 'Echo coast'],
    ['1.JPG', '雪山之巅', 'Snow peaks']
  ];
  const backgrounds = views.map(([file]) => {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.src = 'images/' + file;
    sky.insertBefore(img, canvas);
    return img;
  });
  let mode = 'day';
  let status = 'ready';
  let lane, height, elapsed, hits, streak, points, passed, sparks, trail, frame, lastTime;
  let width, depth;
  const route = () => routes[mode];
  const spacing = () => mode === 'day' ? 1.8 : 1.38;
  const duration = () => (route().length + 1) * spacing();
  const target = i => (i + 1) * spacing();
  const x = time => width * .2 + time * Math.min(width * .32, 350);
  const y = level => depth * .5 + (level - 1) * (depth - 162) * .35;
  const radius = () => Math.min(35, (depth - 162) * .146, width * .059);
  const format = n => String(n).padStart(2,'0');

  function reset() {
    cancelAnimationFrame(frame);
    status = 'ready';
    height = lane = 1;
    elapsed = hits = streak = points = passed = 0;
    sparks = [];
    trail = [];
    controls();
    draw();
  }

  function button(el, glyph, title, text = '') {
    el.innerHTML = icon(glyph) + (text ? '<span>' + text + '</span>' : '');
    label(el, title);
  }
  function controls() {
    const running = status === 'running';
    const commands = {
      ready: t('起飞', 'Take off'), running: t('暂停', 'Pause'),
      paused: t('继续', 'Resume'), landed: t('再飞一次', 'Fly again')
    };
    button(start, running ? 'pause' : 'play', commands[status], commands[status]);
    button($('#missionReset'), 'rotate-ccw', t('重新开始', 'Restart'));
    button($('#climb'), 'chevron-up', t('上升', 'Climb'));
    button($('#dive'), 'chevron-down', t('下降', 'Descend'));
    button($('#dayMode'), 'sun', t('日航', 'Day flight'));
    button($('#nightMode'), unlocked() ? 'moon' : 'lock-keyhole',
      unlocked() ? t('夜航', 'Night flight') : t('夜航 · 集齐四枚印章', 'Night flight · Collect four stamps'));
    $('#dayMode').setAttribute('aria-pressed', mode === 'day');
    $('#nightMode').setAttribute('aria-pressed', mode === 'night');
    for (const b of document.querySelectorAll('#lightMode button')) {
      b.disabled = running || status === 'paused';
    }
    sky.dataset.mode = mode;
    sky.dataset.phase = status;
    label(canvas, t('纸飞机航线', 'Paper Airways'));
    const caption = {
      ready: [t('穿过光环', 'Through the rings'), t('四段风景 · 十二道光环', 'Four skies · Twelve rings')],
      running: [],
      paused: [t('悬停中', 'Holding'), t('已通过 ', 'Rings ') + hits + ' / ' + route().length],
      landed: [hits === route().length ? t('完美着陆', 'Perfect landing') : t('已抵达', 'Touchdown'),
        t('光环 ', 'Rings ') + hits + ' / ' + route().length + '　·　' + points + t(' 分', ' pts')]
    };
    if (mode === 'night') caption.ready = [t('月下航行', 'Moon passage'), t('四段风景 · 十六道光环', 'Four skies · Sixteen rings')];
    summary.hidden = running;
    summary.innerHTML = running ? '' : '<strong>' + caption[status][0] + '</strong><span>' + caption[status][1] + '</span>';
    $('#flightBest').textContent = t('最佳 ', 'Best ') + best(mode);
    updateScores();
  }

  function updateScores() {
    const leg = Math.min(3, Math.floor(passed * 4 / route().length));
    const [,zh,en] = views[leg];
    backgrounds.forEach((bg,i) => bg.classList.toggle('in-view', i === leg));
    $('#landmark').textContent = format(leg + 1) + '　' + t(zh, en);
    $('#flightScore').textContent = format(hits) + '/' + route().length + '　' + points + t(' 分',' pts') +
      (streak > 1 ? '　×' + Math.min(streak, 4) : '');
  }

  function draw() {
    if (!width) return;
    ctx.clearRect(0, 0, width, depth);
    const r = radius();
    const nose = x(0);
    const alt = y(height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffffff50';
    ctx.setLineDash([4, 9]);
    for (const level of [0,1,2]) {
      ctx.beginPath();
      ctx.moveTo(0, y(level));
      ctx.lineTo(width, y(level));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const ready = status !== 'running';
    for (let i = passed; i < route().length; i++) {
      const cx = x(target(i) - elapsed);
      if (cx > width + r) break;
      const cy = y(route()[i]);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(.65, 1);
      ctx.globalAlpha = ready ? .4 : 1;
      ctx.beginPath();
      ctx.arc(0,0,r,0,Math.PI * 2);
      ctx.strokeStyle = '#14182688';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.strokeStyle = mode === 'night' ? '#90ffdb' : '#ffd774';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,0,r,-2.6,-.8);
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    const colors = has('perfect') ? ['#ff8c74', '#fff8bb', '#83f5ee'] : ['#fff'];
    colors.forEach((color,i) => {
      ctx.beginPath();
      ctx.moveTo(nose - r, alt);
      trail.forEach(([time, level]) => ctx.lineTo(x(time - elapsed) - r, y(level) + (i - 1) * 4));
      if (!trail.length) ctx.lineTo(0, alt);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    for (const [time,level,bonus] of sparks) {
      const life = (elapsed - time) / .65;
      ctx.save();
      ctx.translate(nose, y(level));
      ctx.globalAlpha = 1 - life;
      if (bonus && !reduce.matches) {
        ctx.strokeStyle = '#fffac6';
        for (let k = 0; k < 12; k++) {
          ctx.rotate(Math.PI / 6);
          ctx.beginPath();
          ctx.moveTo(r * (1 + life), 0);
          ctx.lineTo(r * (1.4 + life), 0);
          ctx.stroke();
        }
      }
      ctx.fillStyle = bonus ? 'white' : '#ffad96';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(bonus ? '+' + bonus : '×', 12, -r - 6 - life * 15);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(nose,alt);
    ctx.rotate((lane-height) * .36);
    if (has('trio')) ctx.filter = 'hue-rotate(148deg)';
    if (plane.naturalWidth) ctx.drawImage(plane, -1.45*r, -.82*r, 2.8*r, 1.66*r);
    ctx.restore();
    $('.flight-progress').style.transform = 'scaleX(' + elapsed / duration() + ')';
  }

  function tick(now) {
    if (status !== 'running') return;
    const dt = Math.min(.06, (now-lastTime)/1000);
    lastTime = now;
    elapsed = Math.min(duration(), elapsed + dt);
    height += (lane - height) * (reduce.matches ? 1 : 1 - Math.exp(-dt * 14));
    trail.unshift([elapsed, height]);
    trail = trail.filter(([time]) => elapsed - time < 1);
    if (passed < route().length && elapsed >= target(passed)) {
      const level = route()[passed++];
      const hit = Math.abs(height - level) < .48;
      streak = hit ? streak + 1 : 0;
      const bonus = 100 * Math.min(streak, 4);
      if (hit) hits++;
      points += bonus;
      sparks.push([elapsed,level,bonus]);
      updateScores();
    }
    sparks = sparks.filter(([time]) => elapsed - time < .65);
    draw();
    if (elapsed < duration()) frame = requestAnimationFrame(tick);
    else {
      status = 'landed';
      finish(mode, points, hits === route().length);
      controls();
    }
  }
  function pause() {
    if (status !== 'running') return;
    status = 'paused';
    cancelAnimationFrame(frame);
    controls();
    draw();
  }
  function toggle() {
    if (status === 'running') return pause();
    if (status === 'landed') reset();
    const rect = sky.getBoundingClientRect();
    if (rect.top < $('.nav').offsetHeight || rect.bottom > innerHeight) {
      sky.scrollIntoView({block:'center', behavior:'instant'});
    }
    status = 'running';
    lastTime = performance.now();
    controls();
    frame = requestAnimationFrame(tick);
  }
  function steer(step) {
    if (status === 'ready' || status === 'landed') toggle();
    if (status === 'running') lane = Math.min(2, Math.max(0, lane + step));
  }
  function steerAt(event) {
    const offset = event.clientY - canvas.getBoundingClientRect().top;
    lane = offset < y(.5) ? 0 : offset > y(1.5) ? 2 : 1;
  }
  canvas.onpointerdown = event => {
    if (status !== 'running') return;
    canvas.setPointerCapture(event.pointerId);
    steerAt(event);
  };
  canvas.onclick = () => { if (status !== 'running') toggle(); };
  canvas.onpointermove = event => {
    if (status === 'running' && canvas.hasPointerCapture(event.pointerId)) steerAt(event);
  };
  sky.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (['arrowup','w','arrowdown','s'].includes(key)) {
      event.preventDefault();
      if (!event.repeat) steer(key === 'arrowup' || key === 'w' ? -1 : 1);
    } else if (event.key === 'Escape') pause();
    else if (event.target === canvas && [' ', 'Enter'].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) toggle();
    }
  });
  start.onclick = toggle;
  $('#missionReset').onclick = reset;
  $('#climb').onclick = () => steer(-1);
  $('#dive').onclick = () => steer(1);
  $('#dayMode').onclick = () => { mode = 'day'; reset(); };
  $('#nightMode').onclick = () => {
    if (!unlocked()) return $('.open-log').click();
    mode = 'night';
    reset();
  };

  window.addEventListener('logchanged', () => {
    if (mode === 'night' && !unlocked()) {
      mode = 'day';
      reset();
    } else { controls(); draw(); }
  });
  window.addEventListener('blur', pause);
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('focusin', event => { if (!sky.contains(event.target)) pause(); });
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .45) pause();
  }, {threshold: .45}).observe(canvas);
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    depth = canvas.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(depth * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }).observe(canvas);
  plane.onload = draw;
  reset();
})();
