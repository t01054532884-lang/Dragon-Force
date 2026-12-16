import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { difficulty, pace, rankHpMult, STAGES } from '../src/data/stages';
import { chapterOf } from '../src/data/season1';
import { SEASON2_STAGE_ROWS, SEASON2_WAVES } from '../src/data/season2';
import { recommendedCp } from '../src/data/power';
import { maxStage, STAGE_COUNT } from '../src/data/economy';
import { progressPct, clearedS1, sanitize, defaultProgress, type PlayerProgress } from '../src/systems/Progress';
import { leaderboardScore } from '../src/data/leaderboard';

// 21~30단계(기획서 v0.3, 1.0.7 제작자 12/3: 쉬움 먼저 — 어려움·매우 어려움 21~30은 숨김)
describe('21~30단계 데이터', () => {
  it('10단계, 챕터 6~8, 일반 3 · 엘리트 2 · 보스 1, 모든 적·소환 대상 정의', () => {
    expect(SEASON2_STAGE_ROWS.map((r) => r[0])).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40]);
    for (const s of STAGES.filter((x) => x.id > 20 && x.id <= 30)) {
      expect(s.seasonId).toBe('s2');
      for (const k of [...s.enemyPool, ...s.eliteSpawns.map((e) => e.eliteId), s.bossId]) expect(ENEMIES[k], `${s.id} ${k}`).toBeDefined();
      const boss = ENEMIES[s.bossId];
      expect(boss.rank).toBe('boss');
      expect(boss.patterns!.length).toBeGreaterThanOrEqual(3);
      expect(boss.patterns2!.length).toBeGreaterThanOrEqual(3);
      for (const p of [...(boss.patterns ?? []), ...(boss.patterns2 ?? []), ...(boss.patterns3 ?? [])]) if (p.t === 'summon') expect(ENEMIES[p.kind]).toBeDefined();
      expect(s.waveKills).toEqual(SEASON2_WAVES[s.id]);
      expect(ENEMIES[s.eliteSpawns[0].eliteId].hp).toBe(520);
      expect(ENEMIES[s.eliteSpawns[1].eliteId].hp).toBe(850);
    }
    expect([21, 24, 25, 28, 29, 30].map((s) => chapterOf(s).id)).toEqual([6, 6, 7, 7, 8, 8]);
    expect(chapterOf(20).id).toBe(5);
  });
  it('일반 몬스터 경험치 +1(1~20 같은 종류보다 1 많음)', () => {
    // 1~20 추적형 경험치 1(+1 일반 재조정) = 2, 21~30 = 3
    expect(ENEMIES.rotten_spirit.xp).toBe(2);
    expect(ENEMIES.scorched_hound.xp).toBe(3);
    expect(ENEMIES.coral_hatchling.xp).toBe(0); // 소환수는 보상 없음
  });
  it('시간표·공식: 21~25 11분 · 26~30 12분, 체력 ×1.05·공격력 ×1.03/단계', () => {
    expect(pace(21).durationMs).toBe(660_000);
    expect(pace(26).durationMs).toBe(720_000);
    expect(difficulty(21).hp / difficulty(20).hp).toBeCloseTo(1.05, 5);
    expect(difficulty(30).damage / difficulty(20).damage).toBeCloseTo(Math.pow(1.03, 10), 5);
    expect(difficulty(19).hp).toBeCloseTo(Math.pow(1.07, 18), 5); // 1~20은 그대로
    const st = (id: number) => STAGES.find((s) => s.id === id)!;
    expect(rankHpMult(st(25), 'boss')).toBe(1.8);
    expect(rankHpMult(st(30), 'boss')).toBe(2.0);
    expect(rankHpMult(st(21), 'boss')).toBe(1.3);
  });
  it('권장 전투력 쉬움 3,096 … 3,960 · 어려움 21~40 = 6,000 + 60×(단계−20)(1.0.9 완화) · 매우 어려움 = 어려움 × 1.05, 세 난이도 모두 30단계', () => {
    expect(recommendedCp(20, 'easy')).toBe(3000);
    expect(recommendedCp(21, 'easy')).toBe(3096);
    expect(recommendedCp(25, 'easy')).toBe(3480);
    expect(recommendedCp(30, 'easy')).toBe(3960);
    expect(maxStage('easy')).toBe(40); // 1.0.9: 31~35 · 1.1.3: 36~40
    expect(maxStage('hard')).toBe(40);
    expect(maxStage('extreme')).toBe(40);
    expect(recommendedCp(21, 'hard')).toBe(6060);
    expect(recommendedCp(25, 'hard')).toBe(6300);
    expect(recommendedCp(30, 'hard')).toBe(6600);
    expect(recommendedCp(40, 'hard')).toBe(7200);
    expect(recommendedCp(21, 'extreme')).toBe(6363);
    expect(recommendedCp(30, 'extreme')).toBe(6930);
    expect(recommendedCp(40, 'extreme')).toBe(7560);
    expect(recommendedCp(20, 'hard')).toBe(6000); // 1~20은 그대로
    for (let s = 21; s <= 30; s++) expect(recommendedCp(s, 'extreme')).toBeGreaterThan(recommendedCp(s, 'hard'));
  });
  it('30단계 최종보스 3페이즈(66% → 33%)', () => {
    const b = ENEMIES.somnir;
    expect(b.phaseAt).toBe(0.66);
    expect(b.phase3At).toBe(0.33);
    expect(b.patterns3!.length).toBeGreaterThanOrEqual(3);
  });
  it('진행도(%)·상자는 1~20 기준 그대로(분모 20)', () => {
    const p = { difficulty: { easy: { cleared: [...Array.from({ length: 20 }, (_, i) => i + 1), 21, 22] } } } as unknown as PlayerProgress;
    expect(clearedS1(p, 'easy')).toBe(STAGE_COUNT);
    expect(progressPct(p, 'easy')).toBe(100);
  });
  it('리더보드: 쉬움 30단계보다 어려움 1단계가 위', () => {
    expect(leaderboardScore('hard', 1, 0)).toBeGreaterThan(leaderboardScore('easy', 35, 999_000));
  });
  it('1.0.6까지 20단계를 깬 저장: 불러오면 21단계가 열림(세 난이도), 안 깬 난이도는 그대로', () => {
    const all20 = Array.from({ length: 20 }, (_, i) => i + 1);
    const p0 = defaultProgress();
    const raw = { ...p0, difficulty: { ...p0.difficulty, easy: { ...p0.difficulty.easy, unlocked: all20, cleared: all20 }, hard: { ...p0.difficulty.hard, unlocked: all20, cleared: all20 } } };
    const p = sanitize(JSON.parse(JSON.stringify(raw)));
    expect(p.difficulty.easy.unlocked).toContain(21);
    expect(p.difficulty.hard.unlocked).toContain(21);
    expect(p.difficulty.easy.unlocked).not.toContain(22);
    expect(p.difficulty.extreme.unlocked).not.toContain(21);
  });
});

describe('필살기 보스 피해(1.0.9 제작자: 3번이면 보스 체력 약 30%)', () => {
  it('보스에게 한 번 최소 최대 체력 10%, 상한 35%는 그대로', async () => {
    const { ULT_RULES, ultBossPct, ultCap } = await import('../src/data/signature');
    expect(ULT_RULES.bossPct).toBe(0.1);
    expect(ultBossPct(21)).toBe(0.1);
    expect(ultBossPct(ULT_RULES.bossPctFrom)).toBe(0.1);
    expect(ultCap('boss', 1000)).toBe(350);
    expect(ultCap('elite', 1000)).toBe(1000);
  });
});
