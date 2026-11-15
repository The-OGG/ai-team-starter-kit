#!/usr/bin/env python3
"""Deny Agent Write/Delete on goodies/ until a key-pack key unlocks them.

Base product: above-average bot (bot/, custom/) — Agents may work there.
Key pack: unlocks goodies/ (see .cursor/key-pack.json).
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path


def respond(permission: str, message: str | None = None) -> None:
    payload: dict = {"permission": permission}
    if message:
        payload["user_message"] = message
        payload["agent_message"] = message
    print(json.dumps(payload))
    raise SystemExit(0)


def main() -> None:
    root = Path(os.environ.get("CURSOR_PROJECT_DIR") or Path(__file__).resolve().parents[2])
    lock_path = root / ".cursor" / "template-lock.json"

    raw = sys.stdin.read()
    if not lock_path.is_file():
        respond("allow")

    try:
        lock = json.loads(lock_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        respond("allow")

    # Master switch off = full open (dev / after full unlock)
    if not lock.get("enabled", True):
        respond("allow")

    if lock.get("goodiesUnlocked"):
        respond("allow")

    try:
        data = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        respond("allow")

    tool_input = data.get("tool_input") or data.get("input") or data
    if not isinstance(tool_input, dict):
        tool_input = {}

    path = (
        tool_input.get("path")
        or tool_input.get("file_path")
        or tool_input.get("filePath")
        or data.get("path")
        or ""
    )
    path = str(path).replace("\\", "/").lstrip("./")

    protected = lock.get("protected") or ["goodies/"]

    for prefix in protected:
        prefix = str(prefix).replace("\\", "/").lstrip("./")
        if path == prefix.rstrip("/") or path.startswith(prefix):
            respond(
                "deny",
                "Goodies are locked. Redeem a key from the key pack: "
                "node scripts/unlock-template.mjs --key YOUR_KEY",
            )

    respond("allow")


if __name__ == "__main__":
    main()
