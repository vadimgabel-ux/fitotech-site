#!/bin/bash
# Деплой ребрендинга Hespera (фаза 5): server.js + index.html + sw.js + nginx.
#
# Намеренно НЕ использует RazrabM60/deploy.sh: тот переписывает
# /etc/nginx/sites-available/fitotech целиком и заодно пушит прошивку из
# build_Cloud9_v1/, где лежит бинарь от 26 июня. Здесь — только то, что нужно.
#
#   bash deploy-hespera.sh
set -euo pipefail

SRC="$HOME/Library/Mobile Documents/com~apple~CloudDocs/Fito/M60/RazrabM60"
APP=/var/www/fitotech/app
TS=$(date +%Y%m%d-%H%M%S)

echo "[1/6] Локальная проверка синтаксиса"
node --check "$SRC/server.js"
node --check "$SRC/public/sw.js"

echo "[2/6] Бэкап на сервере (метка $TS)"
ssh fitotech "
  set -e
  cp $APP/server.js         $APP/server.js.bak-hespera-$TS
  cp $APP/public/index.html $APP/public/index.html.bak-hespera-$TS
  cp $APP/public/sw.js      $APP/public/sw.js.bak-hespera-$TS
  cp /etc/nginx/sites-enabled/hespera /root/nginx-hespera.bak-$TS
"

echo "[3/6] Загрузка файлов"
scp "$SRC/server.js"         fitotech:$APP/server.js
scp "$SRC/public/index.html" fitotech:$APP/public/index.html
scp "$SRC/public/sw.js"      fitotech:$APP/public/sw.js
# Иконки — отдельной строкой: 19.09 их забыли, и сервер падал на отсутствующем
# файле при каждом запросе ярлыка.
ssh fitotech "mkdir -p $APP/public/icons"
scp "$SRC/public/icons/"*.svg fitotech:$APP/public/icons/

echo "[4/6] Проверка и рестарт бэкенда"
# Сервис systemd, не pm2: pm2 на этом хосте пустой, а его логи лежат с апреля.
# Юнит fitotech.service гоняет /var/www/fitotech/app/server.js от юзера fitotech.
ssh fitotech "
  set -e
  cd $APP
  node --check server.js
  systemctl restart fitotech
"
sleep 3
echo -n "    статус сервиса: "; ssh fitotech "systemctl is-active fitotech"

echo "[5/6] nginx: закрыть /apk/ на Hespera-хостах"
# APK собран под com.fitotech.app и зашит на app.fitotech.lu — клиенту Hespera
# он не годится. В app.hespera.art этот location отдаёт файл мимо Node, поэтому
# запрет в server.js его не ловит и нужен дубль здесь.
ssh fitotech "
  set -e
  F=/etc/nginx/sites-enabled/hespera
  if grep -q 'location /apk/ *{ *return 404' \$F; then
    echo '    уже закрыт'
  else
    sed -i 's|location /apk/     { alias /var/www/fitotech/public/apk/;      autoindex off; }|location /apk/     { return 404; }|' \$F
    grep -q 'location /apk/ *{ *return 404' \$F || { echo 'ОШИБКА: строка /apk/ не найдена, правь вручную'; exit 1; }
    nginx -t && systemctl reload nginx
  fi
"

echo "[6/6] Smoke-тест"
for h in app.fitotech.lu app.hespera.art; do
  echo "  --- $h ---"
  echo -n "    manifest name: "; curl -sk --max-time 10 "https://$h/manifest.json" | tr -d '\n' | sed -E 's/.*"name": *"([^"]*)".*/\1/'
  echo -n "    /download.html: "; curl -sk -o /dev/null -w '%{http_code}\n' --max-time 10 "https://$h/download.html"
  echo -n "    /apk/:          "; curl -sk -o /dev/null -w '%{http_code}\n' --max-time 10 "https://$h/apk/fitotech-latest.apk"
done
echo
echo "Ожидаемо: fitotech → FitoTech M60 / 200 / 200, hespera → Hespera / 404 / 404"
echo
echo "Откат:  ssh fitotech \"cp $APP/server.js.bak-hespera-$TS $APP/server.js && \\"
echo "        cp $APP/public/index.html.bak-hespera-$TS $APP/public/index.html && \\"
echo "        cp $APP/public/sw.js.bak-hespera-$TS $APP/public/sw.js && \\"
echo "        cp /root/nginx-hespera.bak-$TS /etc/nginx/sites-enabled/hespera && \\"
echo "        systemctl restart fitotech && nginx -t && systemctl reload nginx\""
