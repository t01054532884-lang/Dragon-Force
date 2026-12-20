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
  /** 첫 출시는 쉬움만(제작자 12/20 확정). 어려움 자리·준비 중 표시 없음 */
  difficulty: 'easy' as const,
};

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
export interface Ch2Boss { kind: EnemyKind; rank: 'elite1' | 'elite2' | 'boss'; stageId: number; hpMult?: number; phase1Only?: boolean; at: number; /** 소형 엘리트(2-1~2-5 2웨이브): 크기 ×0.8, 돌진 패턴 1개 */ mini?: boolean }
export interface Ch2Wave { groups: Ch2Group[]; bosses: Ch2Boss[]; warn?: 'raid' | 'elite' | 'ranged' | 'boss' }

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

export interface Ch2Stage {
  n: number;
  /** 적 묶음을 가져오는 챕터 1 단계(20+n) */
  stageId: number;
  label: string;
  kinds: Record<Ch2Role, EnemyKind[]>;
  waves: Ch2Wave[];
  /** 권장 편대 전투력(내부 값, 화면은 ×10) */
  recCp: number;
  /** 단계 상자 칸: 25% = 웨이브 5 엘리트, 50% = 중간 보스, 100% = 클리어 */
  chestWaves: [number, number, number];
  /** 저장 키: 난이도 자리를 미리 둠(기획 12/20: ch2:easy:<n>) */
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
  countMult?: number;
}
export const DEFENSE_STAGE_TUNE: Partial<Record<number, Ch2StageTune>> = {
  // 2-10: rift_spawn이 일반 생성·균열 사도 소환 3·솜니르 소환 4로 세 군데서 나와 0/10 → 소환 2, 중간 보스 우르반 체력 ×0.45
  // 14-9(12/20): 2-10 특례 모두 되돌림 — 원인은 챕터 1 MID_EASE 피해 보정(30단계 ×2.0)이었고 디펜스는 그 보정을 안 씀.
  // 2-10이 다른 단계보다 20%p 넘게 낮을 때만 { dropPatterns: { urban: ['spiral'] } }부터 다시 넣는다.
  // → 14-9 봇(단계마다 9판, 0.09): 2-10 1/9 · 나머지 128/171(75%), 방어선 피해 1위 우르반 → 궤도 탄막 빼기를 잠깐 넣었다가
  // → 14-10: 사방 탄막 공통 규칙(방어선 피해 ×0.4, defense.ts barrageWallMult)으로 대신하고 다시 비움
};

/** 단계 보정 swap: 역할별 목록에서 적을 바꾸고 겹치면 하나로 */
function swapKinds(k: Record<Ch2Role, EnemyKind[]>, swap?: Partial<Record<EnemyKind, EnemyKind>>): Record<Ch2Role, EnemyKind[]> {
  if (!swap) return k;
  const out = {} as Record<Ch2Role, EnemyKind[]>;
  for (const r of Object.keys(k) as Ch2Role[]) out[r] = [...new Set(k[r].map((e) => swap[e] ?? e))];
  return out;
}

export function ch2Stage(n: number): Ch2Stage {
  if (!Number.isInteger(n) || n < 1 || n > CH2_STAGE_COUNT) throw new Error(`챕터 2 단계 ${n} 없음`);
  const stageId = 20 + n;
  const st = stageRow(stageId);
  const prev = stageRow(stageId - 1);
  const [e1, e2] = st.eliteSpawns.map((x) => x.eliteId as EnemyKind);
  const mid: Ch2Boss = CH2_REGION_FIRST.includes(n)
    ? { kind: e2, rank: 'elite2', stageId, at: 2000 }
    : { kind: prev.bossId as EnemyKind, rank: 'boss', stageId: prev.id, hpMult: CH2_RULES.midBossHp, phase1Only: true, at: 3000 };
  const waves: Ch2Wave[] = TEMPLATE.map((t, i) => {
    const w = i + 1;
    const bosses: Ch2Boss[] = [];
    if (w === CH2_RULES.eliteWave[0]) bosses.push({ kind: e1, rank: 'elite1', stageId, at: 2000 });
    // 기획 초반 60초: 2-1~2-5 2웨이브 15초(판 시작 약 45초)에 소형 엘리트(첫 엘리트, 체력 ×0.25), 잡으면 전술 카드 1장(엘리트 처치 카드)
    if (w === 2 && n <= CH2_RULES.miniEliteUntil) bosses.push({ kind: e1, rank: 'elite1', stageId, at: 15000, hpMult: CH2_RULES.miniEliteHp, mini: true });
    if (w === CH2_RULES.midBossWave) bosses.push(mid);
    if (w === CH2_RULES.eliteWave[1]) bosses.push({ kind: e2, rank: 'elite2', stageId, at: 2000 });
    if (w === 14 && CH2_REGION_LAST.includes(n)) bosses.push({ kind: prev.eliteSpawns[0].eliteId as EnemyKind, rank: 'elite1', stageId: prev.id, at: 6000 });
    if (w === CH2_RULES.bossWave) bosses.push({ kind: st.bossId as EnemyKind, rank: 'boss', stageId, at: 3000 });
    const groups = n === 1 && EARLY_2_1[i] ? EARLY_2_1[i] : t.groups;
    return { groups: groups.map((g) => ({ ...g })), bosses, warn: t.warn };
  });
  return {
    n,
    stageId,
    label: `2-${n}`,
    kinds: swapKinds(roleKinds(stageId), DEFENSE_STAGE_TUNE[n]?.swap),
    waves,
    recCp: recommendedCp(19 + n, 'easy') * CH2_RULES.formationMult,
    chestWaves: [CH2_RULES.eliteWave[0], CH2_RULES.midBossWave, CH2_RULES.bossWave],
    saveKey: `ch2:${CH2_RULES.difficulty}:${n}`,
    clearGiftKey: `clear:ch2:${CH2_RULES.difficulty}:${n}`,
  };
}

export const CH2_STAGES: Ch2Stage[] = Array.from({ length: CH2_STAGE_COUNT }, (_, i) => ch2Stage(i + 1));
