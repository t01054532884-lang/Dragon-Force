import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { difficulty, rankHpMult, STAGES } from '../src/data/stages';
import { chapterOf } from '../src/data/season1';
import { SEASON2_STAGE_ROWS, SEASON2_WAVES } from '../src/data/season2';
import { recommendedCp } from '../src/data/power';
import { ACHIEVEMENTS, maxStage } from '../src/data/economy';
import { hardStage } from '../src/data/hardStages';
import { stageRule, veryHardStage } from '../src/data/veryHardStages';
import { BOSS_P2 } from '../src/data/bossPhase2';
import { swarmModes } from '../src/data/swarms';
import { leaderboardScore } from '../src/data/leaderboard';
import { achievementProgress, claimAchievements, defaultProgress, sanitize, settleRun, type PlayerProgress } from '../src/systems/Progress';
import type { Difficulty } from '../src/data/economy';

// 31~35 「태엽 성채」(1.0.9, 기획팀 31-35단계 기획서 v1.0 — 연구소 60레벨에 맞춰 제작자 12/7)
const st = (id: number) => STAGES.find((s) => s.id === id)!;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('31~35단계 데이터', () => {
  it('5단계 · 챕터 9 · 모든 적·소환 대상 정의 · 35는 챕터 보스', () => {
    expect(SEASON2_STAGE_ROWS.filter((r) => r[0] > 30 && r[0] <= 35).map((r) => r[0])).toEqual(range(31, 35)); // 36~40은 tests/season4.test.ts
    expect(range(31, 35).map((s) => chapterOf(s).id)).toEqual([9, 9, 9, 9, 9]);
    expect(chapterOf(30).id).toBe(8);
    expect(chapterOf(31).name).toBe('태엽 성채');
    for (const id of range(31, 35)) {
      const s = st(id);
      expect(s.chapterId).toBe(9);
      for (const k of [...s.enemyPool, ...s.eliteSpawns.map((e) => e.eliteId), s.bossId]) expect(ENEMIES[k], `${id} ${k}`).toBeDefined();
      const boss = ENEMIES[s.bossId];
      expect(boss.rank).toBe('boss');
      expect(BOSS_P2[s.bossId]).toBeDefined();
      for (const p of [...(boss.patterns ?? []), ...(boss.patterns2 ?? []), ...(ENEMIES[s.eliteSpawns[0].eliteId].patterns ?? []), ...(ENEMIES[s.eliteSpawns[1].eliteId].patterns ?? [])]) if (p.t === 'summon') expect(ENEMIES[p.kind]).toBeDefined();
      expect(s.waveKills).toEqual(SEASON2_WAVES[id]);
      expect(s.durationMs).toBe(720_000);
      expect(swarmModes(id)).toEqual(['rush', 'ring', 'split', 'dart']);
      // 원거리는 셋째 칸에만, 단계마다 1종 이하(31-40 기준선)
      expect(s.enemyPool.filter((k) => ENEMIES[k].behavior === 'ranged').length).toBeLessThanOrEqual(1);
      expect(s.enemyPool.slice(0, 2).every((k) => ENEMIES[k].behavior !== 'ranged')).toBe(true);
    }
    expect(st(35).milestoneBoss).toBe(true);
    expect(rankHpMult(st(35), 'boss')).toBe(1.8);
    expect(rankHpMult(st(31), 'boss')).toBe(1.3);
    // 새 적 25종(일반 12 · 엘리트 8 · 보스 5) + 소환물
    const fresh = new Set(SEASON2_STAGE_ROWS.filter((r) => r[0] > 30 && r[0] < 35).flatMap((r) => [...r[2], ...r[3]]));
    expect(fresh.size).toBe(20);
    expect(new Set(SEASON2_STAGE_ROWS.filter((r) => r[0] > 30 && r[0] <= 35).map((r) => r[4])).size).toBe(5);
    expect(ENEMIES.windup_minion.noReward).toBe(true);
  });
  it('곡사 포탄: 32·34·35 셋째 칸만, 1단계 기준 피해 5 · 5초(봇 측정)', () => {
    const lob = Object.entries(ENEMIES).filter(([, d]) => d.shot?.lob).map(([k]) => k).sort();
    expect(lob).toEqual(['chain_reel', 'clock_mage', 'lantern_shade', 'mortar_gunner']); // 1.1.3: 37·39·40 유령 등불·사슬 물레도 같은 5 · 5초
    expect(ENEMIES.mortar_gunner.shot).toMatchObject({ every: 5000, damage: 5 }); // 기획서 3.6초·9 → 1.0.9 봇으로 5초·5
    expect(ENEMIES.crossbow_doll.shot!.damage).toBeLessThanOrEqual(ENEMIES.crossbow_doll.contactDamage + 1);
  });
  it('적 강도: 30단계 값에서 체력·공격력 +1%/단계(봇 측정), 생성량은 30단계 값에서 멈춤', () => {
    expect(difficulty(31).hp / difficulty(30).hp).toBeCloseTo(1.01, 5);
    expect(difficulty(35).damage / difficulty(34).damage).toBeCloseTo(1.01, 5);
    expect(difficulty(35).spawnRate).toBe(difficulty(30).spawnRate);
  });
  it('권장 전투력: 쉬움 4,056 … 4,440 · 어려움 6,660 … 6,900 · 매우 어려움 6,993 … 7,245, 순서 쉬움 < 어려움 < 매우 어려움', () => {
    expect(range(31, 35).map((s) => recommendedCp(s, 'easy'))).toEqual([4056, 4152, 4248, 4344, 4440]);
    expect(range(31, 35).map((s) => recommendedCp(s, 'hard'))).toEqual([6660, 6720, 6780, 6840, 6900]);
    expect(range(31, 35).map((s) => recommendedCp(s, 'extreme'))).toEqual([6993, 7056, 7119, 7182, 7245]);
    expect(recommendedCp(31, 'hard')).toBe(recommendedCp(30, 'hard') + 60);
    for (const s of range(31, 35)) {
      expect(recommendedCp(s, 'easy')).toBeLessThan(recommendedCp(s, 'hard'));
      expect(recommendedCp(s, 'hard')).toBeLessThan(recommendedCp(s, 'extreme'));
    }
  });
  it('어려움·매우 어려움: 기믹·보스 수·보상(35 +300)·경험치 1.5', () => {
    expect(hardStage(31).specialMechanic.bossPhaseHaste).toBe(0.1);
    expect(hardStage(32).specialMechanic.lingeringZones).toBe(true);
    expect(hardStage(33).specialMechanic.eliteEnrage).toBeDefined();
    expect(hardStage(34).specialMechanic.fanShots).toBe(2);
    expect(hardStage(35).specialMechanic.bossEnrage).toBeDefined();
    expect(hardStage(35).specialMechanic.finale).toBe(true);
    expect(range(31, 35).map((s) => hardStage(s).bossSpawnCount)).toEqual([1, 1, 2, 1, 1]);
    expect(range(31, 35).map((s) => veryHardStage(s).bossSpawnCount)).toEqual([1, 2, 2, 2, 1]);
    expect(veryHardStage(35).soloBossHpMultiplier).toBe(0.75);
    expect(veryHardStage(35).specialMechanic.finale).toBe(true);
    expect(range(31, 35).map((s) => hardStage(s).clearReward.rubies)).toEqual([100, 100, 100, 100, 400]);
    expect(range(31, 35).map((s) => veryHardStage(s).clearReward.rubies)).toEqual([200, 200, 200, 200, 500]);
    expect(hardStage(35).xpMult).toBe(1.5);
    expect(hardStage(31).xpMult).toBe(1.2);
    // 보스 체력: 기획서(31~34 = 30단계 · 35 = 25단계)에서 1.0.9 봇 측정으로 낮춤 — 어려움은 기준 단계의 1.3배, 매우 어려움은 30단계의 2배를 넘지 않게(31~35는 엘리트·일반 몹을 크게 낮추고 보스로 맞춤)
    for (const s of [31, 32, 33, 34]) expect(hardStage(s).pace!.bossHp).toBeLessThan(hardStage(30).pace!.bossHp * 1.3);
    expect(hardStage(35).pace!.bossHp).toBeLessThan(hardStage(25).pace!.bossHp * 1.3);
    for (const s of [31, 32, 33, 34, 35]) expect(veryHardStage(s).pace!.bossHp).toBeLessThan(veryHardStage(30).pace!.bossHp * 2);
  });
  it('1~30 값은 그대로', () => {
    expect(recommendedCp(30, 'easy')).toBe(3960);
    expect(hardStage(30).clearReward.rubies).toBe(900);
    expect(veryHardStage(30).bossSpawnCount).toBe(1);
    expect(chapterOf(29).id).toBe(8);
  });
  it('리더보드: 쉬움 35단계보다 어려움 1단계, 어려움 35보다 매우 어려움 1이 위', () => {
    expect(leaderboardScore('hard', 1, 0)).toBeGreaterThan(leaderboardScore('easy', 35, 999_000));
    expect(leaderboardScore('extreme', 1, 0)).toBeGreaterThan(leaderboardScore('hard', 35, 999_000));
  });
});

describe('31~35 저장 호환·진행', () => {
  const save = (cleared: number[]) => {
    const p0 = defaultProgress();
    const d = (k: Difficulty) => ({ ...p0.difficulty[k], unlocked: cleared, cleared });
    // 1.0.8 저장(최대 30단계)을 JSON으로 왕복 = 예전 세이브 불러오기
    return sanitize(JSON.parse(JSON.stringify({ ...p0, difficulty: { easy: d('easy'), hard: d('hard'), extreme: d('extreme') } })));
  };
  it('30을 깬 예전 세이브: 불러오면 31이 열림(32는 아님), 기록은 그대로', () => {
    const p = save(range(1, 30));
    for (const k of ['easy', 'hard', 'extreme'] as Difficulty[]) {
      expect(p.difficulty[k].cleared).toEqual(range(1, 30));
      expect(p.difficulty[k].unlocked).toContain(31);
      expect(p.difficulty[k].unlocked).not.toContain(32);
    }
  });
  it('29까지 깬 세이브: 30만 열리고 31은 잠김', () => {
    const p = save(range(1, 29));
    expect(p.difficulty.easy.unlocked).toContain(30);
    expect(p.difficulty.easy.unlocked).not.toContain(31);
  });
  it.each(['easy', 'hard', 'extreme'] as Difficulty[])('%s: 31→35 차례로 열리고 35를 깨면 36이 열림(1.1.3), 35 최초 보상, 저장 왕복 유지', (diff) => {
    let p: PlayerProgress = save(range(1, 30));
    for (let s = 31; s <= 35; s++) {
      expect(p.difficulty[diff].unlocked).toContain(s);
      const before = p.rubies;
      p = settleRun(p, `${diff}-${s}`, 100, s + 1, { stageId: s, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: diff }).progress;
      if (diff !== 'easy') expect(p.rubies - before).toBeGreaterThanOrEqual(stageRule(diff, s)!.clearReward.rubies);
    }
    expect(p.difficulty[diff].cleared).toContain(35);
    expect(p.difficulty[diff].unlocked).toContain(36);
    const again = sanitize(JSON.parse(JSON.stringify(p)));
    expect(again.difficulty[diff].cleared).toEqual(range(1, 35));
  });
  it('업적 "태엽 성채 정복": 쉬움 31~35 다섯 개, 루비 300 · 천공 균열 업적은 21~30만 셈', () => {
    expect(ACHIEVEMENTS.find((a) => a.id === 'clock-easy')!.rubies).toBe(300);
    let p = save(range(1, 34));
    expect(achievementProgress(p).find((a) => a.id === 'clock-easy')).toMatchObject({ cur: 4, goal: 5, done: false });
    expect(achievementProgress(p).find((a) => a.id === 'rift-easy')).toMatchObject({ cur: 10, goal: 10 });
    p = save(range(1, 35));
    const r = claimAchievements(p);
    expect(r.progress.claimed).toContain('clock-easy');
    expect(maxStage('easy')).toBe(40); // 1.1.3
  });
});
