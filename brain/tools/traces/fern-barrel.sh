#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs fern-barrel 50 565 115 130 --keep wood,hair,ink,stone,foliage --polygon '16,38 41,38 41,49 40,53 37,57 33,59.3 23,59.3 19.5,57.5 17,54 16,50' --no-trim --outline hair:2
