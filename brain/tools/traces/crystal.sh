#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs crystal 394 330 100 104 --keep ink,amethyst --polygon '22,6 24,4 27,4 29,7 31,9 32,11 34,12 34,21 36,20 39,19 41,20 42,22 42,28 41,30 40,36 39,40 38,43 37,46 34,48 32,49 16,49 13,48 11,46 11,43 10,40 9,36 8,30 6,27 6,20 8,18 11,18 12,20 15,22 16,12 17,11 19,9' --no-trim
