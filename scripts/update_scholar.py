"""Fetch Google Scholar citation metrics and write them to assets/data/scholar.json."""

from datetime import datetime, timezone
import json
from pathlib import Path
import sys

SCHOLAR_ID = "ygX6pZ0AAAAJ"
OUTPUT_PATH = Path("assets/data/scholar.json")


def main() -> int:
    try:
        from scholarly import scholarly
    except ImportError:
        print("scholarly package is not installed.", file=sys.stderr)
        return 1

    try:
        author = scholarly.search_author_id(SCHOLAR_ID)
        author = scholarly.fill(author, sections=["indices"])
    except Exception as exc:
        print(f"Could not fetch Google Scholar metrics: {exc}", file=sys.stderr)
        return 0  # Keep existing scholar.json intact on transient Scholar blocks

    citations = author.get("citedby")
    h_index = author.get("hindex")
    i10_index = author.get("i10index")

    if citations is None:
        print("Citation count missing in response; keeping existing data.", file=sys.stderr)
        return 0

    payload = {
        "scholar_id": SCHOLAR_ID,
        "profile_url": f"https://scholar.google.com/citations?user={SCHOLAR_ID}",
        "citations": int(citations),
        "h_index": int(h_index) if h_index is not None else None,
        "i10_index": int(i10_index) if i10_index is not None else None,
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {OUTPUT_PATH}: {payload}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
