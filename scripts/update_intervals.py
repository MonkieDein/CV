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
# Starts Jan 1, 2026 to include all 2026 & 2027 training runs
CYCLE_START_ISO = "2026-01-01"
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


def month_label(ym_key: str) -> str:
    dt = datetime.strptime(ym_key, "%Y-%m")
    return dt.strftime("%b %y")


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

    hr_weighted_sum = 0.0
    hr_weight_total = 0.0
    for a in runs:
        hr = a.get("average_heartrate")
        dur = float(a.get("moving_time") or 0)
        if hr is not None and float(hr) > 0 and dur > 0:
            hr_weighted_sum += float(hr) * dur
            hr_weight_total += dur
    avg_hr = int(round(hr_weighted_sum / hr_weight_total)) if hr_weight_total > 0 else None

    # Build monthly mileage, average pace, and average heart rate (oldest -> newest, up to 12 months)
    month_buckets = {}
    for a in runs:
        raw_date = (a.get("start_date_local") or "")[:7]
        if len(raw_date) != 7:
            continue
        b = month_buckets.setdefault(
            raw_date,
            {"meters": 0.0, "moving_sec": 0, "runs": 0, "hr_sum": 0.0, "hr_weight": 0.0},
        )
        dist_m = float(a.get("distance") or 0)
        moving_s = int(a.get("moving_time") or 0)
        hr = a.get("average_heartrate")
        b["meters"] += dist_m
        b["moving_sec"] += moving_s
        b["runs"] += 1
        if hr is not None and float(hr) > 0 and moving_s > 0:
            b["hr_sum"] += float(hr) * moving_s
            b["hr_weight"] += moving_s

    monthly_stats = []
    for ym in sorted(month_buckets.keys())[-12:]:
        b = month_buckets[ym]
        miles = b["meters"] / METERS_PER_MILE
        pace_sec = int(round(b["moving_sec"] / miles)) if miles > 0 and b["moving_sec"] > 0 else None
        m_hr = int(round(b["hr_sum"] / b["hr_weight"])) if b["hr_weight"] > 0 else None
        monthly_stats.append(
            {
                "key": ym,
                "month": month_label(ym),
                "runs": b["runs"],
                "miles": round(miles, 1),
                "pace_sec": pace_sec,
                "pace_mi": format_pace(pace_sec) if pace_sec else None,
                "avg_hr": m_hr,
            }
        )

    recent_runs = []
    for a in runs[:8]:
        dist_m = float(a.get("distance") or 0)
        miles = round(dist_m / METERS_PER_MILE, 2)
        moving_s = int(a.get("moving_time") or 0)
        raw_date = (a.get("start_date_local") or "")[:10]
        act_id = a.get("id")
        hr = a.get("average_heartrate")
        recent_runs.append(
            {
                "id": act_id,
                "url": f"https://intervals.icu/activities/{act_id}" if act_id else None,
                "name": a.get("name") or "Run",
                "date": raw_date,
                "miles": miles,
                "moving_time": format_duration(moving_s),
                "pace_mi": format_pace(moving_s / miles) if miles > 0 and moving_s > 0 else None,
                "avg_hr": int(round(float(hr))) if hr is not None and float(hr) > 0 else None,
            }
        )

    payload = {
        "cycle": "2026–2027 Training Log",
        "source": "Intervals.icu",
        "since": CYCLE_START_ISO,
        "updated_at": now_utc.strftime("%Y-%m-%d"),
        "total_runs": len(runs),
        "total_miles": total_miles,
        "total_km": total_km,
        "longest_miles": longest_miles,
        "avg_pace_mi": avg_pace_mi,
        "avg_hr": avg_hr,
        "monthly_stats": monthly_stats,
        "recent_runs": recent_runs,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {OUTPUT_PATH}: {len(runs)} runs, {total_miles} mi, {len(monthly_stats)} months")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
