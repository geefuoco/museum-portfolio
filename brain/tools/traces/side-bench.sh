#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs side-bench 64 360 64 134 --keep wood,hair,ink --polygon '5,3.5 26,3.5 26,51 25,51 25,60 20,60 20,55 11,55 11,60 6,60 6,51 5,51' --no-trim
