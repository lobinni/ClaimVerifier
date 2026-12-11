#!/usr/bin/env python3
"""Fail when something that looks like a secret is about to be published.

Scans tracked text files for private keys, bearer tokens and populated
deployment secrets. Safe values (a public contract address in the registry,
an unset placeholder) are allowed.
"""

from __future__ import annotations

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SKIP_DIRS = {".git", "node_modules", ".next", ".venv", "__pycache__", ".pytest_cache"}
SKIP_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".pdf", ".zip", ".lock"}
ALLOWED_FILES = {"deployments/registry.json", ".env.example"}

RULES = [
    ("private key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("private key", re.compile(r"\b0x[0-9a-fA-F]{64}\b")),
    ("api token", re.compile(r"\b(sk|pk|api)[-_][A-Za-z0-9]{16,}\b", re.I)),
    ("bearer token", re.compile(r"\bbearer\s+[A-Za-z0-9._-]{20,}", re.I)),
    ("aws key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    # Loopback development databases are not secrets; remote ones are.
    (
        "database url with password",
        re.compile(r"(postgres|postgresql)://[^:\s]+:[^@\s]+@(?!127\.0\.0\.1|localhost|\[::1\])"),
    ),
]


def iter_files():
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if os.path.splitext(name)[1].lower() in SKIP_SUFFIXES:
                continue
            path = os.path.join(base, name)
            yield os.path.relpath(path, ROOT), path


def main() -> int:
    findings = []
    for relative, path in iter_files():
        if relative in ALLOWED_FILES:
            continue
        if relative == ".env":
            continue
        try:
            with open(path, "r", encoding="utf-8") as handle:
                content = handle.read()
        except (UnicodeDecodeError, OSError):
            continue
        for label, pattern in RULES:
            if pattern.search(content):
                findings.append((relative, label))

    if findings:
        print("Possible secrets found:")
        for relative, label in findings:
            print(f"  - {relative}: {label}")
        return 1

    print("No secrets detected in tracked files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
