#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs amphora 1064 404 80 100 --keep ink,terracotta,hair --polygon '12,5 27,5 28,7 28,10 27,12 30,13 33,14 34,16 31,16 28,16 28,20 31,20 31,16 34,16 34,21 33,24 32,26 32,30 31,32 29,35 28,38 27,41 27,44 25,47 15,47 13,45 12,41 11,38 10,35 8,32 7,30 6,27 6,24 5,22 4,20 4,16 8,16 8,20 11,20 11,16 8,16 4,16 5,14 7,13 11,12 12,10' --no-trim
