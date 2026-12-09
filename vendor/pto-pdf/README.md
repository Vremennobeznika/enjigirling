# Локальные зависимости экспорта PDF

- pdf-lib 1.17.1: dist/pdf-lib.min.js from npm package `pdf-lib` (MIT, licence included).
- @pdf-lib/fontkit 1.1.1: dist/fontkit.umd.min.js from npm package `@pdf-lib/fontkit` (MIT; Andrew Dillon / Devon Govett; upstream fontkit licence included).
- DejaVu Sans: локально сделанное подмножество TrueType с кириллицей, латиницей и типовыми знаками. Лицензия и уведомления включены.

Архивы поставки сверены с метаданными npm по SHA-512. Внешнего CDN нет; PDF создаётся в браузере из того же источника полей, что DOCX. Эти файлы загружаются только при формировании PDF.
