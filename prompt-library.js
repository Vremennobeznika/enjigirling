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
