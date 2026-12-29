#!/bin/bash
# ./prototypes/build.sh: test the rules, then build the page into build/prototypes/index.html
cd "$(dirname "$0")/.." || exit 1
set -e
node --test prototypes/rules.test.js >/dev/null || { echo "The rules are wrong: node --test prototypes/rules.test.js"; exit 1; }
out=build/prototypes; mkdir -p "$out"
node_modules/.bin/esbuild prototypes/main.js --bundle --minify --format=iife --outfile="$out/main.js" --log-level=warning
node_modules/.bin/esbuild prototypes/valley.js --bundle --minify --format=iife --global-name=Valley --outfile="$out/valley.js" --log-level=warning
cp prototypes/index.html "$out/"
echo "$PWD/$out/index.html"
