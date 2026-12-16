# 36~40단계 「봉인의 심연」 + 장비 8종 — Higgsfield 그림 요청서 (기획팀 → 개발 2팀, 2026-12-17)

> 기획: `docs/plan/기획팀_1.1.1_업데이트_기획서_v1.0.md`. 이번엔 GPT 이미지 담당 주간 토큰이 끝나서 **Higgsfield로** 만듦.
> 모델: 1.1.0과 같은 GPT Image 2.6(고품질·투명 배경). 기록 단가: **초안 약 0.75 · 본 생성 약 1.25크레딧/장**(1.1.0 25장 = 초안 18.75 + 본 31.25).
> 진행: **초안 먼저(저품질, 장마다 1번) → 관리자팀·기획팀이 고름 → 고른 것만 본 생성**. 생성 전 `estimate`로 견적, 예상보다 크면 먼저 알림. 필터 실패는 다시 만들지 말고 보고.
> 승인: **관리자팀 승인 완료(12/17, 약 87크레딧, 엔딩 그림 포함)**. 200 넘을 것 같으면 멈추고 알림. **실제 쓴 크레딧은 묶음마다 기획팀에 알려 주세요**(plan.json에 적음).
> 출시 버전: 1.1.3.
> 이름은 출시 전 공개 금지. 다른 게임 캐릭터와 닮지 않게(오리지널).

## 0. 장수와 크레딧(꼭 필요한 것만)
| 순서 | 묶음 | 장 | 초안 | 본 | 없을 때 |
|---|---|---|---|---|---|
| 1 | 보스 5 | 5 | 3.75 | 6.25 | 보스가 도형 → 가장 눈에 띔 |
| 2 | 엘리트 8 | 8 | 6 | 10 | |
| 3 | 일반 몹 12 | 12 | 9 | 15 | |
| 4 | 로비 배경 1 · 전투 바닥 1 | 2 | 1.5 | 2.5 | 36~40이 같이 씀 |
| 5 | 새 장비 아이콘 8 | 8 | 6 | 10 | 장비 기획 확정됨(12/17) |
| 6 | (선택) 1부 엔딩 그림 1 | 1 | 0.75 | 1.25 | 없으면 로비 배경 + 글 |
| **합계** | | **35장(꼭 34 + 선택 1)** | **27** | **45** | **약 72 + 다시 받기 여유 약 15 = 약 87** |

## 1. 재활용(새로 안 그림)
| 무엇 | 대신 쓰는 것 |
|---|---|
| 보스 2·3페이즈 그림 | 1페이즈 그림 + 오라·변신 연출(코드) |
| 40단계 일반 3·엘리트 2 | 36·37·38단계 그림 |
| 소환물 `bone_minion`·`chain_minion` | `art-e-bone_soldier`·`art-e-chain_wraith` |
| 뼈 병사 "뼈 더미" | 뼈 병사 그림을 눕혀 어둡게(코드) |
| 단계별 로비·바닥 5장씩 | 챕터 하나에 1장씩 |
| 장애물 | 기존 장애물(`arena/obstacle-*`)을 테마 색으로 |
| 첫 화면·로그인 화면 | 로고·로비 배경 재사용(그림 없음) |

## 2. 첨부할 참고 그림(화풍 기준, 저장소 `public/art/`)
| 무엇 | 파일 |
|---|---|
| 몬스터 | `enemy/art-e-bardor.webp`(보스) · `enemy/art-e-salt_crab.webp`(일반) · 31~35 그림 하나(예: `enemy/art-e-cogran.webp`가 있으면) |
| 로비 배경 | `stage/lobby-bg-30.jpg` · 31~35 로비 배경 |
| 전투 바닥 | `stage/floor-s30.webp` · 31~35 바닥 |
| 장비 아이콘 | `equip/equip-weapon-epic.webp` · `equip/equip-ring-rare.webp` |

## 3. 공통 규칙
- 굵은 검은 외곽선 + 셀 셰이딩 2D 카툰, 첨부와 같은 화풍. 테마 색: **흑요석 검정·은빛 사슬·짙은 남색 + 연둣빛 유령 불꽃**.
- 글자·로고·숫자·워터마크·UI 없음.
- 모든 프롬프트 끝에 붙임: **"Bold black outlines and cel shading 2D cartoon fantasy style, same style as the attached reference. No text, no letters, no numbers, no watermark, no UI."**

## 4. 몬스터 `art-e-<아이디>.png` — 25장
- **1024×1024 · 완전 투명 · 옆모습(머리 오른쪽) · 몸 전체가 가운데(가장자리 10% 여백)** · 그림자·바닥 없음 · 한 마리.
- 게임 크기: 일반 약 40px · 엘리트 약 80px · 보스 120~180px → 일반은 실루엣 단순하게, 같은 단계 일반 3종은 색·모양이 확 다르게.

**공통 문장** — {설명}만 표에서 바꿔 넣기:
> 2D mobile action game monster sprite, 1024x1024, fully transparent background. Side view, head facing right, the whole body centered with 10% empty margin on every edge. Sealed abyss theme: black obsidian, old silver chains, dark navy, with eerie lime-green ghost flames. No shadow, no ground. Only one creature. Monster: {설명}

| 단계 | 역할 | 파일 | 이름 | {설명} |
|---|---|---|---|---|
| 36 | 보스 | `art-e-grimward.png` | 사슬 간수장 그림워드 | a towering armored jailer with a heavy iron mask, a huge ring of keys on its belt and long silver chains wrapped around both arms, lime-green flames glowing through the mask slits |
| 37 | 보스 | `art-e-resonar.png` | 메아리 군주 레조나르 | a giant cave bat lord with wide crystal-veined wings, large ear fins shaped like tuning forks, glowing lime-green sound rings around it |
| 38 | 보스 | `art-e-vespera.png` | 납골당 여왕 베스페라 | a tall skeletal queen in a tattered dark navy gown, a crown of black obsidian shards, holding a bone scepter with a lime-green flame on top |
| 39 | 보스 | `art-e-oblivia.png` | 망각의 큰뱀 오블리비아 | a long misty sea serpent with pale silver scales, faded ghostly fins, empty glowing lime-green eyes, its tail fading into fog |
| 40 | 보스(1부 최종) | `art-e-abyssor.png` | 봉인의 군주 아비소르 | an enormous shadow titan bound by broken silver chains and cracked stone seal plates, a glowing lime-green rift in its chest, horns made of obsidian; clearly a dark sealed monster, not a dragon |
| 36 | 엘리트 | `art-e-gate_statue.png` | 문지기 석상 | a heavy stone guardian statue with a cracked seal rune on its chest and a stone halberd |
| 36 | 엘리트 | `art-e-chain_hunter.png` | 사슬 사냥꾼 | a lean hooded hunter swinging a hooked silver chain |
| 37 | 엘리트 | `art-e-cave_weaver.png` | 동굴 직조자 | a pale cave spider-like creature with crystal legs spinning glowing green threads |
| 37 | 엘리트 | `art-e-stalagmite_brute.png` | 석순 거인 | a hulking rock brute with stalagmites growing from its back and fists |
| 38 | 엘리트 | `art-e-crypt_knight.png` | 납골당 기사 | a skeletal knight in rusted black armor with a long greatsword |
| 38 | 엘리트 | `art-e-bone_giant.png` | 뼈 거인 | a huge giant made of many stacked bones with a skull shield |
| 39 | 엘리트 | `art-e-mist_ferryman.png` | 안개 뱃사공 | a hooded ghost standing on a small floating boat, holding a long oar with a green lantern |
| 39 | 엘리트 | `art-e-drowned_titan.png` | 잠긴 거인 | a giant drowned stone titan covered in seaweed and chains, water dripping |
| 36 | 일반 | `art-e-chain_wraith.png` | 사슬 망령 | a small floating ghost wrapped in a broken silver chain |
| 36 | 일반 | `art-e-obsidian_beetle.png` | 흑요석 딱정벌레 | a round heavy beetle with a shiny black obsidian shell |
| 36 | 일반 | `art-e-seal_wisp.png` | 봉인 도깨비불 | a tiny lime-green flame spirit with a small seal rune in the middle |
| 37 | 일반 | `art-e-echo_bat.png` | 메아리 박쥐 | a small pale bat with oversized ears |
| 37 | 일반 | `art-e-shard_crawler.png` | 수정 가재 | a small crayfish with pale crystal claws |
| 37 | 일반 | `art-e-lantern_shade.png` | 유령 등불 | a small shadow creature carrying a glowing green lantern above its head |
| 38 | 일반 | `art-e-bone_soldier.png` | 뼈 병사 | a short skeleton soldier with a cracked round shield and a rusty spear |
| 38 | 일반 | `art-e-obsidian_golem.png` | 흑요석 골렘 | a squat golem of black obsidian chunks with green cracks |
| 38 | 일반 | `art-e-skull_caster.png` | 저주 두개골 | a floating horned skull with green fire in its eye sockets |
| 39 | 일반 | `art-e-lethe_eel.png` | 망각 장어 | a thin pale eel swimming through mist |
| 39 | 일반 | `art-e-mist_ghost.png` | 안개 유령 | a soft round fog ghost with a sad face |
| 39 | 일반 | `art-e-chain_reel.png` | 사슬 물레 | a small walking wooden winch spool with a chain and a hook |

## 5. 로비 배경 `lobby-bg-36.png` — 1장 (36~40 같이 씀)
- **1080×1920 세로 · 배경 있음.** 위 0~35% 하늘·먼 풍경 → 35~62% 대표 지형(양옆과 뒤쪽, 정중앙은 비움 — 드래곤 제단 자리) → **아래 62~100% 물체 없는 넓고 평평한 바닥**. 캐릭터 없음. 약간 어둡게.
> Mobile game lobby background illustration, 1080x1920 portrait. Top 35%: a dark underground cavern ceiling with faint lime-green glowing cracks and hanging broken chains. From 35% to 62% height: giant cracked stone seal gates and obsidian pillars wrapped in silver chains, placed only on the left and right sides and in the back; keep the exact center empty. Bottom 40%: wide flat empty floor of dark obsidian tiles with faint engraved seal circles. No characters. Slightly dark overall. + 공통 문장

## 6. 전투 바닥 `floor-s36.png` — 1장
- **512×512 · 배경 있음 · 상하좌우 이어지는 타일 · 위에서 정면으로.** 어둡고 채도 낮게, 잔잔한 무늬. **빨강·주황 빛 금지**(공격 예고와 헷갈림). 기준 밝기 = `floor-s30`.
> Top-down action game floor texture, 512x512, seamless tile on all four sides. Viewed straight from above, no perspective, no shadows, no objects, no characters. Dark and low saturation, subtle small pattern. Material: dark obsidian stone tiles with thin faded silver seal lines, no red or orange glow. + 공통 문장

## 7. 새 장비 아이콘 `equip-item-<아이디>.png` — 8장
- **512×512 · 완전 투명 · 정면 · 물건 하나 가운데.** 등급은 게임이 테두리·빛 색으로 보여 주므로 **등급 색 없이 중간 톤**으로.
> Game equipment icon, 512x512, fully transparent background, front view, one object centered. {설명} + 공통 문장

| 파일 | 이름 | {설명} |
|---|---|---|
| `equip-item-frost_claw.png` | 서리 발톱 | a dragon claw guard made of pale blue ice crystal with silver bands |
| `equip-item-storm_claw.png` | 뇌명 발톱 | a dragon claw guard of dark steel with yellow lightning engravings |
| `equip-item-obsidian_mail.png` | 흑요석 갑주 | a dragon chest scale armor of black obsidian plates with silver rivets |
| `equip-item-gale_mail.png` | 바람깃 갑주 | a light dragon chest armor made of layered white feathers and thin bronze |
| `equip-item-star_pendant.png` | 별빛 목걸이 | a necklace with a small glowing star crystal in a silver frame |
| `equip-item-abyss_pendant.png` | 심연 목걸이 | a necklace with a dark obsidian gem and faint green glow inside |
| `equip-item-frost_ring.png` | 서리 반지 | a silver ring with a pale blue ice gem |
| `equip-item-life_ring.png` | 생명 반지 | a gold ring shaped like a leaf vine with a small green gem |

## 8. 1부 엔딩 그림(만들기로 확정) `ending-part1.png` — 1장
- **1080×1920 세로 · 배경 있음.** 사람·캐릭터 얼굴 없음(드래곤 실루엣만 작게).
> Mobile game ending illustration, 1080x1920 portrait. Broken silver chains and shattered stone seals scattered on a cliff edge at dawn, a small silhouette of a red dragon flying toward a wide unknown ocean under a clear morning sky, hopeful mood. + 공통 문장

## 9. 납품·검수
- 확인: 투명 가장자리 번짐 없음 · 몬스터 머리 오른쪽 · 같은 단계 일반 3종이 40px에서도 구분 · 40 보스가 플레이어 드래곤처럼 보이지 않음 · 바닥 이음새 없음 · 로비 아래 40%에 물체 없음 · 바닥에 빨강·주황 빛 없음.
- 받은 뒤: 개발 2팀이 가공(보스 512 · 엘리트 384 · 일반 256 WebP, 배경 압축) → 개발 1팀이 36~40에 연결.
