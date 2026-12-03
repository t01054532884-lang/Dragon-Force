# 21~30단계 「천공 균열 지대」 — 1.0.7 (제작자 12/3 지시, 쉬움 먼저)

기획: `기획팀_21-30단계_기획서_v0.3.md`. 데이터 `src/data/season2.ts`, 공식 `src/data/stages.ts`, 권장 전투력 `src/data/power.ts`.

## 범위(1.0.7)
- 쉬움만 30단계까지(`maxStage`). 어려움·매우 어려움 21~30은 숨김 — 잠긴 칸도 보이지 않음(Apple 2.1).
- 진행도(%)·진행도 상자·"왕국 정복 %"는 1~20 기준 그대로(분모 20). 단계 상자(25·50·100% 칸)는 21~30에도 있음.
- 리더보드 점수 = (난이도 × 30 + 단계) × 1000 + 남은 초(20 → 30, 쉬움 21~30이 어려움과 겹치지 않게).
- "천공 균열 지대 진행도" 상자·챕터 칸·21~30 업적은 다음 업데이트.

## 수치(임시, 봇 측정으로 맞춤)
- 체력 = 20단계 × 1.05^(S−20), 공격력 = 20단계 × 1.03^(S−20), 생성량 2.0 + 0.05/단계(기획서 +0.1은 프레임 보고 늘림)
- 제한시간 21~25 11분 · 26~30 12분, 엘리트 2:00 · 4:00, 보스 늦어도 6:00, 웨이브 목표 = 기획서 표
- 보스 체력 일반 ×1.3 · 25단계 ×1.8 · 30단계 ×2.0, 일반 몬스터 경험치 +1
- 권장 전투력(쉬움) 3,096 … 3,960

## 새 패턴(`Enemy.ts` runSpec)
| 패턴 | 동작 | 쓰는 곳 |
|---|---|---|
| `pull` self | 조준선 1초 → 1.5초 보스 쪽 끌림(초당 105px) + 보스 주변 원 | 21 바르도르 |
| `pull` near | 드래곤 근처 소용돌이 1~2곳으로 끌림, 가운데 원 | 21 마녀 · 22 넬라크 · 29 · 30 |
| `pendulum` | 앞 반원 왼쪽 → 오른쪽 번갈아(매번 1초 예고) | 21 · 24 · 26 · 27 · 30 |
| `boomerang` | 나갔다 같은 길로 돌아오는 투척 | 21~29 엘리트·보스 |
| `brand` | 드래곤에 3초 낙인 → 그 자리 1초 예고 폭발 | 25 사이르카 · 30 솜니르 |
| `burrow` | 땅속(받는 피해 −85%) → 발밑 솟구침(0.9초 예고) → 옆에서 나옴 | 25 · 28 |
| `safeCircle` | 드래곤 근처 안전 원(4m) 밖 전체 피해, 2초 예고 | 27 · 30 3페이즈 |
- 3페이즈: `phase3At`·`patterns3`(StageDirector). 30단계 솜니르 66% → 2페이즈(보호막부터), 33% → 3페이즈.
- 나머지(웅덩이·분수·피뢰 탑·모래폭풍·공전 암석대·태양 폭발·기둥 낙하)는 기존 패턴으로 근사 — season2.ts 위 주석.

## 그림(1~20 그림 색 바꿈)
로비 배경은 기획팀 그림. 바닥은 1~20과 겹치지 않게 코드로 새로 그린 무늬(물결 빛·판석·산호 석판·벽돌·모래 물결·양탄자·해시계 사암·왕릉 석재·풀밭·현무암 균열, 제작자 12/3). 몬스터는 아래 원본의 색을 바꿈(보스는 2페이즈 그림도).

| 단계 | 새 id ← 원본 id |
|---|---|
| 21 | bardor ← valkir · rock_claw ← gold_beetle · mist_witch ← frost_mage · drift_jelly ← storm_spirit · salt_crab ← crystal_spider · harpoon_pirate ← wraith_hunter |
| 22 | nelrak ← serkan · current_knight ← ice_knight · vortex_priestess ← storm_shaman · volt_eel ← space_stalker · spray_spirit ← snow_spirit · barnacle_golem ← ice_golem |
| 23 | marencia ← lumiel · coral_turtle ← ice_giant · pearl_siren ← seria · coral_lump ← lava_slime · lantern_angler ← rabid_wolf · spine_puffer ← spore_beast · coral_hatchling ← spore_mite |
| 24 | lumenhart ← kardion · lighthouse_guard ← palace_guard · stormbird_queen ← flame_bat · storm_gull ← crow · rod_soldier ← shield_knight · spark_sprite ← star_spirit |
| 25 | sairka ← spider_queen · glass_golem ← ice_giant · sand_assassin ← dark_cultist · sand_lurker ← snow_wolf · glass_beetle ← gold_beetle · sand_slinger ← lava_thrower |
| 26 | miraz ← nox · illusion_dancer ← shadow_priest · market_captain ← order_commander · mirage_fox ← rabid_wolf · porter_golem ← mana_golem · carpet_shaman ← curse_caster · sand_wisp ← dragon_soul · miraz_clone ← frost_clone |
| 27 | solaken ← graum · sundial_executioner ← sanctum_executioner · sun_eagle ← flame_bat · scorched_hound ← snow_wolf · obelisk_sentry ← seal_guard · sun_priest ← fire_mage |
| 28 | hashad ← dravan · sarcophagus_guard ← seal_warden · sandstorm_caster ← dimension_warden · sand_spirit ← rotten_spirit · tomb_statue ← curse_golem · scarab_priest ← curse_priest · scarab ← thorn_bug |
| 29 | urban ← mana_giant · cloud_whale ← tundra_beast · rift_knight ← wraith_knight · sky_ray ← black_crow · drift_rock ← ice_golem · rift_watcher ← mana_spirit |
| 30 | somnir ← eirgon · dream_warden ← palace_executioner · rift_apostle ← dark_witch_king · rift_spawn ← lava_slime · dream_moth ← crystal_bat · rift_trooper ← black_knight |

## 봇 측정(블루 영웅 · 권장 전투력 · 쉬움 · 무작위 카드, 불사 봇 — 시간 안에 보스 처치 = 클리어)
통과 기준: 30판 중 18~28판(60~93%). 너무 쉬운 쪽도 실패(제작자: 강화 없이 쉽게 깨면 안 됨).

| 단계 | v1 기본 공식 | 최종(판) | 메테오·번개 없이 깬 판 | 보스 처치 중앙값 |
|---|---|---|---|---|
| 20(기준) | 26/30 | — | — | 197초 |
| 21 | 28/30 | 21/30 | 6 | 243초 |
| 22 | — | 14/20 | 8 | 287초 |
| 23 | — | 17/20 | 5 | 271초 |
| 24 | — | 17/20 | 7 | 240초 |
| 25 | 30/30 | 26/30 | 13 | 260초 |
| 26 | — | 22/25 | 10 | 250초 |
| 27 | — | 13/20 | 6 | 296초 |
| 28 | — | 17/20 | 10 | 282초 |
| 29 | — | 17/20 | 8 | 254초 |
| 30 | 27/30 | 21/25 | 8 | 295초 |

- 조정은 `stages.ts` MID_EASE(21~30 보스 체력 ×1.2~1.95, 적 피해 ×1.45~2.0). 한 방 35%·1초 50% 상한 그대로 — 즉사 없음.
- 21·25는 피해 배율을 측정 뒤 올림(클리어율은 보스 체력으로 정해져 영향 없음, 쓰러질 뻔한 횟수만 20단계 쪽으로).
