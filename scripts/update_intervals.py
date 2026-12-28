"""Fetch running activities from Intervals.icu and write assets/data/running_2027.json."""

import base64
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import sys
import urllib.error
import urllib.request

OUTPUT_PATH = Path("assets/data/running_2027.json")
# Starts Dec 28, 2026 so early prep/test runs for the 2027 goal cycle appear immediately
CYCLE_START_ISO = "2026-12-28"
METERS_PER_MILE = 1609.344
RUN_TYPES = {"Run", "TrailRun", "VirtualRun"}


def fetch_activities(athlete_id: str, api_key: str, oldest: str, newest: str) -> list:
    token = base64.b64encode(f"API_KEY:{api_key}".encode("utf-8")).decode("ascii")
    candidates = [athlete_id] if athlete_id else ["0"]
    if "0" not in candidates:
        candidates.append("0")

    last_err = None
    for aid in candidates:
        url = (
            f"https://intervals.icu/api/v1/athlete/{aid}/activities"
            f"?oldest={oldest}&newest={newest}"
        )
        req = urllib.request.Request(
            url,
            headers={
                "Authorization": f"Basic {token}",
                "Accept": "application/json",
                "User-Agent": "Mozilla/5.0 (compatible; MonkieCV-RunningSync/1.0)",
            },
            method="GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")[:300]
            last_err = f"HTTP {exc.code} for athlete '{aid}': {body}"
            if exc.code in (403, 404) and aid != "0":
                print(f"{last_err} — retrying with athlete '0'...", file=sys.stderr)
                continue
            raise RuntimeError(last_err) from exc
    raise RuntimeError(last_err or "Failed to fetch activities")


def format_pace(seconds_per_mile: float) -> str:
    total_sec = int(round(seconds_per_mile))
    mins, secs = divmod(total_sec, 60)
    return f"{mins}:{secs:02d} /mi"


def format_duration(seconds: int) -> str:
    hrs, rem = divmod(int(seconds), 3600)
    mins, secs = divmod(rem, 60)
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins}:{secs:02d}"


def monday_of_week(dt: datetime) -> datetime:
    d = dt.replace(hour=0, minute=0, second=0, microsecond=0)
    return d - timedelta(days=d.weekday())


def main() -> int:
    athlete_id = os.environ.get("INTERVALS_ATHLETE_ID", "").strip() or "0"
    api_key = os.environ.get("INTERVALS_API_KEY", "").strip()

    if not api_key:
        print(
            "INTERVALS_API_KEY secret is not set; keeping existing running_2027.json.",
            file=sys.stderr,
        )
        return 0

    now_utc = datetime.now(timezone.utc)
    newest_iso = (now_utc + timedelta(days=1)).strftime("%Y-%m-%d")

    try:
        activities = fetch_activities(athlete_id, api_key, CYCLE_START_ISO, newest_iso)
    except Exception as exc:
        print(f"Failed to fetch Intervals.icu activities: {exc}", file=sys.stderr)
        return 1

    runs = [
        a for a in activities
        if a.get("type") in RUN_TYPES and float(a.get("distance") or 0) > 0
    ]

    # Sort newest first
    runs.sort(key=lambda a: a.get("start_date_local") or "", reverse=True)

    total_meters = sum(float(a.get("distance") or 0) for a in runs)
    total_moving_sec = sum(int(a.get("moving_time") or 0) for a in runs)
    total_miles = round(total_meters / METERS_PER_MILE, 1)
    total_km = round(total_meters / 1000.0, 1)
    longest_miles = round(
        max((float(a.get("distance") or 0) for a in runs), default=0.0) / METERS_PER_MILE, 2
    )
    avg_pace_mi = (
        format_pace(total_moving_sec / (total_meters / METERS_PER_MILE))
        if total_meters > 0 and total_moving_sec > 0
        else None
    )

    # Build last 8 weeks of weekly mileage (Monday-start)
    this_monday = monday_of_week(now_utc)
    week_buckets = {}
    for offset in range(7, -1, -1):
        wk = this_monday - timedelta(days=7 * offset)
        week_buckets[wk.strftime("%Y-%m-%d")] = {
            "week": wk.strftime("%b %d").replace(" 0", " "),
            "miles": 0.0,
        }

    for a in runs:
        raw_date = a.get("start_date_local") or ""
        try:
            dt = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
        except ValueError:
            continue
        wk_key = monday_of_week(dt.replace(tzinfo=timezone.utc)).strftime("%Y-%m-%d")
        if wk_key in week_buckets:
            week_buckets[wk_key]["miles"] += float(a.get("distance") or 0) / METERS_PER_MILE

    weekly_miles = [
        {"week": v["week"], "miles": round(v["miles"], 1)}
        for v in week_buckets.values()
    ]

    recent_runs = []
    for a in runs[:8]:
        dist_m = float(a.get("distance") or 0)
        miles = round(dist_m / METERS_PER_MILE, 2)
        moving_s = int(a.get("moving_time") or 0)
        raw_date = (a.get("start_date_local") or "")[:10]
        act_id = a.get("id")
        recent_runs.append(
            {
                "id": act_id,
                "url": f"https://intervals.icu/activities/{act_id}" if act_id else None,
                "name": a.get("name") or "Run",
                "date": raw_date,
                "miles": miles,
                "moving_time": format_duration(moving_s),
                "pace_mi": format_pace(moving_s / miles) if miles > 0 and moving_s > 0 else None,
            }
        )

    payload = {
        "cycle": "2027 Training Cycle",
        "source": "Intervals.icu",
        "since": CYCLE_START_ISO,
        "updated_at": now_utc.strftime("%Y-%m-%d"),
        "total_runs": len(runs),
        "total_miles": total_miles,
        "total_km": total_km,
        "longest_miles": longest_miles,
        "avg_pace_mi": avg_pace_mi,
        "weekly_miles": weekly_miles,
        "recent_runs": recent_runs,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {OUTPUT_PATH}: {len(runs)} runs, {total_miles} mi")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
