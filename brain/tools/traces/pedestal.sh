#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs pedestal 826 280 114 124 --keep wood,hair,ink,brass,bone --polygon '5,5 50,5 50,30.5 47,30.5 47,48 50,48 50,55.5 5,55.5 5,48 8,48 8,30.5 5,30.5' --patch 19,5,1,6:20,5,8,6 --patch 19,11,1,6:20,11,6,6 --mirror left@27.5 --fill 22,34,12,5:brass:4 --fill 24,35,8,1:brass:2 --fill 25,37,6,1:brass:2
