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

  const resumeLink = document.getElementById('resumeLink');
  if (resumeLink) {
    resumeLink.href = lang === 'zh' ? './resume/Resume_CN.pdf' : './resume/Resume_EN.pdf';
  }
  const consoleResumeLink = document.getElementById('consoleResumeLink');
  if (consoleResumeLink) {
    consoleResumeLink.href = lang === 'zh' ? './resume/Resume_CN.pdf' : './resume/Resume_EN.pdf';
  }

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
function initActiveNavTracking() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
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
            link.classList.toggle('active', link.getAttribute('href') === '#' + current);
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
      title: 'HIT Shenzhen 工科底盘',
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

const projectNotes = {
  agent: {
    zh: {
      title: 'AI Agent 策略与效率工具实践',
      summary: '以个人网站、模板站和知识库为实践场景，探索 AI Agent 如何进入真实工作流。',
      problem: 'AI 工具如果只停留在对话层，很难持续降低重复操作成本。',
      method: '研究 Claude Code、Cursor、Harness 调度、MCP、Skill 与 Plan-and-Execute，并沉淀 Prompt / Workflow 模板。',
      result: '完成个人网站多轮迭代、hit-ppt-templates 模板站、LLM-Wiki 个人知识库等实践。',
      reflection: 'AI Agent 的价值在于把计划、工具调用、校验和修正形成稳定闭环。',
    },
    en: {
      title: 'AI Agent Strategy & Productivity Tools',
      summary: 'Exploring how AI agents enter real workflows through website iteration, template sites, and knowledge bases.',
      problem: 'AI tools that stay at the chat layer do not sustainably reduce repetitive work.',
      method: 'Studied Claude Code, Cursor, harness scheduling, MCP, Skills, and Plan-and-Execute while building prompt/workflow templates.',
      result: 'Iterated the personal website, built hit-ppt-templates, and created an LLM-Wiki personal knowledge base.',
      reflection: 'The value of AI agents comes from closing the loop: plan, tool call, verify, and revise.',
    },
  },
  companion: {
    zh: {
      title: '情感陪伴大模型',
      summary: '面向青少年情感支持的共情对话 Agent 产品实践。',
      problem: '情感支持产品既要响应及时，也要能稳定呈现共情、追踪状态并处理异常。',
      method: '使用 React 18、React Router 和微信小程序原型搭建对话界面与情绪追踪仪表盘，对接大模型 API 流式输出。',
      result: '标注 5000+ 条情感对话数据，辅助模型共情准确率提升 23%，系统试点 300+ 用户。',
      reflection: 'AI 陪伴类产品需要把交互细节、数据质量和伦理敏感度放在同等重要的位置。',
    },
    en: {
      title: 'Empathetic Companion LLM',
      summary: 'An empathetic conversational agent product for adolescent emotional support.',
      problem: 'Emotional-support products need timely responses, stable empathy, state tracking, and robust failure handling.',
      method: 'Built chat and emotion-dashboard interfaces with React 18, React Router, and a WeChat Mini Program prototype; integrated streaming LLM APIs.',
      result: 'Annotated 5,000+ emotional utterances, helped improve empathy accuracy by 23%, and supported a 300+ user pilot.',
      reflection: 'AI companion products must treat interaction detail, data quality, and ethical sensitivity as equally important.',
    },
  },
  narrative: {
    zh: {
      title: '多语言智能叙事引擎',
      summary: '基于 Qwen2.5 等开源大模型的中、英、日三语故事生成系统。',
      problem: '多语言故事生成容易出现事实不稳、文化适配不足和输出风格漂移。',
      method: '设计角色设定、情节约束、文化注入等多层 Prompt 模板，对比 CoT、Few-shot 等策略。',
      result: '组织 4 人团队完成系统研发，并从一致性、可读性、文化适配度等维度评测，项目获评优秀。',
      reflection: 'Prompt 工程不只是提示词写作，也包含需求分析、评测标准和交付节奏管理。',
    },
    en: {
      title: 'Multilingual Narrative Engine',
      summary: 'A Chinese-English-Japanese story generation system based on Qwen2.5 and similar open models.',
      problem: 'Multilingual story generation often suffers from unstable facts, weak cultural adaptation, and drifting style.',
      method: 'Designed layered prompt templates for role setting, plot constraints, and cultural injection; compared CoT and few-shot strategies.',
      result: 'Led a four-person team through development and evaluation across consistency, readability, and cultural adaptation; received an Excellent rating.',
      reflection: 'Prompt engineering is not just writing prompts; it includes requirements analysis, evaluation design, and delivery management.',
    },
  },
};

const journeyNotes = {
  hit: {
    index: { zh: '节点 01', en: 'NODE 01' },
    title: 'HIT Shenzhen',
    zh: '在工科训练中搭建技术底盘，把课堂、项目和自学连接成稳定的成长系统。',
    en: 'Building a technical foundation through engineering training, connecting classes, projects, and self-learning into a stable growth system.',
  },
  nus: {
    index: { zh: '节点 02', en: 'NODE 02' },
    title: 'NUS Summer School',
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
  { key: '2.JPG', mood: { zh: '柔软远方', en: 'SOFT DISTANCE' }, zh: '远处的线条和近处的光，让画面像一段安静的停顿。', en: 'Distant lines and nearby light turn the frame into a quiet pause.' },
  { key: '3.JPG', mood: { zh: '纵向手记', en: 'VERTICAL NOTE' }, zh: '纵向构图把视线收紧，也让细节更像一枚标本。', en: 'The vertical frame tightens the gaze and makes details feel like a specimen.' },
  { key: '4.JPG', mood: { zh: '暗房观察', en: 'DARKROOM STUDY' }, zh: '更重的明暗关系，让照片接近暗房里的观察。', en: 'A heavier light-dark relationship brings the image close to a darkroom study.' },
  { key: '5.JPG', mood: { zh: '旅途痕迹', en: 'TRAVEL TRACE' }, zh: '旅途中偶然出现的秩序，是最值得保存的部分。', en: 'The accidental order found while traveling is often the part worth keeping.' },
  { key: '6.JPG', mood: { zh: '开放画幅', en: 'OPEN FRAME' }, zh: '宽幅画面给空间留白，也给观看者留下进入的余地。', en: 'The wide frame leaves room for space, and for the viewer to enter.' },
  { key: '7.JPG', mood: { zh: '安静竖幅', en: 'QUIET VERTICAL' }, zh: '竖幅像一扇窄门，把日常切成更庄重的片段。', en: 'A vertical frame works like a narrow door, turning daily life into a more deliberate fragment.' },
  { key: 'IMG_4449.JPG', mood: { zh: '晚来之光', en: 'LATE LIGHT' }, zh: '光线变晚时，颜色会自动变得克制。', en: 'When the light gets late, color naturally becomes restrained.' },
  { key: 'IMG_4450.JPG', mood: { zh: '旷野记忆', en: 'FIELD MEMORY' }, zh: '这类照片像记忆的索引，不解释，只提示。', en: 'This kind of photo works like an index of memory: it does not explain, it hints.' },
  { key: 'IMG_4451.JPG', mood: { zh: '平静表面', en: 'CALM SURFACE' }, zh: '安静的表面下，藏着构图和等待。', en: 'Beneath the calm surface sit composition and waiting.' },
  { key: 'IMG_8467.JPG', mood: { zh: '日常边缘', en: 'EDGE OF DAY' }, zh: '日常边缘的光，比正中央的风景更有余味。', en: 'The light at the edge of a day often lasts longer than the central view.' },
  { key: 'IMG_8469.JPG', mood: { zh: '路线标记', en: 'ROUTE MARK' }, zh: '旅行留下的不是地点清单，而是一串被光标记过的瞬间。', en: 'Travel leaves not a list of places but a sequence of moments marked by light.' },
  { key: 'IMG_8961.JPG', mood: { zh: '静止信号', en: 'STILL SIGNAL' }, zh: '当画面足够安静，细节会自己发出信号。', en: 'When the frame is quiet enough, details begin to signal on their own.' },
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
// 7. Hero Animation
// ---------------------------------------------------------------------------
function initHeroAnimation() {
  const name = document.getElementById('heroName');
  if (!name) return;

  const subtitle = document.querySelector('.hero-subtitle');
  const description = document.querySelector('.hero-description');
  const actions = document.querySelector('.hero-actions');
  const contact = document.querySelector('.hero-contact');

  const isMobile = Device.mobile();
  const fontTimeout = isMobile ? 800 : 2000;

  function showContent() {
    const delays = [
      { el: subtitle, delay: 150 },
      { el: description, delay: isMobile ? 250 : 350 },
      { el: actions, delay: isMobile ? 350 : 500 },
      { el: contact, delay: isMobile ? 450 : 700 },
    ];

    delays.forEach(({ el, delay }) => {
      if (el) setTimeout(() => el.classList.add('visible'), delay);
    });
  }

  // Try font loading, fallback on timeout
  const fallback = setTimeout(() => {
    name.classList.add('visible');
    showContent();
  }, fontTimeout);

  document.fonts.ready
    .then(() => {
      clearTimeout(fallback);
      name.classList.add('visible');
      setTimeout(showContent, 250);
    })
    .catch(() => {
      clearTimeout(fallback);
      name.classList.add('visible');
      showContent();
    });
}

// ---------------------------------------------------------------------------
// 8. Cursor Glow on Hero (desktop only)
// ---------------------------------------------------------------------------
function initCursorGlow() {
  if (Device.mobile() || Device.reducedMotion()) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--cursor-x', `${e.clientX - rect.left}px`);
    hero.style.setProperty('--cursor-y', `${e.clientY - rect.top}px`);
    hero.classList.add('glow-active');
  });

  hero.addEventListener('mouseleave', () => {
    hero.classList.remove('glow-active');
  });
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
// 10. Gallery System
// ---------------------------------------------------------------------------
function initGallery() {
  const galleryScroll = document.getElementById('galleryScroll');
  if (!galleryScroll) return;

  const imageFiles = [
    { file: '1.JPG', orientation: 'horizontal' },
    { file: '2.JPG', orientation: 'horizontal' },
    { file: '3.JPG', orientation: 'vertical' },
    { file: '4.JPG', orientation: 'vertical' },
    { file: '5.JPG', orientation: 'vertical' },
    { file: '6.JPG', orientation: 'horizontal' },
    { file: '7.JPG', orientation: 'vertical' },
    { file: 'IMG_4449.JPG', orientation: 'horizontal' },
    { file: 'IMG_4450.JPG', orientation: 'horizontal' },
    { file: 'IMG_4451.JPG', orientation: 'horizontal' },
    { file: 'IMG_8467.JPG', orientation: 'horizontal' },
    { file: 'IMG_8469.JPG', orientation: 'horizontal' },
    { file: 'IMG_8961.JPG', orientation: 'vertical' },
  ];

  const galleryItems = document.createElement('div');
  galleryItems.className = 'gallery-items';

  // Group by orientation
  const horizontalFiles = imageFiles.filter((f) => f.orientation === 'horizontal');
  const verticalFiles = imageFiles.filter((f) => f.orientation === 'vertical');

  function buildSection(labelZh, labelEn, files, itemClass, itemsContainerClass) {
    const section = document.createElement('div');
    section.className = 'gallery-section';

    const label = document.createElement('div');
    label.className = 'gallery-section-label';
    label.innerHTML = `<span data-lang-zh="${labelZh}" data-lang-en="${labelEn}">${labelZh}</span>`;
    section.appendChild(label);

    const itemsContainer = document.createElement('div');
    itemsContainer.className = itemsContainerClass;

    files.forEach((img, idx) => {
      const item = document.createElement('div');
      item.className = `gallery-item ${itemClass}`;

      const image = document.createElement('img');
      image.alt = `Photo ${idx + 1}`;
      image.dataset.src = `./images/${img.file}`;
      image.loading = 'lazy';
      image.decoding = 'async';

      item.appendChild(image);
      item.addEventListener('click', () => openLightbox(`./images/${img.file}`), { passive: true });
      itemsContainer.appendChild(item);
    });

    section.appendChild(itemsContainer);
    return section;
  }

  galleryItems.appendChild(
    buildSection('横向摄影', 'Horizontal', horizontalFiles, 'gallery-item-horizontal', 'gallery-items-horizontal'),
  );
  galleryItems.appendChild(
    buildSection('纵向摄影', 'Vertical', verticalFiles, 'gallery-item-vertical', 'gallery-items-vertical'),
  );
  galleryScroll.appendChild(galleryItems);

  // Lazy-load images
  const imgObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src && !img.src) {
            img.src = img.dataset.src;
            img.onload = () => img.classList.add('loaded');
            img.onerror = () => {
              img.src =
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e8e8ed" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E📷%3C/text%3E%3C/svg%3E';
              img.classList.add('loaded');
            };
          }
          imgObserver.unobserve(img);
        }
      });
    },
    { rootMargin: '80px', threshold: 0.05 },
  );

  galleryScroll.querySelectorAll('img[data-src]').forEach((img) => imgObserver.observe(img));

  // Re-apply language to gallery labels
  applyLanguage(currentLanguage);
}

function scrollGallery(direction) {
  const scroll = document.getElementById('galleryScroll');
  if (!scroll) return;
  scroll.scrollBy({ left: direction * 380, behavior: 'smooth' });
}

// Story lightbox
function openLightbox(src) {
  const initialFile = src.split('/').pop();
  let activeIndex = Math.max(0, photoStories.findIndex((item) => item.key === initialFile));

  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `
    <div class="lightbox-content">
      <button class="lightbox-close" type="button" aria-label="关闭">&times;</button>
      <button class="story-nav story-nav-prev" type="button" aria-label="上一张">‹</button>
      <button class="story-nav story-nav-next" type="button" aria-label="下一张">›</button>
      <img src="" alt="Gallery Image">
      <aside class="photo-story">
        <span></span>
        <strong></strong>
        <p></p>
        <small></small>
      </aside>
    </div>`;

  document.body.appendChild(lb);
  document.body.style.overflow = 'hidden';

  const image = lb.querySelector('img');
  const storyMood = lb.querySelector('.photo-story span');
  const storyTitle = lb.querySelector('.photo-story strong');
  const storyBody = lb.querySelector('.photo-story p');
  const storyCount = lb.querySelector('.photo-story small');

  function renderStory(index) {
    activeIndex = (index + photoStories.length) % photoStories.length;
    const story = photoStories[activeIndex];
    image.src = `./images/${story.key}`;
    storyMood.textContent = story.mood[currentLanguage === 'zh' ? 'zh' : 'en'];
    storyTitle.textContent = story.key;
    storyBody.textContent = currentLanguage === 'zh' ? story.zh : story.en;
    storyCount.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(photoStories.length).padStart(2, '0')}`;
  }

  const close = () => {
    lb.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('languagechanged', onLanguageChange);
  };

  lb.querySelector('.lightbox-close').addEventListener('click', close);
  lb.querySelector('.story-nav-prev').addEventListener('click', () => renderStory(activeIndex - 1));
  lb.querySelector('.story-nav-next').addEventListener('click', () => renderStory(activeIndex + 1));
  lb.addEventListener('click', (e) => {
    if (e.target === lb) close();
  });

  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') renderStory(activeIndex - 1);
    if (e.key === 'ArrowRight') renderStory(activeIndex + 1);
  };
  const onLanguageChange = () => {
    if (document.body.contains(lb)) renderStory(activeIndex);
    else window.removeEventListener('languagechanged', onLanguageChange);
  };
  document.addEventListener('keydown', onKey);
  window.addEventListener('languagechanged', onLanguageChange);
  renderStory(activeIndex);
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

  const sections = [...document.querySelectorAll('#about, #console, #mission, #projects, #gallery, #journey')];
  const observer = new IntersectionObserver(
    (entries) => {
      const active = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!active) return;
      document.querySelectorAll('[data-scene-target]').forEach((button) => {
        button.classList.toggle('active', button.dataset.sceneTarget === `#${active.target.id}`);
      });
    },
    { rootMargin: '-35% 0px -45%', threshold: [0.12, 0.35, 0.6] },
  );
  sections.forEach((section) => observer.observe(section));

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
  const drawer = document.getElementById('projectDrawer');
  const close = document.getElementById('drawerClose');
  const cards = document.querySelectorAll('.project-card[data-project-id]');
  const filters = document.querySelectorAll('.project-filter[data-project-filter]');
  const skillNodes = document.querySelectorAll('.skill-node[data-skill-filter]');
  if (!drawer) return;
  let selectedProjectId = null;

  function openProject(id) {
    const note = projectNotes[id];
    if (!note) return;
    selectedProjectId = id;
    const lang = currentLanguage === 'en' ? 'en' : 'zh';
    const content = note[lang];
    document.getElementById('drawerTitle').textContent = content.title;
    document.getElementById('drawerSummary').textContent = content.summary;
    document.getElementById('drawerProblem').textContent = content.problem;
    document.getElementById('drawerMethod').textContent = content.method;
    document.getElementById('drawerResult').textContent = content.result;
    document.getElementById('drawerReflection').textContent = content.reflection;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeProject() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    selectedProjectId = null;
  }

  function applyFilter(filter) {
    cards.forEach((card) => {
      const tags = card.dataset.projectTags || '';
      const active = filter === 'all' || tags.toLowerCase().includes(filter.toLowerCase());
      card.classList.toggle('dimmed', !active);
    });
    filters.forEach((button) => button.classList.toggle('active', button.dataset.projectFilter === filter));
  }

  document.querySelectorAll('[data-project-open]').forEach((button) => {
    button.addEventListener('click', () => openProject(button.dataset.projectOpen));
  });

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

  close?.addEventListener('click', closeProject);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeProject();
  });
  window.addEventListener('languagechanged', () => {
    if (drawer.classList.contains('open') && selectedProjectId) openProject(selectedProjectId);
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
// 12. Background Image Preloader
// ---------------------------------------------------------------------------
function preloadBackground() {
  const img = new Image();
  let loaded = false;

  img.onload = () => {
    if (!loaded) {
      loaded = true;
      document.querySelector('.hero')?.classList.add('background-loaded');
    }
  };

  // Try relative path first (works for GitHub Pages)
  img.src = './images/background.jpg';

  // Mobile/slow-connection timeout for fallback CSS gradient
  if (Device.slowConnection() || Device.mobile()) {
    setTimeout(() => {
      if (!loaded) console.log('Background: using CSS gradient fallback');
    }, 3000);
  }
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
  initHeroAnimation();
  initCursorGlow();
  initStatsCounter();
  initGallery();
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
  preloadBackground();
});
