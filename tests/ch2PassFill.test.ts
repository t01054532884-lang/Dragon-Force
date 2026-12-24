import { describe, expect, it } from 'vitest';
import { C2_DECO_FALLBACK, C2_DECO_READY, C2_REWARDS, c2RewardsFor, type C2Item } from '../src/data/ch2Pass';
import { c2PassRubies, c2PriceKrw, c2ValuePct, c2ValueRaw } from '../src/data/ch2PassValue';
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
    expect(on.pass[29]).toEqual([{ kind: 'restFrag', n: 20 }, { kind: 'deco', what: 'fortFlag', n: 1 }]);
    expect(on.myth[9]).toEqual([{ kind: 'deco', what: 'wallDeco', n: 1 }]);
    const off = c2RewardsFor({ fortFlag: false, wallDeco: false });
    expect(off.pass[29]).toEqual([{ kind: 'restFrag', n: 20 }, { kind: 'rubies', n: C2_DECO_FALLBACK.fortFlag }]);
    expect(off.myth[9]).toEqual([{ kind: 'rubies', n: C2_DECO_FALLBACK.wallDeco }]);
    // 테두리 · 꼬리 · 배경은 12/28에 넣는 꾸미기(그림이 있거나 개발 중이면 꾸미기 칸, 아니면 칸째 숨김 — tests/passDeco.test.ts)
    expect(soonIn(off.myth)).toEqual([]);
    expect(off.myth.flat().filter((it) => it.kind === 'deco').map((it) => (it.kind === 'deco' ? it.what : ''))).toEqual(['frame', 'trail', 'profileBg']);
    expect(C2_REWARDS).toEqual(c2RewardsFor(C2_DECO_READY));
  });
  // 7-2절 표(관리자팀 12/24: 10% 단위 내림): [깃발, 성벽 장식] → 영웅 루비 · %, 신화 루비 · %(49,000) · 토스 신화 %(48,400)
  const TABLE: [boolean, boolean, number, number, number, number, number][] = [
    [true, true, 9_100, 670, 37_287, 620, 620],
    [true, false, 9_100, 670, 37_487, 620, 630],
    [false, true, 9_200, 680, 37_387, 620, 620],
    [false, false, 9_200, 680, 37_587, 620, 630],
  ];
  for (const [flag, wall, pr, pp, mr, mp, mt] of TABLE) {
    it(`가치 %: 깃발 ${flag ? '만듦' : '루비'} · 성벽 장식 ${wall ? '만듦' : '루비'} → 영웅 ${pp}% · 신화 ${mp}%(토스 ${mt}%)`, () => {
      const rw = c2RewardsFor({ fortFlag: flag, wallDeco: wall });
      expect(c2PassRubies('pass', rw)).toBe(pr);
      expect(c2PassRubies('myth', rw)).toBe(mr);
      expect(c2ValuePct('pass', 11_000, rw)).toBe(pp);
      expect(c2ValuePct('myth', 49_000, rw)).toBe(mp);
      expect(c2ValuePct('myth', 48_400, rw)).toBe(mt);
    });
  }
  it('보이는 값 ≤ 실제 값: 네 구성 × 두 가격(앱 · 토스) × 영웅 · 신화 모두, 차이는 10%p 미만', () => {
    for (const flag of [true, false])
      for (const wall of [true, false]) {
        const rw = c2RewardsFor({ fortFlag: flag, wallDeco: wall });
        for (const toss of [false, true])
          for (const kind of ['pass', 'myth'] as const) {
            const price = c2PriceKrw(kind, toss);
            const shown = c2ValuePct(kind, price, rw), raw = c2ValueRaw(kind, price, rw);
            expect(shown).toBeLessThanOrEqual(raw);
            expect(raw - shown).toBeLessThan(10);
          }
      }
  });
  it('반올림 경계였던 구성: 둘 다 루비면 신화 실제 625.03% → 화면 620%(크게 적지 않음)', () => {
    const rw = c2RewardsFor({ fortFlag: false, wallDeco: false });
    const raw = (c2PassRubies('myth', rw) * RUBY_KRW * 100) / 49_000;
    expect(raw).toBeGreaterThan(625);
    expect(raw).toBeLessThan(625.1);
    expect(c2ValuePct('myth', 49_000, rw)).toBe(620);
  });
});
