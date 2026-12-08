#!/usr/bin/env bash
# 천일 데모 배포: cheonil-demo.vertavia.com
set -e
cd "$(dirname "$0")"
cp ../index.html public/index.html
cp ../vendor/*.js public/vendor/
npx -y wrangler@4 deploy
