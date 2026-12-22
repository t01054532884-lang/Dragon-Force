# 안드로이드 랭킹 — Google Play 게임즈 서비스 v2 (2026-12-22, 개발 2팀)

제작자 요청(관리자팀 전달): 안드로이드에도 iOS Game Center 같은 랭킹. 합친 출시에 같이.

## 무엇을 올리나 — iOS와 같은 리더보드 4개
| 키 | iOS ID | 내용 | 보내는 때 | 안드로이드 ID 환경 변수 |
|---|---|---|---|---|
| best | dragonforce_best_clear | 종합 점수(난이도·단계·남은 초, 토스와 같은 식 `leaderboardScore`) | 단계 클리어 결과 | `VITE_PGS_LB_BEST` |
| clears | dragonforce_total_clears | 깬 단계 수 합 | 로비(바뀐 것만) | `VITE_PGS_LB_CLEARS` |
| power | dragonforce_best_power | 최고 전투력(화면 표기) | 로비 | `VITE_PGS_LB_POWER` |
| level | dragonforce_account_level | 계정 레벨 | 로비 | `VITE_PGS_LB_LEVEL` |
- 점수는 iOS와 같은 함수(`gcReport`·`leaderboardScore`)로 계산한다.
- **챕터 2(제작자 12/23, 같은 순위표)**: (칸 × 40 + 단계 1~20) × 1000 + 성벽 남은 비율(천분율 0~999, 만점 999·음수 0), 칸 쉬움 3 · 어려움 4 → 2-1 쉬움 121,xxx ~ 2-20 어려움 180,xxx로 챕터 1 최고(115,999)보다 항상 위. 챕터 2 클리어 · 실제 판만 제출(패배·나가기·봇·측정·시험 결제 판 제외), 최고점 저장은 챕터 1과 같은 `lb:`·`gc:`·`pgs:`(`ch2LeaderboardScore`, `src/systems/ch2Leaderboard.ts`). 챕터 1 식은 그대로
- iOS 업적 14개는 안드로이드에 아직 없다(각각 Play Console 등록·아이콘 필요 — 원하면 다음에).

## 코드
| 파일 | 내용 |
|---|---|
| `android/.../PlayGamesPlugin.java` | 앱 안 플러그인 `PlayGames`: isEnabled · signIn({interactive}) · submitScore · showLeaderboards(전체 목록) |
| `MainActivity.java` | 등록 + 프로젝트 ID가 있는 빌드만 `PlayGamesSdk.initialize` |
| `android/app/build.gradle` | `play-services-games-v2:22.1.0`(버전 고정, Android SDK 라이선스), `resValue game_services_project_id` ← 환경 변수 `PGS_PROJECT_ID` |
| `AndroidManifest.xml` | `com.google.android.gms.games.APP_ID` = `@string/game_services_project_id` |
| `src/systems/playGames.ts` | iOS `gameCenter.ts`와 같은 모양(signInQuietly · openLeaderboard · syncProgress · onStageClear). 최고점 저장 표시 `pgs:` |
| `main.ts` · `LobbyScene.ts` · `GameScene.ts` | 시작 때 로그인 확인 · 로비 [랭킹] 버튼(iOS와 같은 자리) · 클리어 점수 제출 |

- 로그인: v2는 Play 게임즈 계정으로 자동 로그인. 안 됐으면 [랭킹]을 누를 때 로그인 창.
- 값이 없는 빌드(프로젝트 ID나 리더보드 ID가 없음)는 랭킹 버튼이 숨고 아무것도 초기화하지 않는다 → 콘솔 작업 전에도 빌드가 깨지지 않는다.
- 구글 로그인(Firebase 계정)과는 별개다. Play 게임즈 계정은 랭킹 이름표에만 쓰인다.

## 설정 값(값은 저장소에 넣지 않는다)
- Codemagic 그룹 `firebase`: `PGS_PROJECT_ID`(Play Console → Play 게임즈 서비스 → 구성의 프로젝트 ID), `VITE_PGS_LB_BEST` · `_CLEARS` · `_POWER` · `_LEVEL`.
- 콘솔 작업 순서: 관리자팀 공유 폴더 `PGS랭킹-제작자-콘솔작업.md`.

## 확인
- 웹에서는 네이티브 플러그인이 없어 확인할 수 없다. 로컬 PC에 JDK 21이 없어 자바 코드는 Codemagic 안드로이드 빌드에서 처음 컴파일된다.
- **남은 확인(콘솔 작업·테스터 등록 뒤, Play 내부 테스트판)**: ① 앱 시작 때 Play 게임즈 환영 표시 ② 로비 [랭킹] → 리더보드 4개 목록 ③ 단계 클리어 → 최고 기록에 점수 ④ 로비 재진입 → 깬 단계·전투력·레벨 값 ⑤ Play 게임즈 로그인을 취소한 기기 → 버튼을 누르면 로그인 창.
