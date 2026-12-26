/* ==========================================================================
   Mervin Shi — Personal Site
   Interactions, animations, and feature logic
   ========================================================================== */

// ---------------------------------------------------------------------------
// 0. Utilities
// ---------------------------------------------------------------------------
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
// 1. Language System
// ---------------------------------------------------------------------------
let currentLanguage = localStorage.getItem('siteLanguage') === 'en' ? 'en' : 'zh';

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('siteLanguage', lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-lang-zh]').forEach(el => {
    el.textContent = el.getAttribute('data-lang-' + lang);
  });
  document.querySelector('#language').textContent = lang === 'en' ? '中文' : 'English';
  document.querySelector('#commandClose').setAttribute('aria-label', lang === 'en' ? 'Close' : '关闭');
  document.querySelector('.nav').setAttribute('aria-label', lang === 'en' ? 'Navigation' : '主导航');
  document.querySelectorAll('#resumeLink, #consoleResumeLink, #heroResume').forEach(link => {
    link.href = lang === 'zh' ? './resume/Resume_CN.pdf' : './resume/Resume_EN.pdf';
  });
  window.dispatchEvent(new CustomEvent('languagechanged', { detail: lang }));
}

window.addEventListener('pageshow', event => {
  if (event.persisted) setLanguage(localStorage.getItem('siteLanguage') || 'zh');
});

// Short jumps keep their spatial context. Long jumps cut directly to the new chapter.
function visitSection(hash) {
  const section = document.getElementById(hash.slice(1));
  if (!section) return;
  const nearby = Math.abs(section.getBoundingClientRect().top) < innerHeight * 1.4;
  if (location.hash !== hash) history.pushState(null, '', hash);
  const move = () => {
    section.scrollIntoView({behavior: nearby && !reduceMotion.matches ? 'smooth' : 'instant'});
    section.tabIndex = -1;
    section.focus({preventScroll: true});
  };
  if (!nearby && !reduceMotion.matches && document.startViewTransition) {
    document.startViewTransition(move);
  } else move();
}

function initNavigation() {
  document.getElementById('language').onclick = () => setLanguage(currentLanguage === 'zh' ? 'en' : 'zh');
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href^="#"]:not([href="#"])');
    if (!anchor || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    visitSection(anchor.hash);
  });
  document.querySelectorAll('[data-console-target]').forEach(button => {
    button.onclick = () => visitSection(button.dataset.consoleTarget);
  });
  setSceneMode(localStorage.getItem('siteSceneMode') || 'lacquer', false);
}

// 6. Scroll-Triggered Animations
// ---------------------------------------------------------------------------
function initScrollAnimations() {
  if (reduceMotion.matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          });
        }
      });
    },
    { rootMargin: '0px 0px -40px 0px', threshold: 0.08 },
  );

  const targets = document.querySelectorAll(
    '.interest-item, .education-card, .contact-item, .tech-stack-section, .skill-tags-section, .skill-matrix, .mission-shell',
  );
  targets.forEach((el) => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });
}

// ---------------------------------------------------------------------------
// 7. Interactive Story Data
// ---------------------------------------------------------------------------
const heroTopics = {
  ai: {
    href: 'agent.html',
    zh: ['智能体与效率工具', '从设计提示词到搭建前端，我把编程智能体接入工具，让它按计划执行任务、检查结果。', '查看工作流'],
    en: ['AI agents and tools', 'I design prompts and interfaces that help coding agents plan, use tools and check their own work.', 'Explore the workflow'],
  },
  photo: {
    href: 'photos.html',
    zh: ['摄影与构图', '我喜欢观察建筑和水面之间的对称。拍照时对光线和留白的选择，也慢慢影响了我的界面设计。', '进入摄影手记'],
    en: ['Photography and composition', 'I like the symmetry between buildings and their reflections. The way I frame light and negative space has found its way into my interfaces.', 'View photographs'],
  },
  campus: {
    href: '#education',
    zh: ['在哈工大深圳学计算机', '专业排名 84 / 609，平均成绩 89 / 100。概率论满分，微积分 99 / 100。', '查看教育经历'],
    en: ['Studying at HIT Shenzhen', 'I rank 84th out of 609 students, with an average of 89/100, full marks in probability and 99/100 in calculus.', 'View education'],
  },
  travel: {
    href: 'photos.html#6',
    zh: ['屋檐之间', '旅途中我常常抬头看。在两道屋檐之间，一架飞机恰好飞进了画面。', '查看这张照片'],
    en: ['Between the eaves', 'I often look up when I travel. In the space between two roofs, a plane slipped into the frame.', 'See the photograph'],
  },
};



const sceneModeLabels = {
  lacquer: { zh: '已切换到漆光模式', en: 'Lacquer mode enabled' },
  notebook: { zh: '已切换到手记模式', en: 'Notebook mode enabled' },
  signal: { zh: '已切换到信号模式', en: 'Signal mode enabled' },
};

const missionSignalLabels = {
  ai: { zh: 'AI 信号已收集', en: 'AI signal collected' },
  photo: { zh: '影像信号已收集', en: 'Image signal collected' },
  campus: { zh: '校园信号已收集', en: 'Campus signal collected' },
  travel: { zh: '旅途信号已收集', en: 'Journey signal collected' },
  complete: { zh: '探索任务完成，完整地图已解锁', en: 'Mission complete. Full map unlocked.' },
};

const missionCanvasLabels = {
  ai: { zh: 'AI', en: 'AI' },
  photo: { zh: '影像', en: 'PHOTO' },
  campus: { zh: '校园', en: 'CAMPUS' },
  travel: { zh: '旅途', en: 'TRAVEL' },
};

// 7. Photographic cover
function initCover() {
  const hero = document.querySelector('.hero');
  const images = hero.querySelectorAll('.covers img');
  const buttons = hero.querySelectorAll('.frames button');
  const credit = hero.querySelector('.cover-credit');
  const stories = [
    { id: 8, zh: '晚来之光', en: 'Late light' },
    { id: 1, zh: '银色空气', en: 'Silver air' },
    { id: 11, zh: '日常边缘', en: 'Edge of day' },
  ];
  let selected = 0;
  function render() {
    const en = currentLanguage === 'en';
    buttons.forEach((button, i) => {
      const title = stories[i][currentLanguage];
      button.title = title;
      button.setAttribute('aria-label', (en ? 'Show cover: ' : '切换封面：') + title);
      button.setAttribute('aria-pressed', i === selected);
      images[i].classList.toggle('current', i === selected);
    });
    credit.href = 'photos.html#' + stories[selected].id;
    credit.textContent = '0' + (selected + 1) + ' / 03　' + stories[selected][currentLanguage] + ' ↗';
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    selected = i;
    render();
  }));
  window.addEventListener('languagechanged', render);
  render();

}
// 9. Stats Counter Animation
// ---------------------------------------------------------------------------
function initStatsCounter() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const target = Number(counter.dataset.target);
          if (reduceMotion.matches) {
            counter.textContent = target;
            observer.unobserve(counter);
            return;
          }
          const duration = 1100;
          const startTime = performance.now();

          function update(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = progress === 1 ? target : Math.floor(eased * target);
            if (progress < 1) requestAnimationFrame(update);
          }

          requestAnimationFrame(update);
          observer.unobserve(counter);
        }
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((c) => observer.observe(c));
}

// ---------------------------------------------------------------------------
// 11. Rich Interaction Layer
// ---------------------------------------------------------------------------
function showToast(message) {
  const toast = document.getElementById('siteToast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('visible'), 2200);
}


function initHeroExplorer() {
  const insight = document.getElementById('heroInsight');
  const chips = document.querySelectorAll('.hero-orbit-chip[data-hero-topic]');
  if (!insight || !chips.length) return;

  function render(topicKey) {
    const topic = heroTopics[topicKey] || heroTopics.ai;
    const [title, text, label] = topic[currentLanguage];
    insight.innerHTML = `
      <strong>${title}</strong>
      <p>${text}</p>
      <a href="${topic.href}">${label} ↗</a>
    `;
    chips.forEach(chip => {
      const active = chip.dataset.heroTopic === topicKey;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', active);
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => render(chip.dataset.heroTopic));
  });

  window.addEventListener('languagechanged', () => {
    const active = document.querySelector('.hero-orbit-chip.active')?.dataset.heroTopic || 'ai';
    render(active);
  });
}


function setSceneMode(mode, shouldToast = true) {
  const selectedMode = sceneModeLabels[mode] ? mode : 'lacquer';
  document.body.dataset.scene = selectedMode;
  localStorage.setItem('siteSceneMode', selectedMode);
  document.querySelectorAll('[data-command-scene]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.commandScene === selectedMode);
  });

  if (shouldToast) {
    const message = sceneModeLabels[selectedMode][currentLanguage === 'zh' ? 'zh' : 'en'];
    showToast(message);
  }
}


function initMissionGame() {
  const canvas = document.getElementById('missionCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const startButton = document.getElementById('missionStart');
  const resetButton = document.getElementById('missionReset');
  const energyEl = document.getElementById('missionEnergy');
  const scoreEl = document.getElementById('missionScore');
  const inventory = document.querySelectorAll('.mission-inventory [data-signal]');
  const signals = [
    { id: 'ai', x: 0.18, y: 0.28, color: '#b49a68' },
    { id: 'photo', x: 0.76, y: 0.24, color: '#8f2f2f' },
    { id: 'campus', x: 0.68, y: 0.72, color: '#355f57' },
    { id: 'travel', x: 0.28, y: 0.74, color: '#f4f1ea' },
  ];
  const keys = new Set();
  const probe = { x: canvas.width * 0.5, y: canvas.height * 0.52, targetX: null, targetY: null };
  let running = false;
  let collected = new Set(JSON.parse(localStorage.getItem('missionSignals') || '[]'));
  let energy = 100;
  let frame = 0;

  function syncHud() {
    energyEl.textContent = String(Math.max(0, Math.round(energy)));
    scoreEl.textContent = `${collected.size}/4`;
    inventory.forEach((item) => item.classList.toggle('collected', collected.has(item.dataset.signal)));
    document.body.classList.toggle('mission-complete', collected.size === signals.length);
  }

  function reset() {
    collected = new Set();
    energy = 100;
    probe.x = canvas.width * 0.5;
    probe.y = canvas.height * 0.52;
    probe.targetX = null;
    probe.targetY = null;
    localStorage.removeItem('missionSignals');
    syncHud();
  }

  function drawGrid(time) {
    ctx.fillStyle = '#090908';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x + Math.sin(time / 900 + x) * 2, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y + Math.cos(time / 1000 + y) * 2);
      ctx.stroke();
    }
  }

  function drawSignals(time) {
    signals.forEach((signal) => {
      const x = signal.x * canvas.width;
      const y = signal.y * canvas.height;
      const isCollected = collected.has(signal.id);
      const pulse = 8 + Math.sin(time / 240 + x) * 3;
      ctx.beginPath();
      ctx.arc(x, y, isCollected ? 9 : pulse, 0, Math.PI * 2);
      ctx.fillStyle = isCollected ? 'rgba(244,241,234,0.22)' : signal.color;
      ctx.fill();
      ctx.strokeStyle = isCollected ? 'rgba(244,241,234,0.38)' : 'rgba(244,241,234,0.68)';
      ctx.stroke();
      ctx.font = '12px monospace';
      ctx.fillStyle = 'rgba(244,241,234,0.78)';
      ctx.fillText(missionCanvasLabels[signal.id][currentLanguage === 'zh' ? 'zh' : 'en'], x + 14, y - 12);
    });
  }

  function drawProbe(time) {
    ctx.save();
    ctx.translate(probe.x, probe.y);
    ctx.rotate(time / 760);
    ctx.strokeStyle = '#b49a68';
    ctx.fillStyle = 'rgba(180,154,104,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(13, 10);
    ctx.lineTo(-13, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(probe.x, probe.y, 26 + Math.sin(time / 180) * 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(180,154,104,0.24)';
    ctx.stroke();
  }

  function moveProbe() {
    const speed = 3.6;
    let dx = 0;
    let dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= speed;
    if (keys.has('arrowright') || keys.has('d')) dx += speed;
    if (keys.has('arrowup') || keys.has('w')) dy -= speed;
    if (keys.has('arrowdown') || keys.has('s')) dy += speed;

    if (probe.targetX !== null && !dx && !dy) {
      const tx = probe.targetX - probe.x;
      const ty = probe.targetY - probe.y;
      const distance = Math.hypot(tx, ty);
      if (distance > 4) {
        dx = (tx / distance) * speed;
        dy = (ty / distance) * speed;
      } else {
        probe.targetX = null;
        probe.targetY = null;
      }
    }

    probe.x = Math.max(20, Math.min(canvas.width - 20, probe.x + dx));
    probe.y = Math.max(20, Math.min(canvas.height - 20, probe.y + dy));
    if ((dx || dy) && running) energy = Math.max(0, energy - 0.015);
  }

  function collectSignals() {
    signals.forEach((signal) => {
      if (collected.has(signal.id)) return;
      const distance = Math.hypot(probe.x - signal.x * canvas.width, probe.y - signal.y * canvas.height);
      if (distance < 30) {
        collected.add(signal.id);
        localStorage.setItem('missionSignals', JSON.stringify([...collected]));
        energy = Math.min(100, energy + 8);
        showToast(missionSignalLabels[signal.id][currentLanguage === 'zh' ? 'zh' : 'en']);
        if (collected.size === signals.length) showToast(missionSignalLabels.complete[currentLanguage === 'zh' ? 'zh' : 'en']);
      }
    });
  }

  function tick(time) {
    frame = requestAnimationFrame(tick);
    if (running) {
      moveProbe();
      collectSignals();
    }
    drawGrid(time);
    drawSignals(time);
    drawProbe(time);
    syncHud();
  }

  startButton?.addEventListener('click', () => {
    running = !running;
    startButton.textContent = running
      ? (currentLanguage === 'zh' ? '暂停任务' : 'Pause Mission')
      : (currentLanguage === 'zh' ? '继续任务' : 'Resume Mission');
  });
  resetButton?.addEventListener('click', reset);
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    probe.targetX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    probe.targetY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    running = true;
    if (startButton) startButton.textContent = currentLanguage === 'zh' ? '暂停任务' : 'Pause Mission';
  });
  document.addEventListener('keydown', (event) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.top >= innerHeight || rect.bottom <= 0 || document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(key)) {
      keys.add(key);
      running = true;
      if (startButton) startButton.textContent = currentLanguage === 'zh' ? '暂停任务' : 'Pause Mission';
    }
  });
  document.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('languagechanged', () => {
    if (startButton) {
      startButton.textContent = running
        ? (currentLanguage === 'zh' ? '暂停任务' : 'Pause Mission')
        : (currentLanguage === 'zh' ? '启动任务' : 'Launch Mission');
    }
  });

  syncHud();
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    else keys.clear();
  }).observe(canvas);
}

function initProjectInteractions() {
  const cards = document.querySelectorAll('.work');
  const filters = document.querySelectorAll('[data-project-filter]');
  const skillNodes = document.querySelectorAll('[data-skill-filter]');

  function applyFilter(filter) {
    cards.forEach(card => {
      card.hidden = filter !== 'all' && !card.dataset.projectTags.split(' ').includes(filter);
    });
    filters.forEach(button => {
      const active = button.dataset.projectFilter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active);
    });
  }

  applyFilter('all');

  filters.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.projectFilter));
  });

  skillNodes.forEach((node) => {
    node.addEventListener('click', () => {
      skillNodes.forEach((item) => item.classList.remove('active'));
      node.classList.add('active');
      const skill = node.dataset.skillFilter;
      const mapped = skill === 'React' ? 'Frontend' : skill === 'Prompt' ? 'LLM' : skill;
      applyFilter(mapped);
      visitSection('#projects');
    });
  });

}


function initCommandPalette() {
  const palette = document.getElementById('commandPalette');
  const close = document.getElementById('commandClose');
  if (!palette) return;

  function open() {
    if (!palette.open) palette.showModal();
  }

  function hide() {
    palette.close();
  }

  document.querySelectorAll('[data-command-open]').forEach((trigger) => trigger.addEventListener('click', open));
  close?.addEventListener('click', hide);
  palette.addEventListener('click', (event) => {
    if (event.target === palette) hide();
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === 'k') {
      event.preventDefault();
      open();
    }
    if (key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      open();
    }
    if (event.key === 'Escape') hide();
  });

  palette.querySelectorAll('[data-command-target]').forEach((button) => {
    button.addEventListener('click', () => {
      hide();
      visitSection(button.dataset.commandTarget);
    });
  });

  palette.querySelectorAll('[data-command-scene]').forEach((button) => {
    button.addEventListener('click', () => {
      hide();
      setSceneMode(button.dataset.commandScene);
    });
  });

  palette.querySelectorAll('[data-command-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.commandAction;
      hide();
      if (action === 'language') {
        setLanguage(currentLanguage === 'zh' ? 'en' : 'zh');
        showToast(currentLanguage === 'zh' ? '已切换为中文' : 'Switched to English');
      }
      if (action === 'copy-email') copyText('mervinshi66@gmail.com');
    });
  });
}

function copyText(value) {
  const message = currentLanguage === 'zh' ? '已复制到剪贴板' : 'Copied to clipboard';
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(value).then(() => showToast(message)).catch(() => showToast(value));
  } else {
    showToast(value);
  }
}

function initContactActions() {
  document.querySelectorAll('.contact-item a[href^="mailto:"], .contact-link[href^="mailto:"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      copyText('mervinshi66@gmail.com');
    });
  });
}

// ---------------------------------------------------------------------------
// 13. Bootstrap
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollAnimations();
  initCover();
  initStatsCounter();
  initHeroExplorer();
  initMissionGame();
  initProjectInteractions();
  setLanguage(currentLanguage);
  initCommandPalette();
  initContactActions();
});
