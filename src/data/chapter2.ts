/**
 * 챕터 2 디펜스 단계표 2-1~2-20(기획팀 docs/plan/기획팀_챕터2_단계구성_2-1_2-20.md, 12/20, 수치 [임시]).
 * 2-n = 챕터 1 (20+n)단계의 일반 3종·엘리트 2종·보스를 그대로 쓴다. 역할(잡몹·돌진·앞줄·원거리·마법)은 적의 행동 종류로 자동으로 고르고,
 * 그 단계에 없는 역할은 같은 지역 묶음의 다른 단계 적으로 채운다(디펜스 전용 방패병·활병·마법사 그림이 오기 전까지).
 * 웨이브는 20단계 모두 15개(v0.4 4절), 웨이브 5 엘리트 1 · 10 중간 보스 · 13 엘리트 2 · 15 최종 보스.
 */
import { ENEMIES, type EnemyKind } from './enemies';
import { STAGES } from './stages';
import { recommendedCp } from './power';

export type Ch2Role = 'chase' | 'rush' | 'tank' | 'ranged' | 'charge' | 'mage';

export const CH2_STAGE_COUNT = 20;

/** 지역 묶음(역할 채우기 범위): A 바다 21~24 · B 사막 25~28 · C 균열 29~30 · D 태엽 31~35 · E 심연 36~40 */
export const CH2_REGIONS: [number, number][] = [[21, 24], [25, 28], [29, 30], [31, 35], [36, 40]];
/** 지역 묶음 첫 단계: 중간 보스 자리에 디펜스 전용 엘리트(흑기사·공성 엘리트) — 그림 전에는 그 단계 엘리트 2를 한 번 더 */
export const CH2_REGION_FIRST = [1, 5, 11, 16];
/** 묶음 마지막: 웨이브 14에 앞 단계 엘리트 1 한 마리 더 */
export const CH2_REGION_LAST = [10, 15, 20];

export const CH2_RULES = {
  waves: 15,
  waveMs: 30_000,
  eliteWave: [5, 13] as const,
  midBossWave: 10,
  /** 소형 엘리트: 2-1~2-N 2웨이브, 체력 배율 [임시] */
  miniEliteUntil: 5,
  miniEliteHp: 0.25,
  bossWave: 15,
  /** 중간 보스: 페이즈 1만, 체력 × 0.6 */
  midBossHp: 0.6,
  /** 권장 편대 전투력 = 쉬움 (19+n) 권장 × 2(편대). recommendedCp에 REC_UP이 이미 들어 있음. 화면 표기는 ×10 */
  formationMult: 2,
  /** 돌진 떼로 보낼 잡몹 기준 속도 */
  rushSpeed: 140,
  stamina: 5,
  /** 단계 상자 루비 배율(제작자 12/20 확정): 절반 → 칸별 10·15·50, 20단계 합 1,500. 골드·카드·재료·레드 조각은 쉬움 (20+n)과 같음 */
  chestRubyMult: 0.5,
};

/** 챕터 2 난이도(제작자 12/22 확정: 쉬움 · 어려움 20단계씩 40단계, 첫 출시에 모두. 매우 어려움 없음) */
export type Ch2Diff = 'easy' | 'hard';
export const CH2_DIFFS: Ch2Diff[] = ['easy', 'hard'];
/**
 * 난이도별 값(기획 검토서 v0.3 · GPT 검토 반영안 12/22). [임시] = 어려움 측정 뒤 바뀔 값. 쉬움은 지금 게임 값 그대로.
 * - recMult: 권장 편대 전투력 = 쉬움 × 1.5
 * - enemyHp · enemyDmg: 적 체력 · 공격 배율(검토서 6절: 권장이 오른 만큼 기본 맞춤 약 1.45 × 어려움 몫 1.10) [임시]
 * - chestRubies · chestGold: 단계 상자 25 · 50 · 100% 칸, fragments: 5단계마다 100% 칸 레드 조각
 * - firstRubies: 처음 깰 때 루비(어려움만, 합 1,950), goldMult: 판 끝 골드 배율(챕터 1 어려움과 같은 1.8), giftMult: 2-5 · 10 · 15 · 20 선물 배수
 */
export const CH2_DIFF: Record<Ch2Diff, {
  recMult: number; enemyHp: number; enemyDmg: number;
  chestRubies: [number, number, number]; chestGold: [number, number, number]; fragments: number;
  firstRubies: (n: number) => number; goldMult: number; giftMult: number; cards: { first: number; repeat: number };
}> = {
  easy: { recMult: 1, enemyHp: 1, enemyDmg: 1, chestRubies: [10, 15, 50], chestGold: [200, 300, 500], fragments: 5, firstRubies: () => 0, goldMult: 1, giftMult: 1, cards: { first: 2, repeat: 1 } },
  hard: {
    recMult: 1.5, enemyHp: 1.45 * 1.1, enemyDmg: 1.45 * 1.1, chestRubies: [15, 25, 75], chestGold: [360, 540, 900], fragments: 10,
    firstRubies: (n) => 50 + (n === 5 || n === 15 ? 150 : n === 10 ? 400 : n === 20 ? 250 : 0), goldMult: 1.8, giftMult: 2, cards: { first: 3, repeat: 2 },
  },
};
export const CH2_DIFF_LABEL: Record<Ch2Diff, string> = { easy: '쉬움', hard: '어려움' };

/** 적 한 종의 디펜스 역할(행동 종류 그대로) */
export function roleOf(kind: EnemyKind): Ch2Role {
  const d = ENEMIES[kind];
  switch (d.behavior) {
    case 'tank': return 'tank';
    case 'ranged': return 'ranged';
    case 'summoner': return 'mage';
    case 'charge': case 'charger': return 'charge';
    default: return d.speed >= CH2_RULES.rushSpeed ? 'rush' : 'chase';
  }
}

const stageRow = (id: number) => {
  const s = STAGES.find((x) => x.id === id);
  if (!s) throw new Error(`stage ${id} 없음`);
  return s;
};

const regionOf = (id: number): [number, number] => CH2_REGIONS.find(([a, b]) => id >= a && id <= b) ?? [21, 40];

/** 역할별 적 목록. 자기 단계 → 같은 지역(가까운 단계 먼저) → 21~40 전체 순으로 채움. 잡몹·돌진은 서로 빌려 씀 */
export function roleKinds(stageId: number): Record<Ch2Role, EnemyKind[]> {
  const out: Record<Ch2Role, EnemyKind[]> = { chase: [], rush: [], tank: [], ranged: [], charge: [], mage: [] };
  for (const k of stageRow(stageId).enemyPool as EnemyKind[]) out[roleOf(k)].push(k);
  // 잡몹·돌진은 같은 잡몹 역할: 자기 단계에 한쪽만 있으면 다른 단계에서 빌리지 않고 그 적을 같이 씀
  if (!out.chase.length) out.chase = out.rush.slice();
  if (!out.rush.length) out.rush = out.chase.slice();
  const [a, b] = regionOf(stageId);
  const near = (from: number, to: number) => {
    const ids: number[] = [];
    for (let i = from; i <= to; i++) if (i !== stageId) ids.push(i);
    return ids.sort((x, y) => Math.abs(x - stageId) - Math.abs(y - stageId));
  };
  for (const ids of [near(a, b), near(21, 40)]) {
    for (const role of Object.keys(out) as Ch2Role[]) {
      if (out[role].length) continue;
      for (const id of ids) {
        const found = (stageRow(id).enemyPool as EnemyKind[]).filter((k) => roleOf(k) === role);
        if (found.length) { out[role] = found.slice(0, 2); break; }
      }
    }
  }
  if (!out.chase.length) out.chase = out.rush.slice();
  if (!out.rush.length) out.rush = out.chase.slice();
  return out;
}

/**
 * shape: 무리 모양(기획 세마리조작 4절) — scatter 넓게 흩어짐, v V자 돌진, column 세로 줄 행군(3줄), diag 양 끝에서 대각선
 * behind: 방패(중갑) 줄 바로 뒤에 숨어 따라오는 잡몹 수(잡몹 총수에서 뺌)
 */
export interface Ch2Group { role: Ch2Role; n: number; at?: number[]; burst?: boolean; side?: 'alt'; shape?: 'scatter' | 'v' | 'column' | 'diag'; behind?: number }
export interface Ch2Boss { kind: EnemyKind; rank: 'elite1' | 'elite2' | 'boss'; stageId: number; hpMult?: number; phase1Only?: boolean; at: number; /** 어려움: 같은 엘리트 두 번째(따라오는 잡몹 무리 없음) */ twin?: boolean; /** 어려움 엘리트 · 보스 변형(ch2HardMods) */ hard?: Ch2HardMods; /** 소형 엘리트(2-1~2-5 2웨이브): 크기 ×0.8, 돌진 패턴 1개 */ mini?: boolean }
export interface Ch2Wave { groups: Ch2Group[]; bosses: Ch2Boss[]; warn?: 'raid' | 'elite' | 'ranged' | 'boss'; mix?: Ch2Mix; sits?: Ch2Sit[]; /** 이 웨이브의 주된 적 역할(묶음 표, 보스 웨이브는 없음) */ main?: Ch2Main }

// ───────── 몹 고유 행동(기획팀 12/21 몹행동 문서 1절) · 상황 웨이브(자리상황웨이브 문서 1절) [임시] ─────────
export const MOB_RULES = {
  /** 원거리형: 방어선 위 5m에서 멈춰 쏨, 쏘기 0.5초 전 빛남, 방어선을 맞히면 머리 위 "!" 2초, 체력 잡몹과 같음, 화면 최대 8
   *  12/21 첫 측정: 7m·체력 ×1.5로 2-1~2-5 봇 통과 85% → 30%(원거리 방어선 피해 2.2배) → 5m·×1.0으로 75% */
  rangedStopM: 5, rangedGlowMs: 500, rangedMarkMs: 2000, rangedHp: 1.0, rangedMax: 8,
  /** 자폭형: 잡몹 속도 ×1.3 곧장 방어선, 체력 잡몹 ×0.6, 3m 안에서 1.3배 부풀며 빨갛게 깜빡·삐(빨라짐), 닿으면 방어선 최대치 3% */
  bomberSpeed: 1.3, bomberHp: 0.6, bomberMax: 6, bomberWarnM: 3, bomberSwell: 1.3, bomberWall: 0.03,
  /** 미리 처치: 그 자리 1.2m 폭발, 주변 적에게 기본 공격 피해 50% */
  bomberBlastM: 1.2, bomberBlast: 0.5,
  /** 2-1~2-5 산호 새끼는 주황 tint · 크기 ×1.3(기획 정정: 가시 복어는 원거리로도 나와 헷갈림) */
  bomberTint: 0xff9a3c, bomberSize: 1.3,
  /** 상황 웨이브: 웨이브 시작 뒤 8초에 몰려옴, 3초 전 예고, 한쪽 몰림 20마리, 방패벽 6, 저격수 5, 자폭 돌격 떼 8×2 */
  sitAt: 8000, sitWarnMs: 3000, sitSwarm: 20, sitShield: 6, sitShieldBehind: 12, sitSniper: 5, sitFront: 14, sitRush: 8, sitRushGap: 5000, sitBombers: 3,
  /** 로그: 예고 뒤 10초 안에 자리를 바꿨는지, 예고부터 20초 동안 방어선 피해 */
  sitSwapMs: 10000, sitWallMs: 20000,
};

/** 자폭형 그림(기존 텍스처 재사용) */
export function bomberKind(n: number): EnemyKind {
  return (n <= 5 ? 'coral_hatchling' : n <= 10 ? 'sand_wisp' : 'lantern_shade') as EnemyKind;
}

/** 웨이브 적 수 대비 원거리·자폭 비율(잡몹 자리에서 바꿔 총수 그대로). fixed는 비율 대신 정확한 수 */
export interface Ch2Mix { ranged?: number; rangedFixed?: number; bomber?: number; bomberFixed?: number; bomberPack?: boolean }

/** 몹행동 문서 1-3 표. w는 1부터. 보스·중간 보스 웨이브에는 자폭 없음 */
export function ch2Mix(n: number, w: number): Ch2Mix | undefined {
  const m: Ch2Mix = {};
  if (n === 1) {
    if (w === 3) m.rangedFixed = 2;
  } else if (n === 2) {
    if ([3, 6, 8].includes(w)) m.ranged = 0.08;
  } else if (n <= 5) {
    if ([3, 6, 8, 12].includes(w)) m.ranged = 0.09;
    if ([4, 7].includes(w)) m.bomber = 0.05;
    if (n === 3 && w === 4) m.bomberFixed = 3;
  } else if (n <= 10) {
    if ([6, 12].includes(w)) m.ranged = 0.15;
    else if ([3, 8].includes(w)) m.ranged = 0.1;
    if ([4, 7, 11].includes(w)) m.bomber = 0.08;
    if (w === 7) m.bomberPack = true;
  } else {
    if ([6, 12].includes(w)) m.ranged = 0.2;
    else if ([3, 8, 14].includes(w)) m.ranged = 0.15;
    if ([4, 7, 11].includes(w)) m.bomber = 0.1;
  }
  if (w === CH2_RULES.midBossWave || w === CH2_RULES.bossWave) delete m.bomber, delete m.bomberFixed;
  return Object.keys(m).length ? m : undefined;
}

/** 상황 A 한쪽 몰림 · B 몰림 + 반대쪽 소형 엘리트 · C 방패벽 · D 원거리 뒤 숨기 · E 자폭 섞인 양옆 돌격 */
export type Ch2SitKind = 'A' | 'B' | 'C' | 'D' | 'E';
export interface Ch2Sit { kind: Ch2SitKind; side: 'left' | 'right' | 'alt'; at: number; elite?: Ch2Boss; hint?: boolean }

/** 자리상황웨이브 문서 1-3 표(2-1~2-10). [웨이브, 상황들, 몰리는 쪽] — 10·15웨이브(보스)에는 없음 */
const SITS: Partial<Record<number, [number, Ch2SitKind[], Ch2Sit['side']?][]>> = {
  1: [[4, ['A'], 'left'], [8, ['C']]],
  2: [[4, ['A'], 'right'], [9, ['B']]],
  3: [[4, ['E']], [8, ['C']]],
  4: [[6, ['D']], [11, ['B']]],
  5: [[4, ['B']], [12, ['D']]],
  6: [[6, ['C']], [11, ['E']]],
  7: [[4, ['B']], [9, ['D']]],
  8: [[6, ['E']], [12, ['C', 'D']]],
  9: [[4, ['A'], 'alt'], [11, ['B']]],
  10: [[4, ['D']], [8, ['C', 'E']]],
  // 관리자팀 12/22: 쉬움 2-11~20 상황 웨이브 5개(5 · 10 · 13 · 15 피함, 그 단계 묶음에서 주된 적과 겹치지 않는 웨이브) [임시]
  12: [[4, ['A'], 'left']],
  14: [[8, ['D']]],
  16: [[9, ['C']]],
  18: [[6, ['E']]],
  20: [[6, ['C', 'D']]],
};
/** 어려움 상황 웨이브(기획 검토서 v0.3 · 40단계 조합표 12/22) [임시] */
const HARD_SITS: Partial<Record<number, [number, Ch2SitKind[], Ch2Sit['side']?][]>> = {
  1: [[4, ['A'], 'left'], [6, ['E']], [8, ['C']], [11, ['A'], 'right']],
  2: [[4, ['A'], 'right'], [7, ['C']], [9, ['B']], [12, ['E']]],
  3: [[4, ['E']], [6, ['D']], [8, ['C']], [11, ['B']]],
  4: [[3, ['A']], [6, ['D']], [8, ['E']], [11, ['B']]],
  5: [[4, ['B']], [7, ['E']], [9, ['C']], [12, ['D']]],
  6: [[3, ['A']], [6, ['C']], [8, ['D']], [11, ['E']]],
  7: [[4, ['B']], [6, ['E']], [9, ['D']], [12, ['C']]],
  8: [[3, ['B']], [6, ['E']], [9, ['A']], [12, ['C', 'D']]],
  9: [[4, ['A'], 'alt'], [7, ['D']], [9, ['C']], [11, ['B']]],
  10: [[4, ['D']], [6, ['A']], [8, ['C', 'E']], [12, ['B']]],
  11: [[4, ['C']], [8, ['E']], [12, ['C', 'D']]],
  12: [[4, ['A']], [7, ['D']], [11, ['C', 'E']]],
  13: [[3, ['E']], [8, ['B']], [12, ['C', 'D']]],
  14: [[4, ['D']], [9, ['C']], [11, ['A', 'E']]],
  15: [[4, ['B']], [8, ['C', 'D']], [12, ['E']]],
  16: [[4, ['E']], [7, ['C', 'D']], [11, ['B']], [12, ['C']]],
  17: [[3, ['C']], [6, ['B']], [9, ['D', 'E']], [12, ['A']]],
  18: [[4, ['D']], [7, ['C', 'E']], [9, ['A']], [12, ['C', 'D']]],
  19: [[3, ['B']], [6, ['C', 'D']], [9, ['E']], [12, ['A', 'E']]],
  20: [[4, ['C', 'E']], [7, ['B']], [9, ['C', 'D']], [12, ['D', 'E']]],
};

/** 드래곤 역할 태그(자리상황웨이브 문서 1-1, 편대 화면 카드 아래 작은 글자 · 봇 상황 자리 바꾸기) */
export type Ch2Tag = '광역' | '단일' | '방패 깨기' | '제어';
export const CH2_TAGS: Record<Ch2Tag, readonly string[]> = {
  광역: ['wind', 'sand', 'howl', 'arcane', 'aurora', 'yellow', 'bahamut', 'crimson', 'forge'],
  단일: ['black', 'crystal', 'chrono', 'steel', 'red', 'white', 'mirror'],
  '방패 깨기': ['red', 'forge', 'void', 'green', 'bloom', 'crystal', 'white', 'stone'],
  제어: ['blue', 'water', 'stone', 'howl', 'silva', 'chrono'],
};
export const dragonTags = (id: string): Ch2Tag[] => (Object.keys(CH2_TAGS) as Ch2Tag[]).filter((t) => CH2_TAGS[t].includes(id));

/** 15웨이브 틀(v0.4 4절·3-1 역할 비율, n은 적 수 배율 곱하기 전) [임시] */
/**
 * 2-1 1~3웨이브(기획팀 12/21 세마리조작 4절, 제작자 "몹이 너무 단조롭다") [임시]: 총수는 그대로, 종류·모양만 섞음.
 * 2-2부터는 아래 TEMPLATE 그대로(영상 확인 뒤 넓힐지 정함).
 */
const EARLY_2_1: Ch2Group[][] = [
  // 기획 초반 60초(12/21): 0~10초 약한 무리만(방패 6 → 22초), 12초 V자 돌진 떼 12마리(8×1.5)를 가운데 드래곤 정면으로(잡몹에서 2 빼서 총수 그대로)
  [{ role: 'chase', n: 20, shape: 'scatter' }, { role: 'rush', n: 8, at: [12000], shape: 'v' }, { role: 'tank', n: 2, at: [22000] }],
  [{ role: 'chase', n: 15 }, { role: 'rush', n: 8, at: [8000, 18000], side: 'alt' }, { role: 'tank', n: 4, at: [4000], behind: 8 }],
  [{ role: 'chase', n: 18, shape: 'column' }, { role: 'rush', n: 8, at: [9000, 19000] }, { role: 'tank', n: 4, at: [3000], behind: 4 }, { role: 'rush', n: 2, at: [15000], shape: 'diag' }],
];

const TEMPLATE: { groups: Ch2Group[]; warn?: Ch2Wave['warn'] }[] = [
  { groups: [{ role: 'chase', n: 30 }] },
  { groups: [{ role: 'chase', n: 35 }] },
  { groups: [{ role: 'chase', n: 32 }, { role: 'rush', n: 8, at: [9000, 19000] }] },
  { groups: [{ role: 'tank', n: 4, at: [3000, 15000] }, { role: 'chase', n: 30 }, { role: 'rush', n: 6, at: [12000] }] },
  { groups: [{ role: 'chase', n: 30 }, { role: 'rush', n: 6, at: [10000] }, { role: 'charge', n: 3, at: [16000] }], warn: 'elite' },
  { groups: [{ role: 'tank', n: 6, at: [3000, 15000] }, { role: 'ranged', n: 6, at: [4500, 16500] }, { role: 'chase', n: 28 }], warn: 'ranged' },
  { groups: [{ role: 'chase', n: 70, burst: true }, { role: 'rush', n: 12, at: [8000, 18000] }], warn: 'raid' },
  { groups: [{ role: 'tank', n: 5, at: [3000] }, { role: 'ranged', n: 6, at: [4500, 16500] }, { role: 'mage', n: 2, at: [6000, 18000] }, { role: 'chase', n: 30 }] },
  { groups: [{ role: 'chase', n: 40 }, { role: 'tank', n: 6, at: [3000, 15000] }, { role: 'ranged', n: 8, at: [4500, 16500] }, { role: 'rush', n: 8, at: [10000] }, { role: 'charge', n: 4, at: [13000] }, { role: 'mage', n: 2, at: [7000] }], warn: 'raid' },
  { groups: [{ role: 'chase', n: 30 }, { role: 'ranged', n: 6, at: [8000, 18000] }], warn: 'boss' },
  { groups: [{ role: 'rush', n: 24, at: [3000, 9000, 15000, 21000], side: 'alt' }, { role: 'chase', n: 25 }] },
  { groups: [{ role: 'tank', n: 8, at: [3000, 12000] }, { role: 'ranged', n: 10, at: [4500, 13500] }, { role: 'mage', n: 3, at: [6000, 15000] }, { role: 'chase', n: 20 }], warn: 'ranged' },
  { groups: [{ role: 'ranged', n: 10, at: [5000, 15000] }, { role: 'chase', n: 30 }, { role: 'charge', n: 4, at: [11000] }], warn: 'elite' },
  { groups: [{ role: 'chase', n: 60, burst: true }, { role: 'tank', n: 8, at: [3000, 13000] }, { role: 'ranged', n: 12, at: [4500, 14500] }, { role: 'rush', n: 10, at: [9000, 19000] }, { role: 'mage', n: 3, at: [7000, 17000] }], warn: 'raid' },
  { groups: [{ role: 'chase', n: 40 }, { role: 'ranged', n: 8, at: [8000, 20000] }], warn: 'boss' },
];

// ───────── 40단계 몬스터 조합(관리자팀 12/22 승인 C안: 웨이브마다 주된 적을 바꾸고 처치형 · 버팀형을 번갈아) [임시] ─────────
/** 주된 적: 떼 · 돌격 · 방패 · 사격 · 돌진 · 술사, 대군(raid) 3종, 방패+사격 2종 */
export type Ch2Main = 'chase' | 'rush' | 'tank' | 'ranged' | 'charge' | 'mage' | 'chaseRaid' | 'rushRaid' | 'mixRaid' | 'tankRanged' | 'tankRangedRaid';
/** 웨이브 묶음: K 처치형(약한 적 많이) · T 버팀형(단단하거나 성벽을 세게 치는 적 적게) · M 혼합 */
export type Ch2Bundle = 'K1' | 'K2' | 'T1' | 'T2' | 'M';
export type Ch2Style = 'kill' | 'hold' | 'mix';
export const CH2_BUNDLE_STYLE: Record<Ch2Bundle, Ch2Style> = { K1: 'kill', K2: 'kill', T1: 'hold', T2: 'hold', M: 'mix' };
export const CH2_STYLE_LABEL: Record<Ch2Style, string> = { kill: '처치형', hold: '버팀형', mix: '혼합' };
/** 보스 웨이브(5 · 10 · 13 · 15)를 뺀 11개 웨이브 순서 */
export const CH2_MAIN_WAVES = [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 14] as const;
export const CH2_BUNDLES: Record<Ch2Bundle, Ch2Main[]> = {
  K1: ['chase', 'rush', 'chase', 'ranged', 'rush', 'chaseRaid', 'tank', 'rush', 'chase', 'ranged', 'mixRaid'],
  K2: ['rush', 'chase', 'ranged', 'chase', 'tank', 'rushRaid', 'chase', 'mage', 'rush', 'chase', 'mixRaid'],
  T1: ['chase', 'tank', 'ranged', 'charge', 'tank', 'ranged', 'charge', 'chase', 'tank', 'ranged', 'tankRanged'],
  T2: ['ranged', 'chase', 'charge', 'tank', 'ranged', 'tank', 'mage', 'charge', 'ranged', 'tank', 'tankRangedRaid'],
  M: ['chase', 'ranged', 'rush', 'tank', 'charge', 'chaseRaid', 'ranged', 'tank', 'rush', 'mage', 'mixRaid'],
};
/** 주된 적별 웨이브 모양(적 수는 아래에서 그 웨이브 원래 틀의 체력 합에 맞춰 늘이고 줄임 → 버팀형은 수가 준 만큼만 단단해짐) */
const MAIN_RECIPE: Record<Ch2Main, { groups: Ch2Group[]; warn?: Ch2Wave['warn'] }> = {
  chase: { groups: [{ role: 'chase', n: 26 }, { role: 'rush', n: 6, at: [12000] }] },
  rush: { groups: [{ role: 'rush', n: 20, at: [3000, 9000, 15000, 21000], side: 'alt' }, { role: 'chase', n: 10 }] },
  tank: { groups: [{ role: 'tank', n: 8, at: [3000, 12000], behind: 4 }, { role: 'chase', n: 10 }] },
  ranged: { groups: [{ role: 'ranged', n: 10, at: [4500, 13500] }, { role: 'tank', n: 2, at: [3000] }, { role: 'chase', n: 12 }], warn: 'ranged' },
  charge: { groups: [{ role: 'charge', n: 8, at: [4000, 12000, 20000] }, { role: 'chase', n: 12 }] },
  mage: { groups: [{ role: 'mage', n: 3, at: [6000, 15000] }, { role: 'tank', n: 3, at: [3000] }, { role: 'chase', n: 14 }] },
  chaseRaid: { groups: [{ role: 'chase', n: 60, burst: true }, { role: 'rush', n: 10, at: [8000, 18000] }], warn: 'raid' },
  rushRaid: { groups: [{ role: 'rush', n: 36, at: [3000, 8000, 13000, 18000], side: 'alt' }, { role: 'chase', n: 20, burst: true }], warn: 'raid' },
  mixRaid: { groups: [{ role: 'chase', n: 45, burst: true }, { role: 'rush', n: 18, at: [6000, 12000, 18000], side: 'alt' }, { role: 'tank', n: 4, at: [3000] }], warn: 'raid' },
  tankRanged: { groups: [{ role: 'tank', n: 8, at: [3000, 13000] }, { role: 'ranged', n: 10, at: [4500, 14500] }, { role: 'chase', n: 12 }], warn: 'ranged' },
  tankRangedRaid: { groups: [{ role: 'tank', n: 10, at: [3000, 13000] }, { role: 'ranged', n: 12, at: [4500, 14500] }, { role: 'chase', n: 30, burst: true }, { role: 'mage', n: 2, at: [7000] }], warn: 'raid' },
};
/** 역할별 기준 체력(적 hp 값 그대로: 떼 14 · 돌격 13 · 방패 40 · 사격 15 · 돌진 24 · 술사 15) — 웨이브 체력 합 맞춤에만 씀 */
const ROLE_HP: Record<Ch2Role, number> = { chase: 14, rush: 13, tank: 40, ranged: 15, charge: 24, mage: 15 };
const groupsHp = (gs: Ch2Group[]) => gs.reduce((a, g) => a + g.n * ROLE_HP[g.role], 0);
/**
 * 단계별 묶음과 떼 · 돌격 적(SEASON2_STAGE_ROWS 전용 몬스터 이름). 바로 앞 단계와 떼 · 묶음이 겹치지 않음,
 * 어려움은 같은 번호 쉬움과 묶음 · 떼가 다름(떼는 같은 지역 옆 단계에서 빌리고, 돌격은 그 단계 쉬움의 떼).
 */
export const CH2_MIX_TABLE: Record<Ch2Diff, [Ch2Bundle, EnemyKind, EnemyKind][]> = {
  easy: ([
    ['K1', 'drift_jelly', 'volt_eel'], ['M', 'volt_eel', 'drift_jelly'], ['T1', 'coral_lump', 'volt_eel'], ['K2', 'storm_gull', 'volt_eel'],
    ['M', 'sand_lurker', 'mirage_fox'], ['T2', 'mirage_fox', 'sand_lurker'], ['K1', 'scorched_hound', 'mirage_fox'], ['T1', 'sand_spirit', 'scorched_hound'],
    ['K2', 'sky_ray', 'dream_moth'], ['M', 'rift_spawn', 'dream_moth'], ['T2', 'cog_rat', 'clock_bat'], ['K1', 'steam_bot', 'cog_rat'],
    ['T1', 'drill_mole', 'cog_rat'], ['K2', 'clock_bat', 'drill_mole'], ['M', 'steam_bot', 'clock_bat'], ['T2', 'chain_wraith', 'seal_wisp'],
    ['K1', 'echo_bat', 'seal_wisp'], ['T1', 'mist_ghost', 'echo_bat'], ['K2', 'lethe_eel', 'mist_ghost'], ['M', 'chain_wraith', 'lethe_eel'],
  ] as [Ch2Bundle, string, string][]).map(([b, c, r]) => [b, c as EnemyKind, r as EnemyKind]),
  hard: ([
    ['T1', 'volt_eel', 'drift_jelly'], ['K2', 'coral_lump', 'volt_eel'], ['M', 'storm_gull', 'coral_lump'], ['T2', 'drift_jelly', 'storm_gull'],
    ['K1', 'mirage_fox', 'sand_lurker'], ['M', 'scorched_hound', 'mirage_fox'], ['T1', 'sand_spirit', 'scorched_hound'], ['K2', 'sand_lurker', 'sand_spirit'],
    ['T2', 'rift_spawn', 'sky_ray'], ['K1', 'sky_ray', 'rift_spawn'], ['M', 'steam_bot', 'cog_rat'], ['T2', 'drill_mole', 'steam_bot'],
    ['K1', 'clock_bat', 'drill_mole'], ['T1', 'cog_rat', 'clock_bat'], ['K2', 'drill_mole', 'steam_bot'], ['M', 'echo_bat', 'chain_wraith'],
    ['T2', 'mist_ghost', 'echo_bat'], ['K1', 'chain_wraith', 'mist_ghost'], ['T1', 'echo_bat', 'lethe_eel'], ['K2', 'mist_ghost', 'chain_wraith'],
  ] as [Ch2Bundle, string, string][]).map(([b, c, r]) => [b, c as EnemyKind, r as EnemyKind]),
};
/** 소환형(술사)은 같은 지역에만 있을 때 씀(지금은 사막 2-5~2-8뿐). 없으면 술사 웨이브는 사격으로 */
function regionMage(stageId: number): EnemyKind[] {
  const [a, b] = regionOf(stageId);
  const out: EnemyKind[] = [];
  for (let id = a; id <= b; id++) for (const k of stageRow(id).enemyPool as EnemyKind[]) if (roleOf(k) === 'mage' && !out.includes(k)) out.push(k);
  return out;
}
/** 주된 적 표를 웨이브 무리로: 그 웨이브 원래 틀의 체력 합에 맞춰 수를 늘이고 줄임. 술사가 없으면 술사 → 사격 */
function mainGroups(main: Ch2Main, w: number, hasMage: boolean): { main: Ch2Main; groups: Ch2Group[]; warn?: Ch2Wave['warn'] } {
  const m: Ch2Main = main === 'mage' && !hasMage ? 'ranged' : main;
  const rec = MAIN_RECIPE[m];
  const base = rec.groups.filter((g) => hasMage || g.role !== 'mage');
  const k = groupsHp(TEMPLATE[w - 1].groups) / groupsHp(base);
  const groups = base.map((g) => {
    // 술사는 소환까지 하니 많아야 4(원래 틀 2~3)
    const n = Math.min(g.role === 'mage' ? 4 : Infinity, Math.max(1, Math.round(g.n * k)));
    const out: Ch2Group = { ...g, n };
    if (g.behind) out.behind = Math.max(0, Math.round(g.behind * k));
    return out;
  });
  return { main: m, groups, warn: rec.warn };
}

export interface Ch2Stage {
  n: number;
  diff: Ch2Diff;
  /** 웨이브 묶음 · 성격(처치형 · 버팀형 · 혼합) */
  bundle: Ch2Bundle;
  style: Ch2Style;
  /** 적 묶음을 가져오는 챕터 1 단계(20+n) */
  stageId: number;
  label: string;
  kinds: Record<Ch2Role, EnemyKind[]>;
  waves: Ch2Wave[];
  /** 권장 편대 전투력(내부 값, 화면은 ×10) */
  recCp: number;
  /** 단계 상자 칸: 25% = 웨이브 5 엘리트, 50% = 중간 보스, 100% = 클리어 */
  chestWaves: [number, number, number];
  /** 저장 키 ch2:<난이도>:<n>(쉬움 ch2:easy:<n>, 어려움 ch2:hard:<n>) */
  saveKey: string;
  clearGiftKey: string;
}

/**
 * 단계별 디펜스 보정(기획 v0.4 14-7, 12/20 [임시]). 원칙은 보정 없음, 꼭 필요한 단계만 여기 한 곳에.
 * summon: 그 적이 소환하는 수를 이 값으로 · hp: 그 적(엘리트·보스) 체력 배율 · countMult: 잡몹 수 배율
 * swap: 일반 생성에서 그 적을 다른 적으로 바꿈(소환으로는 그대로 나옴) · dropPatterns: 그 적이 안 쓰는 패턴 종류
 */
export interface Ch2StageTune {
  swap?: Partial<Record<EnemyKind, EnemyKind>>;
  dropPatterns?: Partial<Record<EnemyKind, string[]>>;
  summon?: Partial<Record<EnemyKind, number>>;
  hp?: Partial<Record<EnemyKind, number>>;
  /** 이 단계에서 그 몹이 주는 피해 배율(성벽 · 드래곤 모두, 관리자팀 12/22 2-10 균열 감시자 비교용) */
  dmg?: Partial<Record<EnemyKind, number>>;
  countMult?: number;
  /** 앞 웨이브(1~waves) 일반 잡몹 수 배율(관리자팀 12/23 2-10: 진 판이 성벽 대부분을 초반 5웨이브에 잃음) */
  earlyCount?: { waves: number; mult: number };
  /** 이 단계 적 탄이 방어선에 주는 피해 배율(기획팀 12/21 미리 승인: 2-18·2-19 원거리 웨이브용 ×0.8) */
  shotMult?: number;
}
/**
 * 단계별 적 수 곡선(12/21 첫 측정 2-1~2-20 봇 10판 → '앞은 쉽게, 뒤는 어렵게' 부드럽게).
 * 목표 통과율 2-1 85% → 2-20 약 40%(평균 55~60%). 값 = 1 + 0.6 × (측정 통과율 − 목표), 0.05 단위.
 * 2차(12/21 단계당 10판, 115/200): 새 값 = 지난 값 × (1 + 0.6 × (통과율 − 목표)).
 * 4차(경험치 보정 뒤 119/200): × (1 + 0.5 × (통과율 − 목표)) × 1.03, 한 번에 ±15%까지.
 * 5차(진화 강화 최대 2번, 109/200): 목표를 구간표로 바꾸고 × (1 + 0.4 × (통과율 − 목표)), −15%~+12%.
 * 7차: 2-20 1.2 → 1.35. 10차(옆 칸 0.6 + 엄호 사격, 구간 95·86·76·74%로 모두 넘침): 보스 체력은 그대로 두고(마지막 웨이브가 길어져 판 시간이 8분을 넘음)
 * 적 수만 구간별 ×1.15 · 1.25 · 1.25 · 1.25, 2-10 ×1.05 · 2-20 ×1.1, 체력 보정을 되돌린 2-3 · 13 · 16 · 18은 ×1.05.
 * 12차(마지막 다듬기, 기획팀): 2-2 · 2-4 ×1.17, 2-3 ×1.2, 나머지는 고정. 다시 잴 때마다 이 줄만 고친다.
 */
/*
 * 13차(관리자팀 12/22, 40단계 조합과 함께): 단계마다 따로 맞춘 값(2-9~13이 0.65 → 0.45 → 1.05 → 1.5 → 0.9로 튐)을 버리고
 * 완만한 곡선 하나로: 2-1 0.70에서 단계마다 +0.045(2-10 1.105 · 2-11 1.15 · 2-20 1.555), 보스 단계 2-10 · 2-20만 × CH2_BOSS_STAGE_COUNT.
 * 어긋나는 단계는 CH2_COUNT_FIX에서만 조금 고친다 [임시]
 */
export const CH2_BOSS_STAGE_COUNT = 0.9;
export const CH2_COUNT_FIX: Partial<Record<number, number>> = {};
export const CH2_COUNT_CURVE: readonly number[] = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const v = (0.7 + 0.045 * i) * (n === 10 || n === 20 ? CH2_BOSS_STAGE_COUNT : 1) * (CH2_COUNT_FIX[n] ?? 1);
  return Math.round(v * 1000) / 1000;
});
/** 2-11부터 약한 편대가 첫 진화 전에 무너지는 것(관리자팀 12/22): 3~7웨이브 적 수 × early, 8~14웨이브 × late로 옮김(총량 비슷) [임시] */
export const CH2_WAVE_SHIFT = { from: 11, early: 0.85, late: 1.1 };

/**
 * 구간별 적 체력 배율(12/21 5차: 승률 목표가 기획팀 구간표로 바뀜 — 2-1~5 80~90% · 2-6~10 72~80% · 2-11~15 62~70% · 2-16~20 55~60%,
 * 보스 단계는 앞 단계 평균 −20%p 이내). 5차 구간 결과 62·52·56·48% → 적 수만 줄이면 경험치·카드도 줄어 효과가 약해서 체력으로 같이 낮춤.
 * 일반·엘리트·보스 모두에 곱함.
 */
// 13차(12/22): 구간마다 계단(0.85 → 0.93 → 0.97)이던 것을 완만하게 — 2-1 0.85에서 단계마다 +0.0065(2-20 0.97)
/**
 * 권장 편대 전투력(12/23 관리자팀 승인): 기준 계정 G1~G6의 실제 편대 합(레드 · 옐로 · 바하무트 loadout cp)을 기준 단계 1 · 10 · 20에 두고 단계마다 곧게 이음, 10단위.
 * G1 9,831 · G2 12,122 · G3 14,756 / G4 15,546 · G5 18,584 · G6 20,665. 화면 표시(편대 화면 권장)와 봇 teamCp:'rec'에만 쓰임(적 능력치는 안 읽음)
 */
export const CH2_REC: Record<Ch2Diff, readonly number[]> = {
  easy: ch2Lerp({ 1: 9831, 10: 12122, 20: 14756 }).map((v) => Math.round(v / 10) * 10),
  hard: ch2Lerp({ 1: 15546, 10: 18584, 20: 20665 }).map((v) => Math.round(v / 10) * 10),
};

/** 기준 단계(1 · 10 · 20) 값 사이를 단계마다 곧게 이음(12/23: 구간 계단 대신 매끄럽게) */
export function ch2Lerp(a: Record<number, number>): number[] {
  const ks = Object.keys(a).map(Number).sort((x, y) => x - y);
  return Array.from({ length: 20 }, (_, i) => {
    const n = i + 1;
    const hi = ks.find((k) => k >= n) ?? ks[ks.length - 1];
    const lo = [...ks].reverse().find((k) => k <= n) ?? ks[0];
    const v = hi === lo ? a[lo] : a[lo] + ((a[hi] - a[lo]) * (n - lo)) / (hi - lo);
    return Math.round(v * 1000) / 1000;
  });
}
// 12/23 실제 육성 계정(G1 쉬움 2-1 · G2 2-10 · G3 2-20 · G4 어려움 2-1 · G5 2-10 · G6 2-20) 기준 [임시]
// 적 피해는 성벽 한 방 상한(12% · 1초 17%) 때문에 앞 단계에서 효과가 작아, 엘리트 · 보스 체력(오래 버티며 더 많이 때림)이 주 수단
/** 쉬움 단계별 적 피해 배율(어려움은 CH2_HARD.dmg) */
export const CH2_EASY_DMG: readonly number[] = ch2Lerp({ 1: 1.6, 20: 1.6 });
/** 쉬움 단계별 적 수 배율 · 엘리트 · 보스 공격 간격 배율(1보다 크면 더 자주) [임시, 12/23] */
export const CH2_EASY_CNT: readonly number[] = ch2Lerp({ 1: 1.3, 20: 1.3 });
export const CH2_EASY_HASTE: readonly number[] = ch2Lerp({ 1: 1.4, 20: 1.4 });
/** 쉬움 단계별 체력 배율 [임시, 12/23] — 역할별로 나눔(관리자팀 12/23): 마지막 보스 · 중간 보스 · 엘리트.
 *  2-1 · 2-10 · 2-20은 셋 다 같은 값(기준 결과 그대로). 사이 단계는 방어선 예산(엘리트 25 · 중간 15 · 마지막 30 · 잡몹 15%)에 맞춰 조절
 *  2-2~2-9: 실제 육성 계정 4판 → 조절 → 4판(최대 2번) → 6판 확인(12/23, 41/48). 바닥선(마지막 28,000 · 중간 7,000 · 가장 튼튼한 엘리트 3,500)보다
 *  낮은 곳은 체력을 바닥선까지 올리고 그 적의 방어선 피해를 같은 비율로 낮춤(DEFENSE_STAGE_TUNE_EASY, 최소 0.5).
 *  2-11~2-19(2-12 제외): 계정만 커져 96%였음 → 세기 s를 2-11 ×1.10 → 2-19 ×1.25 곧게, 체력 · 피해에 √s씩(피해는 DEFENSE_STAGE_TUNE_EASY). 2-15 brassbell은 38,500(×1.161)에서 시작
 *  기준: ch2Lerp({ 1: 3.4, 10: 1.48, 20: 1.45 }) */
export const CH2_EASY_BHP: number[] = [2.563, 1.996, 1.932, 1.783, 1.352, 1.983, 1.802, 1.907, 1.693, 1.48, 1.549, 1.474, 1.569, 1.579, 1.258, 1.597, 1.607, 1.616, 1.625, 1.45];
export const CH2_EASY_MIDHP: number[] = [3.4, 3.187, 1.309, 1.238, 2.547, 1.265, 2.12, 1.162, 1.558, 1.48, 1.549, 1.474, 1.569, 1.579, 1.588, 1.597, 1.607, 1.616, 1.625, 1.45];
export const CH2_EASY_ELHP: number[] = [3.4, 2.066, 1.952, 2.168, 1.096, 2.333, 2.12, 1.907, 1.693, 1.48, 1.549, 1.474, 1.569, 1.579, 1.588, 1.597, 1.607, 1.616, 1.625, 1.45];
export const CH2_HP_CURVE: readonly number[] = Array.from({ length: 20 }, (_, i) => Math.round((0.85 + 0.0065 * i) * 1000) / 1000);

/**
 * 단계별 웨이브 길이(초, 제작자 12/21: 챕터 2 한 판 5~8분·최대 8분, 앞 단계 5분 쪽 · 보스 단계 2-10·2-20은 7~8분 쪽).
 * 30초 × 14 + 마지막 웨이브 약 35초 = 약 455초(첫 측정) → 목표 시간에서 거꾸로: (목표 − 35) / 14.
 * 2-1 330초(5분 30초) · 2-10 450초 · 2-20 470초. 짧아진 만큼 적 수는 √(길이/30)만 줄여 몰려오는 맛은 조금 진하게.
 */
export const CH2_WAVE_SEC: readonly number[] = [
  21, 22, 22.5, 23, 24, 25, 25.5, 26, 26.5, 27,
  27, 27, 27.5, 28, 28, 28.5, 28, 28, 28.5, 28, // 7차: 2-20 클리어 최대 484초 → 29초. 12/22 B: 2-20 최대 491초(마지막 보스 70~85초) → 2-17~20 1초씩 줄임(14웨이브 × 1초)
];

/** 쉬움에만 더하는 단계 보정(12/23 관리자팀: DEFENSE_STAGE_TUNE은 쉬움 · 어려움이 같이 써서 쉬움만 따로). hp · dmg는 몹별로 곱해짐 */
export const DEFENSE_STAGE_TUNE_EASY: Partial<Record<number, Pick<Ch2StageTune, 'hp' | 'dmg'>>> = {
  1: { dmg: { bardor: 1.2 } }, // 12/23 관리자팀: 첫판 마지막 보스 45,111 → 34,000(배율 2.563), 피해 ×1.2 · 6/6
  2: { dmg: { nelrak: 0.76, current_knight: 0.501, vortex_priestess: 0.501 } }, // 바닥선: 마지막 보스 ×1.316, 엘리트 ×1.994
  3: { hp: { spine_puffer: 0.7 }, dmg: { nelrak: 0.889, coral_turtle: 0.552, pearl_siren: 0.552, spine_puffer: 0.7, marencia: 0.85 } }, // 바닥선: 중간 ×1.125, 엘리트 ×1.812 · 가시 복어가 방어선 19~49% · 마렌시아는 바닥선이라 피해로
  4: { dmg: { lumenhart: 0.583, marencia: 0.709 } }, // 바닥선: 마지막 ×1.715, 중간 ×1.41
  5: { dmg: { glass_golem: 0.5, sand_assassin: 0.5 } }, // 바닥선: 엘리트 ×2(피해 0.5에 걸려 3,142까지만)
  8: { dmg: { solaken: 0.533 } }, // 바닥선: 중간 ×1.875
  9: { hp: { dream_moth: 0.7, sky_ray: 0.7, rift_watcher: 0.7 }, dmg: { dream_moth: 0.7, sky_ray: 0.7, rift_watcher: 0.7 } }, // 잡몹이 방어선 97% → 15%
  10: { dmg: { urban: 0.85 } }, // 8b14f80에서 11/20 · 중간 보스 우르반이 방어선 평균 42% → ×0.85로 6/6
  11: { dmg: { cogran: 1.049, steam_hammer: 1.049, gear_thrower: 1.049 } }, // 세기 ×1.1, 보스 · 엘리트 피해 ×1.049
  13: { dmg: { arma: 1.067, boilak: 1.067, armory_chief: 1.067, twin_blade_doll: 1.067 } }, // 세기 ×1.138, 보스 · 엘리트 피해 ×1.067
  14: { dmg: { tempolic: 1.075, arma: 1.075, second_hand: 1.075, bell_ringer: 1.075 } }, // 세기 ×1.156, 보스 · 엘리트 피해 ×1.075
  15: { dmg: { brassbell: 1.084, tempolic: 1.084, boiler_giant: 1.084, second_hand: 1.084 } }, // 세기 ×1.175, 보스 · 엘리트 피해 ×1.084
  16: { dmg: { grimward: 1.093, gate_statue: 1.093, chain_hunter: 1.093 } }, // 세기 ×1.194, 보스 · 엘리트 피해 ×1.093
  17: { hp: { seal_wisp: 0.7 }, dmg: { resonar: 1.101, grimward: 1.101, cave_weaver: 1.101, stalagmite_brute: 1.101, seal_wisp: 0.7 } }, // 세기 ×1.213, 보스 · 엘리트 피해 ×1.101 · 봉인 정령 ×0.7(방어선 39~49%)
  18: { dmg: { vespera: 1.11, resonar: 1.11, crypt_knight: 1.11, bone_giant: 1.11 } }, // 세기 ×1.231, 보스 · 엘리트 피해 ×1.11
  19: { dmg: { oblivia: 1.118, vespera: 1.118, mist_ferryman: 1.118, drowned_titan: 1.118 } }, // 세기 ×1.25, 보스 · 엘리트 피해 ×1.118
};
/** 어려움에만 더하는 단계 보정(12/23 관리자팀: 쉬움과 따로). hp · dmg는 몹별로 곱해짐 */
export const DEFENSE_STAGE_TUNE_HARD: Partial<Record<number, Pick<Ch2StageTune, 'hp' | 'dmg'>>> = {
  1: { dmg: { bardor: 1.4 } },
  2: { dmg: { current_knight: 0.5, vortex_priestess: 0.5, rock_claw: 0.5, nelrak: 1.1 } },
  3: { dmg: { coral_turtle: 0.5, pearl_siren: 0.5, current_knight: 0.5, marencia: 1.222 } },
  4: { dmg: { lighthouse_guard: 0.804, stormbird_queen: 0.804, coral_turtle: 0.804, lumenhart: 0.8 } },
  5: { dmg: { glass_golem: 0.9, sand_assassin: 0.9, lighthouse_guard: 0.9 } },
  7: { dmg: { solaken: 1.227 } },
  8: { dmg: { solaken: 0.821 } },
  9: { dmg: { hashad: 0.886, urban: 0.85 } },
  10: { dmg: { somnir: 1.25, urban: 1.25, dream_warden: 1.25 } }, // 12/28: 30fps · 순간이동 고침 뒤 6/6 → ×1.25로 12판 7/12(58%), ×1.35는 6/12
  11: { dmg: { steam_hammer: 0.8, gear_thrower: 0.8, dream_warden: 0.8, cogran: 0.9 } },
  12: { dmg: { boiler_giant: 0.9, steam_mage: 0.9, steam_hammer: 0.9, boilak: 0.85 } },
  13: { dmg: { arma: 1.1 } },
  14: { dmg: { tempolic: 1.35, second_hand: 1.35, bell_ringer: 1.35, armory_chief: 1.35 } },
  15: { dmg: { brassbell: 0.8 } },
  16: { dmg: { grimward: 1.35, gate_statue: 1.3, chain_hunter: 1.3, boiler_giant: 1.3 } },
  17: { dmg: { cave_weaver: 1.15, stalagmite_brute: 1.15, gate_statue: 1.15 } },
  18: { dmg: { vespera: 1.1, crypt_knight: 1.25, bone_giant: 1.25, cave_weaver: 1.25, resonar: 0.85 } },
  19: { dmg: { mist_ferryman: 1.2, drowned_titan: 1.2, crypt_knight: 1.2 } },
  20: { dmg: { abyssor: 0.9 } }, // 12/23: 예전 값 3/10(30%) → 피해만 ×0.9로 3/6, 체력 59,285 그대로
};
export const DEFENSE_STAGE_TUNE: Partial<Record<number, Ch2StageTune>> = {
  // 2-10: rift_spawn이 일반 생성·균열 사도 소환 3·솜니르 소환 4로 세 군데서 나와 0/10 → 소환 2, 중간 보스 우르반 체력 ×0.45
  // 14-9(12/20): 2-10 특례 모두 되돌림 — 원인은 챕터 1 MID_EASE 피해 보정(30단계 ×2.0)이었고 디펜스는 그 보정을 안 씀.
  // 2-10이 다른 단계보다 20%p 넘게 낮을 때만 { dropPatterns: { urban: ['spiral'] } }부터 다시 넣는다.
  // → 14-9 봇(단계마다 9판, 0.09): 2-10 1/9 · 나머지 128/171(75%), 방어선 피해 1위 우르반 → 궤도 탄막 빼기를 잠깐 넣었다가
  // → 14-10: 사방 탄막 공통 규칙(방어선 피해 ×0.4, defense.ts barrageWallMult)으로 대신하고 다시 비움
  // 12/21 6차(기획팀 15절: 튀는 단계는 그 단계만): 4·5차 20판에서 진 판의 방어선 피해 1~2위 몹 체력을 낮춤. 무너진 웨이브 3~6(원거리 웨이브)
  // 7차: 6차(구간 체력 배율)에서 2-3 9/10 · 2-4 9/10 · 2-13 8/10로 올라와 보정을 약하게, 2-4는 뺌. 6차에서 튄 2-8 · 2-10 · 2-16 추가
  // 11차(기획팀 12/21): 2-3 · 13 · 16 · 18 원거리 · 추격 몹 보정은 엄호 사격이 같은 문제를 풀어 되돌림(두 번 쉬워짐). 보스 보정(2-8 · 2-10)만 남김
  8: { hp: { hashad: 0.85, solaken: 0.85 } }, // 6차 4/10 — 진 판 절반이 웨이브 15(최종 보스 하샤드 남음), 중간 보스 솔라켄 방어선 피해 21%
  // 12/22(관리자팀): 우르반 −13%(42f19ae)는 12판에서 효과가 안 보여 되돌림. 진 판 성벽 피해 45~69%가 균열 감시자 → 가(체력 0.7) · 다(피해 −25%) 비교
  // 12/23(관리자팀): 가(감시자 체력 0.7) + 다(감시자 피해 −25%)를 합친 24판 기준 6/12 · 탱커 4/12 → 웨이브 1~5 잡몹 −15%를 더함
  10: { hp: { somnir: 0.75, urban: 0.85, cloud_whale: 0.8, rift_watcher: 0.7 }, dmg: { rift_watcher: 0.75 }, earlyCount: { waves: 5, mult: 0.85 } }, // 6~8차 보정 그대로(기획팀 12/21 11차: 2-10은 남기고 2-6~9를 올림)
};

// ───────── 어려움 전투(관리자팀 12/22 · 기획 검토서 v0.3 5절 · 7절) [임시] ─────────
export const CH2_HARD = {
  /** 웨이브 5 · 13 같은 엘리트 2마리, 두 번째는 1.5초 늦게(첫 공격 시간차) */
  eliteTwinMs: 1500,
  /** 원거리 · 자폭 비율 ×1.5(잡몹 자리에서 바꿔 총수 그대로 → 돌진 잡몹이 줄어듦) */
  rangedMult: 1.5,
  bomberMult: 1.5,
  /** 엘리트가 늘어난 만큼 일반 잡몹 수 ×0.9 */
  groupMult: 0.9,
  /** 어려움 전용 구간 적 배율(2-1~5 · 6~10 · 11~15 · 16~20). 체력 먼저 0.80까지, 그다음 피해(관리자팀 12/23) [임시] */
  // 12/23 기준 1.0× 6판 방향 측정(상한 120 · 위험 지대 수정 뒤): 체력 1.0 → 2-1 6/6 · 2-5 5/6(너무 쉬움), 1.1 → 2-5 2/6, 1.05 → 2-1 6/6 · 2-5 2/6
  // 2-6~20 체력 0.8에서 2-10 3/5 · 2-13 0/6 · 2-20 0/6 → 피해: 2-13 0.8 1/6 · 0.7 4/6, 2-20 0.7 2/6 · 0.6 3/5 → 사이 값
  // 12/23 실제 육성 계정(G1~G6) 기준으로 다시: 구간 인하(체력 1.05 · 0.8 · 0.8 · 0.8, 피해 1 · 1 · 0.75 · 0.65)를 되돌리고 단계마다 매끄럽게(hp[n-1] · dmg[n-1])
  hp: Array(20).fill(1) as number[],
  dmg: ch2Lerp({ 1: 1.6, 10: 1.6, 20: 1.1 }),
  /** 단계별 적 수 · 엘리트 · 보스 공격 간격 배율(12/23) */
  cnt: ch2Lerp({ 1: 1.3, 10: 1.3, 20: 1 }),
  haste: ch2Lerp({ 1: 1.4, 10: 1.4, 20: 1 }),
  /** 단계별 엘리트 · 보스 체력 배율(12/23) */
  /* 12/23 관리자팀: 쉬움과 같은 방법(역할별 예산 엘리트 35 · 중간 15 · 마지막 35 · 잡몹 5, 바닥선 마지막 46,000 · 중간 15,000 · 엘리트 6,000).
     2-1은 마지막 보스 56,000 · 피해 ×1.4(첫판 보스가 가장 오래 걸리지 않게), 2-2 · 2-3 · 2-6 · 2-7 마지막 보스 54,000(2-20 59,285보다 낮게, 줄인 만큼 피해), 2-11~2-19 마지막 보스 48,000 고르게(2-15 52,000), 어려워지는 정도는 피해로만.
     2-7 · 2-10 · 2-20은 그대로. 피해는 DEFENSE_STAGE_TUNE_HARD. 기준: ch2Lerp({ 1: 3.8, 10: 1.45, 20: 1.07 }) */
  bossHp: [2.646, 2.413, 2.28, 1.837, 1.791, 1.925, 1.821, 1.972, 1.386, 1.45, 1.345, 1.321, 1.3, 1.277, 0.983, 1.235, 1.215, 1.194, 1.175, 1.07],
  /** 중간 보스 · 엘리트 체력 배율(12/23 역할별로 나눔, 기준 단계 2-10 · 2-20은 bossHp와 같음) */
  midHp: [3.8, 3.539, 2.459, 1.961, 2.756, 1.621, 2.233, 1.562, 1.256, 1.45, 1.412, 1.374, 1.336, 1.298, 1.26, 1.222, 1.184, 1.146, 1.108, 1.07],
  eliteHp: [2.47, 2.221, 2.098, 1.984, 1.312, 1.898, 2.233, 1.726, 1.112, 1.45, 1.412, 1.374, 1.336, 1.298, 1.26, 1.222, 1.184, 1.146, 1.108, 1.07],
  /** 어려움 단계 하나만(관리자팀 12/23): 2-1 12판 9/9 → 피해 +10%, 2-20 진 판 8개 중 6개가 웨이브 15(아비소르 성벽 피해 1위) → 체력 30% 아래 +15% 뺌 */
  stage: { 1: { dmg: 1.1 }, 20: { noLowHaste: true } } as Partial<Record<number, { dmg?: number; noLowHaste?: boolean }>>,
  /** 엘리트 체력 30% 아래 공격 간격 −20%(patternSpeed 1 / 0.8) */
  eliteEnrage: { at: 0.3, speed: 1.25 },
};

/** 어려움 보스 변형(다섯 단계마다 하나씩, 앞 구간 것 유지). 예고 시간은 그대로.
 * 12/23 관리자팀: 범위 +10%는 원 · 고리 공격이 성벽에 늘 맞아 효과가 없어 뺌(어려움 102판이 이미 목표보다 어려워 피해 +10%로 바꾸지 않음) */
export interface Ch2HardMods {
  /** 엘리트: 체력 30% 아래 공격 빨라짐 */
  enrage?: { at: number; speed: number };
  /** ① 최종 보스 체력 50% 아래 공격 간격 −10% */
  halfHaste?: number;
  /** 중간 보스: 2페이즈까지(2-6~) · 처음부터 공격 간격 −10%(2-11~) */
  midPhase2?: boolean;
  haste?: number;
  /** ③ 최종 보스 일부 공격 2번 연속(2-11~) */
  echo?: boolean;
  /** ④ 원형 공격 뒤 위험 지대: 디펜스에서는 성벽 3초 지속 피해(기록 이름 hardLinger, 2-16~) */
  linger?: boolean;
  /** ⑤ 최종 보스 체력 30% 아래 공격 +15%(2-16~) */
  lowHaste?: { at: number; speed: number };
}

export function ch2HardMods(n: number, who: 'mid' | 'final' | 'elite'): Ch2HardMods {
  if (who === 'elite') return { enrage: CH2_HARD.eliteEnrage };
  if (who === 'mid') {
    const m: Ch2HardMods = {};
    if (n >= 6) m.midPhase2 = true;
    if (n >= 11) m.haste = 1 / 0.9;
    return m;
  }
  const m: Ch2HardMods = { halfHaste: 1 / 0.9 };
  if (n >= 11) m.echo = true;
  if (n >= 16) {
    m.linger = true;
    if (!CH2_HARD.stage[n]?.noLowHaste) m.lowHaste = { at: 0.3, speed: 1.15 };
  }
  return m;
}

/** 어려움 원거리 · 자폭 비율 */
function hardMix(m: Ch2Mix | undefined): Ch2Mix | undefined {
  if (!m) return m;
  const o: Ch2Mix = { ...m };
  if (o.ranged) o.ranged *= CH2_HARD.rangedMult;
  if (o.rangedFixed) o.rangedFixed = Math.round(o.rangedFixed * CH2_HARD.rangedMult);
  if (o.bomber) o.bomber *= CH2_HARD.bomberMult;
  if (o.bomberFixed) o.bomberFixed = Math.round(o.bomberFixed * CH2_HARD.bomberMult);
  return o;
}

/** 단계 보정 swap: 역할별 목록에서 적을 바꾸고 겹치면 하나로 */
function swapKinds(k: Record<Ch2Role, EnemyKind[]>, swap?: Partial<Record<EnemyKind, EnemyKind>>): Record<Ch2Role, EnemyKind[]> {
  if (!swap) return k;
  const out = {} as Record<Ch2Role, EnemyKind[]>;
  for (const r of Object.keys(k) as Ch2Role[]) out[r] = [...new Set(k[r].map((e) => swap[e] ?? e))];
  return out;
}

export function ch2Stage(n: number, diff: Ch2Diff = 'easy'): Ch2Stage {
  if (!Number.isInteger(n) || n < 1 || n > CH2_STAGE_COUNT) throw new Error(`챕터 2 단계 ${n} 없음`);
  const stageId = 20 + n;
  const st = stageRow(stageId);
  const prev = stageRow(stageId - 1);
  const [e1, e2] = st.eliteSpawns.map((x) => x.eliteId as EnemyKind);
  const mid: Ch2Boss = CH2_REGION_FIRST.includes(n)
    ? { kind: e2, rank: 'elite2', stageId, at: 2000 }
    : { kind: prev.bossId as EnemyKind, rank: 'boss', stageId: prev.id, hpMult: CH2_RULES.midBossHp, phase1Only: true, at: 3000 };
  const [bundle, chaseKind, rushKind] = CH2_MIX_TABLE[diff][n - 1];
  const mages = regionMage(stageId);
  const sitTable = diff === 'hard' ? HARD_SITS : SITS;
  const waves: Ch2Wave[] = TEMPLATE.map((t, i) => {
    const w = i + 1;
    const mi = (CH2_MAIN_WAVES as readonly number[]).indexOf(w);
    const bosses: Ch2Boss[] = [];
    const hard = diff === 'hard';
    // 어려움: 웨이브 5 · 13 같은 엘리트 2마리(두 번째 1.5초 늦게), 엘리트 격노 · 보스 변형
    const el = (b: Ch2Boss): Ch2Boss[] => hard ? [{ ...b, hard: ch2HardMods(n, 'elite') }, { ...b, at: b.at + CH2_HARD.eliteTwinMs, twin: true, hard: ch2HardMods(n, 'elite') }] : [b];
    if (w === CH2_RULES.eliteWave[0]) bosses.push(...el({ kind: e1, rank: 'elite1', stageId, at: 2000 }));
    // 기획 초반 60초: 2-1~2-5 2웨이브 15초(판 시작 약 45초)에 소형 엘리트(첫 엘리트, 체력 ×0.25), 잡으면 전술 카드 1장(엘리트 처치 카드)
    if (w === 2 && n <= CH2_RULES.miniEliteUntil) bosses.push({ kind: e1, rank: 'elite1', stageId, at: 15000, hpMult: CH2_RULES.miniEliteHp, mini: true });
    if (w === CH2_RULES.midBossWave) bosses.push(hard ? { ...mid, hard: mid.rank === 'boss' ? ch2HardMods(n, 'mid') : ch2HardMods(n, 'elite') } : mid);
    if (w === CH2_RULES.eliteWave[1]) bosses.push(...el({ kind: e2, rank: 'elite2', stageId, at: 2000 }));
    // 어려움: 웨이브 14 엘리트는 모든 단계에
    if (w === 14 && (hard || CH2_REGION_LAST.includes(n))) {
      const b: Ch2Boss = { kind: prev.eliteSpawns[0].eliteId as EnemyKind, rank: 'elite1', stageId: prev.id, at: 6000 };
      bosses.push(hard ? { ...b, hard: ch2HardMods(n, 'elite') } : b);
    }
    if (w === CH2_RULES.bossWave) {
      const b: Ch2Boss = { kind: st.bossId as EnemyKind, rank: 'boss', stageId, at: 3000 };
      bosses.push(hard ? { ...b, hard: ch2HardMods(n, 'final') } : b);
    }
    // 쉬움 2-1의 1~3웨이브는 처음 배우는 구간(EARLY_2_1) 그대로(관리자팀 12/22)
    const early = diff === 'easy' && n === 1 && EARLY_2_1[i];
    const mg = !early && mi >= 0 ? mainGroups(CH2_BUNDLES[bundle][mi], w, mages.length > 0) : undefined;
    const shift = n >= CH2_WAVE_SHIFT.from ? (w >= 3 && w <= 7 ? CH2_WAVE_SHIFT.early : w >= 8 && w <= 14 ? CH2_WAVE_SHIFT.late : 1) : 1;
    const gk = shift * (hard ? CH2_HARD.groupMult : 1);
    const groups = (early ? EARLY_2_1[i] : mg ? mg.groups : t.groups).map((g) => (gk === 1 ? g : { ...g, n: Math.max(1, Math.round(g.n * gk)) }));
    const sits: Ch2Sit[] = (sitTable[n] ?? []).filter(([sw]) => sw === w).flatMap(([, kinds, side]) => kinds.map((kind) => {
      // B: 몰리는 쪽은 단계마다 번갈아(홀수 오른쪽), 반대쪽에서 소형 엘리트(2웨이브 소형 엘리트와 같은 값)
      const sd: Ch2Sit['side'] = side ?? (n % 2 ? 'right' : 'left');
      const sit: Ch2Sit = { kind, side: sd, at: MOB_RULES.sitAt };
      if (kind === 'B') sit.elite = { kind: e1, rank: 'elite1', stageId, at: MOB_RULES.sitAt, hpMult: CH2_RULES.miniEliteHp, mini: true };
      if (n === 1 && kind === 'A') sit.hint = true;
      return sit;
    }));
    const wave: Ch2Wave = { groups: groups.map((g) => ({ ...g })), bosses, warn: mg ? mg.warn : t.warn, mix: hard ? hardMix(ch2Mix(n, w)) : ch2Mix(n, w), sits: sits.length ? sits : undefined };
    if (mi >= 0) wave.main = mg ? mg.main : CH2_BUNDLES[bundle][mi];
    return wave;
  });
  const kinds = swapKinds(roleKinds(stageId), DEFENSE_STAGE_TUNE[n]?.swap);
  kinds.chase = [chaseKind];
  kinds.rush = [rushKind];
  if (mages.length) kinds.mage = mages;
  return {
    n,
    diff,
    bundle,
    style: CH2_BUNDLE_STYLE[bundle],
    stageId,
    label: `2-${n}`,
    kinds,
    waves,
    recCp: CH2_REC[diff][n - 1],
    chestWaves: [CH2_RULES.eliteWave[0], CH2_RULES.midBossWave, CH2_RULES.bossWave],
    saveKey: `ch2:${diff}:${n}`,
    clearGiftKey: `clear:ch2:${diff}:${n}`,
  };
}

export const CH2_STAGES: Ch2Stage[] = Array.from({ length: CH2_STAGE_COUNT }, (_, i) => ch2Stage(i + 1));

/**
 * 챕터 2 드래곤 1단계 조절(기획팀 7d5f878, 기획 문서 8-6절, 12/23) [임시]. 챕터 1은 그대로.
 * - CH2_BASIC_MULT: 판 시작 기본 공격 levelMod에 곱함(없는 드래곤은 1)
 * - CH2_UNIQUE1_DMG: 가운데 · 옆 칸 모두, 그 드래곤 고유 ① 카드를 처음 고를 때 levelMod × 이 값(한 번만)
 * - CH2_GEARS_TURRET_COEF: 기어스 포탑 포탄 계수(챕터 1 0.2). 2단계(기획 8-7절, 12/24) 0.17 → 0.145
 * - CH2_CRIMSON_ARC: 크림슨 베기 폭(라디안, 챕터 1 2.2). 2단계 2.75 — 베기 그림 폭도 같은 비율로 넓힘(melee.artArc)
 */
export const CH2_BASIC_MULT: Partial<Record<string, number>> = { white: 1.2, blue: 1.2, forge: 1.3, wind: 1.4, crimson: 1.4, arcane: 1.4, void: 1.2 };
export const CH2_UNIQUE1_DMG = 1.1;
export const CH2_GEARS_TURRET_COEF = 0.145;
export const CH2_CRIMSON_ARC = 2.75;
/**
 * 챕터 2 개성 보강(관리자팀 12/24 dcf69fc 재측정: 크림슨 +16.6 · 크로노 +13.7) [임시]. 챕터 1은 그대로, 한 번에 10~15% 안.
 * - crimson.ranked: 기본 공격이 엘리트 · 보스를 맞힐 때 피해 +12%
 * - chrono.slowed: 기본 공격이 느려진(둔화 · 멈춤) 적을 맞힐 때 피해 +12%
 */
export const CH2_EDGE: Partial<Record<string, { ranked?: number; slowed?: number }>> = { crimson: { ranked: 0.12 }, chrono: { slowed: 0.12 } };
