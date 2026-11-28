#!/bin/bash
# Деплой Cloud9 Hub: server.js, card.js, card-people.json, public/.
#
# Код Hub живёт только на сервере (git там нет), локальная копия — это зеркало,
# снятое rsync'ом с /var/www/c9. Поэтому перед правкой стоит сделать
#   bash deploy-c9.sh pull
# и только потом править: иначе чужая правка на сервере затрётся.
#
#   bash deploy-c9.sh          — выложить и перезапустить
#   bash deploy-c9.sh pull     — забрать с сервера в локальную копию
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
APP=/var/www/c9
TS=$(date +%Y%m%d-%H%M%S)

if [[ "${1:-}" == "pull" ]]; then
  rsync -az --exclude node_modules --exclude package-lock.json fitotech:$APP/ "$HERE/"
  echo "забрано с сервера в $HERE"
  exit 0
fi

echo "[1/5] Локальная проверка синтаксиса"
node --check "$HERE/server.js"
node --check "$HERE/card.js"
node -e "JSON.parse(require('fs').readFileSync('$HERE/card-people.json','utf8'))" \
  && echo "    card-people.json — валидный JSON"

echo "[2/5] Бэкап на сервере (метка $TS)"
ssh fitotech "
  set -e
  cp $APP/server.js $APP/server.js.bak-card-$TS
  [ -f $APP/card.js ] && cp $APP/card.js $APP/card.js.bak-card-$TS || true
  [ -f $APP/card-people.json ] && cp $APP/card-people.json $APP/card-people.json.bak-card-$TS || true
"

echo "[3/5] Загрузка файлов"
scp "$HERE/server.js" "$HERE/card.js" "$HERE/card-people.json" fitotech:$APP/
ssh fitotech "mkdir -p $APP/public/card && chown -R fitotech:fitotech $APP/public/card"
scp "$HERE/public/card/hespera-logo.svg" fitotech:$APP/public/card/
ssh fitotech "chown fitotech:fitotech $APP/server.js $APP/card.js $APP/card-people.json $APP/public/card/*"

echo "[4/5] Почта Hespera в /etc/c9/env"
# Письмо гостю уходит с hello@hespera.art, а не с i@fitotech.lu: иначе
# переписка с человеком, который знает только Hespera, вскрывает Fitotech.
# Значения копируются на сервере из /etc/fitotech/env — мимо локальной машины.
ssh fitotech "
  set -e
  if grep -q '^HESPERA_SMTP_HOST=' /etc/c9/env; then
    echo '    уже прописаны'
  else
    grep -E '^HESPERA_SMTP_' /etc/fitotech/env >> /etc/c9/env
    echo '    добавлены из /etc/fitotech/env'
  fi
"

echo "[5/5] Проверка и рестарт"
ssh fitotech "
  set -e
  cd $APP
  node --check server.js
  node --check card.js
  systemctl restart c9
"
sleep 3
echo -n "    статус сервиса: "; ssh fitotech "systemctl is-active c9"

echo
echo "Smoke-тест:"
for u in /card /card/vadim /card/contacts.vcf /card/vadim/contact.vcf /card/hespera-logo.svg /; do
  printf '    %-28s ' "$u"
  ssh fitotech "curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:3002$u"
done

echo
echo "Откат:  ssh fitotech \"cp $APP/server.js.bak-card-$TS $APP/server.js && systemctl restart c9\""
