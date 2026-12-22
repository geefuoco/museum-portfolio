#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs arch 567 0 210 197.4 --keep wood --polygon '4,6 96,6 96,9 97,9 97,23 96,23 96,92 80,92 80,42 79,39 78,36 76,33 74,31 71,29 67,28 63,27 57,27 44,27 37,27 33,28 29,29 26,31 24,34 22,37 21,40 20,44 20,92 4,92'
