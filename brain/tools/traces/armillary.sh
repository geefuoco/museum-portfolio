#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs armillary 1060 204 84 100 --keep ink,brass,hair,wood --polygon '14,4 17,3 25,3 28,4 31,6 33,4 35,2 38,1 39,2 38,4 36,6 34,7 35,9 36,11 37,15 39,16 40,18 40,22 37,24 36,27 34,29 32,31 29,33 26,34 26,39 29,40 31,42 31,46 28,48 16,48 13,46 13,42 15,40 19,39 19,34 15,33 11,33 9,35 8,34 8,29 5,24 2,22 1,19 3,16 6,15 8,12 9,9 11,6' --holes --drop parquet,plaster --hole-tolerance 8 --hole-min 3
