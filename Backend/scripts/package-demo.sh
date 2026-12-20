#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .aws-sam
out="$PWD/.aws-sam/foglens.zip"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp package.json package-lock.json "$stage/"
git ls-files -z -- 'src/*.js' | xargs -0 cp --parents -t "$stage/"
cp src/{origins,lambda}.js "$stage/src/"
cd "$stage"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
node -e 'require("./src/handler"); require("./src/lambda")'
zip -qr bundle.zip src node_modules package.json
mv bundle.zip "$out"
echo "Local package ready"
