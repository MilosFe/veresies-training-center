"""Convert the Stress Reset document (as plain text) into content blocks.

Usage:
    pandoc STRESS_RESET.docx -t plain --wrap=none -o stress_reset.txt
    python3 scripts/convert-stress-reset.py stress_reset.txt \
        src/content/stress-reset.generated.json

Activity 1 is written by hand in src/content/stress-reset.ts; this script
produces Activities 2 to 15. It is a best-effort conversion: headings, lists,
media and homework are recognised by simple rules, so review the result after
the source document changes.
"""
import json
import re
import sys

src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding="utf-8").read().split("\n")

STARTS = [
    (2, r"^Activity 2 BODY MAP"),
    (3, r"^ACTIVITY 3: CONTEXT MAP"),
    (4, r"^ACTIVITY 4 — ME AND MY STRESS"),
    (5, r"^ACTIVITY 5 — THE ROOT MAP"),
    (6, r"^ACTIVITY 6\s*$"),
    (7, r"^ACTIVITY 7 ACTIVITY 7"),
    (8, r"^\s*ACTIVITY 8\s*$"),
    (9, r"^RECOGNIZE YOUR THINKING PATTERNS"),
    (10, r"^ACTIVITY 10 CHANGE THE MEANING"),
    (11, r"^ACTIVITY 11 EMOTION MAP"),
    (12, r"^ACTIVITY 12 IMPULSE MAP"),
    (13, r"^ACTIVITY 13 EXTERNAL"),
    (14, r"^ACTIVITY 14 INTERNAL"),
    (15, r"^\s*Activity 15 ANTI-STRESS"),
]
# Where each interactive tool goes: after the first block whose text matches.
TOOLS = {
    2: ("body-map", r"create your body map"),
    3: ("context-map", r"create your context map"),
    5: ("root-map", r"create your root map"),
    7: ("list-of-changes", None),
    8: ("response-map", None),
    10: ("response-map-reframe", None),
}
TYPOS = {
    "sumarize": "summarize", "strugling": "struggling", "restlesness": "restlessness",
    "saddness": "sadness", "emergy": "energy", " yor ": " your ", "withour": "without",
    "pay attention on": "pay attention to", "HOME WORK": "HOMEWORK",
}

body_start = next(i for i, l in enumerate(lines) if re.match(STARTS[0][1], l))
idx = []
for n, pat in STARTS:
    i = next(i for i in range(body_start, len(lines)) if re.match(pat, lines[i]))
    idx.append((n, i))
idx.append((None, len(lines)))


def clean(t):
    t = re.sub(r"[Ѐ-ӿ].*$", "", t, flags=re.M)  # stray author notes
    for a, b in TYPOS.items():
        t = t.replace(a, b)
    t = re.sub(r"(?<=[a-z\)”\"’])\s*\.(?=[A-Z])", ". ", t)
    t = re.sub(r"(?<=[a-z]),(?=[A-Za-z])", ", ", t)
    t = re.sub(r"_{3,}", "", t)
    t = re.sub(r"[ \t]+", " ", t)
    return "\n".join(s.strip() for s in t.split("\n")).strip()


def sentence_case(t):
    letters = [c for c in t if c.isalpha()]
    if letters and sum(c.isupper() for c in letters) / len(letters) > 0.7:
        t = t.lower()
        t = re.sub(r"(^|[.!?:—] +)([a-z])", lambda m: m.group(1) + m.group(2).upper(), t)
        t = re.sub(r"\bi\b", "I", t)
    return t[:1].upper() + t[1:]


def is_heading(t):
    if "\n" in t or len(t) > 80 or t.endswith((".", ",", ";", "…")):
        return False
    letters = [c for c in t if c.isalpha()]
    if not letters:
        return False
    if sum(c.isupper() for c in letters) / len(letters) > 0.7:
        return True
    if re.match(r"^(Stage|Step|Part|Section) ?\d", t):
        return True
    words = [w for w in re.findall(r"[A-Za-z’']+", t)]
    caps = sum(w[0].isupper() for w in words)
    return len(words) <= 8 and caps / len(words) >= 0.7 and len(words) >= 2


def paragraphs(chunk):
    paras, cur = [], []
    for l in chunk:
        if l.strip() == "":
            if cur:
                paras.append(cur)
                cur = []
        else:
            cur.append(l)
    if cur:
        paras.append(cur)
    return paras


def convert(n, chunk):
    blocks, text, needs, hw, further = [], None, None, None, None
    practice_done = False
    pending_heading = None

    def flush_text():
        nonlocal text
        if text and (text.get("body") or text.get("heading")):
            if not text.get("body"):
                text["body"] = ""
            blocks.append(text)
        text = None

    def add_text(body, heading=None):
        nonlocal text, pending_heading
        if heading or text is None:
            flush_text()
            text = {"type": "text", "body": ""}
            h = heading or pending_heading
            if h:
                text["heading"] = h
            pending_heading = None
        if body:
            text["body"] = (text["body"] + "\n\n" + body).strip()

    for raw in paragraphs(chunk[1:]):  # first paragraph is the activity title
        is_list = raw[0].startswith("-   ")
        if is_list:
            items, cur = [], ""
            for l in raw:
                if l.startswith("-   "):
                    if cur:
                        items.append(cur)
                    cur = l[4:]
                else:
                    cur += " " + l.strip()
            items.append(cur)
            items = [clean(i).replace("\n", " ") for i in items if clean(i)]
            if not items:
                continue
            if further is not None:
                further["items"] += items
            elif hw is not None:
                hw["body"] += "\n" + "\n".join("• " + i for i in items)
            elif needs is not None:
                needs["items"] += items
            elif blocks and blocks[-1]["type"] == "list" and text is None:
                blocks[-1]["items"] += items
            else:
                heading = None
                if text is not None and not text.get("body") and text.get("heading"):
                    heading, text = text["heading"], None
                else:
                    flush_text()
                b = {"type": "list", "items": items}
                if heading:
                    b["heading"] = heading
                blocks.append(b)
            continue

        t = clean("\n".join(raw))
        if not t:
            continue
        needs = None if needs is not None and needs["items"] else needs
        one = t.replace("\n", " ")

        if t == "[]":
            if n >= 3 and not practice_done:
                flush_text()
                blocks.append({"type": "practice", "title": "Start with a short grounding practice."})
                practice_done = True
            continue
        if re.match(r"^UNLOCK ACTIVITY", one):
            continue
        if re.match(r"^Want to Take This Further", one, re.I):
            flush_text()
            hw = None
            further = {"type": "list", "heading": "Want to take this further?", "items": []}
            continue
        if further is not None:
            m = re.match(r"^(.*?)\s*EXPLORE (.+?)\s*→\s*$", one)
            if m:
                item = m.group(1).strip() or (m.group(2).title() + ".")
                further["items"].append(item)
            continue
        if re.search(r"you will need:?\s*$", one, re.I):
            flush_text()
            hw = None
            needs = {"type": "needs", "items": []}
            blocks.append(needs)
            continue
        m = re.match(r"^(?:YOUR )?HOME ?WORK\b", one, re.I)
        if m:
            flush_text()
            rest = re.sub(r"^(?:YOUR )?HOME ?WORK\b\s*\d*\s*[—:\-]*\s*", "", t, flags=re.I)
            hw = {"type": "homework", "body": sentence_case(rest) if "\n" not in rest and is_heading(rest) else rest}
            blocks.append(hw)
            continue
        if one.upper().startswith("AUDIO:"):
            flush_text()
            hw = None
            blocks.append({"type": "audio", "title": "Guided exercise", "transcript": one[6:].strip()})
            continue
        if "\n" not in t and len(t) < 100 and re.search(r"\b(video|audio)\b", t, re.I):
            kind = "audio" if re.search(r"\baudio\b", t, re.I) else "video"
            title = re.sub(r"\b(video|audio|interactive tool|mouse|awareness)\b|/|^\d+\s+", "", t, flags=re.I)
            title = sentence_case(clean(title).strip(" :—-")) or "Video"
            flush_text()
            hw = None
            b = {"type": kind, "title": title}
            if kind == "video":
                b["ready"] = False
            blocks.append(b)
            continue
        if re.match(r"^Let’s summarize:?$", one, re.I):
            flush_text()
            hw = None
            pending_heading = "Let’s summarize"
            continue
        if hw is not None:
            hw["body"] = (hw["body"] + "\n\n" + t).strip()
            continue
        if is_heading(t):
            flush_text()
            text = {"type": "text", "heading": sentence_case(t.rstrip(":")), "body": ""}
            continue
        first, _, rest = t.partition("\n")
        if rest and is_heading(first):
            add_text(rest, heading=sentence_case(first.rstrip(":")))
        else:
            add_text(t)

    flush_text()
    blocks = [b for b in blocks if not (b["type"] == "needs" and not b["items"])]
    if further and further["items"]:
        blocks.append(further)

    if n in TOOLS:
        tool, marker = TOOLS[n]
        at = None
        if marker:
            for i, b in enumerate(blocks):
                label = (b.get("title") or b.get("heading") or "").lower()
                if re.search(marker, label):
                    at = i + 1
                    break
        if at is None:
            at = next((i for i, b in enumerate(blocks) if b["type"] == "homework"), len(blocks))
        blocks.insert(at, {"type": "tool", "tool": tool})
    return blocks


result = {}
for (n, start), (_, end) in zip(idx, idx[1:]):
    result[str(n)] = convert(n, lines[start:end])

json.dump(result, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for n, blocks in result.items():
    kinds = {}
    for b in blocks:
        kinds[b["type"]] = kinds.get(b["type"], 0) + 1
    print(n, len(blocks), kinds)
