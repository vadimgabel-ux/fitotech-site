#!/bin/bash
# Перенос Cloud9 Hub на c9.hespera.art.
#
# Сначала руками: у регистратора hespera.art (GoDaddy, ns33/ns34.domaincontrol.com)
# добавить запись   A   c9   →   178.104.60.249
# Дальше всё делает скрипт: сайт nginx, сертификат, домен в /etc/c9/env,
# редирект со старого адреса. Сервис остаётся на порту 3002, база не трогается.
#
#   bash setup-c9-hespera.sh
#
# ВАЖНО, про passkeys: ключ доступа привязан к домену (RP ID). Тот один passkey,
# что заведён на c9.fitotech.lu, после переезда работать перестанет — заходим
# по паролю и заводим заново. Сессии не слетят: JWT-секрет лежит в базе.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
HOST=c9.hespera.art
OLD=c9.fitotech.lu
IP=178.104.60.249
TS=$(date +%Y%m%d-%H%M%S)

echo "[1/6] Проверка DNS"
GOT=$(dig +short A $HOST | tail -1)
if [[ "$GOT" != "$IP" ]]; then
  echo "    $HOST → '${GOT:-ничего}', а нужно $IP"
  echo "    Добавь A-запись у регистратора и дай ей разойтись (обычно минуты, бывает час)."
  exit 1
fi
echo "    $HOST → $IP, порядок"

echo "[2/6] Временный HTTP-сайт под проверку сертификата"
scp -q "$HERE/nginx/c9-hespera-acme.conf" fitotech:/tmp/c9-hespera-acme.conf
ssh fitotech "
  set -e
  mkdir -p /var/www/letsencrypt
  mv /tmp/c9-hespera-acme.conf /etc/nginx/sites-available/c9-hespera
  ln -sf /etc/nginx/sites-available/c9-hespera /etc/nginx/sites-enabled/c9-hespera
  nginx -t && systemctl reload nginx
"

echo "[3/6] Сертификат Let's Encrypt"
ssh fitotech "certbot certonly --webroot -w /var/www/letsencrypt -d $HOST --non-interactive --agree-tos -m i@fitotech.lu"

echo "[4/6] Боевой сайт на 3002"
scp -q "$HERE/nginx/c9-hespera.conf" fitotech:/tmp/c9-hespera.conf
ssh fitotech "
  set -e
  mv /tmp/c9-hespera.conf /etc/nginx/sites-available/c9-hespera
  nginx -t && systemctl reload nginx
"

echo "[5/6] Домен приложения в /etc/c9/env"
ssh fitotech "
  set -e
  cp /etc/c9/env /root/c9-env.bak-$TS
  sed -i 's|^C9_RPID=.*|C9_RPID=$HOST|; s|^C9_ORIGIN=.*|C9_ORIGIN=https://$HOST|' /etc/c9/env
  grep -E '^C9_(RPID|ORIGIN)=' /etc/c9/env
  systemctl restart c9
"
sleep 3
echo -n "    статус сервиса: "; ssh fitotech "systemctl is-active c9"

echo "[6/6] Старый адрес — редиректом на новый"
scp -q "$HERE/nginx/c9-redirect.conf" fitotech:/tmp/c9-redirect.conf
ssh fitotech "
  set -e
  cp /etc/nginx/sites-available/c9 /root/nginx-c9.bak-$TS
  mv /tmp/c9-redirect.conf /etc/nginx/sites-available/c9
  nginx -t && systemctl reload nginx
"

echo
echo "Проверка:"
for u in "https://$HOST/card" "https://$HOST/" "https://$OLD/card"; do
  printf '    %-34s ' "$u"
  curl -s -o /dev/null -w '%{http_code}\n' -L --max-time 15 "$u"
done
echo
echo "Теперь: зайти на https://$HOST, войти по паролю, завести passkey заново."
echo "И перегенерировать QR:  node tools/make-qr.js"
echo
echo "Откат:  ssh fitotech \"cp /root/nginx-c9.bak-$TS /etc/nginx/sites-available/c9 && \\"
echo "        cp /root/c9-env.bak-$TS /etc/c9/env && \\"
echo "        rm -f /etc/nginx/sites-enabled/c9-hespera && \\"
echo "        nginx -t && systemctl reload nginx && systemctl restart c9\""
