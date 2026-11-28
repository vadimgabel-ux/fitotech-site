// ─────────────────────────────────────────────────────────────────────────────
// Cloud9 Hub — командная платформа Fitotech: календарь, задачи с подзадачами
// и вложениями, циклы Cloud9-установок (read-only), web-push.
// Живёт под /c9/ за nginx (app.fitotech.lu).
// ─────────────────────────────────────────────────────────────────────────────
'use strict';

const express   = require('express');
const Database  = require('better-sqlite3');
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const webpush   = require('web-push');
const rateLimit = require('express-rate-limit');
const crypto    = require('crypto');
const path      = require('path');
const fs        = require('fs');
const nodemailer = require('nodemailer');
const {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

const PORT        = parseInt(process.env.PORT || '3002', 10);
const BASE        = process.env.C9_BASE !== undefined ? process.env.C9_BASE : '/c9'; // '' = domain root
const DB_PATH     = process.env.DB_PATH  || '/var/lib/c9/c9.db';
const FITO_DB     = process.env.FITO_DB  || '/var/lib/fitotech/fitotech.db';
const INVITE_CODE = process.env.C9_INVITE || 'cloud9';
const TZ          = 'Europe/Luxembourg';
const UPLOAD_DIR  = process.env.UPLOAD_DIR || path.join(path.dirname(DB_PATH), 'uploads');
const RP_ID       = process.env.C9_RPID   || 'c9.fitotech.lu';
const ORIGIN      = process.env.C9_ORIGIN || 'https://c9.fitotech.lu';
// Какие модели из devices показывать в разделе «Установки».
// CSV, регистр не важен. Пустая строка = показывать все.
// Hespera: 'cloud9'. Fito: 'M60,Mysti' (Mysti — железо модулей M30).
const INSTALL_MODELS = String(process.env.C9_INSTALL_MODELS || 'cloud9')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Schema ───────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT UNIQUE NOT NULL COLLATE NOCASE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    color         TEXT NOT NULL DEFAULT '#10b981',
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT NOT NULL,
    notes        TEXT DEFAULT '',
    due_date     TEXT,
    due_time     TEXT,
    status       TEXT NOT NULL DEFAULT 'open',
    priority     INTEGER NOT NULL DEFAULT 0,
    assignee_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
    source       TEXT NOT NULL DEFAULT 'manual',
    source_key   TEXT UNIQUE,
    completed_at TEXT,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date, status);

  CREATE TABLE IF NOT EXISTS events (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT NOT NULL,
    notes        TEXT DEFAULT '',
    start_date   TEXT NOT NULL,
    start_time   TEXT,
    end_date     TEXT,
    end_time     TEXT,
    all_day      INTEGER NOT NULL DEFAULT 0,
    color        TEXT DEFAULT 'emerald',
    reminder_min INTEGER,
    created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
    source       TEXT NOT NULL DEFAULT 'manual',
    source_key   TEXT UNIQUE,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_events_date ON events(start_date);

  CREATE TABLE IF NOT EXISTS attachments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id     INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    filename    TEXT NOT NULL,
    mime        TEXT NOT NULL DEFAULT 'application/octet-stream',
    size        INTEGER NOT NULL DEFAULT 0,
    stored      TEXT NOT NULL,
    uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_att_task ON attachments(task_id);

  CREATE TABLE IF NOT EXISTS push_subs (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint   TEXT UNIQUE NOT NULL,
    p256dh     TEXT NOT NULL,
    auth       TEXT NOT NULL,
    ua         TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notified (
    key TEXT PRIMARY KEY,
    ts  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Migrations for DBs created by v1
try { db.exec('ALTER TABLE tasks ADD COLUMN parent_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE'); } catch (_) {}
try { db.exec('ALTER TABLE events ADD COLUMN recur TEXT'); } catch (_) {}
try { db.exec('ALTER TABLE events ADD COLUMN recur_until TEXT'); } catch (_) {}
db.exec(`
  CREATE TABLE IF NOT EXISTS groups (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
try { db.exec('ALTER TABLE tasks ADD COLUMN group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN sort_order INTEGER'); } catch (_) {}
// Поля, которые раньше жили только у events. Теперь задача с due_date сама
// превращается в запись календаря — отдельной сущности «событие» не нужно.
try { db.exec('ALTER TABLE tasks ADD COLUMN due_end_date TEXT'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN due_end_time TEXT'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN all_day INTEGER NOT NULL DEFAULT 0'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN recur TEXT'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN recur_until TEXT'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN reminder_min INTEGER'); } catch (_) {}
try { db.exec('ALTER TABLE tasks ADD COLUMN color TEXT'); } catch (_) {}
db.prepare('UPDATE tasks SET sort_order = id WHERE sort_order IS NULL').run();

// ── Одноразовая миграция events → tasks (гейт по env C9_MERGE_EVENTS_TO_TASKS)
// Нужна на fito-инстансе, где UI убирает отдельную сущность «событие».
// На Hespera env не выставлен — миграция не трогает их БД, /api/events живёт.
if (process.env.C9_MERGE_EVENTS_TO_TASKS === '1') {
  const already = db.prepare("SELECT value FROM settings WHERE key = 'events_merged_at'").get();
  if (!already) {
    const n = db.prepare('SELECT COUNT(*) c FROM events').get().c;
    if (n > 0) {
      db.exec('BEGIN');
      try {
        db.prepare(`
          INSERT INTO tasks (title, notes, due_date, due_time, due_end_date, due_end_time,
                             all_day, recur, recur_until, reminder_min, color,
                             status, source, created_by, created_at, updated_at, sort_order)
          SELECT title, notes, start_date, start_time, end_date, end_time,
                 all_day, recur, recur_until, reminder_min, color,
                 'open', 'migrated-event', created_by, created_at, updated_at,
                 (SELECT COALESCE(MAX(sort_order), 0) FROM tasks) + id
            FROM events
        `).run();
        db.prepare('DELETE FROM events').run();
        db.prepare("INSERT INTO settings (key, value) VALUES ('events_merged_at', datetime('now'))").run();
        db.exec('COMMIT');
        console.log(`[MIGRATE] ${n} событий перенесено в задачи`);
      } catch (e) {
        db.exec('ROLLBACK');
        console.error('[MIGRATE] откат:', e.message);
      }
    } else {
      db.prepare("INSERT INTO settings (key, value) VALUES ('events_merged_at', datetime('now'))").run();
    }
  }
}
db.exec(`
  CREATE TABLE IF NOT EXISTS passkeys (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cred_id    TEXT UNIQUE NOT NULL,
    public_key TEXT NOT NULL,
    counter    INTEGER NOT NULL DEFAULT 0,
    transports TEXT,
    device     TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id    INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    body       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reset_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    kind        TEXT NOT NULL DEFAULT 'link',
    url         TEXT,
    filename    TEXT,
    mime        TEXT,
    size        INTEGER,
    stored      TEXT,
    created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
db.exec('CREATE INDEX IF NOT EXISTS idx_tasks_parent ON tasks(parent_id)');
// v14: подзадачи упразднены — существующие становятся обычными задачами
db.prepare('UPDATE tasks SET parent_id = NULL WHERE parent_id IS NOT NULL').run();
// v1 materialized cycle plans into events/tasks — now cycles live only in the
// Installations view, so purge generated rows.
db.prepare("DELETE FROM events WHERE source = 'cycle'").run();
db.prepare("DELETE FROM tasks  WHERE source = 'cycle'").run();

// ── Secrets: generated once, persisted in settings ──────────────────────────
function getSetting(k) { const r = db.prepare('SELECT value FROM settings WHERE key=?').get(k); return r ? r.value : null; }
function setSetting(k, v) { db.prepare('INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)').run(k, v); }

// One-time: старые заметки задач становятся первым комментарием
if (!getSetting('notes_migrated')) {
  const rows = db.prepare("SELECT id, notes, created_by, created_at FROM tasks WHERE notes IS NOT NULL AND notes != ''").all();
  const ins = db.prepare('INSERT INTO comments (task_id, user_id, body, created_at) VALUES (?,?,?,?)');
  const tx = db.transaction(() => {
    for (const r of rows) ins.run(r.id, r.created_by, r.notes, r.created_at);
    db.prepare("UPDATE tasks SET notes = '' WHERE notes != ''").run();
  });
  tx();
  setSetting('notes_migrated', '1');
  if (rows.length) console.log(`[MIGRATE] ${rows.length} task notes -> comments`);
}

let JWT_SECRET = process.env.JWT_SECRET || getSetting('jwt_secret');
if (!JWT_SECRET) { JWT_SECRET = crypto.randomBytes(48).toString('hex'); setSetting('jwt_secret', JWT_SECRET); }

let VAPID_PUBLIC = getSetting('vapid_public');
let VAPID_PRIVATE = getSetting('vapid_private');
if (!VAPID_PUBLIC || !VAPID_PRIVATE) {
  const keys = webpush.generateVAPIDKeys();
  VAPID_PUBLIC = keys.publicKey; VAPID_PRIVATE = keys.privateKey;
  setSetting('vapid_public', VAPID_PUBLIC); setSetting('vapid_private', VAPID_PRIVATE);
}
webpush.setVapidDetails('mailto:i@fitotech.lu', VAPID_PUBLIC, VAPID_PRIVATE);

// ── Luxembourg time helpers ─────────────────────────────────────────────────
const luxFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
});
function luxNow() {
  const s = luxFmt.format(new Date());
  return { date: s.slice(0, 10), time: s.slice(11, 16) };
}
function luxToUtc(dateStr, timeStr) {
  const guess = new Date(`${dateStr}T${timeStr || '00:00'}:00Z`);
  const asLux = luxFmt.format(guess);
  const luxAsUtc = new Date(asLux.slice(0, 10) + 'T' + asLux.slice(11, 16) + ':00Z');
  return new Date(guess.getTime() - (luxAsUtc.getTime() - guess.getTime()));
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// ── Cloud9 cycle plan (mirrors CLOUD9_WEEKS in the M60 app) ─────────────────
const CYCLE_WEEKS = [
  { week: 1, phase: 'Прорастание', short: 'Старт цикла — 38л воды + картридж', steps: 2,
    action: 'Залить 38л чистой воды. Вставить картридж. Накрыть крышечкой. Дальше система работает сама.' },
  { week: 2, phase: 'Прорастание', short: 'Ничего делать не нужно', steps: 0,
    action: 'Жди ростков. Всходы появятся через несколько дней.' },
  { week: 3, phase: 'Рост', short: 'Смена воды + первые удобрения', steps: 6,
    action: 'СМЕНА ВОДЫ. Слить насосом, 20мл H₂O₂ в остаток (30 мин насос → 1 ч пауза), залить 34л свежей воды, 50мл Supermix. Цель: ppm ~300, pH 5.8–6.2.' },
  { week: 4, phase: 'Рост', short: 'Долив воды, ppm ~500', steps: 2,
    action: 'Долить воду если уровень упал. Если ppm ниже 500 — добавить немного Supermix.' },
  { week: 5, phase: 'Цветение', short: 'Смена воды — началось цветение', steps: 6,
    action: 'СМЕНА ВОДЫ. 34л свежей воды, 90мл Supermix + 6мл PK 13-14. Цель: ppm ~600, pH 5.8–6.2.' },
  { week: 6, phase: 'Цветение', short: 'Долив воды, ppm ~700', steps: 3,
    action: 'Долить воду. PK можно поднять до 10мл если ppm упал. Держим ppm ≈ 700.' },
  { week: 7, phase: 'Пик цветения', short: 'Смена воды — пик цветения', steps: 6,
    action: 'САМАЯ ВАЖНАЯ НЕДЕЛЯ. СМЕНА ВОДЫ. 34л воды, 120мл Supermix + 19мл PK — бутоны набирают вес. Цель: ppm ~800.' },
  { week: 8, phase: 'Пик цветения', short: 'Долив воды — финал', steps: 2,
    action: 'Долить воду. ppm снижаем к 700. Следить за пистилями — должны темнеть.' },
  { week: 9, phase: 'Промывка', short: 'Промывка чистой водой', steps: 3,
    action: 'ТОЛЬКО ЧИСТАЯ ВОДА. Слить всё, залить 38л чистой воды БЕЗ удобрений. 7-10 дней — вымывает соли. Потом сбор урожая.' },
];

// ── Recurrence ──────────────────────────────────────────────────────────────
const RECURS = ['daily', 'weekdays', 'weekly', 'biweekly', 'monthly', 'yearly'];
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
}
function occursOn(ev, date) {
  if (!ev.recur) return ev.start_date === date;
  if (date < ev.start_date) return false;
  if (ev.recur_until && date > ev.recur_until) return false;
  const d = daysBetween(ev.start_date, date);
  switch (ev.recur) {
    case 'daily':    return true;
    case 'weekdays': { const w = new Date(date + 'T12:00:00Z').getUTCDay(); return w >= 1 && w <= 5; }
    case 'weekly':   return d % 7 === 0;
    case 'biweekly': return d % 14 === 0;
    case 'monthly':  return date.slice(8) === ev.start_date.slice(8);
    case 'yearly':   return date.slice(5) === ev.start_date.slice(5);
  }
  return false;
}

// ── Push helpers ────────────────────────────────────────────────────────────
function sendPush(userId, payload) {
  const subs = db.prepare('SELECT * FROM push_subs WHERE user_id = ?').all(userId);
  const body = JSON.stringify(payload);
  for (const s of subs) {
    webpush.sendNotification(
      { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body
    ).catch(err => {
      if (err.statusCode === 404 || err.statusCode === 410) {
        db.prepare('DELETE FROM push_subs WHERE id = ?').run(s.id);
      } else {
        console.error('[PUSH]', err.statusCode || '', err.message);
      }
    });
  }
}
function sendPushAll(payload, exceptUserId) {
  const users = db.prepare('SELECT id FROM users').all();
  for (const u of users) if (u.id !== exceptUserId) sendPush(u.id, payload);
}
function onceKey(key) {
  try { db.prepare('INSERT INTO notified (key) VALUES (?)').run(key); return true; }
  catch (_) { return false; }
}

// ── Reminder / digest loop ──────────────────────────────────────────────────
function tickNotifications() {
  const now = Date.now();
  const { date: today, time } = luxNow();
  const tomorrow = addDays(today, 1);

  // Timed event reminders (incl. occurrences of recurring events)
  const evs = db.prepare(`
    SELECT * FROM events
     WHERE reminder_min IS NOT NULL AND all_day = 0 AND start_time IS NOT NULL
  `).all();
  for (const e of evs) {
    for (const date of [today, tomorrow]) {
      if (!occursOn(e, date)) continue;
      const startUtc = luxToUtc(date, e.start_time).getTime();
      const lead = startUtc - now;
      if (lead <= e.reminder_min * 60000 && lead > -5 * 60000) {
        if (onceKey(`ev:${e.id}:${date}:${e.updated_at}`)) {
          sendPushAll({
            title: `Напоминание: ${e.title}`,
            body: `${date === today ? 'Сегодня' : 'Завтра'} в ${e.start_time}` + (e.notes ? ` · ${e.notes.slice(0, 80)}` : ''),
            url: `${BASE}/#calendar/${date}`,
            tag: `ev-${e.id}-${date}`,
          });
        }
      }
    }
  }

  // Timed task reminders — 60 min before, to assignee (or the whole team)
  const dueTasks = db.prepare(`
    SELECT * FROM tasks
     WHERE status = 'open' AND due_time IS NOT NULL AND due_date IN (?, ?)
  `).all(today, tomorrow);
  for (const t of dueTasks) {
    const dueUtc = luxToUtc(t.due_date, t.due_time).getTime();
    const lead = dueUtc - now;
    if (lead <= 60 * 60000 && lead > -5 * 60000) {
      if (onceKey(`task:${t.id}:${t.due_date}:${t.due_time}`)) {
        const payload = {
          title: `Задача в ${t.due_time}`,
          body: t.title, url: `${BASE}/#tasks`, tag: `task-${t.id}`,
        };
        if (t.assignee_id) sendPush(t.assignee_id, payload); else sendPushAll(payload);
      }
    }
  }

  // Morning digest at 08:00 Lux
  if (time >= '08:00' && time < '08:20') {
    const users = db.prepare('SELECT id, name FROM users').all();
    for (const u of users) {
      if (!onceKey(`digest:${today}:${u.id}`)) continue;
      const nEv = db.prepare('SELECT * FROM events').all().filter(e => occursOn(e, today)).length;
      const nDue = db.prepare("SELECT COUNT(*) c FROM tasks WHERE status='open' AND due_date = ?").get(today).c;
      const nOver = db.prepare("SELECT COUNT(*) c FROM tasks WHERE status='open' AND due_date < ?").get(today).c;
      if (nEv + nDue + nOver === 0) continue;
      const parts = [];
      if (nEv) parts.push(`событий: ${nEv}`);
      if (nDue) parts.push(`задач на сегодня: ${nDue}`);
      if (nOver) parts.push(`просрочено: ${nOver}`);
      sendPush(u.id, {
        title: 'Cloud9 Hub — план на сегодня',
        body: parts.join(' · '),
        url: `${BASE}/#tasks`,
        tag: 'digest',
      });
    }
  }
}

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

const router = express.Router();

function parseCookies(req) {
  const out = {};
  const h = req.headers.cookie;
  if (!h) return out;
  for (const part of h.split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function setAuthCookie(res, token) {
  res.setHeader('Set-Cookie',
    `c9t=${token}; Path=${BASE || '/'}; HttpOnly; SameSite=Lax; Secure; Max-Age=${60 * 60 * 24 * 60}`);
}
function auth(req, res, next) {
  const token = parseCookies(req).c9t;
  if (!token) return res.status(401).json({ error: 'unauthorized' });
  try {
    const data = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, email, name, color FROM users WHERE id = ?').get(data.uid);
    if (!user) return res.status(401).json({ error: 'unauthorized' });
    req.user = user;
    next();
  } catch (_) {
    return res.status(401).json({ error: 'unauthorized' });
  }
}

// То же, что auth(), но для страниц, которые человек открывает руками:
// 401 в адресной строке бесполезен, нужен вход.
function authPage(req, res, next) {
  const token = parseCookies(req).c9t;
  const bounce = () => res.redirect(`${BASE}/`);
  if (!token) return bounce();
  try {
    const data = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, email, name, color FROM users WHERE id = ?').get(data.uid);
    if (!user) return bounce();
    req.user = user;
    next();
  } catch (_) {
    return bounce();
  }
}

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });

const USER_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

// ── Auth API ────────────────────────────────────────────────────────────────
router.post('/api/register', loginLimiter, (req, res) => {
  const { name, email, password, invite } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Заполни имя, email и пароль' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Некорректный email' });
  if (password.length < 6) return res.status(400).json({ error: 'Пароль минимум 6 символов' });
  if ((invite || '').trim().toLowerCase() !== INVITE_CODE.toLowerCase())
    return res.status(403).json({ error: 'Неверный код приглашения' });
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim());
  if (exists) return res.status(409).json({ error: 'Этот email уже зарегистрирован' });
  const count = db.prepare('SELECT COUNT(*) c FROM users').get().c;
  const info = db.prepare('INSERT INTO users (email, name, password_hash, color) VALUES (?,?,?,?)')
    .run(email.trim(), name.trim(), bcrypt.hashSync(password, 10), USER_COLORS[count % USER_COLORS.length]);
  const token = jwt.sign({ uid: info.lastInsertRowid }, JWT_SECRET, { expiresIn: '60d' });
  setAuthCookie(res, token);
  res.json({ ok: true });
});

router.post('/api/login', loginLimiter, (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get((email || '').trim());
  if (!user || !bcrypt.compareSync(password || '', user.password_hash))
    return res.status(401).json({ error: 'Неверный email или пароль' });
  const token = jwt.sign({ uid: user.id }, JWT_SECRET, { expiresIn: '60d' });
  setAuthCookie(res, token);
  res.json({ ok: true });
});

router.post('/api/logout', (req, res) => {
  res.setHeader('Set-Cookie', `c9t=; Path=${BASE || '/'}; HttpOnly; SameSite=Lax; Secure; Max-Age=0`);
  res.json({ ok: true });
});

// ── Password reset via email ────────────────────────────────────────────────
const mailer = process.env.SMTP_USER ? nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
}) : null;

router.post('/api/forgot', loginLimiter, async (req, res) => {
  const email = String((req.body || {}).email || '').trim();
  res.json({ ok: true }); // always — no user enumeration
  if (!email) return;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return;
  const token = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(user.id);
  db.prepare("INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', '+1 hour'))")
    .run(hash, user.id);
  const link = `${ORIGIN}${BASE}/#reset/${token}`;
  if (!mailer) { console.log('[RESET] no SMTP configured; link:', link); return; }
  try {
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: 'Cloud9 Hub — сброс пароля',
      text: `Привет, ${user.name}!\n\nКто-то (надеемся, ты) запросил сброс пароля в Cloud9 Hub.\nСсылка действует 1 час:\n\n${link}\n\nЕсли это был не ты — просто проигнорируй письмо.`,
      html: `<div style="font-family:sans-serif;max-width:480px">
        <h2 style="color:#059669">Cloud9 Hub</h2>
        <p>Привет, ${user.name}!</p>
        <p>Кто-то (надеемся, ты) запросил сброс пароля.</p>
        <p><a href="${link}" style="display:inline-block;background:#059669;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold">Задать новый пароль</a></p>
        <p style="color:#777;font-size:13px">Ссылка действует 1 час. Если это был не ты — просто проигнорируй письмо.</p>
      </div>`,
    });
    console.log('[RESET] email sent to', user.email);
  } catch (e) { console.error('[RESET] mail error:', e.message); }
});

router.post('/api/reset', loginLimiter, (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password) return res.status(400).json({ error: 'Нужен токен и новый пароль' });
  if (password.length < 6) return res.status(400).json({ error: 'Пароль минимум 6 символов' });
  const hash = crypto.createHash('sha256').update(String(token)).digest('hex');
  const row = db.prepare("SELECT * FROM reset_tokens WHERE token_hash = ? AND expires_at > datetime('now')").get(hash);
  if (!row) return res.status(400).json({ error: 'Ссылка недействительна или устарела — запроси новую' });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(password, 10), row.user_id);
  db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(row.user_id);
  const jwtToken = jwt.sign({ uid: row.user_id }, JWT_SECRET, { expiresIn: '60d' });
  setAuthCookie(res, jwtToken);
  res.json({ ok: true });
});

// ── Passkeys (Face ID / Touch ID via WebAuthn) ──────────────────────────────
const challenges = new Map(); // key -> { challenge, expires }
function putChallenge(key, challenge) {
  challenges.set(key, { challenge, expires: Date.now() + 5 * 60000 });
  for (const [k, v] of challenges) if (v.expires < Date.now()) challenges.delete(k);
}
function takeChallenge(key) {
  const v = challenges.get(key);
  challenges.delete(key);
  return v && v.expires > Date.now() ? v.challenge : null;
}

router.post('/api/passkey/register-options', auth, async (req, res) => {
  try {
    const existing = db.prepare('SELECT cred_id, transports FROM passkeys WHERE user_id = ?').all(req.user.id);
    const options = await generateRegistrationOptions({
      rpName: 'Cloud9 Hub',
      rpID: RP_ID,
      userID: new TextEncoder().encode(String(req.user.id)),
      userName: req.user.email,
      userDisplayName: req.user.name,
      attestationType: 'none',
      excludeCredentials: existing.map(p => ({ id: p.cred_id, transports: p.transports ? JSON.parse(p.transports) : undefined })),
      authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    });
    putChallenge(`reg:${req.user.id}`, options.challenge);
    res.json(options);
  } catch (e) { console.error('[PASSKEY]', e); res.status(500).json({ error: e.message }); }
});

router.post('/api/passkey/register', auth, async (req, res) => {
  try {
    const expectedChallenge = takeChallenge(`reg:${req.user.id}`);
    if (!expectedChallenge) return res.status(400).json({ error: 'Сессия истекла, попробуй ещё раз' });
    const verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
    });
    if (!verification.verified || !verification.registrationInfo)
      return res.status(400).json({ error: 'Не удалось подтвердить устройство' });
    const info = verification.registrationInfo;
    db.prepare(`
      INSERT OR REPLACE INTO passkeys (user_id, cred_id, public_key, counter, transports, device)
      VALUES (?,?,?,?,?,?)
    `).run(req.user.id, info.credentialID,
           Buffer.from(info.credentialPublicKey).toString('base64'),
           info.counter || 0,
           JSON.stringify(req.body.response?.transports || []),
           String(req.headers['user-agent'] || '').slice(0, 120));
    res.json({ ok: true, credId: info.credentialID });
  } catch (e) { console.error('[PASSKEY]', e); res.status(400).json({ error: 'Ошибка регистрации: ' + e.message }); }
});

router.get('/api/passkey/list', auth, (req, res) => {
  res.json(db.prepare('SELECT id, cred_id, device, created_at FROM passkeys WHERE user_id = ? ORDER BY id').all(req.user.id));
});

router.delete('/api/passkey/:id', auth, (req, res) => {
  db.prepare('DELETE FROM passkeys WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

router.post('/api/passkey/login-options', loginLimiter, async (req, res) => {
  try {
    const credId = (req.body || {}).credId;
    let allow;
    if (credId) {
      const pk = db.prepare('SELECT * FROM passkeys WHERE cred_id = ?').get(credId);
      if (pk) allow = [{ id: pk.cred_id, transports: pk.transports ? JSON.parse(pk.transports) : undefined }];
    }
    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      userVerification: 'preferred',
      allowCredentials: allow,
    });
    const token = crypto.randomBytes(16).toString('hex');
    putChallenge(`login:${token}`, options.challenge);
    res.json({ options, token });
  } catch (e) { console.error('[PASSKEY]', e); res.status(500).json({ error: e.message }); }
});

router.post('/api/passkey/login', loginLimiter, async (req, res) => {
  try {
    const { token, response } = req.body || {};
    const expectedChallenge = takeChallenge(`login:${token}`);
    if (!expectedChallenge) return res.status(400).json({ error: 'Сессия истекла, попробуй ещё раз' });
    const pk = db.prepare('SELECT * FROM passkeys WHERE cred_id = ?').get(response && response.id);
    if (!pk) return res.status(400).json({ error: 'Ключ не найден — войди по паролю и включи биометрию заново' });
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
      authenticator: {
        credentialID: pk.cred_id,
        credentialPublicKey: new Uint8Array(Buffer.from(pk.public_key, 'base64')),
        counter: pk.counter,
        transports: pk.transports ? JSON.parse(pk.transports) : undefined,
      },
    });
    if (!verification.verified) return res.status(401).json({ error: 'Не удалось подтвердить личность' });
    db.prepare('UPDATE passkeys SET counter = ? WHERE id = ?').run(verification.authenticationInfo.newCounter, pk.id);
    const jwtToken = jwt.sign({ uid: pk.user_id }, JWT_SECRET, { expiresIn: '60d' });
    setAuthCookie(res, jwtToken);
    res.json({ ok: true });
  } catch (e) { console.error('[PASSKEY]', e); res.status(400).json({ error: 'Ошибка входа: ' + e.message }); }
});

router.get('/api/me', auth, (req, res) => res.json(req.user));
router.get('/api/users', auth, (req, res) =>
  res.json(db.prepare('SELECT id, name, email, color FROM users ORDER BY id').all()));

// ── Groups API ──────────────────────────────────────────────────────────────
router.get('/api/groups', auth, (req, res) =>
  res.json(db.prepare('SELECT * FROM groups ORDER BY sort_order, id').all()));

router.post('/api/groups', auth, (req, res) => {
  const name = String((req.body || {}).name || '').trim();
  if (!name) return res.status(400).json({ error: 'Нужно название группы' });
  const info = db.prepare('INSERT INTO groups (name, created_by) VALUES (?, ?)').run(name.slice(0, 80), req.user.id);
  res.json(db.prepare('SELECT * FROM groups WHERE id = ?').get(info.lastInsertRowid));
});

router.patch('/api/groups/:id', auth, (req, res) => {
  const g = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  if (!g) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  if ('name' in b) {
    const name = String(b.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Нужно название группы' });
    db.prepare('UPDATE groups SET name = ? WHERE id = ?').run(name.slice(0, 80), g.id);
  }
  if ('sort_order' in b) db.prepare('UPDATE groups SET sort_order = ? WHERE id = ?').run(parseInt(b.sort_order, 10) || 0, g.id);
  res.json(db.prepare('SELECT * FROM groups WHERE id = ?').get(g.id));
});

router.delete('/api/groups/:id', auth, (req, res) => {
  db.prepare('DELETE FROM groups WHERE id = ?').run(req.params.id); // tasks.group_id → NULL
  res.json({ ok: true });
});

// ── Tasks API (tasks + subtasks via parent_id) ──────────────────────────────
router.get('/api/tasks', auth, (req, res) => {
  res.json(db.prepare(`
    SELECT t.*,
           (SELECT COUNT(*) FROM attachments a WHERE a.task_id = t.id) AS att_count,
           (SELECT COUNT(*) FROM comments c WHERE c.task_id = t.id) AS cmt_count
      FROM tasks t
     ORDER BY t.status, t.sort_order, t.id
  `).all());
});

router.post('/api/tasks', auth, (req, res) => {
  const b = req.body || {};
  if (!b.title || !String(b.title).trim()) return res.status(400).json({ error: 'Нужен заголовок' });
  let groupId = null;
  if (b.group_id) {
    const g = db.prepare('SELECT id FROM groups WHERE id = ?').get(b.group_id);
    if (g) groupId = g.id;
  }
  const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) m FROM tasks').get().m) + 1;
  const allDay = b.all_day ? 1 : 0;
  const recur = RECURS.includes(b.recur) ? b.recur : null;
  const info = db.prepare(`
    INSERT INTO tasks (title, notes, due_date, due_time, due_end_date, due_end_time,
                       all_day, recur, recur_until, reminder_min, color,
                       priority, assignee_id, group_id, sort_order, created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(String(b.title).trim(), b.notes || '',
         b.due_date || null, allDay ? null : (b.due_time || null),
         b.due_end_date || null, allDay ? null : (b.due_end_time || null),
         allDay, recur, recur ? (b.recur_until || null) : null,
         b.reminder_min == null || b.reminder_min === '' ? null : parseInt(b.reminder_min, 10),
         b.color || null,
         b.priority ? 1 : 0, b.assignee_id || null, groupId, nextOrder, req.user.id);
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  if (task.assignee_id && task.assignee_id !== req.user.id) {
    sendPush(task.assignee_id, {
      title: `Новая задача от ${req.user.name}`,
      body: task.title, url: `${BASE}/#tasks`, tag: `task-${task.id}`,
    });
  }
  res.json(task);
});

// Drag-and-drop: full ordered id list of one scope (a group or the ungrouped list)
router.post('/api/tasks/reorder', auth, (req, res) => {
  const b = req.body || {};
  if (!Array.isArray(b.ids) || !b.ids.length) return res.status(400).json({ error: 'ids required' });
  let gid = null;
  if (b.group_id) {
    const g = db.prepare('SELECT id FROM groups WHERE id = ?').get(b.group_id);
    if (!g) return res.status(400).json({ error: 'Группа не найдена' });
    gid = g.id;
  }
  const upd = db.prepare(`
    UPDATE tasks SET group_id = ?, sort_order = ?, updated_at = datetime('now')
     WHERE id = ? AND parent_id IS NULL
  `);
  const tx = db.transaction(() => { b.ids.forEach((id, i) => upd.run(gid, i + 1, id)); });
  tx();
  res.json({ ok: true });
});

router.patch('/api/tasks/:id', auth, (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  const fields = {};
  for (const k of ['title', 'notes', 'due_date', 'due_time', 'due_end_date', 'due_end_time',
                   'recur_until', 'color', 'assignee_id']) {
    if (k in b) fields[k] = b[k] === '' ? null : b[k];
  }
  if ('all_day' in b) {
    fields.all_day = b.all_day ? 1 : 0;
    if (fields.all_day === 1) { fields.due_time = null; fields.due_end_time = null; }
  }
  if ('recur' in b) fields.recur = RECURS.includes(b.recur) ? b.recur : null;
  if (fields.recur === null) fields.recur_until = null;
  if ('reminder_min' in b) {
    fields.reminder_min = b.reminder_min === '' || b.reminder_min == null ? null : parseInt(b.reminder_min, 10);
  }
  if ('priority' in b) fields.priority = b.priority ? 1 : 0;
  if ('pinned' in b) fields.pinned = b.pinned ? 1 : 0;
  if ('group_id' in b) {
    if (b.group_id) {
      const g = db.prepare('SELECT id FROM groups WHERE id = ?').get(b.group_id);
      fields.group_id = g ? g.id : null;
    } else fields.group_id = null;
  }
  if ('status' in b && ['open', 'done'].includes(b.status)) {
    fields.status = b.status;
    fields.completed_at = b.status === 'done' ? new Date().toISOString() : null;
  }
  if (fields.title !== undefined && !fields.title) return res.status(400).json({ error: 'Нужен заголовок' });
  if (!Object.keys(fields).length) return res.json(task);
  const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
  db.prepare(`UPDATE tasks SET ${sets}, updated_at = datetime('now') WHERE id = ?`)
    .run(...Object.values(fields), task.id);
  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id);
  if (fields.assignee_id && fields.assignee_id !== task.assignee_id && fields.assignee_id !== req.user.id) {
    sendPush(fields.assignee_id, {
      title: `Задача назначена тебе (${req.user.name})`,
      body: updated.title, url: `${BASE}/#tasks`, tag: `task-${updated.id}`,
    });
  }
  res.json(updated);
});

router.delete('/api/tasks/:id', auth, (req, res) => {
  const files = db.prepare('SELECT stored FROM attachments WHERE task_id = ?').all(req.params.id);
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  for (const f of files) {
    try { fs.unlinkSync(path.join(UPLOAD_DIR, f.stored)); } catch (_) {}
  }
  res.json({ ok: true });
});

// ── Comments API ────────────────────────────────────────────────────────────
router.get('/api/tasks/:id/comments', auth, (req, res) => {
  res.json(db.prepare(`
    SELECT c.id, c.task_id, c.user_id, c.body, c.created_at, u.name AS author, u.color
      FROM comments c LEFT JOIN users u ON u.id = c.user_id
     WHERE c.task_id = ? ORDER BY c.id
  `).all(req.params.id));
});

router.post('/api/tasks/:id/comments', auth, (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Задача не найдена' });
  const body = String((req.body || {}).body || '').trim();
  if (!body) return res.status(400).json({ error: 'Пустой комментарий' });
  const info = db.prepare('INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)')
    .run(task.id, req.user.id, body.slice(0, 20000));
  sendPushAll({
    title: `${req.user.name} — комментарий к «${task.title.slice(0, 50)}»`,
    body: body.slice(0, 120),
    url: `${BASE}/#tasks`, tag: `cmt-${task.id}`,
  }, req.user.id);
  res.json(db.prepare(`
    SELECT c.id, c.task_id, c.user_id, c.body, c.created_at, u.name AS author, u.color
      FROM comments c LEFT JOIN users u ON u.id = c.user_id WHERE c.id = ?
  `).get(info.lastInsertRowid));
});

router.delete('/api/comments/:id', auth, (req, res) => {
  const r = db.prepare('DELETE FROM comments WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (!r.changes) return res.status(403).json({ error: 'Можно удалять только свои комментарии' });
  res.json({ ok: true });
});

// ── Attachments API ─────────────────────────────────────────────────────────
router.get('/api/tasks/:id/attachments', auth, (req, res) => {
  res.json(db.prepare(
    'SELECT id, task_id, filename, mime, size, created_at FROM attachments WHERE task_id = ? ORDER BY id'
  ).all(req.params.id));
});

router.post('/api/tasks/:id/attachments', auth,
  express.raw({ type: () => true, limit: '12mb' }),
  (req, res) => {
    const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
    if (!task) return res.status(404).json({ error: 'Задача не найдена' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Пустой файл' });
    let filename = 'file';
    try { filename = decodeURIComponent(req.headers['x-filename'] || 'file'); } catch (_) {}
    filename = filename.replace(/[\/\\<>:"|?*\x00-\x1f]/g, '_').slice(0, 120) || 'file';
    const mime = (req.headers['content-type'] || 'application/octet-stream').split(';')[0];
    const ext = (path.extname(filename) || '').slice(0, 10);
    const stored = crypto.randomBytes(10).toString('hex') + ext;
    fs.writeFileSync(path.join(UPLOAD_DIR, stored), req.body);
    const info = db.prepare(`
      INSERT INTO attachments (task_id, filename, mime, size, stored, uploaded_by)
      VALUES (?,?,?,?,?,?)
    `).run(task.id, filename, mime, req.body.length, stored, req.user.id);
    res.json(db.prepare('SELECT id, task_id, filename, mime, size, created_at FROM attachments WHERE id = ?')
      .get(info.lastInsertRowid));
  });

router.get('/api/attachments/:id/file', auth, (req, res) => {
  const a = db.prepare('SELECT * FROM attachments WHERE id = ?').get(req.params.id);
  if (!a) return res.status(404).json({ error: 'not found' });
  const p = path.resolve(UPLOAD_DIR, a.stored);
  if (!fs.existsSync(p)) return res.status(404).json({ error: 'file missing' });
  res.setHeader('Content-Type', a.mime);
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(a.filename)}`);
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.sendFile(p);
});

router.delete('/api/attachments/:id', auth, (req, res) => {
  const a = db.prepare('SELECT * FROM attachments WHERE id = ?').get(req.params.id);
  if (a) {
    db.prepare('DELETE FROM attachments WHERE id = ?').run(a.id);
    try { fs.unlinkSync(path.join(UPLOAD_DIR, a.stored)); } catch (_) {}
  }
  res.json({ ok: true });
});

// ── Documents API (link or uploaded file, with description) ─────────────────
function normalizeUrl(u) {
  u = String(u || '').trim();
  if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try {
    const parsed = new URL(u);
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(parsed.hostname)) return null;
    return u.slice(0, 2000);
  } catch (_) { return null; }
}

router.get('/api/docs', auth, (req, res) => {
  res.json(db.prepare(`
    SELECT d.*, u.name AS author FROM documents d
    LEFT JOIN users u ON u.id = d.created_by
    ORDER BY d.id DESC
  `).all());
});

router.post('/api/docs', auth, (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Нужно название' });
  const url = normalizeUrl(b.url);
  if (b.url && !url) return res.status(400).json({ error: 'Некорректная ссылка' });
  const info = db.prepare(`
    INSERT INTO documents (title, description, kind, url, created_by) VALUES (?,?,?,?,?)
  `).run(title.slice(0, 200), String(b.description || '').slice(0, 4000), url ? 'link' : 'file', url, req.user.id);
  const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(info.lastInsertRowid);
  if (url) {
    sendPushAll({
      title: `${req.user.name} добавил документ`,
      body: doc.title, url: `${BASE}/#docs`, tag: `doc-${doc.id}`,
    }, req.user.id);
  }
  res.json(doc);
});

router.post('/api/docs/:id/file', auth,
  express.raw({ type: () => true, limit: '12mb' }),
  (req, res) => {
    const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Документ не найден' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Пустой файл' });
    let filename = 'file';
    try { filename = decodeURIComponent(req.headers['x-filename'] || 'file'); } catch (_) {}
    filename = filename.replace(/[\/\\<>:"|?*\x00-\x1f]/g, '_').slice(0, 120) || 'file';
    const mime = (req.headers['content-type'] || 'application/octet-stream').split(';')[0];
    const ext = (path.extname(filename) || '').slice(0, 10);
    const stored = 'doc_' + crypto.randomBytes(10).toString('hex') + ext;
    fs.writeFileSync(path.join(UPLOAD_DIR, stored), req.body);
    if (doc.stored) { try { fs.unlinkSync(path.join(UPLOAD_DIR, doc.stored)); } catch (_) {} }
    db.prepare(`
      UPDATE documents SET kind='file', url=NULL, filename=?, mime=?, size=?, stored=?, updated_at=datetime('now')
       WHERE id = ?
    `).run(filename, mime, req.body.length, stored, doc.id);
    const updated = db.prepare('SELECT * FROM documents WHERE id = ?').get(doc.id);
    sendPushAll({
      title: `${req.user.name} добавил документ`,
      body: updated.title, url: `${BASE}/#docs`, tag: `doc-${doc.id}`,
    }, req.user.id);
    res.json(updated);
  });

router.get('/api/docs/:id/file', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!d || !d.stored) return res.status(404).json({ error: 'not found' });
  const p = path.resolve(UPLOAD_DIR, d.stored);
  if (!fs.existsSync(p)) return res.status(404).json({ error: 'file missing' });
  res.setHeader('Content-Type', d.mime || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(d.filename || 'file')}`);
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.sendFile(p);
});

router.patch('/api/docs/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!d) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  const fields = {};
  if ('title' in b) {
    const t = String(b.title || '').trim();
    if (!t) return res.status(400).json({ error: 'Нужно название' });
    fields.title = t.slice(0, 200);
  }
  if ('description' in b) fields.description = String(b.description || '').slice(0, 4000);
  if ('url' in b && d.kind === 'link') {
    const url = normalizeUrl(b.url);
    if (!url) return res.status(400).json({ error: 'Некорректная ссылка' });
    fields.url = url;
  }
  if (!Object.keys(fields).length) return res.json(d);
  const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
  db.prepare(`UPDATE documents SET ${sets}, updated_at = datetime('now') WHERE id = ?`)
    .run(...Object.values(fields), d.id);
  res.json(db.prepare('SELECT * FROM documents WHERE id = ?').get(d.id));
});

router.delete('/api/docs/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (d) {
    db.prepare('DELETE FROM documents WHERE id = ?').run(d.id);
    if (d.stored) { try { fs.unlinkSync(path.join(UPLOAD_DIR, d.stored)); } catch (_) {} }
  }
  res.json({ ok: true });
});

// ── Events API ──────────────────────────────────────────────────────────────
router.get('/api/events', auth, (req, res) => {
  const { from, to } = req.query;
  if (from && to) {
    // Событие попадает в диапазон, если оно начинается не позже конца диапазона
    // и либо повторяющееся (recur != null, фронт раскроет), либо его конец
    // (end_date || start_date) не раньше начала диапазона — так многодневные
    // экспо/отпуска не выпадают, пока окно их пересекает.
    return res.json(db.prepare(`
      SELECT * FROM events
       WHERE start_date <= ?
         AND (recur IS NOT NULL OR COALESCE(end_date, start_date) >= ?)
       ORDER BY start_date, all_day DESC, start_time
    `).all(to, from));
  }
  res.json(db.prepare('SELECT * FROM events ORDER BY start_date, all_day DESC, start_time').all());
});

router.post('/api/events', auth, (req, res) => {
  const b = req.body || {};
  if (!b.title || !String(b.title).trim()) return res.status(400).json({ error: 'Нужен заголовок' });
  if (!b.start_date) return res.status(400).json({ error: 'Нужна дата' });
  const allDay = b.all_day || !b.start_time ? 1 : 0;
  const recur = RECURS.includes(b.recur) ? b.recur : null;
  const info = db.prepare(`
    INSERT INTO events (title, notes, start_date, start_time, end_date, end_time, all_day, color, reminder_min, recur, recur_until, created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(String(b.title).trim(), b.notes || '', b.start_date, allDay ? null : b.start_time,
         b.end_date || null, allDay ? null : (b.end_time || null), allDay,
         b.color || 'emerald', b.reminder_min ?? null, recur, recur ? (b.recur_until || null) : null, req.user.id);
  const ev = db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid);
  sendPushAll({
    title: `${req.user.name}: новое событие`,
    body: `${ev.title} — ${ev.start_date}${ev.start_time ? ' ' + ev.start_time : ''}`,
    url: `${BASE}/#calendar/${ev.start_date}`, tag: `newev-${ev.id}`,
  }, req.user.id);
  res.json(ev);
});

router.patch('/api/events/:id', auth, (req, res) => {
  const ev = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!ev) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  const fields = {};
  for (const k of ['title', 'notes', 'start_date', 'start_time', 'end_date', 'end_time', 'color']) {
    if (k in b) fields[k] = b[k] === '' ? null : b[k];
  }
  if ('reminder_min' in b) fields.reminder_min = b.reminder_min === '' || b.reminder_min == null ? null : parseInt(b.reminder_min, 10);
  if ('recur' in b) fields.recur = RECURS.includes(b.recur) ? b.recur : null;
  if ('recur_until' in b) fields.recur_until = b.recur_until || null;
  if (fields.recur === null) fields.recur_until = null;
  if ('all_day' in b) fields.all_day = b.all_day ? 1 : 0;
  if (fields.all_day === 1) { fields.start_time = null; fields.end_time = null; }
  if (fields.title !== undefined && !fields.title) return res.status(400).json({ error: 'Нужен заголовок' });
  if (!Object.keys(fields).length) return res.json(ev);
  const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
  db.prepare(`UPDATE events SET ${sets}, updated_at = datetime('now') WHERE id = ?`)
    .run(...Object.values(fields), ev.id);
  res.json(db.prepare('SELECT * FROM events WHERE id = ?').get(ev.id));
});

router.delete('/api/events/:id', auth, (req, res) => {
  db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Installations: read-only, modelset через env C9_INSTALL_MODELS ──────────
router.get('/api/installations', auth, (req, res) => {
  if (!fs.existsSync(FITO_DB)) return res.json([]);
  let fdb;
  try {
    fdb = new Database(FITO_DB, { readonly: true, fileMustExist: true });
    const where = INSTALL_MODELS.length
      ? `WHERE LOWER(COALESCE(d.model, '')) IN (${INSTALL_MODELS.map(() => '?').join(',')})`
      : '';
    const rows = fdb.prepare(`
      SELECT d.id, d.name, d.model, d.location, d.last_seen,
             ds.slot_index, ds.label, ds.crop, ds.cycle_started_at, ds.cycle_number
        FROM devices d
        LEFT JOIN device_slots ds ON ds.device_id = d.id
       ${where}
       ORDER BY d.id, ds.slot_index
    `).all(...INSTALL_MODELS);
    const checkStmt = fdb.prepare(`
      SELECT week_number, COUNT(*) c FROM cycle_checklist
       WHERE device_id = ? AND slot_index = ? AND cycle_started_at = ?
         AND value IS NOT NULL AND value != '' AND value != '0'
       GROUP BY week_number
    `);
    const map = new Map();
    const { date: today } = luxNow();
    for (const r of rows) {
      if (!map.has(r.id)) map.set(r.id, {
        id: r.id, name: r.name, model: r.model, location: r.location, last_seen: r.last_seen, slots: [],
      });
      if (r.slot_index == null) continue;
      const slot = {
        slot_index: r.slot_index, label: r.label, crop: r.crop,
        cycle_started_at: r.cycle_started_at, cycle_number: r.cycle_number,
        day: null, week: null, weeks: [],
      };
      if (r.cycle_started_at) {
        const start = String(r.cycle_started_at).slice(0, 10);
        slot.day = Math.floor((new Date(today) - new Date(start)) / 86400000) + 1;
        slot.cycle_started_at = start;
        slot.week = Math.max(1, Math.min(9, Math.ceil(slot.day / 7)));
        // Hespera-специфичный недельный план (картриджи, pH, PK, промывка)
        // применим ТОЛЬКО к Cloud9. Для M60/M30 и прочих моделей его не
        // возвращаем — фронт покажет упрощённый вид слота.
        const isCloud9 = String(r.model || '').toLowerCase() === 'cloud9';
        if (!isCloud9) { slot.weeks = []; slot.week = null; }
        if (!isCloud9) { map.get(r.id).slots.push(slot); continue; }
        const checked = {};
        try { for (const c of checkStmt.all(r.id, r.slot_index, r.cycle_started_at)) checked[c.week_number] = c.c; } catch (_) {}
        slot.weeks = CYCLE_WEEKS.map(w => {
          const date = addDays(start, (w.week - 1) * 7);
          const done = w.steps > 0 ? (checked[w.week] || 0) >= w.steps : addDays(start, w.week * 7) <= today;
          return {
            week: w.week, date, phase: w.phase, short: w.short, action: w.action,
            steps: w.steps, checked: checked[w.week] || 0,
            state: w.week === slot.week ? 'current' : (w.week < slot.week ? (done ? 'done' : 'missed') : 'future'),
          };
        });
      }
      map.get(r.id).slots.push(slot);
    }
    // Порядок: имена вида «M30-1, M30-2, M60-1, …, M60-7» сначала по номеру
    // модели (30 раньше 60), потом по порядковому. Имена, не попадающие в
    // шаблон (Hespera-1 на Cloud9-инстансе, прочее) уезжают в хвост и остаются
    // в прежнем, id-порядке.
    const rankOf = (x) => {
      const m = String(x.name || '').match(/^M(\d+)-(\d+)/i);
      return m ? [parseInt(m[1], 10), parseInt(m[2], 10)] : [Infinity, x.id];
    };
    const sorted = [...map.values()].sort((a, b) => {
      const [am, an] = rankOf(a); const [bm, bn] = rankOf(b);
      return am - bm || an - bn;
    });
    res.json(sorted);
  } catch (e) {
    console.error('[INSTALL]', e.message);
    res.json([]);
  } finally {
    if (fdb) try { fdb.close(); } catch (_) {}
  }
});

// ── Push API ────────────────────────────────────────────────────────────────
router.get('/api/push/key', auth, (req, res) => res.json({ publicKey: VAPID_PUBLIC }));

router.post('/api/push/subscribe', auth, (req, res) => {
  const s = req.body || {};
  if (!s.endpoint || !s.keys || !s.keys.p256dh || !s.keys.auth)
    return res.status(400).json({ error: 'bad subscription' });
  db.prepare(`
    INSERT INTO push_subs (user_id, endpoint, p256dh, auth, ua) VALUES (?,?,?,?,?)
    ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id,
      p256dh = excluded.p256dh, auth = excluded.auth
  `).run(req.user.id, s.endpoint, s.keys.p256dh, s.keys.auth, req.headers['user-agent'] || '');
  res.json({ ok: true });
});

router.post('/api/push/test', auth, (req, res) => {
  sendPush(req.user.id, {
    title: 'Пуши работают',
    body: `Привет, ${req.user.name}. Уведомления Cloud9 Hub подключены.`,
    url: `${BASE}/#tasks`, tag: 'test',
  });
  res.json({ ok: true });
});

// ── MCP connector (Claude custom connector, Streamable HTTP, stateless) ────
let MCP_TOKEN = getSetting('mcp_token');
if (!MCP_TOKEN) { MCP_TOKEN = crypto.randomBytes(24).toString('hex'); setSetting('mcp_token', MCP_TOKEN); }

function mcpBotUser() {
  let u = db.prepare("SELECT * FROM users WHERE email = 'claude@fitotech.lu'").get();
  if (!u) {
    db.prepare('INSERT INTO users (email, name, password_hash, color) VALUES (?,?,?,?)')
      .run('claude@fitotech.lu', 'Claude', bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10), '#d97757');
    u = db.prepare("SELECT * FROM users WHERE email = 'claude@fitotech.lu'").get();
  }
  return u;
}
function resolveGroup(name, create) {
  if (!name) return null;
  const g = db.prepare('SELECT * FROM groups WHERE LOWER(name) = LOWER(?)').get(String(name).trim());
  if (g) return g.id;
  if (!create) return null;
  return db.prepare('INSERT INTO groups (name) VALUES (?)').run(String(name).trim().slice(0, 80)).lastInsertRowid;
}
function resolveUser(name) {
  if (!name) return null;
  const u = db.prepare("SELECT id FROM users WHERE LOWER(name) LIKE LOWER(?) AND email != 'claude@fitotech.lu'")
    .get(String(name).trim() + '%');
  return u ? u.id : null;
}
function taskBrief(t) {
  const g = t.group_id ? db.prepare('SELECT name FROM groups WHERE id = ?').get(t.group_id) : null;
  const a = t.assignee_id ? db.prepare('SELECT name FROM users WHERE id = ?').get(t.assignee_id) : null;
  return { id: t.id, title: t.title, status: t.status, due_date: t.due_date, due_time: t.due_time,
           group: g ? g.name : null, assignee: a ? a.name : null, priority: !!t.priority };
}

const MCP_TOOLS = [
  {
    name: 'list_tasks',
    description: 'Список задач Cloud9 Hub. Фильтры: группа по названию, статус (open/done/all).',
    inputSchema: { type: 'object', properties: {
      group: { type: 'string', description: 'Название группы (папки)' },
      status: { type: 'string', enum: ['open', 'done', 'all'], description: 'По умолчанию open' },
    } },
    handler(a) {
      let rows = db.prepare('SELECT * FROM tasks ORDER BY status, sort_order, id').all();
      const st = a.status || 'open';
      if (st !== 'all') rows = rows.filter(t => t.status === st);
      if (a.group) { const gid = resolveGroup(a.group, false); rows = rows.filter(t => t.group_id === gid); }
      return { tasks: rows.map(taskBrief), groups: db.prepare('SELECT name FROM groups').all().map(g => g.name) };
    },
  },
  {
    name: 'get_task',
    description: 'Полная информация о задаче: поля + комментарии с авторами.',
    inputSchema: { type: 'object', properties: { id: { type: 'number' } }, required: ['id'] },
    handler(a) {
      const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(a.id);
      if (!t) throw new Error('Задача не найдена');
      const comments = db.prepare(`
        SELECT c.body, c.created_at, u.name AS author FROM comments c
        LEFT JOIN users u ON u.id = c.user_id WHERE c.task_id = ? ORDER BY c.id`).all(t.id);
      const atts = db.prepare('SELECT filename, size FROM attachments WHERE task_id = ?').all(t.id);
      return { ...taskBrief(t), comments, attachments: atts };
    },
  },
  {
    name: 'create_task',
    description: 'Создать задачу. Группа указывается названием (создастся, если нет). Ответственный — по имени (Вадим/Костя).',
    inputSchema: { type: 'object', properties: {
      title: { type: 'string' },
      due_date: { type: 'string', description: 'YYYY-MM-DD' },
      due_time: { type: 'string', description: 'HH:MM' },
      group: { type: 'string' },
      assignee: { type: 'string' },
      priority: { type: 'boolean' },
      comment: { type: 'string', description: 'Первый комментарий (Markdown поддерживается)' },
    }, required: ['title'] },
    handler(a, bot) {
      const gid = resolveGroup(a.group, true);
      const aid = resolveUser(a.assignee);
      const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order),0) m FROM tasks').get().m) + 1;
      const info = db.prepare(`
        INSERT INTO tasks (title, due_date, due_time, priority, assignee_id, group_id, sort_order, created_by)
        VALUES (?,?,?,?,?,?,?,?)`)
        .run(String(a.title).trim().slice(0, 300), a.due_date || null, a.due_time || null,
             a.priority ? 1 : 0, aid, gid, nextOrder, bot.id);
      if (a.comment) db.prepare('INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)')
        .run(info.lastInsertRowid, bot.id, String(a.comment).slice(0, 20000));
      const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
      sendPushAll({ title: 'Claude создал задачу', body: t.title, url: `${BASE}/#tasks`, tag: `task-${t.id}` }, bot.id);
      return taskBrief(t);
    },
  },
  {
    name: 'update_task',
    description: 'Обновить задачу: название, статус (open/done), дату, группу, ответственного, приоритет.',
    inputSchema: { type: 'object', properties: {
      id: { type: 'number' }, title: { type: 'string' },
      status: { type: 'string', enum: ['open', 'done'] },
      due_date: { type: 'string' }, due_time: { type: 'string' },
      group: { type: 'string' }, assignee: { type: 'string' }, priority: { type: 'boolean' },
    }, required: ['id'] },
    handler(a) {
      const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(a.id);
      if (!t) throw new Error('Задача не найдена');
      const f = {};
      if (a.title) f.title = String(a.title).slice(0, 300);
      if (a.status) { f.status = a.status; f.completed_at = a.status === 'done' ? new Date().toISOString() : null; }
      if ('due_date' in a) f.due_date = a.due_date || null;
      if ('due_time' in a) f.due_time = a.due_time || null;
      if ('group' in a) f.group_id = a.group ? resolveGroup(a.group, true) : null;
      if ('assignee' in a) f.assignee_id = a.assignee ? resolveUser(a.assignee) : null;
      if ('priority' in a) f.priority = a.priority ? 1 : 0;
      if (Object.keys(f).length) {
        const sets = Object.keys(f).map(k => `${k} = ?`).join(', ');
        db.prepare(`UPDATE tasks SET ${sets}, updated_at = datetime('now') WHERE id = ?`).run(...Object.values(f), t.id);
      }
      return taskBrief(db.prepare('SELECT * FROM tasks WHERE id = ?').get(t.id));
    },
  },
  {
    name: 'comment_task',
    description: 'Добавить комментарий к задаче (от имени Claude). Markdown поддерживается.',
    inputSchema: { type: 'object', properties: {
      id: { type: 'number' }, body: { type: 'string' },
    }, required: ['id', 'body'] },
    handler(a, bot) {
      const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(a.id);
      if (!t) throw new Error('Задача не найдена');
      db.prepare('INSERT INTO comments (task_id, user_id, body) VALUES (?,?,?)')
        .run(t.id, bot.id, String(a.body).slice(0, 20000));
      sendPushAll({ title: `Claude — комментарий к «${t.title.slice(0, 50)}»`, body: String(a.body).slice(0, 120),
                    url: `${BASE}/#tasks`, tag: `cmt-${t.id}` }, bot.id);
      return { ok: true };
    },
  },
  {
    name: 'list_events',
    description: 'События календаря в диапазоне дат (повторяющиеся разворачиваются).',
    inputSchema: { type: 'object', properties: {
      from: { type: 'string', description: 'YYYY-MM-DD, по умолчанию сегодня' },
      to: { type: 'string', description: 'YYYY-MM-DD, по умолчанию +14 дней' },
    } },
    handler(a) {
      const from = a.from || luxNow().date;
      const to = a.to || addDays(from, 14);
      const all = db.prepare('SELECT * FROM events').all();
      const out = [];
      for (let d = from; d <= to; d = addDays(d, 1)) {
        for (const e of all) if (occursOn(e, d)) {
          out.push({ id: e.id, date: d, time: e.start_time, title: e.title,
                     notes: (e.notes || '').slice(0, 200) || undefined, recur: e.recur || undefined });
        }
      }
      return { events: out };
    },
  },
  {
    name: 'create_event',
    description: 'Создать событие в календаре, опционально с напоминанием и повтором.',
    inputSchema: { type: 'object', properties: {
      title: { type: 'string' },
      date: { type: 'string', description: 'YYYY-MM-DD' },
      time: { type: 'string', description: 'HH:MM (без времени — весь день)' },
      notes: { type: 'string' },
      reminder_min: { type: 'number', description: 'За сколько минут напомнить' },
      recur: { type: 'string', enum: RECURS, description: 'Повтор' },
    }, required: ['title', 'date'] },
    handler(a, bot) {
      const allDay = a.time ? 0 : 1;
      const info = db.prepare(`
        INSERT INTO events (title, notes, start_date, start_time, all_day, reminder_min, recur, created_by)
        VALUES (?,?,?,?,?,?,?,?)`)
        .run(String(a.title).trim().slice(0, 300), a.notes || '', a.date, a.time || null, allDay,
             a.reminder_min ?? null, RECURS.includes(a.recur) ? a.recur : null, bot.id);
      const e = db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid);
      sendPushAll({ title: 'Claude: новое событие', body: `${e.title} — ${e.start_date}${e.start_time ? ' ' + e.start_time : ''}`,
                    url: `${BASE}/#calendar/${e.start_date}`, tag: `newev-${e.id}` }, bot.id);
      return { id: e.id, title: e.title, date: e.start_date, time: e.start_time, recur: e.recur };
    },
  },
  {
    name: 'add_document',
    description: 'Добавить документ-ссылку с описанием в раздел «Документы».',
    inputSchema: { type: 'object', properties: {
      title: { type: 'string' }, url: { type: 'string' }, description: { type: 'string' },
    }, required: ['title', 'url'] },
    handler(a, bot) {
      const url = normalizeUrl(a.url);
      if (!url) throw new Error('Некорректная ссылка');
      const info = db.prepare('INSERT INTO documents (title, description, kind, url, created_by) VALUES (?,?,?,?,?)')
        .run(String(a.title).slice(0, 200), String(a.description || '').slice(0, 4000), 'link', url, bot.id);
      sendPushAll({ title: 'Claude добавил документ', body: a.title, url: `${BASE}/#docs`, tag: `doc-${info.lastInsertRowid}` }, bot.id);
      return { id: info.lastInsertRowid, ok: true };
    },
  },
  {
    name: 'list_documents',
    description: 'Список документов (ссылки и файлы) с описаниями.',
    inputSchema: { type: 'object', properties: {} },
    handler() {
      return { documents: db.prepare('SELECT id, title, description, kind, url, filename FROM documents ORDER BY id DESC').all() };
    },
  },
  {
    name: 'get_installations',
    description: 'Статус Cloud9-установок: культуры, неделя цикла (1-9), текущее действие по плану.',
    inputSchema: { type: 'object', properties: {} },
    handler() {
      if (!fs.existsSync(FITO_DB)) return { installations: [] };
      const fdb = new Database(FITO_DB, { readonly: true, fileMustExist: true });
      try {
        const rows = fdb.prepare(`
          SELECT d.name, d.location, ds.label, ds.crop, ds.cycle_started_at
            FROM devices d LEFT JOIN device_slots ds ON ds.device_id = d.id
           WHERE LOWER(COALESCE(d.model,'')) = 'cloud9' ORDER BY d.id, ds.slot_index`).all();
        const { date: today } = luxNow();
        return { installations: rows.map(r => {
          if (!r.cycle_started_at) return { device: r.name, slot: r.label, crop: r.crop, cycle: null };
          const start = String(r.cycle_started_at).slice(0, 10);
          const day = Math.floor((new Date(today) - new Date(start)) / 86400000) + 1;
          const week = Math.max(1, Math.min(9, Math.ceil(day / 7)));
          const wk = CYCLE_WEEKS[week - 1];
          return { device: r.name, location: r.location, slot: r.label, crop: r.crop,
                   cycle_day: day, week, of_weeks: 9, current_action: wk ? wk.short : null, details: wk ? wk.action : null };
        }) };
      } finally { try { fdb.close(); } catch (_) {} }
    },
  },
];

function mcpHandle(msg) {
  const { id, method, params } = msg;
  const reply = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: (params && params.protocolVersion) || '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: { name: 'cloud9-hub', version: '1.0.0' },
        instructions: 'Cloud9 Hub — командная платформа Fitotech (Вадим и Костя): задачи по группам-проектам, календарь, документы, циклы Cloud9-установок. Дата-время — Europe/Luxembourg.',
      });
    case 'ping': return reply({});
    case 'tools/list':
      return reply({ tools: MCP_TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })) });
    case 'tools/call': {
      const tool = MCP_TOOLS.find(t => t.name === (params && params.name));
      if (!tool) return fail(-32602, 'Unknown tool: ' + (params && params.name));
      try {
        const result = tool.handler((params && params.arguments) || {}, mcpBotUser());
        return reply({ content: [{ type: 'text', text: JSON.stringify(result, null, 1) }] });
      } catch (e) {
        return reply({ content: [{ type: 'text', text: 'Ошибка: ' + e.message }], isError: true });
      }
    }
    default:
      return id === undefined ? null : fail(-32601, 'Method not found: ' + method);
  }
}

router.post('/mcp/:token', (req, res) => {
  if (req.params.token !== MCP_TOKEN) return res.status(401).json({ error: 'unauthorized' });
  const msg = req.body;
  if (Array.isArray(msg)) {
    const replies = msg.map(mcpHandle).filter(Boolean);
    return replies.length ? res.json(replies) : res.status(202).end();
  }
  if (!msg || msg.id === undefined) { mcpHandle(msg || {}); return res.status(202).end(); }
  res.json(mcpHandle(msg));
});
router.get('/mcp/:token', (req, res) => res.status(405).end());
router.delete('/mcp/:token', (req, res) => res.status(200).end());

// ── Карточка-обмен контактами (публичная) ───────────────────────────────────
// Строго до express.static и до SPA-фолбэка ниже: иначе /card отдал бы
// index.html приложения.
require('./card').mountCard(router, {
  db, auth, authPage, express, rateLimit, nodemailer, sendPushAll, luxNow, addDays, BASE, UPLOAD_DIR,
});

// ── Static ──────────────────────────────────────────────────────────────────
router.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('sw.js') || filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
}));
router.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

if (BASE) {
  app.use(BASE, router);
  app.get('/', (req, res) => res.redirect(BASE + '/'));
} else {
  app.use(router);
}

// ── Boot ────────────────────────────────────────────────────────────────────
setInterval(() => { try { tickNotifications(); } catch (e) { console.error('[NOTIFY]', e.message); } }, 60 * 1000);
setInterval(() => {
  try { db.prepare("DELETE FROM notified WHERE ts < datetime('now', '-30 days')").run(); } catch (_) {}
  try { db.prepare("DELETE FROM reset_tokens WHERE expires_at < datetime('now')").run(); } catch (_) {}
}, 24 * 60 * 60 * 1000);

app.listen(PORT, '127.0.0.1', () => console.log(`Cloud9 Hub on 127.0.0.1:${PORT}${BASE}`));
