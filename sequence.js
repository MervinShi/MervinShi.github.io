// One scroll clock for the cover, reading progress and the four photographic chapters.
(() => {
  const nav = document.querySelector('.nav');
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  const cover = document.querySelector('.hero');
  const journey = document.querySelector('#journey');
  const stage = journey?.querySelector('.journey-stage');
  const chapters = [...document.querySelectorAll('.chapter')];
  const stops = [...document.querySelectorAll('.track button')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.min(1, Math.max(0, value));
  const bar = document.createElement('div');
  bar.className = 'reading-line';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);

  let compact = true;
  let lastIndex = -1;
  let activeSection;
  let scheduled = false;

  function show(index) {
    if (index === lastIndex) return;
    stage.classList.toggle('rewind', index < lastIndex);
    lastIndex = index;
    chapters.forEach((chapter, i) => {
      chapter.inert = !compact && i !== index;
      chapter.classList.toggle('onstage', i === index);
      if (index === i) stops[i].setAttribute('aria-current', 'step');
      else stops[i].removeAttribute('aria-current');
    });
  }

  function layout() {
    if (journey) {
      // Short screens, large text and reduced motion all get a continuous reading layout.
      const available = innerHeight - nav.offsetHeight - (innerWidth <= 768 ? 238 : 210);
      const fits = innerHeight >= 660 && innerWidth >= 350 && chapters.every(chapter =>
        chapter.querySelector('.chapter-copy').offsetHeight <= available);
      const nextCompact = reduce.matches || !fits;
      if (nextCompact !== compact) {
        compact = nextCompact;
        journey.classList.toggle('sequenced', !compact);
        lastIndex = -1;
      }
    }
    schedule();
  }

  function measureJourney() {
    const rect = journey.getBoundingClientRect();
    const pinnedTop = nav.offsetHeight;
    const length = rect.height - stage.offsetHeight;
    return { top: rect.top - pinnedTop, length };
  }

  function update() {
    scheduled = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.transform = 'scaleX(' + clamp(scrollY / max) + ')';
    if (!nav) return;
    const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .3).pop();
    if (current !== activeSection) {
      activeSection = current;
      links.forEach(link => {
        const matched = link.hash === '#' + current?.id;
        link.classList.toggle('active', matched);
        if (matched) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    nav.classList.toggle('scrolled', scrollY > 38);
    const p = reduce.matches ? 0 : clamp(scrollY / cover.offsetHeight);
    if (cover.style.getPropertyValue('--away') !== String(p)) cover.style.setProperty('--away', p);
    if (compact) {
      const index = chapters.filter(chapter => chapter.getBoundingClientRect().top < innerHeight * .5).length - 1;
      show(Math.max(0, index));
      return;
    }
    const {top, length} = measureJourney();
    if (length <= 0) return;
    // Leave a short hold at each end so both outer captions get a full reading beat.
    const position = clamp((-top / length - .06) / .88) * (chapters.length - 1);
    const index = Math.round(position);
    show(index);
    stage.style.setProperty('--traveled', position / (chapters.length - 1));
    chapters[index].style.setProperty('--pan', position - index);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  stops.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (compact) {
        chapters[index].scrollIntoView({block: 'start', behavior: 'instant'});
        return;
      }
      const { top, length } = measureJourney();
      const target = top + scrollY + length * (.06 + .88 * index / (stops.length - 1));
      window.scrollTo({top: target, behavior: Math.abs(lastIndex - index) > 1 ? 'instant' : 'smooth'});
    });
  });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('pageshow', layout);
  window.addEventListener('resize', layout);
  window.addEventListener('languagechanged', layout);
  reduce.addEventListener('change', layout);
  new ResizeObserver(schedule).observe(document.body);
  document.fonts.ready.then(layout);
  layout();
})();
