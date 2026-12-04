/** 21~30 잡몹 새 움직임 패턴 수치(1.0.7) — 동작은 src/systems/S2Swarms.ts */
export type SwarmMode = 'rush' | 'ring' | 'dart' | 'split' | 'mini';
export const SWARM = {
  firstMs: 25_000,
  everyMs: [9_000, 13_000] as [number, number],
  bossEveryMs: 14_000,
  maxEnemies: 170,
  rush: { count: [5, 8] as [number, number], speed: 2.5, maxSpeed: 340, hp: 0.5, warnMs: 600 },
  ring: { count: [8, 12] as [number, number], radius: 270, warnMs: 500 },
  dart: { count: [4, 6] as [number, number], restMs: 700, burstMs: 350, speed: 2, hp: 0.7 },
  split: { count: [5, 7] as [number, number], miniHp: 0.3, miniSpeed: 1.5, miniScale: 0.65 },
};
const REGION: Record<number, SwarmMode[]> = { 6: ['rush', 'dart'], 7: ['ring', 'split', 'dart'], 8: ['rush', 'ring', 'split', 'dart'] };
export const swarmModes = (stageId: number): SwarmMode[] => (stageId <= 20 ? [] : REGION[stageId <= 24 ? 6 : stageId <= 28 ? 7 : 8]);

