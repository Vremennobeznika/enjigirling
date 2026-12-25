'use strict';
for (const article of document.querySelectorAll('.prompt-card')) {
  const box = article.querySelector('pre');
  const status = article.querySelector('[role="status"]');
  const copy = article.querySelector('.prompt-copy');
  const download = article.querySelector('.prompt-download');
  copy.hidden = false;
  download.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(box.textContent);
      status.textContent = 'Промпт скопирован.';
    } catch {
      const selection = window.getSelection();
      if (!selection) { status.textContent = 'Выделите и скопируйте текст вручную.'; return; }
      box.closest("details").open = true;
      const range = document.createRange();
      range.selectNodeContents(box);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Текст выделен. Скопируйте его вручную.';
    }
  });
  download.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([box.textContent + '\n'], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = article.id + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Файл подготовлен к скачиванию.';
  });
}

const cards = [...document.querySelectorAll('.prompt-card')];
const topics = document.querySelector('nav[aria-label="Темы промптов"]');
const searchBox = document.createElement('input');
searchBox.type = 'search';
searchBox.placeholder = 'Поиск по названию и тексту промпта';
searchBox.setAttribute('aria-label', searchBox.placeholder);
const found = document.createElement('output');
topics.before(searchBox, found);
const normalize = text => text.toLowerCase().replaceAll('ё', 'е');
const texts = cards.map(card => {
  const pre = card.querySelector('pre');
  const revision = document.createElement('small');
  revision.textContent = pre.textContent.split('\n')[0].match(/\bv\d+(?:\.\d+)*/i)?.[0] || 'Версия не указана';
  card.querySelector('h3').append(' ', revision);
  card.append(card.querySelector('.prompt-controls'), card.querySelector('.prompt-status'));
  return normalize(card.textContent);
});
function filterPrompts() {
  const query = normalize(searchBox.value.trim());
  cards.forEach((card, i) => { card.hidden = !texts[i].includes(query); });
  for (const group of document.querySelectorAll('.prompt-group')) {
    group.hidden = !group.querySelector('.prompt-card:not([hidden])');
  }
  topics.hidden = !!query;
  found.textContent = 'Найдено: ' + cards.filter(card => !card.hidden).length;
}
searchBox.addEventListener('input', filterPrompts);
filterPrompts();
