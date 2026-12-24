import { describe, expect, it } from 'vitest';
import { C2_DECO_FALLBACK, C2_DECO_READY, C2_REWARDS, c2RewardsFor, type C2Item } from '../src/data/ch2Pass';
import { c2PassRubies, c2ValuePct } from '../src/data/ch2PassValue';
import { RUBY_KRW } from '../src/data/pass';

// 관리자팀 결정 12/24(기획팀 챕터2패스_빈보상_대체안 7-1 · 7-2절): 빈 칸 대체 · 가치 %는 코드로 다시 계산
const soonIn = (rs: C2Item[][]) => rs.flat().filter((it) => it.kind === 'soon').map((it) => (it.kind === 'soon' ? it.what : ''));

describe('챕터 2 패스 빈 보상 대체', () => {
  it('전술 카드 조각 · 요새 재료는 모두 사라지고 정해진 골드 · 루비로', () => {
    const all = (['free', 'pass', 'myth'] as const).flatMap((t) => soonIn(C2_REWARDS[t]));
    expect(all).not.toContain('tacticFrag');
    expect(all).not.toContain('fortMat');
    expect(C2_REWARDS.free[4]).toEqual([{ kind: 'gold', n: 1500 }]);
    expect(C2_REWARDS.free[13]).toEqual([{ kind: 'rubies', n: 30 }]);
    expect(C2_REWARDS.free[23]).toEqual([{ kind: 'gold', n: 3500 }]);
    expect(C2_REWARDS.pass[11]).toEqual([{ kind: 'gold', n: 3000 }]);
    expect(C2_REWARDS.pass[18]).toEqual([{ kind: 'rubies', n: 100 }]);
    expect(C2_REWARDS.pass[27]).toEqual([{ kind: 'gold', n: 3000 }]);
  });
  it('무작위 개봉권은 늘지 않음(영웅 줄 드래곤 6 · 장비 6 · 룬 6, 무료 드래곤 2 그대로)', () => {
    const cnt = (rs: C2Item[][], k: string) => rs.flat().reduce((s, it) => s + (it.kind === k ? it.n : 0), 0);
    expect([cnt(C2_REWARDS.pass, 'dragonTicket'), cnt(C2_REWARDS.pass, 'equipTicket'), cnt(C2_REWARDS.pass, 'runeTicket'), cnt(C2_REWARDS.free, 'dragonTicket')]).toEqual([6, 6, 6, 2]);
  });
  it('깃발 · 성벽 장식 스위치: 만들면 꾸미기 칸, 못 만들면 루비 100 · 200', () => {
    const on = c2RewardsFor({ fortFlag: true, wallDeco: true });
    expect(on.pass[29]).toEqual([{ kind: 'restFrag', n: 20 }, { kind: 'soon', what: 'fortFlag', n: 1 }]);
    expect(on.myth[9]).toEqual([{ kind: 'soon', what: 'wallDeco', n: 1 }]);
    const off = c2RewardsFor({ fortFlag: false, wallDeco: false });
    expect(off.pass[29]).toEqual([{ kind: 'restFrag', n: 20 }, { kind: 'rubies', n: C2_DECO_FALLBACK.fortFlag }]);
    expect(off.myth[9]).toEqual([{ kind: 'rubies', n: C2_DECO_FALLBACK.wallDeco }]);
    // 테두리 · 꼬리 · 배경은 12/28에 넣는 꾸미기 그대로
    expect(soonIn(off.myth)).toEqual(['frame', 'trail', 'profileBg']);
    expect(C2_REWARDS).toEqual(c2RewardsFor(C2_DECO_READY));
  });
  // 7-2절 표: [깃발, 성벽 장식] → 영웅 루비 · %, 신화 루비 · %
  const TABLE: [boolean, boolean, number, number, number, number][] = [
    [true, true, 9_100, 670, 37_287, 620],
    [true, false, 9_100, 670, 37_487, 620],
    [false, true, 9_200, 680, 37_387, 620],
    [false, false, 9_200, 680, 37_587, 630],
  ];
  for (const [flag, wall, pr, pp, mr, mp] of TABLE) {
    it(`가치 %: 깃발 ${flag ? '만듦' : '루비'} · 성벽 장식 ${wall ? '만듦' : '루비'} → 영웅 ${pp}% · 신화 ${mp}%`, () => {
      const rw = c2RewardsFor({ fortFlag: flag, wallDeco: wall });
      expect(c2PassRubies('pass', rw)).toBe(pr);
      expect(c2PassRubies('myth', rw)).toBe(mr);
      expect(c2ValuePct('pass', undefined, rw)).toBe(pp);
      expect(c2ValuePct('myth', undefined, rw)).toBe(mp);
    });
  }
  it('반올림 경계: 둘 다 루비면 신화 625.03% → 630%(10% 단위 Math.round), 루비 2개만 적어도 620%', () => {
    const rw = c2RewardsFor({ fortFlag: false, wallDeco: false });
    const raw = (c2PassRubies('myth', rw) * RUBY_KRW * 100) / 49_000;
    expect(raw).toBeGreaterThan(625);
    expect(raw).toBeLessThan(625.1);
    expect(c2ValuePct('myth', 49_000, rw)).toBe(630);
    expect(Math.round(((c2PassRubies('myth', rw) - 2) * RUBY_KRW * 100) / 49_000 / 10) * 10).toBe(620);
  });
  it('토스 신화 48,400원: 네 구성 모두 630%(영웅은 11,000원 그대로라 위 표와 같음)', () => {
    for (const [flag, wall] of [[true, true], [true, false], [false, true], [false, false]]) expect(c2ValuePct('myth', 48_400, c2RewardsFor({ fortFlag: flag, wallDeco: wall }))).toBe(630);
  });
});
