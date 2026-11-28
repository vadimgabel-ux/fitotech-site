# Почта Hespera — что осталось сделать

Проверено 2026-09-16. **DNS трогать не нужно**: домен приехал от GoDaddy с Microsoft 365, SPF/DKIM/DMARC уже настроены и валидны.

| Запись | Значение | Статус |
|---|---|---|
| MX | `hespera-art.mail.protection.outlook.com` | ок, почта принимается |
| SPF | `v=spf1 include:secureserver.net -all` → … → `include:spf.protection.outlook.com` | ок, M365 авторизован |
| DKIM | `selector1/selector2._domainkey` → CNAME на Microsoft, ключи живые | ок, подпись включена |
| DMARC | `v=DMARC1; p=quarantine; adkim=r; aspf=r` | ок, строже чем у fitotech.lu |

Код на сервере уже разведён на два транспорта: FitoTech шлёт через рабочий Gmail (`SMTP_*`), Hespera — через `HESPERA_SMTP_*`. Отката на гугловый отправитель намеренно нет: если `HESPERA_SMTP_*` не заполнены, письмо Hespera просто не уходит и пишется предупреждение в журнал. Не отправить письмо поправимо, отправить его с адреса `fitotech.lu` — уже нет.

## Шаги

**1. Ящик.** Используем существующий **`hello@hespera.art`** (решено 2026-09-19). Он отвечаемый, а это главное: в шаблоне письма стоит «Any question — just reply to this email», и на `noreply@` ответ клиента ушёл бы в никуда.

Оговорка: если `info@` заведён как **shared mailbox** или алиас-рассылка, а не как обычный лицензированный пользователь, SMTP-логин к нему не пройдёт — Microsoft не даёт общим ящикам аутентифицироваться напрямую. Тогда нужна лицензия на ящик либо отправка через другой аккаунт с правом Send As.

**2. Включить SMTP AUTH для этого ящика.**
Microsoft по умолчанию выключает аутентифицированный SMTP и на уровне тенанта, и на уровне ящика. Без этого будет ошибка `SmtpClientAuthentication is disabled`.
Admin center → Users → выбрать ящик → Mail → Manage email apps → поставить галку **Authenticated SMTP**.
Если на аккаунте включена MFA — обычный пароль не подойдёт, нужен app password.

**3. Дописать в `/etc/fitotech/env`** (пароль вставляешь сам, я к нему не притрагиваюсь):

```
HESPERA_SMTP_HOST=smtp.migadu.com
HESPERA_SMTP_PORT=587
HESPERA_SMTP_USER=hello@hespera.art
HESPERA_SMTP_PASS=<пароль или app password>
HESPERA_SMTP_FROM="Hespera <hello@hespera.art>"
```

**4. Перезапустить и проверить:**

```bash
ssh fitotech "systemctl restart fitotech"
ssh fitotech "node /root/test-hespera-mail.js ты@example.com"
```

Скрипт читает пароль из env, так что он не попадает в историю команд. Сначала проверяет соединение и логин отдельно (`verify()`), потом шлёт письмо — 90% отказов это логин, и понимать это надо до того, как начнёшь искать письмо в спаме.

Пустой вывод на последней команде — хорошо: транспорт создаётся лениво, при первом письме. Если увидишь `HESPERA_SMTP_* not set` — переменные не подхватились.

**5. Боевая проверка.** Завести тестового клиента, у которого в парке только Cloud9-устройство, и нажать «send access» в админке. Письмо должно прийти:
- от `Hespera <hello@hespera.art>`, без упоминаний FitoTech;
- в один шаг, без блока «установите Android-приложение» (APK у Hespera нет);
- в теле — `app.hespera.art`.

В исходнике письма (`Показать оригинал` в Gmail) проверить, что `spf=pass`, `dkim=pass` и `dmarc=pass`, и что в `Return-Path` стоит hespera.art, а не fitotech.lu.

## Почему 587, а не 465

Migadu рекомендует 465, но **с этого сервера исходящий 465 закрыт** (проверено: 587 отвечает, 465 нет — похоже на блокировку у Hetzner). На 587 код сам поднимает STARTTLS, шифрование то же самое.

## Если понадобится сменить провайдера

Переменные намеренно провайдеро-нейтральные — это обычный SMTP. Resend, Postmark, Zoho, Brevo подключатся теми же четырьмя строками, менять код не нужно. Поменяется только DNS: SPF-include и DKIM-селекторы придётся взять у нового провайдера.
