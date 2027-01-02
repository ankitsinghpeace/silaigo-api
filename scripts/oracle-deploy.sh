#!/usr/bin/env bash
# Runs ON the Oracle VM (via SSH from GitHub Actions or manually).
# Pulls latest main, installs deps, builds, restarts PM2.
set -euo pipefail

cd /home/opc/silaigo-api

echo "==> git pull"
GIT_SSH_COMMAND='ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes' git pull origin main

echo "==> npm ci"
npm ci

echo "==> npm run build"
npm run build

echo "==> pm2 restart"
NODE_ENV=production pm2 restart silaigo-api --update-env || \
  NODE_ENV=production pm2 start dist/src/main.js --name silaigo-api

pm2 save --force
echo "==> deploy complete"
