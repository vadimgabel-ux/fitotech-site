#!/bin/bash
# Деплой Fito-инстанса Cloud9 Hub (c9.fitotech.lu, /var/www/c9-fito, :3003).
#
# Поток:
#   1. Hespera-слой: server.js, card.js (дефолтный), card-people.json,
#      public/app.js, public/style.css, public/card/hespera-logo.svg —
#      берутся из текущего состояния iCloud-копии (public/ и корень репозитория).
#      Правило: сюда НЕ должен попадать Hespera-SMTP или hespera.vcf в
#      результирующий файл — всё покрывается оверрайдами в fito/.
#   2. Fito-оверрайды: fito/card.js, fito/card-people.json,
#      fito/public/app.js, fito/public/style.css, fito/public/card/fitotech-logo.svg —
#      кладутся ПОВЕРХ Hespera-слоя в /var/www/c9-fito/. Hespera-логотип
#      удаляется, чтобы не светить чужой бренд через express.static.
#
# Hespera (/var/www/c9, :3002, c9.hespera.art) этот скрипт НЕ трогает.
#
#   bash deploy-c9-fito.sh          — выложить и перезапустить c9-fito
#   bash deploy-c9-fito.sh pull     — забрать с сервера в локальную копию
#                                     (только сам /var/www/c9-fito — fito/
#                                     перезаписывается тем, что реально катится)
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
APP=/var/www/c9-fito
TS=$(date +%Y%m%d-%H%M%S)

if [[ "${1:-}" == "pull" ]]; then
  # В fito/ держим ТОЛЬКО то, что отличается от Hespera. Нет смысла пулить
  # весь каталог сервера — там и не-fito-файлы тоже лежат.
  rsync -az fitotech:$APP/card.js            "$HERE/fito/card.js"
  rsync -az fitotech:$APP/card-people.json   "$HERE/fito/card-people.json"
  rsync -az fitotech:$APP/public/app.js      "$HERE/fito/public/app.js"
  rsync -az fitotech:$APP/public/style.css   "$HERE/fito/public/style.css"
  rsync -az fitotech:$APP/public/card/fitotech-logo.svg "$HERE/fito/public/card/fitotech-logo.svg"
  echo "забрано с сервера в $HERE/fito/"
  exit 0
fi

echo "[1/6] Локальная проверка синтаксиса"
node --check "$HERE/server.js"
node --check "$HERE/fito/card.js"
node --check "$HERE/fito/public/app.js"
node -e "JSON.parse(require('fs').readFileSync('$HERE/fito/card-people.json','utf8'))" \
  && echo "    fito/card-people.json — валидный JSON"

echo "[2/6] Бэкап на сервере (метка $TS)"
ssh fitotech "
  set -e
  cp $APP/server.js          $APP/server.js.bak-$TS
  cp $APP/card.js            $APP/card.js.bak-$TS
  cp $APP/card-people.json   $APP/card-people.json.bak-$TS
  cp $APP/public/app.js      $APP/public/app.js.bak-$TS
  cp $APP/public/style.css   $APP/public/style.css.bak-$TS
"

echo "[3/6] Загрузка Hespera-слоя (server.js и база public/)"
scp -q "$HERE/server.js"                       fitotech:$APP/
# Hespera-слой public/ (card SVG оставляем свой fitotech-logo — не затирать)
rsync -az --exclude 'card/' "$HERE/public/"    fitotech:$APP/public/

echo "[4/6] Загрузка Fito-оверрайдов"
scp -q "$HERE/fito/card.js"                           fitotech:$APP/card.js
scp -q "$HERE/fito/card-people.json"                  fitotech:$APP/card-people.json
scp -q "$HERE/fito/public/app.js"                     fitotech:$APP/public/app.js
scp -q "$HERE/fito/public/style.css"                  fitotech:$APP/public/style.css
# index.html и manifest.json — фитотеховские (title «FitoHub», лого-листочек,
# своя версия для cache-bust): без них Hespera-слой с v=20 возвращает старый
# код и телефон висит на закэшированной версии через service worker.
scp -q "$HERE/fito/public/index.html"                 fitotech:$APP/public/index.html
scp -q "$HERE/fito/public/manifest.json"              fitotech:$APP/public/manifest.json
# Иконки PWA: fito — листочек, Hespera — своё. Step [3] rsync'ом натягивает
# Hespera-иконки, здесь перекрываем обратно на фитотеховские.
scp -q "$HERE/fito/public/icons/icon-192.png"         fitotech:$APP/public/icons/icon-192.png
scp -q "$HERE/fito/public/icons/icon-512.png"         fitotech:$APP/public/icons/icon-512.png
scp -q "$HERE/fito/public/icons/badge-96.png"         fitotech:$APP/public/icons/badge-96.png
scp -q "$HERE/fito/public/card/fitotech-logo.svg"     fitotech:$APP/public/card/fitotech-logo.svg

ssh fitotech "
  set -e
  # Hespera-логотип на fito-инстансе не светим наружу.
  rm -f $APP/public/card/hespera-logo.svg
  chown -R fitotech:fitotech $APP
"

echo "[5/6] Проверка на сервере и рестарт"
ssh fitotech "
  set -e
  cd $APP
  node --check server.js
  node --check card.js
  systemctl restart c9-fito
"
sleep 3
echo -n "    статус сервиса: "; ssh fitotech "systemctl is-active c9-fito"

echo
echo "[6/6] Smoke-тест"
for u in / /card /api/me; do
  printf '    %-24s ' "$u"
  ssh fitotech "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3003$u"
done

echo
echo "Откат (развёрнутые бэкапы помечены $TS):"
echo "  ssh fitotech 'for f in $APP/server.js $APP/card.js $APP/card-people.json \\"
echo "    $APP/public/app.js $APP/public/style.css; do cp \$f.bak-$TS \$f; done && systemctl restart c9-fito'"
