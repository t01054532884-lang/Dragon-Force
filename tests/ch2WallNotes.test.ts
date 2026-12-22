import { describe, expect, it } from 'vitest';
import { ch2WallNote, ch2WallText } from '../src/ui/ch2WallNotes';
import { CH2_STYLE_HINT } from '../src/ui/ch2StageHint';
import { CH2_TAGS } from '../src/data/chapter2';

describe('편대 성벽 효과 안내(항상 한 줄, 값은 규칙 표에서)', () => {
  it('해당 드래곤이 없으면 없음', () => {
    expect(ch2WallNote(['red', null, null])).toBeNull();
  });
  it('하나만: 스톤 · 화이트 · 크림슨 각자 문구, 숫자는 실제 규칙 값', () => {
    expect(ch2WallNote(['red', 'stone', null])).toBe('일반 몹 박치기 피해 15% 감소, 필살기 동안 40% 감소');
    expect(ch2WallNote(['white', 'red', null])).toBe('회복하고, 필살기 동안 성벽 피해 30% 감소');
    expect(ch2WallNote(['crimson', null, null])).toBe(ch2WallText.crimson());
    expect(ch2WallNote(['white', 'crimson', null])).toBe(ch2WallText.white());
  });
  it('스톤 + 회복이면 짧게 묶은 한 줄', () => {
    expect(ch2WallNote(['white', 'stone', 'crimson'])).toBe('성벽 효과: 일반 몹 피해 15% 감소 · 회복');
  });
  it('단계 성격 추천 역할은 거르기 칸 이름', () => {
    for (const h of Object.values(CH2_STYLE_HINT)) for (const t of h.rec) expect(Object.keys(CH2_TAGS)).toContain(t);
  });
});
