# 스토어 이벤트 바로 가기 링크 (2026-12-24, 개발 2팀)

관리자팀 스토어 이벤트 계획(12/24) 2번. 챕터 2 · 드래곤 패스 · 랭킹 화면을 링크 하나로 연다.
코드: `src/systems/DeepLink.ts`(읽기 · 판단), `src/scenes/LobbyScene.ts`(로비가 갈 곳으로 보냄), 테스트 `tests/deepLink.test.ts`.

## 1. 링크 표

| 갈 곳 | iOS · 안드로이드 앱 | 웹 | 앱인토스 |
|---|---|---|---|
| 챕터 2 | `dragonforce://chapter2` | `https://t01054532884-lang.github.io/Dragon-Force/?go=chapter2` | `intoss://dragon-force?go=chapter2` 또는 `intoss://dragon-force/chapter2` |
| 패스(아래 6절) | `dragonforce://pass` | `…/Dragon-Force/?go=pass` | `intoss://dragon-force?go=pass` |
| 랭킹 | `dragonforce://ranking` | `…/Dragon-Force/?go=ranking`(웹은 랭킹 없음 → 안내만) | `intoss://dragon-force?go=ranking` |
| (기존 1.0.1) 이벤트 · 상점 · 스킨 | `dragonforce://event` · `shop` · `skins` | `?go=event` 등 | `?go=event` 등 |

- 같은 뜻으로 받는 다른 이름: `ch2`·`chapter-2` → 챕터 2, `dragonpass`·`season` → 패스, `rank`·`leaderboard` → 랭킹.
- `dragonforce:///pass`, `dragonforce://open/pass?src=appstore`도 같다(뒤에 붙은 값은 무시).
- 앱인토스는 정식 출시 버전에서만 열린다. 출시 전 시험은 `intoss-private://dragon-force?go=pass&_deploymentId=<QR에 든 값>`(공식 문서: 번들마다 값이 새로 나옴).

## 2. 열 수 없을 때(로비 안내)

로비에 들어오면 갈 곳을 한 번 꺼내 판단한다(`deepLinkGate`). 못 열면 로비 가운데 돌판 안내(기존 `lockedBanner`, 2초)로 여는 조건을 알린다.

| 상황 | 안내 |
|---|---|
| 첫 전투(로비 튜토리얼) 전 — 챕터 2 · 패스 · 랭킹 모두 | 첫 전투를 마치면 열려요 — 먼저 "게임 시작"을 눌러 주세요 |
| 챕터 2 잠김 | `ch2LockText` 그대로(예: 쉬움 20단계를 깨고 드래곤 3마리를 모으면 챕터 2가 열려요) |
| 랭킹 — 웹 | 랭킹은 앱에서 볼 수 있어요 |
| 랭킹 — 랭킹 없는 빌드 · 기기(토스앱 5.221.0 미만, 안드로이드 리더보드 ID 없음) | 이 기기에서는 랭킹을 열 수 없어요 — 앱을 최신으로 업데이트해 주세요 |
| 이벤트(기간 밖) · 스킨(결제 없는 빌드) | 1.0.1처럼 조용히 로비 |

- 챕터 2가 열려 있으면 로비가 챕터 2 판(2-n, "출전 편대")으로 바뀐다. 패스는 누구나 연다(무료 줄).
- 랭킹은 로비 '랭킹' 버튼과 같은 동작(`rankingOpener`: 토스 게임센터 / iOS Game Center / 안드로이드 Play 게임즈)을 그대로 부른다.
- 전투 중에 링크가 오면 전투가 끝나고 로비로 돌아올 때 간다(1.0.1과 같음).

## 3. 플랫폼별로 바뀐 것

| 플랫폼 | 받는 곳 | 이번에 바뀐 것 | 스토어에 내야 반영 |
|---|---|---|---|
| iOS | `appUrlOpen` · `getLaunchUrl`(Capacitor App) | 없음 — `Info.plist`에 `dragonforce` 주소가 1.0.1부터 있음. 갈 곳만 늘림 | 새 갈 곳은 새 빌드부터. 예전 빌드는 모르는 주소라 로비만 열림(오류 없음) |
| 안드로이드 | 같음 | `AndroidManifest.xml`에 `dragonforce` VIEW intent-filter 추가(전에는 없어서 링크로 안 열렸음) | 새 AAB부터 |
| 앱인토스 | SDK `Environment.initialURL`(예전 토스앱은 `getSchemeUri`), 없으면 웹 주소의 `?go=` | `src/platform/toss.ts` `startUrl()` 추가 | 새 .ait부터 |
| 웹 | 시작 주소 `?go=` | 새로 읽음 | main 배포 때 |

## 4. 스토어별 넣는 곳(공식 문서 확인 12/24)

- **App Store 앱 내 이벤트**: "딥 링크" 칸. 범용 링크(권장)와 커스텀 주소 둘 다 받는다 → `dragonforce://chapter2`.
  - 단축 주소 · 리다이렉트는 쓰지 말 것. 메모 앱에 붙여 넣고 눌러 시험하라고 안내함.
  - 개발자 포럼에 커스텀 주소가 "invalid"로 거절됐다는 글이 하나 있음(공식 답 아님) → 넣을 때 확인. 1.0.1 겨울 축제 때 `dragonforce://event`가 들어갔는지 관리자팀 기록과 대조 권장.
- **범용 링크(https)는 이번에 넣지 않음**: 확인 파일(`apple-app-site-association`)이 도메인 맨 위 `https://t01054532884-lang.github.io/.well-known/`에 있어야 한다.
  - 지금 사이트는 `/Dragon-Force/` 아래라 인정되지 않는다.
  - 하려면 ① `t01054532884-lang.github.io` 저장소를 새로 만들고 ② 앱에 Associated Domains 권한 · 프로비저닝을 바꾸고 ③ 새 빌드를 내야 한다. 제작자 결정이 필요하다.
- **Google Play 프로모션 콘텐츠(LiveOps)**: 딥 링크 칸(이벤트당 1개). 커스텀 주소도 되지만, 제출할 때 Play가 그 주소가 앱 매니페스트에 있는지 검사한다.
  - **3절의 intent-filter가 들어간 버전이 출시된 뒤에만 넣을 수 있다.**
  - 리다이렉트 · 외부 딥링크 서비스는 안 됨.
  - 앱이 없는 사용자는 스토어로 간다. 설치를 거치면 갈 곳은 유지되지 않는다.
- **앱인토스**: 토스 쪽 배너 · 푸시 · 공유에 `intoss://dragon-force?go=…`를 넣는다.
  - 공유 링크는 `getTossShareLink('intoss://dragon-force?go=chapter2', OG)`로 https 토스 링크를 만들 수 있다(기존 `shareInvite`와 같은 방식).
- **아직 확인 못 한 것**:
  - 앱인토스 실제 토스앱에서 `Environment.initialURL`에 `?go=`/경로가 그대로 들어오는지. 문서에는 "앱에 처음 진입할 때 사용한 스킴 URL"이라고만 있다 → 새 .ait QR로 시험 필요.
  - 앱인토스에서 미니앱이 이미 떠 있을 때 링크를 다시 누르면 어떻게 되는지. 이 경우는 `initialURL`이 바뀌지 않아(문서: 이후 이동 미반영) 로비 이동이 안 될 수 있다.

## 5. 시험

- 단위 테스트 `tests/deepLink.test.ts` 6개: 네 플랫폼 주소 읽기, 다른 이름, 잠김 · 튜토리얼 안내, 예전 갈 곳 동작 유지.
- 브라우저(웹, 12/24):
  - 새 계정 + `?go=pass` → 튜토리얼 안내.
  - 쉬움 19단계 → 챕터 2 잠김 안내 · 웹 랭킹 안내.
  - 패스 → `pass` 화면.
  - 쉬움 20 + 드래곤 3 → 챕터 2 판으로 바뀜(기존 '쉬움 20단계 클리어' 창이 위에 뜨는 것은 원래 동작).
- iOS · 안드로이드 · 토스 기기 시험은 다음 빌드에서.
  - iOS 메모 앱에서 `dragonforce://pass`를 누른다.
  - 안드로이드는 `adb shell am start -a android.intent.action.VIEW -d "dragonforce://pass"`.
  - 토스는 `intoss-private://dragon-force?go=pass&_deploymentId=…`.

## 6. 링크 'pass'가 여는 패스(관리자팀 12/24, ch2-pass)
- 챕터 2 패스가 보이는 계정(챕터 2 열림 + 패스 기간 안) → 챕터 2 패스 화면(`c2pass`).
- 아니면 신규 드래곤 패스(nd1) 기간 안 → `ndpass`.
- 둘 다 아니면 화면을 옮기지 않고 로비에 "기간이 끝났어요 — 로비 '패스'에서 드래곤 패스" 안내(`passLinkScene`, tests/deepLink.test.ts).
- 범용 링크(https)는 하지 않음(관리자팀 12/24: 커스텀 주소로 충분).

## 7. 챕터 2 시험 빌드(토스 QR) 점검표 — 링크 항목
토스앱으로 QR을 찍어 시험 번들을 연 뒤, `intoss-private://dragon-force?go=…&_deploymentId=<QR 값>`을 메모 · 메신저 등에서 눌러 본다.
- [ ] 미니앱이 **꺼진 상태**에서 `?go=chapter2` → 로비가 챕터 2 판으로 열림(잠긴 계정은 잠김 안내).
- [ ] 꺼진 상태에서 `?go=pass` → 챕터 2가 열린 계정은 챕터 2 패스, 아니면 신규 드래곤 패스(기간이 끝났으면 로비 안내).
- [ ] 꺼진 상태에서 `?go=ranking` → 랭킹 창(토스 리더보드). 튜토리얼 전 계정은 튜토리얼 안내.
- [ ] 꺼진 상태에서 `?go=event` · `?go=shop` → 이벤트(기간 중) · 상점.
- [ ] `/chapter2`처럼 경로로 넣어도 같음(`intoss-private://dragon-force/chapter2?_deploymentId=…`).
- [ ] **미니앱이 이미 떠 있을 때** 같은 링크를 다시 누름 → 지금 코드는 시작 주소만 한 번 읽어서 이동하지 않을 수 있음(4절). 토스가 미니앱을 새로 여는지, 떠 있던 화면을 앞으로만 가져오는지 적어 두기. 이동이 안 되면 "알려진 제약"으로 기록하고, 필요하면 다음 빌드에서 토스 쪽 이벤트를 찾아 붙인다.
- [ ] 백그라운드(홈으로 나갔다 오기) 뒤 링크 → 위와 같은 확인.
- [ ] 이상한 값(`?go=abc`) → 아무 일 없이 로비.
