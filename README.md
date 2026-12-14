# homebrew-folio

Folio 설치용 Homebrew tap입니다.

```bash
brew tap moduggagi/folio
brew trust moduggagi/folio
brew install --cask folio
```

직접 받기: [Folio.zip](https://github.com/MODUGGAGI/homebrew-folio/releases/latest/download/Folio.zip), Windows는 [Folio-Setup.exe](https://github.com/MODUGGAGI/homebrew-folio/releases/download/windows-latest/Folio-Setup.exe)

## 릴리스

`MODUGGAGI/folio`의 `main`에 새 `VERSION`이 합쳐지면 그 저장소의 workflow가 태그를 만들고 이 저장소의 `release` workflow를 시작합니다. 손으로는 `MODUGGAGI/folio`에서 `scripts/release.sh 1.2.0`을 실행합니다. 전체 흐름은 `MODUGGAGI/folio`의 `RELEASING.md`에 있습니다. 이 저장소의 `release` workflow가 빌드, Developer ID 서명, 공증, staple, Release 업로드, `Casks/folio.rb` 갱신을 합니다.

PR을 올리면 `check` workflow가 릴리스 스크립트의 문법과 appcast, cask 형식을 검사합니다.

`build` job만 folio 코드를 실행하고 서명 비밀값을 받지 않습니다. `sign` job은 이 저장소의 스크립트만 실행합니다.

`Folio.dmg`를 열었을 때의 창 모양(배경, 아이콘 위치, 창 크기)은 `dmg/`에 있습니다. 배경은 `dmg/background.svg`를 고친 뒤 `swift render-background.swift`로, 그다음 `dmg/make-template.sh`로 `dmg/template.dmg`를 다시 만들고 결과 파일을 커밋합니다. 아이콘 위치와 창 크기도 `dmg/make-template.sh`에서 고칩니다.

사용 기록은 PostHog 프로젝트 하나로 갑니다. 서명 스크립트는 접미사 없는 정식 릴리스에만 `FolioPostHogEnvironment`를 `production`으로 넣고, 시험 릴리스(`1.2.0-test1`)에는 `development`를 넣습니다. 랜딩 페이지의 방문 측정(GoatCounter)을 포함한 구조와 시험 방법은 `MODUGGAGI/folio`의 `TELEMETRY.md`에 있습니다.

Windows 앱은 버전과 릴리스를 따로 씁니다. `MODUGGAGI/folio`의 `windows/scripts/release.ps1 1.0.0`이 `windows-v1.0.0` 태그를 올리고 `release-windows` workflow를 시작합니다. 버전 릴리스(`windows-v1.0.0`)는 latest로 표시하지 않고, `windows-latest` 릴리스가 최신 설치 파일과 업데이트 피드(`latest.json`)를 고정 주소로 둡니다. 자세한 것은 `MODUGGAGI/folio`의 `docs/releasing/windows-release.md`에 있습니다.

비밀값: `FOLIO_DEPLOY_KEY`, `DEVELOPER_ID_P12`, `DEVELOPER_ID_P12_PASSWORD`, `ASC_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `SPARKLE_ED_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. 변수: `TAURI_UPDATER_PUBKEY`.

## 랜딩 페이지

`docs/`를 GitHub Pages로 서비스합니다: https://follio.page/

고치는 방법과 도구는 [`landing/README.md`](landing/README.md)에 있습니다.
