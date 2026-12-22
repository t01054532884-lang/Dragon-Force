import { describe, expect, it } from 'vitest';
import { ch2WallNoteLines } from '../src/ui/ch2WallNotes';

const short = (id: string) => ({ stone: '스톤', white: '화이트', crimson: '크림슨', red: '레드' })[id] ?? id;

describe('편대 성벽 효과 안내(1팀 B안)', () => {
  it('해당 드래곤이 없으면 줄 없음', () => {
    expect(ch2WallNoteLines(['red', null, null], short)).toEqual([]);
  });
  it('스톤 한 줄, 회복 드래곤 둘은 이름을 묶어 한 줄', () => {
    expect(ch2WallNoteLines(['white', 'stone', 'crimson'], short)).toEqual([
      '화이트 · 크림슨 — 회복 스킬이 성벽을 채워요',
      '스톤 — 성벽에 부딪히는 일반 몹 피해 15% 감소',
    ]);
  });
});
