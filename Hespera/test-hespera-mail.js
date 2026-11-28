#!/usr/bin/env node
// Проверка почты Hespera. Читает HESPERA_SMTP_* из /etc/fitotech/env, то есть
// пароль живёт только там — ни в истории команд, ни в этом файле его нет.
//
//   ssh fitotech "node /root/test-hespera-mail.js ты@example.com"
//
// Сначала проверяется соединение и логин (verify), потом уходит письмо.
// Разделено намеренно: 90% отказов — это логин, и понимать это надо до того,
// как начнёшь искать письмо в спаме.
const fs = require('fs');

const ENV = '/etc/fitotech/env';
const APP = '/var/www/fitotech/app/node_modules';

const env = {};
for (const line of fs.readFileSync(ENV, 'utf8').split('\n')) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const need = ['HESPERA_SMTP_HOST', 'HESPERA_SMTP_USER', 'HESPERA_SMTP_PASS'];
const missing = need.filter(k => !env[k]);
if (missing.length) {
  console.error('✗ В ' + ENV + ' не хватает: ' + missing.join(', '));
  console.error('  Пока их нет, письма Hespera не отправляются вовсе — и это');
  console.error('  сделано намеренно: молча уйти с адреса fitotech.lu хуже.');
  process.exit(1);
}

const to = process.argv[2];
if (!to) { console.error('Укажи адрес: node test-hespera-mail.js ты@example.com'); process.exit(1); }

const nodemailer = require(APP + '/nodemailer');
const port = parseInt(env.HESPERA_SMTP_PORT || '587', 10);
const from = env.HESPERA_SMTP_FROM || `Hespera <${env.HESPERA_SMTP_USER}>`;

console.log(`Хост:      ${env.HESPERA_SMTP_HOST}:${port}`);
console.log(`Логин:     ${env.HESPERA_SMTP_USER}`);
console.log(`Отправитель: ${from}`);
console.log('');

const t = nodemailer.createTransport({
  host: env.HESPERA_SMTP_HOST, port, secure: port === 465,
  auth: { user: env.HESPERA_SMTP_USER, pass: env.HESPERA_SMTP_PASS },
});

t.verify().then(() => {
  console.log('✓ Соединение и логин приняты');
  return t.sendMail({
    from, to,
    subject: 'Hespera — проверка отправки',
    text: 'Если это письмо дошло — SMTP настроен.\n\n'
        + 'Открой оригинал письма и проверь три строки:\n'
        + '  spf=pass, dkim=pass, dmarc=pass\n'
        + 'и что в Return-Path стоит hespera.art, а не fitotech.lu.',
  });
}).then(info => {
  console.log('✓ Письмо принято сервером: ' + info.messageId);
  console.log('');
  console.log('Теперь открой его и посмотри оригинал: нужны spf=pass, dkim=pass,');
  console.log('dmarc=pass и Return-Path на hespera.art. DMARC у домена стоит');
  console.log('p=quarantine, так что при провале письмо уедет в спам, а не вернётся.');
}).catch(e => {
  console.error('✗ ' + e.message);
  const s = String(e.message);
  if (/SmtpClientAuthentication is disabled|535|5\.7\.139/i.test(s)) {
    console.error('');
    if (/for the Tenant/i.test(s)) {
      console.error('  Выключено на уровне ВСЕЙ организации — настройка ящика это не');
      console.error('  переборет. admin.microsoft.com → Settings → Org settings →');
      console.error('  Modern authentication → галка Authenticated SMTP.');
      console.error('  PowerShell: Set-TransportConfig -SmtpClientAuthenticationDisabled $false');
      console.error('  Затем ящику: Set-CASMailbox info@hespera.art -SmtpClientAuthenticationDisabled $false');
      console.error('');
      console.error('  ВАЖНО: Microsoft сворачивает SMTP AUTH с базовым паролем. Если');
      console.error('  переключателя нет или он не держится — это не ошибка настройки,');
      console.error('  а закрытая дверь. Тогда берём отдельного провайдера (Resend,');
      console.error('  Postmark, Brevo): переменные провайдеро-нейтральные, меняются');
      console.error('  те же пять строк, код трогать не нужно.');
    } else {
      console.error('  Выключено для ящика. Admin center → Users → выбрать ящик →');
      console.error('  Mail → Manage email apps → галка Authenticated SMTP.');
      console.error('  Если на аккаунте MFA — нужен app password, обычный не подойдёт.');
    }
  }
  process.exit(1);
});
