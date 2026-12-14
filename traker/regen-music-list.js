#!/usr/bin/env node
// Пересобирает список музыки из аудиофайлов в этой же папке.
// Обновляет music.json (для http/Pages) и music-list.js (резерв для file://).
// Запуск: node regen-music-list.js
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const exts = ['.mp3', '.opus', '.ogg', '.oga', '.m4a', '.aac', '.wav', '.flac', '.mid', '.midi'];

const files = fs.readdirSync(dir)
  .filter((f) => {
    const p = path.join(dir, f);
    return exts.includes(path.extname(f).toLowerCase()) && fs.statSync(p).isFile();
  })
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

// music.json — источник для fetch на Pages/http
fs.writeFileSync(
  path.join(dir, 'music.json'),
  JSON.stringify(files, null, 2) + '\n',
  'utf8'
);

// music-list.js — резервный список, когда сайт открыт через file:// (fetch не работает)
const js =
  '// Автогенерация: regen-music-list.js. Не править руками.\n' +
  'window.MUSIC_TRACKS = ' + JSON.stringify(files) + ';\n';
fs.writeFileSync(path.join(dir, 'music-list.js'), js, 'utf8');

console.log('Список обновлён: ' + files.length + ' файл(ов).');
