#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs sign 266 506 56 80 --keep wood,hair,ink,stone,marble,bone --polygon '4,4 24,4 24,20 16,20 16,27 17,27 17,28 19,28 20,29 20,34 19,35 9,35 8,34 8,29 9,28 12,28 12,27 13,27 13,20 4,20' --no-trim
