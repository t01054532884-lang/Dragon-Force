import { describe, expect, it } from 'vitest';
import { STAGES, rankHpMult } from '../src/data/stages';
import { ENEMIES } from '../src/data/enemies';
import { SEASON2_STAGE_ROWS, PART1_ENDING } from '../src/data/season2';
import { chapterOf } from '../src/data/season1';
import { ACHIEVEMENTS, MAX_STAGE, REGIONS, maxStage, type Difficulty } from '../src/data/economy';
import { RECOMMENDED_EASY, recommendedCp } from '../src/data/power';
import { hardStage } from '../src/data/hardStages';
import { stageRule, veryHardStage } from '../src/data/veryHardStages';
import { BOSS_P2 } from '../src/data/bossPhase2';

import { REVIVE_RULE, shouldPile } from '../src/systems/revive';
import { shouldShowPart1Ending } from '../src/data/season2';
import { achievementProgress, claimAchievements, defaultProgress, sanitize, settleRun, type PlayerProgress } from '../src/systems/Progress';

// 36~40 「봉인의 심연」(1.1.3, 기획팀 1.1.1 업데이트 기획서 v1.0 1장)
const st = (id: number) => STAGES.find((s) => s.id === id)!;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const save = (cleared: number[]): PlayerProgress => {
  const p = defaultProgress();
  for (const k of ['easy', 'hard', 'extreme'] as Difficulty[]) {
    p.difficulty[k].cleared = [...cleared];
    p.difficulty[k].unlocked = [...cleared];
  }
  return sanitize(JSON.parse(JSON.stringify(p)));
};

describe('36~40단계 데이터', () => {
  it('5단계 · 챕터 10 봉인의 심연 · 기획서 표 1-1 구성 · 모든 적 정의', () => {
    expect(MAX_STAGE).toBe(40);
    expect(SEASON2_STAGE_ROWS.filter((r) => r[0] > 35).map((r) => [r[0], r[4]])).toEqual([
      [36, 'grimward'], [37, 'resonar'], [38, 'vespera'], [39, 'oblivia'], [40, 'abyssor'],
    ]);
    expect(range(36, 40).map((s) => chapterOf(s).id)).toEqual([10, 10, 10, 10, 10]);
    expect(chapterOf(35).id).toBe(9);
    expect(chapterOf(36).name).toBe('봉인의 심연');
    expect(REGIONS.at(-1)).toMatchObject({ name: '봉인의 심연', from: 36, to: 40 });
    for (const id of range(36, 40)) {
      const s = st(id);
      expect(s.chapterId).toBe(10);
      for (const k of [...s.enemyPool, ...s.eliteSpawns.map((e) => e.eliteId), s.bossId]) expect(ENEMIES[k], `${id} ${k}`).toBeDefined();
      expect(BOSS_P2[s.bossId], s.bossId).toBeDefined();
    }
    // 소환물은 보상 없음 · 일반 몹 그림을 씀
    expect(ENEMIES.bone_minion.noReward).toBe(true);
    expect(ENEMIES.bone_minion.texture).toBe('e-bone_soldier');
    expect(ENEMIES.chain_minion.texture).toBe('e-chain_wraith');
  });

  it('40 아비소르: 3페이즈(66% · 33%), 챕터 보스 체력 배율 2.0', () => {
    const b = ENEMIES.abyssor;
    expect(b.phaseAt).toBe(0.66);
    expect(b.phase3At).toBe(0.33);
    expect(b.patterns3?.length).toBeGreaterThan(0);
    expect(rankHpMult(st(40), 'boss')).toBe(2.0);
    expect(rankHpMult(st(36), 'boss')).toBe(1.3);
  });

  it('접촉 피해 3~8, 곡사는 5 · 5초, 저주 두개골 직선 5 · 3.2초, 뼈 병사만 다시 일어남', () => {
    const fresh = new Set(SEASON2_STAGE_ROWS.filter((r) => r[0] > 35).flatMap((r) => r[2]));
    for (const k of fresh) {
      expect(ENEMIES[k].contactDamage, k).toBeGreaterThanOrEqual(3);
      expect(ENEMIES[k].contactDamage, k).toBeLessThanOrEqual(8);
    }
    for (const k of ['lantern_shade', 'chain_reel']) expect(ENEMIES[k].shot).toMatchObject({ lob: true, damage: 5, every: 5000 });
    expect(ENEMIES.skull_caster.shot).toMatchObject({ damage: 5, every: 3200 });
    expect(Object.entries(ENEMIES).filter(([, d]) => d.revive).map(([k]) => k)).toEqual(['bone_soldier']);
    expect(ENEMIES.bone_soldier.revive).toEqual({ hp: 0.3, ms: 1500 });
  });

  it('권장 전투력: 쉬움 +80/단계 3,780 … 4,100, 세 난이도 모두 35보다 크고 쉬움 < 어려움 < 매우 어려움', () => {
    expect(RECOMMENDED_EASY.slice(35)).toEqual([3780, 3860, 3940, 4020, 4100]);
    for (const d of ['easy', 'hard', 'extreme'] as Difficulty[]) {
      for (const s of range(36, 40)) expect(recommendedCp(s, d), `${d} ${s}`).toBeGreaterThan(recommendedCp(s - 1, d));
    }
    for (const s of range(36, 40)) {
      expect(recommendedCp(s, 'easy')).toBeLessThan(recommendedCp(s, 'hard'));
      expect(recommendedCp(s, 'hard')).toBeLessThan(recommendedCp(s, 'extreme'));
    }
  });

  it('어려움 기믹(기획서 1-5)과 매우 어려움 보스 2마리 37·38·39 · 40 피날레', () => {
    expect(hardStage(36).specialMechanic.eliteEcho).toBe(true);
    expect(hardStage(37).specialMechanic.fanShots).toBe(2);
    expect(hardStage(38).bossSpawnCount).toBe(2);
    expect(hardStage(38).specialMechanic.bossKillHaste).toBe(0.1);
    expect(hardStage(39).specialMechanic.lingeringZones).toBe(true);
    expect(hardStage(40).specialMechanic.finale).toBe(true);
    expect(hardStage(40).specialMechanic.bossEnrage?.at).toBe(0.4);
    expect(range(36, 40).map((s) => veryHardStage(s).bossSpawnCount)).toEqual([1, 2, 2, 2, 1]);
    expect(veryHardStage(40).specialMechanic.finale).toBe(true);
    expect(veryHardStage(40).soloBossHpMultiplier).toBe(0.75);
    expect(hardStage(40).clearReward.rubies).toBe(600); // 100 + 1부 마지막 500
    expect(veryHardStage(40).clearReward.rubies).toBeGreaterThanOrEqual(600);
  });

  it('1~35 값은 그대로(권장 전투력·체력 배율·보상)', () => {
    expect(RECOMMENDED_EASY.slice(0, 35).reduce((a, b) => a + b, 0)).toBe(79820); // 1.0.9 값 그대로(36~40은 뒤에 붙이기만)
    expect(rankHpMult(st(35), 'boss')).toBe(1.8);
    expect(rankHpMult(st(30), 'boss')).toBe(2.0);
    expect(hardStage(35).clearReward.rubies).toBe(400);
    expect(chapterOf(31).id).toBe(9);
  });

});

describe('뼈 병사 다시 일어남(기획서 1-2)', () => {
  const bone = { rank: 'normal' as const, revive: { hp: 0.3, ms: 1500 }, revived: false, pileLeft: 0 };
  it('처음 쓰러지면 뼈 더미 · 누운 더미를 맞히거나 이미 일어났으면 진짜 처치', () => {
    expect(shouldPile(bone, 0)).toBe(true);
    expect(shouldPile({ ...bone, pileLeft: 800 }, 1)).toBe(false);
    expect(shouldPile({ ...bone, revived: true }, 0)).toBe(false);
    expect(shouldPile({ ...bone, revive: undefined }, 0)).toBe(false);
    expect(shouldPile({ ...bone, rank: 'elite' }, 0)).toBe(false);
  });
  it('화면에 뼈 더미는 최대 8개, 넘으면 그냥 죽음', () => {
    expect(REVIVE_RULE.max).toBe(8);
    expect(shouldPile(bone, 7)).toBe(true);
    expect(shouldPile(bone, 8)).toBe(false);
  });
});

describe('36~40 진행 · 1부 엔딩 · 업적', () => {
  it.each(['easy', 'hard', 'extreme'] as Difficulty[])('%s: 35를 깨면 36, 36→40 차례로 열리고 41은 없음, 저장 왕복 유지', (diff) => {
    let p = save(range(1, 34));
    p = settleRun(p, `${diff}-35`, 100, 36, { stageId: 35, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: diff }).progress;
    for (let s = 36; s <= 40; s++) {
      expect(p.difficulty[diff].unlocked).toContain(s);
      const before = p.rubies;
      p = settleRun(p, `${diff}-${s}`, 100, s + 1, { stageId: s, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: diff }).progress;
      if (diff !== 'easy') expect(p.rubies - before).toBeGreaterThanOrEqual(stageRule(diff, s)!.clearReward.rubies);
    }
    expect(p.difficulty[diff].unlocked).not.toContain(41);
    expect(maxStage(diff)).toBe(40);
    expect(sanitize(JSON.parse(JSON.stringify(p))).difficulty[diff].cleared).toEqual(range(1, 40));
  });

  it('40 최초 보상은 한 번만(같은 난이도 다시 깨도 더 안 줌)', () => {
    let p = save(range(1, 39));
    p = settleRun(p, 'h-40a', 100, 41, { stageId: 40, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: 'hard' }).progress;
    const r1 = p.rubies;
    p = settleRun(p, 'h-40b', 100, 41, { stageId: 40, cleared: true, elapsedMs: 400_000, normalKills: 300, eliteKills: 2, difficulty: 'hard' }).progress;
    expect(p.rubies - r1).toBeLessThan(hardStage(40).clearReward.rubies);
  });

  it('1부 엔딩: 난이도마다 40을 처음 깰 때만, 글은 4줄 + 2부 예고', () => {
    expect(shouldShowPart1Ending(40, range(1, 39))).toBe(true);
    expect(shouldShowPart1Ending(40, range(1, 40))).toBe(false);
    expect(shouldShowPart1Ending(39, range(1, 38))).toBe(false);
    expect(PART1_ENDING.lines).toHaveLength(4);
    for (const s of [PART1_ENDING.title, PART1_ENDING.next, ...PART1_ENDING.lines]) expect(s).not.toMatch(/[·—()]/);
  });

  it('업적: 봉인의 심연 정복 300(쉬움 36~40) · 1부 완결 500(쉬움 40)', () => {
    expect(ACHIEVEMENTS.find((a) => a.id === 'abyss-easy')!.rubies).toBe(300);
    expect(ACHIEVEMENTS.find((a) => a.id === 'part1-clear')!.rubies).toBe(500);
    let p = save(range(1, 39));
    expect(achievementProgress(p).find((a) => a.id === 'abyss-easy')).toMatchObject({ cur: 4, goal: 5, done: false });
    expect(achievementProgress(p).find((a) => a.id === 'part1-clear')).toMatchObject({ done: false });
    p = save(range(1, 40));
    const r = claimAchievements(p);
    expect(r.progress.claimed).toEqual(expect.arrayContaining(['abyss-easy', 'part1-clear']));
  });
});
