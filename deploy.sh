#!/bin/bash
set -e

SERVER="root@204.168.172.98"
SSH="ssh -i ~/.ssh/fitotech_key"
PROJECT="/opt/fitotech"

# docker-compose.yml and nginx-active.conf are maintained on the server, not here.
# Hespera/, outreach/ and marketing/ are local working material and must never
# reach the public web server. .env.example ships as documentation; real .env
# files never do.
EXCLUDES=(
  --exclude 'node_modules' --exclude '.claude' --exclude 'dist' --exclude '.astro'
  --exclude 'certbot' --exclude 'nginx-active.conf' --exclude 'docker-compose.yml'
  --exclude 'images-original/' --exclude 'Hespera/' --exclude 'outreach/' --exclude 'marketing/' --exclude '_removed/'
  --include '.env.example' --exclude '.env' --exclude '.env.*'
  --exclude '.DS_Store' --exclude '*.bak' --exclude '.shop-data/' --exclude '_export/'
)

echo "==> Syncing files..."
rsync -avz --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r "${EXCLUDES[@]}" \
  -e "$SSH" "$(dirname "$0")/" $SERVER:$PROJECT/

echo "==> Fixing permissions (nginx needs world-readable)..."
$SSH $SERVER "chmod -R a+rX $PROJECT/public $PROJECT/src 2>/dev/null || true"

echo "==> Building and restarting on server..."
$SSH $SERVER "cd $PROJECT && docker compose up -d --build"

echo "==> Done! Site deployed."
