/**
 * 챕터 2 요새(방어선) 강화 (제작자 12/22 승인, 기획 문서 '챕터2_요새강화·디펜스카드수집' A절). 수치는 전부 [임시].
 * - 로비 "요새" 화면에서 골드로 단계 강화. 루비 없음, 전투력(CP)에 안 넣음
 * - 효과는 챕터 2 디펜스 전투에만(src/dev/defense.ts가 fortEffects로 읽음). 챕터 1은 안 봄
 * - 저장: PlayerProgress.ch2.fort(항목 → 단계), 규칙·비용은 여기, 강화 함수는 systems/fortress.ts
 */

export type FortId = 'wall' | 'repair' | 'plate' | 'lastScale' | 'depot' | 'map' | 'slot';

export interface FortItem {
  id: FortId;
  /** 화면 이름 */
  name: string;
  /** 최대 단계 */
  max: number;
  /** 1단계 비용(골드). n단계 비용 = base × costMult^(n−1), 올림 */
  base: number;
  /** 단계당 효과 값(항목마다 단위가 다름: % · 초 · 장 · 칸) */
  per: number;
}

export const FORT_RULES = {
  costMult: 1.35,
  /** 최후의 비늘 기본 무적 시간(ms) — DEF_TUNE.lastScaleMs와 같은 값 */
  lastScaleBaseMs: 2000,
  /** 전술 카드 칸 기본 수 — CARD_RULES.slots와 같은 값 */
  baseSlots: 4,
};

/** 화면 순서 그대로 */
export const FORT_ITEMS: FortItem[] = [
  { id: 'wall', name: '성벽 보강', max: 10, base: 1000, per: 0.015 },
  { id: 'repair', name: '수리 도구', max: 5, base: 1500, per: 0.002 },
  { id: 'plate', name: '비늘 갑판', max: 5, base: 1500, per: 0.01 },
  { id: 'lastScale', name: '최후의 비늘', max: 3, base: 3000, per: 300 },
  { id: 'depot', name: '전술 창고', max: 3, base: 3000, per: 1 },
  { id: 'map', name: '작전 지도', max: 1, base: 10000, per: 1 },
  { id: 'slot', name: '카드 칸', max: 1, base: 10000, per: 1 },
];

export const FORT_IDS: FortId[] = FORT_ITEMS.map((f) => f.id);
export const fortItem = (id: FortId): FortItem => FORT_ITEMS.find((f) => f.id === id)!;

/** 저장 모양: 항목 → 단계(0이면 생략 가능) */
export type FortLevels = Partial<Record<FortId, number>>;

/** 단계를 0~max 정수로 */
export function fortLv(levels: FortLevels | undefined, id: FortId): number {
  const v = Number(levels?.[id] ?? 0);
  return Number.isFinite(v) ? Math.max(0, Math.min(fortItem(id).max, Math.floor(v))) : 0;
}

/** 저장에서 읽은 값 정리: 모르는 항목 버림, 단계는 0~최대 정수, 0은 뺌 */
export function sanitizeFort(raw: unknown): FortLevels {
  const out: FortLevels = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of FORT_IDS) {
    const v = fortLv(raw as FortLevels, id);
    if (v > 0) out[id] = v;
  }
  return out;
}

/** lv단계로 올리는 비용(1 ≤ lv ≤ max). 범위 밖이면 0 */
export function fortCost(id: FortId, lv: number): number {
  const f = fortItem(id);
  if (lv < 1 || lv > f.max) return 0;
  return Math.ceil(f.base * FORT_RULES.costMult ** (lv - 1));
}

/** 한 항목을 0 → max까지 올리는 합 */
export const fortItemTotal = (id: FortId): number => Array.from({ length: fortItem(id).max }, (_, i) => fortCost(id, i + 1)).reduce((a, b) => a + b, 0);
/** 전체 28단계 합(129,501G — 기획 문서 '약 15만'은 어림값) */
export const fortTotalCost = (): number => FORT_IDS.reduce((a, id) => a + fortItemTotal(id), 0);
/** 단계 합(0~28) — 단계별 "권장 요새 단계" 표시용 */
export const fortSum = (levels: FortLevels | undefined): number => FORT_IDS.reduce((a, id) => a + fortLv(levels, id), 0);
export const FORT_MAX_SUM = FORT_ITEMS.reduce((a, f) => a + f.max, 0);
/** 2-n 권장 요새 단계 합 = n [임시] */
export const fortRecommended = (stage: number): number => Math.max(0, Math.min(FORT_MAX_SUM, stage));

/** 전술 창고 단계 → 시작 카드가 될 수 있는 등급 상한(1 일반 · 2 레어 이하 · 3 영웅 이하). 카드 수집 전이라 지금 6장에 등급만 붙임(기획 B-2) */
export const FORT_CARD_TIER: Record<string, number> = { healcrystal: 1, hourglass: 2, firestrike: 3, barrier: 3, ult: 4, berserk: 5 };

/** 전투에 들어가는 효과(모두 0이면 요새 없음과 같음) */
export interface FortEffects {
  /** 방어선 최대 HP 더하기 비율(용의 성벽 +5%/레벨과 더함) */
  linePct: number;
  /** 웨이브 시작마다 최대 HP의 이 비율 회복 */
  waveHealPct: number;
  /** 방어선 피해 감소 비율(비늘 방벽 −4%/레벨과 더함) */
  dmgCut: number;
  /** 최후의 비늘 무적 시간 더하기(ms) */
  lastScaleMs: number;
  /** 판 시작 카드 등급 상한(0 = 없음) */
  startCardTier: number;
  /** 레벨업 무료 새로고침 판당 횟수(광고 새로고침과 별개) */
  freeRerolls: number;
  /** 전술 카드 칸 수 */
  cardSlots: number;
}

export function fortEffects(levels: FortLevels | undefined): FortEffects {
  const lv = (id: FortId) => fortLv(levels, id);
  const per = (id: FortId) => fortItem(id).per;
  return {
    linePct: lv('wall') * per('wall'),
    waveHealPct: lv('repair') * per('repair'),
    dmgCut: lv('plate') * per('plate'),
    lastScaleMs: lv('lastScale') * per('lastScale'),
    startCardTier: lv('depot'),
    freeRerolls: lv('map'),
    cardSlots: FORT_RULES.baseSlots + lv('slot'),
  };
}

/** 단계 합 n을 싼 다음 단계부터 사서 채운 모양(권장 요새 단계 봇 측정 · 화면 안내용). 같은 값이면 화면 순서 앞 항목 */
export function fortCheapest(n: number): FortLevels {
  const lv: FortLevels = {};
  for (let k = 0; k < Math.min(n, FORT_MAX_SUM); k++) {
    let best: FortId | null = null;
    for (const id of FORT_IDS) {
      const c = fortCost(id, fortLv(lv, id) + 1);
      if (c > 0 && (best === null || c < fortCost(best, fortLv(lv, best) + 1))) best = id;
    }
    if (best) lv[best] = fortLv(lv, best) + 1;
  }
  return lv;
}

/** 모든 항목 최대(봇 측정용) */
export const FORT_FULL: FortLevels = Object.fromEntries(FORT_ITEMS.map((f) => [f.id, f.max]));

/** 화면 효과 줄(lv단계일 때). lv 0이면 '없음' */
export function fortEffectText(id: FortId, lv: number): string {
  if (lv <= 0) return '없음';
  const p = fortItem(id).per;
  const pc = (x: number) => +(x * 100).toFixed(1);
  switch (id) {
    case 'wall':
      return `방어선 최대 HP +${pc(lv * p)}%`;
    case 'repair':
      return `웨이브마다 방어선 ${pc(lv * p)}% 회복`;
    case 'plate':
      return `방어선 피해 -${pc(lv * p)}%`;
    case 'lastScale':
      return `최후의 비늘 ${(FORT_RULES.lastScaleBaseMs + lv * p) / 1000}초`;
    case 'depot':
      return ['', '일반 카드 1장 들고 시작', '레어 이하 카드 1장 들고 시작', '영웅 이하 카드 1장 들고 시작'][Math.min(3, lv)];
    case 'map':
      return `무료 새로고침 판당 ${lv}번`;
    case 'slot':
      return `전술 카드 칸 ${FORT_RULES.baseSlots + lv}칸`;
  }
}
