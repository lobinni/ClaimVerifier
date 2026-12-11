"""Makes the GenVM shim and the project root importable from the tests."""

import os
import sys

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_SHIM = os.path.join(_ROOT, "tests", "shim")

for _path in (_SHIM, _ROOT):
    if _path not in sys.path:
        sys.path.insert(0, _path)
