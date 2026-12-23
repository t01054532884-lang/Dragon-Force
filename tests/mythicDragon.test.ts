import { describe, expect, it } from 'vitest';
import { DRAGONS, DRAGON_ORDER, MYTHIC_DRAGON, RARITY_COLOR, RARITY_LABEL, dragonShown, releasedDragons } from '../src/data/dragons';
import { RARITIES, dupFragments, econRarity, unlockFragments, ESSENCE } from '../src/data/economy';

// 신화 드래곤 등급 바탕(챕터 2 신규 5종, 관리자팀 12/24): 화면 스위치 · 상자 제외 · 해금 조각 설정값
describe('신화 드래곤 등급', () => {
  it('이름 · 색이 있고 상자 · 조각 등급(RARITIES)에는 없음', () => {
    expect(RARITY_LABEL.mythic).toBe('신화');
    expect(RARITY_COLOR.mythic).toBeGreaterThan(0);
    expect(RARITIES).not.toContain('mythic');
    expect(econRarity('mythic')).toBe('legendary');
  });
  it('해금 조각은 설정값, 전설보다 많음', () => {
    expect(unlockFragments('mythic')).toBe(MYTHIC_DRAGON.unlockFragments);
    expect(unlockFragments('mythic')).toBeGreaterThan(ESSENCE.fragmentsToEssence.legendary);
    expect(dupFragments('mythic')).toBe(MYTHIC_DRAGON.essenceToFragments);
    expect(unlockFragments('epic')).toBe(ESSENCE.fragmentsToEssence.epic);
  });
  it('스위치가 꺼져 있으면 신화 드래곤은 화면 목록에 안 나옴', () => {
    expect(MYTHIC_DRAGON.show).toBe(false);
    for (const id of DRAGON_ORDER) if (DRAGONS[id].rarity === 'mythic') expect(dragonShown(id), id).toBe(false);
    expect(releasedDragons().some((id) => DRAGONS[id].rarity === 'mythic')).toBe(false);
  });
});

// 신규 B · C 고유 특성(관리자팀 12/24 시작값): 1성부터 켜짐, 4성 ×1.5 · 5성 ×2.0
describe('신규 B · C 고유 특성', () => {
  const NOUP = { attack: 0, hp: 0, speed: 0 } as const;
  it('B 충돌 폭발 +20% · C 무리 폭발 +25%, 별 배율', async () => {
    const { buildRunStats } = await import('../src/data/progression');
    expect(DRAGONS.nd2b.trait).toMatchObject({ id: 'snagBlast', value: 0.2 });
    expect(DRAGONS.nd2c.trait).toMatchObject({ id: 'swarmBlast', value: 0.25 });
    const b = (stars: number) => buildRunStats(DRAGONS.nd2b, NOUP, { level: 1, stars }).traits.ndBlast;
    const c = (stars: number) => buildRunStats(DRAGONS.nd2c, NOUP, { level: 1, stars }).traits.ndBlast;
    expect(b(1)).toBeCloseTo(0.2);
    expect(b(4)).toBeCloseTo(0.3);
    expect(c(5)).toBeCloseTo(0.5);
    expect(buildRunStats(DRAGONS.red, NOUP, { level: 1, stars: 5 }).traits.ndBlast).toBe(0);
  });
});
