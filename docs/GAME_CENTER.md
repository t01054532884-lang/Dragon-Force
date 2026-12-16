# iOS 게임센터 리더보드와 업적 (1.1.0)

제작자 12/10: "게임센터 넣어서 데이터 분석 가능한 것들은 같이 설정".
App Store Connect의 게임센터 화면에서 리더보드 참여 수와 업적 달성률을 볼 수 있게 한다.

- 코드: `src/systems/gameCenterReport.ts`(보낼 값), `src/systems/gameCenter.ts`(보내기), `ios/App/App/SceneDelegate.swift`(GameKit 플러그인)
- 보내는 때: 앱 시작 때 조용히 로그인, 로비에 들어올 때마다 바뀐 값만, 단계 클리어 때 종합 점수
- 게임센터에 로그인하지 않은 사람은 아무것도 보내지 않는다(게임은 그대로)
- ID를 바꾸면 ASC도 같이 바꿔야 한다. 한 번 올린 ID는 지울 수 없으니 이 표대로 등록

## ASC 준비(관리자팀)

1. App ID `com.dragonforce.app`에 Game Center 기능 켜기(엔타이틀먼트는 코드에 있음)
2. 앱 버전 1.1.0 화면에서 Game Center 켜고 아래 리더보드·업적을 이 버전에 추가
3. 리더보드는 모두 "고전(Classic)", 정렬 "높은 점수가 위", 점수 제출 방식 "최고 점수"

## 리더보드 4개

| ID | 이름 | 설명 | 점수 형식 | 분석에 쓰는 법 |
|---|---|---|---|---|
| dragonforce_best_clear | 최고 기록 | 더 어려운 난이도, 더 높은 단계, 남은 시간이 많을수록 높아요 | 정수(Integer) | 토스와 같은 점수식. 점수 ÷ 1000 → 난이도×40 + 단계, 나머지 → 남은 초. 상위권 진행도 |
| dragonforce_total_clears | 깬 단계 | 쉬움, 어려움, 매우 어려움에서 깬 단계 수를 모두 더해요 | 정수(Integer) | 0~105. 참여자 분포로 진행 깔때기 |
| dragonforce_best_power | 최고 전투력 | 가진 드래곤 중 가장 높은 전투력이에요 | 정수(Integer) | 성장 속도, 권장 전투력과 비교 |
| dragonforce_account_level | 계정 레벨 | 전투와 처치로 오르는 계정 레벨이에요 | 정수(Integer) | 플레이 양 |

## 업적 14개 (합계 600점, ASC 상한 1000점)

진행률은 0~100%로 보낸다. 게임 업적이 있는 것은 게임 업적 진행률과 같다.

| ID | 이름 | 설명(달성 전 / 달성 후 같음) | 점수 | 숨김 | 게임 업적 |
|---|---|---|---|---|---|
| df_first_run | 첫 출격 | 30초 넘게 전투해요 | 10 | 아니오 | first-run |
| df_first_elite | 첫 엘리트 | 엘리트를 처음 잡아요 | 20 | 아니오 | first-elite |
| df_kills_1000 | 마수 사냥꾼 | 마수를 모두 1,000마리 잡아요 | 30 | 아니오 | kills-1000 |
| df_kills_10000 | 마수 정복자 | 마수를 모두 10,000마리 잡아요 | 75 | 아니오 | kills-10000 |
| df_collector_3 | 드래곤 수집가 | 드래곤 3종을 모아요 | 30 | 아니오 | collector-3 |
| df_rift_easy | 천공 균열 지대 정복 | 쉬움 21~30단계를 모두 깨요 | 50 | 아니오 | rift-easy |
| df_clock_easy | 태엽 성채 정복 | 쉬움 31~35단계를 모두 깨요 | 50 | 아니오 | clock-easy |
| df_abyss_easy | 봉인의 심연 정복 | 쉬움 36~40단계를 모두 깨요 | 50 | 아니오 | abyss-easy (1.1.3) |
| df_part1_clear | 1부 완결 | 쉬움 40단계를 깨요 | 100 | 아니오 | part1-clear (1.1.3) |
| df_dungeon_sky_s | 하늘길 S 등급 | 용의 하늘길에서 S 등급을 받아요 | 30 | 아니오 | dg-sky-s |
| df_dungeon_forge5_s | 담금질 달인 | 대장간 담금질 5단계에서 S 등급을 받아요 | 40 | 아니오 | dg-forge5-s |
| df_dungeon_rune_5 | 룬 감별사 | 룬 찾기 5번을 모두 맞혀요 | 40 | 아니오 | dg-rune-5 |
| df_unlock_hard | 어려움 도전 | 쉬움 10단계를 깨서 어려움을 열어요 | 25 | 아니오 | 없음(분석용) |
| df_unlock_extreme | 매우 어려움 도전 | 어려움 10단계를 깨서 매우 어려움을 열어요 | 50 | 아니오 | 없음(분석용) |

1.1.3에 더한 두 개(df_abyss_easy, df_part1_clear)는 1.1.3 iOS 빌드를 내기 전에 ASC에 등록해야 한다. 그림은 아직 없음(기존 그림으로 만들 수 있음).

분석용 두 개(난이도 해금)는 게임 안에서 보상이 없고, 쉬움 10단계와 어려움 10단계에서 얼마나 넘어가는지 보는 용도(난이도는 앞 난이도 10단계를 깨면 열림, economy.ts DIFFICULTY_UNLOCK_AT, 11/24 변경).

## 확인하지 못한 것

- Windows라 Xcode 빌드를 못 해 봤다. 첫 Codemagic 빌드로 확인
- 실제 기기에서 게임센터 로그인, 배너, 리더보드 화면은 TestFlight에서 확인

## 업적 이미지(ASC 필수, 1024×1024 PNG)

저장소 밖 C:Users	0105dragon-force-ascHgc-achievements<업적 ID>.png 12장. 기존 게임 그림 재사용(크레딧 0), 만든 스크립트는 같은 폴더 gc_ach.py.
