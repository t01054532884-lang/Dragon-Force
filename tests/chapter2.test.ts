import { describe, expect, it } from 'vitest';
import { CH2_STAGES, CH2_RULES, ch2Stage, roleOf, DEFENSE_STAGE_TUNE } from '../src/data/chapter2';
import { ENEMIES, type EnemyKind } from '../src/data/enemies';
import { shownValue } from '../src/data/shown';

describe('챕터 2 단계표(2-1~2-20)', () => {
  it('20단계 모두 15웨이브, 웨이브 5·13 엘리트, 10 중간 보스, 15 최종 보스', () => {
    expect(CH2_STAGES).toHaveLength(20);
    for (const s of CH2_STAGES) {
      expect(s.waves).toHaveLength(CH2_RULES.waves);
      expect(s.waves[4].bosses.map((b) => b.rank)).toEqual(['elite1']);
      expect(s.waves[12].bosses.map((b) => b.rank)).toEqual(['elite2']);
      expect(s.waves[14].bosses.at(-1)!.rank).toBe('boss');
      expect(s.waves[9].bosses).toHaveLength(1);
    }
  });

  it('기획 단계표와 같은 엘리트·보스(예: 2-1 rock_claw·mist_witch·bardor, 2-20 abyssor)', () => {
    const s1 = ch2Stage(1);
    expect(s1.waves[4].bosses[0].kind).toBe('rock_claw');
    expect(s1.waves[12].bosses[0].kind).toBe('mist_witch');
    expect(s1.waves[14].bosses[0].kind).toBe('bardor');
    expect(ch2Stage(20).waves[14].bosses[0].kind).toBe('abyssor');
  });

  it('중간 보스 = 앞 단계 보스(페이즈 1, 체력 ×0.6), 묶음 첫 단계는 엘리트 2 대신', () => {
    expect(ch2Stage(2).waves[9].bosses[0]).toMatchObject({ kind: 'bardor', rank: 'boss', phase1Only: true, hpMult: 0.6 });
    expect(ch2Stage(9).waves[9].bosses[0].kind).toBe('hashad');
    for (const n of [1, 5, 11, 16]) expect(ch2Stage(n).waves[9].bosses[0].rank).toBe('elite2');
  });

  it('묶음 마지막(2-10·2-15·2-20)은 웨이브 14에 앞 단계 엘리트 1', () => {
    for (const n of [10, 15, 20]) expect(ch2Stage(n).waves[13].bosses).toHaveLength(1);
    expect(ch2Stage(9).waves[13].bosses).toHaveLength(0);
  });

  it('역할마다 적이 하나 이상 있고, 역할과 행동 종류가 맞음', () => {
    for (const s of CH2_STAGES) {
      for (const [role, kinds] of Object.entries(s.kinds)) {
        expect(kinds.length, `${s.label} ${role}`).toBeGreaterThan(0);
        for (const k of kinds) {
          expect(ENEMIES[k as EnemyKind], k).toBeTruthy();
          if (role !== 'chase' && role !== 'rush') expect(roleOf(k as EnemyKind)).toBe(role);
        }
      }
    }
  });

  it('권장 편대 전투력(12/23 실제 육성 계정 G1~G6): 쉬움 9,830 → 12,120 → 14,760, 어려움 15,550 → 18,580 → 20,670, 단계마다 올라감', () => {
    expect([1, 10, 20].map((n) => ch2Stage(n).recCp)).toEqual([9830, 12120, 14760]);
    expect([1, 10, 20].map((n) => ch2Stage(n, 'hard').recCp)).toEqual([15550, 18580, 20670]);
    expect(shownValue(ch2Stage(1).recCp)).toBe(98_300);
    const all = [...Array.from({ length: 20 }, (_, i) => ch2Stage(i + 1).recCp), ...Array.from({ length: 20 }, (_, i) => ch2Stage(i + 1, 'hard').recCp)];
    for (let i = 1; i < all.length; i++) expect(all[i]).toBeGreaterThan(all[i - 1]);
  });

  it('저장·선물 키는 챕터 1과 따로', () => {
    expect(ch2Stage(3).saveKey).toBe('ch2:easy:3');
    expect(ch2Stage(3).clearGiftKey).toBe('clear:ch2:easy:3');
  });
});

it('단계 보정(12/21 7차): 2-10은 원래 구성, 보정은 몇 단계 몹 체력만', () => {
  expect(Object.values(ch2Stage(10).kinds).flat()).toContain('rift_spawn');
  expect(Object.keys(DEFENSE_STAGE_TUNE).map(Number).sort((a, b) => a - b)).toEqual([8, 10]);
  for (const t of Object.values(DEFENSE_STAGE_TUNE)) {
    // 12/23 관리자팀: 2-10만 감시자 피해 · 앞 웨이브 수 보정을 더 씀
    expect(Object.keys(t!).filter((k) => !['hp', 'dmg', 'earlyCount'].includes(k))).toEqual([]);
    for (const v of Object.values(t!.hp!)) expect(v).toBeGreaterThanOrEqual(0.5);
  }
});

describe('14-12·패시브 제외(12/20)', () => {
  it('챕터 2 레벨업에서 마력 증폭·고대의 시계가 빠지고 짧은 사거리 2단계 값이 있다', async () => {
    const fs = await import('node:fs');
    const lv = fs.readFileSync('src/dev/defenseLevelUp.ts', 'utf8');
    expect(lv).toContain("noPassives: ['amp', 'clock']");
    expect(lv).toContain('!LEVEL_RULES.noPassives.includes(u.id)');
    expect(lv).toContain('shortReachRankedMult: 1.3');
    const d = fs.readFileSync('src/dev/defense.ts', 'utf8');
    expect(d).toContain('defenseWallDmgMult: 0.13');
    expect(d).toContain('defenseEliteHpMult: 0.65');
    // 14-14: 보스 체력 1.0, 단계 곡선 0.85 + 0.03 × (n − 1)
    expect(d).toContain('defenseBossHpMult: 1.0');
    expect(d).toContain('wallCurveBase: 0.85');
    expect(d).toContain('wallCurveStep: 0.03');
    // 14-15: 남는 패턴 ×0.5·보스당 1묶음, 중간 보스 체력 0.6·45초 뒤 물러남
    expect(d).toContain('lingerWallMult: 0.5');
    expect(d).toContain('defenseMidHpMult: 0.6');
    expect(d).toContain('midLeaveMs: 45_000');
    expect(d).toContain("const LINGER = new Set<string>(['pull', 'slowZone', 'area', 'march', 'lineRadial', 'brand'])");
    expect(d).toContain('summonMult: 0.5');
    expect(d).not.toContain('cooldownMult(s.stats)');
  });
});

describe('요청서 10절 카드·패시브(12/20)', () => {
  it('카드 빈도·회복·비늘 장벽·최후의 비늘·디펜스 패시브 값', async () => {
    const fs = await import('node:fs');
    const c = fs.readFileSync('src/dev/defenseCards.ts', 'utf8');
    expect(c).toContain('killsPer: [80, 100]');
    expect(c).toContain('gapMs: 20000');
    expect(c).toContain('healMax: 2');
    expect(c).toMatch(/id: 'barrier'.*weight: 20/);
    const d = fs.readFileSync('src/dev/defense.ts', 'utf8');
    expect(d).toContain('healPct: 0.1,');
    expect(d).toContain('barrierMs: 3000');
    expect(d).toContain('lastScaleAt: 0.2');
    expect(d).toContain('lastScaleMs: 2000');
    const lv = fs.readFileSync('src/dev/defenseLevelUp.ts', 'utf8');
    for (const id of ['heart', 'scale', 'wings']) expect(lv).toContain(`  ${id}: { name:`);
  });
});
