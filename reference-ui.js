(() => {
  const stats = document.querySelector('#catalogStats');
  if (stats) {
    fetch('knowledge/quality.json').then(response => response.json()).then(({byDataset}) => {
      const entries = [
        [window.professionsData.length, ['профессия','профессии','профессий'], '#profession-catalog'],
        [byDataset.processes.records, ['процесс','процесса','процессов'], 'processes.html'],
        [byDataset.materials.records, ['материал','материала','материалов'], 'materials.html']
      ];
      stats.replaceChildren(...entries.map(([count, forms, href]) => {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = count + ' ' + plural(count, forms);
        return link;
      }));
    }).catch(() => { /* Keep the static introduction offline. */ });
  }

  const footer = document.querySelector('footer');
  const menu = document.querySelector('#site-main-navigation');
  if (!footer || !menu) return;
  const map = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Карта разделов';
  map.append(summary);
  for (const original of menu.querySelectorAll('a')) {
    const link = document.createElement('a');
    link.href = original.getAttribute('href');
    link.textContent = original.textContent;
    map.append(link);
  }
  const sources = document.createElement('a');
  sources.href = 'source-access.html';
  sources.textContent = 'Источники';
  const version = document.createElement('a');
  version.href = 'knowledge-manifest.json';
  version.textContent = 'Версия базы';
  const directory = document.createElement('div');
  directory.className = 'reference-directory';
  directory.append(map, sources, version);
  if (!footer.querySelector('a[href^="mailto:"],a[href="https://t.me/evosif"]')) {
    const contact = document.createElement('a');
    contact.href = 'https://t.me/evosif';
    contact.textContent = 'Связаться в Telegram';
    directory.append(contact);
  }
  footer.prepend(directory);
  fetch(version.href).then(response => response.json()).then(data => {
    if (data.version) version.textContent += ' · ' + data.version;
  }).catch(() => {});
})();
