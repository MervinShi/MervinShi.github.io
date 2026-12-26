const photos = [
  ['1.JPG', 1, ['银色空气', 'SILVER AIR'], ['山脊把雪原分成冷蓝与亮白。', 'The ridge divides the snowfield into cold blue and bright white.']],
  ['2.JPG', 2, ['柔软远方', 'SOFT DISTANCE'], ['夕阳沿着屋檐，落到城墙上。', 'The last light slips from the eaves to the wall.']],
  ['3.JPG', 2, ['纵向手记', 'VERTICAL NOTE'], ['沿着台阶，视线从阴影走到天空。', 'Steps draw the eye from shadow to sky.']],
  ['4.JPG', 2, ['暗房观察', 'DARKROOM STUDY'], ['抬头，屋檐在蓝天上画出一条弧线。', 'The roof draws a curve across the blue.']],
  ['5.JPG', 3, ['旅途痕迹', 'TRAVEL TRACE'], ['飞机掠过地面交错的线条。', 'A plane crosses the tangle of lines below.']],
  ['6.JPG', 2, ['开放画幅', 'OPEN FRAME'], ['两道屋檐之间，一架飞机刚好入画。', 'A plane fits neatly between two roofs.']],
  ['7.JPG', 2, ['安静竖幅', 'QUIET VERTICAL'], ['一条窄窄的天光，把红墙和屋瓦分开。', 'A slit of sky separates the red wall from the tiles.']],
  ['IMG_4449.JPG', 3, ['晚来之光', 'LATE LIGHT'], ['城市在水面上又长了一次。', 'The skyline rises again in the water.']],
  ['IMG_4450.JPG', 3, ['旷野记忆', 'FIELD MEMORY'], ['灯光被涟漪拉成细长的线。', 'Ripples stretch the city lights into threads.']],
  ['IMG_4451.JPG', 3, ['平静表面', 'CALM SURFACE'], ['太阳落到楼群后面，水面还留着最后一点橙色。', 'The sun is behind the towers. The water holds the last trace of orange.']],
  ['IMG_8467.JPG', 1, ['日常边缘', 'EDGE OF DAY'], ['两岸的绿，在水中央相遇。', 'Two green banks meet in their reflection.']],
  ['IMG_8469.JPG', 1, ['路线标记', 'ROUTE MARK'], ['石头之间，水里藏着一片天。', 'Between the rocks, the water holds a piece of sky.']],
  ['IMG_8961.JPG', 3, ['静止信号', 'STILL SIGNAL'], ['灰蓝色的海面上，一抹红发。', 'A streak of red hair against the blue-grey sea.']],
].map(([file, group, name, note], i) => ({file, group, name, note, id: i + 1}));
const sheet = document.querySelector('.sheet');
const dialog = document.querySelector('.darkroom main dialog');
const reel = dialog.querySelector('.reel');
const stage = dialog.querySelector('.negative');
const image = stage.querySelector('img');
const zoom = dialog.querySelector('#zoom');
const categories = document.querySelectorAll('.categories button');
const pick = texts => texts[locale === 'zh' ? 0 : 1];
const pad = n => String(n).padStart(2, '0');
let list = photos;
let current;
let category = 0;
let expanded = false;
let opener;

function preview(photo, thumbnail) {
  const button = document.createElement('button');
  const img = new Image();
  img.src = 'images/proofs/' + photo.file;
  img.alt = thumbnail ? pick(photo.name) : '';
  button.append(img);
  if (!thumbnail) {
    const label = document.createElement('span');
    label.textContent = pad(photo.id) + '　' + pick(photo.name);
    button.append(label);
    button.onclick = () => { location.hash = photo.id; };
  } else {
    button.onclick = () => select(photo);
  }
  return button;
}

function filter(group) {
  category = group;
  list = photos.filter(photo => !group || photo.group === group);
  categories.forEach((button, i) => button.setAttribute('aria-pressed', i === group));
  sheet.replaceChildren(...list.map(photo => preview(photo, false)));
  reel.replaceChildren(...list.map(photo => preview(photo, true)));
  const labels = { zoom: ['放大', 'Zoom'], close: ['关闭', 'Close'], prev: ['上一张', 'Previous'], next: ['下一张', 'Next'] };
  for (const [id, text] of Object.entries(labels)) {
    const button = dialog.querySelector('#' + id);
    button.title = pick(text);
    button.setAttribute('aria-label', button.title);
  }
}

function setZoom(on) {
  expanded = on;
  zoom.setAttribute('aria-pressed', on);
  stage.classList.toggle('expanded', on);
  image.style.transformOrigin = 'center';
  if (on) flightLog.focusPhoto(current.id);
}
function show(photo) {
  if (!list.includes(photo)) filter(0);
  current = photo;
  const index = list.indexOf(photo);
  setZoom(false);
  image.src = 'images/' + photo.file;
  image.alt = pick(photo.note);
  dialog.querySelector('#caption').textContent = pick(photo.name);
  dialog.querySelector('p').textContent = pick(photo.note);
  dialog.querySelector('#position').textContent = pad(index + 1) + ' / ' + pad(list.length);
  if (!dialog.open) {
    opener = sheet.children[index];
    dialog.showModal();
  }
  Array.from(reel.children).forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  reel.scrollLeft = reel.children[index].offsetLeft - reel.clientWidth / 2 + 25;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    image.animate([{opacity: .25, clipPath:'inset(0 8%)'}, {opacity: 1, clipPath:'inset(0)'}], {duration: 360});
  }
}
function select(photo) {
  history.replaceState(null, '', '#' + photo.id);
  show(photo);
}
function step(by) {
  select(list[(list.indexOf(current) + by + list.length) % list.length]);
}
function route() {
  const photo = photos.find(item => '#' + item.id === location.hash);
  if (photo) show(photo);
  else dialog.close();
}

dialog.addEventListener('close', () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  opener?.focus();
});
dialog.querySelector('#close').onclick = () => dialog.close();
dialog.querySelector('#prev').onclick = () => step(-1);
dialog.querySelector('#next').onclick = () => step(1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowRight') step(1);
  if (event.key === 'ArrowLeft') step(-1);
};
zoom.onclick = () => setZoom(!expanded);
function pan(x, y) {
  const box = stage.getBoundingClientRect();
  const px = (x - box.left) / box.width;
  const py = (y - box.top) / box.height;
  image.style.transformOrigin = px * 100 + '% ' + py * 100 + '%';
}
let start;
stage.onpointerdown = event => {
  start = event.clientX;
  stage.setPointerCapture(event.pointerId);
};
stage.onpointermove = event => {
  if (expanded) pan(event.clientX, event.clientY);
};
stage.onpointerup = event => {
  const distance = event.clientX - start;
  if (Math.abs(distance) > 32) {
    if (!expanded) step(distance < 0 ? 1 : -1);
  } else {
    setZoom(!expanded);
    if (expanded) pan(event.clientX, event.clientY);
  }
};
categories.forEach((button, i) => { button.onclick = () => filter(i); });
window.addEventListener('hashchange', route);
window.addEventListener('languagechanged', () => {
  filter(category);
  route();
});
filter(0);
route();
