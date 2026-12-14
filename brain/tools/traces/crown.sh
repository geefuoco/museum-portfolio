#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs crown 196 218 88 82 --keep brass,velvet,ink,rose,hair --polygon '8,15 9,10 12,13 15,8 18,12 21,5 24,12 27,8 30,13 33,10 35,15 35,20 39,22 39,37 3,37 3,22 7,20' --no-trim
