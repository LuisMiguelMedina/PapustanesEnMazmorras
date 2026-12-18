#!/usr/bin/env python3
"""Search the local Anthropic-Cybersecurity-Skills catalog (index.json & mappings)."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

REPO_PATH = Path(r"C:\Users\lmedi\.gemini\config\knowledge\Anthropic-Cybersecurity-Skills")


def sync_repo() -> int:
    """Pull latest changes from mukul975/Anthropic-Cybersecurity-Skills."""
    if not REPO_PATH.exists():
        print(f"Repository not found at {REPO_PATH}", file=sys.stderr)
        return 1
    result = subprocess.run(
        ["git", "-C", str(REPO_PATH), "pull", "--ff-only"],
        check=False,
    )
    return result.returncode


def search_index(query: str, limit: int) -> list[tuple[int, dict]]:
    """Score and return top matching skills from index.json."""
    index_file = REPO_PATH / "index.json"
    if not index_file.exists():
        print(f"index.json not found at {index_file}", file=sys.stderr)
        sys.exit(1)

    raw = json.loads(index_file.read_text(encoding="utf-8"))
    data = raw.get("skills", []) if isinstance(raw, dict) else raw
    terms = [t.strip().lower() for t in query.split() if t.strip()]
    scored: list[tuple[int, dict]] = []

    for entry in data:
        name = entry.get("name", "").lower()
        desc = entry.get("description", "").lower()
        score = 0
        for term in terms:
            if term in name:
                score += 3
            if term in desc:
                score += 1
        if score > 0:
            scored.append((score, entry))

    scored.sort(key=lambda item: (-item[0], item[1].get("name", "")))
    return scored[:limit]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Search local Anthropic-Cybersecurity-Skills (mukul975/Anthropic-Cybersecurity-Skills)."
    )
    parser.add_argument("query", nargs="?", default="", help="Keywords, framework, or technology")
    parser.add_argument("--limit", type=int, default=10, help="Max results (default: 10)")
    parser.add_argument("--update", action="store_true", help="Run git pull --ff-only on local repo")
    args = parser.parse_args()

    if args.update:
        sys.exit(sync_repo())

    if not args.query.strip():
        parser.print_help()
        sys.exit(1)

    matches = search_index(args.query, args.limit)
    if not matches:
        print(f"No matches for '{args.query}'. Try broader security keywords.")
        return

    for score, entry in matches:
        rel_path = entry.get("path", "")
        full_skill = REPO_PATH / rel_path / "SKILL.md"
        print(f"[{score}] {entry.get('name')}")
        print(f"    Path: {full_skill}")
        print(f"    Desc: {entry.get('description', '')[:180]}...")


if __name__ == "__main__":
    main()
