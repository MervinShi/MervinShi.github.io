const kind = document.querySelector('main').dataset.art;
const samples = {
  agent: [
    ['01　列出入口：封面、履历、联系。两份文件，三个入口，需要验证六种组合。', '01　List the entry points: cover, résumé panel, contact. Two files and three links make six checks.'],
    ['02　替换两份 PDF，保留原来的文件名。把三个入口接入同一套语言切换逻辑。', '02　Replace both PDFs without changing their filenames. Connect all three links to the same language switch.'],
    ['03　模拟检查：5 / 6 通过。切到英语后，封面链接仍指向中文版。', '03　Simulated check: 5 / 6 passed. The English cover still links to the Chinese PDF.'],
    ['04　将封面加入链接列表。重新切换语言，六个入口组合都指向了对应版本。', '04　Include the cover in the link list. Switch languages again: all six combinations now point to the right version.']
  ],
  companion: [
    ['你花了那么久准备，讲完却不知道大家有没有听懂。这样的落差，听起来挺让人失落的。', 'You put so much time into preparing, and you still don’t know if it came across. That sounds disappointing.'],
    ['你是从哪个瞬间开始觉得大家没听懂的？', 'Was there a moment when you started feeling like you’d lost the room?'],
    ['我们可以一起回想一下。演示里最希望大家记住的，是哪一句话？', 'Let’s look back together. What’s the one thing you wanted people to remember?']
  ],
  narrative: [
    ['午夜，末班车驶出站台。她把旧车票翻过来，背面是父亲没寄出的信，只有一行：“到家给我打个电话。”'],
    ['At midnight the last train pulled away. On the back of an old ticket she found a letter her father never sent. Just one line: “Call me when you get home.”'],
    ['午前零時、終電がホームを離れた。古い切符を裏返すと、父が出しそびれた手紙が、たった一行。「着いたら電話してな」']
  ]
};
const options = document.querySelectorAll('.controls button');
const output = document.querySelector('#output');
let selection = 0;
let timer;
function play() {
  clearInterval(timer);
  options.forEach((button, index) => button.setAttribute('aria-pressed', index === selection));
  const lines = samples[kind][selection];
  const sentence = lines[locale === 'en' ? 1 : 0] || lines[0];
  output.lang = kind === 'narrative' ? ['zh-CN', 'en', 'ja'][selection] : document.documentElement.lang;
  output.textContent = sentence;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (kind === 'companion') {
    const stream = document.createElement('span');
    stream.setAttribute('aria-hidden', 'true');
    output.setAttribute('aria-label', sentence);
    output.replaceChildren(stream);
    let cursor = 0;
    timer = setInterval(() => {
      cursor += locale === 'en' ? 3 : 1;
      stream.textContent = sentence.slice(0, cursor);
      if (cursor >= sentence.length) clearInterval(timer);
    }, 32);
  } else {
    output.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {duration: 350});
  }
}
options.forEach((button, index) => {
  button.onclick = () => {
    selection = index;
    play();
    flightLog.sample(kind, index);
  };
});
window.addEventListener('languagechanged', play);
play();
