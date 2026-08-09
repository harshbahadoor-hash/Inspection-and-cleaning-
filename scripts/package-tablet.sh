# Package tablet app for shop deployment
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/deploy/store-inspection-tablet.zip"
mkdir -p "$ROOT/deploy"
rm -f "$OUT"
(
  cd "$ROOT"
  zip -r "$OUT" tablet -x "*.DS_Store"
)
echo "Created $OUT"
ls -lh "$OUT"
