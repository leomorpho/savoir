#!/bin/bash
# ./check.sh <deck>: build the deck, then run its checks side by side (about 30 seconds). Screenshots land in build/<deck>/.
# Once, for the browser: pnpm dlx playwright@1.65.1 install chromium-headless-shell
cd "$(dirname "$0")" || exit 1
deck=$1; dir=$deck
[ -d "$dir" ] || dir=decks/$deck
slug=$(basename "$dir"); checks=$dir/checks; logs=build/$slug
if ! test_output=$(python3 test_push.py 2>&1); then echo "$test_output"; exit 1; fi
uv run --with genanki --with markdown python build.py "$dir" || exit 1
[ -d "$checks" ] || { echo "$deck has no checks yet"; exit 1; }
CARDS="uv run --with genanki --with markdown --with anki==26.9.4 --with playwright==1.65.1 python $checks/cards.py"
names=(content $(sed -n 's/^PARTS = //p' "$checks/cards.py" | tr -d '(",)'))
pids=()
{ node "$checks/content.js" && node cards/models.js "$dir"; } >"$logs/check-content.log" 2>&1 & pids+=($!)
for part in "${names[@]:1}"; do
  while [ "$(jobs -rp | wc -l)" -ge 8 ]; do sleep .3; done   # more browsers than cores only makes them miss their deadlines
  $CARDS "$part" >"$logs/check-$part.log" 2>&1 & pids+=($!)
done
bad=0
for i in "${!names[@]}"; do
  if wait "${pids[$i]}"; then echo "ok      ${names[$i]}"; else bad=1; echo "FAILED  ${names[$i]}"; tail -12 "$logs/check-${names[$i]}.log"; fi
done
exit $bad
