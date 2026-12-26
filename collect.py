"""One public, hourly read. The calling workflow owns Git persistence."""
import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path

from monitor import (FEED_URL, STATUS_URL, INTERVAL, UTC, Round, iso,
                     load_posts, mapping, merge, parse)

def utcnow():
    return datetime.now(UTC)


def user_agent():
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+", repo):
        raise ValueError("Missing GitHub repository slug")
    return f"ResetRadar/1.0 (+https://github.com/{repo})"


def retry_time(value, now):
    try:
        if value.isdecimal():
            return now + timedelta(seconds=int(value))
        return parsedate_to_datetime(value).astimezone(UTC)
    except (ValueError, TypeError, OverflowError):
        return now + INTERVAL


def download(url):
    """Hardcoded anonymous HTTPS GETs. No cookies, redirects, or curl config."""
    try:
        result = subprocess.run(
            ["/usr/bin/curl", "-q", "--silent", "--proto", "=https", "--connect-timeout", "5",
             "--max-time", "11", "--max-filesize", "2097152", "--user-agent", user_agent(),
             "--header", "Accept: application/json", "--write-out", "\\n%{http_code}:%header{retry-after}", url],
            capture_output=True, timeout=13, check=True)
        body, _, info = result.stdout.rpartition(b"\n")
        code, _, retry = info.decode("ascii").partition(":")
        if code == "429" or (code == "503" and retry):
            return {}, retry_time(retry.strip(), utcnow())
        if code == "200":
            data = json.loads(body.decode("utf-8"))
            # Reject invalid Unicode from an upstream before persisting or serving it.
            json.dumps(data, ensure_ascii=False).encode("utf-8")
            return mapping(data), None
    except (OSError, subprocess.SubprocessError, ValueError, RecursionError):
        pass
    return {}, None


SCHEMA = "reset-radar-v1"


def next_slot(now, allowed):
    slot = now.replace(minute=17, second=0, microsecond=0)
    while slot <= now or slot < allowed:
        slot += INTERVAL
    return slot


def collect(output, fetch=download, clock=utcnow):
    old = {}
    if output.exists():
        old = json.loads(output.read_text(encoding="utf-8"))
        if old.get("schema") != SCHEMA or not isinstance(old.get("posts"), list):
            raise ValueError("Refusing to overwrite unrecognized data")
        now = clock()
        last = parse(old.get("checkedAt"))
        if last and last > now:
            raise ValueError("Clock earlier than prior capture")
        if (parse(old.get("allowedAt")) or now) > now:
            print("No new request during upstream cooldown")
            return
        # Scheduled jobs can be delayed or retried. Deduplicate by UTC hour.
        if last and last.replace(minute=0, second=0, microsecond=0) == now.replace(minute=0, second=0, microsecond=0):
            print("This UTC hour already has a capture")
            return
    started = clock()
    watermarks = {k: parse(mapping(old.get("watermarks")).get(k))
                  for k in ("feed", "newest", "status")}
    allowed = started + timedelta(seconds=60)
    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            (feed, retry_a), (status, retry_b) = pool.map(fetch, [FEED_URL, STATUS_URL])
        allowed = max(allowed, retry_a or allowed, retry_b or allowed)
        result = Round(feed, status, clock(), watermarks, started_at=started)
        if retry_a:
            result.feed_err = "发言来源暂时限流"
        if retry_b:
            result.status_err = "日程来源暂时限流"
        state = result.state(clock())
    except Exception as error:
        print("Upstream capture failed:", type(error).__name__)
        result = Round({}, {}, clock(), watermarks, started_at=started)
        state = result.state(clock())
    success = parse(old.get("lastSuccessAt"))
    if state["feedOk"]:
        watermarks.update(feed=result.feed_at, newest=result.newest)
    if state["statusOk"]:
        watermarks.update(status=result.status_at)
    if state["feedOk"] and state["statusOk"]:
        success = result.checked
    history = load_posts(old.get("posts"), started)
    state.update(schema=SCHEMA, source="https://codex-reset.com/", now=iso(clock()),
                 nextCheckAt=iso(next_slot(clock(), allowed)), checkedAt=iso(result.checked),
                 lastSuccessAt=iso(success), posts=merge(history, result.archive + result.timeline),
                 watermarks={k: iso(v) for k, v in watermarks.items()}, allowedAt=allowed.isoformat())
    output.write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(state["checkedAt"], state["decision"]["kind"], "history:", len(state["posts"]))


if __name__ == "__main__":
    if os.environ.get("GITHUB_ACTIONS") != "true":
        raise SystemExit("Only run inside the authorized workflow")
    collect(Path(os.environ["RUNNER_TEMP"]) / "snapshot.json")
