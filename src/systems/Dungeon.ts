// 던전 3종 규칙(1.0.9, 기획서 v0.3) — 모두 순수 함수(now·난수를 인자로). 수치는 src/data/dungeons.ts.
import { DUNGEONS, DUNGEON_IDS, FORGE, RUNE_HUNT, SKY, gradeRank, type DungeonGrade, type DungeonId } from '../data/dungeons';
import { EQUIPS, type Slot } from '../data/equipment';
import { SPECIAL_IDS, type SpecialId } from '../data/specials';
import { RUNE_RULES } from '../data/runes';
import { DRAGONS, GROWTH, type DragonId } from '../data/dragons';
import { RARITIES, KST_OFFSET_MS, type Rarity } from '../data/economy';
import { spendStamina } from './Mailbox';
import { addMissionProgress, claimAchievements, periodKey, Progress, type EquipmentItem, type PlayerProgress, type Reward } from './Progress';
import { emptyDungeon, type DungeonState, type PendingRun } from './dungeonState';

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const dayKey = (now: number) => periodKey({ period: 'daily', id: '' }, now);
const weekKey = (now: number) => periodKey({ period: 'weekly', id: '' }, now);
/** 그 시각이 속한 주의 KST 월요일 0시(ms) */
export function weekStartMs(now: number): number {
  const kst = now + KST_OFFSET_MS;
  const dayStart = Math.floor(kst / DAY) * DAY;
  const dow = (new Date(dayStart).getUTCDay() + 6) % 7; // 월요일 0
  return dayStart - dow * DAY - KST_OFFSET_MS;
}
/** 다음 초기화까지(ms): 일일 = 다음 KST 자정, 주간 = 다음 KST 월요일 0시 */
export const nextDailyReset = (now: number) => Math.floor((now + KST_OFFSET_MS) / DAY) * DAY + DAY - KST_OFFSET_MS - now;
export const nextWeeklyReset = (now: number) => weekStartMs(now) + WEEK - now;

const dg = (p: PlayerProgress): DungeonState => p.dungeon ?? emptyDungeon();
const setDg = (p: PlayerProgress, d: DungeonState): PlayerProgress => ({ ...p, dungeon: d });

export const dungeonUnlocked = (p: PlayerProgress, id: DungeonId) => {
  const u = DUNGEONS[id].unlock;
  return p.difficulty[u.difficulty].cleared.includes(u.stage);
};
/** 잠김 안내(영어 사전에 그대로 들어가게 문장 통째로 — 해금 조건을 바꾸면 같이) */
const UNLOCK_TEXT: Record<DungeonId, string> = { level: '쉬움 20단계를 깨면 열려요', equip: '어려움 20단계를 깨면 열려요', rune: '매우 어려움 10단계를 깨면 열려요' };
export const unlockText = (id: DungeonId) => UNLOCK_TEXT[id];

/**
 * 날짜가 바뀌었으면 횟수를 0으로, 장비 던전이 막 열렸으면 연 시각을 적는다. 바뀐 게 없으면 같은 객체.
 * 모든 던전 규칙이 먼저 이걸 거친다(화면 표시도).
 * 1.1.0: 날짜는 앞으로만 — 기기 시계를 어제로 돌리면 횟수가 0이 되던 문제(돌렸다 되돌리면 무한 입장). 'YYYY-MM-DD'·'wYYYY-MM-DD'는 글자 비교 = 날짜 비교
 */
export function dungeonTick(p: PlayerProgress, now: number): PlayerProgress {
  const d = dg(p);
  const day = dayKey(now);
  const week = weekKey(now);
  let next = d;
  if (day > d.day) next = { ...next, day, runs: { ...next.runs, level: 0, equip: 0 } };
  if (week > d.week) next = { ...next, week, runs: { ...next.runs, rune: 0 } };
  if (!next.equipOpenedAt && dungeonUnlocked(p, 'equip')) next = { ...next, equipOpenedAt: now };
  return next === p.dungeon ? p : setDg(p, next);
}

/** 장비 던전 열린 단계 = 1 + 연 뒤 지난 KST 월요일 수(최대 5). 아직 안 열렸으면 0 */
export function equipTierOpen(p: PlayerProgress, now: number): number {
  const t = dungeonTick(p, now);
  const at = dg(t).equipOpenedAt;
  if (!at) return 0;
  const weeks = Math.max(0, Math.round((weekStartMs(now) - weekStartMs(at)) / WEEK));
  return Math.min(FORGE.maxTier, 1 + weeks);
}

export const runsLeft = (p: PlayerProgress, id: DungeonId, now: number) => DUNGEONS[id].limit - dg(dungeonTick(p, now)).runs[id];
/** 로비 던전 칸 "남은 n회": 열린 던전의 오늘·이번 주 남은 횟수 합 */
export const totalRunsLeft = (p: PlayerProgress, now: number) => DUNGEON_IDS.filter((id) => dungeonUnlocked(p, id)).reduce((s, id) => s + runsLeft(p, id, now), 0);
export const canPractice = (p: PlayerProgress, id: DungeonId) => dungeonUnlocked(p, id) && !dg(p).practiced[id];

/** 룬 던전 이번 판의 룬: Lv.10이 된 룬은 빼고 균등. 15종 모두 Lv.10이면 아무거나(보상은 골드) */
export function pickHuntRune(p: PlayerProgress, rng: () => number): SpecialId {
  const pool = SPECIAL_IDS.filter((id) => p.specials[id].level < RUNE_RULES.maxLevel);
  const list = pool.length ? pool : SPECIAL_IDS;
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}
export const allRunesMaxed = (p: PlayerProgress) => SPECIAL_IDS.every((id) => p.specials[id].level >= RUNE_RULES.maxLevel);

export type EnterFail = 'locked' | 'noRuns' | 'stamina' | 'practiced' | 'tier';
export type EnterResult =
  | { ok: true; progress: PlayerProgress; run: PendingRun; practice: boolean }
  | { ok: false; reason: EnterFail; progress: PlayerProgress };

/**
 * 입장: 행동력 5 차감 + 횟수 +1 + 진행 중 판 저장을 한 번에(실패·포기 환불 없음).
 * 연습(practice) = 던전마다 처음 1번 무료 — 차감·횟수·보상 없이 practiced만 기록(판은 저장하지 않음).
 * 앞 판이 남아 있으면(앱 종료 등) 먼저 정리한다.
 */
export function enterDungeon(
  p0: PlayerProgress,
  id: DungeonId,
  now: number,
  opts: { practice?: boolean; tier?: number; slot?: Slot } = {},
  rng: () => number = Math.random,
): EnterResult {
  let p = dungeonTick(p0, now);
  if (dg(p).pendingRun) p = resolvePending(p, now, rng).progress;
  if (!dungeonUnlocked(p, id)) return { ok: false, reason: 'locked', progress: p0 };
  const def = DUNGEONS[id];
  const tier = id === 'equip' ? Math.floor(opts.tier ?? 1) : undefined;
  if (tier !== undefined && (tier < 1 || tier > equipTierOpen(p, now))) return { ok: false, reason: 'tier', progress: p0 };
  const run: PendingRun = { id: `dg:${id}:${now}:${Math.floor(rng() * 1e6)}`, dungeon: id, startedAt: now };
  if (id === 'level') run.dragonId = p.selectedDragonId;
  if (id === 'equip') {
    run.tier = tier;
    run.slot = opts.slot ?? 'weapon';
  }
  if (id === 'rune') {
    run.rune = pickHuntRune(p, rng);
    run.seed = Math.floor(rng() * 0xffffffff) >>> 0;
    run.hits = 0;
  }
  if (opts.practice) {
    if (dg(p).practiced[id]) return { ok: false, reason: 'practiced', progress: p0 };
    return { ok: true, practice: true, run, progress: setDg(p, { ...dg(p), practiced: { ...dg(p).practiced, [id]: true } }) };
  }
  if (dg(p).runs[id] >= def.limit) return { ok: false, reason: 'noRuns', progress: p0 };
  const s = spendStamina(p, def.stamina, now);
  if (!s.ok) return { ok: false, reason: 'stamina', progress: p0 };
  let next = s.progress;
  next = setDg(next, { ...dg(next), runs: { ...dg(next).runs, [id]: dg(next).runs[id] + 1 }, pendingRun: run });
  next = addMissionProgress(next, { dungeons: 1 }, now);
  return { ok: true, practice: false, run, progress: next };
}

/** 룬 찾기: 라운드를 맞힐 때마다 저장(중간에 꺼져도 맞힌 만큼 받게). 줄어들지 않음 */
export function recordRuneHit(p: PlayerProgress, runId: string, hits: number): PlayerProgress {
  const pr = dg(p).pendingRun;
  if (!pr || pr.id !== runId || pr.dungeon !== 'rune') return p;
  const h = Math.max(pr.hits ?? 0, Math.min(RUNE_HUNT.rounds.length, Math.floor(hits)));
  return h === pr.hits ? p : setDg(p, { ...dg(p), pendingRun: { ...pr, hits: h } });
}

export type DungeonReward =
  | { kind: 'cards'; dragonId: DragonId; count: number; gold: number }
  | { kind: 'equip'; item: EquipmentItem }
  | { kind: 'rune'; rune: SpecialId; fragments: number; gold: number };

/** 장비 던전 등급 뽑기: S·A·B = 그 단계 표, C·실패 = 일반 확정 */
export function rollEquipRarity(tier: number, grade: DungeonGrade, r: number): Rarity {
  if (grade === 'C' || grade === 'F') return 'common';
  const w = FORGE.rarity[Math.min(FORGE.maxTier, Math.max(1, tier)) - 1];
  const total = RARITIES.reduce((s, k) => s + w[k], 0);
  let x = r * total;
  for (const k of RARITIES) if ((x -= w[k]) < 0) return k;
  return RARITIES[RARITIES.length - 1];
}

/**
 * 판 끝(결과 받기): 진행 중 판과 id가 같을 때만 한 번 지급하고 판을 지운다.
 * 레벨업·장비 = 등급(grade), 룬 = 저장된 맞힌 횟수(hits 인자가 더 크면 그 값).
 */
export function finishDungeon(
  p0: PlayerProgress,
  runId: string,
  result: { grade?: DungeonGrade; hits?: number },
  now: number,
  rng: () => number = Math.random,
): { ok: true; progress: PlayerProgress; reward: DungeonReward; grade: DungeonGrade | null; hits: number; achievements: Reward[] } | { ok: false; progress: PlayerProgress } {
  const p = dungeonTick(p0, now);
  const d = dg(p);
  const pr = d.pendingRun;
  if (!pr || pr.id !== runId) return { ok: false, progress: p0 };
  let next: PlayerProgress = setDg(p, { ...d, pendingRun: undefined });
  const best = { ...d.best, equip: { ...d.best.equip } };
  let reward: DungeonReward;
  let grade: DungeonGrade | null = null;
  let hits = 0;
  if (pr.dungeon === 'level') {
    grade = result.grade ?? 'F';
    const did = pr.dragonId ?? next.selectedDragonId;
    const count = SKY.cards[grade];
    if (next.dragons[did].level >= GROWTH.maxLevel) {
      next = { ...next, gold: next.gold + count * SKY.maxLevelGold };
      reward = { kind: 'cards', dragonId: did, count: 0, gold: count * SKY.maxLevelGold };
    } else {
      next = { ...next, dragons: { ...next.dragons, [did]: { ...next.dragons[did], cards: next.dragons[did].cards + count } } };
      reward = { kind: 'cards', dragonId: did, count, gold: 0 };
    }
    if (gradeRank(grade) > gradeRank(best.level)) best.level = grade;
  } else if (pr.dungeon === 'equip') {
    grade = result.grade ?? 'F';
    const tier = pr.tier ?? 1;
    const rarity = rollEquipRarity(tier, grade, rng());
    const defs = EQUIPS.filter((e) => e.slot === (pr.slot ?? 'weapon'));
    const def = defs[Math.min(defs.length - 1, Math.floor(rng() * defs.length))];
    const item: EquipmentItem = { uid: `e${next.equipment.nextUid}`, itemId: def.id, rarity, level: 1, locked: false };
    next = { ...next, equipment: { ...next.equipment, items: [...next.equipment.items, item], nextUid: next.equipment.nextUid + 1 } };
    reward = { kind: 'equip', item };
    if (gradeRank(grade) > gradeRank(best.equip[String(tier)])) best.equip[String(tier)] = grade;
  } else {
    hits = Math.max(pr.hits ?? 0, Math.min(RUNE_HUNT.rounds.length, Math.floor(result.hits ?? 0)));
    const rune = pr.rune!;
    const frags = hits * RUNE_HUNT.perHit;
    if (allRunesMaxed(next)) {
      next = { ...next, gold: next.gold + frags * RUNE_HUNT.maxedGold };
      reward = { kind: 'rune', rune, fragments: 0, gold: frags * RUNE_HUNT.maxedGold };
    } else {
      next = { ...next, specials: { ...next.specials, [rune]: { ...next.specials[rune], fragments: next.specials[rune].fragments + frags } } };
      reward = { kind: 'rune', rune, fragments: frags, gold: 0 };
    }
    best.rune = Math.max(best.rune, hits);
  }
  next = setDg(next, { ...dg(next), best });
  const a = claimAchievements(next);
  return { ok: true, progress: a.progress, reward, grade, hits, achievements: a.rewards };
}

/** 남아 있는 판 정리(앱을 끄고 다시 켰을 때·포기): 레벨업·장비 = 실패 등급(위로 보상), 룬 = 맞힌 만큼 */
export function resolvePending(p: PlayerProgress, now: number, rng: () => number = Math.random) {
  const pr = dg(p).pendingRun;
  if (!pr) return { progress: p, resolved: null };
  const r = finishDungeon(p, pr.id, { grade: 'F', hits: pr.hits ?? 0 }, now, rng);
  return { progress: r.progress, resolved: r.ok ? r : null };
}

// ── 해금 팝업(5절) ──
/** 열렸는데 아직 팝업을 안 띄운 던전 */
export const pendingDungeonUnlocks = (p: PlayerProgress): DungeonId[] => DUNGEON_IDS.filter((id) => dungeonUnlocked(p, id) && !dg(p).seenUnlock.includes(id));
/** 팝업을 띄우는 순간 저장(닫기 전에 꺼져도 다시 안 뜸) */
export function markDungeonUnlockSeen(p: PlayerProgress, ids: DungeonId[]): PlayerProgress {
  const d = dg(p);
  const add = ids.filter((id) => !d.seenUnlock.includes(id));
  return add.length ? setDg(p, { ...d, seenUnlock: [...d.seenUnlock, ...add] }) : p;
}
/** 목록 카드 "새로 열림" 띠: 열렸고 아직 한 번도 안 들어가 본 던전 */
export const isNewDungeon = (p: PlayerProgress, id: DungeonId) => dungeonUnlocked(p, id) && !dg(p).practiced[id] && dg(p).runs[id] === 0 && !dg(p).pendingRun;

export const dragonShort = (id: DragonId) => DRAGONS[id].short;

// ── 저장과 묶은 창구(화면용) ──
const save = (p: PlayerProgress) => Progress.save(p);
export const Dungeons = {
  /** 화면 진입 때: 날짜 갱신·장비 연 시각·남은 판 정리 */
  tick(now: number) {
    const p = Progress.load();
    let t = dungeonTick(p, now);
    const r = resolvePending(t, now);
    t = r.progress;
    if (t !== p) save(t);
    return { progress: t, resolved: r.resolved };
  },
  enter(id: DungeonId, now: number, opts: { practice?: boolean; tier?: number; slot?: Slot } = {}) {
    const r = enterDungeon(Progress.load(), id, now, opts);
    if (r.ok) save(r.progress);
    return r;
  },
  runeHit(runId: string, hits: number) {
    const p = Progress.load();
    const n = recordRuneHit(p, runId, hits);
    if (n !== p) save(n);
  },
  finish(runId: string, result: { grade?: DungeonGrade; hits?: number }, now: number) {
    const r = finishDungeon(Progress.load(), runId, result, now);
    if (r.ok) save(r.progress);
    return r;
  },
  markSeen(ids: DungeonId[]) {
    const p = Progress.load();
    const n = markDungeonUnlockSeen(p, ids);
    if (n !== p) save(n);
  },
};
