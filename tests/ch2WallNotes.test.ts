import { describe, expect, it } from 'vitest';
import { ch2WallNote, ch2WallText, sideTraitsOn } from '../src/ui/ch2WallNotes';
import { CH2_STYLE_HINT } from '../src/ui/ch2StageHint';
import { CH2_TAGS } from '../src/data/chapter2';

describe('편대 성벽 효과 안내(자리별 실제로 걸리는 효과만, 값은 규칙 표에서) — 칸 순서 [왼쪽, 가운데, 오른쪽]', () => {
  const on = true; // 옆 칸 특성 켬(1팀 12/22 기본)
  const off = false;
  it('해당 드래곤이 없으면 없음', () => {
    expect(ch2WallNote(['red', 'blue', null], on)).toBeNull();
  });
  it('스톤: 가운데면 필살기 카드 40%까지, 옆이면 박치기 15%만', () => {
    expect(ch2WallNote(['red', 'stone', 'blue'], on)).toBe('일반 몹 박치기 피해 15% 감소, 필살기 카드를 쓰면 40% 감소');
    expect(ch2WallNote(['stone', 'red', 'blue'], on)).toBe('일반 몹 박치기 피해 15% 감소');
    expect(ch2WallNote(['red', 'blue', 'stone'], off)).toBe('일반 몹 박치기 피해 15% 감소');
  });
  it('가운데 화이트·크림슨: 화이트는 필살기 카드 회복·30%, 크림슨은 기본 공격(흡수)과 필살기 카드', () => {
    expect(ch2WallNote(['red', 'white', 'blue'], on)).toBe('필살기 카드를 쓰면 성벽을 회복하고 받는 피해 30% 감소');
    expect(ch2WallNote(['red', 'crimson', 'blue'], on)).toBe('기본 공격과 필살기 카드로 성벽을 회복');
    expect(ch2WallNote(['white', 'crimson', 'red'], on)).toBe(ch2WallText.crimsonMain());
  });
  it('옆 칸 화이트·크림슨: 특성이 켜졌을 때만(처치 회복 · 흡수)', () => {
    expect(ch2WallNote(['white', 'red', 'blue'], on)).toBe('적을 처치하면 성벽을 조금 회복');
    expect(ch2WallNote(['red', 'blue', 'crimson'], on)).toBe('기본 공격으로 성벽을 조금 회복');
    expect(ch2WallNote(['white', 'red', 'crimson'], on)).toBe(ch2WallText.crimsonSide());
    expect(ch2WallNote(['white', 'red', 'crimson'], off)).toBeNull();
  });
  it('둘 다: 스톤 옆 + 회복이면 묶은 한 줄, 스톤 가운데 + 옆 회복이면 스톤 문구에 "회복"', () => {
    expect(ch2WallNote(['stone', 'white', 'red'], on)).toBe('성벽 효과: 일반 몹 피해 15% 감소 · 회복');
    expect(ch2WallNote(['stone', 'red', 'crimson'], on)).toBe(ch2WallText.both());
    expect(ch2WallNote(['stone', 'red', 'crimson'], off)).toBe(ch2WallText.stoneSide());
    expect(ch2WallNote(['white', 'stone', 'crimson'], on)).toBe('일반 몹 박치기 피해 15% 감소, 필살기 카드를 쓰면 40% 감소 · 회복');
    expect(ch2WallNote(['white', 'stone', 'crimson'], off)).toBe(ch2WallText.stoneMain());
  });
  it('기본값은 1팀 설정을 읽음(테스트에서는 창이 없어 꺼짐)', () => {
    expect(sideTraitsOn()).toBe(false);
  });
  it('단계 성격 추천 역할은 거르기 칸 이름', () => {
    for (const h of Object.values(CH2_STYLE_HINT)) for (const t of h.rec) expect(Object.keys(CH2_TAGS)).toContain(t);
  });
});
