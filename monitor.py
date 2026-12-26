"""Normalize third-party copies of Tibo's posts and evaluate one polling round.

The historical archive is never a source of evidence for a current decision.
All comparisons are UTC. The browser chooses the display time zone.
"""
import re
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

FEED_URL = "https://codex-reset.com/api/feed?locale=zh"
STATUS_URL = "https://codex-resets.com/api/v1/status"
INTERVAL = timedelta(hours=1)
SOURCE_MAX_AGE = INTERVAL + timedelta(minutes=15)
LOCAL_MAX_AGE = INTERVAL + timedelta(minutes=1)
PLAN_AGE = timedelta(hours=24)
REPORT_AGE = timedelta(hours=6)
MAX_HISTORY = 200
UTC = timezone.utc
VERIFIED_ID = "2136595292728484104"
VERIFIED_EXCERPT = "Second reset landing tomorrow by 4pm PST"
VERIFIED_DEADLINE = datetime(2026, 12, 27, tzinfo=UTC)


def iso(t):
    return t.isoformat(timespec="seconds").replace("+00:00", "Z") if t else None


def parse(value):
    if isinstance(value, str) and len(value) <= 40:
        try:
            t = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if t.tzinfo is not None:
                return t.astimezone(UTC)
        except (ValueError, OverflowError):
            pass
    return None


def mapping(value):
    return value if isinstance(value, dict) else {}


def array(value):
    return value if isinstance(value, list) else []


def classify(text):
    """Classify what a post said then, independently of its validity now."""
    s = " ".join(re.sub(r"https?://\S+", "", text).lower().replace("’", "'").split())
    if re.search(r"\b(banked|redeem\w*|reset (?:cards?|credits?))\b", s):
        return "banked", "提到了可兑换的重置额度，不能据此判断会自动恢复。"
    if re.search(r"\b(?:reset (?:button|password|settings)|password reset|factory reset|reset (?:my|your) (?:phone|mac|pc))\b", s):
        return "other", "涉及按钮或其他操作，未明确宣布额度重置。"
    if re.search(r"\b(?:no (?:more |new |global |usage |additional |planned )*resets?|(?:won't|not|never|can't|no longer|cannot)\b[^.!?]{0,45}\breset\w*|reset\w*\b[^.!?]{0,45}\b(?:cancel\w*|postpon\w*|delay\w*|called off|not happening)|(?:cancel\w*|postpon\w*|delay\w*)\b[^.!?]{0,45}\bresets?)\b", s):
        return "cancel", "发言提及不重置、取消或延期，原安排需要重新核实。"
    if re.search(r"\bback to 100%", s):
        return "hint", "提到了恢复到 100%，需结合上下文核实。"
    if not re.search(r"\bresets?\b|\bresetting\b", s):
        return "other", "未明确提及额度重置。"
    if re.search(r"\b(?:how about|what if|maybe|if|wish|might|hope (?:to|we|i|the)|hoping|consider\w*|should we|could|would|possibly|kidding|jok\w*|yesterday|last week)\b|\?", s):
        return "hint", "语气或上下文不够明确，不能当作重置承诺。"
    if re.search(r"\bresets? (?:is |will be |will )?(?:lands?|landing|coming|tomorrow|today|tonight|by|before|at|in \d+)\b|\b(?:will|we'll|i'll|going to|tomorrow,? we) (?:be )?reset(?:ting)?\b|\btoday is a reset\b|\breset day today\b", s):
        return "plan", "发言提到了未来的重置安排，是否有效还要核对时间和后续更新。"
    if re.search(r"\b(?:limits? (?:have |has |are |were |was |now |been |just )+reset|(?:have|has|we've|i've) (?:just |now )?reset [^.!?]{0,45}\blimits?|reset (?:has |is |was |all |fully |been |now )*(?:landed|done|complete|completed|propagated))\b", s):
        return "reported", "发言称重置已完成，个人账户请以实际用量为准。"
    return "hint", "提到了重置，但没有可核实的具体安排或完成声明。"


def post_from(row, now, archive=False):
    row = mapping(row)
    uid = row.get("id")
    if not isinstance(uid, str) or not re.fullmatch(r"[0-9]{18,20}", uid):
        return None
    url = "https://x.com/thsottiaux/status/" + uid
    if row.get("url") != url:
        return None
    # Reject inferred observation times: X's snowflake encodes creation time.
    epoch_ms = (int(uid) >> 22) + 1288834974657
    at = datetime.fromtimestamp(epoch_ms // 1000, UTC)
    declared = parse(row.get("announced_at" if archive else "at"))
    if not declared or declared.replace(microsecond=0) != at or at > now:
        return None
    text = row.get("summary" if archive else "text")
    if not isinstance(text, str) or not text.strip() or len(text) > 25000:
        return None
    kind, reason = classify(text)
    if archive:
        reason = "第三方归档摘要，内容请以 X 原帖为准。"
    zh = row.get("localized_summary" if archive else "localized_text")
    if row.get("translation_status") != "translated" or not isinstance(zh, str) or len(zh) > 25000:
        zh = ""
    return dict(id=uid, at=iso(at), text=text.strip(), zh=zh, url=url, kind=kind, reason=reason,
                source="archive" if archive else "timeline",
                reply=row.get("is_reply") is True or text.startswith("@"))


def merge(history, updates):
    keyed = {}
    for p in [*history, *updates]:
        if p and (p["source"] == "timeline" or p["id"] not in keyed):
            keyed[p["id"]] = p
    return sorted(keyed.values(), key=lambda p: int(p["id"]), reverse=True)[:MAX_HISTORY]


def load_posts(rows, now):
    """Revalidate all saved URLs, IDs, timestamps, and labels before display."""
    history = []
    for row in array(rows)[:MAX_HISTORY]:
        p = mapping(row)
        if p.get("source") not in ("timeline", "archive"):
            continue
        archive = p.get("source") == "archive"
        history.append(post_from(dict(id=p.get("id"), url=p.get("url"),
                                      at=p.get("at"), announced_at=p.get("at"),
                                      text=p.get("text"), summary=p.get("text"),
                                      translation_status="translated", localized_text=p.get("zh"),
                                      localized_summary=p.get("zh"), is_reply=p.get("reply")), now, archive))
    return merge([], history)


def freshness(at, now, watermark):
    if not at:
        return "缺少可信的来源时间"
    if at > now:
        return "来源时间晚于采集器时间"
    if watermark and at < watermark:
        return "来源返回了更早的数据"
    if now - at >= SOURCE_MAX_AGE:
        return "来源数据已达 75 分钟，无法确认最新情况"
    return ""


def decision(kind, reason, post=None, deadline=None):
    return dict(kind=kind, reason=reason, postId=post["id"] if post else None,
                deadline=iso(deadline))


def deadline_matches(post, deadline):
    """Require an explicit clock and time zone, and independently check the date."""
    if post["id"] == VERIFIED_ID:
        return VERIFIED_EXCERPT in post["text"] and deadline == VERIFIED_DEADLINE
    text = post["text"].lower()
    clock = re.search(r"\b(1[0-2]|[1-9])(?::([0-5][0-9]))?\s*(am|pm)\s*(pst|pdt|pt|utc)\b", text)
    day = re.search(r"\b(today|tomorrow|tonight)\b", text)
    if not clock or not day:
        return False
    try:
        zone = {"pst": timezone(timedelta(hours=-8)), "pdt": timezone(timedelta(hours=-7)),
                "utc": UTC}.get(clock[4]) or ZoneInfo("America/Los_Angeles")
    except ZoneInfoNotFoundError:
        return False
    local_date = parse(post["at"]).astimezone(zone).date() + timedelta(days=day[1] == "tomorrow")
    hour = int(clock[1]) % 12 + 12 * (clock[3] == "pm")
    local = deadline.astimezone(zone)
    return (local.date(), local.hour, local.minute, local.second) == (local_date, hour, int(clock[2] or 0), 0)


def choose(now, timeline, tweets, signal, data):
    """Only this round's verified main timeline may nominate an announcement."""
    cutoff = now - PLAN_AGE
    # Include every follow-up between an extended, verified window and now,
    # even if an intervening cancellation is more than 24 hours old.
    if now < VERIFIED_DEADLINE:
        for p in timeline:
            if p["id"] == VERIFIED_ID:
                cutoff = min(cutoff, parse(p["at"]) - timedelta(seconds=1))
    recent = [p for p in timeline if parse(p["at"]) > cutoff]
    for p in recent:
        kind = p["kind"]
        if kind in ("hint", "other", "banked"):
            # An ambiguous completion must not leave an older plan active.
            if re.search(r"\b(?:back to 100%|all done|it'?s done|fully propagated|called off|cancel(?:l)?ed|postponed|delayed|scratch that|not happening)", p["text"].lower()):
                return decision("pending", "有后续进展，尚未核实重置是否完成。")
            continue
        if kind == "cancel":
            return decision("pending", "有取消或延期相关发言，暂不能沿用之前的预告。", p)
        row = tweets.get(p["id"])
        if not row:
            return decision("pending", "有更新的相关回复，需等待进一步核实。")
        if kind == "reported":
            if now - parse(p["at"]) < REPORT_AGE:
                return decision("reported", "Tibo 发文称重置已完成，个人额度以账户显示为准。", p)
            return decision("none", "此前的完成声明已归档，暂未发现新的有效预告。")
        schedule = mapping(data.get("scheduled_reset"))
        source = mapping(schedule.get("source"))
        deadline = parse(schedule.get("scheduled_for"))
        latest = mapping(data.get("latest_reset"))
        last_update = parse(latest.get("announced_at"))
        if last_update and last_update > parse(p["at"]) and latest.get("id") != p["id"]:
            return decision("pending", "日程来源已有后续更新，等待核实最新发言。")
        if p["id"] != VERIFIED_ID and now - parse(p["at"]) >= PLAN_AGE:
            return decision("none", "此前预告已归档，暂未发现新的有效预告。")
        if (signal.get("active") is not True or signal.get("tweet_id") != p["id"]
                or signal.get("url") != p["url"] or signal.get("kind") != "signal"
                or row.get("kind") != "signal" or row.get("reset_verification_status") in ("expired", "cancelled")):
            return decision("pending", "未核实到仍然有效的重置预告。")
        if (schedule.get("id") != p["id"] or schedule.get("status") != "scheduled"
                or schedule.get("reset_type") != "regular" or source.get("author") != "thsottiaux"
                or source.get("url") != p["url"] or source.get("type") != "x_post"
                or parse(schedule.get("announced_at")) != parse(p["at"])
                or not deadline or not deadline_matches(p, deadline)
                or not isinstance(schedule.get("text"), str)
                or not deadline_matches(dict(p, text=schedule["text"]), deadline)):
            return decision("pending", "发言与预告日程未能相互印证，暂不显示重置时间。")
        if deadline <= now:
            return decision("pending", "预告时间已过，尚未核实重置结果。")
        return decision("scheduled", "两个公开来源指向同一条限时预告，实际到账请以账户为准。", p, deadline)
    if any(p["kind"] == "hint" for p in recent):
        return decision("pending", "近期提到了重置，但没有核实到明确有效的安排。")
    return decision("none", "近 24 小时内未发现有效的重置预告。")


class Round:
    """One immutable pair of upstream responses, with freshness rechecked on read."""

    def __init__(self, feed, status, now, watermarks, started_at=None):
        feed, status = mapping(feed), mapping(status)
        meta = mapping(status.get("meta"))
        self.feed_at, self.status_at = parse(feed.get("fetched_at")), parse(meta.get("generated_at"))
        self.signal, self.data = mapping(feed.get("signal")), mapping(status.get("data"))
        self.newest = parse(feed.get("newest_post_at"))
        self.checked = now
        self.started = started_at or now
        self.feed_err = self.status_err = ""
        self.tweets, self.timeline, self.archive = {}, [], []
        if not status:
            self.status_err = "无法读取预告日程"
        elif ("scheduled_reset" not in self.data
              or not isinstance(self.data["scheduled_reset"], (dict, type(None)))
              or status.get("stale") or meta.get("stale")
              or status.get("error") or meta.get("error")):
            self.status_err = "预告日程不完整或已过期"
        else:
            self.status_err = freshness(self.status_at, now, watermarks.get("status"))
        if not feed:
            self.feed_err = "无法读取最新发言"
            return
        if mapping(feed.get("profile")).get("handle") != "thsottiaux" or feed.get("source_scope") != "timeline":
            self.feed_err = "无法核实发言账户或来源范围"
            return
        for row in array(feed.get("events")):
            if mapping(row).get("source") in ("archive", "live"):
                self.archive.append(post_from(row, now, archive=True))
        for group in ("tweets", "radar_context"):
            for row in array(feed.get(group)):
                p = post_from(row, now)
                if not p:
                    self.feed_err = "存在无法核实作者或时间的发言"
                    continue
                if group == "tweets":
                    self.tweets[p["id"]] = row
                self.timeline.append(p)
        self.timeline = merge([], self.timeline)
        if feed.get("stale") is not False or feed.get("error"):
            self.feed_err = "来源未确认数据为最新"
        elif not self.tweets or not self.timeline or not self.newest or not self.feed_at:
            self.feed_err = "发言数据不完整"
        elif self.newest.replace(microsecond=0) != parse(self.timeline[0]["at"]) or self.newest > self.feed_at:
            self.feed_err = "最新发言时间与来源不一致"
        elif watermarks.get("newest") and self.newest < watermarks["newest"]:
            self.feed_err = "最新发言时间发生回退"
        elif not self.feed_err:
            self.feed_err = freshness(self.feed_at, now, watermarks.get("feed"))

    def state(self, now):
        a = self.feed_err or freshness(self.feed_at, now, None)
        b = self.status_err or freshness(self.status_at, now, None)
        if now < self.checked or now < self.started or now - self.started >= LOCAL_MAX_AGE:
            a = b = "采集结果已失效"
        issue = a or b
        expires = None
        if issue:
            result = decision("unknown", issue + "，历史发言仅供参考。")
        else:
            expires = min(self.started + LOCAL_MAX_AGE,
                          self.feed_at + SOURCE_MAX_AGE,
                          self.status_at + SOURCE_MAX_AGE)
            result = choose(now, self.timeline, self.tweets, self.signal, self.data)
        return dict(feedAt=iso(self.feed_at), statusAt=iso(self.status_at), expiresAt=iso(expires),
                    feedOk=not a, statusOk=not b, feedReason=a, statusReason=b,
                    reason=issue, decision=result)
