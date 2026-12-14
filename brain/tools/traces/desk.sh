#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs desk 746 584 124 110 --keep wood,ink,stone,marble,bone --polygon '8,2 30,2 30,21 36,21 36,18 49,18 49,21 57.5,21 57.5,50 8,50 2,45 2,8' --no-trim
