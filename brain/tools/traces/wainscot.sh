#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs wainscot 300.7 123.9 69.3 67.2 --keep wood --polygon '0,3 33,3 33,31 0,31'
