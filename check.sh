#!/bin/bash
# Build the deck, then run every check side by side (about 30 seconds). Screenshots of every card land in build/.
# Once, for the browser: pnpm dlx playwright@1.65.1 install chromium-headless-shell
cd "$(dirname "$0")" || exit 1
uv run --with genanki --with markdown python build.py || exit 1
CARDS="uv run --with genanki --with markdown --with anki==26.9.4 --with playwright==1.65.1 python checks/cards.py"
names=(content model1 model2 day night scenes1 scenes2)
pids=()
node checks/content.js >build/check-content.log 2>&1 & pids+=($!)
for part in "${names[@]:1}"; do $CARDS "$part" >"build/check-$part.log" 2>&1 & pids+=($!); done
bad=0
for i in "${!names[@]}"; do
  if wait "${pids[$i]}"; then echo "ok      ${names[$i]}"; else bad=1; echo "FAILED  ${names[$i]}"; tail -5 "build/check-${names[$i]}.log"; fi
done
exit $bad
