#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
export LD_LIBRARY_PATH="$PWD/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
node brain/tools/trace.mjs parquet-across 537.6 568.3 67.2 63 --keep parquet --no-trim
