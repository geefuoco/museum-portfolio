#!/usr/bin/env bash
set -euo pipefail

name="${1:?usage: brain/tools/shoot.sh <name> [port]}"
port="${2:-$((4300 + RANDOM % 600))}"
repo="$(cd "$(dirname "$0")/../.." && pwd)"
out="$repo/brain/shots"
build="${TMPDIR:-/tmp}/shoot-build-$name-$$"
mkdir -p "$out"
export LD_LIBRARY_PATH="$repo/.local-libs/root/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

cd "$repo"
npx vite build --outDir "$build" --emptyOutDir --logLevel error
clear_preview_locks() {
  grep -l '"command": "preview"' "$repo"/node_modules/.vite/lock/*.json 2>/dev/null | xargs -r rm -f || true
}
clear_preview_locks
npx vite preview --outDir "$build" --port "$port" --strictPort >"$build.log" 2>&1 &
server=$!
trap 'kill $server 2>/dev/null; rm -rf "$build" "$build.log"; clear_preview_locks' EXIT

ready=
for _ in $(seq 1 150); do
  if curl -sf "http://localhost:$port/museum/" >/dev/null; then ready=1; break; fi
  sleep 0.2
done
[ -n "$ready" ] || { echo "preview server on port $port never answered:" >&2; cat "$build.log" >&2; exit 1; }

node "$repo/brain/tools/shoot.mjs" "http://localhost:$port/museum/" "$out/$name.png" "$out/$name-vs-ref.png" "$repo/references/STYLE-REF.jpeg"
echo "wrote $out/$name.png and $out/$name-vs-ref.png"
