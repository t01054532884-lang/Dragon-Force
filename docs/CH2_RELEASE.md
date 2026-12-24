# 1.2.0 챕터 2 출시판(ch2-release, 2팀 12/24)

관리자팀 요청(제작자 확정): 오늘 App Store · 토스에 챕터 2만 먼저 심사. 신규 드래곤 5종 · 신화 강림 패스는 12/28 업데이트.

## 1. 신화 강림 패스(c2p1) 완전히 숨김
- 스위치: `src/data/release.ts` `CH2_PASS_RELEASED = false` — 코드 상수 한 줄. version.json으로 켤 수 없음(원격 시작일 `passEnds`를 받아도 그대로).
- 꺼지면: `c2Visible` · `syncC2` · `claimableC2` · 판 점수 `c2AfterRun` · 상품표(`c2pass` 2종) · 토스 가격표가 모두 꺼짐.
  - 로비 팝업(`c2PopupDue`의 visible) · 패스 메뉴 줄 · 패스 단추 빨간 점 · 딥링크 `pass`(→ 신규 드래곤 패스 또는 끝 안내) · 패스 화면(어떤 길로 들어와도 로비로, 개발 서버 `?dev=1`만 열림).
  - 상점에는 챕터 2 패스 칸이 원래 없음(테스트로 확인).
  - 챕터 2 판이 `passes.c2p1`을 만들거나 점수를 쌓지 않음.
- nd1(신규 드래곤 패스)에 더하는 챕터 2 점수는 60마리당 1 그대로(2,900마리 · 엘리트 3 · 클리어 = 178).
- 새 드래곤 5종은 이 브랜치에 없음(`DRAGON_ORDER` 24종, `c2NewDragons()` 빈 목록).
- 테스트: `tests/ch2Release.test.ts`(꺼진 동작 고정). 패스 규칙 테스트(`tests/ch2Pass.test.ts`)는 `vi.mock`으로 스위치를 켜서 12/28 규칙을 그대로 시험.
- 12/28에 켤 때: `release.ts` 한 줄 true + `tests/ch2Release.test.ts` 정리 + 상품 번호 · 시작일.

## 2. 지금 배포된 서버만으로 도는지(배포는 안 함)
기준: 1.1.3 코드(a4ea5e6)의 functions · firestore.rules를 배포본으로 봄(그 뒤 배포 기록이 있으면 더 새 것 — 아래 판단은 같음).

| 항목 | 결과 |
|---|---|
| 앱이 부르는 함수 13개(iapCheck · iapSync · iapAck · iapRedeliver · iapHistory · tossVerify · tossLoginReward · redeemCode · promoClaim · promoDone · skinState · skinSpin · skinAck) | 1.1.3 서버에 모두 있음. 새 함수 없음 |
| Firestore 규칙 | 1.1.3과 같음. `users/{uid}`는 `save` 문자열 400,000자 미만만 봄 — 새 저장 칸(ch2 · passes · adSkip)은 문자열 안이라 거절 안 됨. 많이 진행한 계정 + 챕터 2 40단계 · 요새 최대로 채워도 약 7,400자 |
| 챕터 2 랭킹 | 서버(Firebase)를 안 거침. 토스 게임센터 · iOS 게임센터 · Play 게임즈에 앱이 직접 보냄, 챕터 1과 같은 순위표. 점수 121,000~180,999 > 챕터 1 최고 115,999라 올라감. ASC 리더보드에 점수 범위를 걸어 두었으면 180,999가 들어가는지 콘솔 확인 |
| 서버가 같이 쓰는 상품표(src/data/iap.ts) | 새 상품 2개는 서버가 모름 → 아래 표. 기존 22개는 같은 id · 같은 지급. nd1 기간 키(`nd1`)도 같은 값 |
| 비소모품 계정 이전(iapTransfers · 빼기 알림) | 새 서버 기능. 옛 서버는 `{ revokes: true }`를 무시 → 1.1.3과 같은 동작(다른 계정으로 복원해도 옮기지 않음). 앱 오류 없음 |
| 스킨 룰렛 · 쿠폰 · 프로모션 · 토스 로그인 보상 | 서버 규칙 파일 변경 없음 |

**배포해야 쓸 수 있는 것(배포 전에는 숨김)**
| 기능 | 지금 1.2.0에서 | 켜는 법(배포 뒤) |
|---|---|---|
| 신규 지휘관 특가 `starter_commander_1` | 상점 맨 앞 카드 숨김(`productLive`) | functions 배포 + 스토어 상품 등록 → version.json `"serverProducts": ["starter_commander_1"]` |
| 영구 광고 생략권 `ad_skip_forever` | 상점 한정 탭 카드 숨김 | 같음(`"ad_skip_forever"`) |
| 비소모품 계정 이전 | 옛 동작 | functions 배포만 |
| 신화 강림 패스 2종 | 출시 스위치로 숨김 | 12/28 빌드 + functions 배포 + 상품 등록 |
- `serverProducts`는 "보이기"만 함. 서버가 모르는 상품은 iapCheck가 결제 전에 막으니 잘못 켜도 돈이 나가지 않음. 토스는 sku가 빈 칸이라 원래 숨김.
- 테스트: `tests/releaseServer.test.ts`.

## 3. 버전 1.2.0
- `package.json` 1.2.0(화면 표시 · 업데이트 비교 `APP_VERSION`), iOS `MARKETING_VERSION` 1.2.0, 안드로이드 `versionName` 1.2.0.
- iOS 빌드 번호: Codemagic이 TestFlight 최신 번호 + 1로 자동(`codemagic.yaml`). 안드로이드 `versionCode`는 `ANDROID_VERSION_CODE`(없으면 build.gradle 값).
- `public/version.json`은 안 건드림(min 그대로). 승인 뒤 latest를 올리는 것은 관리자팀.
- 토스 .ait: `npm run build:toss` = 환경 점검 → tsc → vite 토스 빌드 → 영상 줄이기 → jpg → webp → 용량 점검(압축 해제 97MB 넘으면 멈춤) → `ait build` → `dragon-force.ait`. 광고 ID 환경 변수는 기존처럼, `VITE_TOSS_AD_TEST`는 넣지 않음. 기존 .ait는 지우지 않음.
- 용량 추정: 같은 내용(77f0b50) 토스 빌드 dist가 82.4MB(줄이기 전) → .ait는 약 75~80MB 예상(지난 토스 출시 62.2MB, 21~30단계 합친 뒤 69.4MB). 실제 값은 빌드 때 `toss_size_check`가 찍음.

## 4. 판매를 내린 나라 · 문구
- 필수 업데이트 `minExcept`(version.json, ISO 두 글자): 그 스토어 나라는 '새 버전 있음'으로 낮춤. minExcept가 있는데 나라를 못 읽으면 막지 않음. 스토어 나라 = RevenueCat `getStorefront`(App Store 'TWN' → 'TW'). 1.1.3 이하 앱은 이 칸을 모르니 판매를 내린 동안 min은 올리지 않음.
- 막는 창: 문의 메일 줄 + "나중에"(하루 1번, 그 실행만). version.json `"hard": true`면 "나중에" 없음.
- 대만: 확률 문장만 번체 화면에 보임. 미성년자 안내 · 타이틀 이용 시간 안내는 빈 값(원문 확인 전, 홍콩 · 마카오도 번체).

## 5. iOS 앱 이름(ja · 번체)
- `ios/App/App/ja.lproj/InfoPlist.strings`(ドラゴンスクワッド) · `zh-Hant.lproj/InfoPlist.strings`(巨龍特攻隊), en과 같은 방식: 프로젝트 파일의 InfoPlist.strings 변형 묶음 · knownRegions, Info.plist `CFBundleLocalizations`.
- Info.plist에 권한 안내 글(…UsageDescription)은 없음 → 번역할 것 없음. 프로젝트 파일은 괄호 짝 · 새 id 2개(각 2번 등장)를 확인했지만 Xcode로 열어 보지는 못함(Windows) → Codemagic 빌드가 첫 확인.

## 6. 게임 안 공지 창(ch2-notice, 기본 꺼짐)
- 규칙 `src/data/notice.ts`, 화면 `LobbyScene.maybeNotice`(로비 팝업 줄 맨 앞, 전투 중 없음).
- 켜기(관리자팀, 공지 시작일 D): version.json에 `"inAppNotice": { "id": "privacy-2027-01", "kind": "privacy", "date": "YYYY-MM-DD" }` — date = 시행일(D + 30일). 제목 "개인정보처리방침이 바뀌어요(2027.01.25 시행)".
- 글은 앱 안 4개 언어(분석팀 문구 · 기획팀 검토판 그대로). 원격으로는 켜기 · 끄기 · 날짜만 → 잘못된 값이면 꺼짐.
- 기기마다 id당 1번(`dragon-force:notice-seen`, 띄운 뒤에만 저장). 꺼져 있으면 화면 · 저장 변화 없음(테스트).
- 처리방침 단추: 한국어는 privacy.html, 나머지는 privacy-en.html. **토스는 외부 링크 금지라 단추 없음.**
- 토스 주의: 토스 묶음이 version.json을 못 받을 수 있음(RemoteConfig 주석 — 토스 CSP). 그러면 원격으로 켜지지 않음 → 토스는 `BUILTIN_NOTICE`(코드 상수)를 채운 빌드가 필요할 수 있음. 출시 뒤 토스판에서 version.json이 읽히는지 먼저 확인.

## 7. 웹 새 버전 안내(웹만)
- 빌드마다 `dist/build.json`(`{ id }`)과 묶음 안 `__BUILD_ID__`(버전-커밋-빌드 시각)가 같은 값.
- 웹 로비에 들어올 때 10분에 한 번 같은 곳 build.json을 받아 다르면 아래쪽 띠 "새 버전이 나왔어요 [다시 열기]"(새로 고치기). 못 받으면 아무것도 안 함.
- 옛 묶음이 지워진 조각 파일을 못 받으면(`vite:preloadError`) 오류 대신 같은 띠.
- iOS · 안드로이드 · 토스는 부르지 않음. 저장 없음.
- 토스 다시 열기: 앱인토스 문서(배포 안내)에는 "출시한 버전은 사용자에게 즉시 반영"까지만 있고, 기기에 묶음을 남겨 두는지 · 닫았다 열면 새 묶음인지는 적혀 있지 않음 → 실제 기기에서 출시 뒤 확인하거나 앱인토스 채널톡 문의.
