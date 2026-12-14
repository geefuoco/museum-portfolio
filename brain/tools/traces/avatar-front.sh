#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs avatar-front 731 407 84 105 --keep skin,hair,jacket,cloth,marble,ink --polygon '12,5 22,5 24,7 25,9 26,11 26,15 25,16 25,20 24,21 24,36 23,36 23,46 18,46 18,41 16,41 16,46 10,46 10,38 6,38 6,29 7,29 7,27 8,27 8,21 7,20 6,20 5,19 5,9 7,7 9,6' --fill 14,16,1,3:skin:6 --fill 15,18,1,1:skin:6 --fill 20,16,1,2:skin:6 --fill 22,16,1,2:skin:6 --fill 15,16,1,2:ink:1 --fill 21,16,1,2:ink:1 --fill 8,18,1,1:skin:5 --fill 17,20,3,1:velvet:1 --fill 17,21,3,1:velvet:4 --fill 19,28,1,3:jacket:8 --fill 22,15,1,1:skin:6
