#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs stanchion 1150 320 44 84 --keep brass,ink,hair --polygon '9.5,5 14.5,5 15.5,6.5 15.5,11 14.5,12 14.5,27 17,28 18,30 18,34 17,36 6,36 5,34 5,30 7,28 9,27 9,12 8,11 8,6.5' --outline hair:4
