#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs skull 838 212 104 104 --keep ink,bone,hair,stone --polygon '11,3 13,2 18,2 19,3 22,3 24,3 27,3 28,5 30,7 31,8 34,9 36,10 37,11 40,12 42,13 45,14 46,15 46,17 47,18 47,25 45,27 44,30 36,30 34,31 36,33 37,34 39,35 40,36 42,37 42,39 40,40 39,42 38,44 30,44 26,42 24,40 21,39 20,38 20,50 16,50 16,38 13,38 12,37 10,35 8,33 7,31 6,29 5,27 4,26 4,10 6,8 8,6 10,4' --no-trim
