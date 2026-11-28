/* Cloud9 Hub — SPA */
'use strict';

const BASE = location.pathname.startsWith('/c9') ? '/c9' : '';
const $app = document.getElementById('app');

const S = {
  me: null, users: [], tasks: [], events: [], installs: [], groups: [], docs: [], docSearch: '',
  view: 'tasks', calMonth: null, calSel: null, sheet: null, authMode: 'login',
  pushState: 'unknown', openTaskId: null, taskAtts: [], expanded: new Set(),
  uploading: false, lightbox: null, editNotes: false, draft: null,
  renamingId: null, showDone: false, quickAdd: null, qaBusy: false, multiSel: new Set(),
  installState: 'none', deferredPrompt: null,
  installDismissed: !!localStorage.getItem('c9-install-dismissed'),
  taskFilter: (() => { try { return JSON.parse(localStorage.getItem('c9-filter')) ?? 'all'; } catch (_) { return 'all'; } })(),
  resetToken: null, pkList: [], taskComments: [],
  card: null, contacts: [], contactQ: '', contactRole: 'all', openContactId: null,
  scanState: null, scanFields: null, scanPhoto: null, scanThumb: null, myCard: undefined,
  collapsed: new Set(JSON.parse(localStorage.getItem('c9-collapsed') || '[]')),
};
function saveCollapsed() { localStorage.setItem('c9-collapsed', JSON.stringify([...S.collapsed])); }

/* ── Flat icon set (stroke style) ── */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  tasks: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  bellOff: '<path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 21H3v-5"/>',
  subtask: '<polyline points="15 10 20 15 15 20"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  qr: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><path d="M14 14h3v3"/><path d="M21 21v.01"/><path d="M17 21h-3v-3"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z"/>',
  pinOff: '<path d="M12 17v5"/><path d="M15 9.34V6h1a2 2 0 0 0 0-4H7.89"/><path d="m2 2 20 20"/><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  folderPlus: '<path d="M12 10v6"/><path d="M9 13h6"/><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  fileText: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>',
  plusSquare: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  faceid: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  comment: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
};
function ic(name, cls) {
  return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ── API ── */
async function api(path, opts = {}) {
  const res = await fetch(BASE + '/api' + path, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 401) { S.me = null; render(); throw new Error('unauthorized'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}

/* ── Date utils ── */
const MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTHS_NOM = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DOW = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const DOW_FULL = ['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function addDays(ds, n) { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function fmtDate(ds, withYear) {
  if (!ds) return '';
  const [y, m, d] = ds.split('-').map(Number);
  return `${d} ${MONTHS[m-1]}` + (withYear && y !== new Date().getFullYear() ? ` ${y}` : '');
}
function fmtDateRel(ds) {
  const t = todayStr();
  if (ds === t) return 'Сегодня';
  if (ds === addDays(t, 1)) return 'Завтра';
  if (ds === addDays(t, -1)) return 'Вчера';
  return fmtDate(ds, true);
}
function dowIdx(ds) { const d = new Date(ds + 'T12:00:00'); return (d.getDay() + 6) % 7; }
function fmtDateTime(utcStr) {  // sqlite datetime('now') is UTC → local display
  const d = new Date(utcStr.replace(' ', 'T') + 'Z');
  const ds = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const hm = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  return `${fmtDateRel(ds)}, ${hm}`;
}

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function initials(name) { return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase(); }
function userById(id) { return S.users.find(u => u.id === id); }
function taskById(id) { return S.tasks.find(t => t.id === id); }

/* ── Recurrence ── */
const RECUR_LABELS = {
  daily: 'каждый день', weekdays: 'по будням', weekly: 'каждую неделю',
  biweekly: 'раз в 2 недели', monthly: 'каждый месяц', yearly: 'каждый год',
};
function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
function occursOn(ev, date) {
  if (!ev.recur) return ev.start_date === date;
  if (date < ev.start_date) return false;
  if (ev.recur_until && date > ev.recur_until) return false;
  const d = daysBetween(ev.start_date, date);
  switch (ev.recur) {
    case 'daily':    return true;
    case 'weekdays': { const w = new Date(date + 'T12:00:00').getDay(); return w >= 1 && w <= 5; }
    case 'weekly':   return d % 7 === 0;
    case 'biweekly': return d % 14 === 0;
    case 'monthly':  return date.slice(8) === ev.start_date.slice(8);
    case 'yearly':   return date.slice(5) === ev.start_date.slice(5);
  }
  return false;
}
function eventsOn(date) {
  return S.events.filter(e => occursOn(e, date))
    .sort((a, b) => (b.all_day - a.all_day) || String(a.start_time || '').localeCompare(String(b.start_time || '')));
}

/* ── Markdown (compact renderer: tables, lists, headings, code, bold…) ── */
function mdInline(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function mdRender(src) {
  if (!src) return '';
  const codes = [];
  let text = esc(src).replace(/\r\n/g, '\n')
    .replace(/```([^\n]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      codes.push(`<pre><code>${code.replace(/\n$/, '')}</code></pre>`);
      return `\u0000${codes.length - 1}\u0000`;
    });
  const lines = text.split('\n');
  const out = [];
  let i = 0;
  const isTableSep = l => /^\s*\|?\s*:?-{2,}[\s:|-]*$/.test(l) && l.includes('-');
  const splitRow = l => l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
  while (i < lines.length) {
    const line = lines[i];
    if (/^\u0000\d+\u0000$/.test(line.trim())) { out.push(codes[+line.trim().slice(1, -1)]); i++; continue; }
    if (!line.trim()) { i++; continue; }
    const h = line.match(/^(#{1,6})\s+(.*)/);
    if (h) { const l = Math.min(h[1].length + 1, 5); out.push(`<h${l}>${mdInline(h[2])}</h${l}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
    // table
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) { rows.push(splitRow(lines[i])); i++; }
      out.push(`<div class="tbl"><table><thead><tr>${head.map(c => `<th>${mdInline(c)}</th>`).join('')}</tr></thead>` +
        `<tbody>${rows.map(r => `<tr>${head.map((_, j) => `<td>${mdInline(r[j] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*&gt;\s?/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) { q.push(lines[i].replace(/^\s*&gt;\s?/, '')); i++; }
      out.push(`<blockquote>${q.map(mdInline).join('<br>')}</blockquote>`);
      continue;
    }
    const liRe = /^(\s*)([-*+]|\d+[.)])\s+(.*)/;
    if (liRe.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const items = [];
      while (i < lines.length && liRe.test(lines[i])) {
        const m = lines[i].match(liRe);
        const nested = m[1].length >= 2;
        // fold indented items into the previous item as a sub-list line
        if (nested && items.length) items[items.length - 1] += `<br><span class="md-sub">• ${mdInline(m[3])}</span>`;
        else items.push(mdInline(m[3]));
        i++;
      }
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map(x => `<li>${x}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    // paragraph: merge until blank/структурная строка
    const p = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !liRe.test(lines[i]) && !/^(#{1,6})\s/.test(lines[i])
           && !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))
           && !/^\s*&gt;/.test(lines[i]) && !/^\u0000\d+\u0000$/.test(lines[i].trim())) { p.push(lines[i]); i++; }
    out.push(`<p>${p.map(mdInline).join('<br>')}</p>`);
  }
  return out.join('');
}
function mdStrip(s) {
  return String(s || '').replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>|~_]/g, '').replace(/\s+/g, ' ').trim();
}

/* ── Toast ── */
let toastTimer;
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2600);
}

/* ── Data loading ── */
async function loadAll() {
  const [tasks, events, users, installs, groups, docs, card, contacts] = await Promise.all([
    api('/tasks'), api('/events'), api('/users'), api('/installations'), api('/groups'), api('/docs'),
    api('/card/overview').catch(() => null),
    api('/contacts').catch(() => []),
  ]);
  S.tasks = tasks; S.events = events; S.users = users; S.installs = installs; S.groups = groups; S.docs = docs;
  if (card) S.card = card;
  S.contacts = contacts || [];
}
// Сжатие кадра перед отправкой: canvas → jpeg нужного размера.
function shrinkImage(file, max, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(b => b ? resolve(b) : reject(new Error('не пережалось')), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('снимок не читается')); };
    img.src = url;
  });
}
function fmtSize(n) {
  if (n == null) return '';
  if (n < 1024) return n + ' Б';
  if (n < 1048576) return (n / 1024).toFixed(0) + ' КБ';
  return (n / 1048576).toFixed(1) + ' МБ';
}

/* ── WebAuthn (Face ID / Touch ID) ── */
function bufToB64u(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uToBuf(s) {
  const pad = '='.repeat((4 - s.length % 4) % 4);
  const raw = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0))).buffer;
}
function pkSupported() { return !!(window.PublicKeyCredential && navigator.credentials); }

async function pkRegister() {
  const options = await api('/passkey/register-options', { method: 'POST' });
  options.challenge = b64uToBuf(options.challenge);
  options.user.id = b64uToBuf(options.user.id);
  if (options.excludeCredentials) options.excludeCredentials = options.excludeCredentials.map(c => ({ ...c, id: b64uToBuf(c.id) }));
  const cred = await navigator.credentials.create({ publicKey: options });
  const payload = {
    id: cred.id, rawId: bufToB64u(cred.rawId), type: cred.type,
    clientExtensionResults: cred.getClientExtensionResults(),
    response: {
      attestationObject: bufToB64u(cred.response.attestationObject),
      clientDataJSON: bufToB64u(cred.response.clientDataJSON),
      transports: cred.response.getTransports ? cred.response.getTransports() : [],
    },
  };
  const r = await api('/passkey/register', { method: 'POST', body: payload });
  localStorage.setItem('c9-pk', r.credId);
  return r;
}

async function pkLogin() {
  const credId = localStorage.getItem('c9-pk') || undefined;
  const { options, token } = await api('/passkey/login-options', { method: 'POST', body: { credId } });
  options.challenge = b64uToBuf(options.challenge);
  if (options.allowCredentials) options.allowCredentials = options.allowCredentials.map(c => ({ ...c, id: b64uToBuf(c.id) }));
  const cred = await navigator.credentials.get({ publicKey: options });
  const payload = {
    token,
    response: {
      id: cred.id, rawId: bufToB64u(cred.rawId), type: cred.type,
      clientExtensionResults: cred.getClientExtensionResults(),
      response: {
        authenticatorData: bufToB64u(cred.response.authenticatorData),
        clientDataJSON: bufToB64u(cred.response.clientDataJSON),
        signature: bufToB64u(cred.response.signature),
        userHandle: cred.response.userHandle ? bufToB64u(cred.response.userHandle) : null,
      },
    },
  };
  await api('/passkey/login', { method: 'POST', body: payload });
  localStorage.setItem('c9-pk', cred.id);
}

/* ── Install (PWA on home screen) ── */
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function initInstallState() {
  if (isStandalone()) { S.installState = 'installed'; return; }
  if (isIOS()) { S.installState = 'ios'; return; }
  S.installState = S.deferredPrompt ? 'android' : 'none';
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  S.deferredPrompt = e;
  if (!isStandalone()) { S.installState = 'android'; if (S.me) render(); }
});
window.addEventListener('appinstalled', () => { S.installState = 'installed'; if (S.me) render(); });

function installCard() {
  if (S.installState === 'installed' || S.installState === 'none' || S.installDismissed) return '';
  const dismiss = `<button class="row-more" onclick="UI.dismissInstall()" style="align-self:flex-start">${ic('x')}</button>`;
  if (S.installState === 'ios') {
    return `<div class="card" style="display:flex;gap:12px">
      <span style="color:var(--accent-text)">${ic('phone', 'ic-lg')}</span>
      <div style="flex:1">
        <b style="font-size:14.5px">Установи как приложение</b>
        <div style="font-size:13px;color:var(--text2);margin-top:3px;line-height:1.5">
          В Safari: ${ic('share', 'ic-sm')} <b>Поделиться</b> → ${ic('plusSquare', 'ic-sm')} <b>«На экран “Домой”»</b>.<br>
          Будет иконка как у обычного приложения — и заработают пуши.
        </div>
      </div>${dismiss}</div>`;
  }
  return `<div class="card" style="display:flex;align-items:center;gap:12px">
    <span style="color:var(--accent-text)">${ic('phone', 'ic-lg')}</span>
    <div style="flex:1"><b style="font-size:14.5px">Установить как приложение?</b>
    <div style="font-size:13px;color:var(--text2)">Иконка на экране, работает как нативное</div></div>
    <button class="btn btn-primary btn-sm" onclick="UI.installApp()">Установить</button>
    ${dismiss}</div>`;
}

/* ── Push ── */
async function initPushState() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { S.pushState = 'unsupported'; return; }
  try {
    const reg = await navigator.serviceWorker.register(BASE + '/sw.js');
    const sub = await reg.pushManager.getSubscription();
    S.pushState = sub ? 'on' : (Notification.permission === 'denied' ? 'denied' : 'off');
  } catch (_) { S.pushState = 'unsupported'; }
}
async function enablePush() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { S.pushState = 'denied'; toast('Уведомления запрещены в браузере'); render(); return; }
    const { publicKey } = await api('/push/key');
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlB64ToUint8(publicKey),
    });
    await api('/push/subscribe', { method: 'POST', body: sub.toJSON() });
    S.pushState = 'on';
    await api('/push/test', { method: 'POST' });
    toast('Уведомления включены');
    render();
  } catch (e) { toast('Не удалось включить пуши: ' + e.message); }
}
function urlB64ToUint8(s) {
  const pad = '='.repeat((4 - s.length % 4) % 4);
  const b64 = (s + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

/* ══════════════════ RENDER ══════════════════ */
function render() {
  if (!S.me) { renderAuth(); return; }
  const views = { calendar: viewCalendar, tasks: viewTasks, installs: viewInstalls, docs: viewDocs, card: viewCard, contacts: viewContacts };
  $app.innerHTML = `
    <div class="shell">
      ${(views[S.view] || viewTasks)()}
    </div>
    <button class="fab" onclick="UI.openAdd()" aria-label="Добавить">${ic('plus')}</button>
    <nav class="nav">
      ${navItem('tasks', 'tasks', 'Задачи')}
      ${navItem('calendar', 'calendar', 'Календарь')}
      ${navItem('docs', 'fileText', 'Документы')}
      ${navItem('installs', 'leaf', 'Установки')}
      ${navItem('contacts', 'user', 'Контакты')}
    </nav>
    ${S.sheet ? S.sheet() : ''}
    ${S.lightbox ? `<div class="lightbox" onclick="UI.closeLightbox()">
      <button class="lb-close">${ic('x')}</button><img src="${esc(S.lightbox)}" alt=""></div>` : ''}
  `;
}
function navItem(v, icon, label) {
  return `<button class="nav-item ${S.view === v ? 'active' : ''}" onclick="UI.go('${v}')" aria-label="${label}" title="${label}">
    <span class="nav-ico">${ic(icon)}</span></button>`;
}
function topbar(title, sub) {
  const u = S.me;
  return `<div class="topbar"><div class="topbar-inner">
    <div style="flex:1"><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
    <div class="avatar" style="background:${u.color}" onclick="UI.openProfile()">${initials(u.name)}</div>
  </div></div>`;
}

/* ── Auth ── */
function renderAuth() {
  const mode = S.authMode; // login | register | forgot | reset
  let formHtml = '';
  if (mode === 'forgot') {
    formHtml = `
    <form class="auth-card" onsubmit="UI.submitForgot(event)">
      <div style="font-size:14px;color:var(--text2)">Укажи email — пришлём ссылку для сброса пароля.</div>
      <div class="field"><label>Email</label><input name="email" type="email" placeholder="you@fitotech.lu" required autocomplete="email" inputmode="email"></div>
      <div id="auth-err"></div>
      <button class="btn btn-primary" type="submit">Отправить ссылку</button>
      <div class="auth-switch"><a onclick="UI.authMode('login')">← Назад ко входу</a></div>
    </form>`;
  } else if (mode === 'reset') {
    formHtml = `
    <form class="auth-card" onsubmit="UI.submitReset(event)">
      <div style="font-size:14px;color:var(--text2)">Придумай новый пароль.</div>
      <div class="field"><label>Новый пароль</label><input name="password" type="password" placeholder="минимум 6 символов" required autocomplete="new-password"></div>
      <div id="auth-err"></div>
      <button class="btn btn-primary" type="submit">Сохранить и войти</button>
      <div class="auth-switch"><a onclick="UI.authMode('login')">← Назад ко входу</a></div>
    </form>`;
  } else {
    const reg = mode === 'register';
    formHtml = `
    <form class="auth-card" onsubmit="UI.submitAuth(event)">
      ${reg ? `<div class="field"><label>Имя</label><input name="name" placeholder="Вадим" required autocomplete="name"></div>` : ''}
      <div class="field"><label>Email</label><input name="email" type="email" placeholder="you@fitotech.lu" required autocomplete="email" inputmode="email"></div>
      <div class="field"><label>Пароль</label><input name="password" type="password" placeholder="••••••" required autocomplete="${reg ? 'new-password' : 'current-password'}"></div>
      ${reg ? `<div class="field"><label>Код приглашения</label><input name="invite" placeholder="Код команды" required autocomplete="off"></div>` : ''}
      <div id="auth-err"></div>
      <button class="btn btn-primary" type="submit">${reg ? 'Создать аккаунт' : 'Войти'}</button>
      ${!reg && pkSupported() ? `<button class="btn btn-ghost" type="button" onclick="UI.pkSignIn()">${ic('faceid')} Войти по Face ID / Touch ID</button>` : ''}
      ${!reg ? `<div class="auth-switch"><a onclick="UI.authMode('forgot')">Забыл пароль?</a></div>` : ''}
      <div class="auth-switch">${reg
        ? 'Уже есть аккаунт? <a onclick="UI.authMode(\'login\')">Войти</a>'
        : 'Первый раз? <a onclick="UI.authMode(\'register\')">Регистрация</a>'}</div>
    </form>`;
  }
  $app.innerHTML = `
  <div class="auth-wrap">
    <div class="auth-hero">
      <div class="auth-logo">C9</div>
      <h1>Cloud9 Hub</h1>
      <p>Командная платформа Fitotech</p>
    </div>
    ${formHtml}
  </div>`;
}

/* ── Calendar ── */
function viewCalendar() {
  if (!S.calMonth) S.calMonth = todayStr().slice(0, 7);
  if (!S.calSel) S.calSel = todayStr();
  const [y, m] = S.calMonth.split('-').map(Number);
  const first = `${S.calMonth}-01`;
  const startIdx = dowIdx(first);
  const gridStart = addDays(first, -startIdx);
  const t = todayStr();

  const taskByDate = {};
  for (const x of S.tasks) if (x.due_date && x.status === 'open')
    (taskByDate[x.due_date] = taskByDate[x.due_date] || []).push(x);

  let cells = '';
  for (let i = 0; i < 42; i++) {
    const ds = addDays(gridStart, i);
    const inMonth = ds.slice(0, 7) === S.calMonth;
    const nEv = eventsOn(ds).length;
    const nTask = (taskByDate[ds] || []).length;
    let dots = '';
    if (nEv) dots += '<span class="dot"></span>';
    if (nTask) dots += '<span class="dot t"></span>';
    if (nEv + nTask > 4) dots += '<span class="dot more"></span>';
    cells += `<button class="cal-day ${inMonth ? '' : 'dim'} ${ds === t ? 'today' : ''} ${ds === S.calSel ? 'sel' : ''}"
      onclick="UI.selDay('${ds}')"><span class="n">${Number(ds.slice(8))}</span><span class="cal-dots">${dots}</span></button>`;
  }

  const selEvents = eventsOn(S.calSel);
  const selTasks = taskByDate[S.calSel] || [];
  return `
    ${topbar('Календарь')}
    <div class="page">
      <div class="cal-head">
        <h2>${MONTHS_NOM[m-1]} ${y}</h2>
        <div class="cal-btns">
          <button class="cal-nav-btn" onclick="UI.calShift(-1)">${ic('chevL', 'ic-sm')}</button>
          <button class="cal-nav-btn" onclick="UI.calToday()">Сегодня</button>
          <button class="cal-nav-btn" onclick="UI.calShift(1)">${ic('chevR', 'ic-sm')}</button>
        </div>
      </div>
      <div class="cal-grid">
        ${DOW.map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${cells}
      </div>
      <div class="agenda">
        <h3>${fmtDateRel(S.calSel)} · ${DOW_FULL[dowIdx(S.calSel)]}</h3>
        ${selEvents.map(eventRow).join('')}
        ${selTasks.map(x => taskRow(x, true)).join('')}
        ${!selEvents.length && !selTasks.length
          ? `<div class="empty">${ic('calendar')}<br>Пусто · <button class="link-btn" onclick="UI.openAddEvent('${S.calSel}')">добавить событие</button></div>` : ''}
      </div>
    </div>`;
}

function eventRow(e) {
  return `<div class="event-row" onclick="UI.openEvent(${e.id})">
    <div class="event-stripe"></div>
    ${e.all_day ? '' : `<div class="event-time">${esc(e.start_time || '')}</div>`}
    <div class="event-body">
      <div class="event-title">${esc(e.title)}</div>
      ${e.notes ? `<div class="event-notes">${esc(mdStrip(e.notes))}</div>` : ''}
      ${e.recur ? `<div class="task-meta"><span class="chip chip-date">${ic('repeat')} ${RECUR_LABELS[e.recur] || ''}</span></div>` : ''}
    </div>
  </div>`;
}

/* ── Tasks (Apple Reminders style: manual order, drag&drop, quick add) ── */
function byOrder(a, b) { return (a.sort_order ?? a.id) - (b.sort_order ?? b.id) || a.id - b.id; }
function taskScope(gid) {
  return S.tasks.filter(x => !x.parent_id && x.status === 'open' && (gid ? x.group_id === gid : !x.group_id))
    .sort(byOrder);
}
function quickAddRow(gid) {
  const key = gid ? 'g' + gid : 'u';
  if (S.quickAdd === key) {
    return `<div class="qa-row active"><span style="color:var(--accent-text)">${ic('plus')}</span>
      <input id="qa-input" placeholder="Новая задача" autocomplete="off"
        onkeydown="if(event.key==='Enter'){event.preventDefault();UI.quickAddSubmit(${gid || 'null'})}else if(event.key==='Escape'){UI.quickAddClose()}"
        onblur="UI.quickAddBlur(${gid || 'null'})"></div>`;
  }
  return `<button class="qa-row" onclick="UI.quickAddOpen('${key}')">${ic('plus')} Задача</button>`;
}
function viewTasks() {
  const top = S.tasks.filter(x => !x.parent_id);
  const open = top.filter(x => x.status === 'open');
  let filter = S.taskFilter;
  if (filter !== 'all' && !S.groups.find(g => g.id === filter)) filter = 'all';
  const activeGroup = filter === 'all' ? null : S.groups.find(g => g.id === filter);

  const chips = `
    <div class="chips-row">
      <button class="fchip ${filter === 'all' ? 'on' : ''}" data-all onclick="UI.setFilter('all')">
        Все ${open.length ? `<span class="cnt">${open.length}</span>` : ''}</button>
      ${S.groups.map(g => {
        const n = open.filter(x => x.group_id === g.id).length;
        const on = filter === g.id;
        return `<button class="fchip ${on ? 'on' : ''}" data-group="${g.id}" onclick="UI.setFilter(${g.id})">
          ${esc(g.name)} ${n ? `<span class="cnt">${n}</span>` : ''}
          ${on ? `<span class="fchip-more" onclick="event.stopPropagation();UI.groupMenu(${g.id})">${ic('more', 'ic-sm')}</span>` : ''}
        </button>`;
      }).join('')}
      <button class="fchip add" onclick="UI.groupForm()">${ic('plus', 'ic-sm')} Группа</button>
    </div>`;

  const list = filter === 'all' ? open.slice().sort(byOrder) : taskScope(filter);
  const done = top.filter(x => x.status === 'done' && (filter === 'all' || x.group_id === filter)).slice(0, 30);
  const u = S.me;

  return `
    <div class="topbar"><div class="topbar-inner">
      <div style="flex:1"><h1>Задачи</h1><div class="sub">${activeGroup ? esc(activeGroup.name) + ' · ' : ''}${list.length} активных</div></div>
      <div class="avatar" style="background:${u.color}" onclick="UI.openProfile()">${initials(u.name)}</div>
    </div>${chips}</div>
    <div class="page">
      ${installCard()}
      ${S.pushState === 'off' ? `
        <div class="card" style="display:flex;align-items:center;gap:12px">
          <span style="color:var(--accent-text)">${ic('bell', 'ic-lg')}</span>
          <div style="flex:1"><b style="font-size:14.5px">Включить уведомления?</b>
          <div style="font-size:13px;color:var(--text2)">Напоминания о событиях и задачах</div></div>
          <button class="btn btn-primary btn-sm" onclick="UI.enablePush()">Включить</button>
        </div>` : ''}

      ${list.map(x => taskRow(x, filter === 'all')).join('')}
      ${quickAddRow(filter === 'all' ? null : filter)}

      ${done.length ? `
        <div class="group-head" onclick="UI.toggleDone()" style="margin-top:14px">
          <span class="group-chev ${S.showDone ? 'open' : ''}">${ic('chevR', 'ic-sm')}</span>
          <span class="group-name" style="color:var(--text2)">Выполнено</span>
          <span class="count">${done.length}</span>
        </div>
        ${S.showDone ? `<div class="group-body">${done.map(x => taskRow(x, filter === 'all')).join('')}</div>` : ''}` : ''}
    </div>`;
}

function taskRow(x, showParent) {
  const t = todayStr();
  const done = x.status === 'done';
  const u = x.assignee_id ? userById(x.assignee_id) : null;
  const group = showParent && x.group_id ? S.groups.find(g => g.id === x.group_id) : null;
  const dateCls = !x.due_date ? '' : x.due_date < t ? 'overdue' : x.due_date === t ? 'today' : '';
  const renaming = S.renamingId === x.id;
  const titleHtml = renaming
    ? `<input class="rename-input" id="rename-${x.id}" value="${esc(x.title)}" onclick="event.stopPropagation()"
        onkeydown="if(event.key==='Enter'){event.preventDefault();UI.commitRename(${x.id}, this.value)}else if(event.key==='Escape'){UI.cancelRename()}"
        onblur="UI.commitRename(${x.id}, this.value)">`
    : `<div class="task-title">${esc(x.title)}</div>`;
  return `<div class="task ${done ? 'done' : ''}" data-id="${x.id}" data-group="${x.group_id || ''}" onclick="${renaming ? '' : `UI.openTask(${x.id})`}">
    <button class="checkbox ${done ? 'on' : ''}" onclick="event.stopPropagation();UI.toggleTask(${x.id})">${ic('check')}</button>
    <div class="task-body">
      ${titleHtml}
      <div class="task-meta">
        ${x.due_date ? `<span class="chip chip-date ${dateCls}">${ic('clock')} ${fmtDateRel(x.due_date)}${x.due_time ? ' ' + x.due_time : ''}</span>` : ''}
        ${x.priority ? `<span class="chip chip-prio">${ic('zap')} важно</span>` : ''}
        ${x.att_count ? `<span class="chip chip-att">${ic('clip')} ${x.att_count}</span>` : ''}
        ${x.cmt_count ? `<span class="chip chip-att">${ic('comment')} ${x.cmt_count}</span>` : ''}
        ${group ? `<span class="chip chip-att">${ic('folder')} ${esc(group.name.slice(0, 20))}</span>` : ''}
        ${u ? `<span class="chip chip-user" style="background:${u.color}">${esc(u.name.split(' ')[0])}</span>` : ''}
      </div>
    </div>
    <button class="row-more" onclick="event.stopPropagation();UI.taskMenu(${x.id})">${ic('more')}</button>
  </div>`;
}

/* ── Documents ── */
function viewDocs() {
  const q = S.docSearch.trim().toLowerCase();
  const docs = q
    ? S.docs.filter(d => (d.title + ' ' + (d.description || '') + ' ' + (d.url || '') + ' ' + (d.filename || '')).toLowerCase().includes(q))
    : S.docs;
  return `
    ${topbar('Документы', `${S.docs.length} всего`)}
    <div class="page">
      <div class="search-box">
        ${ic('search', 'ic-sm')}
        <input value="${esc(S.docSearch)}" placeholder="Поиск по документам"
          oninput="UI.docSearch(this.value)">
        ${S.docSearch ? `<button class="row-more" onclick="UI.docSearch('')">${ic('x', 'ic-sm')}</button>` : ''}
      </div>
      ${docs.length ? docs.map(docRow).join('')
        : `<div class="empty">${ic('fileText')}<br>${q ? 'Ничего не найдено' : 'Пока нет документов · '}
           ${q ? '' : `<button class="link-btn" onclick="UI.openAddDoc()">добавить первый</button>`}</div>`}
    </div>`;
}

function docRow(d) {
  const isLink = d.kind === 'link';
  const isImg = (d.mime || '').startsWith('image/');
  let host = '';
  if (isLink) { try { host = new URL(d.url).hostname.replace(/^www\./, ''); } catch (_) {} }
  const meta = [
    isLink ? host : (d.filename || 'файл'),
    !isLink && d.size ? fmtSize(d.size) : '',
    d.author || '',
    fmtDateRel((d.created_at || '').slice(0, 10)),
  ].filter(Boolean).join('<br>');
  return `<div class="doc-row" onclick="UI.openDoc(${d.id})">
    <div class="doc-ic ${isLink ? 'link' : ''}">${ic(isLink ? 'globe' : (isImg ? 'image' : 'file'), 'ic-lg')}</div>
    <div class="doc-body">
      <div class="doc-title">${esc(d.title)} ${isLink ? ic('external', 'ic-sm ext') : ''}</div>
      ${d.description ? `<div class="doc-desc">${esc(d.description)}</div>` : ''}
      <div class="doc-meta">${esc(meta)}</div>
    </div>
    <button class="row-more" onclick="event.stopPropagation();UI.editDoc(${d.id})">${ic('more')}</button>
  </div>`;
}

function docSheet(d) {
  const isNew = !d.id;
  const kind = d.kind || 'link';
  return sheetWrap(`
    <h2>${isNew ? 'Новый документ' : 'Документ'}</h2>
    <form class="form" onsubmit="UI.saveDoc(event, ${d.id || 'null'})">
      <div class="field"><input name="title" placeholder="Название" required value="${esc(d.title || '')}"></div>
      <div class="field"><textarea name="description" rows="2" placeholder="Описание — что это и зачем">${esc(d.description || '')}</textarea></div>
      ${isNew ? `
        <div class="seg">
          <button type="button" class="${kind === 'link' ? 'on' : ''}" onclick="UI.docKind('link')">${ic('globe', 'ic-sm')} Ссылка</button>
          <button type="button" class="${kind === 'file' ? 'on' : ''}" onclick="UI.docKind('file')">${ic('clip', 'ic-sm')} Файл</button>
        </div>` : ''}
      ${kind === 'link'
        ? `<div class="field"><label>Ссылка</label><input name="url" inputmode="url" placeholder="https://…" ${kind === 'link' ? 'required' : ''} value="${esc(d.url || '')}"></div>`
        : isNew ? `
          <button type="button" class="btn btn-ghost" style="justify-content:flex-start" onclick="document.getElementById('doc-file').click()">
            ${ic('clip')} <span id="doc-file-name">Выбрать файл…</span></button>
          <input type="file" id="doc-file" style="display:none"
            onchange="document.getElementById('doc-file-name').textContent=this.files[0]?this.files[0].name:'Выбрать файл…'">`
        : `<div style="font-size:13.5px;color:var(--text2)">${ic('file', 'ic-sm')} ${esc(d.filename || '')} · ${fmtSize(d.size)}
           <button type="button" class="link-btn" style="margin-left:6px" onclick="document.getElementById('doc-file').click()">заменить</button></div>
          <input type="file" id="doc-file" style="display:none" onchange="UI.replaceDocFile(${d.id}, this.files)">`}
      <div class="sheet-actions">
        ${!isNew ? `<button type="button" class="btn btn-danger" onclick="UI.deleteDoc(${d.id})">${ic('trash')}</button>` : ''}
        <button class="btn btn-primary" type="submit" ${S.uploading ? 'disabled' : ''}>${isNew ? 'Добавить' : 'Сохранить'}</button>
      </div>
    </form>`);
}

/* ── Installations (Cloud9 only) ── */
/* ── Контакты ── */
const SOURCE_LABEL = { card: 'сам', scan: 'с визитки', manual: 'вручную' };
const SOURCE_FULL = {
  card: 'Заполнил форму сам', scan: 'Снят с бумажной визитки', manual: 'Вбит вручную',
};
const CONTACT_ROLES = [
  { key: 'all', label: 'Все' }, { key: 'grower', label: 'Гроверы' }, { key: 'seeds', label: 'Семена' },
  { key: 'parts', label: 'Комплектующие' }, { key: 'distributor', label: 'Дистрибьюторы' }, { key: 'other', label: 'Прочие' },
];
function contactsFiltered() {
  const q = S.contactQ.trim().toLowerCase();
  return S.contacts.filter(c => {
    if (S.contactRole !== 'all' && c.role !== S.contactRole) return false;
    if (!q) return true;
    return [c.name, c.company, c.email, c.phone, c.note].some(v => String(v || '').toLowerCase().includes(q));
  });
}
function viewContacts() {
  const list = contactsFiltered();
  const total = S.contacts.length;
  return `
    ${topbar('Контакты', total ? `${total} ${plural(total, 'человек', 'человека', 'человек')}` : '')}
    <div class="page">
      <div class="c-acts">
        <button onclick="UI.newContact()">${ic('plus')}<span>Вручную</span></button>
        <button onclick="UI.openScan()">${ic('camera')}<span>Визитка</span></button>
        <button onclick="UI.go('card')">${ic('qr')}<span>Мой QR</span></button>
      </div>
      <div class="c-search">
        ${ic('search')}
        <input id="c-q" placeholder="Имя, компания, почта, заметка" value="${esc(S.contactQ)}"
          oninput="UI.contactSearch(this.value)">
        ${S.contactQ ? `<button type="button" onclick="UI.contactSearch('')">${ic('x')}</button>` : ''}
      </div>
      <div class="c-filters">
        ${CONTACT_ROLES.map(r => {
          const n = r.key === 'all' ? total : S.contacts.filter(c => c.role === r.key).length;
          return n || r.key === 'all'
            ? `<button class="${S.contactRole === r.key ? 'on' : ''}" onclick="UI.contactRole('${r.key}')">${esc(r.label)}${n ? ` <i>${n}</i>` : ''}</button>`
            : '';
        }).join('')}
      </div>
      ${list.length ? `<div class="card">${list.map(contactRow).join('')}</div>`
        : `<div class="empty">${ic('user')}<br>${total ? 'Ничего не нашлось' : 'Контактов пока нет'}</div>`}
    </div>`;
}
function newContactSheet() {
  const own = (S.card && S.card.me) ? S.card.me.slug : '';
  return sheetWrap(`
    <h2>Новый контакт</h2>
    <form class="form" onsubmit="UI.saveNewContact(event)">
      <div class="field"><input name="name" placeholder="Имя" required autocapitalize="words"></div>
      <div class="field"><label>Компания</label><input name="company"></div>
      <div class="form-row">
        <div class="field"><label>Email</label><input name="email" autocapitalize="off" spellcheck="false" inputmode="email"></div>
        <div class="field"><label>Телефон</label><input name="phone" inputmode="tel"></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Кто это</label><select name="role">
          ${CONTACT_ROLES.filter(r => r.key !== 'all').map(r => `<option value="${r.key}" ${r.key === 'other' ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
        </select></div>
        <div class="field"><label>Чей</label><select name="owner">
          ${((S.card && S.card.people) || []).map(p => `<option value="${esc(p.slug)}" ${p.slug === own ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select></div>
      </div>
      <div class="field"><label>Заметка — чем запомнился</label><textarea name="note" rows="3"></textarea></div>
      <div class="sheet-actions"><button class="btn btn-primary" type="submit">Добавить</button></div>
    </form>`);
}
function scanSheet() {
  const st = S.scanState;              // null | 'busy' | 'ready' | 'error'
  const f = S.scanFields || {};
  const own = (S.card && S.card.me) ? S.card.me.slug : '';
  return sheetWrap(`
    <h2>Визитка</h2>
    <form class="form" onsubmit="UI.saveScan(event)">
      <input type="file" id="scan-input" accept="image/*" capture="environment" style="display:none"
        onchange="UI.scanPick(this.files)">
      ${S.scanThumb ? `<img class="scan-thumb" src="${S.scanThumb}" alt="">` : ''}
      <button type="button" class="scan-shot" onclick="document.getElementById('scan-input').click()">
        ${ic('camera')} ${S.scanThumb ? 'Снять другую' : 'Снять визитку'}</button>
      ${st === 'busy' ? `<div class="scan-msg"><span class="spin"></span>Разбираю…</div>` : ''}
      ${st === 'error' ? `<div class="scan-msg err">${esc(S.scanError || 'Не вышло')} — заполни руками.</div>` : ''}
      ${st === 'ready' ? `<div class="scan-msg ok">Проверь поля и сохраняй.</div>` : ''}
      ${st === 'busy' ? '' : `
      <div class="field"><input name="name" placeholder="Имя" required value="${esc(f.name || '')}" autocapitalize="words"></div>
      <div class="field"><label>Компания</label><input name="company" value="${esc(f.company || '')}"></div>
      <div class="form-row">
        <div class="field"><label>Email</label><input name="email" value="${esc(f.email || '')}" autocapitalize="off" spellcheck="false" inputmode="email"></div>
        <div class="field"><label>Телефон</label><input name="phone" value="${esc(f.phone || '')}" inputmode="tel"></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Должность</label><input name="title" value="${esc(f.title || '')}"></div>
        <div class="field"><label>Сайт</label><input name="website" value="${esc(f.website || '')}" autocapitalize="off"></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Кто это</label><select name="role">
          ${CONTACT_ROLES.filter(r => r.key !== 'all').map(r => `<option value="${r.key}" ${(f.role || 'other') === r.key ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
        </select></div>
        <div class="field"><label>Чей</label><select name="owner">
          ${((S.card && S.card.people) || []).map(p => `<option value="${esc(p.slug)}" ${p.slug === own ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select></div>
      </div>
      <div class="field"><label>Заметка</label><textarea name="note" rows="2">${esc(f.note || '')}</textarea></div>
      <div class="sheet-actions"><button class="btn btn-primary" type="submit">Сохранить</button></div>
      <div class="c-meta">Письмо ему не уйдёт: согласия он не давал. Напишешь сам из задачи.</div>`}
    </form>`);
}
function myCardSheetView() {
  const c = S.myCard;
  if (c === undefined) return sheetWrap(`<h2>Мои данные</h2><div class="c-none">Загружаю…</div>`);
  if (!c) {
    return sheetWrap(`
      <h2>Завести карточку</h2>
      <form class="form" onsubmit="UI.createMyCard(event)">
        <div class="field"><label>Имя — так увидит человек</label><input name="name" required value="${esc(S.me.name)}"></div>
        <div class="field"><label>Адрес латиницей, из него получится ссылка</label>
          <input name="slug" required pattern="[a-z0-9-]{2,30}" placeholder="vadim" autocapitalize="off"></div>
        <div class="sheet-actions"><button class="btn btn-primary" type="submit">Завести</button></div>
      </form>`);
  }
  const A = (patch) => `onchange="UI.saveMyCard(${patch})"`;
  return sheetWrap(`
    <h2>Мои данные <span class="autosave-hint">сохраняется само</span></h2>
    <form class="form" onsubmit="event.preventDefault()">
      <div class="field"><input name="name" value="${esc(c.name)}" ${A('{name:this.value}')}></div>
      <div class="field"><label>Должность</label><input value="${esc(c.title_en || '')}" ${A('{title_en:this.value}')}></div>
      <div class="field"><label>Компания</label><input value="${esc(c.org || '')}" ${A('{org:this.value}')}></div>
      <div class="form-row">
        <div class="field"><label>Email</label><input value="${esc(c.email || '')}" autocapitalize="off" spellcheck="false" ${A('{email:this.value}')}></div>
        <div class="field"><label>Телефон</label><input value="${esc(c.phone || '')}" ${A('{phone:this.value}')}></div>
      </div>
      <div class="field"><label>LinkedIn</label><input value="${esc(c.linkedin || '')}" autocapitalize="off" ${A('{linkedin:this.value}')}></div>
      <div class="field"><label>Сайт</label><input value="${esc(c.site || '')}" autocapitalize="off" ${A('{site:this.value}')}></div>
      <div class="toggle-row"><span>${ic('qr')} Карточка включена</span>
        <label class="switch"><input type="checkbox" ${c.active ? 'checked' : ''}
          onchange="UI.saveMyCard({active:this.checked?1:0})"><span class="tr"></span></label></div>
      <div class="c-meta">Пустые поля человек не увидит ни на странице, ни в сохранённом контакте.<br>Адрес: /card/${esc(c.slug)}</div>
    </form>`);
}
function contactSheet(c) {
  const tasks = (c.task_ids || []).map(id => taskById(id)).filter(Boolean);
  const free = S.tasks.filter(t => t.status !== 'done' && !(c.task_ids || []).includes(t.id)).slice(0, 60);
  const A = (patch) => `onchange="UI.saveContact(${c.id}, ${patch})"`;
  return sheetWrap(`
    <h2>Контакт <span class="autosave-hint">сохраняется само</span></h2>
    <form class="form" onsubmit="event.preventDefault()">
      <div class="field"><input name="name" value="${esc(c.name)}" placeholder="Имя"
        onchange="UI.saveContact(${c.id}, {name:this.value})"></div>
      <div class="field"><label>Компания</label><input value="${esc(c.company || '')}" ${A('{company:this.value}')}></div>
      <div class="form-row">
        <div class="field"><label>Email</label><input value="${esc(c.email || '')}" autocapitalize="off" ${A('{email:this.value}')}></div>
        <div class="field"><label>Телефон</label><input value="${esc(c.phone || '')}" ${A('{phone:this.value}')}></div>
      </div>
      ${c.email || c.phone ? `<div class="c-quick">
        ${c.email ? `<a href="mailto:${esc(c.email)}">${ic('mail')} Написать</a>` : ''}
        ${c.phone ? `<a href="tel:${esc(String(c.phone).replace(/\s/g, ''))}">${ic('phone')} Позвонить</a>` : ''}
      </div>` : ''}
      <div class="form-row">
        <div class="field"><label>Кто это</label><select ${A('{role:this.value}')}>
          ${CONTACT_ROLES.filter(r => r.key !== 'all').map(r => `<option value="${r.key}" ${c.role === r.key ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
        </select></div>
        <div class="field"><label>Чей</label><select ${A('{owner:this.value}')}>
          <option value="">—</option>
          ${((S.card && S.card.people) || []).map(p => `<option value="${esc(p.slug)}" ${c.owner === p.slug ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select></div>
      </div>
      <div class="field"><label>Заметка</label>
        <textarea rows="3" ${A('{note:this.value}')}>${esc(c.note || '')}</textarea></div>

      <div class="sheet-label">Задачи</div>
      <div class="c-tasks">
        ${tasks.length ? tasks.map(t => `
          <div class="c-task">
            <button type="button" class="c-task-open" onclick="UI.openTask(${t.id})">
              ${t.status === 'done' ? ic('check') : ic('subtask')}
              <span>${esc(t.title)}</span>
              ${t.due_date ? `<i>${fmtDateRel(t.due_date)}</i>` : ''}
            </button>
            <button type="button" class="st-del" onclick="UI.detachContact(${c.id}, ${t.id})">${ic('x')}</button>
          </div>`).join('') : '<div class="c-none">Ни к одной задаче не прикреплён</div>'}
      </div>
      <div class="form-row">
        <div class="field"><label>Прикрепить к задаче</label>
          <select onchange="UI.attachContact(${c.id}, this.value); this.value=''">
            <option value="">выбрать…</option>
            ${free.map(t => `<option value="${t.id}">${esc(t.title.slice(0, 60))}</option>`).join('')}
          </select></div>
      </div>
      <div class="sheet-actions">
        <button type="button" class="btn btn-primary" onclick="UI.taskFromContact(${c.id})">${ic('plus')} Новая задача</button>
      </div>
      <div class="c-meta">${SOURCE_FULL[c.source] || SOURCE_FULL.card} · ${fmtDateTime(c.created_at)}</div>
    </form>`);
}
/* ── QR-карточка ── */
function viewCard() {
  const d = S.card;
  if (!d) {
    return `${topbar('QR-карточка')}
      <div class="page"><div class="empty">${ic('qr')}<br>Сводка не загрузилась</div></div>`;
  }
  const me = d.me;   // карточка личная: свой QR и ничей больше
  const url = me ? location.origin + BASE + '/card/' + me.slug : '';
  const st = d.stats;
  // Числа в плитках — про свой QR: он личный, и чужие сканы в нём только мешают.
  // Командные итоги уходят строкой ниже.
  const mineViews = me ? st.viewsMine : st.views;
  const mineSelf = me ? st.selfMine : st.self;
  const mineScanned = me ? st.scannedMine : st.scanned;
  // Доля тех, кто не просто посмотрел, а оставил себя: ради неё всё и затевалось.
  const conv = mineViews ? Math.round((mineSelf / mineViews) * 100) : null;
  const maxRole = Math.max(1, ...d.roles.map(r => r.n));

  return `
    ${topbar('Мой QR', esc(d.event.label))}
    <div class="page">
      <div class="card qr-card">
        ${me ? `
        <img class="qr-big" src="${BASE}/card/qr/${esc(me.slug)}" alt="QR — ${esc(me.name)}">
        <div class="qr-url">${esc(url.replace(/^https?:\/\//, ''))}</div>
        <div class="qr-icons">
          <a href="${BASE}/card/show/${esc(me.slug)}" title="Во весь экран">${ic('external')}<span>Во весь экран</span></a>
          <button type="button" onclick="UI.openScan()" title="Снять визитку">${ic('camera')}<span>Визитка</span></button>
          <button type="button" onclick="UI.myCardSheet()" title="Мои данные">${ic('pencil')}<span>Мои данные</span></button>
        </div>`
        : `<div class="empty" style="padding:14px 0">${ic('qr')}<br>Твоей карточки ещё нет.<br>
             <a onclick="UI.myCardSheet()" style="color:var(--accent-text);cursor:pointer">Завести</a> — и QR появится здесь.</div>`}
      </div>

      <div class="card">
        <div class="kpi-row">
          <div class="kpi"><b>${mineViews}</b><span>${me ? 'скан' + plural(mineViews, '', 'а', 'ов') + ' твоего QR' : 'отсканировали'}</span></div>
          <div class="kpi"><b>${mineSelf}</b><span>оставили себя</span></div>
          <div class="kpi"><b>${conv === null ? '—' : conv + '%'}</b><span>из них дошли до формы</span></div>
        </div>
        <div class="kpi-note">
          ${mineScanned ? `Ещё ${mineScanned} ${plural(mineScanned, 'визитку', 'визитки', 'визиток')} ты вбил с бумаги. ` : ''}
          По команде: ${st.views} ${plural(st.views, 'скан', 'скана', 'сканов')}, ${st.total} ${plural(st.total, 'контакт', 'контакта', 'контактов')}, сегодня ${st.today}.
          ${st.open ? ` В работе ${st.open} ${plural(st.open, 'задача', 'задачи', 'задач')}.` : ''}
        </div>
      </div>

      ${st.total ? `<div class="card">
        <div class="section-title" style="margin:0 0 6px">Кто это оказался</div>
        ${d.roles.filter(r => r.n).map(r => `
          <div class="rrow">
            <span class="rl">${esc(r.label)}</span>
            <span class="rbar"><i style="width:${Math.round((r.n / maxRole) * 100)}%"></i></span>
            <span class="rn">${r.n}</span>
          </div>`).join('')}
      </div>` : ''}

      ${(d.recent || []).length ? `<div class="card">
        <div class="section-title" style="margin:0 0 4px">Последние контакты</div>
        ${d.recent.map(contactRow).join('')}
        <div class="card-acts" style="margin-top:12px">
          <a href="#contacts" onclick="UI.go('contacts');return false">Все контакты</a>
        </div>
      </div>` : `<div class="empty">${ic('user')}<br>Пока никто не оставил контактов</div>`}
    </div>`;
}
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  return b === 1 ? one : many;
}
function whoseName(slug) {
  if (!slug) return '';
  const p = (S.card.people || []).find(x => x.slug === slug);
  return p ? ' · ' + p.name.split(' ')[0] : '';
}
function contactRow(c) {
  const onClick = `onclick="UI.openContact(${c.id})"`;
  const role = c.role_label || (((S.card || {}).roles || []).find(r => r.key === c.role) || {}).label || c.role;
  // Роль и происхождение — строкой под контактом, а не колонкой справа:
  // на 375 пикселях колонка съедала имя и компанию в два переноса.
  const ways = [
    c.email ? `<a href="mailto:${esc(c.email)}" onclick="event.stopPropagation()">${esc(c.email)}</a>` : '',
    c.phone ? `<a href="tel:${esc(String(c.phone).replace(/\s/g, ''))}" onclick="event.stopPropagation()">${esc(c.phone)}</a>` : '',
  ].filter(Boolean).join('<br>');
  const done = (c.task_ids || []).length
    ? (c.task_ids || []).every(id => (taskById(id) || {}).status === 'done') : false;
  return `<div class="ct" ${onClick}>
    <div class="ct-main">
      <div class="ct-name">${esc(c.name)}${done ? ` <span class="ct-done">${ic('check')}</span>` : ''}</div>
      ${c.company ? `<div class="ct-sub">${esc(c.company)}</div>` : ''}
      ${ways ? `<div class="ct-ways">${ways}</div>` : ''}
      ${c.note ? `<div class="ct-note">${esc(c.note)}</div>` : ''}
      <div class="ct-foot">
        <span class="chip chip-date">${esc(role)}</span>
        <span class="ct-when">${SOURCE_LABEL[c.source] || 'сам'}${whoseName(c.owner)} · ${fmtDateTime(c.created_at)}</span>
      </div>
    </div>
  </div>`;
}
function viewInstalls() {
  return `
    ${topbar('Установки', 'Cloud9 · данные из FitoTech App')}
    <div class="page">
      ${S.installs.length ? S.installs.map(instCard).join('')
        : `<div class="empty">${ic('sprout')}<br>Cloud9-установки не найдены</div>`}
    </div>`;
}
function instCard(i) {
  const online = i.last_seen && (Date.now() - new Date(i.last_seen + (i.last_seen.includes('T') ? '' : 'Z')).getTime()) < 30 * 60000;
  return `<div class="card">
    <div class="inst-head">
      <div class="dev-ic">${ic('cloud', 'ic-lg')}</div>
      <h3>${esc(i.name)}${i.location ? ` <span class="loc">· ${esc(i.location)}</span>` : ''}</h3>
      <span class="online-dot ${online ? 'on' : ''}"></span>
    </div>
    ${i.slots.map(s => instSlot(i, s)).join('')}
  </div>`;
}
function instSlot(inst, s) {
  if (!s.cycle_started_at) {
    return `<div class="inst-slot"><div class="inst-slot-head">
      <div class="inst-week idle">—</div>
      <div class="inst-body"><div class="inst-name">${esc(s.label || 'Слот')}</div>
      <div class="inst-next">Нет активного цикла</div></div></div></div>`;
  }
  const key = `${inst.id}:${s.slot_index}`;
  const open = S.expanded.has(key);
  const pct = Math.min(100, Math.round(((s.day || 0) / 63) * 100));
  const cur = s.weeks.find(w => w.state === 'current');
  return `<div class="inst-slot">
    <div class="inst-slot-head" onclick="UI.toggleWeeks('${key}')">
      <div class="inst-week">нед<br>${s.week}/9</div>
      <div class="inst-body">
        <div class="inst-name">${esc(s.label || '')}${s.crop ? ` · ${esc(s.crop)}` : ''}</div>
        <div class="inst-next">День ${s.day}${cur ? ` · ${esc(cur.short)}` : ''}</div>
        <div class="progress"><div style="width:${pct}%"></div></div>
      </div>
      <span class="inst-chev ${open ? 'open' : ''}">${ic('chevR')}</span>
    </div>
    ${open ? `<div class="week-plan">${s.weeks.map(weekRow).join('')}</div>` : ''}
  </div>`;
}
function weekRow(w) {
  const badge = w.state === 'done' ? `<span class="week-badge done">${ic('check')}</span>`
    : w.state === 'missed' ? `<span class="week-badge missed">${w.week}</span>`
    : `<span class="week-badge">${w.week}</span>`;
  return `<div class="week-row ${w.state === 'current' ? 'current' : ''}">
    ${badge}
    <div class="week-info">
      <div class="week-title">${esc(w.short)}</div>
      <div class="week-sub">${fmtDate(w.date, true)} · ${esc(w.phase)}${w.steps ? ` · шаги: ${w.checked}/${w.steps}` : ''}</div>
      ${w.state === 'current' ? `<div class="week-action">${esc(w.action)}</div>` : ''}
    </div>
  </div>`;
}

/* ══════════════════ SHEETS ══════════════════ */
function sheetWrap(inner) {
  return `<div class="sheet-back" onclick="if(event.target===this)UI.closeSheet()">
    <div class="sheet"><div class="sheet-grip"></div>${inner}</div></div>`;
}

function assigneeOptions(sel) {
  return `<option value="">Никому</option>` + S.users.map(u =>
    `<option value="${u.id}" ${sel === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('');
}

/* Notes: rendered markdown by default, textarea in edit mode */
function notesBlock(notes) {
  const d = S.draft || {};
  const val = d.notes !== undefined ? d.notes : (notes || '');
  if (!val || S.editNotes) {
    return `<div class="field"><textarea name="notes" rows="${val.length > 400 ? 10 : 3}"
      placeholder="Заметки — поддерживается Markdown: **жирный**, списки, таблицы">${esc(val)}</textarea></div>`;
  }
  return `<input type="hidden" name="notes" value="${esc(val)}">
    <div class="notes-head"><span class="sheet-label" style="margin:0">Заметки</span>
      <button type="button" class="link-btn" onclick="UI.editNotes()">${ic('pencil', 'ic-sm')} Изменить</button></div>
    <div class="md">${mdRender(val)}</div>`;
}

function taskSheet(x) {
  const d = S.draft || {};
  x = { ...x, ...('title' in d ? { title: d.title } : {}), ...('due_date' in d ? { due_date: d.due_date } : {}),
        ...('due_time' in d ? { due_time: d.due_time } : {}),
        ...(d.assignee_id !== undefined ? { assignee_id: d.assignee_id ? Number(d.assignee_id) : null } : {}),
        ...(S.draft ? { priority: d.priority ? 1 : 0 } : {}) };
  const isNew = !x.id;
  const atts = x.id ? S.taskAtts : [];

  const attsHtml = !isNew ? `
    <div class="sheet-label">Вложения</div>
    <div class="att-grid ${S.uploading ? 'att-uploading' : ''}">
      ${atts.map(a => attThumb(a)).join('')}
      <button type="button" class="att-add" onclick="document.getElementById('att-input').click()">
        ${ic('camera')}Фото / файл</button>
    </div>
    <input type="file" id="att-input" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" multiple style="display:none" onchange="UI.uploadAtts(${x.id}, this.files)">` : '';

  const cmtsHtml = !isNew ? `
    <div class="sheet-label">${S.taskComments.length ? `Комментарии · ${S.taskComments.length}` : 'Комментарии'}</div>
    <div class="cmt-list">
      ${S.taskComments.map(c => `
        <div class="cmt">
          <div class="avatar" style="background:${c.color || '#93a29c'};width:30px;height:30px;font-size:12px">${initials(c.author || '?')}</div>
          <div class="cmt-main">
            <div class="cmt-head"><b>${esc(c.author || 'Удалённый')}</b><span>${fmtDateTime(c.created_at)}</span>
              ${c.user_id === S.me.id ? `<button type="button" class="st-del" onclick="UI.deleteComment(${c.id}, ${x.id})">${ic('x')}</button>` : ''}</div>
            <div class="cmt-body md">${mdRender(c.body)}</div>
          </div>
        </div>`).join('')}
      <div class="cmt-add">
        <textarea id="cmt-input" rows="1" placeholder="Комментарий (можно Markdown)"
          oninput="this.rows=Math.min(8,Math.max(1,this.value.split('\\n').length))"></textarea>
        <button type="button" class="btn btn-primary cmt-send" onclick="UI.addComment(${x.id})">${ic('send')}</button>
      </div>
    </div>` : '';

  // Контакты, прикреплённые к этой задаче: на выставке задача без человека,
  // к которому она относится, бесполезна.
  const linked = isNew ? [] : S.contacts.filter(c => (c.task_ids || []).includes(x.id));
  const freeContacts = isNew ? [] : S.contacts.filter(c => !(c.task_ids || []).includes(x.id)).slice(0, 80);
  const contactsHtml = isNew ? '' : `
    <div class="sheet-label">Контакты${linked.length ? ` · ${linked.length}` : ''}</div>
    <div class="c-tasks">
      ${linked.map(c => `
        <div class="c-task">
          <button type="button" class="c-task-open" onclick="UI.openContact(${c.id})">
            ${ic('user')}<span>${esc(c.name)}${c.company ? ' · ' + esc(c.company) : ''}</span>
          </button>
          <button type="button" class="st-del" onclick="UI.detachContact(${c.id}, ${x.id})">${ic('x')}</button>
        </div>`).join('')}
      ${freeContacts.length ? `<select class="c-pick" onchange="UI.attachContact(this.value, ${x.id}); this.value=''">
        <option value="">+ прикрепить контакт…</option>
        ${freeContacts.map(c => `<option value="${c.id}">${esc(c.name)}${c.company ? ' · ' + esc(c.company) : ''}</option>`).join('')}
      </select>` : (linked.length ? '' : '<div class="c-none">Контактов пока нет — заведи их в разделе «Контакты»</div>')}
    </div>`;

  // Existing tasks autosave on every change; only new tasks have a submit button
  const A = (patch) => isNew ? '' : `onchange="UI.autoSave(${x.id}, ${patch})"`;
  return sheetWrap(`
    <h2>${isNew ? 'Новая задача' : 'Задача'}${isNew ? '' : ' <span class="autosave-hint">сохраняется само</span>'}</h2>
    <form class="form" onsubmit="${isNew ? `UI.saveTask(event, null, null)` : 'event.preventDefault()'}">
      <div class="field"><input name="title" placeholder="Что нужно сделать?" required value="${esc(x.title || '')}"
        ${isNew ? '' : `oninput="UI.autoTitle(${x.id}, this.value)"`}></div>
      ${cmtsHtml}
      <div class="form-row">
        <div class="field"><label>Дата</label><input type="date" name="due_date" value="${x.due_date || ''}" ${A('{due_date:this.value}')}></div>
        <div class="field"><label>Время</label><input type="time" name="due_time" value="${x.due_time || ''}" ${A('{due_time:this.value}')}></div>
      </div>
      <div class="field"><label>Ответственный</label>
        <select name="assignee_id" ${A('{assignee_id:this.value}')}>${assigneeOptions(x.assignee_id)}</select></div>
      <div class="field"><label>Группа</label>
        <select name="group_id" ${A('{group_id:this.value}')}>
          <option value="">Без группы</option>
          ${S.groups.map(g => `<option value="${g.id}" ${x.group_id === g.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
        </select></div>
      <div class="toggle-row"><span>${ic('zap')} Важное</span>
        <label class="switch"><input type="checkbox" name="priority" ${x.priority ? 'checked' : ''}
          ${isNew ? '' : `onchange="UI.autoSave(${x.id}, {priority:this.checked?1:0})"`}><span class="tr"></span></label></div>
      ${contactsHtml}
      ${attsHtml}
      ${isNew ? `<div class="sheet-actions"><button class="btn btn-primary" type="submit">Добавить</button></div>` : ''}
    </form>`);
}

function attThumb(a) {
  const url = `${BASE}/api/attachments/${a.id}/file`;
  const isImg = (a.mime || '').startsWith('image/');
  return `<div class="att-item" onclick="${isImg ? `UI.openLightbox('${url}')` : `window.open('${url}', '_blank')`}">
    ${isImg ? `<img src="${url}" loading="lazy" alt="">`
      : `<div class="att-file">${ic('file')}${esc(a.filename.slice(0, 28))}</div>`}
    <button type="button" class="att-del" onclick="event.stopPropagation();UI.deleteAtt(${a.id}, ${a.task_id})">${ic('x')}</button>
  </div>`;
}

function eventSheet(e) {
  const d = S.draft || {};
  e = { ...e, ...('title' in d ? { title: d.title } : {}), ...('start_date' in d ? { start_date: d.start_date } : {}),
        ...('start_time' in d ? { start_time: d.start_time } : {}),
        ...('reminder_min' in d ? { reminder_min: d.reminder_min === '' ? null : Number(d.reminder_min) } : {}),
        ...('recur' in d ? { recur: d.recur || null } : {}),
        ...('recur_until' in d ? { recur_until: d.recur_until || null } : {}),
        ...(S.draft ? { all_day: d.all_day ? 1 : 0 } : {}) };
  const isNew = !e.id;
  return sheetWrap(`
    <h2>${isNew ? 'Новое событие' : 'Событие'}</h2>
    <form class="form" onsubmit="UI.saveEvent(event, ${e.id || 'null'})">
      <div class="field"><input name="title" placeholder="Название события" required value="${esc(e.title || '')}"></div>
      ${notesBlock(e.notes)}
      <div class="toggle-row"><span>Весь день</span>
        <label class="switch"><input type="checkbox" name="all_day" ${e.all_day ? 'checked' : ''}
          onchange="this.closest('form').querySelectorAll('.time-f').forEach(f=>f.style.display=this.checked?'none':'')"><span class="tr"></span></label></div>
      <div class="form-row">
        <div class="field"><label>Дата</label><input type="date" name="start_date" required value="${e.start_date || todayStr()}"></div>
        <div class="field time-f" style="${e.all_day ? 'display:none' : ''}"><label>Время</label><input type="time" name="start_time" value="${e.start_time || ''}"></div>
      </div>
      <div class="field"><label>Напомнить</label>
        <select name="reminder_min">
          <option value="">Не напоминать</option>
          ${[[0,'В момент начала'],[15,'За 15 минут'],[30,'За 30 минут'],[60,'За час'],[180,'За 3 часа'],[1440,'За день']]
            .map(([v,l]) => `<option value="${v}" ${e.reminder_min === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select></div>
      <div class="form-row">
        <div class="field"><label>Повторять</label>
          <select name="recur" onchange="this.closest('form').querySelector('.until-f').style.display=this.value?'':'none'">
            <option value="">Не повторять</option>
            ${Object.entries(RECUR_LABELS).map(([v, l]) =>
              `<option value="${v}" ${e.recur === v ? 'selected' : ''}>${l[0].toUpperCase() + l.slice(1)}</option>`).join('')}
          </select></div>
        <div class="field until-f" style="${e.recur ? '' : 'display:none'}"><label>До даты (вкл.)</label>
          <input type="date" name="recur_until" value="${e.recur_until || ''}"></div>
      </div>
      ${!isNew && e.recur ? `<div style="font-size:12.5px;color:var(--text3)">Повторяющееся событие — изменения и удаление применяются ко всей серии.</div>` : ''}
      <div class="sheet-actions">
        ${!isNew ? `<button type="button" class="btn btn-danger" onclick="UI.deleteEvent(${e.id})">${ic('trash')}</button>` : ''}
        <button class="btn btn-primary" type="submit">${isNew ? 'Добавить' : 'Сохранить'}</button>
      </div>
    </form>`);
}

/* Row context menu (like a chat list's ⋯ menu) */
function taskMenuSheet(x) {
  return sheetWrap(`
    <h2 style="font-size:16px;color:var(--text2)">${esc(x.title.slice(0, 60))}</h2>
    <div class="form menu-list">
      <button class="btn btn-ghost" onclick="UI.startRename(${x.id})">${ic('pencil')} Переименовать</button>
      <button class="btn btn-ghost" onclick="UI.pickGroup(${x.id})">${ic('folder')} В группу…</button>
      <button class="btn btn-danger" onclick="UI.deleteTask(${x.id})">${ic('trash')} Удалить</button>
    </div>
    <div style="font-size:12.5px;color:var(--text3);margin-top:10px">Подсказка: зажми задачу пальцем и перетащи её в нужную группу или на новое место.</div>`);
}

function groupAddSheet(gid) {
  const g = S.groups.find(x => x.id === gid);
  const candidates = S.tasks.filter(x => !x.parent_id && x.status === 'open' && x.group_id !== gid).sort(byOrder);
  const sel = S.multiSel;
  return sheetWrap(`
    <h2>Добавить в «${esc(g ? g.name : '')}»</h2>
    <div class="form">
      ${candidates.length ? `
        <div class="subtask-list">
          ${candidates.map(x => `
            <div class="subtask-row" style="cursor:pointer" onclick="UI.multiToggle(${x.id})">
              <button type="button" class="checkbox ${sel.has(x.id) ? 'on' : ''}" onclick="event.stopPropagation();UI.multiToggle(${x.id})">${ic('check')}</button>
              <span class="st-title">${esc(x.title)}</span>
              ${x.group_id ? `<span class="st-date">${esc((S.groups.find(gg => gg.id === x.group_id) || {}).name || '')}</span>` : ''}
            </div>`).join('')}
        </div>
        <button class="btn btn-primary" ${sel.size ? '' : 'disabled'} onclick="UI.multiAssign(${gid})">Добавить${sel.size ? ` (${sel.size})` : ''}</button>`
        : `<div style="color:var(--text3);font-size:14px">Нет задач, которые можно добавить.</div>`}
    </div>`);
}

function groupPickSheet(taskId) {
  const x = taskById(taskId);
  return sheetWrap(`
    <h2>В какую группу?</h2>
    <div class="form menu-list">
      ${S.groups.map(g => `
        <button class="btn btn-ghost ${x && x.group_id === g.id ? 'sel' : ''}" onclick="UI.setGroup(${taskId}, ${g.id})">
          ${ic('folder')} ${esc(g.name)} ${x && x.group_id === g.id ? '· ✓' : ''}</button>`).join('')}
      ${x && x.group_id ? `<button class="btn btn-ghost" onclick="UI.setGroup(${taskId}, null)">${ic('x')} Убрать из группы</button>` : ''}
      <button class="btn btn-ghost" onclick="UI.groupForm(null, ${taskId})">${ic('folderPlus')} Новая группа…</button>
    </div>`);
}

function groupFormSheet(g, taskId) {
  return sheetWrap(`
    <h2>${g ? 'Переименовать группу' : 'Новая группа'}</h2>
    <form class="form" onsubmit="UI.saveGroup(event, ${g ? g.id : 'null'}, ${taskId || 'null'})">
      <div class="field"><input name="name" placeholder="Название (проект, тема…)" required value="${esc(g ? g.name : '')}" autofocus></div>
      <div class="sheet-actions">
        ${g ? `<button type="button" class="btn btn-danger" onclick="UI.deleteGroup(${g.id})">${ic('trash')}</button>` : ''}
        <button class="btn btn-primary" type="submit">${g ? 'Сохранить' : 'Создать'}</button>
      </div>
    </form>`);
}

function groupMenuSheet(g) {
  return sheetWrap(`
    <h2 style="font-size:16px;color:var(--text2)">${ic('folder')} ${esc(g.name)}</h2>
    <div class="form menu-list">
      <button class="btn btn-ghost" onclick="UI.groupAdd(${g.id})">${ic('plus')} Добавить задачи…</button>
      <button class="btn btn-ghost" onclick="UI.groupForm(${g.id})">${ic('pencil')} Переименовать</button>
      <button class="btn btn-danger" onclick="UI.deleteGroup(${g.id})">${ic('trash')} Удалить группу</button>
      <div style="font-size:12.5px;color:var(--text3)">Задачи из удалённой группы не удаляются — остаются в общем списке.</div>
    </div>`);
}

function addSheet() {
  return sheetWrap(`
    <h2>Добавить</h2>
    <div class="form">
      <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="UI.openAddTask()">${ic('tasks')} Задачу</button>
      <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="UI.openAddEvent()">${ic('calendar')} Событие в календарь</button>
      <button class="btn btn-ghost" style="justify-content:flex-start;padding:16px" onclick="UI.openAddDoc()">${ic('fileText')} Документ</button>
    </div>`);
}

function profileSheet() {
  const u = S.me;
  const pushRow = {
    on: `<div class="toggle-row"><span>${ic('bell')} Уведомления включены</span>
      <button class="btn btn-ghost btn-sm" onclick="UI.testPush()">Тест</button></div>`,
    off: `<button class="btn btn-primary" onclick="UI.enablePush()">${ic('bell')} Включить уведомления</button>`,
    denied: `<div style="font-size:13.5px;color:var(--text2)">Уведомления запрещены — разреши их для этого сайта в настройках браузера.</div>`,
    unsupported: `<div style="font-size:13.5px;color:var(--text2)">Браузер не поддерживает пуши.${/iPhone|iPad/.test(navigator.userAgent) ? ' На iPhone: Поделиться → «На экран “Домой”», затем открой из иконки.' : ''}</div>`,
    unknown: '',
  }[S.pushState] || '';
  return sheetWrap(`
    <div class="profile-row">
      <div class="avatar" style="background:${u.color}">${initials(u.name)}</div>
      <div><div class="nm">${esc(u.name)}</div><div class="em">${esc(u.email)}</div></div>
    </div>
    <div class="form">
      ${pushRow}
      ${pkSupported() ? (
        S.pkList.length
          ? `<div class="toggle-row"><span>${ic('faceid')} Биометрия включена (${S.pkList.length})</span>
              <button class="btn btn-ghost btn-sm" onclick="UI.pkRemove(${S.pkList[S.pkList.length - 1].id})">Отключить</button></div>
             ${localStorage.getItem('c9-pk') ? '' : `<button class="btn btn-ghost" onclick="UI.pkEnable()">${ic('faceid')} Включить на этом устройстве</button>`}`
          : `<button class="btn btn-ghost" onclick="UI.pkEnable()">${ic('faceid')} Вход по Face ID / Touch ID</button>`
      ) : ''}
      ${S.installState === 'ios' ? `<div style="font-size:13.5px;color:var(--text2)">${ic('phone', 'ic-sm')} Установка на iPhone: в Safari — ${ic('share', 'ic-sm')} Поделиться → «На экран “Домой”».</div>` : ''}
      ${S.installState === 'android' ? `<button class="btn btn-ghost" onclick="UI.installApp()">${ic('phone')} Установить как приложение</button>` : ''}
      <button class="btn btn-ghost" onclick="UI.refresh()">${ic('refresh')} Обновить данные</button>
      <button class="btn btn-danger" onclick="UI.logout()">${ic('logout')} Выйти</button>
    </div>`);
}

/* ══════════════════ ACTIONS ══════════════════ */
async function openTaskSheet(id) {
  const x = taskById(id);
  if (!x) return;
  S.openTaskId = id;
  S.taskAtts = [];
  S.taskComments = [];
  S.sheet = () => taskSheet(taskById(id) || x);
  render();
  try {
    const [atts, cmts] = await Promise.all([
      api(`/tasks/${id}/attachments`), api(`/tasks/${id}/comments`),
    ]);
    S.taskAtts = atts; S.taskComments = cmts;
    if (S.openTaskId === id && S.sheet) render();
  } catch (_) {}
}

const UI = {
  go(v) { S.view = v; S.sheet = null; location.hash = v; render(); },

  contactSearch(q) { S.contactQ = q; render(); },

  newContact() { S.sheet = newContactSheet; render(); },
  async saveNewContact(ev) {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const body = Object.fromEntries(f.entries());
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      const r = await api('/contacts', { method: 'POST', body });
      await loadAll();
      toast('Контакт добавлен');
      UI.openContact(r.id);
    } catch (e) { btn.disabled = false; toast(e.message); }
  },

  openScan() {
    S.scanState = null; S.scanFields = null; S.scanPhoto = null; S.scanThumb = null;
    S.sheet = scanSheet; render();
  },
  async scanPick(files) {
    const file = files && files[0];
    if (!file) return;
    S.scanState = 'busy'; render();
    try {
      // Ужимаем в браузере: кадр с телефона — это 3–5 МБ, и на выставочном
      // wi-fi он грузится дольше, чем модель потом думает.
      const blob = await shrinkImage(file, 1600, 0.72);
      S.scanThumb = URL.createObjectURL(blob);
      const res = await fetch(BASE + '/api/card/scan', {
        method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, credentials: 'same-origin', body: blob,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'не разобралось');
      S.scanFields = data.fields; S.scanPhoto = data.photo; S.scanState = 'ready';
    } catch (e) {
      S.scanState = 'error'; S.scanError = e.message;
    }
    render();
  },
  async saveScan(ev) {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(ev.target).entries());
    body.photo = S.scanPhoto;
    body.lang = (S.scanFields && S.scanFields.lang) || 'en';
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await api('/card/scan/save', { method: 'POST', body });
      await loadAll();
      S.sheet = null; S.scanState = null; S.scanFields = null; S.scanPhoto = null; S.scanThumb = null;
      render(); toast('Сохранено');
    } catch (e) { btn.disabled = false; toast(e.message); }
  },

  async myCardSheet() {
    S.myCard = undefined;
    S.sheet = myCardSheetView; render();
    try { S.myCard = (await api('/card/me')).card; } catch (_) { S.myCard = null; }
    render();
  },
  async saveMyCard(patch) {
    try {
      const r = await api('/card/me', { method: 'PATCH', body: patch });
      S.myCard = r.card;
      await loadAll(); render();
    } catch (e) { toast(e.message); }
  },
  async createMyCard(ev) {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(ev.target).entries());
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await api('/card/me', { method: 'POST', body });
      S.myCard = (await api('/card/me')).card;
      await loadAll(); render(); toast('Карточка готова');
    } catch (e) { btn.disabled = false; toast(e.message); }
  },
  contactRole(r) { S.contactRole = r; render(); },
  openContact(id) {
    const c = S.contacts.find(x => x.id === id);
    if (!c) return;
    S.openContactId = id;
    S.sheet = () => contactSheet(S.contacts.find(x => x.id === id) || c);
    render();
  },
  async saveContact(id, patch) {
    try {
      await api('/contacts/' + id, { method: 'PATCH', body: patch });
      const c = S.contacts.find(x => x.id === id);
      if (c) Object.assign(c, patch);
      if (S.card) { const r = (S.card.recent || []).find(x => x.id === id); if (r) Object.assign(r, patch); }
      render();
    } catch (e) { toast(e.message); }
  },
  async attachContact(id, taskId) {
    if (!taskId) return;
    try {
      await api(`/contacts/${id}/tasks`, { method: 'POST', body: { task_id: Number(taskId) } });
      await loadAll(); render(); toast('Прикреплено');
    } catch (e) { toast(e.message); }
  },
  async detachContact(id, taskId) {
    try {
      await api(`/contacts/${id}/tasks/${taskId}`, { method: 'DELETE' });
      await loadAll(); render();
    } catch (e) { toast(e.message); }
  },
  async taskFromContact(id) {
    try {
      const r = await api(`/contacts/${id}/task`, { method: 'POST', body: {} });
      await loadAll();
      toast('Задача создана');
      await openTaskSheet(r.id);
    } catch (e) { toast(e.message); }
  },
  authMode(m) { S.authMode = m; render(); },

  async submitAuth(ev) {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      const body = Object.fromEntries(f.entries());
      await api(S.authMode === 'register' ? '/register' : '/login', { method: 'POST', body });
      S.me = await api('/me');
      await loadAll();
      await initPushState();
      render();
      if (S.pushState === 'off') toast('Включи уведомления в профиле');
    } catch (e) {
      const el = document.getElementById('auth-err');
      if (el) el.innerHTML = `<div class="err-msg">${esc(e.message)}</div>`;
      btn.disabled = false;
    }
  },

  async logout() { await api('/logout', { method: 'POST' }).catch(() => {}); S.me = null; S.sheet = null; render(); },

  async submitForgot(ev) {
    ev.preventDefault();
    const email = new FormData(ev.target).get('email');
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await api('/forgot', { method: 'POST', body: { email } });
      toast('Если такой email зарегистрирован — письмо уже летит');
      S.authMode = 'login'; render();
    } catch (e) {
      const el = document.getElementById('auth-err');
      if (el) el.innerHTML = `<div class="err-msg">${esc(e.message)}</div>`;
      btn.disabled = false;
    }
  },

  async submitReset(ev) {
    ev.preventDefault();
    const password = new FormData(ev.target).get('password');
    const btn = ev.target.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      await api('/reset', { method: 'POST', body: { token: S.resetToken, password } });
      S.resetToken = null;
      location.hash = '';
      S.me = await api('/me');
      await loadAll();
      await initPushState();
      render();
      toast('Пароль обновлён');
    } catch (e) {
      const el = document.getElementById('auth-err');
      if (el) el.innerHTML = `<div class="err-msg">${esc(e.message)}</div>`;
      btn.disabled = false;
    }
  },

  async pkSignIn() {
    try {
      await pkLogin();
      S.me = await api('/me');
      await loadAll();
      await initPushState();
      render();
    } catch (e) {
      if (e.name === 'NotAllowedError') return; // user cancelled the prompt
      toast(e.message || 'Не получилось — войди по паролю');
    }
  },

  async pkEnable() {
    try {
      await pkRegister();
      S.pkList = await api('/passkey/list').catch(() => []);
      render();
      toast('Вход по биометрии включён');
    } catch (e) {
      if (e.name === 'NotAllowedError') return;
      toast(e.message || 'Не удалось включить биометрию');
    }
  },

  async pkRemove(id) {
    if (!confirm('Отключить вход по биометрии для этого устройства?')) return;
    try {
      await api('/passkey/' + id, { method: 'DELETE' });
      localStorage.removeItem('c9-pk');
      S.pkList = await api('/passkey/list').catch(() => []);
      render();
      toast('Отключено');
    } catch (e) { toast(e.message); }
  },

  async refresh() { await loadAll(); S.sheet = null; render(); toast('Обновлено'); },

  async openProfile() {
    S.sheet = profileSheet; render();
    try { S.pkList = await api('/passkey/list'); if (S.sheet === profileSheet) render(); } catch (_) {}
  },
  closeSheet() {
    S.sheet = null; S.openTaskId = null; S.editNotes = false; S.draft = null;
    render();
    if (S.me) loadAll().then(() => { if (!S.sheet) render(); }).catch(() => {});
  },
  openAdd() { S.sheet = addSheet; render(); },
  openAddTask(groupId) {
    S.editNotes = false; S.draft = null;
    const gid = groupId || (S.view === 'tasks' && S.taskFilter !== 'all' ? S.taskFilter : null);
    S.sheet = () => taskSheet({ due_date: S.view === 'calendar' ? S.calSel : '', group_id: gid });
    render();
  },
  openAddEvent(date) { S.editNotes = false; S.draft = null; S.sheet = () => eventSheet({ start_date: date || (S.view === 'calendar' ? S.calSel : todayStr()), all_day: 0 }); render(); },
  openTask(id) { S.editNotes = false; S.draft = null; openTaskSheet(id); },
  openEvent(id) { S.editNotes = false; S.draft = null; const e = S.events.find(t => t.id === id); if (e) { S.sheet = () => eventSheet(e); render(); } },

  // Switch notes to edit mode, preserving anything already typed in the form
  editNotes() {
    const form = document.querySelector('.sheet form');
    if (form) S.draft = Object.fromEntries(new FormData(form).entries());
    S.editNotes = true;
    render();
    const ta = document.querySelector('.sheet textarea[name=notes]');
    if (ta) ta.focus();
  },

  async saveTask(ev) {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const body = {
      title: f.get('title'),
      due_date: f.get('due_date') || '', due_time: f.get('due_time') || '',
      assignee_id: f.get('assignee_id') ? Number(f.get('assignee_id')) : '',
      priority: f.get('priority') ? 1 : 0,
      group_id: f.get('group_id') ? Number(f.get('group_id')) : '',
    };
    try {
      const created = await api('/tasks', { method: 'POST', body });
      S.draft = null;
      await loadAll();
      await openTaskSheet(created.id); // сразу открываем — можно добавить фото и комментарии
      toast('Задача добавлена');
    } catch (e) { toast(e.message); }
  },

  /* Autosave for existing tasks — no Save button */
  async autoSave(id, patch) {
    if ('assignee_id' in patch) patch.assignee_id = patch.assignee_id ? Number(patch.assignee_id) : '';
    if ('group_id' in patch) patch.group_id = patch.group_id ? Number(patch.group_id) : '';
    try {
      const updated = await api('/tasks/' + id, { method: 'PATCH', body: patch });
      const t = taskById(id);
      if (t) Object.assign(t, updated);
      // список перерисуется при закрытии карточки — фокус в полях не теряем
    } catch (e) { toast(e.message); }
  },
  autoTitle(id, value) {
    clearTimeout(UI._titleTimer);
    UI._titleTimer = setTimeout(() => {
      const v = (value || '').trim();
      if (v) UI.autoSave(id, { title: v });
    }, 600);
  },

  async toggleTask(id, keepSheet) {
    const x = taskById(id);
    if (!x) return;
    const status = x.status === 'done' ? 'open' : 'done';
    x.status = status; render();
    try { await api('/tasks/' + id, { method: 'PATCH', body: { status } }); await loadAll(); render(); }
    catch (e) { toast(e.message); await loadAll(); render(); }
  },

  async deleteTask(id) {
    if (!confirm('Удалить задачу?')) return;
    try {
      await api('/tasks/' + id, { method: 'DELETE' });
      await loadAll();
      S.sheet = null; S.openTaskId = null; render();
      toast('Удалено');
    } catch (e) { toast(e.message); }
  },

  async uploadAtts(taskId, files) {
    if (!files || !files.length) return;
    S.uploading = true; render();
    try {
      for (const file of files) {
        const blob = await maybeDownscale(file);
        await fetch(`${BASE}/api/tasks/${taskId}/attachments`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': blob.type || 'application/octet-stream',
            'X-Filename': encodeURIComponent(file.name || 'photo.jpg'),
          },
          body: blob,
        }).then(async r => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Ошибка загрузки'); });
      }
      S.taskAtts = await api(`/tasks/${taskId}/attachments`);
      await loadAll();
      toast('Загружено');
    } catch (e) { toast(e.message); }
    S.uploading = false; render();
  },

  async deleteAtt(id, taskId) {
    try {
      await api('/attachments/' + id, { method: 'DELETE' });
      S.taskAtts = await api(`/tasks/${taskId}/attachments`);
      await loadAll(); render();
    } catch (e) { toast(e.message); }
  },

  async addComment(taskId) {
    const ta = document.getElementById('cmt-input');
    const body = (ta && ta.value || '').trim();
    if (!body) return;
    try {
      await api(`/tasks/${taskId}/comments`, { method: 'POST', body: { body } });
      S.taskComments = await api(`/tasks/${taskId}/comments`);
      await loadAll();
      render();
      const list = document.querySelector('.cmt-list');
      if (list) list.scrollIntoView({ block: 'end' });
    } catch (e) { toast(e.message); }
  },

  async deleteComment(id, taskId) {
    if (!confirm('Удалить комментарий?')) return;
    try {
      await api('/comments/' + id, { method: 'DELETE' });
      S.taskComments = await api(`/tasks/${taskId}/comments`);
      await loadAll(); render();
    } catch (e) { toast(e.message); }
  },

  openLightbox(url) { S.lightbox = url; render(); },
  closeLightbox() { S.lightbox = null; render(); },

  async saveEvent(ev, id) {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const allDay = f.get('all_day') ? 1 : 0;
    const body = {
      title: f.get('title'), notes: f.get('notes'),
      start_date: f.get('start_date'), start_time: allDay ? '' : (f.get('start_time') || ''),
      all_day: allDay,
      reminder_min: f.get('reminder_min') === '' ? '' : Number(f.get('reminder_min')),
      recur: f.get('recur') || '',
      recur_until: f.get('recur_until') || '',
    };
    try {
      if (id) await api('/events/' + id, { method: 'PATCH', body });
      else await api('/events', { method: 'POST', body });
      S.editNotes = false; S.draft = null;
      await loadAll(); S.sheet = null; render();
      toast(id ? 'Сохранено' : 'Событие добавлено');
    } catch (e) { toast(e.message); }
  },

  async deleteEvent(id) {
    const e = S.events.find(x => x.id === id);
    if (!confirm(e && e.recur ? 'Удалить всю серию повторяющегося события?' : 'Удалить событие?')) return;
    try { await api('/events/' + id, { method: 'DELETE' }); await loadAll(); S.sheet = null; render(); toast('Удалено'); }
    catch (e) { toast(e.message); }
  },

  selDay(ds) {
    S.calSel = ds;
    if (ds.slice(0, 7) !== S.calMonth) S.calMonth = ds.slice(0, 7);
    render();
  },
  calShift(n) {
    const [y, m] = S.calMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    S.calMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    render();
  },
  calToday() { S.calMonth = todayStr().slice(0, 7); S.calSel = todayStr(); render(); },

  toggleWeeks(key) {
    if (S.expanded.has(key)) S.expanded.delete(key); else S.expanded.add(key);
    render();
  },

  /* ── Documents ── */
  docSearch(v) {
    S.docSearch = v;
    render();
    const inp = document.querySelector('.search-box input');
    if (inp && v) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  },
  openAddDoc() { S.docNew = { kind: 'link' }; S.sheet = () => docSheet(S.docNew); render(); },
  docKind(kind) {
    const form = document.querySelector('.sheet form');
    if (form) {
      const f = new FormData(form);
      S.docNew = { ...S.docNew, title: f.get('title') || '', description: f.get('description') || '',
                   url: f.has('url') ? f.get('url') : S.docNew.url };
    }
    S.docNew.kind = kind;
    render();
  },
  editDoc(id) { const d = S.docs.find(x => x.id === id); if (d) { S.sheet = () => docSheet(S.docs.find(x => x.id === id) || d); render(); } },
  openDoc(id) {
    const d = S.docs.find(x => x.id === id);
    if (!d) return;
    if (d.kind === 'link' && d.url) { window.open(d.url, '_blank', 'noopener'); return; }
    const url = `${BASE}/api/docs/${d.id}/file`;
    if ((d.mime || '').startsWith('image/')) UI.openLightbox(url);
    else window.open(url, '_blank');
  },
  async saveDoc(ev, id) {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const body = { title: f.get('title'), description: f.get('description') || '' };
    try {
      if (id) {
        if (f.has('url')) body.url = f.get('url');
        await api('/docs/' + id, { method: 'PATCH', body });
        await loadAll(); S.sheet = null; render(); toast('Сохранено');
        return;
      }
      const isLink = (S.docNew && S.docNew.kind) !== 'file';
      if (isLink) {
        body.url = f.get('url');
        await api('/docs', { method: 'POST', body });
      } else {
        const fileInput = document.getElementById('doc-file');
        const file = fileInput && fileInput.files[0];
        if (!file) { toast('Выбери файл'); return; }
        S.uploading = true; render();
        const doc = await api('/docs', { method: 'POST', body });
        const blob = await maybeDownscale(file);
        const r = await fetch(`${BASE}/api/docs/${doc.id}/file`, {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': blob.type || 'application/octet-stream',
                     'X-Filename': encodeURIComponent(file.name || 'file') },
          body: blob,
        });
        S.uploading = false;
        if (!r.ok) {
          await api('/docs/' + doc.id, { method: 'DELETE' }).catch(() => {});
          throw new Error((await r.json().catch(() => ({}))).error || 'Ошибка загрузки');
        }
      }
      S.docNew = null;
      await loadAll(); S.sheet = null; S.view = 'docs'; render();
      toast('Документ добавлен');
    } catch (e) { S.uploading = false; toast(e.message); render(); }
  },
  async replaceDocFile(id, files) {
    const file = files && files[0];
    if (!file) return;
    S.uploading = true; render();
    try {
      const blob = await maybeDownscale(file);
      const r = await fetch(`${BASE}/api/docs/${id}/file`, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': blob.type || 'application/octet-stream',
                   'X-Filename': encodeURIComponent(file.name || 'file') },
        body: blob,
      });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Ошибка загрузки');
      await loadAll();
      toast('Файл заменён');
    } catch (e) { toast(e.message); }
    S.uploading = false; render();
  },
  async deleteDoc(id) {
    if (!confirm('Удалить документ?')) return;
    try { await api('/docs/' + id, { method: 'DELETE' }); await loadAll(); S.sheet = null; render(); toast('Удалено'); }
    catch (e) { toast(e.message); }
  },

  /* ── Task row menu / pin / rename / groups ── */
  taskMenu(id) { const x = taskById(id); if (x) { S.sheet = () => taskMenuSheet(taskById(id) || x); render(); } },
  groupMenu(id) { const g = S.groups.find(g => g.id === id); if (g) { S.sheet = () => groupMenuSheet(g); render(); } },

  /* Bulk add tasks to a group */
  groupAdd(gid) { S.multiSel = new Set(); S.sheet = () => groupAddSheet(gid); render(); },
  multiToggle(id) { if (S.multiSel.has(id)) S.multiSel.delete(id); else S.multiSel.add(id); render(); },
  async multiAssign(gid) {
    try {
      for (const id of S.multiSel) await api('/tasks/' + id, { method: 'PATCH', body: { group_id: gid } });
      const n = S.multiSel.size;
      S.multiSel = new Set();
      await loadAll(); S.sheet = null; render();
      toast(`Добавлено задач: ${n}`);
    } catch (e) { toast(e.message); }
  },

  /* Quick add (Apple Reminders style) */
  quickAddOpen(key) {
    S.quickAdd = key; render();
    const inp = document.getElementById('qa-input');
    if (inp) inp.focus();
  },
  quickAddClose() { S.quickAdd = null; render(); },
  async quickAddSubmit(gid) {
    const inp = document.getElementById('qa-input');
    const title = (inp && inp.value || '').trim();
    if (!title) { UI.quickAddClose(); return; }
    S.qaBusy = true;
    try {
      await api('/tasks', { method: 'POST', body: gid ? { title, group_id: gid } : { title } });
      await loadAll();
      render();
      const again = document.getElementById('qa-input');
      if (again) again.focus();
    } catch (e) { toast(e.message); }
    S.qaBusy = false;
  },
  quickAddBlur(gid) {
    if (S.qaBusy) return;
    setTimeout(() => {
      if (S.qaBusy) return;
      const inp = document.getElementById('qa-input');
      if (!inp) return;
      if (document.activeElement === inp) return;
      const title = inp.value.trim();
      if (title) UI.quickAddSubmit(gid); else UI.quickAddClose();
    }, 120);
  },

  startRename(id) {
    S.sheet = null; S.renamingId = id; render();
    const inp = document.getElementById('rename-' + id);
    if (inp) { inp.focus(); inp.select(); }
  },
  cancelRename() { S.renamingId = null; render(); },
  async commitRename(id, value) {
    if (S.renamingId !== id) return;
    S.renamingId = null;
    const x = taskById(id);
    const title = (value || '').trim();
    if (!x || !title || title === x.title) { render(); return; }
    x.title = title; render();
    try { await api('/tasks/' + id, { method: 'PATCH', body: { title } }); await loadAll(); render(); }
    catch (e) { toast(e.message); await loadAll(); render(); }
  },

  pickGroup(taskId) { S.sheet = () => groupPickSheet(taskId); render(); },
  async setGroup(taskId, groupId) {
    try {
      await api('/tasks/' + taskId, { method: 'PATCH', body: { group_id: groupId || '' } });
      await loadAll(); S.sheet = null; render();
      toast(groupId ? 'Перенесено в группу' : 'Убрано из группы');
    } catch (e) { toast(e.message); }
  },

  groupForm(groupId, taskId) {
    const g = groupId ? S.groups.find(x => x.id === groupId) : null;
    S.sheet = () => groupFormSheet(g, taskId);
    render();
    const inp = document.querySelector('.sheet input[name=name]');
    if (inp) inp.focus();
  },
  async saveGroup(ev, groupId, taskId) {
    ev.preventDefault();
    const name = new FormData(ev.target).get('name');
    try {
      if (groupId) await api('/groups/' + groupId, { method: 'PATCH', body: { name } });
      else {
        const g = await api('/groups', { method: 'POST', body: { name } });
        if (taskId) await api('/tasks/' + taskId, { method: 'PATCH', body: { group_id: g.id } });
        S.taskFilter = g.id;
        localStorage.setItem('c9-filter', JSON.stringify(g.id));
      }
      await loadAll(); S.sheet = null; render();
      toast(groupId ? 'Сохранено' : 'Группа создана');
    } catch (e) { toast(e.message); }
  },
  async deleteGroup(id) {
    if (!confirm('Удалить группу? Задачи останутся в общем списке.')) return;
    try {
      await api('/groups/' + id, { method: 'DELETE' });
      if (S.taskFilter === id) { S.taskFilter = 'all'; localStorage.setItem('c9-filter', '"all"'); }
      await loadAll(); S.sheet = null; render(); toast('Группа удалена');
    } catch (e) { toast(e.message); }
  },

  setFilter(f) {
    S.taskFilter = f;
    localStorage.setItem('c9-filter', JSON.stringify(f));
    S.showDone = false;
    render();
  },
  toggleDone() { S.showDone = !S.showDone; render(); },

  enablePush() { enablePush(); },
  async testPush() { try { await api('/push/test', { method: 'POST' }); toast('Отправили тестовый пуш'); } catch (e) { toast(e.message); } },

  /* ── Install prompt ── */
  dismissInstall() { S.installDismissed = true; localStorage.setItem('c9-install-dismissed', '1'); render(); },
  async installApp() {
    if (!S.deferredPrompt) { toast('Установка недоступна в этом браузере'); return; }
    S.deferredPrompt.prompt();
    const { outcome } = await S.deferredPrompt.userChoice;
    S.deferredPrompt = null;
    if (outcome === 'accepted') { S.installState = 'installed'; toast('Приложение установлено'); }
    render();
  },
};
window.UI = UI;

/* Downscale big images client-side so uploads stay light */
async function maybeDownscale(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size < 400 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const MAX = 1800;
    const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 3 * 1024 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.86));
    return blob || file;
  } catch (_) { return file; }
}

/* ══════════════ DRAG & DROP (long-press, touch + mouse) ══════════════ */
const DND = { active: null, ghost: null, lastX: 0, lastY: 0, raf: null };

function scopeIds(gid) { return taskScope(gid).map(x => x.id); }

function dndClearMarks() {
  document.querySelectorAll('.drop-before, .drop-after, .drop-target')
    .forEach(el => el.classList.remove('drop-before', 'drop-after', 'drop-target'));
}

function dndTargetAt(x, y) {
  DND.ghost.style.display = 'none';
  const el = document.elementFromPoint(x, y);
  DND.ghost.style.display = '';
  if (!el) return null;
  const row = el.closest('.task[data-id]');
  if (row && +row.dataset.id !== DND.active.id) {
    const rect = row.getBoundingClientRect();
    return { kind: 'row', el: row, after: y > rect.top + rect.height / 2 };
  }
  const chip = el.closest('.fchip[data-group]');
  if (chip) return { kind: 'group', el: chip };
  const allChip = el.closest('.fchip[data-all]');
  if (allChip) return { kind: 'ungrouped', el: allChip };
  return null;
}

function dndMove(x, y) {
  DND.lastX = x; DND.lastY = y;
  DND.ghost.style.transform = `translate(${x - DND.active.offX}px, ${y - DND.active.offY}px) scale(1.03)`;
  dndClearMarks();
  const t = dndTargetAt(x, y);
  if (!t) return;
  if (t.kind === 'row') t.el.classList.add(t.after ? 'drop-after' : 'drop-before');
  else t.el.classList.add('drop-target');
}

function dndAutoScroll() {
  if (!DND.active) return;
  const y = DND.lastY;
  if (y < 140) window.scrollBy(0, -Math.max(4, (140 - y) / 4));
  else if (y > innerHeight - 150) window.scrollBy(0, Math.max(4, (y - (innerHeight - 150)) / 4));
  DND.raf = requestAnimationFrame(dndAutoScroll);
}

function dndStart(row, id, x, y) {
  const rect = row.getBoundingClientRect();
  const ghost = row.cloneNode(true);
  ghost.classList.add('drag-ghost');
  ghost.style.width = rect.width + 'px';
  ghost.style.left = '0'; ghost.style.top = '0';
  document.body.appendChild(ghost);
  row.classList.add('dragging');
  DND.active = { id, row, offX: x - rect.left, offY: y - rect.top };
  DND.ghost = ghost;
  if (navigator.vibrate) navigator.vibrate(12);
  dndMove(x, y);
  DND.raf = requestAnimationFrame(dndAutoScroll);
}

async function dndEnd(x, y) {
  DND.justDropped = true;
  setTimeout(() => { DND.justDropped = false; }, 350);
  const t = dndTargetAt(x, y);
  const id = DND.active.id;
  dndCancel();
  if (!t) return;
  let gid = null, ids = null;
  if (t.kind === 'row') {
    gid = t.el.dataset.group ? +t.el.dataset.group : null;
    ids = scopeIds(gid).filter(i => i !== id);
    const idx = ids.indexOf(+t.el.dataset.id) + (t.after ? 1 : 0);
    ids.splice(idx, 0, id);
  } else if (t.kind === 'group') {
    gid = +t.el.dataset.group;
    ids = scopeIds(gid).filter(i => i !== id); ids.push(id);
  } else {
    gid = null;
    ids = scopeIds(null).filter(i => i !== id); ids.push(id);
  }
  // optimistic local update
  const task = taskById(id);
  const prevGid = task ? task.group_id : null;
  if (task) { task.group_id = gid; ids.forEach((tid, i) => { const tt = taskById(tid); if (tt) tt.sort_order = i + 1; }); }
  render();
  try { await api('/tasks/reorder', { method: 'POST', body: { group_id: gid || '', ids } }); await loadAll(); render(); }
  catch (e) { toast(e.message); await loadAll(); render(); }
  if (gid !== prevGid) {
    const g = gid ? S.groups.find(x => x.id === gid) : null;
    toast(g ? `→ ${g.name}` : 'В общий список');
  }
}

function dndCancel() {
  if (DND.raf) cancelAnimationFrame(DND.raf);
  if (DND.ghost) DND.ghost.remove();
  if (DND.active && DND.active.row) DND.active.row.classList.remove('dragging');
  dndClearMarks();
  DND.active = null; DND.ghost = null; DND.raf = null;
}

document.addEventListener('pointerdown', (e) => {
  if (S.view !== 'tasks' || S.sheet || S.renamingId) return;
  const row = e.target.closest('.task[data-id]');
  if (!row || e.target.closest('.checkbox, .row-more, .rename-input, input, button')) return;
  const id = +row.dataset.id;
  const startX = e.clientX, startY = e.clientY;
  let activated = false;
  const timer = setTimeout(() => { activated = true; dndStart(row, id, startX, startY); }, 300);

  const move = (ev) => {
    if (!activated && (Math.abs(ev.clientX - startX) > 10 || Math.abs(ev.clientY - startY) > 10)) { cleanup(); return; }
    if (activated) dndMove(ev.clientX, ev.clientY);
  };
  const tmove = (ev) => { if (activated) ev.preventDefault(); };
  const up = (ev) => {
    const wasActive = activated;
    clearTimeout(timer);
    if (wasActive) { dndEnd(ev.clientX, ev.clientY); ev.preventDefault(); }
    cleanup();
  };
  const cancel = () => { clearTimeout(timer); if (activated) dndCancel(); cleanup(); };
  const cleanup = () => {
    clearTimeout(timer);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', cancel);
    document.removeEventListener('touchmove', tmove);
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', cancel);
  document.addEventListener('touchmove', tmove, { passive: false });
});
// suppress the click that follows a completed drag
document.addEventListener('click', (e) => {
  if (DND.justDropped) { e.stopPropagation(); e.preventDefault(); DND.justDropped = false; }
}, true);

/* ── Boot ── */
(async function boot() {
  const hash = location.hash.replace('#', '').split('/');
  if (hash[0] === 'reset' && hash[1]) { S.resetToken = hash[1]; S.authMode = 'reset'; }
  if (hash[0] === 'today') hash[0] = 'tasks'; // legacy links / old push urls
  if (['calendar', 'tasks', 'installs', 'docs', 'card', 'contacts'].includes(hash[0])) S.view = hash[0];
  if (hash[0] === 'calendar' && hash[1]) { S.calSel = hash[1]; S.calMonth = hash[1].slice(0, 7); }
  initInstallState();
  try {
    S.me = await api('/me');
    await loadAll();
    await initPushState();
  } catch (_) { /* not logged in */ }
  render();
  document.addEventListener('visibilitychange', async () => {
    if (!document.hidden && S.me) { try { await loadAll(); render(); } catch (_) {} }
  });
})();
