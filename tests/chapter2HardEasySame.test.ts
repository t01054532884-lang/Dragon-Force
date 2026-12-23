import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CH2_DIFF, CH2_HARD, ch2HardMods, ch2Stage } from '../src/data/chapter2';
import { BOSS_RULES } from '../src/dev/defenseBoss';

// 어려움 전투(12/22)를 넣어도 쉬움 값은 그대로인지: 쉬움 20단계 데이터 전체의 지문을 어려움 작업 전 값과 비교
// 12/23: 권장 편대 전투력(recCp)은 화면 표시 값이라 지문에서 뺌(적 능력치는 recCp를 읽지 않음). 권장 값은 chapter2.test.ts에서 따로 확인
const easyPrint = () => createHash('sha256').update(JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ ...ch2Stage(i + 1, 'easy'), recCp: 0 })))).digest('hex').slice(0, 16);

describe('챕터 2 어려움을 넣어도 쉬움은 그대로', () => {
  it('쉬움 20단계 웨이브 · 보스 · 상황 · 비율 지문', () => {
    expect(easyPrint()).toBe('1ac5700a50c82b6b');
  });
  it('쉬움 배율 · 보스 규칙', () => {
    expect(CH2_DIFF.easy).toMatchObject({ recMult: 1, enemyHp: 1, enemyDmg: 1 });
    expect(BOSS_RULES).toMatchObject({ everyMs: 8000, midEveryMs: 10000, summon: 6, midSummon: 4 });
  });
});

describe('챕터 2 어려움 전투(12/22)', () => {
  it('웨이브 5 · 13 같은 엘리트 2마리, 두 번째는 1.5초 늦게 · 무리 없이', () => {
    for (const n of [1, 7, 20]) {
      const st = ch2Stage(n, 'hard');
      for (const w of [5, 13]) {
        const el = st.waves[w - 1].bosses.filter((b) => b.rank !== 'boss' && !b.mini);
        expect(el.length).toBe(2);
        expect(el[0].kind).toBe(el[1].kind);
        expect(el[1].at - el[0].at).toBe(CH2_HARD.eliteTwinMs);
        expect(el[1].twin).toBe(true);
        expect(el[0].hard?.enrage).toEqual(CH2_HARD.eliteEnrage);
      }
      expect(ch2Stage(n).waves[4].bosses.filter((b) => !b.mini).length).toBe(1);
    }
  });
  it('웨이브 14 엘리트는 어려움 모든 단계, 쉬움은 2-10 · 15 · 20만', () => {
    for (let n = 1; n <= 20; n++) {
      expect(ch2Stage(n, 'hard').waves[13].bosses.length).toBe(1);
      expect(ch2Stage(n).waves[13].bosses.length).toBe([10, 15, 20].includes(n) ? 1 : 0);
    }
  });
  it('원거리 · 자폭 ×1.5, 잡몹 ×0.9', () => {
    const e = ch2Stage(12), h = ch2Stage(12, 'hard');
    expect(h.waves[5].mix?.ranged).toBeCloseTo((e.waves[5].mix?.ranged ?? 0) * 1.5);
    expect(h.waves[3].mix?.bomber).toBeCloseTo((e.waves[3].mix?.bomber ?? 0) * 1.5);
    // 보스 웨이브(5 · 10 · 13 · 15)는 두 난이도가 같은 틀이라 잡몹 수를 바로 비교
    const sum = (s: typeof e) => [5, 10, 13, 15].reduce((a, w) => a + s.waves[w - 1].groups.reduce((b, g) => b + g.n, 0), 0);
    expect(sum(h) / sum(e)).toBeGreaterThan(0.85);
    expect(sum(h) / sum(e)).toBeLessThan(0.95);
  });
  it('보스 변형 5개가 다섯 단계마다 하나씩', () => {
    expect(ch2HardMods(3, 'final')).toEqual({ halfHaste: 1 / 0.9 });
    expect(ch2HardMods(3, 'mid')).toEqual({});
    expect(ch2HardMods(8, 'final')).toEqual({ halfHaste: 1 / 0.9 });
    expect(ch2HardMods(8, 'mid')).toEqual({ midPhase2: true });
    expect(ch2HardMods(13, 'final')).toMatchObject({ echo: true });
    expect(ch2HardMods(13, 'mid').haste).toBeCloseTo(1 / 0.9);
    expect(ch2HardMods(18, 'final')).toMatchObject({ linger: true, lowHaste: { at: 0.3, speed: 1.15 } });
    expect(ch2HardMods(18, 'mid')).not.toHaveProperty('area');
    // 쉬움 보스에는 변형 없음
    for (let n = 1; n <= 20; n++) for (const w of ch2Stage(n).waves) for (const b of w.bosses) expect(b.hard).toBeUndefined();
    expect(ch2Stage(18, 'hard').waves[14].bosses[0].hard?.linger).toBe(true);
    // 2-20만 체력 30% 아래 빨라짐을 뺌(12/23)
    expect(ch2HardMods(20, 'final').lowHaste).toBeUndefined();
    expect(ch2HardMods(20, 'final').linger).toBe(true);
  });
});
