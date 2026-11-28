// ─────────────────────────────────────────────────────────────────────────────
// Карточка-обмен контактами — публичная часть Cloud9 Hub (c9.fitotech.lu/card).
//
// Человек сканирует QR и попадает на страницу: сверху кнопка «сохранить
// контакт» (отдаёт .vcf), ниже форма «оставьте свои». Отправка кладёт контакт
// в таблицу contacts, создаёт задачу в Hub на +N дней и шлёт push команде.
// Письмо-подтверждение уходит через SMTP_* (общая почта i@fitotech.lu).
//
// Маршруты монтируются ДО express.static и до SPA-фолбэка app.get('*'),
// иначе /card отдал бы index.html приложения.
// ─────────────────────────────────────────────────────────────────────────────
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONFIG_FILE = path.join(__dirname, 'card-people.json');

// ── Конфиг: перечитывается по mtime, чтобы правка людей и текстов обходилась
// без рестарта сервиса (на выставке это может понадобиться с телефона).
let cfgCache = { mtime: 0, data: null };
function config() {
  try {
    const st = fs.statSync(CONFIG_FILE);
    if (st.mtimeMs !== cfgCache.mtime) {
      cfgCache = { mtime: st.mtimeMs, data: JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) };
    }
  } catch (e) {
    if (!cfgCache.data) throw new Error('card-people.json не читается: ' + e.message);
    console.error('[CARD] конфиг не перечитан, работаю на старом:', e.message);
  }
  return cfgCache.data;
}

const ROLES = ['seeds', 'parts', 'grower', 'distributor', 'chef', 'restaurant', 'other'];

// Подписи для своих: хаб по-русски, а T.en.role — это то, что видит гость.
// Variable name kept `ROLES_RU` (used by callers) but values are now English —
// the Fito hub runs in English for the whole team.
const ROLES_RU = {
  seeds: 'Seeds', parts: 'Components', grower: 'Growers',
  distributor: 'Distributors', chef: 'Chefs', restaurant: 'Restaurants',
  other: 'Other',
};

const T = {
  en: {
    save: 'Save our contact',
    saveBoth: 'Save both contacts',
    swapTitle: 'Leave yours',
    swapLead: (give) => `Tell us who you are and we'll send you ${give}.`,
    who: 'You are',
    role: {
      seeds: 'Seeds', parts: 'Components', grower: 'Grower / buyer',
      distributor: 'Distributor', chef: 'Chef', restaurant: 'Restaurant',
      other: 'Something else',
    },
    name: 'Your name', company: 'Company', email: 'Email', phone: 'Phone',
    note: 'Anything we should remember',
    addNote: '+ Add a note',
    send: 'Send',
    sending: 'Sending…',
    notice: 'We email you once with the materials. Nothing else without your OK.',
    okTitle: 'Got it — thank you.',
    okBody: 'The materials are on their way to your inbox. We’ll follow up within a few days.',
    errName: 'Please add your name',
    errWay: 'Add an email or a phone — otherwise we can’t reach you',
    errMail: 'That email looks off',
    errSend: 'Did not go through. Try again, or write to us directly.',
    langOther: 'Česky',
  },
  cs: {
    save: 'Uložit náš kontakt',
    saveBoth: 'Uložit oba kontakty',
    swapTitle: 'Nechte nám svůj',
    swapLead: (give) => `Napište, kdo jste, a pošleme vám ${give}.`,
    who: 'Jste',
    role: {
      seeds: 'Osiva', parts: 'Komponenty', grower: 'Pěstitel / kupující',
      distributor: 'Distributor', chef: 'Šéfkuchař', restaurant: 'Restaurace',
      other: 'Něco jiného',
    },
    name: 'Vaše jméno', company: 'Firma', email: 'E-mail', phone: 'Telefon',
    note: 'Co si máme zapamatovat',
    addNote: '+ Přidat poznámku',
    send: 'Odeslat',
    sending: 'Posílám…',
    notice: 'Pošleme vám jeden e-mail s materiály. Nic dalšího bez vašeho svolení.',
    okTitle: 'Máme to — děkujeme.',
    okBody: 'Materiály jsou na cestě do vaší pošty. Ozveme se během několika dní.',
    errName: 'Doplňte prosím jméno',
    errWay: 'Doplňte e-mail nebo telefon, jinak se vám neozveme',
    errMail: 'Ten e-mail nevypadá správně',
    errSend: 'Neprošlo to. Zkuste to znovu, nebo nám napište přímo.',
    langOther: 'English',
  },
};

function pickLang(req) {
  const q = String(req.query.lang || '').toLowerCase();
  if (q === 'cs' || q === 'en') return q;
  const al = String(req.headers['accept-language'] || '').toLowerCase();
  return /\bcs\b|\bsk\b/.test(al) ? 'cs' : 'en';
}

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// ── vCard ────────────────────────────────────────────────────────────────────
// Экранирование по RFC 6350 и переводы строк CRLF: iOS молча не импортирует
// карточку с одиночным \n.
const vesc = (s) => String(s == null ? '' : s)
  .replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

function vcardFor(p, lang) {
  const parts = String(p.name || '').trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : '';
  const first = parts.join(' ');
  const title = p.title_en || '';
  const L = ['BEGIN:VCARD', 'VERSION:3.0'];
  L.push(`N:${vesc(last)};${vesc(first)};;;`);
  L.push(`FN:${vesc(p.name)}`);
  if (p.org) L.push(`ORG:${vesc(p.org)}`);
  if (title) L.push(`TITLE:${vesc(title)}`);
  if (p.phone) L.push(`TEL;TYPE=CELL,VOICE:${vesc(p.phone)}`);
  if (p.email) L.push(`EMAIL;TYPE=INTERNET,WORK:${vesc(p.email)}`);
  if (p.site) L.push(`URL:${vesc(p.site)}`);
  if (p.linkedin) L.push(`X-SOCIALPROFILE;TYPE=linkedin:${vesc(p.linkedin)}`);
  L.push('END:VCARD');
  return L.join('\r\n') + '\r\n';
}

// ── Страница ─────────────────────────────────────────────────────────────────
function renderPage({ people, lang, slug, cfg }) {
  const t = T[lang];
  const brand = cfg.brand || {};
  const one = people.length === 1 ? people[0] : null;
  const vcfHref = one ? `/card/${encodeURIComponent(one.slug)}/contact.vcf` : '/card/contacts.vcf';
  const give = ((cfg.giveaway || {}).other || {})[lang] || 'our materials';
  const tagline = brand['tagline_' + lang] || brand.tagline_en || '';

  // Нативный select вместо чипсов: занимает одну строку, рядом с Name,
  // форма стала короче и Send виден без пролистывания. Пустое значение по
  // умолчанию — предвыбранная роль врёт в сегментах, если человек её не
  // трогал.
  const roleOpts = ROLES.map((r) => `<option value="${r}">${esc(t.role[r])}</option>`).join('');

  const who = people.map((p) => {
    const title = p.title_en || '';
    const lines = [title, p.org].filter(Boolean).join(' · ');
    const ways = [
      p.phone ? `<a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${esc(p.phone)}</a>` : '',
      p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : '',
    ].filter(Boolean).join('<span class="dot">·</span>');
    return `
      <div class="person">
        <div class="pname">${esc(p.name)}</div>
        ${lines ? `<div class="prole">${esc(lines)}</div>` : ''}
        ${ways ? `<div class="pways">${ways}</div>` : ''}
      </div>`;
  }).join('');

  const giveMap = JSON.stringify(
    Object.fromEntries(ROLES.map((r) => [r, ((cfg.giveaway || {})[r] || {})[lang] || give])),
  );
  const other = lang === 'en' ? 'cs' : 'en';
  const langHref = (slug ? `/card/${encodeURIComponent(slug)}` : '/card') + `?lang=${other}`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(brand.name || 'Contact')}${one ? ' — ' + esc(one.name) : ''}</title>
<style>
  :root {
    --paper: #f6f4ee; --card: #fbfbf9; --ink: #1d1d1f; --muted: #6e6e73;
    --green: #3f6b38; --green-dark: #32562d; --line: #e4e4e2; --soft: #eef2e6;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 14px 16px 28px; background: var(--paper); color: var(--ink);
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  .wrap { max-width: 420px; margin: 0 auto; }
  .card {
    background: var(--card); border: 1px solid var(--line); border-radius: 18px;
    padding: 18px 18px 14px; box-shadow: 0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.04);
  }
  .logo { display: block; width: 120px; max-width: 55%; margin: 0 auto 4px; }
  .tagline { text-align: center; color: var(--muted); font-size: 13px; font-style: italic; margin: 0 0 12px; }
  .person + .person { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); }
  .pname { font-size: 18px; font-weight: 600; letter-spacing: -.01em; }
  .prole { color: var(--muted); font-size: 14px; margin-top: 2px; }
  .pways { font-size: 14px; margin-top: 4px; }
  .pways a { color: var(--green); text-decoration: none; }
  .dot { color: var(--line); margin: 0 7px; }
  .btn {
    display: block; width: 100%; margin: 14px 0 0; padding: 13px 18px; border: 0; border-radius: 12px;
    background: var(--green); color: #fff; font-size: 16px; font-weight: 600; text-align: center;
    text-decoration: none; cursor: pointer; -webkit-appearance: none;
  }
  .btn:active { background: var(--green-dark); }
  .btn[disabled] { opacity: .6; }
  .btn.ghost { background: #fff; color: var(--green); border: 1px solid var(--green); }
  .btn.ghost:active { background: var(--soft); }
  .btn.send {
    position: sticky; bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    margin-top: 18px; box-shadow: 0 6px 18px rgba(31,45,27,.28); z-index: 5;
  }
  .swap { margin-top: 18px; }
  h2 { font-size: 17px; margin: 0 0 6px; letter-spacing: -.01em; }
  .lead { color: var(--muted); font-size: 14px; line-height: 1.4; margin: 0 0 10px; }
  .label { display: block; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); margin: 10px 0 5px; }
  input[type=text], input[type=email], input[type=tel], textarea {
    width: 100%; padding: 11px 12px; border: 1px solid var(--line); border-radius: 10px;
    background: #fff; color: var(--ink); font-size: 16px; font-family: inherit;
  }
  textarea { min-height: 52px; resize: vertical; }
  input:focus, textarea:focus { outline: 2px solid var(--soft); border-color: var(--green); }
  .row { display: flex; gap: 10px; }
  .row .col-name { flex: 1.6; min-width: 0; }
  .row .col-role { flex: 1; min-width: 0; }
  select {
    width: 100%; padding: 11px 32px 11px 12px; border: 1px solid var(--line); border-radius: 10px;
    background: #fff
      linear-gradient(45deg, transparent 50%, var(--muted) 50%)
      calc(100% - 15px) 55% / 5px 5px no-repeat,
      linear-gradient(135deg, var(--muted) 50%, transparent 50%)
      calc(100% - 10px) 55% / 5px 5px no-repeat,
      #fff;
    color: var(--ink); font-size: 16px; font-family: inherit;
    appearance: none; -webkit-appearance: none;
  }
  select:focus { outline: 2px solid var(--soft); border-color: var(--green); }
  .more { display: inline-block; margin: 10px 0 0; padding: 0; border: 0; background: none;
          color: var(--green); font-size: 14px; font-family: inherit; cursor: pointer; }
  .notice { color: var(--muted); font-size: 12px; line-height: 1.4; margin: 10px 0 0; }
  .err { color: #c0392b; font-size: 14px; margin: 12px 0 0; min-height: 1px; }
  .done { text-align: center; padding: 10px 0 4px; }
  .done h2 { font-size: 20px; margin-bottom: 8px; }
  .done p { color: var(--muted); font-size: 14px; line-height: 1.5; margin: 0; }
  .tick { width: 46px; height: 46px; margin: 0 auto 14px; border-radius: 50%; background: var(--soft);
          display: flex; align-items: center; justify-content: center; color: var(--green); font-size: 24px; }
  .foot { text-align: center; margin-top: 18px; }
  .foot a { color: var(--muted); font-size: 13px; text-decoration: none; }
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <img class="logo" src="/card/fitotech-logo.svg" alt="${esc(brand.name || '')}">
    ${tagline ? `<p class="tagline">${esc(tagline)}</p>` : ''}

    ${who}

    <a class="btn ghost" href="${esc(vcfHref)}" download>${esc(one ? t.save : t.saveBoth)}</a>

    <div class="swap" id="swap">
      <h2>${esc(t.swapTitle)}</h2>
      <p class="lead" id="lead">${esc(t.swapLead(give))}</p>

      <form id="f" novalidate>
        <div class="row">
          <div class="col-name">
            <label class="label" for="n">${esc(t.name)}</label>
            <input id="n" name="name" type="text" autocomplete="name" autocapitalize="words" required>
          </div>
          <div class="col-role">
            <label class="label" for="r">${esc(t.who)}</label>
            <select id="r" name="role">
              <option value="" selected></option>
              ${roleOpts}
            </select>
          </div>
        </div>

        <label class="label" for="c">${esc(t.company)}</label>
        <input id="c" name="company" type="text" autocomplete="organization">

        <label class="label" for="e">${esc(t.email)}</label>
        <input id="e" name="email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false">

        <label class="label" for="p">${esc(t.phone)}</label>
        <input id="p" name="phone" type="tel" autocomplete="tel">

        <button class="more" id="more" type="button">${esc(t.addNote)}</button>
        <div id="noteBox" hidden>
          <label class="label" for="m">${esc(t.note)}</label>
          <textarea id="m" name="note" maxlength="500"></textarea>
        </div>

        <p class="err" id="err"></p>
        <button class="btn send" id="go" type="submit">${esc(t.send)}</button>
        <p class="notice">${esc(t.notice)}</p>
      </form>
    </div>
  </div>

  <div class="foot"><a href="${esc(brand.site || '#')}">${esc((brand.site || '').replace(/^https?:\/\//, ''))}</a></div>
</div>

<script>
(function () {
  var GIVE = ${giveMap};
  var LANG = ${JSON.stringify(lang)};
  var OWNER = ${JSON.stringify(slug || '')};
  var TXT = ${JSON.stringify({
    sending: t.sending, send: t.send, errName: t.errName, errWay: t.errWay,
    errMail: t.errMail, errSend: t.errSend, okTitle: t.okTitle, okBody: t.okBody,
  })};
  var f = document.getElementById('f');
  var err = document.getElementById('err');
  var go = document.getElementById('go');
  var lead = document.getElementById('lead');
  var leadTpl = lead.textContent;
  var more = document.getElementById('more');
  more.addEventListener('click', function () {
    document.getElementById('noteBox').hidden = false;
    more.hidden = true;
    document.getElementById('m').focus();
  });

  // Приманка меняется под выбранную роль: «пошлём вам <то, что ему нужно>».
  function role() { return f.role.value || 'other'; }
  var base = leadTpl;
  f.addEventListener('change', function (e) {
    if (e.target.name !== 'role') return;
    var g = GIVE[role()];
    if (!g) return;
    var cur = GIVE.other;
    lead.textContent = base.indexOf(cur) > -1 ? base.replace(cur, g) : base;
  });

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    err.textContent = '';
    var d = {
      name: f.name.value.trim(), company: f.company.value.trim(),
      email: f.email.value.trim(), phone: f.phone.value.trim(),
      note: f.note.value.trim(), role: role(), lang: LANG, owner: OWNER,
    };
    if (d.name.length < 2) { err.textContent = TXT.errName; f.name.focus(); return; }
    if (!d.email && !d.phone) { err.textContent = TXT.errWay; f.email.focus(); return; }
    if (d.email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(d.email)) { err.textContent = TXT.errMail; f.email.focus(); return; }

    go.disabled = true; go.textContent = TXT.sending;
    fetch('/api/card/exchange', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d),
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r); }).then(function () {
      var box = document.getElementById('swap');
      box.className = 'swap done';
      box.innerHTML = '<div class="tick">&#10003;</div><h2></h2><p></p>';
      box.querySelector('h2').textContent = TXT.okTitle;
      box.querySelector('p').textContent = TXT.okBody;
    }).catch(function () {
      go.disabled = false; go.textContent = TXT.send;
      err.textContent = TXT.errSend;
    });
  });
})();
</script>
</body>
</html>`;
}

// ── Монтирование ─────────────────────────────────────────────────────────────
function mountCard(router, ctx) {
  const { db, auth, authPage, express, rateLimit, nodemailer, sendPushAll, luxNow, addDays, BASE, UPLOAD_DIR } = ctx;

  db.exec(`
    CREATE TABLE IF NOT EXISTS card_people (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      slug       TEXT UNIQUE NOT NULL,
      user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name       TEXT NOT NULL,
      title_en   TEXT, title_cs TEXT,   -- title_cs больше не используется: должность одна

      org        TEXT, email TEXT, phone TEXT, linkedin TEXT, site TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      active     INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Первый запуск: люди переезжают из card-people.json в базу, дальше правятся
  // на /card/me. JSON остаётся источником бренда, события и приманок.
  if (!db.prepare('SELECT COUNT(*) c FROM card_people').get().c) {
    const seed = (config().people || []).filter((p) => p && p.slug && p.name);
    const ins = db.prepare(`
      INSERT INTO card_people (slug, user_id, name, title_en, org, email, phone, linkedin, site, sort_order)
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `);
    // user_id из JSON проверяем по базе: несуществующий валит вставку по
    // FOREIGN KEY, и сервис не поднимается вообще.
    const seedUid = (id) => (id && db.prepare('SELECT id FROM users WHERE id = ?').get(id) ? id : null);
    seed.forEach((p, i) => ins.run(p.slug, seedUid(p.user_id), p.name, p.title_en || null,
      p.org || null, p.email || null, p.phone || null, p.linkedin || null, p.site || null, i));
    if (seed.length) console.log(`[CARD] перенесено в базу: ${seed.length} чел.`);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      company    TEXT,
      email      TEXT,
      phone      TEXT,
      role       TEXT NOT NULL DEFAULT 'other',
      note       TEXT,
      lang       TEXT,
      owner      TEXT,
      event_tag  TEXT,
      notice     TEXT,
      ip         TEXT,
      mailed     INTEGER NOT NULL DEFAULT 0,
      task_id    INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_contacts_created ON contacts(created_at);

    -- Сканирования карточки. Один человек за день считается один раз: иначе
    -- тот, кто открыл страницу трижды, выглядел бы тремя посетителями.
    CREATE TABLE IF NOT EXISTS card_views (
      id      INTEGER PRIMARY KEY AUTOINCREMENT,
      day     TEXT NOT NULL,
      slug    TEXT NOT NULL DEFAULT '',
      who     TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_views_uniq ON card_views(day, slug, who);
  `);
  db.exec(`
    -- Контакт может висеть на нескольких задачах (первая встреча, потом
    -- отправка образцов, потом договор), а на задаче — несколько человек
    -- из одной компании. Поэтому связь отдельной таблицей, а не полем.
    CREATE TABLE IF NOT EXISTS task_contacts (
      task_id    INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      contact_id INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (task_id, contact_id)
    );
    CREATE INDEX IF NOT EXISTS idx_tc_contact ON task_contacts(contact_id);
  `);

  // Откуда контакт: 'card' — человек заполнил форму сам, 'scan' — мы вбили
  // его с бумажной визитки. Без этого «что даёт QR» не на что считать.
  try { db.exec("ALTER TABLE contacts ADD COLUMN source TEXT NOT NULL DEFAULT 'card'"); } catch (_) {}
  // Фото бумажной визитки. Раньше вкладывалось в автозадачу; на fito-инстансе
  // автозадачу отключили (C9_NO_AUTOTASK=1), и фото живёт прямо у контакта,
  // чтобы по нему через неделю можно было перечитать неправильно распознанное.
  try { db.exec('ALTER TABLE contacts ADD COLUMN photo TEXT'); } catch (_) {}

  // На fito-инстансе задача из контакта не создаётся автоматически — задачи
  // ставятся только когда надо что-то сделать, и Вадим решает это сам. На
  // Hespera флаг не выставлен, поведение прежнее (контакт с выставки сразу
  // попадает в follow-up в группу события).
  const AUTO_TASK = process.env.C9_NO_AUTOTASK !== '1';

  // Письмо гостю уходит с фитотеховской почты (SMTP_* из /etc/fitotech/env).
  // Это Fito-инстанс хаба — бренд Fitotech, никакой Hespera-переменной здесь нет.
  const mailer = process.env.SMTP_USER ? nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  }) : null;
  if (!mailer) console.warn('[CARD] SMTP_* не заданы — контакты пишутся, письмо гостю не уходит');
  const FROM = process.env.SMTP_FROM || 'Fitotech <i@fitotech.lu>';

  // Посетителей считаем по хешу, а не по адресу: для «сколько людей» этого
  // достаточно, а хранить чужие IP на всякий случай незачем.
  let VIEW_SALT = (db.prepare("SELECT value FROM settings WHERE key='card_view_salt'").get() || {}).value;
  if (!VIEW_SALT) {
    VIEW_SALT = crypto.randomBytes(16).toString('hex');
    db.prepare('INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)').run('card_view_salt', VIEW_SALT);
  }

  const people = () => db.prepare('SELECT * FROM card_people WHERE active = 1 ORDER BY sort_order, id').all();
  const person = (slug) => db.prepare('SELECT * FROM card_people WHERE slug = ? AND active = 1').get(slug) || null;

  // user_id из конфига проверяем по базе: опечатка в card-people.json иначе
  // валит вставку задачи по FOREIGN KEY, и контакт остаётся без напоминания.
  const uidOf = (p) => {
    if (!p || !p.user_id) return null;
    const u = db.prepare('SELECT id FROM users WHERE id = ?').get(p.user_id);
    if (!u) console.warn(`[CARD] user_id ${p.user_id} (${p.slug}) в базе нет — задача будет без исполнителя`);
    return u ? u.id : null;
  };

  // ── Публичная страница
  // Считаем, что карточку открыли. Свои заходы не в счёт: у нас в браузере
  // лежит кука Hub, и без этой проверки собственные проверки страницы
  // раздули бы статистику вдвое.
  const countView = (req, slug) => {
    if (String(req.headers.cookie || '').includes('c9t=')) return;
    try {
      const who = crypto.createHash('sha256')
        .update(VIEW_SALT + '|' + (req.ip || '') + '|' + (req.headers['user-agent'] || '')).digest('hex').slice(0, 16);
      db.prepare('INSERT OR IGNORE INTO card_views (day, slug, who) VALUES (?,?,?)')
        .run(luxNow().date, slug || '', who);
    } catch (e) { console.error('[CARD] счётчик:', e.message); }
  };

  router.get(['/card', '/c'], (req, res) => {
    const cfg = config();
    const list = people();
    if (!list.length) return res.status(503).type('text').send('card-people.json is empty');
    countView(req, '');
    res.type('html').send(renderPage({ people: list, lang: pickLang(req), slug: '', cfg }));
  });

  // .vcf — ДО '/card/:slug', иначе страница перехватит имя файла как slug.
  router.get('/card/contacts.vcf', (req, res) => {
    const lang = pickLang(req);
    const body = people().map((p) => vcardFor(p, lang)).join('');
    res.set('Content-Type', 'text/vcard; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="fitotech.vcf"');
    res.send(body);
  });

  router.get('/card/:slug/contact.vcf', (req, res, next) => {
    const p = person(req.params.slug);
    if (!p) return next();
    res.set('Content-Type', 'text/vcard; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename="${p.slug}.vcf"`);
    res.send(vcardFor(p, pickLang(req)));
  });

  // Неизвестный slug уходит в next(): так /card/fitotech-logo.svg достаётся
  // express.static, который смонтирован ниже.
  router.get('/card/:slug', (req, res, next) => {
    const p = person(req.params.slug);
    if (!p) return next();
    countView(req, p.slug);
    res.type('html').send(renderPage({ people: [p], lang: pickLang(req), slug: p.slug, cfg: config() }));
  });

  // ── Сохранение контакта ──────────────────────────────────────────────────
  // Общее для двух входов: гость заполнил форму сам (/card) или мы вбили его
  // с бумажной визитки (/card/scan). Контакт — в таблицу, задача — в группу
  // выставки, подробности — первым комментарием (в tasks.notes писать
  // бесполезно: заметки задач мигрированы в comments, и UI показывает их).
  function saveContact({ name, company, email, phone, role, note, lang, owner, notice, ip, uid, source }) {
    const ev = config().event || {};
    // Заголовок задачи, группа и push — наши, внутренние: всегда на одном языке,
    // независимо от того, на каком языке человек заполнял карточку.
    const evLabel = ev.label_en || 'Expo';

    const info = db.prepare(`
      INSERT INTO contacts (name, company, email, phone, role, note, lang, owner, event_tag, notice, ip, source)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(name, company || null, email || null, phone || null, role, note || null, lang,
           owner ? owner.slug : null, ev.tag || null, notice || null, ip || null, source || 'card');
    const contactId = Number(info.lastInsertRowid);

    let taskId = null;
    if (AUTO_TASK) {
      try {
        const groupName = ev['label_en'] || 'Expo';
        let g = db.prepare('SELECT id FROM groups WHERE name = ?').get(groupName);
        if (!g) {
          const gi = db.prepare('INSERT INTO groups (name, created_by) VALUES (?,?)').run(groupName, uid);
          g = { id: Number(gi.lastInsertRowid) };
        }
        const due = addDays(luxNow().date, parseInt(ev.followup_days || 3, 10));
        const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) m FROM tasks').get().m) + 1;
        const title = `${evLabel}: ${name}${company ? ' — ' + company : ''}`;
        const ti = db.prepare(`
          INSERT INTO tasks (title, due_date, priority, assignee_id, group_id, sort_order, created_by, source, source_key)
          VALUES (?,?,?,?,?,?,?,?,?)
        `).run(title, due, role === 'grower' ? 1 : 0, uid, g.id, nextOrder, uid, 'card', `card:${contactId}`);
        taskId = Number(ti.lastInsertRowid);

        const body = [
          `${T.en.role[role]}${owner ? ' · ' + owner.name : ''}`,
          email ? `✉︎ ${email}` : '',
          phone ? `☎ ${phone}` : '',
          company ? `🏢 ${company}` : '',
          note ? `\n${note}` : '',
        ].filter(Boolean).join('\n');
        db.prepare('INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)').run(taskId, uid, body);
        db.prepare('UPDATE contacts SET task_id = ? WHERE id = ?').run(taskId, contactId);
        db.prepare('INSERT OR IGNORE INTO task_contacts (task_id, contact_id) VALUES (?,?)').run(taskId, contactId);
      } catch (e) {
        console.error('[CARD] задача не создана:', e.message);
      }
    }
    return { contactId, taskId, evLabel };
  }

  // ── Приём контакта
  const exchangeLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false,
  });

  router.post('/api/card/exchange', exchangeLimiter, (req, res) => {
    const cfg = config();
    const b = req.body || {};
    const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

    const name = s(b.name, 80);
    const email = s(b.email, 120);
    const phone = s(b.phone, 40);
    if (name.length < 2) return res.status(400).json({ error: 'name' });
    if (!email && !phone) return res.status(400).json({ error: 'contact' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'email' });

    const lang = b.lang === 'cs' ? 'cs' : 'en';
    const role = ROLES.includes(b.role) ? b.role : 'other';
    const company = s(b.company, 100);
    const note = s(b.note, 500);
    const owner = person(s(b.owner, 40)) || null;
    const ev = cfg.event || {};
    const evLabel = ev.label_en || 'Expo';
    const t = T[lang];

    const { contactId, taskId } = saveContact({
      name, company, email, phone, role, note, lang, owner,
      notice: t.notice, ip: req.ip || null, uid: uidOf(owner),
    });

    // Отвечаем сразу: письмо и push не должны держать человека у телефона.
    res.json({ ok: true });

    try {
      sendPushAll({
        title: `${evLabel}: ${name}`,
        body: `${T.en.role[role]}${company ? ' · ' + company : ''}${owner ? ' · ' + owner.name : ''}`,
        url: `${BASE}/#tasks`,
        tag: `card-${contactId}`,
      });
    } catch (e) { console.error('[CARD] push:', e.message); }

    if (!mailer) return;
    const giveCfg = (cfg.giveaway || {})[role] || {};
    const give = giveCfg[lang] || '';
    const giveUrl = giveCfg.url || '';
    const brand = cfg.brand || {};
    const sig = owner
      ? [owner.name, owner.title_en, owner.phone, owner.email].filter(Boolean).join('\n')
      : brand.name || '';
    // Обещать материалы и не приложить их — хуже, чем не обещать: пока в
    // giveaway.url пусто, письмо про них молчит и несёт только контакты.
    const promise = give && giveUrl
      ? (lang === 'cs' ? `\n\n${give}: ${giveUrl}` : `\n\n${give}: ${giveUrl}`)
      : '';
    const greet = lang === 'cs'
      ? `Dobrý den, ${name},\n\nděkujeme za vaše kontakty — tady jsou naše.${promise}\n\n${brand.site || ''}\n\n`
      : `Hello ${name},\n\nthanks for your details — here are ours.${promise}\n\n${brand.site || ''}\n\n`;
    const attachments = people().map((p) => ({
      filename: `${p.slug}.vcf`,
      content: vcardFor(p, lang),
      contentType: 'text/vcard; charset=utf-8',
    }));

    (async () => {
      try {
        if (email) {
          await mailer.sendMail({
            from: FROM, to: email,
            subject: lang === 'cs' ? `${brand.name} — naše kontakty` : `${brand.name} — our details`,
            text: greet + sig,
            attachments,
          });
          db.prepare('UPDATE contacts SET mailed = 1 WHERE id = ?').run(contactId);
        }
        if (brand.team_email) {
          await mailer.sendMail({
            from: FROM, to: brand.team_email,
            subject: `[${ev.tag || 'card'}] ${name}${company ? ' — ' + company : ''}`,
            text: [
              `Role: ${T.en.role[role]}`, `Name: ${name}`, company ? `Company: ${company}` : '',
              email ? `Email: ${email}` : '', phone ? `Phone: ${phone}` : '',
              note ? `Note: ${note}` : '', owner ? `Whose QR: ${owner.name}` : '',
              taskId ? `Hub task: #${taskId}` : 'Task NOT created — see logs',
            ].filter(Boolean).join('\n'),
          });
        }
      } catch (e) {
        console.error('[CARD] письмо не ушло:', e.message);
      }
    })();
  });

  // ── QR ───────────────────────────────────────────────────────────────────
  // Рисуется на сервере и кэшируется по адресу: на выставке страницу показа
  // открывают десятки раз, и каждый раз считать матрицу незачем.
  let QRCode = null;
  try { QRCode = require('qrcode'); }
  catch (_) { console.warn('[CARD] модуль qrcode не установлен — /card/qr отдаст 503'); }
  const qrCache = new Map();
  const qrSvg = async (url) => {
    if (!qrCache.has(url)) {
      qrCache.set(url, await QRCode.toString(url, {
        errorCorrectionLevel: 'M', margin: 1, type: 'svg',
        color: { dark: '#000000', light: '#ffffff' },
      }));
    }
    return qrCache.get(url);
  };
  const origin = (req) => `${req.protocol}://${req.get('host')}`;
  const cardUrl = (req, slug) => `${origin(req)}/card${slug ? '/' + slug : ''}`;

  router.get(['/card/qr', '/card/qr/:slug'], async (req, res) => {
    if (!QRCode) return res.status(503).type('text').send('qrcode not installed: npm i qrcode');
    const slug = String(req.params.slug || '').replace(/\.svg$/, '');
    if (slug && !person(slug)) return res.status(404).type('text').send('not found');
    res.set('Content-Type', 'image/svg+xml; charset=utf-8');
    res.set('Cache-Control', 'no-cache');
    res.send(await qrSvg(cardUrl(req, slug)));
  });

  // ── Экран показа: это то, что человек на выставке видит в твоём телефоне ──
  // Голый /card/show уводит к карточке вошедшего: за ним нужен логин, потому
  // что иначе не понять, чей QR показывать. Адрес со slug остаётся публичным —
  // ярлык на домашнем экране должен открываться и с протухшей сессией.
  router.get('/card/show', authPage, (req, res) => {
    const mine = db.prepare('SELECT slug FROM card_people WHERE user_id = ? AND active = 1').get(req.user.id);
    res.redirect(`${BASE}/card/${mine ? 'show/' + encodeURIComponent(mine.slug) : 'me'}`);
  });

  router.get('/card/show/:slug', (req, res) => {
    const cur = person(String(req.params.slug || ''));
    if (!cur) return res.status(404).type('text').send('no such card');
    const url = cardUrl(req, cur.slug);

    res.type('html').send(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#ffffff">
<title>QR · ${esc(cur.name)}</title>
<style>
  /* Белый фон жёстко, без тёмной темы: сканеру нужен контраст, а не красота. */
  html, body { background: #fff; color: #1d1d1f; margin: 0; height: 100%; }
  body { display: flex; flex-direction: column; align-items: center; justify-content: center;
         font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
         padding: 16px; box-sizing: border-box; -webkit-text-size-adjust: 100%; }
  .qr { width: min(86vw, 58vh); }
  .qr svg { width: 100%; height: auto; display: block; }
  .who { font-size: 19px; font-weight: 600; margin-top: 18px; text-align: center; }
  .url { color: #6e6e73; font-size: 14px; margin-top: 4px; }
  .foot { margin-top: 22px; display: flex; gap: 18px; }
  .foot a { color: #3f6b38; font-size: 14px; text-decoration: none; }
  .hint { position: fixed; bottom: 10px; left: 0; right: 0; text-align: center; color: #a1a1a6; font-size: 12px; }
  /* Выход обязан быть на самой странице: из ярлыка на домашнем экране браузерной
     кнопки «назад» нет вообще, и человек оказывается заперт на экране QR. */
  .back { position: fixed; top: calc(10px + env(safe-area-inset-top, 0px)); left: 14px;
          color: #6e6e73; font-size: 15px; text-decoration: none; padding: 6px 4px; }
</style>
</head>
<body>
  <a class="back" href="${BASE}/">← Hub</a>
  <div class="qr" id="qr"><img src="${BASE}/card/qr/${esc(cur.slug)}" alt="QR" style="width:100%;display:block"></div>
  <div class="who">${esc(cur.name)}</div>
  <div class="url">${esc(url.replace(/^https?:\/\//, ''))}</div>
  <div class="foot">
    <a href="${BASE}/card/${esc(cur.slug)}">Open card</a>
  </div>
  <div class="hint">Turn brightness to max — scans first try</div>
<script>
  // Тап по коду — во весь экран, чтобы не мешали браузерные панели.
  document.getElementById('qr').addEventListener('click', function () {
    var el = document.documentElement;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  });
</script>
</body>
</html>`);
  });

  // ── Правка контактов карточки ────────────────────────────────────────────
  const form = express.urlencoded({ extended: false, limit: '32kb' });
  const FIELDS = ['name', 'title_en', 'org', 'email', 'phone', 'linkedin', 'site'];
  const LABEL = {
    name: 'Name', title_en: 'Title', org: 'Company',
    email: 'Email', phone: 'Phone', linkedin: 'LinkedIn', site: 'Website',
  };

  function editorPage(req, saved) {
    // Своя карточка и только своя: QR личный, чужие данные тут ни при чём.
    const list = db.prepare('SELECT * FROM card_people WHERE user_id = ? ORDER BY sort_order, id').all(req.user.id);
    const users = db.prepare('SELECT id, name FROM users ORDER BY name').all();
    const row = (p) => `
      <form class="card" method="post" action="${BASE}/card/me/${p.id}">
        <div class="head">
          <h2>${esc(p.name)}</h2>
          <a class="qrlink" href="${BASE}/card/show/${esc(p.slug)}">Show QR</a>
        </div>
        ${FIELDS.map((f) => `
        <label class="label" for="${f}-${p.id}">${esc(LABEL[f])}</label>
        <input id="${f}-${p.id}" name="${f}" type="text" value="${esc(p[f] || '')}"${f === 'name' ? ' required' : ''}>`).join('')}
        <label class="check"><input type="checkbox" name="active" value="1"${p.active ? ' checked' : ''}> card active</label>
        <div class="slug">URL: /card/${esc(p.slug)}</div>
        <button type="submit">Save</button>
      </form>`;

    return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Card contacts</title>
<style>
  :root { --paper:#f6f4ee; --card:#fbfbf9; --ink:#1d1d1f; --muted:#6e6e73; --green:#3f6b38; --line:#e4e4e2; --soft:#eef2e6; }
  * { box-sizing: border-box; }
  body { margin:0; padding:24px 16px 60px; background:var(--paper); color:var(--ink);
         font-family:-apple-system, BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif;
         -webkit-text-size-adjust:100%; }
  .wrap { max-width:460px; margin:0 auto; }
  .back { display:inline-block; color:var(--muted); font-size:15px; text-decoration:none; margin-bottom:14px; }
  .top { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:6px; }
  h1 { font-size:20px; margin:0; letter-spacing:-.01em; }
  .top a { color:var(--muted); font-size:13px; text-decoration:none; }
  .lead { color:var(--muted); font-size:13px; line-height:1.45; margin:0 0 18px; }
  .ok { background:var(--soft); color:#32562d; border-radius:10px; padding:10px 13px; font-size:14px; margin-bottom:16px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:18px; margin-bottom:16px; }
  .head { display:flex; justify-content:space-between; align-items:baseline; gap:10px; }
  h2 { font-size:17px; margin:0 0 4px; }
  .qrlink { color:var(--green); font-size:14px; text-decoration:none; white-space:nowrap; }
  .label { display:block; font-size:12px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); margin:14px 0 6px; }
  input[type=text], select { width:100%; padding:11px 12px; border:1px solid var(--line); border-radius:10px;
                             background:#fff; color:var(--ink); font-size:16px; font-family:inherit; }
  input:focus, select:focus { outline:2px solid var(--soft); border-color:var(--green); }
  .check { display:flex; align-items:center; gap:8px; margin:16px 0 0; font-size:14px; color:var(--muted); }
  .check input { width:18px; height:18px; accent-color:var(--green); }
  .slug { color:var(--muted); font-size:12px; margin-top:10px; }
  button { width:100%; margin-top:16px; padding:13px; border:0; border-radius:11px; background:var(--green);
           color:#fff; font-size:16px; font-weight:600; font-family:inherit; cursor:pointer; -webkit-appearance:none; }
  .add { border-style:dashed; }
</style>
</head>
<body>
<div class="wrap">
  <a class="back" href="${BASE}/">← Hub</a>
  <div class="top">
    <h1>Card contacts</h1>
    <span><a href="${BASE}/card/show">Show QR</a> · <a href="${BASE}/card/scan">Scan card in Hub</a></span>
  </div>
  <p class="lead">This is what people get when they scan your QR and tap "save contact". Empty fields are hidden from the card and the .vcf.</p>
  ${list.length ? '' : `<p class="lead">You don't have a card yet — create one below, and a QR will appear in the QR section.</p>`}
  ${saved ? '<div class="ok">Saved.</div>' : ''}
  ${list.map(row).join('')}

  <form class="card add" method="post" action="${BASE}/card/me">
    <h2>${list.length ? 'Another card' : 'Create a card'}</h2>
    <label class="label" for="new-slug">Slug (letters/digits, becomes /card/…)</label>
    <input id="new-slug" name="slug" type="text" pattern="[a-z0-9-]{2,30}" required>
    <label class="label" for="new-name">Name</label>
    <input id="new-name" name="name" type="text" required>
    <button type="submit">Add</button>
  </form>
</div>
</body>
</html>`;
  }

  router.get('/card/me', authPage, (req, res) => {
    res.type('html').send(editorPage(req, req.query.saved === '1'));
  });

  router.post('/card/me', authPage, form, (req, res) => {
    const slug = String(req.body.slug || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim().slice(0, 80);
    if (!/^[a-z0-9-]{2,30}$/.test(slug) || name.length < 2) return res.status(400).type('text').send('Slug and name required');
    if (person(slug) || db.prepare('SELECT id FROM card_people WHERE slug = ?').get(slug)) {
      return res.status(409).type('text').send('This slug is taken');
    }
    const next = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) m FROM card_people').get().m) + 1;
    // Новая карточка сразу твоя: задачи с её QR пойдут на тебя.
    db.prepare('INSERT INTO card_people (slug, name, sort_order, user_id) VALUES (?,?,?,?)')
      .run(slug, name, next, req.user.id);
    qrCache.clear();
    res.redirect(`${BASE}/card/me?saved=1`);
  });

  router.post('/card/me/:id', authPage, form, (req, res) => {
    const p = db.prepare('SELECT id FROM card_people WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!p) return res.status(404).type('text').send('not your card');
    const v = (f, n) => {
      const s = String(req.body[f] == null ? '' : req.body[f]).trim().slice(0, n);
      return s || null;
    };
    const name = v('name', 80);
    if (!name) return res.status(400).type('text').send('Name required');
    db.prepare(`
      UPDATE card_people
         SET name=?, title_en=?, org=?, email=?, phone=?, linkedin=?, site=?,
             active=?, updated_at=datetime('now')
       WHERE id=?
    `).run(name, v('title_en', 60), v('org', 80), v('email', 120), v('phone', 40),
           v('linkedin', 200), v('site', 200), req.body.active ? 1 : 0, p.id);
    qrCache.clear();
    res.redirect(`${BASE}/card/me?saved=1`);
  });

  // ── Визитка с бумаги: снял → разобрали → проверил глазами → сохранил ─────
  const scan = require('./card-scan');
  const scanLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false });
  // Фото идёт сырыми байтами, а не JSON с base64: глобальный express.json в
  // server.js ограничен 512 КБ и зарубил бы снимок до того, как сюда дойдёт.
  const photoBody = express.raw({ type: 'image/*', limit: '8mb' });
  const PHOTO_MIME = ['image/jpeg', 'image/png', 'image/webp'];

  // Фото кладём сразу, чтобы не гонять его второй раз при сохранении.
  // Брошенные (человек снял и ушёл) подметаем здесь же — это редкий вызов.
  function sweepPhotos() {
    try {
      const cut = Date.now() - 24 * 3600 * 1000;
      for (const f of fs.readdirSync(UPLOAD_DIR)) {
        if (!f.startsWith('card-')) continue;
        const p = path.join(UPLOAD_DIR, f);
        if (fs.statSync(p).mtimeMs > cut) continue;
        if (db.prepare('SELECT id FROM attachments WHERE stored = ?').get(f)) continue;
        fs.unlinkSync(p);
      }
    } catch (e) { console.error('[CARD] уборка фото:', e.message); }
  }

  router.post('/api/card/scan', auth, scanLimiter, photoBody, async (req, res) => {
    const mime = String(req.headers['content-type'] || '').split(';')[0];
    if (!PHOTO_MIME.includes(mime)) return res.status(400).json({ error: 'Photo required' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Empty file' });
    const b64 = req.body.toString('base64');

    let fields;
    try {
      fields = await scan.parseCard(b64, mime);
    } catch (e) {
      console.error('[SCAN]', e.message);
      return res.status(502).json({ error: e.message });
    }

    let photo = null;
    try {
      sweepPhotos();
      photo = 'card-' + crypto.randomBytes(8).toString('hex') + (mime === 'image/png' ? '.png' : '.jpg');
      fs.writeFileSync(path.join(UPLOAD_DIR, photo), req.body);
    } catch (e) { console.error('[SCAN] фото не сохранено:', e.message); photo = null; }

    res.json({ ok: true, fields, photo, mime });
  });

  router.post('/api/card/scan/save', auth, express.json({ limit: '64kb' }), (req, res) => {
    const b = req.body || {};
    const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const name = s(b.name, 80);
    const email = s(b.email, 120);
    const phone = s(b.phone, 40);
    if (name.length < 2) return res.status(400).json({ error: 'Name required' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email looks wrong' });

    const company = s(b.company, 100);
    const role = ROLES.includes(b.role) ? b.role : 'other';
    const lang = b.lang === 'cs' ? 'cs' : 'en';
    const note = [s(b.note, 400), s(b.title, 60) && 'title: ' + s(b.title, 60),
                  s(b.website, 120) && s(b.website, 120)].filter(Boolean).join(' · ').slice(0, 500);
    const owner = person(s(b.owner, 40)) || null;

    // Вбил человек — ему и задача, кто бы чей QR ни показывал.
    const { contactId, taskId, evLabel } = saveContact({
      name, company, email, phone, role, note, lang, owner,
      notice: 'paper business card, no email consent', ip: null, uid: req.user.id, source: 'scan',
    });

    // Фото визитки — чтобы через неделю перечитать то, что распознали неправильно.
    // Если автозадача создана (Hespera) — фото уходит к ней вложением; если нет
    // (fito), фото оседает прямо на контакте и доступно по /api/contacts/:id/photo.
    const photo = s(b.photo, 60);
    if (/^card-[0-9a-f]+\.(jpg|png)$/.test(photo)) {
      try {
        const p = path.join(UPLOAD_DIR, photo);
        if (fs.existsSync(p)) {
          if (taskId) {
            db.prepare(`
              INSERT INTO attachments (task_id, filename, mime, size, stored, uploaded_by)
              VALUES (?,?,?,?,?,?)
            `).run(taskId, `card ${name}.jpg`, photo.endsWith('.png') ? 'image/png' : 'image/jpeg',
                   fs.statSync(p).size, photo, req.user.id);
          } else {
            db.prepare('UPDATE contacts SET photo = ? WHERE id = ?').run(photo, contactId);
          }
        }
      } catch (e) { console.error('[SCAN] фото визитки:', e.message); }
    }

    try {
      sendPushAll({
        title: `${evLabel}: ${name}`,
        body: `${T.en.role[role]}${company ? ' · ' + company : ''} · entered by ${req.user.name}`,
        url: `${BASE}/#${taskId ? 'tasks' : 'contacts'}`, tag: `card-${contactId}`,
      }, req.user.id);
    } catch (e) { console.error('[SCAN] push:', e.message); }

    res.json({ ok: true, id: contactId, task: taskId });
  });

  router.get('/card/scan', authPage, (req, res) => {
    const list = people();
    const roleOpts = ROLES.map((r) => `<option value="${r}">${esc(T.en.role[r])}</option>`).join('');
    const ownerOpts = ['<option value="">— shared —</option>']
      .concat(list.map((p) => `<option value="${esc(p.slug)}"${p.user_id === req.user.id ? ' selected' : ''}>${esc(p.name)}</option>`))
      .join('');

    res.type('html').send(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Scan card in Hub</title>
<style>
  :root { --paper:#f6f4ee; --card:#fbfbf9; --ink:#1d1d1f; --muted:#6e6e73; --green:#3f6b38; --line:#e4e4e2; --soft:#eef2e6; }
  * { box-sizing: border-box; }
  body { margin:0; padding:20px 16px 60px; background:var(--paper); color:var(--ink);
         font-family:-apple-system, BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif;
         -webkit-text-size-adjust:100%; }
  .wrap { max-width:460px; margin:0 auto; }
  .back { display:inline-block; color:var(--muted); font-size:15px; text-decoration:none; margin-bottom:14px; }
  h1 { font-size:20px; margin:0 0 4px; letter-spacing:-.01em; }
  .lead { color:var(--muted); font-size:13px; line-height:1.45; margin:0 0 18px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:18px; margin-bottom:14px; }
  .shot { display:block; width:100%; padding:15px; border:1px dashed var(--line); border-radius:12px;
          background:#fff; color:var(--green); font-size:16px; font-weight:600; font-family:inherit;
          text-align:center; cursor:pointer; -webkit-appearance:none; }
  #file { display:none; }
  .label { display:block; font-size:12px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); margin:14px 0 6px; }
  input[type=text], select, textarea { width:100%; padding:11px 12px; border:1px solid var(--line); border-radius:10px;
    background:#fff; color:var(--ink); font-size:16px; font-family:inherit; }
  textarea { min-height:60px; resize:vertical; }
  input:focus, select:focus, textarea:focus { outline:2px solid var(--soft); border-color:var(--green); }
  button.go { width:100%; margin-top:18px; padding:13px; border:0; border-radius:11px; background:var(--green);
              color:#fff; font-size:16px; font-weight:600; font-family:inherit; cursor:pointer; -webkit-appearance:none; }
  button.go[disabled] { opacity:.6; }
  .thumb { width:100%; border-radius:10px; margin-bottom:12px; display:block; }
  .msg { font-size:14px; margin-top:12px; }
  .err { color:#c0392b; }
  .ok { background:var(--soft); color:#32562d; border-radius:10px; padding:10px 13px; font-size:14px; margin-bottom:14px; }
  .hint { color:var(--muted); font-size:12px; line-height:1.45; margin-top:12px; }
  .hidden { display:none; }
  .spin { display:inline-block; width:15px; height:15px; border:2px solid var(--soft); border-top-color:var(--green);
          border-radius:50%; animation:r .7s linear infinite; vertical-align:-2px; margin-right:7px; }
  @keyframes r { to { transform: rotate(360deg); } }
</style>
</head>
<body>
<div class="wrap">
  <a class="back" href="${BASE}/">← Hub</a>
  <h1>Scan card in Hub</h1>
  <p class="lead">Scan a card — fields fill in automatically. Review them and save: the contact goes to the same place as QR leads, and becomes a task in ${esc(String((config().event || {}).followup_days || 3))} days.</p>

  <div class="card" id="step1">
    <input id="file" type="file" accept="image/*" capture="environment">
    <button class="shot" id="shot" type="button">Scan a card</button>
    <p class="hint">Not recognised — fill by hand, <a href="#" id="manual">open blank form</a>.</p>
    <p class="msg" id="msg"></p>
  </div>

  <form class="card hidden" id="step2">
    <img class="thumb hidden" id="thumb" alt="">
    <label class="label" for="f-name">Name</label>
    <input id="f-name" name="name" type="text" required>
    <label class="label" for="f-company">Company</label>
    <input id="f-company" name="company" type="text">
    <label class="label" for="f-title">Title</label>
    <input id="f-title" name="title" type="text">
    <label class="label" for="f-email">Email</label>
    <input id="f-email" name="email" type="text" autocapitalize="off" spellcheck="false">
    <label class="label" for="f-phone">Phone</label>
    <input id="f-phone" name="phone" type="text">
    <label class="label" for="f-website">Website</label>
    <input id="f-website" name="website" type="text" autocapitalize="off" spellcheck="false">
    <label class="label" for="f-role">Who is this for us</label>
    <select id="f-role" name="role">${roleOpts}</select>
    <label class="label" for="f-owner">Whose contact</label>
    <select id="f-owner" name="owner">${ownerOpts}</select>
    <label class="label" for="f-note">Note — what stood out</label>
    <textarea id="f-note" name="note" maxlength="400"></textarea>
    <button class="go" id="save" type="submit">Save</button>
    <p class="msg" id="msg2"></p>
    <p class="hint">No email goes to them: they didn't consent — they handed over a paper card. Reach out yourself from a task.</p>
  </form>
</div>

<script>
(function () {
  var file = document.getElementById('file');
  var shot = document.getElementById('shot');
  var msg = document.getElementById('msg');
  var msg2 = document.getElementById('msg2');
  var step2 = document.getElementById('step2');
  var thumb = document.getElementById('thumb');
  var save = document.getElementById('save');
  var photo = null;

  function val(id, v) { document.getElementById(id).value = v || ''; }

  shot.addEventListener('click', function () { file.click(); });
  document.getElementById('manual').addEventListener('click', function (e) {
    e.preventDefault();
    step2.classList.remove('hidden');
    document.getElementById('f-name').focus();
  });

  // Ужимаем в браузере: полный кадр с телефона — это 3-5 МБ, и на выставочном
  // wi-fi он грузится дольше, чем модель потом думает.
  function shrink(f) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var url = URL.createObjectURL(f);
      img.onload = function () {
        URL.revokeObjectURL(url);
        var max = 1600;
        var k = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (blob) {
          blob ? resolve(blob) : reject(new Error('compression failed'));
        }, 'image/jpeg', 0.72);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    msg.innerHTML = '<span class="spin"></span>Reading…';
    shot.disabled = true;
    shrink(f).then(function (blob) {
      thumb.src = URL.createObjectURL(blob);
      thumb.classList.remove('hidden');
      return fetch('${BASE}/api/card/scan', {
        method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob,
      });
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'failed'); return j; });
    }).then(function (j) {
      photo = j.photo;
      var d = j.fields;
      val('f-name', d.name); val('f-company', d.company); val('f-title', d.title);
      val('f-email', d.email); val('f-phone', d.phone); val('f-website', d.website);
      val('f-note', d.note);
      document.getElementById('f-role').value = d.role || 'other';
      step2.dataset.lang = d.lang || 'en';
      step2.classList.remove('hidden');
      msg.textContent = 'Check fields and save.';
      shot.disabled = false;
      shot.textContent = 'Take another';
      step2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      msg.innerHTML = '<span class="err">' + (e.message || 'failed') + '</span> — fill in by hand.';
      shot.disabled = false;
      step2.classList.remove('hidden');
    });
    file.value = '';
  });

  step2.addEventListener('submit', function (ev) {
    ev.preventDefault();
    msg2.textContent = '';
    var d = {
      name: document.getElementById('f-name').value.trim(),
      company: document.getElementById('f-company').value.trim(),
      title: document.getElementById('f-title').value.trim(),
      email: document.getElementById('f-email').value.trim(),
      phone: document.getElementById('f-phone').value.trim(),
      website: document.getElementById('f-website').value.trim(),
      note: document.getElementById('f-note').value.trim(),
      role: document.getElementById('f-role').value,
      owner: document.getElementById('f-owner').value,
      lang: step2.dataset.lang || 'en',
      photo: photo,
    };
    if (d.name.length < 2) { msg2.innerHTML = '<span class="err">Name required</span>'; return; }
    save.disabled = true; save.textContent = 'Saving…';
    fetch('${BASE}/api/card/scan/save', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d),
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'failed'); return j; });
    }).then(function () {
      step2.reset();
      step2.classList.add('hidden');
      thumb.classList.add('hidden');
      photo = null;
      save.disabled = false; save.textContent = 'Save';
      msg.innerHTML = '<span class="ok" style="display:block">Saved. Next card?</span>';
      shot.textContent = 'Scan a card';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (e) {
      save.disabled = false; save.textContent = 'Save';
      msg2.innerHTML = '<span class="err">' + (e.message || 'not saved') + '</span>';
    });
  });
})();
</script>
</body>
</html>`);
  });

  // ── Сводка для раздела в хабе ────────────────────────────────────────────
  router.get('/api/card/overview', auth, (req, res) => {
    const today = luxNow().date;
    const ev = config().event || {};
    const one = (sql, ...a) => db.prepare(sql).get(...a);

    const views = one('SELECT COUNT(*) c FROM card_views').c;
    const viewsToday = one('SELECT COUNT(*) c FROM card_views WHERE day = ?', today).c;
    const total = one('SELECT COUNT(*) c FROM contacts').c;
    const todayN = one("SELECT COUNT(*) c FROM contacts WHERE date(created_at) = ?", today).c;
    const self = one("SELECT COUNT(*) c FROM contacts WHERE source = 'card'").c;

    const byRole = {};
    for (const r of db.prepare('SELECT role, COUNT(*) c FROM contacts GROUP BY role').all()) byRole[r.role] = r.c;
    const open = one(`
      SELECT COUNT(*) c FROM tasks WHERE source = 'card' AND status = 'open'
    `).c;

    // Карточка личная: человеку показывается его QR и больше ничей.
    const mine = db.prepare('SELECT slug, name FROM card_people WHERE user_id = ? AND active = 1').get(req.user.id) || null;

    // Свои числа отдельно от командных: «мой QR отсканировали N раз» — это
    // ответ на вопрос, который человек задаёт себе, а не команде.
    const mineSlug = mine ? mine.slug : '\u0000';
    const viewsMine = one('SELECT COUNT(*) c FROM card_views WHERE slug = ?', mineSlug).c;
    const selfMine = one("SELECT COUNT(*) c FROM contacts WHERE source = 'card' AND owner = ?", mineSlug).c;
    const scannedMine = one("SELECT COUNT(*) c FROM contacts WHERE source = 'scan' AND owner = ?", mineSlug).c;

    res.json({
      event: { label: ev.label_en || 'Expo', tag: ev.tag || null },
      me: mine,
      people: people().map((p) => ({ slug: p.slug, name: p.name })),
      roles: ROLES.map((r) => ({ key: r, label: ROLES_RU[r], n: byRole[r] || 0 })),
      stats: {
        views, viewsToday, total, today: todayN, self, scanned: total - self, open,
        viewsMine, selfMine, scannedMine,
      },
      recent: contactList().slice(0, 5),
    });
  });

  // ── Для своих: список и выгрузка
  const contactList = () => {
    const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC LIMIT 1000').all();
    const links = db.prepare('SELECT contact_id, task_id FROM task_contacts').all();
    const byContact = new Map();
    for (const l of links) {
      if (!byContact.has(l.contact_id)) byContact.set(l.contact_id, []);
      byContact.get(l.contact_id).push(l.task_id);
    }
    return rows.map((c) => ({ ...c, role_label: ROLES_RU[c.role] || c.role, task_ids: byContact.get(c.id) || [] }));
  };

  router.get('/api/contacts', auth, (req, res) => res.json(contactList()));

  // Ручной ввод: тот же путь, что у формы гостя и у съёмки визитки, только
  // источник другой — чтобы в разделе было видно, откуда контакт взялся.
  router.post('/api/contacts', auth, (req, res) => {
    const b = req.body || {};
    const s2 = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const name = s2(b.name, 80);
    const email = s2(b.email, 120);
    if (name.length < 2) return res.status(400).json({ error: 'Name required' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email looks wrong' });
    const owner = person(s2(b.owner, 40))
      || db.prepare('SELECT * FROM card_people WHERE user_id = ? AND active = 1').get(req.user.id) || null;
    const { contactId } = saveContact({
      name, company: s2(b.company, 100), email, phone: s2(b.phone, 40),
      role: ROLES.includes(b.role) ? b.role : 'other', note: s2(b.note, 2000),
      lang: b.lang === 'cs' ? 'cs' : 'en', owner,
      notice: 'entered by hand, no email consent', ip: null, uid: req.user.id, source: 'manual',
    });
    res.json({ ok: true, id: contactId });
  });

  // ── Своя карточка для правки прямо в приложении ──────────────────────────
  const MY_FIELDS = ['name', 'title_en', 'org', 'email', 'phone', 'linkedin', 'site'];
  const myCard = (uid) => db.prepare('SELECT * FROM card_people WHERE user_id = ? ORDER BY sort_order, id').get(uid) || null;

  router.get('/api/card/me', auth, (req, res) => res.json({ card: myCard(req.user.id) }));

  router.post('/api/card/me', auth, (req, res) => {
    if (myCard(req.user.id)) return res.status(409).json({ error: 'Card already exists' });
    const b = req.body || {};
    const slug = String(b.slug || '').trim().toLowerCase();
    const name = String(b.name || '').trim().slice(0, 80);
    if (!/^[a-z0-9-]{2,30}$/.test(slug)) return res.status(400).json({ error: 'Slug — letters/digits/hyphens, 2–30 chars' });
    if (name.length < 2) return res.status(400).json({ error: 'Name required' });
    if (db.prepare('SELECT id FROM card_people WHERE slug = ?').get(slug)) {
      return res.status(409).json({ error: 'This slug is taken' });
    }
    const next = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) m FROM card_people').get().m) + 1;
    const info = db.prepare('INSERT INTO card_people (slug, name, sort_order, user_id) VALUES (?,?,?,?)')
      .run(slug, name, next, req.user.id);
    qrCache.clear();
    res.json({ ok: true, id: Number(info.lastInsertRowid) });
  });

  router.patch('/api/card/me', auth, (req, res) => {
    const mine = myCard(req.user.id);
    if (!mine) return res.status(404).json({ error: 'No card' });
    const b = req.body || {};
    const patch = {};
    for (const f of MY_FIELDS) {
      if (b[f] === undefined) continue;
      patch[f] = String(b[f] == null ? '' : b[f]).trim().slice(0, 200) || null;
    }
    if (b.active !== undefined) patch.active = b.active ? 1 : 0;
    if (patch.name === null) return res.status(400).json({ error: 'Name cannot be empty' });
    if (patch.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.email)) {
      return res.status(400).json({ error: 'Email looks wrong' });
    }
    const keys = Object.keys(patch);
    if (keys.length) {
      db.prepare(`UPDATE card_people SET ${keys.map((k) => k + ' = ?').join(', ')}, updated_at = datetime('now') WHERE id = ?`)
        .run(...keys.map((k) => patch[k]), mine.id);
    }
    res.json({ ok: true, card: myCard(req.user.id) });
  });

  const CONTACT_FIELDS = ['name', 'company', 'email', 'phone', 'note'];
  router.patch('/api/contacts/:id', auth, (req, res) => {
    const c = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id);
    if (!c) return res.status(404).json({ error: 'Contact not found' });
    const b = req.body || {};
    const patch = {};
    for (const f of CONTACT_FIELDS) {
      if (b[f] === undefined) continue;
      const v = String(b[f] == null ? '' : b[f]).trim().slice(0, f === 'note' ? 2000 : 150);
      patch[f] = v || null;
    }
    if (b.role !== undefined && ROLES.includes(b.role)) patch.role = b.role;
    if (b.owner !== undefined) patch.owner = person(String(b.owner).trim()) ? String(b.owner).trim() : null;
    if (patch.name === null) return res.status(400).json({ error: 'Name cannot be empty' });
    if (patch.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.email)) {
      return res.status(400).json({ error: 'Email looks wrong' });
    }
    const keys = Object.keys(patch);
    if (keys.length) {
      db.prepare(`UPDATE contacts SET ${keys.map((k) => k + ' = ?').join(', ')} WHERE id = ?`)
        .run(...keys.map((k) => patch[k]), c.id);
    }
    res.json({ ok: true });
  });

  // Прикрепить к существующей задаче и отцепить
  router.post('/api/contacts/:id/tasks', auth, (req, res) => {
    const c = db.prepare('SELECT id FROM contacts WHERE id = ?').get(req.params.id);
    const t = db.prepare('SELECT id FROM tasks WHERE id = ?').get((req.body || {}).task_id);
    if (!c || !t) return res.status(404).json({ error: 'Not found' });
    db.prepare('INSERT OR IGNORE INTO task_contacts (task_id, contact_id) VALUES (?,?)').run(t.id, c.id);
    res.json({ ok: true });
  });

  router.delete('/api/contacts/:id/tasks/:taskId', auth, (req, res) => {
    db.prepare('DELETE FROM task_contacts WHERE task_id = ? AND contact_id = ?')
      .run(req.params.taskId, req.params.id);
    res.json({ ok: true });
  });

  // Новая задача из контакта: заголовок собирается сам, связь ставится сразу.
  router.post('/api/contacts/:id/task', auth, (req, res) => {
    const c = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id);
    if (!c) return res.status(404).json({ error: 'Contact not found' });
    const title = String((req.body || {}).title || '').trim().slice(0, 200)
      || `${c.name}${c.company ? ' — ' + c.company : ''}`;
    const due = (req.body || {}).due_date || addDays(luxNow().date, 3);
    const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) m FROM tasks').get().m) + 1;
    const g = db.prepare('SELECT id FROM groups WHERE name = ?').get((config().event || {}).label_en || 'Expo');
    const info = db.prepare(`
      INSERT INTO tasks (title, due_date, assignee_id, group_id, sort_order, created_by, source)
      VALUES (?,?,?,?,?,?,?)
    `).run(title, due, req.user.id, g ? g.id : null, nextOrder, req.user.id, 'card');
    const taskId = Number(info.lastInsertRowid);
    db.prepare('INSERT OR IGNORE INTO task_contacts (task_id, contact_id) VALUES (?,?)').run(taskId, c.id);
    res.json({ ok: true, id: taskId });
  });

  // Фото бумажной визитки, снятое при сканировании. На fito автозадача
  // отключена, поэтому вложение лежит не у задачи, а у контакта — отдаём
  // напрямую. Доступ только авторизованным, как у /api/attachments/:id/file.
  router.get('/api/contacts/:id/photo', auth, (req, res) => {
    const c = db.prepare('SELECT photo FROM contacts WHERE id = ?').get(req.params.id);
    if (!c || !c.photo) return res.status(404).json({ error: 'not found' });
    if (!/^card-[0-9a-f]+\.(jpg|png)$/.test(c.photo)) return res.status(400).json({ error: 'bad name' });
    const p = path.resolve(UPLOAD_DIR, c.photo);
    if (!fs.existsSync(p)) return res.status(404).json({ error: 'file missing' });
    res.setHeader('Content-Type', c.photo.endsWith('.png') ? 'image/png' : 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.sendFile(p);
  });

  router.get('/api/contacts.csv', auth, (req, res) => {
    const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at').all();
    const cols = ['created_at', 'name', 'company', 'email', 'phone', 'role', 'note', 'owner', 'event_tag', 'lang'];
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => q(r[c])).join(','))].join('\r\n');
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="contacts.csv"');
    res.send('\uFEFF' + csv); // BOM — иначе Excel ломает кириллицу и диакритику
  });
}

module.exports = { mountCard, vcardFor, config };
