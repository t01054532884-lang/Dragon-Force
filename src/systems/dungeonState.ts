// 던전 저장 칸(1.0.9, 저장 v5) — 모양·빈 값·보정·클라우드 합치기. 규칙은 Dungeon.ts.
// Progress.ts가 이 파일을 불러 쓰므로 여기서는 Progress.ts를 불러오지 않는다(순환 import 방지).
import { DUNGEON_IDS, FORGE, GRADE_ORDER, DUNGEONS, RUNE_HUNT, type DungeonGrade, type DungeonId } from '../data/dungeons';
import { SLOTS, type Slot } from '../data/equipment';
import { SPECIAL_IDS, type SpecialId } from '../data/specials';
import { DRAGON_ORDER, type DragonId } from '../data/dragons';

/** 진행 중인 판(입장하면 저장, 결과를 받으면 지움). 앱이 꺼져도 남아 다음 접속 때 정리한다 */
export interface PendingRun {
  id: string;
  dungeon: DungeonId;
  startedAt: number;
  /** 레벨업: 출격 드래곤 */
  dragonId?: DragonId;
  /** 장비: 고른 단계·부위 */
  tier?: number;
  slot?: Slot;
  /** 룬: 이번 판의 룬 · 섞기 씨앗 · 지금까지 맞힌 횟수(라운드마다 저장) */
  rune?: SpecialId;
  seed?: number;
  hits?: number;
}

export interface DungeonState {
  /** 횟수를 센 날(KST 'YYYY-MM-DD')과 주(주간 미션 키 'wYYYY-MM-DD') — 바뀌면 그 횟수는 0 */
  day: string;
  week: string;
  runs: Record<DungeonId, number>;
  /** 장비 던전이 열린 시각(ms, 0 = 아직) — 그 뒤 KST 월요일 0시마다 단계 +1 */
  equipOpenedAt: number;
  best: { level: DungeonGrade | null; equip: Record<string, DungeonGrade>; rune: number };
  practiced: Record<DungeonId, boolean>;
  seenUnlock: DungeonId[];
  pendingRun?: PendingRun;
}

export const emptyDungeon = (): DungeonState => ({
  day: '',
  week: '',
  runs: { level: 0, equip: 0, rune: 0 },
  equipOpenedAt: 0,
  best: { level: null, equip: {}, rune: 0 },
  practiced: { level: false, equip: false, rune: false },
  seenUnlock: [],
});

const n = (v: unknown, min: number, max: number) => {
  const x = Math.floor(Number(v));
  return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : min;
};
const grade = (v: unknown): DungeonGrade | null => (typeof v === 'string' && (GRADE_ORDER as string[]).includes(v) ? (v as DungeonGrade) : null);
const isId = (v: unknown): v is DungeonId => typeof v === 'string' && (DUNGEON_IDS as string[]).includes(v);

function sanitizePending(v: unknown): PendingRun | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Partial<PendingRun>;
  if (typeof o.id !== 'string' || !isId(o.dungeon)) return undefined;
  const r: PendingRun = { id: o.id.slice(0, 64), dungeon: o.dungeon, startedAt: n(o.startedAt, 0, 1e15) };
  if (o.dungeon === 'level') r.dragonId = typeof o.dragonId === 'string' && (DRAGON_ORDER as string[]).includes(o.dragonId) ? o.dragonId : 'red';
  if (o.dungeon === 'equip') {
    r.tier = n(o.tier, 1, FORGE.maxTier);
    r.slot = typeof o.slot === 'string' && (SLOTS as string[]).includes(o.slot) ? (o.slot as Slot) : 'weapon';
  }
  if (o.dungeon === 'rune') {
    if (typeof o.rune !== 'string' || !(SPECIAL_IDS as string[]).includes(o.rune)) return undefined;
    r.rune = o.rune as SpecialId;
    r.seed = n(o.seed, 0, 0xffffffff);
    r.hits = n(o.hits, 0, RUNE_HUNT.rounds.length);
  }
  return r;
}

/** 손상·범위 밖 값 보정(예전 저장 = 빈 값) */
export function sanitizeDungeon(raw: unknown): DungeonState {
  const d = emptyDungeon();
  if (!raw || typeof raw !== 'object') return d;
  const o = raw as Partial<DungeonState>;
  const runs = (o.runs ?? {}) as Partial<Record<DungeonId, unknown>>;
  const pr = (o.practiced ?? {}) as Partial<Record<DungeonId, unknown>>;
  const best = (o.best ?? {}) as Partial<DungeonState['best']>;
  const equipBest: Record<string, DungeonGrade> = {};
  for (const [k, v] of Object.entries((best.equip ?? {}) as Record<string, unknown>)) {
    const t = Number(k);
    const g = grade(v);
    if (Number.isInteger(t) && t >= 1 && t <= FORGE.maxTier && g) equipBest[String(t)] = g;
  }
  const r: DungeonState = {
    day: typeof o.day === 'string' ? o.day.slice(0, 10) : '',
    week: typeof o.week === 'string' ? o.week.slice(0, 11) : '',
    runs: { level: n(runs.level, 0, DUNGEONS.level.limit), equip: n(runs.equip, 0, DUNGEONS.equip.limit), rune: n(runs.rune, 0, DUNGEONS.rune.limit) },
    equipOpenedAt: n(o.equipOpenedAt, 0, 1e15),
    best: { level: grade(best.level), equip: equipBest, rune: n(best.rune, 0, RUNE_HUNT.rounds.length) },
    practiced: { level: pr.level === true, equip: pr.equip === true, rune: pr.rune === true },
    seenUnlock: [...new Set(Array.isArray(o.seenUnlock) ? o.seenUnlock.filter(isId) : [])],
  };
  const p = sanitizePending(o.pendingRun);
  if (p) r.pendingRun = p;
  return r;
}

const betterGrade = (a: DungeonGrade | null | undefined, b: DungeonGrade | null | undefined) =>
  (GRADE_ORDER.indexOf(a ?? 'F') >= GRADE_ORDER.indexOf(b ?? 'F') ? a : b) ?? null;

/**
 * 클라우드 합치기(기획서 9절): 고른 저장에 다른 저장의 던전 기록을 합친다.
 * 같은 날·같은 주의 횟수는 큰 쪽(다시 하기 방지), 최고 기록·연습 = 좋은 쪽, 장비 단계 = 먼저 열린 시각, seenUnlock = 합집합.
 */
export function mergeDungeon(chosen: DungeonState, other: DungeonState): DungeonState {
  const a = sanitizeDungeon(chosen);
  const b = sanitizeDungeon(other);
  const day = a.day >= b.day ? a.day : b.day;
  const week = a.week >= b.week ? a.week : b.week;
  const daily = (id: DungeonId) => Math.max(a.day === day ? a.runs[id] : 0, b.day === day ? b.runs[id] : 0);
  const equip: Record<string, DungeonGrade> = { ...b.best.equip };
  for (const [k, g] of Object.entries(a.best.equip)) equip[k] = betterGrade(g, equip[k]) ?? g;
  const opened = [a.equipOpenedAt, b.equipOpenedAt].filter((x) => x > 0);
  const r: DungeonState = {
    day,
    week,
    runs: { level: daily('level'), equip: daily('equip'), rune: Math.max(a.week === week ? a.runs.rune : 0, b.week === week ? b.runs.rune : 0) },
    equipOpenedAt: opened.length ? Math.min(...opened) : 0,
    best: { level: betterGrade(a.best.level, b.best.level), equip, rune: Math.max(a.best.rune, b.best.rune) },
    practiced: { level: a.practiced.level || b.practiced.level, equip: a.practiced.equip || b.practiced.equip, rune: a.practiced.rune || b.practiced.rune },
    seenUnlock: [...new Set([...a.seenUnlock, ...b.seenUnlock])],
  };
  if (a.pendingRun) r.pendingRun = a.pendingRun;
  return r;
}
