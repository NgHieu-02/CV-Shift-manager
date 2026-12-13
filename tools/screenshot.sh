#!/usr/bin/env bash
# Rule 1: screenshots of every page, desktop (1600px) + mobile (390px), to compare with webtest2.jpeg.
# Usage: npm run screenshot  |  bash tools/screenshot.sh [output-dir]   (default: screenshots/)
# Override the browser with CHROME=/path/to/chrome, the port with PORT=4179.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$ROOT/screenshots}"
PORT="${PORT:-4179}"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

# name | demo account (a1 管理者, a2 マネージャー, a3 スタッフ, none = logged out) | route | lang (ja/en/vi) | theme (light/dark)
SHOTS=(
  "login|none|home"
  "home|a1|home"
  "schedule|a1|schedule"
  "staff|a1|staff"
  "requests|a1|requests"
  "reports|a1|reports"
  "accounts|a1|accounts"
  "settings|a1|settings"
  "account|a1|account"
  "staffrole-home|a3|home"
  "staffrole-schedule|a3|schedule"
  "staffrole-forbidden|a3|reports"
  "dark-login|none|home|ja|dark"
  "dark-home|a1|home|ja|dark"
  "dark-schedule|a1|schedule|ja|dark"
  "en-schedule|a1|schedule|en"
  "en-home|a1|home|en"
  "vi-schedule|a1|schedule|vi"
  "vi-staffrole-home|a3|home|vi"
)

mkdir -p "$OUT"
PROFILE="$(mktemp -d)"

cd "$ROOT"
npm run build --silent >/dev/null
# helper pages, same origin as the app (a file:// parent would freeze the iframe in headless Chrome)
cp tools/mobile-frame.html dist/__mobile.html
cp tools/shot-login.html dist/__login.html
npx vite preview --port "$PORT" --strictPort >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null; rm -rf "$PROFILE"' EXIT
curl -s -o /dev/null --retry 40 --retry-connrefused --retry-delay 1 "http://localhost:$PORT/"

shot() { # name width height url
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --user-data-dir="$PROFILE" --virtual-time-budget=6000 \
    --window-size="$2,$3" --screenshot="$OUT/$1.png" "$4" >/dev/null 2>&1
}

for s in "${SHOTS[@]}"; do
  IFS='|' read -r name as route lang theme <<<"$s"
  lang="${lang:-ja}"; theme="${theme:-light}"
  shot "$name-desktop" 1600 1200 "http://localhost:$PORT/__login.html?as=$as&r=$route&lang=$lang&theme=$theme"
  # headless Chrome has a minimum window width, so a phone is emulated with a 390px iframe
  shot "$name-mobile" 390 844 "http://localhost:$PORT/__mobile.html?url=%2F__login.html%3Fas%3D$as%26r%3D$route%26lang%3D$lang%26theme%3D$theme"
  echo "✓ $name"
done
echo "Saved to $OUT — compare with $ROOT/webtest2.jpeg"
