#!/usr/bin/env bash
# One command: lint the contract, run every test, scan for secrets, build the reader.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PYTHON_BIN="${PYTHON_BIN:-python3}"

echo "==> contract sanity"
"$PYTHON_BIN" - <<'PY'
import ast, pathlib, sys
source = pathlib.Path("contracts/claim_verifier.py").read_text(encoding="utf-8")
try:
    tree = ast.parse(source)
except SyntaxError as exc:  # pragma: no cover
    print("contract does not parse:", exc)
    sys.exit(1)
names = [n.name for n in tree.body if isinstance(n, ast.ClassDef)]
print("contract classes:", ", ".join(names))
PY

echo "==> tests"
if "$PYTHON_BIN" -c "import pytest" >/dev/null 2>&1; then
  "$PYTHON_BIN" -m pytest tests -q
else
  echo "pytest is not installed; run: $PYTHON_BIN -m pip install -r requirements.txt" >&2
  exit 1
fi

echo "==> secret scan"
"$PYTHON_BIN" scripts/scan_secrets.py

echo "==> reader build"
npm run build

echo "All checks passed."
