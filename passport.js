// The log is shared by the cover, case studies, darkroom and game.
const flightLog = (() => {
  const key = 'mervin.airways.v1';
  const $ = selector => document.querySelector(selector);
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const icon = name => `<i aria-hidden="true" style="--glyph:url('icons/${name}.svg')"></i>`;
  const home = !!$('#top');
  const base = home ? '' : 'index.html';
  const projects = {
    agent: [2, 3, ['验证', 'Verify'], ['修正', 'Revise']],
    companion: [1, 2, ['追问', 'Ask'], ['回顾', 'Reflect']],
    narrative: [1, 2, ['英语', 'English'], ['日语', 'Japanese']]
  };
  const stops = [
    ['cover', 'send', '#top', ['封面 · 起飞', 'Cover · Departure'], ['放飞天际线上的纸飞机。', 'Launch the paper plane over the skyline.']],
    ['journey', 'tickets-plane', '#journey', ['轨迹 · 转机', 'Journey · Transit'], ['第二幕，新加坡的夏天，找登机牌。', 'Find the boarding pass in the second chapter.']],
    ['demo', 'audio-lines', '#projects', ['项目 · 回声', 'Projects · Echo'], ['任选一个项目，接通演示里的两段信号。', 'Link two signals in any project demo.']],
    ['photo', 'aperture', 'photos.html', ['摄影 · 取景', 'Photos · Focus'], ['放大两道屋檐之间的飞机。', 'Zoom in on the plane between two roofs.']]
  ];
  const secrets = [
    ['loop', ['回到黄昏', 'Back at dusk'], ['封面从日落到雪山，越过湖面再回家。', 'Dusk, snow, lake, then home on the cover.'], ['封面已留下星轨', 'Star trails over the cover']],
    ['trio', ['三重奏', 'Trio'], ['三个项目，三组回声。', 'One echo from each project.'], ['解锁薄荷色机翼', 'Mint wings unlocked']],
    ['perfect', ['无缺航线', 'Perfect arc'], ['一段航程，不漏一道光环。', 'Every ring in a single flight.'], ['解锁彩色尾迹', 'Prismatic trail unlocked']]
  ];
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved?.found) && Array.isArray(saved?.demos)) return saved;
    } catch { /* Storage can be disabled in private browsing. */ }
    return {found: [], demos: [], day: 0, night: 0};
  }
  let state = read();
  const has = id => state.found.includes(id);
  const count = () => stops.filter(([id]) => has(id)).length;
  const unlocked = () => count() === stops.length;
  const kind = $('main').dataset.art;
  let stage = 0;
  let toastTimer;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Keep this page playable. */ }
    render();
  }

  const book = document.createElement('dialog');
  book.className = 'logbook';
  book.setAttribute('aria-labelledby', 'logTitle');
  book.innerHTML = `
    <div class="log-panel">
      <header><small>MERVIN SHI　 /　 MS 06</small><button type="button" class="close-log">${icon('x')}</button></header>
      <h2 id="logTitle"></h2>
      <div class="stamps"></div>
      <div class="flight-actions">
        <a class="fly-link" href="${base}#mission"></a>
        <button type="button" class="flight-ticket"></button>
      </div>
      <a hidden class="print-ticket" download="MervinShi-MS06.png"><img width="1500" height="630" alt="">${icon('download')}<span></span></a>
      <details class="hidden-routes"><summary></summary><ul></ul>
        <button type="button" class="new-route"></button>
        <div hidden class="confirm-route"><p></p>
          <button type="button" class="clear-route"></button>
          <button type="button" class="keep-route"></button>
        </div>
      </details>
    </div>`;
  document.body.append(book);
  const toast = document.createElement('button');
  toast.type = 'button';
  toast.className = 'flight-notice';
  toast.hidden = true;
  toast.setAttribute('aria-live', 'polite');
  document.body.append(toast);
  const entry = document.createElement('button');
  entry.className = 'flight-entry';
  entry.type = 'button';
  $('#language').before(entry);
  const viewer = $('.viewer');
  if (viewer) $('.tools small').after(entry.cloneNode());
  const demo = $('#demo .controls');
  if (demo) {
    const note = document.createElement('button');
    note.type = 'button';
    note.className = 'relay';
    demo.after(note);
    note.addEventListener('click', open);
  }
  function announce(text) {
    clearTimeout(toastTimer);
    // The photo viewer is in the browser's top layer.
    (viewer && viewer.closest('dialog').open ? viewer : document.body).append(toast);
    toast.innerHTML = icon('check') + text + icon('arrow-up-right');
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3700);
  }
  function award(id) {
    if (has(id)) return;
    state.found.push(id);
    save();
    const stamp = stops.find(s => s[0] === id);
    const secret = secrets.find(s => s[0] === id);
    if (secret) announce(t('隐藏航线 · ', 'Secret · ') + t(...secret[1]));
    else if (unlocked()) announce(t('四枚齐集 · 夜航已开放', 'All four stamps · Night flight ready'));
    else announce(t(...stamp[3]) + '　' + count() + '/4');
  }

  function routes(hints) {
    return stops.map(([id, glyph, url, label, clue]) => {
      const complete = has(id);
      const href = url.startsWith('#') ? base + url : url;
      return `<a href="${href}" class="stamp${complete ? ' stamped' : ''}">
        ${icon(glyph)}<span><b>${t(...label)}</b>${hints ? '<small>' + t(...clue) + '</small>' : ''}</span>
        ${complete ? icon('check') + '<span class="flight-sr">' + t('已收集','Collected') + '</span>' : icon('arrow-up-right')}
      </a>`;
    }).join('');
  }
  function label(el, text) {
    el.setAttribute('aria-label', text);
    el.title = text;
  }
  function render() {
    const name = t('飞行手记', 'Flight log');
    document.body.classList.toggle('star-trails', has('loop'));
    const progress = name + ' ' + count() + '/4';
    document.querySelectorAll('.flight-entry').forEach(el => {
      el.innerHTML = icon('send') + '<span>' + name + '</span><small>' + count() + '/4</small>';
      label(el, progress);
      el.setAttribute('aria-haspopup', 'dialog');
    });
    if (home) {
      $('.open-log').innerHTML = icon(unlocked() ? 'tickets-plane' : 'send') +
        (unlocked() ? t('纪念机票', 'Souvenir ticket') : t('航线线索', 'Clues'));
      const action = has('cover') ? t('再次放飞', 'Fly again') : t('放飞纸飞机', 'Launch plane');
      label($('.departure'), action);
      $('.departure span').textContent = action;
      $('.boarding').innerHTML = icon(has('journey') ? 'check' : 'tickets-plane') + t('登机牌', 'Boarding pass');
      $('.flight-route').innerHTML = routes(false);
      $('.flight-route').setAttribute('aria-label', name);
    }
    if (demo) {
      const [, , first, second] = projects[kind];
      const done = state.demos.includes(kind);
      $('.relay').innerHTML = icon(done ? 'check' : 'audio-lines') +
        (done ? t('已接通 · ', 'Linked · ') + state.demos.length + '/3' :
          t('回声 · ', 'Echo · ') + (stage ? '✓ ' : '') + t(...first) + ' → ' + t(...second));
    }
    label($('.close-log'), t('关闭', 'Close'));
    $('#logTitle').innerHTML = name + '<small>' + count() + ' / 4</small>';
    $('.stamps').innerHTML = routes(true);
    $('.fly-link').innerHTML = icon('play') + t('飞行挑战', 'Fly the route');
    $('.flight-ticket').innerHTML = unlocked() ? icon('tickets-plane') + t('纪念机票', 'Souvenir ticket') :
      icon('lock-keyhole') + t('集齐四枚解锁夜航与机票', 'Four stamps unlock night flight & ticket');
    $('.flight-ticket').disabled = !unlocked();
    const n = secrets.filter(([id]) => has(id)).length;
    $('.hidden-routes summary').textContent = t('隐藏航线', 'Hidden routes') + '　' + n + ' / 3';
    $('.hidden-routes ul').innerHTML = secrets.map(([id, title, hint, reward]) =>
      `<li>${icon(has(id) ? 'check' : 'lock-keyhole')}<span>${has(id) ? t(...title) + ' · ' + t(...reward) : t(...hint)}</span></li>`
    ).join('');
    $('.new-route').innerHTML = icon('rotate-ccw') + t('重新集章', 'Collect again');
    $('.new-route').disabled = !state.found.length;
    $('.confirm-route p').textContent = t('清空印章和彩蛋？保留飞行最高分。', 'Clear stamps and secrets? Best scores stay.');
    $('.clear-route').textContent = t('确认清空','Clear progress');
    $('.keep-route').textContent = t('取消','Cancel');
    window.dispatchEvent(new Event('logchanged'));
  }
  function open() {
    toast.hidden = true;
    if (!book.open) book.showModal();
  }
  document.querySelectorAll('.flight-entry').forEach(button => button.addEventListener('click', open));
  if (home) $('.open-log').onclick = () => {
    open();
    if (unlocked()) $('.flight-ticket').click();
  };
  toast.onclick = open;
  $('.close-log').onclick = () => book.close();
  const print = $('.print-ticket');
  const confirmRoute = $('.confirm-route');
  $('.new-route').onclick = () => {
    confirmRoute.hidden = false;
    $('.keep-route').focus();
  };
  $('.keep-route').onclick = () => {
    confirmRoute.hidden = true;
    $('.new-route').focus();
  };
  $('.clear-route').onclick = () => {
    state.found = [];
    state.demos = [];
    stage = 0;
    save();
    book.close();
  };
  book.addEventListener('close', () => {
    confirmRoute.hidden = true;
    print.hidden = true;
    print.removeAttribute('href');
    print.querySelector('img').removeAttribute('src');
  });
  $('.flight-ticket').onclick = async () => {
    if (!unlocked()) return;
    const ticket = document.createElement('canvas');
    ticket.width = 1500;
    ticket.height = 630;
    const ctx = ticket.getContext('2d');
    ctx.fillStyle = '#f7f8f6';
    ctx.fillRect(0, 0, 1500, 630);
    const backdrop = new Image();
    backdrop.src = 'images/dusk.jpg';
    try {
      await backdrop.decode();
      const h = backdrop.width * 400 / 1100;
      ctx.drawImage(backdrop, 0, (backdrop.height - h) / 2, backdrop.width, h, 0, 0, 1100, 400);
    } catch { /* A ticket can still print without its photograph. */ }
    ctx.fillStyle = '#161c2c';
    ctx.fillRect(1100, 0, 400, 630);
    ctx.font = '24px monospace';
    ctx.fillText('MERVIN SHI    /    ' + new Date().toISOString().slice(0, 10), 52, 466);
    ctx.font = '64px Georgia, serif';
    ctx.fillText(t('深圳  →  新加坡', 'Shenzhen  →  Singapore'), 50, 561);
    ctx.fillStyle = '#fff';
    ctx.font = '66px Georgia';
    ctx.fillText('MS 06', 1150, 112);
    ctx.font = '26px monospace';
    ctx.fillText(t('全程纪念票', 'ALL STOPS'), 1150, 173);
    ctx.fillText('04 / 04', 1150, 210);
    ctx.fillText(t('日航', 'DAY') + '    ' + state.day, 1150, 317);
    ctx.fillText(t('夜航', 'NIGHT') + '  ' + state.night, 1150, 365);
    for (let x = 1150; x < 1444; x += 8) ctx.fillRect(x, 486, 2 + x % 5, 80);
    if (!book.open || !unlocked()) return;
    print.href = ticket.toDataURL('image/png');
    const preview = print.querySelector('img');
    preview.src = print.href;
    preview.alt = t('深圳至新加坡纪念机票', 'Shenzhen to Singapore souvenir ticket');
    print.querySelector('span').textContent = t('下载机票', 'Download ticket') + ' · PNG';
    print.hidden = false;
    print.focus({preventScroll:true});
    print.scrollIntoView({block:'nearest'});
  };
  book.addEventListener('click', event => {
    if (event.target === book) book.close();
    const link = event.target.closest('a');
    if (!link || link === print || event.ctrlKey || event.metaKey || event.shiftKey) return;
    book.close();
    if (link.getAttribute('href') === 'photos.html' && viewer) {
      event.preventDefault();
      viewer.closest('dialog').close();
      $('.photo-head').scrollIntoView();
    }
  });

  if (home) {
    const plane = $('.departure');
    plane.onclick = async () => {
      if (plane.getAnimations({subtree:true}).some(a => a.id === 'depart')) return;
      award('cover');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const flight = plane.querySelector('img').animate([
          {transform:'translate(0,0) rotate(-14deg)'},
          {transform:'translate(-30px,10px) rotate(-6deg)',offset:.25},
          {transform:'translate(50vw,-35vh) rotate(-26deg) scale(.4)'}
        ], {duration:790, easing:'ease-in', id:'depart'});
        await flight.finished;
      }
      if (plane.getBoundingClientRect().bottom > 0 && !document.querySelector('dialog[open]')) open();
    };
    $('.boarding').onclick = () => { award('journey'); open(); };
    let path = '0';
    document.querySelectorAll('.frames button').forEach((button, i) => {
      button.addEventListener('click', () => {
        path = (path + i).slice(-4);
        if (path === '0120') award('loop');
      });
    });
  }

  function sample(project, index) {
    const [from, to] = projects[project];
    if (state.demos.includes(project)) return;
    if (stage && index === to) {
      state.demos.push(project);
      if (!has('demo')) award('demo');
      else if (state.demos.length === 3) award('trio');
      else {
        save();
        announce(t('回声 · 2/3', 'Echo · 2/3'));
      }
    } else {
      stage = Number(index === from);
      render();
    }
  }
  function finish(mode, total, perfect) {
    state[mode] = Math.max(state[mode], total);
    if (perfect && !has('perfect')) award('perfect');
    else save();
  }

  window.addEventListener('languagechanged', render);
  function restore() { state = read(); render(); }
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('storage', event => { if (event.key === key) restore(); });
  render();

  return {
    t, icon, label, has, unlocked, finish, sample,
    focusPhoto(id) { if (id === 6) award('photo'); },
    best(mode) { return state[mode]; }
  };
})();
