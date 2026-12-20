# 챕터 2 출전 편대 화면 (개발 2팀, 2026-12-21)

기획: `docs/plan/기획팀_UI개선안_편대·성장_한장.md` 2·3·5절(dev-1.1.0 f772cff), 관리자팀 승인 12/21(출시 필수).

## 화면 — `src/scenes/FormationScene.ts` (장면 키 `formation`)
- 여는 법: `scene.start('formation', { stage: n })` (n = 챕터 2 단계 1~20). 챕터 2 단계 선택 → 편대 → 출전.
- 위
  - 자리 3칸: 왼쪽 · 가운데(주력) · 오른쪽
  - 시너지 미리보기: 이웃 두 쌍(왼–가운데, 가운데–오른)에 전투와 같은 규칙(`pairSyn`)을 쓰고, 같은 이름은 한 번만 보여요. 배지는 36px이에요.
  - 편대 전투력 / 권장: 세 마리의 `loadout().cp`를 더하고, 권장은 `ch2Stage(n).recCp`예요. 모자라면 주황 글자예요.
- 아래: 드래곤 카드를 한 쪽에 10장(5×2)씩, ◀ ▶로 넘겨요.
  - 카드에 들어가는 것: 역할 배지(`dragonTags`), 속성 색 칩(`ELEMENT_CHIP`), Lv, "출전 · 자리" 띠, 조각 막대
  - 조각 막대: 보유한 드래곤은 다음 승급, 없는 드래곤은 해금까지 남은 조각이에요.
  - 잠긴 카드: 어둡게 + `ch2-card-lock`
  - 거르기: 역할 배지 4개로 거르고, 여러 개를 켜면 합집합이에요.
- 넣기
  - 칸을 탭한 뒤 카드를 탭해요.
  - 칸을 고른 상태에서 출전 중인 드래곤(카드나 칸)을 탭하면 두 칸을 바꿔요.
  - 칸을 안 고르고 카드를 탭하면 빈 칸에 들어가요(가운데 먼저).
  - 끌어서 놓기도 돼요: 카드 → 칸, 칸 → 칸.
- 저장: 마지막 편대 1개, `dragon-force:ch2-formation`(platform `store`, main.ts의 미리 읽는 키 목록에 추가)
  - 저장된 편대가 없으면 전투력 순으로 채워요(1위 = 주력).
- 막기: 빈 칸이 있으면 버튼 글자가 "드래곤 필요"로 바뀌고 버튼이 꺼져요.

## 1팀 연결 1곳
```ts
import { setFormationLaunch } from '../scenes/FormationScene';
setFormationLaunch((game, ids, stage) => startDefense(game, ids, { stage }));
```
- `ids`는 `[주력, 왼쪽, 오른쪽]`으로 이미 바꿔서 넘겨요(`startDefense`의 ids[0] = 메인, 보조 SUB_X 0.2 · 0.8 순서).
- 연결 전에는 개발 서버의 `window.defenseStart`로 시험 출전해요.

## 그림 — `public/art/ch2/form/` (Higgsfield nano_banana_2, 7장 · 10.5크레딧)
| 키 | 크기 | 쓰는 곳 |
|---|---|---|
| `ch2-form-pedestal` | 256×194 | 옆 칸 받침대(회색 성채 돌 · 푸른 룬) |
| `ch2-form-pedestal-main` | 320×254 | 주력 받침대(금테 · 불씨 룬 · 박쥐 날개 장식). 빛은 코드(ADD 타원 숨쉬기) |
| `ch2-form-deploy` | 256×81 | "출전" 띠(진홍 판 + 금테 + 날개 끝). 글자는 코드 |
| `ch2-role-aoe` · `single` · `break` · `control` | 96 | 역할 배지: 마름모 강철 틀(시너지 배지 · 세 갈래 아이콘은 원형, 추천 리본은 띠라 모양이 겹치지 않음) |
- 배경은 새로 만들지 않고 드래곤 화면 배경(`scrbg-dragons`)을 다시 써요.
- 다시 쓰는 그림: `ui-bar-frame/fill`(조각 막대), `ch2-card-lock`, `ch2-syn-*`
