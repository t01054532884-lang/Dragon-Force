import { describe, expect, it } from 'vitest';
import { DUNGEONS, FORGE, RUNE_HUNT, skyGrade, forgeGrade } from '../src/data/dungeons';
import { RARITIES } from '../src/data/economy';
import { SPECIAL_IDS } from '../src/data/specials';
import {
  defaultProgress, eventRng, loadProgress, SAVE_KEY, SAVE_VERSION, sanitize, saveProgress, claimMission, missionProgress, type PlayerProgress, type Store,
} from '../src/systems/Progress';
import {
  dungeonTick, dungeonUnlocked, enterDungeon, equipTierOpen, finishDungeon, markDungeonUnlockSeen, pendingDungeonUnlocks, pickHuntRune, recordRuneHit,
  resolvePending, rollEquipRarity, runsLeft, totalRunsLeft, weekStartMs, nextDailyReset, nextWeeklyReset,
} from '../src/systems/Dungeon';
import { emptyDungeon, mergeDungeon, sanitizeDungeon } from '../src/systems/dungeonState';
import { MISSIONS } from '../src/data/economy';

const KST = (s: string) => Date.parse(`${s}+09:00`);
const T0 = KST('2026-12-16T12:00:00'); // 수요일
const mem = (): Store => {
  const d = new Map<string, string>();
  return { getItem: (k) => d.get(k) ?? null, setItem: (k, v) => void d.set(k, v) };
};
const clear = (p: PlayerProgress, d: 'easy' | 'hard' | 'extreme', upTo: number): PlayerProgress => ({
  ...p,
  difficulty: { ...p.difficulty, [d]: { ...p.difficulty[d], unlocked: Array.from({ length: upTo + 1 }, (_, i) => i + 1), cleared: Array.from({ length: upTo }, (_, i) => i + 1) } },
});
const all = () => clear(clear(clear(defaultProgress(T0), 'easy', 20), 'hard', 20), 'extreme', 10);
const rich = (p: PlayerProgress) => ({ ...p, stamina: { value: 100, regenFrom: T0 } });

describe('해금(쉬움 20 · 어려움 20 · 매우 어려움 10)', () => {
  it('쉬움 19는 잠김, 20이면 레벨업 던전', () => {
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'easy', 19), 'level')).toBe(false);
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'easy', 20), 'level')).toBe(true);
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'hard', 19), 'equip')).toBe(false);
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'hard', 20), 'equip')).toBe(true);
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'extreme', 9), 'rune')).toBe(false);
    expect(dungeonUnlocked(clear(defaultProgress(T0), 'extreme', 10), 'rune')).toBe(true);
  });
  it('잠긴 던전은 입장 불가', () => {
    expect(enterDungeon(rich(defaultProgress(T0)), 'level', T0)).toMatchObject({ ok: false, reason: 'locked' });
  });
});

describe('해금 팝업(5절)', () => {
  it('예전 저장(조건 이미 채움) → 첫 로비에서 한 번에 목록, 본 뒤에는 다시 안 뜸', () => {
    const s = mem();
    const old = { ...all(), saveVersion: 4 } as Record<string, unknown>;
    delete old.dungeon;
    s.setItem(SAVE_KEY, JSON.stringify(old));
    const p = loadProgress(s);
    expect(p.saveVersion).toBe(SAVE_VERSION);
    expect(pendingDungeonUnlocks(p)).toEqual(['level', 'equip', 'rune']);
    const seen = markDungeonUnlockSeen(p, pendingDungeonUnlocks(p));
    expect(pendingDungeonUnlocks(seen)).toEqual([]);
    saveProgress(s, seen);
    expect(pendingDungeonUnlocks(loadProgress(s))).toEqual([]);
  });
  it('클라우드 합친 뒤에도 다시 안 뜸(합집합)', () => {
    const a = { ...emptyDungeon(), seenUnlock: ['level' as const] };
    const b = { ...emptyDungeon(), seenUnlock: ['equip' as const] };
    expect(mergeDungeon(a, b).seenUnlock.sort()).toEqual(['equip', 'level']);
  });
});

describe('횟수·초기화(KST)', () => {
  it('레벨업 하루 3번(1.0.10, 제작자 5→3), 자정이 지나면 다시 3', () => {
    let p = rich(all());
    for (let i = 0; i < 3; i++) {
      const r = enterDungeon(p, 'level', T0 + i);
      expect(r.ok).toBe(true);
      p = r.progress;
      const f = finishDungeon(p, (r as { run: { id: string } }).run.id, { grade: 'B' }, T0 + i);
      p = f.progress;
    }
    expect(runsLeft(p, 'level', T0)).toBe(0);
    expect(enterDungeon(p, 'level', T0 + 10)).toMatchObject({ ok: false, reason: 'noRuns' });
    const late = KST('2026-12-16T23:59:59');
    expect(runsLeft(p, 'level', late)).toBe(0);
    expect(runsLeft(p, 'level', KST('2026-12-17T00:00:00'))).toBe(3);
  });
  it('장비 하루 3번', () => {
    let p = rich(all());
    for (let i = 0; i < 3; i++) p = enterDungeon(p, 'equip', T0 + i, { tier: 1, slot: 'ring' }).progress;
    expect(enterDungeon(p, 'equip', T0 + 9, { tier: 1 })).toMatchObject({ ok: false, reason: 'noRuns' });
  });
  it('룬 주 1번, 일요일 23:59 → 월요일 0:00에 초기화', () => {
    let p = rich(all());
    p = enterDungeon(p, 'rune', T0).progress;
    expect(enterDungeon(p, 'rune', KST('2026-12-20T23:59:59'))).toMatchObject({ ok: false, reason: 'noRuns' });
    expect(runsLeft(p, 'rune', KST('2026-12-21T00:00:00'))).toBe(1);
  });
  it('1.1.0: 기기 시계를 어제·지난주로 돌려도 횟수가 다시 생기지 않음(돌렸다 되돌리기 무한 입장 막기)', () => {
    let p = rich(all());
    for (let i = 0; i < 3; i++) p = enterDungeon(p, 'level', T0 + i).progress;
    p = enterDungeon(p, 'rune', T0).progress;
    const back = KST('2026-12-15T12:00:00'); // 하루 전
    const lastWeek = KST('2026-12-09T12:00:00'); // 지난주
    expect(runsLeft(p, 'level', back)).toBe(0);
    expect(enterDungeon(p, 'level', back)).toMatchObject({ ok: false, reason: 'noRuns' });
    expect(runsLeft(p, 'rune', lastWeek)).toBe(0);
    // 돌렸다가 원래대로 와도 그대로, 진짜 다음 날에는 다시 3
    const t = dungeonTick(p, back);
    expect(t.dungeon.day).toBe(p.dungeon.day);
    expect(runsLeft(t, 'level', T0 + 60_000)).toBe(0);
    expect(runsLeft(t, 'level', KST('2026-12-17T00:00:00'))).toBe(3);
  });
  it('로비 "남은 n회" = 열린 던전 합', () => {
    expect(totalRunsLeft(all(), T0)).toBe(3 + 3 + 1);
    expect(totalRunsLeft(clear(defaultProgress(T0), 'easy', 20), T0)).toBe(3);
  });
  it('다음 초기화 시각', () => {
    expect(nextDailyReset(KST('2026-12-16T23:00:00'))).toBe(3600_000);
    expect(nextWeeklyReset(KST('2026-12-20T23:00:00'))).toBe(3600_000);
    expect(weekStartMs(T0)).toBe(KST('2026-12-14T00:00:00'));
  });
});

describe('장비 단계(월요일마다 +1, 최대 5)', () => {
  it('해금 직후 1단계 → 월요일마다 +1 → 5에서 멈춤', () => {
    const p = dungeonTick(all(), T0);
    expect(p.dungeon.equipOpenedAt).toBe(T0);
    expect(equipTierOpen(p, KST('2026-12-20T23:59:59'))).toBe(1);
    expect(equipTierOpen(p, KST('2026-12-21T00:00:00'))).toBe(2);
    expect(equipTierOpen(p, KST('2027-01-11T00:00:00'))).toBe(5);
    expect(equipTierOpen(p, KST('2027-03-01T00:00:00'))).toBe(5);
  });
  it('안 열린 단계로는 입장 불가', () => {
    expect(enterDungeon(rich(all()), 'equip', T0, { tier: 2 })).toMatchObject({ ok: false, reason: 'tier' });
  });
});

describe('행동력', () => {
  it('4 이하면 입장 불가(아무것도 안 바뀜), 입장하면 5 감소, 실패해도 안 돌아옴', () => {
    const low = { ...all(), stamina: { value: 4, regenFrom: T0 } };
    const no = enterDungeon(low, 'level', T0);
    expect(no).toMatchObject({ ok: false, reason: 'stamina' });
    expect(no.progress).toBe(low);
    const ok = enterDungeon({ ...all(), stamina: { value: 12, regenFrom: T0 } }, 'level', T0);
    expect(ok.progress.stamina.value).toBe(7);
    const f = finishDungeon(ok.progress, (ok as { run: { id: string } }).run.id, { grade: 'F' }, T0);
    expect(f.progress.stamina.value).toBe(7);
  });
  it('연습 판: 행동력·횟수 그대로, 보상 없음, 한 번만', () => {
    const p = { ...all(), stamina: { value: 0, regenFrom: T0 } };
    const r = enterDungeon(p, 'level', T0, { practice: true });
    expect(r.ok).toBe(true);
    expect(r.progress.stamina.value).toBe(0);
    expect(r.progress.dungeon.runs.level).toBe(0);
    expect(r.progress.dungeon.pendingRun).toBeUndefined();
    expect(r.progress.dungeon.practiced.level).toBe(true);
    expect(enterDungeon(r.progress, 'level', T0, { practice: true })).toMatchObject({ ok: false, reason: 'practiced' });
  });
});

describe('보상', () => {
  it('레벨업: 등급별 출격 드래곤 카드 5·4·3·2·1, Lv.40이면 장당 100G', () => {
    for (const [g, n] of [['S', 5], ['A', 4], ['B', 3], ['C', 2], ['F', 1]] as const) {
      const e = enterDungeon(rich(all()), 'level', T0);
      const f = finishDungeon(e.progress, (e as { run: { id: string } }).run.id, { grade: g }, T0);
      expect(f.ok && f.progress.dragons.red.cards).toBe(n);
    }
    const max = rich(all());
    max.dragons.red = { ...max.dragons.red, level: 40 };
    const e = enterDungeon(max, 'level', T0);
    const f = finishDungeon(e.progress, (e as { run: { id: string } }).run.id, { grade: 'S' }, T0);
    expect(f.ok && f.progress.gold - max.gold).toBe(500);
  });
  it('같은 판 두 번 지급 안 됨', () => {
    const e = enterDungeon(rich(all()), 'level', T0);
    const id = (e as { run: { id: string } }).run.id;
    const f = finishDungeon(e.progress, id, { grade: 'S' }, T0);
    expect(finishDungeon(f.progress, id, { grade: 'S' }, T0).ok).toBe(false);
  });
  it('장비 단계별 확률 10만 번이 표와 ±0.3%p 안, C·실패는 일반 확정', () => {
    for (let t = 1; t <= 5; t++) {
      const rng = eventRng(1234 + t, 0);
      const cnt: Record<string, number> = { common: 0, rare: 0, epic: 0, legendary: 0 };
      const N = 100_000;
      for (let i = 0; i < N; i++) cnt[rollEquipRarity(t, 'A', rng())]++;
      for (const r of RARITIES) expect(Math.abs((cnt[r] / N) * 100 - FORGE.rarity[t - 1][r])).toBeLessThan(0.3);
    }
    expect(rollEquipRarity(5, 'C', 0.999)).toBe('common');
    expect(rollEquipRarity(5, 'F', 0.999)).toBe('common');
  });
  it('장비: 고른 부위의 장비 1개', () => {
    const e = enterDungeon(rich(all()), 'equip', T0, { tier: 1, slot: 'necklace' });
    const f = finishDungeon(e.progress, (e as { run: { id: string } }).run.id, { grade: 'S' }, T0);
    expect(f.ok && ['fang', 'rune', 'star_pendant', 'abyss_pendant'].includes(f.progress.equipment.items[0].itemId)).toBe(true);
  });
  it('룬: Lv.10 룬은 빠짐(10만 번 균등 ±0.3%p), 맞힌 횟수 × 3 조각', () => {
    const p = all();
    p.specials[SPECIAL_IDS[0]] = { fragments: 0, unlocked: true, level: 10 };
    const rng = eventRng(99, 0);
    const cnt: Record<string, number> = {};
    for (let i = 0; i < 100_000; i++) {
      const id = pickHuntRune(p, rng);
      cnt[id] = (cnt[id] ?? 0) + 1;
    }
    expect(cnt[SPECIAL_IDS[0]]).toBeUndefined();
    for (const id of SPECIAL_IDS.slice(1)) expect(Math.abs(cnt[id] / 1000 - 100 / 14)).toBeLessThan(0.3);
    const e = enterDungeon(rich(all()), 'rune', T0);
    const run = (e as { run: { id: string; rune: (typeof SPECIAL_IDS)[number] } }).run;
    const f = finishDungeon(recordRuneHit(e.progress, run.id, 3), run.id, {}, T0);
    expect(f.ok && f.progress.specials[run.rune].fragments).toBe(9);
  });
  it('룬: 15종 모두 Lv.10이면 조각 1개 = 20G', () => {
    const p = rich(all());
    for (const id of SPECIAL_IDS) p.specials[id] = { fragments: 0, unlocked: true, level: 10 };
    const e = enterDungeon(p, 'rune', T0);
    const id = (e as { run: { id: string } }).run.id;
    const f = finishDungeon(recordRuneHit(e.progress, id, 5), id, {}, T0);
    expect(f.ok && f.progress.gold - p.gold).toBe(15 * RUNE_HUNT.maxedGold);
  });
});

describe('중간 종료(앱 종료 → 다시 켬)', () => {
  it('룬 찾기는 맞힌 만큼 지급, 같은 룬, 횟수 안 돌아옴', () => {
    const s = mem();
    const e = enterDungeon(rich(all()), 'rune', T0);
    const run = (e as { run: { id: string; rune: (typeof SPECIAL_IDS)[number] } }).run;
    saveProgress(s, recordRuneHit(e.progress, run.id, 2));
    const back = loadProgress(s);
    expect(back.dungeon.pendingRun?.rune).toBe(run.rune);
    const r = resolvePending(back, T0 + 60_000);
    expect(r.progress.dungeon.pendingRun).toBeUndefined();
    expect(r.progress.specials[run.rune].fragments).toBe(6);
    expect(r.progress.dungeon.runs.rune).toBe(1);
  });
  it('레벨업은 실패 등급(위로 카드 1장)', () => {
    const e = enterDungeon(rich(all()), 'level', T0);
    expect(resolvePending(e.progress, T0).progress.dragons.red.cards).toBe(1);
  });
  it('맞힌 횟수는 줄지 않음', () => {
    const e = enterDungeon(rich(all()), 'rune', T0);
    const id = (e as { run: { id: string } }).run.id;
    const p = recordRuneHit(recordRuneHit(e.progress, id, 3), id, 1);
    expect(p.dungeon.pendingRun?.hits).toBe(3);
  });
});

describe('등급 기준', () => {
  it('하늘길: 구슬 S30·A22·B15·C1, 하트 0이면 한 단계 아래', () => {
    expect(skyGrade(30, 1)).toBe('S');
    expect(skyGrade(30, 0)).toBe('A');
    expect(skyGrade(1, 0)).toBe('F');
    expect(skyGrade(0, 3)).toBe('F');
  });
  it('담금질: 10점 만점 S9·A7·B5·C2', () => {
    expect([10, 9, 8, 7, 6, 5, 4, 2, 1, 0].map(forgeGrade)).toEqual(['S', 'S', 'A', 'A', 'B', 'B', 'C', 'C', 'F', 'F']);
  });
});

describe('미션·업적', () => {
  it('주간 "던전 10회 입장"(연습 제외) → 루비 100·행동력 10', () => {
    const m = MISSIONS.find((x) => x.id === 'w-dungeon')!;
    let p = rich(all());
    p = enterDungeon(p, 'level', T0, { practice: true }).progress;
    for (let i = 0; i < 3; i++) {
      const e = enterDungeon(p, 'level', T0 + i);
      p = finishDungeon(e.progress, (e as { run: { id: string } }).run.id, { grade: 'C' }, T0).progress;
    }
    for (let i = 0; i < 3; i++) p = resolvePending(enterDungeon(p, 'equip', T0 + i, { tier: 1 }).progress, T0).progress;
    p = resolvePending(enterDungeon(p, 'rune', T0).progress, T0).progress;
    for (let i = 0; i < 3; i++) p = resolvePending(enterDungeon(p, 'level', KST('2026-12-17T09:00:00') + i).progress, T0).progress; // 레벨업 하루 3번(1.0.10) → 둘째 날 3번 더
    expect(missionProgress(p, m, T0)).toBe(10);
    const before = { ...p, stamina: { value: 20, regenFrom: T0 } };
    const c = claimMission(before, 'w-dungeon', T0);
    expect(c.ok && [c.progress.rubies - before.rubies, c.progress.stamina.value]).toEqual([100, 30]);
  });
  it('업적 3개: 하늘길 S · 담금질 5단계 S · 룬 찾기 5번', () => {
    const e = enterDungeon(rich(all()), 'level', T0);
    const f = finishDungeon(e.progress, (e as { run: { id: string } }).run.id, { grade: 'S' }, T0);
    expect(f.ok && f.achievements.map((a) => a.id)).toContain('dg-sky-s');
    const e2 = enterDungeon(rich(all()), 'rune', T0);
    const id = (e2 as { run: { id: string } }).run.id;
    const f2 = finishDungeon(recordRuneHit(e2.progress, id, 5), id, {}, T0);
    expect(f2.ok && f2.achievements.map((a) => a.id)).toContain('dg-rune-5');
  });
});

describe('저장 v4 → v5·보정·클라우드 합치기', () => {
  it('손상 값 보정', () => {
    const d = sanitizeDungeon({ runs: { level: 99, equip: -3, rune: 'x' }, seenUnlock: ['level', 'boss', 3], best: { equip: { 9: 'S', 2: 'Z', 3: 'A' }, rune: 50 }, pendingRun: { id: 'a', dungeon: 'rune' } });
    expect(d.runs).toEqual({ level: 3, equip: 0, rune: 0 });
    expect(d.seenUnlock).toEqual(['level']);
    expect(d.best.equip).toEqual({ 3: 'A' });
    expect(d.best.rune).toBe(5);
    expect(d.pendingRun).toBeUndefined(); // 룬 판인데 룬이 없으면 버림
    expect(sanitize({ dungeon: 'broken' }).dungeon).toEqual(emptyDungeon());
  });
  it('합치기: 같은 날 횟수 큰 쪽, 지난 날 횟수는 버림, 장비 연 시각은 먼저, 최고 기록은 좋은 쪽', () => {
    const a = { ...emptyDungeon(), day: '2026-12-16', week: 'w2026-12-14', runs: { level: 2, equip: 3, rune: 0 }, equipOpenedAt: 500, best: { level: 'B' as const, equip: { 1: 'A' as const }, rune: 2 } };
    const b = { ...emptyDungeon(), day: '2026-12-15', week: 'w2026-12-14', runs: { level: 5, equip: 3, rune: 1 }, equipOpenedAt: 300, best: { level: 'S' as const, equip: { 1: 'B' as const, 2: 'S' as const }, rune: 1 } };
    const m = mergeDungeon(a, b);
    expect(m.runs).toEqual({ level: 2, equip: 3, rune: 1 });
    expect(m.equipOpenedAt).toBe(300);
    expect(m.best).toEqual({ level: 'S', equip: { 1: 'A', 2: 'S' }, rune: 2 });
  });
  it('던전 정의 수치(기획서 확정)', () => {
    expect([DUNGEONS.level.limit, DUNGEONS.equip.limit, DUNGEONS.rune.limit]).toEqual([3, 3, 1]);
    expect(Object.values(DUNGEONS).every((d) => d.stamina === 5)).toBe(true);
  });
});
