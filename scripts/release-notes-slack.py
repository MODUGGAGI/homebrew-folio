#!/usr/bin/env python3
"""Writes the Slack message for one release from folio's ReleaseNotes.swift.

Usage: scripts/release-notes-slack.py <ReleaseNotes.swift> <version> <release url> <out.json>

This repository's Actions logs are public and the notes are not, so this prints no part of the notes, even on
failure. It only reads the file as text and never runs folio's code.
"""
import json
import re
import sys

ENTRY = re.compile(r'ReleaseNote\(\s*version:\s*"([^"\\]+)"\s*,\s*date:\s*"([^"\\]*)"')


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


def read_list(text, label):
    """Reads `label: [ "...", "...", ]` from text, or returns [] when the entry has no such list."""
    m = re.search(r"\b" + label + r":\s*\[", text)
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
        elif ch == '"':
            value, i = read_string(text, i)
            items.append(value)
        elif ch == "]":
            return items
        else:
            raise NotesError(f"unexpected text in {label}")
    raise NotesError(f"unterminated {label}")


def find_entry(source, version):
    matches = list(ENTRY.finditer(source))
    for n, m in enumerate(matches):
        if m.group(1) != version:
            continue
        end = matches[n + 1].start() if n + 1 < len(matches) else len(source)
        body = source[m.end():end]
        # The last entry runs to the end of the file: stop at the close of its own call.
        close = re.search(r"\]\s*\)\s*,?\s*\n", body)
        if n + 1 == len(matches) and close:
            body = body[: close.end()]
        return m.group(2), read_list(body, "features"), read_list(body, "fixes")
    raise NotesError(f"no entry for {version}")


def slack_escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def message(version, date, features, fixes, url):
    lines = [f"*Folio {slack_escape(version)} 업데이트*" + (f" ({slack_escape(date)})" if date else "")]
    if features:
        lines += ["", "*새로 할 수 있는 것*"] + [f"• {slack_escape(f)}" for f in features]
    if fixes:
        lines += ["", "*고친 것*"] + [f"• {slack_escape(f)}" for f in fixes]
    if url:
        lines += ["", f"<{url}|릴리스 페이지>"]
    return "\n".join(lines)


def main(argv):
    if len(argv) != 5:
        print(__doc__.strip().splitlines()[2], file=sys.stderr)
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
    except OSError:
        print(f"Cannot read {path}", file=sys.stderr)
        return 1
    except NotesError as e:
        print(f"ReleaseNotes.swift: {e}", file=sys.stderr)
        return 1
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"text": message(version, date, features, fixes, url)}, f, ensure_ascii=False)
    print(f"Wrote the message for {version}: {len(features)} features, {len(fixes)} fixes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
