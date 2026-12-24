import type Phaser from 'phaser';

/**
 * 챕터 2 로딩 줄이기 안전 길(2팀 12/24): 이번 판에 빼 둔 그림을 누가 찾으면 그때 한 번 읽는다.
 * 다른 모듈을 가져오지 않는다(BattleFx · cardEffect · 방어전 어디서 불러도 순환 없음).
 */
const skipped = new Map<string, string>();
const pending = new Set<string>();
/** 판 시작 preload에서: 이번 판에 빼 둔 그림을 적어 둠(앞 판 기록은 지움) */
export function noteCh2Skipped(list: Record<string, string>): void {
  skipped.clear();
  pending.clear();
  for (const [k, f] of Object.entries(list)) skipped.set(k, f);
}
export const ch2SkippedKeys = (): string[] => [...skipped.keys()];
/**
 * 빼 둔 그림을 찾으면 그때 읽는다(한 번만). 이번 판에 빼 둔 그림이 아니면 아무 일도 안 함(챕터 1 · 출전 드래곤 그림은 그대로).
 * 돌려주는 값: 지금 그림이 있는가(없으면 부르는 곳은 예전 대체 모양).
 */
export function ensureCh2Art(scene: Phaser.Scene, key: string): boolean {
  if (scene.textures.exists(key)) return true;
  const file = skipped.get(key);
  if (!file || pending.has(key)) return false;
  pending.add(key);
  scene.load.image(key, file);
  if (!scene.load.isLoading()) scene.load.start();
  return false;
}
