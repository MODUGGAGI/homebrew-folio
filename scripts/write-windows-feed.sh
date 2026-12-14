#!/bin/bash
# Writes the Windows app's update feed (Tauri's updater JSON): the version, the installer on this version's release
# (windows-v<version>) and its signature. Usage: scripts/write-windows-feed.sh <version> <signature> [notes]
set -euo pipefail
version="$1"
signature="$2"
notes="${3:-}"
[ -n "$notes" ] || notes="새 기능과 고친 점은 업데이트한 뒤 Folio에서 볼 수 있어요."
url="https://github.com/MODUGGAGI/homebrew-folio/releases/download/windows-v$version/Folio-Setup.exe"
jq -n --arg v "$version" --arg s "$signature" --arg n "$notes" --arg u "$url" --arg d "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '{
  version: $v,
  notes: $n,
  pub_date: $d,
  platforms: { "windows-x86_64": { signature: $s, url: $u } }
}'
