#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs bench 240 628 140 66 --keep wood,hair,ink --polygon '4,4 10,4 10,5 60,5 60,4 65.3,4 65.3,30 59.5,30 59.5,24.5 10.5,24.5 10.5,30 5,30 5,24.5 4,24.5' --no-trim
