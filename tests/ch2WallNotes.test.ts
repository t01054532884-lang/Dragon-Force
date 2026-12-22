import { describe, expect, it } from 'vitest';
import { WHITE_SIDE_HEAL, ch2WallNote, ch2WallText } from '../src/ui/ch2WallNotes';
import { CH2_STYLE_HINT } from '../src/ui/ch2StageHint';
import { CH2_TAGS } from '../src/data/chapter2';

describe('편대 성벽 효과 안내(자리별 실제로 걸리는 효과만, 값은 규칙 표에서) — 칸 순서 [왼쪽, 가운데, 오른쪽]', () => {
  it('해당 드래곤이 없으면 없음', () => {
    expect(ch2WallNote(['red', 'blue', null])).toBeNull();
  });
  it('스톤: 가운데면 필살기 카드 40%까지, 옆이면 박치기 15%만', () => {
    expect(ch2WallNote(['red', 'stone', 'blue'])).toBe('일반 몹 박치기 피해 15% 감소, 필살기 카드를 쓰면 40% 감소');
    expect(ch2WallNote(['stone', 'red', 'blue'])).toBe('일반 몹 박치기 피해 15% 감소');
    expect(ch2WallNote(['red', 'blue', 'stone'])).toBe('일반 몹 박치기 피해 15% 감소');
  });
  it('화이트·크림슨: 가운데일 때만(옆 칸 필살기는 안 나감), 옆 칸 화이트 특성 전에는 안내 없음', () => {
    expect(ch2WallNote(['red', 'white', 'blue'])).toBe('필살기 카드를 쓰면 성벽을 회복하고 받는 피해 30% 감소');
    expect(ch2WallNote(['red', 'crimson', 'blue'])).toBe('필살기 카드를 쓰면 흡수 회복이 성벽을 채워요');
    expect(ch2WallNote(['white', 'red', 'crimson'])).toBeNull();
    expect(ch2WallNote(['white', 'crimson', 'red'])).toBe(ch2WallText.crimsonMain());
  });
  it('둘 다: 스톤 옆 + 회복 가운데면 묶은 한 줄, 스톤 가운데 + 회복 옆이면 스톤 문구만', () => {
    expect(ch2WallNote(['stone', 'white', 'red'])).toBe('성벽 효과: 일반 몹 피해 15% 감소 · 필살기 카드로 회복');
    expect(ch2WallNote(['red', 'crimson', 'stone'])).toBe(ch2WallText.bothCard());
    expect(ch2WallNote(['white', 'stone', 'crimson'])).toBe(ch2WallText.stoneMain());
  });
  it('1팀 옆 칸 화이트 특성을 켜면(WHITE_SIDE_HEAL): 처치 회복 안내', () => {
    expect(WHITE_SIDE_HEAL).toBe(false); // 1팀 커밋 전
    expect(ch2WallNote(['white', 'red', 'blue'], true)).toBe('적을 처치하면 성벽을 조금 회복');
    expect(ch2WallNote(['white', 'stone', 'blue'], true)).toBe('성벽 효과: 일반 몹 피해 15% 감소 · 처치하면 회복');
    expect(ch2WallNote(['stone', 'red', 'white'], true)).toBe(ch2WallText.bothKill());
    expect(ch2WallNote(['stone', 'white', 'red'], true)).toBe(ch2WallText.bothCard());
  });
  it('단계 성격 추천 역할은 거르기 칸 이름', () => {
    for (const h of Object.values(CH2_STYLE_HINT)) for (const t of h.rec) expect(Object.keys(CH2_TAGS)).toContain(t);
  });
});
