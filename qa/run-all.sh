#!/usr/bin/env bash
# Regression suite for "AGOO! at home". Run from the repo root:  bash qa/run-all.sh
# Needs Node with Playwright (global install is fine) and Python 3. Output: one line per test.
cd "$(dirname "$0")/.." || exit 1
mkdir -p qa/hm
pkill -f "http.server 8124" 2>/dev/null
(python3 -m http.server 8124 >/dev/null 2>&1 &)
sleep 1
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
bad=0
cd qa || exit 1
for t in fam ros ac vs need ill two fix mic wk learn tilt packs twi brief age; do
  out=$(timeout 240 node "$t.js" 2>&1); code=$?
  fails=$(printf '%s\n' "$out" | grep -c '^FAIL')
  retried=""
  # speech and timing tests can wobble on a busy machine: one retry, and say so
  if [ "$code" -ne 0 ] || [ "$fails" -ne 0 ]; then
    out=$(timeout 240 node "$t.js" 2>&1); code=$?; fails=$(printf '%s\n' "$out" | grep -c '^FAIL'); retried=" (passed only on retry)"
  fi
  summary=$(printf '%s\n' "$out" | grep -E '^pass [0-9]+ fail [0-9]+' | tail -1)
  if [ "$code" -ne 0 ] || [ "$fails" -ne 0 ]; then bad=$((bad+1)); echo "$t  FAILED  (exit $code, $fails FAIL lines)  $summary"; else echo "$t  ok$retried  $summary"; fi
done
pkill -f "http.server 8124" 2>/dev/null
[ "$bad" -eq 0 ] && echo "ALL PASS" || { echo "$bad test file(s) failed"; exit 1; }
