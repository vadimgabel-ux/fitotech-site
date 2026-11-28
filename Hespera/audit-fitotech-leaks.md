# Аудит остатков «FitoTech» для клиентов Hespera

Дата: 2026-09-16. Область: `Fito/M60/RazrabM60` (server.js, public/, Cloud9_v1/v2, FitoTechAndroid) + живая проверка `app.hespera.art`.
Критерий «леак»: видно клиенту, у которого все устройства `model=cloud9`, либо уходит наружу (шеринг, шильдик, Wi-Fi, письмо).

Важное ограничение: динамический брендинг (`_brandName` в index.html:7536) переписывает **только** сайдбар и `document.title`/`apple-mobile-web-app-title`, и **только после логина**, когда `S.devices` уже загружен. Всё остальное ниже — хардкод.

---

## P0 — видно прямо сейчас на app.hespera.art

| # | Что | Где | Комментарий |
|---|-----|-----|-------------|
| 1 | `"name": "FitoTech M60"`, `"short_name": "FitoTech"` | `public/manifest.json:2-3` | **Проверено live** на app.hespera.art. Имя PWA на домашнем экране Android/Chrome. Динамический патч сюда не достаёт. |
| 2 | `FitoTech` / `Aeroponic Control System` | `public/index.html:3489` | Экран логина — **до** загрузки устройств, брендинг ещё не сработал. Первое, что видит клиент Hespera. |
| 3 | `Welcome to FitoTech`, fallback `your FitoTech unit` | `public/index.html:3518, 3514` | Онбординг после скана QR с шильдика. Тоже до загрузки устройств. |
| 4 | `@fitotechm60_2bot`, `i@fitotech.lu`, `+352 691-192-129` | `public/index.html:6503-6506` | Блок «Contact us» **внутри Hespera-хелпа** (`cloud9ClientHelp`). TG-бот вдобавок отключён серверно — ведёт в никуда. `+352` = телефонный код Люксембурга. |
| 5 | Водяной знак `🌿 FitoTech — <devName>`, футер `fitotech.app`, файл `fitotech-plant.jpg`, share-title `Plant Analysis — FitoTech` | `public/index.html:6102, 6121, 6124, 6126, 6131` | Картинка AI-анализа, которую клиент шарит в соцсети. Единственный пункт, уходящий за пределы приложения. Рядом в ту же картинку печатается текст анализа — он может содержать «Cannabis». |
| 6 | `rp: { name: 'FitoTech' }` | `public/index.html:7940` | Системный диалог Face ID / Touch ID: «Create a passkey for FitoTech». `rp.id` = hostname, поэтому имя менять безопасно. |
| 7 | `FitoTech` в PWA-install баннере | `public/index.html:8258` | Статический HTML в конце body, JS его не трогает. |
| 8 | `title: 'FitoTech'` в push-уведомлении | `public/sw.js:56` | Дефолт, когда пуш пришёл без title. |
| 9 | `Fito AI` — метка в наве, заголовок чата, упоминание в Hespera-хелпе | `public/index.html:7522, 6929, 6495, 6356` | Производное от FitoTech, показывается клиенту Hespera. Нужно решение: переименовать для Hespera или оставить (например «Hespera AI»). |

## P1 — почта (это и есть под-фаза 2b)

| # | Что | Где |
|---|-----|-----|
| 10 | `SMTP_FROM` дефолт `Fitotech <noreply@fitotech.lu>` | `server.js:947` — **конверт письма, виден раньше текста**; в плане 2b его не было |
| 11 | `MAIL_LANGS` — subj_new / subj_reset / lead_new × EN/FR/DE/RU | `server.js:1042-1089` |

## P2 — AI

| # | Что | Где |
|---|-----|-----|
| 12 | `You are FitoBot — AI assistant for FitoTech aeroponic system.` | `server.js:2441` — системный промпт фото-анализа. Модель может произнести «FitoTech» в ответе клиенту Hespera. |
| 13 | `ai_prompts` в БД | **не проверено** — доступ на чтение прода заблокирован. Фаза 1 их правила SQL-заменой, надо подтвердить. |

## P3 — шильдик устройства (физическое + юридическое)

| # | Что | Где |
|---|-----|-----|
| 14 | `FITOTECH S.à r.l.` / `24, rue Principale` / `L-7465 Nommern, Luxembourg` / `origin: 'LU'` | `server.js:1861-1865` (`NAMEPLATE_MANUFACTURER`), применяется ко всем моделям включая `cloud9` |

Это **и FitoTech, и Люксембург**, напечатанные на каждом устройстве Hespera. Не просто строка: CE-маркировка обязана называть настоящего производителя, поэтому менять можно только после регистрации Hespera s.r.o. в Чехии — иначе шильдик станет недостоверным. Endpoint админский (`server.js:2117, 2125`), но результат физически едет к клиенту.

## P4 — прошивка (фаза 4)

| # | Что | Где | Комментарий |
|---|-----|-----|-------------|
| 15 | Wi-Fi AP `FitoTech-Cloud9` | `Cloud9_v1.ino:2094`, `Cloud9_v2.ino:2074` | **Самое заметное в прошивке**: имя сети в списке Wi-Fi телефона при первой настройке. И при этом безопасное — не NVS, совместимость не рвёт. |
| 16 | `🌿 FitoTech — ready`, `🌿 Fitotech M60 v<N>`, `Welcome to Fitotech!`, `t.me/fitotechm60_2bot` | `v1: 1466, 1481, 1494, 1831` / `v2: 1480, 1495, 1507, 1820` | TG отключён серверно, но строки живут в прошивке |
| 17 | `DEVICE_MODEL "Cloud9"`, OTA-slug `cloud9.bin`, NVS `"cloud9"`, ArduinoOTA host/пароль | см. `project_hespera.md`, фаза 4 | Internal-code, по плану не трогаем; NVS менять нельзя без сброса настроек |

## P5 — Android APK

| # | Что | Где |
|---|-----|-----|
| 18 | `app_name` = `Fitotech` | `FitoTechAndroid/app/src/main/res/values/strings.xml:3` |
| 19 | `applicationId "com.fitotech.app"` | `FitoTechAndroid/app/build.gradle:11` |
| 20 | `SERVER_URL = "https://app.fitotech.lu"` — хардкод | `FitoTechAndroid/.../MainActivity.kt:20` — клиент Hespera из APK попадёт на FitoTech-домен |
| 21 | `download.html` целиком FitoTech + текст «Open **app.fitotech.lu** in Safari» | `public/download.html:6, 135, 138, 146, 180, 186` |

Проверено live — всё это отдаётся с Hespera-домена:
`app.hespera.art/download.html` → 200, `app.hespera.art/apk/fitotech-latest.apk` → 200.
Самое дешёвое решение: не предлагать APK клиентам Hespera и закрыть `/download.html` + `/apk/` на hespera-хостах в nginx.

---

## Разобрано и признано НЕ леаком

- **`Europe/Luxembourg`** — 21 вхождение в server.js, все до одного cron/`Intl.DateTimeFormat`. Внутреннее, наружу не идёт.
- **FT-7: «Fitotech — Zero-mile greens»** (`index.html:3093, 3097, 3476`) — сплэш и `kioskPage()`, другой продукт. Клиент Hespera не видит: `clientViews` даёт guide только при `clientIsFT7Only()`.
- **Админ-панель** — `page-sub «All FitoTech installations»` (3670, 4357 — это `adminViews`, не клиентские), дропдаун «Fitotech M60/Mysti/FT-7» (6783-6788), `fitotech-dataset.jsonl` (6670), ссылка на download page (6629).
- **Логи, комментарии, идентификаторы** — `[FitoTech]`, `isCloud9`, `CLOUD9_WEEKS`, `[CLOUD9-DIM]` и т.п. Зафиксировано в `project_hespera.md` как internal names.
- **cannabis / autoflower в Hespera-хелпе и промптах** — это владелец установки, он знает, что растит; за пределы приложения не уходит. Единственное исключение — п. 5 (шеринг-картинка).

## Не удалось проверить

Чтение боевой БД (`/var/lib/fitotech/fitotech.db`) заблокировано auto-режимом. Осталось непокрытым:
- `ai_prompts` — подтвердить, что SQL-замена фазы 1 отработала и «Cloud»/«FitoTech» там не осталось;
- имена слотов/культур у Cloud9-устройств (в коде виден комментарий про slot 1 «Cannabis Royal Dwarf»);
- placeholder-email вида `m60-XXXX-XXX@fitotech.lu` у владельцев Hespera-устройств — если он там, клиент видит его в Settings;
- тексты тикетов/уведомлений.

---

# Статус исправлений (2026-09-16, фаза 5)

Код правлен в `Fito/M60/RazrabM60` и **выкачен на прод 2026-09-16 16:01** скриптом `deploy-hespera.sh` (бэкап-метка `20260916-160137`). Smoke-тест пройден: manifest на hespera.art отдаёт «Hespera», `/download.html` и `/apk/` → 404, на fitotech.lu всё по-прежнему. APP_VER на проде 3.48.0.

## Сделано в коде

**`public/index.html`** (APP_VER 3.47.0 → **3.48.0**), 19 правок. Добавлен хелпер бренда, который работает и до логина:

```js
const HESPERA_HOST = /(^|\.)hespera\.art$/i.test(location.hostname);
function isHesperaBrand() {            // хост важнее парка: логин рисуется
  if (HESPERA_HOST) return true;       // раньше, чем загрузится S.devices
  const d = (S && S.devices) || [];
  return d.length > 0 && d.every(x => String(x.model||'').toLowerCase() === 'cloud9');
}
```

Через него переведены: экран логина (п. 2), онбординг (3), водяной знак и шеринг картинки (5), `rp.name` для Face ID (6), баннер установки PWA (7 — ему добавлен `id="pwa-brand"`, его проставляет тот же блок, что и `document.title`), «Fito AI» → «Hespera AI» (9). Старый блок `_brandName` теперь зовёт этот же хелпер, а не считает парк заново.

Контакты в Hespera-хелпе (4) — мёртвый TG-бот, `i@fitotech.lu` и люксембургский телефон убраны; остался Support-таб. **Вернуть почту, когда заведём ящик на hespera.art.**

**`public/sw.js`** — заголовок пуша по хосту.

**`server.js`**, 17 правок:
- Общий `BRANDS` + `brandForUser(userId)`: Hespera только если у пользователя есть устройства и все они cloud9. Смешанный парк остаётся FitoTech — владельцу M60 письмо от незнакомого бренда выглядит фишингом.
- Почта (10, 11): `MAIL_LANGS` переведён на плейсхолдеры `{B}` / `{HOST}`, `sendMail` принимает `from`. Шаг «поставьте Android-приложение» у Hespera выпадает целиком (APK ему не годится) — письмо схлопывается в один шаг, добавлен ключ `app_web` на 4 языках. Проверено прогоном `buildAccessMail` на всех языках и обеих ветках: в Hespera-письме нет ни `fitotech`, ни незаменённых плейсхолдеров; FitoTech-письмо не изменилось.
- `/manifest.json` (1) — теперь роут, а не файл: имя зависит от хоста. Статический `public/manifest.json` остался как есть и больше не отдаётся.
- `/download.html` и `/apk/` на Hespera-хостах → 404 (21).
- Системный промпт фото-анализа (12) → «Hespera AI — AI assistant for the Hespera indoor grower» при `model=cloud9`.
- Шильдик (14): `nameplateManufacturer(model)`, шапка `FITOTECH` → `HESPERA`, подпись под QR → `app.hespera.art`.
- **Новое, чего не было в первом списке:** серийник и логин. `ensureNameplate` выдавал `CLOUD9-2026-NNN` и логин `cloud9-2026-nnn@fitotech.lu` — это печатается на шильдике и видно клиенту в Settings. Теперь для cloud9 префикс `HESPERA-` и домен `hespera.art`, а `web_url` в QR ведёт на `app.hespera.art`. **Уже выпущенные устройства сохраняют свой серийник** — он на наклейке, переименование оборвало бы логин.

**`Cloud9_v1.ino` / `Cloud9_v2.ino`**, по 5 правок: Wi-Fi AP `FitoTech-Cloud9` → `Hespera` (15), TG-строки (16), подпись устройства по умолчанию. `DEVICE_MODEL`, NVS-namespace, OTA-слаг, ArduinoOTA — не тронуты.

## Требует решения — код готов, данных нет

**Шильдик Hespera (14).** Реквизиты берутся из `HESPERA_LEGAL_NAME` / `_ADDR1` / `_ADDR2` / `_ORIGIN`. Пока их нет, печатается FitoTech + Люксембург и в лог идёт:

```
[NAMEPLATE] HESPERA_LEGAL_* not configured — printing FITOTECH S.à r.l. / Luxembourg
on a Hespera nameplate. Do not ship this label.
```

Так и задумано: рядом стоит знак CE, он требует настоящего производителя. Заполнять после регистрации чешского юрлица.

**Почта с hespera.art.** `From` для Hespera — `Hespera <noreply@hespera.art>` (оверрайд `SMTP_FROM_HESPERA`). **До первого письма нужны SPF и DKIM для hespera.art у SMTP-провайдера**, иначе письмо уйдёт в спам или отобьётся. Welcome/reset шлются редко, так что время есть, но это блокер.

## Не сделано намеренно

**Отдельный Hespera-APK (18-20).** Разделение на product flavors переименовывает таски сборки (`assembleRelease` → `assembleFitotechRelease`) и ломает существующий релизный процесс, а проверить сборку отсюда нечем. Сама утечка закрыта иначе: с Hespera-хостов APK и страница загрузки не отдаются, а письмо Hespera больше не зовёт ставить приложение — только PWA. Остаётся продуктовый пробел «у Hespera нет Android-приложения», а не утечка бренда.

**Bump `FIRMWARE_VERSION`.** Оставлен на 20. Прошивка не собрана и не залита: нужен синхронный OTA обоих живых устройств — это отдельное решение.

## Отдельная находка, к ребрендингу не относится

`RazrabM60/deploy.sh` на шаге 1b пушит прошивку из `build_Cloud9_v1/`, где лежит бинарь **от 26 июня**, а номер версии берёт из текущего `.ino`. Если поднять `FIRMWARE_VERSION` и запустить `deploy.sh`, оба Hespera-устройства скачают июньскую прошивку под новым номером. Плюс шаг 5 переписывает `/etc/nginx/sites-available/fitotech` целиком. Поэтому `deploy-hespera.sh` сделан отдельным и ничего из этого не трогает.

---

# Найдено при первом входе на app.hespera.art (2026-09-16)

**CORS — блокер входа.** `server.js:748` разрешал только `*.fitotech.lu`, localhost и голые IP. Браузер с app.hespera.art шлёт `Origin: https://app.hespera.art`, cors бросал исключение, Express отдавал **500 на любой POST** — в том числе на логин. GET-запросы проходили (браузер не шлёт Origin на same-origin GET), поэтому страница открывалась, а вход падал. Добавлен `hespera.art` в белый список. Пробел фазы 3: домен подняли в nginx и выписали TLS, а в приложение не внесли.

**`trust proxy` не выставлен.** В журнале `ERR_ERL_UNEXPECTED_X_FORWARDED_FOR`: express-rate-limit видел всех клиентов как 127.0.0.1, и `loginLimiter` (10 попыток / 15 мин «на IP») работал как общий счётчик на весь мир — десять неудачных входов кого угодно запирали форму всем. Добавлен `app.set('trust proxy', 1)`.

**Бэкенд крутится под systemd, а не под pm2.** Юнит `fitotech.service`, `/var/www/fitotech/app/server.js` от юзера `fitotech`. `pm2 list` пуст, логи pm2 лежат с апреля. В `deploy-hespera.sh` рестарт исправлен на `systemctl restart fitotech`. Логи смотреть `journalctl -u fitotech`.

На том же хосте есть отдельный сервис `c9.service` — «Cloud9 Hub, Fitotech team workspace», `/var/www/c9/server.js`. Это другой Cloud9, внутренняя платформа, к установкам отношения не имеет — не перепутать при отладке.
