#!/bin/bash
# Writes the Windows app's update feed (Tauri's updater JSON): the version, the installer on this tag's release and
# its signature. Usage: scripts/write-windows-feed.sh <version> <signature>
set -euo pipefail
version="$1"
signature="$2"
url="https://github.com/MODUGGAGI/homebrew-folio/releases/download/v$version/Folio-Setup.exe"
jq -n --arg v "$version" --arg s "$signature" --arg u "$url" --arg d "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '{
  version: $v,
  notes: "새 기능과 고친 점은 업데이트한 뒤 Folio에서 볼 수 있어요.",
  pub_date: $d,
  platforms: { "windows-x86_64": { signature: $s, url: $u } }
}'
