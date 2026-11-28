// Генератор QR и листа визиток под печать.
//
//   node tools/make-qr.js                      — адрес по умолчанию (BASE ниже)
//   node tools/make-qr.js https://c9.fitotech.lu — запасной вариант, если DNS
//                                                  на hespera.art ещё не разошёлся
//
// Кладёт в qr/: по SVG на человека плюс print-cards.html — A4 с восемью
// визитками 85×55 мм. Печатать из браузера: поля «нет», масштаб 100%.
//
// Модуль qrcode не ставится в Hub (это разовый инструмент) — берём его из
// соседнего проекта CRM, где он уже есть.
'use strict';

const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'https://c9.hespera.art';
const HERE = path.join(__dirname, '..');
const OUT = path.join(HERE, 'qr');

const QR_PATHS = [
  path.join(HERE, 'node_modules/qrcode'),
  path.join(HERE, '../../../CRM/node_modules/qrcode'),
];
let QRCode = null;
for (const p of QR_PATHS) {
  try { QRCode = require(p); break; } catch (_) { /* следующий */ }
}
if (!QRCode) {
  console.error('Модуль qrcode не найден. Поставь его:  npm i qrcode  (или проверь путь к CRM)');
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(path.join(HERE, 'card-people.json'), 'utf8'));
const people = cfg.people.filter((p) => p.slug && p.name);
const brand = cfg.brand || {};
const logo = fs.readFileSync(path.join(HERE, 'public/card/hespera-logo.svg'), 'utf8')
  .replace(/<\?xml[^>]*\?>/, '').trim();

fs.mkdirSync(OUT, { recursive: true });

// Уровень коррекции M: логотип поверх кода не кладём, запаса хватает,
// а модули остаются крупными — это важнее, код будут снимать с бумаги
// в руках, под углом и при выставочном освещении.
const opts = { errorCorrectionLevel: 'M', margin: 2, type: 'svg', color: { dark: '#1d1d1f', light: '#ffffff' } };

(async () => {
  const cards = [];
  for (const p of [...people, { slug: '', name: brand.name || 'Hespera', title_en: 'Both of us', org: '' }]) {
    const url = BASE + '/card' + (p.slug ? '/' + p.slug : '');
    const svg = await QRCode.toString(url, opts);
    const file = path.join(OUT, (p.slug || 'both') + '.svg');
    fs.writeFileSync(file, svg);
    console.log(`${url}  →  ${path.relative(HERE, file)}`);
    if (p.slug) cards.push({ p, url, svg });
  }

  // Лист печати: по две визитки каждого, восемь штук на A4.
  const one = (c) => `
    <div class="c">
      <div class="l">${logo}</div>
      <div class="t">
        <div class="n">${c.p.name}</div>
        <div class="r">${[c.p.title_en, c.p.org].filter(Boolean).join(' · ')}</div>
        ${c.p.email ? `<div class="w">${c.p.email}</div>` : ''}
        ${c.p.phone ? `<div class="w">${c.p.phone}</div>` : ''}
      </div>
      <div class="q">${c.svg}</div>
      <div class="u">${c.url.replace(/^https?:\/\//, '')}</div>
    </div>`;

  const PER_PERSON = 4;
  const seq = [];
  for (const c of cards) for (let i = 0; i < PER_PERSON; i++) seq.push(c);

  const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><title>Hespera — визитки с QR</title>
<style>
  @page { size: A4; margin: 10mm; }
  body { margin: 0; font-family: -apple-system, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1d1d1f; }
  .sheet { display: grid; grid-template-columns: 85mm 85mm; gap: 6mm 8mm; justify-content: center; }
  .c { width: 85mm; height: 55mm; border: 1px dashed #c8c8c6; border-radius: 2mm;
       padding: 5mm 5mm 4mm; box-sizing: border-box; display: grid;
       grid-template-columns: 1fr 26mm; grid-template-rows: auto 1fr auto; column-gap: 4mm; }
  .l { grid-column: 1; }
  .l svg { width: 32mm; height: auto; display: block; }
  .t { grid-column: 1; align-self: center; }
  .n { font-size: 11pt; font-weight: 600; letter-spacing: -.01em; }
  .r { font-size: 8pt; color: #6e6e73; margin-top: .6mm; }
  .w { font-size: 8pt; color: #3f6b38; margin-top: .6mm; }
  .q { grid-column: 2; grid-row: 1 / span 2; align-self: center; }
  .q svg { width: 26mm; height: 26mm; display: block; }
  .u { grid-column: 1 / span 2; font-size: 7pt; color: #6e6e73; align-self: end; }
  @media screen { body { background: #f6f4ee; padding: 10mm 0; } .c { background: #fff; } }
</style></head>
<body><div class="sheet">${seq.map(one).join('')}</div></body></html>`;

  fs.writeFileSync(path.join(OUT, 'print-cards.html'), html);
  console.log(`лист печати  →  qr/print-cards.html  (${seq.length} визиток на A4)`);
})();
