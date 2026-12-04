import { describe, expect, it } from 'vitest';
import { swarmModes, SWARM } from '../src/data/swarms';
import { S2_BOSS_SPAWN_RATE, S2_EXTRA_GEM_CHANCE } from '../src/data/stages';
import { HIT_CAP_S2_NORMAL } from '../src/data/enemies';

// 1.0.7: 21~30 잡몹 새 움직임 패턴·보스전 잡몹(제작자 12/4)
describe('21~30 잡몹 패턴', () => {
  it('1~20은 패턴 없음, 지역마다 섞기가 다름', () => {
    for (let s = 1; s <= 20; s++) expect(swarmModes(s)).toEqual([]);
    expect(swarmModes(21)).toEqual(['rush', 'dart']);
    expect(swarmModes(25)).toEqual(['ring', 'split', 'dart']);
    expect(swarmModes(30)).toEqual(['rush', 'ring', 'split', 'dart']);
  });
  it('빠른 몹은 체력을 낮춤, 돌진 속도 상한, 동시 적 상한 안', () => {
    expect(SWARM.rush.hp).toBeLessThan(1);
    expect(SWARM.dart.hp).toBeLessThan(1);
    expect(SWARM.rush.maxSpeed).toBeLessThanOrEqual(360);
    expect(SWARM.maxEnemies).toBeLessThan(220);
  });
  it('보스전 잡몹 50~70%, 보석 일부만, 일반 몹 한 방 35% 상한 그대로', () => {
    expect(S2_BOSS_SPAWN_RATE).toBeGreaterThanOrEqual(0.5);
    expect(S2_BOSS_SPAWN_RATE).toBeLessThanOrEqual(0.7);
    expect(S2_EXTRA_GEM_CHANCE).toBeLessThan(1);
    expect(HIT_CAP_S2_NORMAL).toBe(0.35);
  });
});
