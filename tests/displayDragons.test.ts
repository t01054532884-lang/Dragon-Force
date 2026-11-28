import { describe, expect, it } from 'vitest';
import { DRAGONS, displayDragons, releasedDragons } from '../src/data/dragons';

// 1.0.5(제작자 2026-11-29): 드래곤 목록은 레드 → 일반 → 희귀 → 영웅 → 전설, 같은 등급 안은 원래 순서
describe('드래곤 목록 정렬', () => {
  it('등급 순서 + 신규 5종도 등급 자리에', () => {
    expect(displayDragons()).toEqual([
      'red',
      'yellow', 'green', 'water', 'sand', 'steel',
      'white', 'black', 'stone', 'bloom', 'howl', 'gears',
      'blue', 'wind', 'crimson', 'mirror', 'silva', 'forge', 'crystal',
      'arcane', 'chrono', 'void', 'aurora', 'bahamut',
    ]);
  });
  it('뽑기 후보 순서는 그대로(같은 시드 → 같은 결과)', () => {
    expect(releasedDragons()[1]).toBe('blue');
    expect(new Set(displayDragons())).toEqual(new Set(releasedDragons()));
    expect(DRAGONS[displayDragons()[0]].rarity).toBe('starter');
  });
});
