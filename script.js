/* ==========================================================================
   Mervin Shi — Personal Site
   Interactions, animations, and feature logic
   ========================================================================== */

// ---------------------------------------------------------------------------
// 0. Utilities
// ---------------------------------------------------------------------------
const Device = {
  mobile: () => window.innerWidth <= 768,
  tablet: () => window.innerWidth > 768 && window.innerWidth <= 1024,
  desktop: () => window.innerWidth > 1024,
  touch: () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  slowConnection: () => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return conn && (conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g');
  },
  reducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};

// ---------------------------------------------------------------------------
// 1. Language System
// ---------------------------------------------------------------------------
const translations = {
  zh: {
    currentLang: '中文',
    resumeText: '下载个人简历 PDF',
  },
  en: {
    currentLang: 'English',
    resumeText: 'Download Resume PDF',
  },
};

let currentLanguage = localStorage.getItem('siteLanguage') || 'zh';

function setLanguage(lang) {
  applyLanguage(lang);
  const dropdown = document.querySelector('.nav-dropdown');
  if (dropdown) dropdown.classList.remove('active');
}

function toggleLangDropdown() {
  document.querySelector('.nav-dropdown')?.classList.toggle('active');
}

function applyLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('siteLanguage', lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  document.querySelectorAll('[data-lang-zh]').forEach((el) => {
    const zhText = el.getAttribute('data-lang-zh');
    const enText = el.getAttribute('data-lang-en');
    if (zhText && enText) el.textContent = lang === 'zh' ? zhText : enText;
  });

  const currentLangEl = document.querySelector('.current-lang');
  if (currentLangEl) currentLangEl.textContent = translations[lang].currentLang;

  document.querySelectorAll('#resumeLink, #consoleResumeLink, #heroResume').forEach(link => {
    link.href = lang === 'zh' ? './resume/Resume_CN.pdf' : './resume/Resume_EN.pdf';
  });
  const search = document.querySelector('.quick-search');
  search.title = lang === 'zh' ? '打开命令面板' : 'Open command palette';
  search.setAttribute('aria-label', search.title);

  window.dispatchEvent(new CustomEvent('languagechanged', { detail: lang }));
}

// Close lang dropdown on outside click
document.addEventListener('click', (e) => {
  const dropdown = document.querySelector('.nav-dropdown');
  if (dropdown && !dropdown.contains(e.target)) {
    dropdown.classList.remove('active');
  }
});

// Apply saved language on load
window.addEventListener('load', () => {
  const scrollY = sessionStorage.getItem('scrollPosition');
  if (scrollY) {
    window.scrollTo(0, parseInt(scrollY));
    sessionStorage.removeItem('scrollPosition');
  }
  applyLanguage(currentLanguage);
});

// ---------------------------------------------------------------------------
// 2. Mobile Navigation
// ---------------------------------------------------------------------------
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('active');
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu on link click
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on resize to desktop
  window.addEventListener('resize', () => {
    if (Device.desktop() && menu.classList.contains('open')) {
      menu.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}

// ---------------------------------------------------------------------------
// 3. Smooth Scroll for Anchor Links
// ---------------------------------------------------------------------------
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      e.preventDefault();
      if (href === '#') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ---------------------------------------------------------------------------
// 4. Navigation Scroll Effects
// ---------------------------------------------------------------------------
function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          nav.classList.toggle('scrolled', window.pageYOffset > 30);
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );
}

// ---------------------------------------------------------------------------
// 5. Active Nav Link Tracking
// ---------------------------------------------------------------------------
window.addEventListener('pageshow', event => {
  if (event.persisted) applyLanguage(localStorage.getItem('siteLanguage') || 'zh');
});

function initActiveNavTracking() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link, [data-scene-target]');
  if (!sections.length || !navLinks.length) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          let current = '';
          sections.forEach((s) => {
            if (window.pageYOffset >= s.offsetTop - 120) {
              current = s.getAttribute('id');
            }
          });
          navLinks.forEach((link) => {
            const target = link.dataset.sceneTarget || link.getAttribute('href');
            link.classList.toggle('active', target === '#' + current);
          });
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );
}

// ---------------------------------------------------------------------------
// 6. Scroll-Triggered Animations
// ---------------------------------------------------------------------------
function initScrollAnimations() {
  if (Device.reducedMotion()) return;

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
    '.interest-item, .education-card, .contact-item, .project-card, .gallery-item, .tech-stack-section, .skill-tags-section, .gallery-section-label, .archive-card, .skill-matrix, .mission-shell, .journey-map',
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
    kicker: { zh: '信号 01', en: 'SIGNAL 01' },
    zh: {
      title: 'AI Agent 与效率工具',
      body: '围绕 Code Agent、MCP、Skill 和 Plan-and-Execute，把 AI 工具接入真实学习与开发工作流。',
    },
    en: {
      title: 'AI Agents & Productivity Tools',
      body: 'Working with Code Agents, MCP, Skills, and Plan-and-Execute to integrate AI tools into real learning and development workflows.',
    },
  },
  photo: {
    kicker: { zh: '信号 02', en: 'SIGNAL 02' },
    zh: {
      title: '摄影作为观察方法',
      body: '用镜头训练审美判断，把光影、构图与叙事节奏带进界面设计。',
    },
    en: {
      title: 'Photography as a Way of Seeing',
      body: 'Training visual judgment through the lens, bringing light, composition, and narrative rhythm into interface design.',
    },
  },
  campus: {
    kicker: { zh: '信号 03', en: 'SIGNAL 03' },
    zh: {
      title: '在哈工大深圳学计算机',
      body: 'GPA 89/100，排名 84/609（前 13.8%），在多项目并行中保持稳定输出。',
    },
    en: {
      title: 'HIT Shenzhen Engineering Grounding',
      body: 'GPA 89/100, rank 84/609 (top 13.8%), maintaining steady output across multiple parallel projects.',
    },
  },
  travel: {
    kicker: { zh: '信号 04', en: 'SIGNAL 04' },
    zh: {
      title: '旅行中的感知力',
      body: '用移动的视角理解城市、文化与人，把经验转化成更立体的创造力。',
    },
    en: {
      title: 'Perception Through Travel',
      body: 'Understanding cities, cultures, and people through movement, turning experience into richer creative judgment.',
    },
  },
};


const journeyNotes = {
  hit: {
    index: { zh: '节点 01', en: 'NODE 01' },
    title: { zh: '哈工大深圳', en: 'HIT Shenzhen' },
    zh: '在工科训练中搭建技术底盘，把课堂、项目和自学连接成稳定的成长系统。',
    en: 'Building a technical foundation through engineering training, connecting classes, projects, and self-learning into a stable growth system.',
  },
  nus: {
    index: { zh: '节点 02', en: 'NODE 02' },
    title: { zh: '新加坡国立大学暑校', en: 'NUS Summer School' },
    zh: '在国际交流中观察不同学习方式，拓展计算机科学之外的协作和表达视角。',
    en: 'Observing different learning modes through international exchange, expanding collaboration and communication beyond computer science.',
  },
  photo: {
    index: { zh: '节点 03', en: 'NODE 03' },
    title: { zh: '情感陪伴大模型', en: 'Empathetic Companion LLM' },
    zh: '参与共情对话 Agent 产品设计，完成前端原型、流式输出对接和 5000+ 条数据标注。',
    en: 'Designed an empathetic conversational agent with frontend prototypes, streaming integration, and 5,000+ annotated utterances.',
  },
  ai: {
    index: { zh: '节点 04', en: 'NODE 04' },
    title: { zh: 'AI Agent 实践', en: 'AI Agent Practice' },
    zh: '用个人网站、模板站和知识库验证 Agent 工作流，沉淀可复用 Prompt / Workflow 模板。',
    en: 'Validated agent workflows through this website, template sites, and a knowledge base, producing reusable prompt/workflow templates.',
  },
};

const photoStories = [
  { key: '1.JPG', mood: { zh: '银色空气', en: 'SILVER AIR' }, zh: '一张适合慢慢看的风景，重点不是目的地，而是空气里的层次。', en: 'A landscape meant to be read slowly; the point is not the destination but the layers in the air.' },
  { key: 'IMG_4451.JPG', mood: { zh: '平静表面', en: 'CALM SURFACE' }, zh: '安静的表面下，藏着构图和等待。', en: 'Beneath the calm surface sit composition and waiting.' },
  { key: 'IMG_8467.JPG', mood: { zh: '日常边缘', en: 'EDGE OF DAY' }, zh: '日常边缘的光，比正中央的风景更有余味。', en: 'The light at the edge of a day often lasts longer than the central view.' },
];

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

function localized(entry, key = 'body') {
  return entry[currentLanguage]?.[key] || entry.zh?.[key] || '';
}

// ---------------------------------------------------------------------------
// 7. Photographic cover
function initCover() {
  const hero = document.querySelector('.hero');
  const images = hero.querySelectorAll('.covers img');
  const buttons = hero.querySelectorAll('.frames button');
  const credit = hero.querySelector('.cover-credit');
  const stories = ['IMG_4451.JPG', '1.JPG', 'IMG_8467.JPG'].map(key =>
    photoStories.find(story => story.key === key));
  let selected = 0;
  function render() {
    const en = currentLanguage === 'en';
    buttons.forEach((button, i) => {
      const title = stories[i].mood[currentLanguage];
      button.title = title;
      button.setAttribute('aria-label', (en ? 'Show cover: ' : '切换封面：') + title);
      button.setAttribute('aria-pressed', i === selected);
      images[i].classList.toggle('current', i === selected);
    });
    credit.textContent = '0' + (selected + 1) + ' / 03  ·  ' + stories[selected].mood[currentLanguage] + ' ↗';
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    selected = i;
    render();
  }));
  window.addEventListener('languagechanged', render);
  render();

  const dock = document.querySelector('.scene-dock');
  new IntersectionObserver(([entry]) => {
    dock.classList.toggle('past-cover', !entry.isIntersecting);
  }, { rootMargin: '-80px 0px 0px' }).observe(hero);
}

// ---------------------------------------------------------------------------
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
          const target = parseInt(counter.getAttribute('data-target'), 10);
          const duration = 2000;
          const startTime = performance.now();

          function update(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.floor(eased * target);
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

function initScrollProgress() {
  const progress = document.getElementById('scrollProgress');
  if (!progress) return;

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`;
  }

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}

function initReactiveMotionLayer() {
  if (Device.reducedMotion()) return;

  const cursor = document.querySelector('.motion-cursor');
  const routeFlash = document.getElementById('motionRouteFlash');

  document.addEventListener('pointermove', (event) => {
    const x = `${event.clientX}px`;
    const y = `${event.clientY}px`;
    document.documentElement.style.setProperty('--page-x', x);
    document.documentElement.style.setProperty('--page-y', y);
    if (cursor && !Device.touch()) {
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.classList.add('visible');
    }
  }, { passive: true });

  document.addEventListener('pointerdown', (event) => {
    if (Device.touch()) return;
    const spark = document.createElement('span');
    spark.className = 'motion-spark';
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    document.body.appendChild(spark);
    spark.addEventListener('animationend', () => spark.remove(), { once: true });
  });

  document.querySelectorAll('.section-title').forEach((title) => title.classList.add('kinetic-title'));

  const titleObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('kinetic-active');
      });
    },
    { threshold: 0.45 },
  );
  document.querySelectorAll('.kinetic-title').forEach((title) => titleObserver.observe(title));

  const reactiveTargets = document.querySelectorAll(
    '.project-card, .archive-card, .console-panel, .education-card, .interest-item, .tech-stack-section, .skill-tags-section',
  );

  reactiveTargets.forEach((card) => {
    card.classList.add('reactive-card');
    if (!card.querySelector('.reactive-spotlight')) {
      const spotlight = document.createElement('span');
      spotlight.className = 'reactive-spotlight';
      spotlight.setAttribute('aria-hidden', 'true');
      card.prepend(spotlight);
    }
    card.addEventListener('pointermove', (event) => {
      if (Device.touch()) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--spot-x', `${px * 100}%`);
      card.style.setProperty('--spot-y', `${py * 100}%`);
      card.style.setProperty('--tilt-x', `${(0.5 - py) * 7}deg`);
      card.style.setProperty('--tilt-y', `${(px - 0.5) * 7}deg`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--spot-x', '50%');
      card.style.setProperty('--spot-y', '50%');
    });
  });

  document.querySelectorAll('.btn, .scene-dock button, .project-open, .console-jump button, .console-jump a, .project-filter, .hero-orbit-chip').forEach((control) => {
    control.classList.add('magnetic-control');
    control.addEventListener('pointermove', (event) => {
      if (Device.touch()) return;
      const rect = control.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      control.style.setProperty('--mag-x', `${x}px`);
      control.style.setProperty('--mag-y', `${y}px`);
    }, { passive: true });
    control.addEventListener('pointerleave', () => {
      control.style.setProperty('--mag-x', '0px');
      control.style.setProperty('--mag-y', '0px');
    });
  });

  document.querySelectorAll('a[href^="#"], [data-scene-target], [data-console-target], [data-command-target]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!routeFlash) return;
      routeFlash.classList.remove('active');
      void routeFlash.offsetWidth;
      routeFlash.classList.add('active');
    });
  });
}

function initHeroExplorer() {
  const insight = document.getElementById('heroInsight');
  const chips = document.querySelectorAll('.hero-orbit-chip[data-hero-topic]');
  if (!insight || !chips.length) return;

  function render(topicKey) {
    const topic = heroTopics[topicKey] || heroTopics.ai;
    insight.innerHTML = `
      <span class="hero-insight-kicker">${topic.kicker[currentLanguage === 'zh' ? 'zh' : 'en']}</span>
      <strong>${localized(topic, 'title')}</strong>
      <p>${localized(topic, 'body')}</p>
    `;
    chips.forEach((chip) => chip.classList.toggle('active', chip.dataset.heroTopic === topicKey));
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => render(chip.dataset.heroTopic));
  });

  window.addEventListener('languagechanged', () => {
    const active = document.querySelector('.hero-orbit-chip.active')?.dataset.heroTopic || 'ai';
    render(active);
  });
}

function initArchiveCards() {
  const cards = document.querySelectorAll('.archive-card');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      cards.forEach((item) => item.classList.remove('active'));
      card.classList.add('active');
    });
  });
}

function setSceneMode(mode, shouldToast = true) {
  const selectedMode = sceneModeLabels[mode] ? mode : 'lacquer';
  document.body.dataset.scene = selectedMode;
  localStorage.setItem('siteSceneMode', selectedMode);
  document.querySelectorAll('[data-scene-mode]').forEach((button) => {
    button.classList.toggle('active', button.dataset.sceneMode === selectedMode);
  });

  if (shouldToast) {
    const message = sceneModeLabels[selectedMode][currentLanguage === 'zh' ? 'zh' : 'en'];
    showToast(message);
  }
}

function initSceneDock() {
  const dock = document.querySelector('.scene-dock');
  if (!dock) return;

  document.querySelectorAll('[data-scene-target]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelector(button.dataset.sceneTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('[data-scene-mode]').forEach((button) => {
    button.addEventListener('click', () => setSceneMode(button.dataset.sceneMode));
  });


  setSceneMode(localStorage.getItem('siteSceneMode') || 'lacquer', false);
}

function initConsoleHub() {
  document.querySelectorAll('[data-console-target]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelector(button.dataset.consoleTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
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
    localStorage.setItem('missionSignals', JSON.stringify([...collected]));
  }

  function reset() {
    collected = new Set();
    energy = 100;
    probe.x = canvas.width * 0.5;
    probe.y = canvas.height * 0.52;
    probe.targetX = null;
    probe.targetY = null;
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
    if (rect.top >= innerHeight || rect.bottom <= 0 || document.querySelector('.command-palette.open')) return;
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
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(tick);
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
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

}

function initJourneyMap() {
  const nodes = document.querySelectorAll('.journey-node[data-journey]');
  const card = document.getElementById('journeyCard');
  if (!nodes.length || !card) return;

  function render(key) {
    const note = journeyNotes[key] || journeyNotes.hit;
    card.innerHTML = `
      <span>${note.index[currentLanguage === 'zh' ? 'zh' : 'en']}</span>
      <strong>${typeof note.title === 'string' ? note.title : note.title[currentLanguage === 'zh' ? 'zh' : 'en']}</strong>
      <p>${currentLanguage === 'zh' ? note.zh : note.en}</p>
    `;
    nodes.forEach((node) => node.classList.toggle('active', node.dataset.journey === key));
  }

  nodes.forEach((node) => {
    node.addEventListener('click', () => render(node.dataset.journey));
  });

  window.addEventListener('languagechanged', () => {
    const active = document.querySelector('.journey-node.active')?.dataset.journey || 'hit';
    render(active);
  });

  const map = document.querySelector('.journey-map');
  const journeyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          map.classList.add('route-active');
          nodes.forEach((node, index) => {
            setTimeout(() => node.classList.add('visited'), index * 360);
          });
        }
      });
    },
    { threshold: 0.35 },
  );
  journeyObserver.observe(map);
}

function initCommandPalette() {
  const palette = document.getElementById('commandPalette');
  const close = document.getElementById('commandClose');
  if (!palette) return;

  function open() {
    palette.classList.add('open');
    palette.setAttribute('aria-hidden', 'false');
    palette.querySelector('button[data-command-target], button[data-command-scene], button[data-command-action]')?.focus();
  }

  function hide() {
    palette.classList.remove('open');
    palette.setAttribute('aria-hidden', 'true');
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
      document.querySelector(button.dataset.commandTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  initMobileNav();
  initSmoothScroll();
  initNavScroll();
  initActiveNavTracking();
  initScrollAnimations();
  initCover();
  initStatsCounter();
  initScrollProgress();
  initReactiveMotionLayer();
  initHeroExplorer();
  initArchiveCards();
  initSceneDock();
  initConsoleHub();
  initMissionGame();
  initProjectInteractions();
  initJourneyMap();
  initCommandPalette();
  initContactActions();
});
