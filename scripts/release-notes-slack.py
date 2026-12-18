#!/usr/bin/env python3
"""Writes the Slack message for one release from folio's release notes: the Mac app's ReleaseNotes.swift, or the
Windows app's releaseNotes.ts, which keeps the same entries (version, date, features, fixes) in an object each.

Usage: scripts/release-notes-slack.py <ReleaseNotes.swift | releaseNotes.ts> <version> <release url> <out.json>

This repository's Actions logs are public and the notes are not, so this prints no part of the notes, even on
failure. It only reads the file as text and never runs folio's code.
"""
import json
import re
import sys

# Swift's `ReleaseNote(version: "…", date: "…"` and TypeScript's `{ version: "…", date: "…"`.
ENTRY = re.compile(r'\bversion:\s*"([^"\\]+)"\s*,\s*date:\s*"([^"\\]*)"')


class NotesError(Exception):
    pass


def read_string(text, i):
    """Reads the Swift string literal that starts at text[i] == '"'. Returns (value, index after it)."""
    out = []
    i += 1
    while i < len(text):
        ch = text[i]
        if ch == '"':
            return "".join(out), i + 1
        if ch == "\n":
            break
        if ch == "\\":
            nxt = text[i + 1] if i + 1 < len(text) else ""
            if nxt in ('"', "\\"):
                out.append(nxt)
            elif nxt == "n":
                out.append(" ")
            else:
                raise NotesError("unsupported escape in a string")
            i += 2
            continue
        out.append(ch)
        i += 1
    raise NotesError("unterminated string")


def code_mask(text):
    """Returns text of the same length with comments and string contents blanked, so a search finds only code."""
    out = list(text)
    i = 0
    while i < len(text):
        if text.startswith("//", i):
            end = text.find("\n", i)
            end = len(text) if end < 0 else end
            out[i:end] = " " * (end - i)
            i = end
        elif text.startswith("/*", i):
            end = text.find("*/", i + 2)
            end = len(text) if end < 0 else end + 2
            out[i:end] = [c if c == "\n" else " " for c in text[i:end]]
            i = end
        elif text[i] == '"':
            j = i + 1
            while j < len(text) and text[j] not in '"\n':
                j += 2 if text[j] == "\\" else 1
            out[i + 1:j] = " " * (min(j, len(text)) - i - 1)
            i = j + 1
        else:
            i += 1
    return "".join(out)


def read_list(text, label):
    """Reads `label: [ "...", "...", ]` from text, or returns [] when the entry has no such list.

    The label is looked up in code only, so a commented-out list never stands in for the real one."""
    m = re.search(r"\b" + label + r":\s*\[", code_mask(text))
    if not m:
        return []
    items = []
    i = m.end()
    while i < len(text):
        ch = text[i]
        if ch in " \t\r\n,":
            i += 1
        elif text.startswith("//", i):
            i = text.find("\n", i)
            if i < 0:
                break
        elif text.startswith("/*", i):
            i = text.find("*/", i + 2)
            if i < 0:
                break
            i += 2
        elif ch == '"':
            value, i = read_string(text, i)
            items.append(value)
        elif ch == "]":
            return items
        else:
            raise NotesError(f"unexpected text in {label}")
    raise NotesError(f"unterminated {label}")


def find_entry(source, version):
    mask = code_mask(source)
    # An entry counts only where it is code, not text in a comment or a string.
    matches = [m for m in ENTRY.finditer(source) if mask.startswith("version:", m.start())]
    for n, m in enumerate(matches):
        if m.group(1) != version:
            continue
        end = matches[n + 1].start() if n + 1 < len(matches) else len(source)
        body = source[m.end():end]
        # The last entry runs to the end of the file: stop at the close of its own call (Swift) or object (TypeScript).
        close = re.search(r"\]\s*\)\s*,?\s*\n|\n\s*\}\s*,?\s*\n", code_mask(body))
        if n + 1 == len(matches) and close:
            body = body[: close.end()]
        return m.group(2), read_list(body, "features"), read_list(body, "fixes")
    raise NotesError(f"no entry for {version}")


def slack_escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


SECTION_LIMIT = 3000  # Slack's limit on a section's text.


def bullet_sections(items):
    """The items as • lines, in as many section blocks as Slack's text limit needs."""
    blocks, lines, size = [], [], 0
    for item in items:
        line = f"• {slack_escape(item)}"
        if len(line) > SECTION_LIMIT:
            raise NotesError("an item is longer than Slack allows")
        if lines and size + 1 + len(line) > SECTION_LIMIT:
            blocks.append({"type": "section", "text": {"type": "mrkdwn", "text": "\n".join(lines)}})
            lines, size = [], 0
        size += len(line) + (1 if lines else 0)
        lines.append(line)
    if lines:
        blocks.append({"type": "section", "text": {"type": "mrkdwn", "text": "\n".join(lines)}})
    return blocks


def fallback_text(app, version, date, features, fixes, url):
    """The plain message, for notifications and for apps that do not draw blocks."""
    lines = [f"*{app} {slack_escape(version)} 업데이트*" + (f" ({slack_escape(date)})" if date else "")]
    if features:
        lines += ["", "*새로 할 수 있는 것*"] + [f"• {slack_escape(f)}" for f in features]
    if fixes:
        lines += ["", "*고친 것*"] + [f"• {slack_escape(f)}" for f in fixes]
    if url:
        lines += ["", f"<{url}|릴리스 페이지>"]
    return "\n".join(lines)


def payload(app, version, date, features, fixes, url):
    blocks = [{"type": "header", "text": {"type": "plain_text", "text": f"{app} {version} 업데이트", "emoji": True}}]
    if date:
        blocks.append({"type": "context", "elements": [{"type": "mrkdwn", "text": f"{slack_escape(date)} 출시"}]})
    for title, items in (("✨ 새로 할 수 있는 것", features), ("🛠 고친 것", fixes)):
        if not items:
            continue
        blocks.append({"type": "divider"})
        blocks.append({"type": "section", "text": {"type": "mrkdwn", "text": f"*{title}*"}})
        blocks += bullet_sections(items)
    if url:
        blocks.append({"type": "divider"})
        blocks.append({"type": "actions", "elements": [{
            "type": "button",
            "text": {"type": "plain_text", "text": "릴리스 페이지", "emoji": True},
            "url": url,
            "action_id": "release_page",
        }]})
    if len(blocks) > 50:
        raise NotesError("too many blocks for one Slack message")
    return {"text": fallback_text(app, version, date, features, fixes, url), "blocks": blocks}


def main(argv):
    if len(argv) != 5:
        print(__doc__.strip().splitlines()[3], file=sys.stderr)
        return 2
    path, version, url, out = argv[1:]
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
        print(f"Bad version: {version}", file=sys.stderr)
        return 2
    if url and not url.startswith("https://github.com/MODUGGAGI/homebrew-folio/releases/"):
        print("Bad release url", file=sys.stderr)
        return 2
    try:
        with open(path, encoding="utf-8") as f:
            source = f.read()
        date, features, fixes = find_entry(source, version)
        if not features and not fixes:
            raise NotesError(f"entry for {version} has no features or fixes")
        # The releases' own titles: "Folio 2.3.0" and "Folio for Windows 1.0.3".
        message = payload("Folio for Windows" if path.endswith(".ts") else "Folio", version, date, features, fixes, url)
    except OSError:
        print(f"Cannot read {path}", file=sys.stderr)
        return 1
    except NotesError as e:
        print(f"The release notes: {e}", file=sys.stderr)
        return 1
    with open(out, "w", encoding="utf-8") as f:
        json.dump(message, f, ensure_ascii=False)
    print(f"Wrote the message for {version}: {len(features)} features, {len(fixes)} fixes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
