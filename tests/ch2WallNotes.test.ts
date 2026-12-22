import { describe, expect, it } from 'vitest';
import { ch2WallNote, CH2_WALL_TEXT } from '../src/ui/ch2WallNotes';

describe('편대 성벽 효과 안내(항상 한 줄)', () => {
  it('해당 드래곤이 없으면 없음', () => {
    expect(ch2WallNote(['red', null, null])).toBeNull();
  });
  it('하나만 있으면 그 문구, 회복 둘은 한 번', () => {
    expect(ch2WallNote(['red', 'stone', null])).toBe(CH2_WALL_TEXT.guard);
    expect(ch2WallNote(['white', 'red', 'crimson'])).toBe(CH2_WALL_TEXT.heal);
  });
  it('방어 + 회복이면 짧게 묶은 한 줄', () => {
    expect(ch2WallNote(['white', 'stone', 'crimson'])).toBe(CH2_WALL_TEXT.both);
  });
});
