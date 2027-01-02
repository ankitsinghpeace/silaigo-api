#!/usr/bin/env bash
# Runs ON the Oracle VM (via SSH from GitHub Actions or manually).
# Pulls latest develop, installs deps, builds, restarts the dev PM2 app.
set -euo pipefail

cd /home/opc/silaigo-api-dev

echo "==> git pull"
GIT_SSH_COMMAND='ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes' git pull origin develop

echo "==> npm ci"
npm ci

echo "==> npm run build"
npm run build

echo "==> pm2 restart"
PORT=3002 NODE_ENV=development pm2 restart silaigo-api-dev --update-env || \
  PORT=3002 NODE_ENV=development pm2 start dist/src/main.js --name silaigo-api-dev

pm2 save --force
echo "==> deploy complete"
