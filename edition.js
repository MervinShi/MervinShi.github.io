const language = document.querySelector('#language');
let locale;
function translate(lang) {
  locale = lang;
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-lang-zh]').forEach(el => {
    el.textContent = el.getAttribute('data-lang-' + lang);
  });
  language.textContent = lang === 'en' ? '中文' : 'English';
  document.title = document.querySelector('h1').textContent + ' | Mervin Shi';
  window.dispatchEvent(new Event('languagechanged'));
}
function restoreLanguage() {
  translate(localStorage.getItem('siteLanguage') === 'en' ? 'en' : 'zh');
}
language.onclick = () => {
  localStorage.setItem('siteLanguage', locale === 'en' ? 'zh' : 'en');
  restoreLanguage();
};
restoreLanguage();
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreLanguage();
});
